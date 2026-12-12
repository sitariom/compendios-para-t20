#!/usr/bin/env node
/**
 * Suíte de Validação Estrita de Conformidade:
 * Fúlgor dos Deuses — Edição 33: Visita à Memória (RT20-033)
 *
 * Abre os quatro packs hierárquicos da edição e asserta:
 *  1. IDs de 16 caracteres com prefixo `fld33` (todos os documentos e subdocumentos);
 *  2. contagens canônicas (7 atores = 2 npc + 5 hazard, 1 diário de 7 páginas,
 *     1 tabela de 6 resultados, 1 macro);
 *  3. valores de ficha do Probo (ND 11) e do Klunc (ND 13) conforme o PDF;
 *  4. tokens 2-Minute Tabletop existentes em `assets/tokens/` (sem placeholder);
 *  5. ganchos `@UUID` do diário e marcadores da macro.
 *
 * Sai com código != 0 em caso de erro.
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ED33_PACKS_DIR = path.join(
  ROOT_DIR,
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-33'
);

const PACKS = {
  ameacas: { dir: 'rt20-033-ameacas', type: 'Actor' },
  diarios: { dir: 'rt20-033-diarios', type: 'JournalEntry' },
  tabelas: { dir: 'rt20-033-tabelas', type: 'RollTable' },
  macros: { dir: 'rt20-033-macros', type: 'Macro' }
};

const ACTOR_IDS = [
  'fld33ProboPatrul',
  'fld33KluncBarbar',
  'fld33RuinaLembra',
  'fld33SelvaDePedr',
  'fld33CartorioCom',
  'fld33TomosInfini',
  'fld33BatalhasHis'
];

const HAZARD_IDS = [
  'fld33RuinaLembra',
  'fld33SelvaDePedr',
  'fld33CartorioCom',
  'fld33TomosInfini',
  'fld33BatalhasHis'
];

const ID_RE = /^[a-zA-Z0-9]{16}$/;
const TOKEN_PREFIX = 'modules/compendios-para-t20/assets/tokens/';

let totalChecks = 0;
let errors = 0;

function assert(condition, message) {
  totalChecks++;
  if (!condition) {
    console.error(`  ❌ FALHA: ${message}`);
    errors++;
  }
}

async function openPack(key) {
  const packDir = path.join(ED33_PACKS_DIR, PACKS[key].dir);
  assert(fs.existsSync(packDir), `Pack ${PACKS[key].dir} existe em edicao-33/`);
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

async function dump(db) {
  const entries = [];
  for await (const [key, value] of db.iterator()) {
    entries.push({ key, doc: value });
  }
  return entries;
}

function tokenFileExists(tokenSrc) {
  if (!tokenSrc || !tokenSrc.startsWith(TOKEN_PREFIX)) return false;
  const rel = tokenSrc.replace('modules/compendios-para-t20/', '');
  return fs.existsSync(path.join(ROOT_DIR, rel));
}

// ============================================================================
// 1. AMEAÇAS (rt20-033-ameacas)
// ============================================================================

async function validateThreats() {
  console.log('\n--- 1. Validando Ameaças e Perigos da Edição 33 (rt20-033-ameacas) ---');
  const db = await openPack('ameacas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));
  const children = entries.filter(e => e.key.includes('.'));

  const actorRoots = roots.filter(e => e.key.startsWith('!actors!'));
  assert(actorRoots.length === 7, `Pack de ameaças deve conter 7 atores (obtido: ${actorRoots.length})`);

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres: "${key}" → "${id}" (len=${id.length})`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
    // IDs canônicos (prefixo fld33) valem para os documentos de topo desta edição;
    // os itens embutidos dos npc usam IDs gerados (mesma convenção das edições anteriores).
    if (!key.startsWith('!actors.items!')) {
      assert(/^fld33/i.test(id), `ID com prefixo fld33: "${id}"`);
    }
  }

  const npcRoots = actorRoots.filter(e => e.doc.type === 'npc');
  const hazardRoots = actorRoots.filter(e => e.doc.type === 'hazard');
  assert(npcRoots.length === 2, `Deve haver 2 npc (obtido: ${npcRoots.length})`);
  assert(hazardRoots.length === 5, `Deve haver 5 hazard (obtido: ${hazardRoots.length})`);

  const ids = actorRoots.map(e => e.key.split('!').pop());
  for (const id of ACTOR_IDS) {
    assert(ids.includes(id), `Ator canônico "${id}" presente no pack`);
  }

  // Sem subdocumentos órfãos
  for (const { doc } of actorRoots) {
    const subDocs = children.filter(e => e.key.startsWith(`!actors.items!${doc._id}.`));
    assert(
      subDocs.length === (doc.items || []).length,
      `Ator "${doc.name}" sem itens órfãos (DB=${subDocs.length}, actor.items=${(doc.items || []).length})`
    );
  }

  const proboEntry = actorRoots.find(e => e.key === '!actors!fld33ProboPatrul');
  assert(Boolean(proboEntry), 'Ator Probo [fld33ProboPatrul] existe');
  if (proboEntry) {
    const a = proboEntry.doc;
    const sys = a.system || {};
    assert(a.name === 'Probo', `Nome do Probo deve ser "Probo" (obtido: "${a.name}")`);
    assert(sys.attributes?.nd === '11', `ND do Probo deve ser "11" (obtido: ${sys.attributes?.nd})`);
    assert(a.system?.detalhes?.raca === 'Construto (inevitável)', `Probo é "Construto (inevitável)" (obtido: ${a.system?.detalhes?.raca})`);
    assert(a.system?.detalhes?.tamanho === 'med', 'Probo é Médio (token 1x1)');
    assert(sys.attributes?.defesa?.value === 40, `Defesa do Probo é 40 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 38, `Defesa base do Probo é 38 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 2, `Destreza do Probo é 2 (obtido: ${sys.atributos?.des?.value})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica do Probo fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 550 && sys.attributes?.pv?.max === 550, `PV do Probo é 550 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 58, `PM do Probo é 58 (obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 31, `CD do Probo é 31 (obtido: ${sys.attributes?.cd})`);
    assert(sys.atributos?.for?.value === 5 && sys.atributos?.sab?.value === 3 && sys.atributos?.car?.value === 1, 'Atributos For 5 / Sab 3 / Car 1 do Probo');
    assert(
      sys.detalhes?.resistencias === 'cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5',
      `Resistências verbatim do Probo (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(sys.tracos?.resistencias?.dano?.value === 10, 'RD 10 aplicada em tracos.resistencias.dano');
    assert(sys.tracos?.resistencias?.frio?.imunidade === true, 'Imunidade a frio aplicada em tracos.resistencias.frio');
    assert(sys.detalhes?.equipamento === 'Espada bastarda sagrada, loriga segmentada.', `Equipamento verbatim do Probo (obtido: "${sys.detalhes?.equipamento}")`);
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro do Probo é "Nenhum." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.ataquescac === 'Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio)', 'Linha de ataque verbatim do Probo');

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length >= 34, `Probo tem as 34+ perícias preenchidas (obtido: ${Object.keys(skills).length})`);
    const skillExpectations = { inic: 7, perc: 13, fort: 16, refl: 9, vont: 22, conh: 9, dipl: 10, intu: 10, mist: 9, nobr: 9, reli: 10 };
    for (const [key, value] of Object.entries(skillExpectations)) {
      assert(skills[key]?.value === value, `Perícia "${key}" do Probo é ${value} (obtido: ${skills[key]?.value})`);
    }

    assert(a.prototypeToken?.texture?.src === TOKEN_PREFIX + 'defensor-rochoso-desperto.png', `Token 2MTT do Probo (obtido: ${a.prototypeToken?.texture?.src})`);
    assert(a.prototypeToken?.width === 1 && a.prototypeToken?.height === 1, 'Token do Probo é 1x1');
    assert(!String(a.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token do Probo não é placeholder');
    assert(tokenFileExists(a.prototypeToken?.texture?.src), 'Arquivo de token do Probo existe em assets/tokens/');

    const items = children.filter(e => e.key.startsWith('!actors.items!fld33ProboPatrul.')).map(e => e.doc);
    const itemNames = items.map(i => i.name);
    const spells = items.filter(i => i.type === 'magia');
    assert(spells.length === 4, `Probo tem exatamente 4 magias (obtido: ${spells.length})`);
    for (const spell of ['Disfarce Ilusório', 'Dissipar Magia', 'Imobilizar', 'Silêncio']) {
      assert(spells.some(s => s.name === spell), `Magia "${spell}" presente no Probo como type "magia"`);
    }
    assert(spells.every(s => !/CD\s*\d/i.test(String(s.system?.description?.value || ''))), 'Nenhuma magia do Probo cita CD no texto');
    assert(spells.every(s => s.system?.circulo >= 1 && s.system?.circulo <= 5), 'Magias do Probo têm círculo 1..5');
    assert(spells.every(s => s.system?.tipo === 'div'), 'Magias do Probo são divinas (clérigo de 11º nível)');

    for (const power of ['Analisar Suspeito', 'Ler seus Direitos', 'Negar Recurso']) {
      assert(itemNames.includes(power), `Habilidade "${power}" presente no Probo como item atômico`);
    }
    const negar = items.find(i => i.name === 'Negar Recurso');
    if (negar) {
      const desc = String(negar.system?.description?.value || '');
      assert(!desc.includes('ND 11'), 'Texto de "Negar Recurso" NÃO contém o selo de layout "ND 11"');
      assert(desc.includes('até o fim da cena'), 'Texto de "Negar Recurso" transcreve "até o fim da cena"');
    }

    const weapon = items.find(i => i.type === 'arma');
    assert(Boolean(weapon), 'Probo possui arma embutida');
    if (weapon) {
      assert(weapon.system?.dano === '1d10+23', `Dano da arma do Probo é 1d10+23 (obtido: ${weapon.system?.dano})`);
      assert(weapon.system?.criticoM === 19, `Margem de ameaça 19 (obtido: ${weapon.system?.criticoM})`);
      assert(weapon.system?.ataques === 3, `3 ataques (obtido: ${weapon.system?.ataques})`);
      const rolls = weapon.system?.rolls || [];
      const danoExtra = rolls.find(r => r.key === 'dano2');
      assert(Boolean(danoExtra) && danoExtra.parts[0][1] === 'frio', 'Dano extra de 2d6 de frio estruturado em rolls[]');
    }
  }

  const kluncEntry = actorRoots.find(e => e.key === '!actors!fld33KluncBarbar');
  assert(Boolean(kluncEntry), 'Ator Klunc [fld33KluncBarbar] existe');
  if (kluncEntry) {
    const a = kluncEntry.doc;
    const sys = a.system || {};
    assert(a.name === 'Klunc, o Bárbaro', `Nome do Klunc (obtido: "${a.name}")`);
    assert(sys.attributes?.nd === '13', `ND do Klunc é "13" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Humanoide (humano)', `Klunc é "Humanoide (humano)" (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'gra', 'Klunc é Grande');
    assert(sys.attributes?.defesa?.value === 42, `Defesa do Klunc é 42 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 41, `Defesa base do Klunc é 41 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 1, `Destreza do Klunc é 1 (obtido: ${sys.atributos?.des?.value})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica do Klunc fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 410 && sys.attributes?.pv?.max === 410, `PV do Klunc é 410 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, `PM do Klunc é 0 (a ficha não traz linha de PM; obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.atributos?.for?.value === 11, `Força do Klunc é 11 (obtido: ${sys.atributos?.for?.value})`);
    assert(sys.detalhes?.resistencias === 'redução de dano 15', `Redução de dano 15 no texto (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.tracos?.resistencias?.dano?.value === 15, `RD 15 aplicada em tracos.resistencias.dano (obtido: ${sys.tracos?.resistencias?.dano?.value})`);
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro do Klunc é "Nenhum." (obtido: "${sys.detalhes?.tesouro}")`);
    // A ficha do Klunc não traz linha "Magias"; a única CD declarada é a de Amigo de Klunc ("CD para resistir 35").
    assert(sys.attributes?.cd === 35, `CD do Klunc é 35 (CD declarada em Amigo de Klunc; obtido: ${sys.attributes?.cd})`);
    assert(sys.detalhes?.ataquescac === 'Machado de guerra energético x3 +38 (3d6+35 essência, x3)', 'Linha de ataque verbatim do Klunc');
    assert(
      sys.detalhes?.equipamento === 'Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico.',
      `Equipamento verbatim do Klunc (obtido: "${sys.detalhes?.equipamento}")`
    );

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length >= 34, `Klunc tem as 34+ perícias preenchidas (obtido: ${Object.keys(skills).length})`);
    const skillExpectations = { inic: 11, perc: 13, fort: 26, refl: 13, vont: 20, atle: 26, inti: 14 };
    for (const [key, value] of Object.entries(skillExpectations)) {
      assert(skills[key]?.value === value, `Perícia "${key}" do Klunc é ${value} (obtido: ${skills[key]?.value})`);
    }

    assert(a.prototypeToken?.texture?.src === TOKEN_PREFIX + 'gaardak.png', `Token 2MTT do Klunc (obtido: ${a.prototypeToken?.texture?.src})`);
    assert(a.prototypeToken?.width === 2 && a.prototypeToken?.height === 2, 'Token do Klunc é 2x2');
    assert(!String(a.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token do Klunc não é placeholder');
    assert(tokenFileExists(a.prototypeToken?.texture?.src), 'Arquivo de token do Klunc existe em assets/tokens/');

    const items = children.filter(e => e.key.startsWith('!actors.items!fld33KluncBarbar.')).map(e => e.doc);
    const itemNames = items.map(i => i.name);
    for (const power of ['Amigo de Klunc', 'Klunc mais Klunc', 'Klunc não morre', 'Klunc quebra', 'Klunk quase Ogro']) {
      assert(itemNames.includes(power), `Habilidade "${power}" presente no Klunc como item atômico`);
    }
    assert(!items.some(i => i.type === 'magia'), 'Klunc não possui itens de magia (a ficha não traz magias próprias)');

    const weapon = items.find(i => i.type === 'arma');
    assert(Boolean(weapon), 'Klunc possui arma embutida');
    if (weapon) {
      assert(weapon.system?.dano === '3d6+35', `Dano do machado é 3d6+35 (obtido: ${weapon.system?.dano})`);
      assert(weapon.system?.tipoDano === 'essencia', `Tipo de dano do machado é essência (obtido: ${weapon.system?.tipoDano})`);
      assert(weapon.system?.criticoX === 3, `Multiplicador de crítico x3 (obtido: ${weapon.system?.criticoX})`);
      assert(weapon.system?.ataques === 3, `3 ataques (obtido: ${weapon.system?.ataques})`);
    }
  }

  for (const { key, doc } of hazardRoots) {
    assert(HAZARD_IDS.includes(doc._id), `Perigo [${key}] com _id canônico (obtido: ${doc._id})`);
    assert(Boolean(doc.system?.detalhes?.goal?.trim()), `Perigo "${doc.name}" possui goal verbatim`);
    assert(Boolean(doc.system?.detalhes?.effects?.trim()), `Perigo "${doc.name}" possui effects verbatim`);
    assert(/<ul>[\s\S]*<li>/.test(String(doc.system?.detalhes?.actions || '')), `Perigo "${doc.name}" possui actions como <ul> com <li>`);
    assert(tokenFileExists(doc.prototypeToken?.texture?.src), `Token 2MTT do perigo "${doc.name}" existe em assets/tokens/`);
    assert(!String(doc.prototypeToken?.texture?.src || '').includes('mystery-man'), `Token do perigo "${doc.name}" não é placeholder`);
  }

  const hazardByName = new Map(hazardRoots.map(e => [e.doc._id, e.doc]));
  for (const id of ['fld33RuinaLembra', 'fld33SelvaDePedr', 'fld33TomosInfini', 'fld33BatalhasHis']) {
    const doc = hazardByName.get(id);
    assert(Boolean(doc), `Perigo complexo [${id}] existe`);
    if (doc) assert(doc.system?.attributes?.nd === '13', `Perigo complexo [${id}] tem ND 13 (obtido: ${doc.system?.attributes?.nd})`);
  }
  const cartorio = hazardByName.get('fld33CartorioCom');
  assert(Boolean(cartorio), 'Desafio social [fld33CartorioCom] existe');
  if (cartorio) {
    assert(cartorio.system?.attributes?.nd === '', 'Cartório da Compreensão não inventa ND (o PDF não traz selo)');
    assert(/Propósito/.test(cartorio.system?.detalhes?.actions || '') && /Responsabilidade/.test(cartorio.system?.detalhes?.actions || ''), 'Cartório lista os campos obrigatórios do Registro de Intenção');
    assert(/1d4/.test(cartorio.system?.detalhes?.effects || ''), 'Cartório registra a infração com 1d4 inevitáveis');
  }

  const ruina = hazardByName.get('fld33RuinaLembra');
  if (ruina) {
    const actions = String(ruina.system?.detalhes?.actions || '');
    assert((actions.match(/<li>/g) || []).length === 9, `A Ruína que Lembra tem 9 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
    assert(/Conta como dois sucessos/.test(actions), 'Religião CD 30 marcada como dois sucessos');
    assert(/Vontade \(CD 28\)/.test(String(ruina.system?.detalhes?.effects || '')), 'Efeito cita o teste de Vontade CD 28');
  }

  const selva = hazardByName.get('fld33SelvaDePedr');
  if (selva) {
    assert(/5 sucessos antes de 3 falhas/.test(String(selva.system?.detalhes?.effects || '')), 'Selva de Pedra usa contador 5 x 3');
    assert(/10d6\+10/.test(String(selva.system?.detalhes?.effects || '')), 'Selva de Pedra cita 10d6+10 na segunda falha');
  }
  const tomos = hazardByName.get('fld33TomosInfini');
  if (tomos) {
    assert(/5 sucessos antes de 3 falhas/.test(String(tomos.system?.detalhes?.effects || '')), 'Tomos Infinitos usa contador 5 x 3');
  }
  const batalhas = hazardByName.get('fld33BatalhasHis');
  if (batalhas) {
    assert(/4 sucessos antes de 3 falhas/.test(String(batalhas.system?.detalhes?.effects || '')), 'Batalhas Históricas usa contador 4 x 3');
    assert(/ND 10\+1d4/.test(String(batalhas.system?.detalhes?.effects || '')), 'Batalhas Históricas cita encontro ND 10+1d4');
  }

  await db.close();
}

// ============================================================================
// 2. DIÁRIO (rt20-033-diarios)
// ============================================================================

async function validateJournals() {
  console.log('\n--- 2. Validando Diário da Edição 33 (rt20-033-diarios) ---');
  const db = await openPack('diarios');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres no diário: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld33|^p33/i.test(id), `ID com prefixo fld33/p33: "${id}"`);
  }

  assert(roots.length === 1, `Pack de diários deve conter 1 JournalEntry (obtido: ${roots.length})`);

  const journal = roots.find(e => e.key === '!journal!fld33DiarioVisit');
  assert(Boolean(journal), 'Diário [fld33DiarioVisit] existe');
  if (!journal) {
    await db.close();
    return;
  }

  const jDoc = journal.doc;
  assert(jDoc.name === 'Fúlgor dos Deuses — Edição 33: Visita à Memória', `Título do diário (obtido: "${jDoc.name}")`);
  assert(Array.isArray(jDoc.pages) && jDoc.pages.length === 7, `Diário deve ter 7 páginas (obtido: ${(jDoc.pages || []).length})`);
  assert(jDoc.ownership?.default === -1, `ownership.default do diário é -1 (obtido: ${jDoc.ownership?.default})`);

  const pages = entries.filter(e => e.key.startsWith('!journal.pages!fld33DiarioVisit.')).map(e => e.doc);
  assert(pages.length === 7, `7 páginas materializadas no LevelDB (obtido: ${pages.length})`);

  const expectedTitles = [
    '1. Introdução',
    '2. Parte 1 — O Portal Guardado',
    '3. Parte 2 — Cidade sem Fim',
    '4. Parte 3 — A Biblioteca dos Planos',
    '5. Parte 4 — História Viva',
    '6. Tomo da Memória e Conclusão',
    '7. NPCs e Criaturas'
  ];
  for (const title of expectedTitles) {
    assert(pages.some(p => p.name === title), `Página "${title}" presente (design §3.4)`);
  }

  let allUuids = '';
  for (const page of pages) {
    const content = String(page.text?.content || '');
    assert(page.type === 'text' && content.length > 500, `Página "${page.name}" tem conteúdo textual (>500 chars)`);
    assert(page.ownership?.default === -1, `Página "${page.name}" tem ownership.default -1`);
    allUuids += content;
  }

  for (const id of ACTOR_IDS) {
    assert(allUuids.includes(`Actor.${id}`), `Diário referencia o ator desta edição via @UUID: ${id}`);
  }
  assert(allUuids.includes('RollTable.fld33TabVisaoTom'), 'Diário referencia a tabela fld33TabVisaoTom');
  assert(allUuids.includes('Macro.fld33MacroVisita'), 'Diário referencia a macro fld33MacroVisita');
  assert(allUuids.includes('Compendium.compendios-para-t20.rt20-033-ameacas'), 'Links @UUID apontam para o pack rt20-033-ameacas');
  assert(/Thalgrimm/.test(allUuids), 'Epígrafe atribuída a Thalgrimm (sem persona inventada)');
  assert(/Mundo de Arsenal/.test(allUuids), 'Gancho para Mundo de Arsenal presente');

  await db.close();
}

// ============================================================================
// 3. TABELAS (rt20-033-tabelas)
// ============================================================================

async function validateTables() {
  console.log('\n--- 3. Validando Tabela da Edição 33 (rt20-033-tabelas) ---');
  const db = await openPack('tabelas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na tabela: "${key}" → "${id}" (len=${id.length})`);
  }

  assert(roots.length >= 1, `Pack de tabelas deve conter ao menos 1 RollTable (obtido: ${roots.length})`);

  const table = roots.find(e => e.key === '!tables!fld33TabVisaoTom');
  assert(Boolean(table), 'Tabela [fld33TabVisaoTom] existe');
  if (!table) {
    await db.close();
    return;
  }

  const tDoc = table.doc;
  assert(tDoc.formula === '1d6', `Fórmula da tabela é 1d6 (obtido: ${tDoc.formula})`);
  assert(Array.isArray(tDoc.results) && tDoc.results.length === 6, `Tabela tem 6 resultados (obtido: ${(tDoc.results || []).length})`);

  const results = entries.filter(e => e.key.startsWith('!tables.results!fld33TabVisaoTom.')).map(e => e.doc);
  assert(results.length === 6, `6 resultados materializados no LevelDB (obtido: ${results.length})`);

  const expectedNames = [
    'A Primeira Cidade',
    'Chamado às Armas',
    'O Labirinto Que Ri',
    'Aliança do Caos',
    'Império Renascido',
    'Horror Aberrante'
  ];
  for (let i = 0; i < expectedNames.length; i++) {
    const res = results.find(r => r.name === expectedNames[i]);
    assert(Boolean(res), `Resultado "${expectedNames[i]}" presente`);
    if (res) {
      assert(res.range[0] === i + 1 && res.range[1] === i + 1, `Resultado "${res.name}" ocupa a faixa ${i + 1} (obtido: ${res.range.join('-')})`);
      assert(String(res.text || '').length > 200, `Resultado "${res.name}" traz a visão verbatim (>200 chars)`);
    }
  }

  const seis = results.find(r => r.range?.[0] === 6);
  assert(Boolean(seis) && /CD 30/.test(`${seis.text} ${seis.description}`), 'Resultado 6 tem CD 30 (os demais, CD 28)');
  const um = results.find(r => r.range?.[0] === 1);
  assert(Boolean(um) && /CD 28/.test(`${um.text} ${um.description}`), 'Resultado 1 tem CD 28');

  await db.close();
}

// ============================================================================
// 4. MACROS (rt20-033-macros)
// ============================================================================

async function validateMacros() {
  console.log('\n--- 4. Validando Macro da Edição 33 (rt20-033-macros) ---');
  const db = await openPack('macros');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na macro: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld33/i.test(id), `ID com prefixo fld33: "${id}"`);
  }

  assert(roots.length === 1, `Pack de macros deve conter 1 Macro (obtido: ${roots.length})`);

  const macro = roots.find(e => e.key === '!macros!fld33MacroVisita');
  assert(Boolean(macro), 'Macro [fld33MacroVisita] existe');
  if (macro) {
    const mDoc = macro.doc;
    const cmd = String(mDoc.command || '');
    assert(mDoc.type === 'script', `Macro é do tipo script (obtido: ${mDoc.type})`);
    assert(cmd.length > 1000, `Macro tem script substantial (obtido: ${cmd.length} chars)`);
    assert(/DialogV2/.test(cmd) && /new Dialog\(/.test(cmd), 'Macro usa DialogV2 com fallback para Dialog (v12–v14)');
    assert(/A Ruína que Lembra/.test(cmd) && /Selva de Pedra/.test(cmd) && /Tomos Infinitos/.test(cmd) && /Batalhas Históricas/.test(cmd), 'Macro tem seletor com os 4 perigos de contador');
    assert(/suc: 4, fal: 3/.test(cmd) && /suc: 5, fal: 3/.test(cmd), 'Macro define contadores 4x3 e 5x3');
    assert(/2 Sucessos \(Religião CD 30\)/.test(cmd), 'Macro tem botão "2 Sucessos (Religião CD 30)"');
    assert(/new Roll\("1d6"\)/.test(cmd), 'Macro rola 1d6 das visões');
    assert(/Horror Aberrante/.test(cmd) && /CD 30/.test(cmd), 'Macro carrega as 6 visões com a CD correta');
    assert(/FALHAS\[p\.perigo\]/.test(cmd), 'Macro aplica os efeitos escalonados de falha');
  }

  await db.close();
}

async function main() {
  console.log('='.repeat(80));
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — FÚLGOR DOS DEUSES (EDIÇÃO 33)');
  console.log('='.repeat(80));

  await validateThreats();
  await validateJournals();
  await validateTables();
  await validateMacros();

  console.log('\n' + '='.repeat(80));
  console.log(`Total de verificações realizadas: ${totalChecks}`);
  console.log(`Total de erros encontrados: ${errors}`);
  if (errors === 0) {
    console.log('🎉 100% DE APROVAÇÃO! Todos os materiais da Edição 33 estão em conformidade canônica estrita!');
  } else {
    console.error('⚠️ ALERTA: Foram detectadas não-conformidades na Edição 33.');
  }
  console.log('='.repeat(80) + '\n');

  process.exit(errors === 0 ? 0 : 1);
}

if (require.main === module) {
  main().catch(err => {
    console.error('❌ Falha fatal na validação:', err);
    process.exit(1);
  });
}

module.exports = { main };
