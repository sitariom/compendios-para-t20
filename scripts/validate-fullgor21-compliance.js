#!/usr/bin/env node
/**
 * Suíte de Validação Estrita de Conformidade:
 * Fúlgor dos Deuses — Edição 21: A Cripta de Keenn (RT20-021)
 *
 * Abre os quatro packs hierárquicos da edição e asserta:
 *  1. IDs de 16 caracteres com prefixo `fld021` (documentos de topo) e subdocumentos íntegros;
 *  2. contagens canônicas (7 atores = 5 npc + 2 hazard, 1 diário de 7 páginas,
 *     2 tabelas d6 com 6 e 3 resultados, 1 macro);
 *  3. fichas das cinco criaturas (ND, Defesa value/base + Des, PV, PM, CD, ataques
 *     verbatim, resistências, 34 perícias com a fórmula valor_ficha - meionivel -
 *     atributo - treino);
 *  4. perigos complexos (objetivo, efeitos, tabela de perícias com as CDs do PDF);
 *  5. tokens 2-Minute Tabletop existentes em `assets/tokens/` (sem placeholder);
 *  6. diário (7 páginas, @UUID resolvidos) e macro (DialogV2 com fallback Dialog).
 *
 * Sai com código != 0 em caso de erro.
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ED021_PACKS_DIR = path.join(
  ROOT_DIR,
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-21'
);

const PACKS = {
  ameacas: { dir: 'rt20-021-ameacas', type: 'Actor' },
  diarios: { dir: 'rt20-021-diarios', type: 'JournalEntry' },
  tabelas: { dir: 'rt20-021-tabelas', type: 'RollTable' },
  macros: { dir: 'rt20-021-macros', type: 'Macro' }
};

const NPC_IDS = [
  'fld021GorloggRan',
  'fld021CicatrizKe',
  'fld021GuardiaoCi',
  'fld021ProtetorKe',
  'fld021ProtetorFu'
];

const HAZARD_IDS = ['fld021RunasProte', 'fld021RenascerDo'];

const ACTOR_IDS = [...NPC_IDS, ...HAZARD_IDS];

const JOURNAL_ID = 'fld021DiarioCrip';
const TABLE_ENCONTROS_ID = 'fld021TabEncont1';
const TABLE_CONGELADO_ID = 'fld021TabCongel1';
const MACRO_ID = 'fld021MacroRunas';

const ID_RE = /^[a-zA-Z0-9]{16}$/;
const TOKEN_PREFIX = 'modules/compendios-para-t20/assets/tokens/';
const PACK_REF = 'Compendium.compendios-para-t20.rt20-021-';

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
  const packDir = path.join(ED021_PACKS_DIR, PACKS[key].dir);
  assert(fs.existsSync(packDir), `Pack ${PACKS[key].dir} existe em edicao-21/`);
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

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

// ============================================================================
// 1. AMEAÇAS (rt20-021-ameacas)
// ============================================================================

/** Ficha esperada de cada criatura, verbatim do digest (p. 25–27). */
const NPC_EXPECTATIONS = {
  fld021GorloggRan: {
    name: 'Gorlogg do Rancor',
    nd: '1',
    cd: 0,
    raca: 'Animal',
    tipo: 'ani',
    tamanho: 'gra',
    defesa: 14,
    defesaBase: 12,
    pv: 16,
    pm: 0,
    resistencias: 'imunidade a efeitos baseados em visão',
    tesouro: 'Nenhum.',
    equipamento: '',
    ataquescac: 'Mordida +8 (2d6+4, x3)',
    ataquesad: '',
    percebidas: { inic: 4, perc: 3, fort: 5, refl: 2, vont: 0, atle: 7 },
    ndNum: 1,
    token: TOKEN_PREFIX + 'tres-goblins-em-um-gorlogg.png',
    tokenDim: 2
  },
  fld021CicatrizKe: {
    name: 'Cicatriz de Keenn',
    // Rótulo ND da p. 26 (etiqueta de ficha compartilhada com o bloco vizinho).
    nd: '1/2',
    cd: 0,
    raca: 'Humanoide (humano)',
    tipo: 'hum',
    tamanho: 'med',
    defesa: 12,
    defesaBase: 11,
    pv: 8,
    pm: 0,
    resistencias: 'Nenhuma' /* PDF sem linha de resistências: AVRL normaliza o vazio para "Nenhuma" */,
    tesouro: 'Metade.',
    equipamento: 'Azagaia x6, espada longa, machado de batalha.',
    ataquescac: 'Espada longa +7 (1d8+3, 19) e machado de batalha +7 (1d8+3, x3)',
    ataquesad: 'Azagaia +6 (1d6+3)',
    percebidas: { inic: 3, perc: 0, fort: 6, refl: 3, vont: -1 },
    ndNum: 0.5,
    token: TOKEN_PREFIX + 'capanga-de-deenar.png',
    tokenDim: 1
  },
  fld021GuardiaoCi: {
    name: 'Guardião das Cinzas',
    nd: '1/2',
    cd: 0,
    raca: 'Morto-vivo',
    tipo: 'mor',
    tamanho: 'med',
    defesa: 15,
    defesaBase: 15,
    pv: 20,
    pm: 0,
    resistencias: 'redução de corte, frio e perfuração 5',
    tesouro: 'Nenhum.',
    equipamento:
      'Cota de malha reforçada e um entre: lança montada, machado de guerra, montante ou maça cruel e escudo pesado.',
    ataquescac: 'Arma da Ira +6',
    ataquesad: '',
    percebidas: { inic: 2, perc: 1, fort: 6, refl: -1, vont: 3 },
    ndNum: 0.5,
    token: TOKEN_PREFIX + 'tropa-de-mortos.png',
    tokenDim: 1
  },
  fld021ProtetorKe: {
    name: 'Protetor de Keenn',
    nd: '1',
    cd: 0,
    raca: 'Espírito (celestial)',
    tipo: 'esp',
    tamanho: 'med',
    defesa: 17,
    defesaBase: 16,
    pv: 40,
    pm: 0,
    resistencias: 'redução de dano 5, resistência a magia +2',
    tesouro: 'Padrão.',
    equipamento: 'Lança de mitral.',
    ataquescac: 'Lança +9 (1d8+5 mais 1d6 luz)',
    ataquesad: '',
    percebidas: { inic: 3, perc: 1, fort: 11, refl: 0, vont: 5, guer: 3, intu: 1, reli: 3 },
    ndNum: 1,
    token: TOKEN_PREFIX + 'guardiao-reinado.png',
    tokenDim: 1
  },
  fld021ProtetorFu: {
    name: 'Protetor Fullgori',
    nd: '2',
    // Única CD declarada na ficha: Aura Fullgori, Vontade CD 16 (p. 27).
    cd: 16,
    raca: 'Espírito (fullgori)',
    tipo: 'esp',
    tamanho: 'med',
    defesa: 20,
    defesaBase: 19,
    pv: 80,
    pm: 0,
    resistencias: 'redução de dano 10, resistência a magia +5',
    tesouro: 'Nenhum.',
    equipamento: 'Braço-lança',
    ataquescac: 'Braço-lança +12 (1d10+5 perfuração mais 1d8 essência, alcance 3m)',
    ataquesad: '',
    percebidas: { inic: 4, perc: 2, fort: 13, refl: 2, vont: 7 },
    ndNum: 2,
    token: TOKEN_PREFIX + 'cassiella-fullgori.png',
    tokenDim: 1
  }
};

async function validateThreats() {
  console.log('\n--- 1. Validando Ameaças e Perigos da Edição 21 (rt20-021-ameacas) ---');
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
    // IDs canônicos (prefixo fld021) valem para os documentos de topo desta edição;
    // os itens embutidos usam IDs gerados (mesma convenção das edições anteriores).
    if (!key.startsWith('!actors.items!')) {
      assert(/^fld021/i.test(id), `ID com prefixo fld021: "${id}"`);
    }
  }

  const npcRoots = actorRoots.filter(e => e.doc.type === 'npc');
  const hazardRoots = actorRoots.filter(e => e.doc.type === 'hazard');
  assert(npcRoots.length === 5, `Deve haver 5 npc (obtido: ${npcRoots.length})`);
  assert(hazardRoots.length === 2, `Deve haver 2 hazard (obtido: ${hazardRoots.length})`);

  const ids = actorRoots.map(e => e.key.split('!').pop());
  for (const id of ACTOR_IDS) {
    assert(ids.includes(id), `Ator canônico "${id}" presente no pack`);
  }

  for (const { doc } of actorRoots) {
    const subDocs = children.filter(e => e.key.startsWith(`!actors.items!${doc._id}.`));
    assert(
      subDocs.length === (doc.items || []).length,
      `Ator "${doc.name}" sem itens órfãos (DB=${subDocs.length}, actor.items=${(doc.items || []).length})`
    );
  }

  for (const id of NPC_IDS) {
    const exp = NPC_EXPECTATIONS[id];
    const entry = actorRoots.find(e => e.key === `!actors!${id}`);
    assert(Boolean(entry), `Ator [${id}] existe`);
    if (!entry) continue;
    const a = entry.doc;
    const sys = a.system || {};
    const items = children.filter(e => e.key.startsWith(`!actors.items!${id}.`)).map(e => e.doc);
    const itemNames = items.map(i => i.name);

    assert(a.name === exp.name, `Nome de [${id}] é "${exp.name}" (obtido: "${a.name}")`);
    assert(a.type === 'npc', `Ator [${id}] é do tipo npc (obtido: ${a.type})`);
    assert(sys.attributes?.nd === exp.nd, `ND de ${exp.name} é "${exp.nd}" (obtido: ${sys.attributes?.nd})`);
    assert(sys.attributes?.cd === exp.cd, `CD de ${exp.name} é ${exp.cd} (obtido: ${sys.attributes?.cd})`);
    assert(sys.detalhes?.raca === exp.raca, `Raça de ${exp.name} é "${exp.raca}" (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tipo === exp.tipo, `Tipo de criatura de ${exp.name} é "${exp.tipo}" (obtido: ${sys.detalhes?.tipo})`);
    assert(sys.detalhes?.tamanho === exp.tamanho, `Tamanho de ${exp.name} é "${exp.tamanho}" (obtido: ${sys.detalhes?.tamanho})`);
    assert(sys.detalhes?.role === 'padrao', `Papel de ${exp.name} é "padrao" (o PDF não traz role/patamar)`);

    assert(sys.attributes?.defesa?.value === exp.defesa, `Defesa de ${exp.name} é ${exp.defesa} (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === exp.defesaBase, `Defesa base de ${exp.name} é ${exp.defesaBase} (obtido: ${sys.attributes?.defesa?.base})`);
    assert(sys.attributes?.defesa?.atributo === 'des', `Defesa de ${exp.name} usa Destreza`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      `Defesa dinâmica de ${exp.name} fecha: base + Des = value`
    );
    assert(sys.attributes?.pv?.value === exp.pv && sys.attributes?.pv?.max === exp.pv, `PV de ${exp.name} é ${exp.pv} (obtido: ${sys.attributes?.pv?.value})`);
    assert(
      sys.attributes?.pm?.value === exp.pm && sys.attributes?.pm?.max === exp.pm,
      `PM de ${exp.name} é ${exp.pm} — a ficha do PDF não traz linha de PM (obtido: ${sys.attributes?.pm?.value})`
    );

    assert(sys.detalhes?.resistencias === exp.resistencias, `Resistências verbatim de ${exp.name} (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.detalhes?.tesouro === exp.tesouro, `Tesouro de ${exp.name} é "${exp.tesouro}" (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.equipamento === exp.equipamento, `Equipamento de ${exp.name} (obtido: "${sys.detalhes?.equipamento}")`);
    assert(sys.detalhes?.ataquescac === exp.ataquescac, `Linha de ataque corpo a corpo de ${exp.name} (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(sys.detalhes?.ataquesad === exp.ataquesad, `Linha de ataque à distância de ${exp.name} (obtido: "${sys.detalhes?.ataquesad}")`);

    // 34 perícias preenchidas + fórmula canônica (residual em `outros`)
    const skills = sys.pericias || {};
    const skillKeys = Object.keys(skills);
    assert(skillKeys.length >= 34, `${exp.name} tem as 34 perícias preenchidas (obtido: ${skillKeys.length})`);
    const meionivel = Math.floor(Number(exp.ndNum) / 2);
    const treino = Number(exp.ndNum) >= 15 ? 6 : (Number(exp.ndNum) >= 7 ? 4 : 2);
    for (const [key, doc] of Object.entries(skills)) {
      assert(doc.value === doc.outros + meionivel + (sys.atributos[doc.atributo]?.value ?? 0) + (doc.treinado ? treino : 0),
        `Perícia ${key} de ${exp.name} fecha a fórmula (value=${doc.value}, outros=${doc.outros})`);
    }
    for (const [key, value] of Object.entries(exp.percebidas)) {
      assert(skills[key]?.value === value, `Perícia "${key}" de ${exp.name} é ${value} (obtido: ${skills[key]?.value})`);
    }

    // Tokens 2-Minute Tabletop existentes, sem placeholder
    const tokenSrc = a.prototypeToken?.texture?.src;
    assert(tokenSrc === exp.token, `Token de ${exp.name} (obtido: ${tokenSrc})`);
    assert(tokenFileExists(tokenSrc), `Arquivo de token de ${exp.name} existe em assets/tokens/`);
    assert(!String(tokenSrc || '').includes('mystery-man'), `Token de ${exp.name} não é placeholder`);
    assert(a.prototypeToken?.width === exp.tokenDim && a.prototypeToken?.height === exp.tokenDim, `Token de ${exp.name} é ${exp.tokenDim}x${exp.tokenDim}`);

    // Biografia canônica: citação do PDF + observador com lastro
    const bio = String(sys.detalhes?.biography?.value || '');
    assert(bio.includes('<blockquote'), `Biografia de ${exp.name} usa blockquote canônico`);
    assert(/— Revista Tormenta 20 #21 \(RT20-021\), p\. \d+/.test(bio) || /— (Protetor de Keenn|Thalgrimm|Arsenal)/.test(bio),
      `Biografia de ${exp.name} atribui o observador a personagem do material ou "RT20-021, p. N"`);
    assert(/Fonte: Fúlgor dos Deuses — Edição 21 \(RT20-021\), p\. \d+/.test(bio), `Biografia de ${exp.name} traz rodapé de fonte com página`);
    assert(!/Grunk/i.test(bio), `Biografia de ${exp.name} não usa persona inventada (Grunk Ferroforja)`);

    // Nenhum selo de layout "ND N" dentro do texto de habilidade
    for (const it of items) {
      const desc = String(it.system?.description?.value || '');
      assert(!/\bND\s*:?\s*\d/.test(desc), `Descrição de "${it.name}" (${exp.name}) não embute selo de layout de ND`);
    }

    // Armas: dano/crítico/propósito verbatim
    const weapons = items.filter(i => i.type === 'arma');
    assert(weapons.length > 0, `${exp.name} possui arma(s) embutida(s)`);
    for (const w of weapons) {
      assert(Boolean(w.system?.dano), `Arma "${w.name}" de ${exp.name} tem dano estruturado`);
      assert(['corte', 'perfuracao', 'impacto', 'luz', 'essencia', 'fogo', 'frio', 'trevas', 'psiquico', 'acido'].includes(w.system?.tipoDano),
        `Arma "${w.name}" de ${exp.name} usa tipo de dano canônico (${w.system?.tipoDano})`);
      const rolls = w.system?.rolls || [];
      assert(rolls.some(r => r.type === 'ataque'), `Arma "${w.name}" de ${exp.name} tem rolagem de ataque`);
      assert(rolls.some(r => r.type === 'dano'), `Arma "${w.name}" de ${exp.name} tem rolagem de dano`);
    }
    assert(!items.some(i => i.type === 'magia'), `${exp.name} não possui magias (o PDF não traz magias nestas fichas)`);
    assert(items.every(i => i.type !== 'arma' || i.system?.equipado === 1 || i.system?.equipado === true),
      `Armas de ${exp.name} seguem a convenção de equipado do projeto`);

    if (exp.ataquesad) {
      const ranged = weapons.filter(w => ['disparo', 'arremesso'].includes(w.system?.proposito));
      assert(ranged.length > 0, `${exp.name} possui arma com proposito de arremesso/disparo`);
      assert(ranged.every(w => w.system?.alcance !== 'none'), `Arma à distância de ${exp.name} tem alcance configurado`);
    }
  }

  // Itens/habilidades canônicos por criatura
  const itemExpectations = {
    fld021GorloggRan: { weapons: { Mordida: { dano: '2d6+4', criticoX: 3 } }, powers: ['Agarrar Aprimorado'] },
    fld021CicatrizKe: {
      weapons: {
        'Espada longa': { dano: '1d8+3', criticoM: 19 },
        'Machado de batalha': { dano: '1d8+3', criticoX: 3 },
        Azagaia: { dano: '1d6+3', proposito: 'arremesso', qtd: 6 }
      },
      powers: ['Escarificação Ritualística']
    },
    fld021GuardiaoCi: {
      weapons: {
        'Arma da Ira (Escudo pesado e maça)': { dano: '1d8+5', tipoDano: 'impacto' },
        'Arma da Ira (Lança montada)': { dano: '1d8+6', tipoDano: 'perfuracao', criticoX: 3 },
        'Arma da Ira (Machado de guerra)': { dano: '1d12+5', tipoDano: 'corte', criticoX: 3 },
        'Arma da Ira (Montante)': { dano: '2d6+4', tipoDano: 'corte', criticoM: 19 }
      },
      powers: ['Arma da Ira', 'Fúria Sagrada']
    },
    fld021ProtetorKe: { weapons: { Lança: { dano: '1d8+5', tipoDano: 'perfuracao' } }, powers: ['Aura Protetora', 'Rasante'] },
    fld021ProtetorFu: {
      weapons: { 'Braço-lança': { dano: '1d10+5', tipoDano: 'perfuracao' } },
      powers: ['Aura Fullgori', 'Rasante', 'Teofagia', 'Imunidades']
    }
  };

  for (const [id, exp] of Object.entries(itemExpectations)) {
    const items = children.filter(e => e.key.startsWith(`!actors.items!${id}.`)).map(e => e.doc);
    for (const [wName, wExp] of Object.entries(exp.weapons)) {
      const w = items.find(i => i.name === wName && i.type === 'arma');
      assert(Boolean(w), `Arma "${wName}" existe em [${id}] como type "arma"`);
      if (!w) continue;
      for (const [field, value] of Object.entries(wExp)) {
        assert(w.system?.[field] === value, `Arma "${wName}" de [${id}] tem ${field}=${value} (obtido: ${w.system?.[field]})`);
      }
    }
    for (const pName of exp.powers) {
      assert(items.some(i => i.name === pName && i.type === 'poder'), `Habilidade "${pName}" existe em [${id}] como item atômico`);
    }
  }

  // Resíduos literais do PDF preservados
  const protetorKeItems = children.filter(e => e.key.startsWith('!actors.items!fld021ProtetorKe.')).map(e => e.doc);
  const auraProtetora = protetorKeItems.find(i => i.name === 'Aura Protetora');
  assert(Boolean(auraProtetora), 'Protetor de Keenn possui a habilidade "Aura Protetora"');
  if (auraProtetora) {
    const desc = String(auraProtetora.system?.description?.value || '');
    assert(/testes de resistência\. e/.test(desc), 'Aura Protetora preserva o resíduo literal do PDF ("testes de resistência. e")');
    assert(desc.includes('aura de 9m de raio'), 'Aura Protetora transcreve "aura de 9m de raio"');
  }

  const cicatriz_items = children.filter(e => e.key.startsWith('!actors.items!fld021CicatrizKe.')).map(e => e.doc);
  const escarificacao = cicatriz_items.find(i => i.name === 'Escarificação Ritualística');
  assert(Boolean(escarificacao), 'Cicatriz de Keenn possui "Escarificação Ritualística"');
  if (escarificacao) {
    const desc = String(escarificacao.system?.description?.value || '');
    assert(desc.includes('bônus cumulativo de +2 em testes de ataque e rolagens de dano até o fim da cena'),
      'Escarificação Ritualística transcreve o bônus cumulativo verbatim');
    assert(!/^ND/.test(stripTags(desc)), 'Escarificação Ritualística não começa com selo de ND');
  }

  // Perigos complexos
  const hazardByName = new Map(hazardRoots.map(e => [e.doc._id, e.doc]));
  for (const id of HAZARD_IDS) {
    const doc = hazardByName.get(id);
    assert(Boolean(doc), `Perigo [${id}] existe`);
    if (!doc) continue;
    assert(Boolean(stripTags(doc.system?.detalhes?.goal)), `Perigo "${doc.name}" possui goal verbatim`);
    assert(String(doc.system?.detalhes?.effects || '').length > 400, `Perigo "${doc.name}" possui effects verbatim extenso`);
    assert(/<ul>[\s\S]*<li>/.test(String(doc.system?.detalhes?.actions || '')), `Perigo "${doc.name}" possui actions como <ul> com <li>`);
    assert(tokenFileExists(doc.prototypeToken?.texture?.src), `Token 2MTT do perigo "${doc.name}" existe em assets/tokens/`);
    assert(!String(doc.prototypeToken?.texture?.src || '').includes('mystery-man'), `Token do perigo "${doc.name}" não é placeholder`);
  }

  const runas = hazardByName.get('fld021RunasProte');
  if (runas) {
    const actions = String(runas.system?.detalhes?.actions || '');
    const effects = String(runas.system?.detalhes?.effects || '');
    assert(runas.system?.attributes?.nd === '1', `Runas Protetoras tem ND 1 (obtido: ${runas.system?.attributes?.nd})`);
    const lis = (actions.match(/<li>/g) || []).length;
    assert(lis === 7, `Runas Protetoras tem as 7 perícias do PDF (obtido: ${lis})`);
    for (const line of [
      'Enganação CD 20',
      'Intuição CD 15',
      'Misticismo CD 15',
      'Ofício (artesão) CD 20',
      'Percepção CD 20',
      'Religião CD 15',
      'Vontade CD 20'
    ]) {
      assert(actions.includes(line), `Runas Protetoras lista "${line}"`);
    }
    assert(effects.includes('quatro sucessos (um para cada runa) antes de quatro falhas'), 'Runas Protetoras usa contador 4 x 4');
    assert(effects.includes('A CD dos testes seguintes aumenta em +5'), 'Runas Protetoras registra a CD +5 após a 2ª falha');
    assert(effects.includes('Reflexos CD 14 reduz à metade'), 'Runas Protetoras registra 2d6 trevas (Reflexos CD 14)');
    assert(effects.includes('símbolo sagrado de Keenn recebe +2'), 'Runas Protetoras registra o +2 do símbolo sagrado de Keenn');
    assert(effects.includes('O teste estendido deve ser reiniciado'), 'Runas Protetoras registra o reinício após a 4ª falha');
  }

  const renascer = hazardByName.get('fld021RenascerDo');
  if (renascer) {
    const actions = String(renascer.system?.detalhes?.actions || '');
    const effects = String(renascer.system?.detalhes?.effects || '');
    assert(renascer.system?.attributes?.nd === '9', `Renascer Dourado tem ND 9 (obtido: ${renascer.system?.attributes?.nd})`);
    const lis = (actions.match(/<li>/g) || []).length;
    assert(lis === 9, `Renascer Dourado tem as 9 perícias do PDF (obtido: ${lis})`);
    for (const line of [
      'Atuação ou Enganação CD 18',
      'Cura CD 15',
      'Diplomacia CD 18',
      'Guerra CD 15',
      'Intuição CD 15',
      'Luta ou Pontaria CD 20',
      'Misticismo CD 15',
      'Ofício (escriba) CD 18',
      'Religião CD 15'
    ]) {
      assert(actions.includes(line), `Renascer Dourado lista "${line}"`);
    }
    assert(effects.includes('quatro sucessos antes de quatro falhas'), 'Renascer Dourado usa contador 4 x 4');
    assert(effects.includes('1d4 pontos de dano psíquico'), 'Renascer Dourado registra 1d4 psíquico na 2ª falha');
    assert(effects.includes('Vontade (CD 14)'), 'Renascer Dourado registra Vontade CD 14 na 3ª falha');
    assert(effects.includes('O combate inicia na próxima cena'), 'Renascer Dourado registra a 4ª falha (renascimento completo)');
  }

  await db.close();
}

// ============================================================================
// 2. DIÁRIO (rt20-021-diarios)
// ============================================================================

async function validateJournals() {
  console.log('\n--- 2. Validando Diário da Edição 21 (rt20-021-diarios) ---');
  const db = await openPack('diarios');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres no diário: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld021|^p021/i.test(id), `ID com prefixo fld021/p021: "${id}"`);
  }

  assert(roots.length === 1, `Pack de diários deve conter 1 JournalEntry (obtido: ${roots.length})`);

  const journal = roots.find(e => e.key === `!journal!${JOURNAL_ID}`);
  assert(Boolean(journal), `Diário [${JOURNAL_ID}] existe`);
  if (!journal) {
    await db.close();
    return;
  }

  const jDoc = journal.doc;
  assert(jDoc.name === 'Fúlgor dos Deuses — Edição 21: A Cripta de Keenn', `Título do diário (obtido: "${jDoc.name}")`);
  assert(Array.isArray(jDoc.pages) && jDoc.pages.length === 7, `Diário deve ter 7 páginas (obtido: ${(jDoc.pages || []).length})`);
  assert(jDoc.ownership?.default === -1, `ownership.default do diário é -1 (obtido: ${jDoc.ownership?.default})`);

  const pages = entries.filter(e => e.key.startsWith(`!journal.pages!${JOURNAL_ID}.`)).map(e => e.doc);
  assert(pages.length === 7, `7 páginas materializadas no LevelDB (obtido: ${pages.length})`);

  const expectedTitles = [
    '1. A Revista — Edição, Créditos e Sumário',
    '2. Introdução — Fúlgor dos Deuses',
    '3. Parte 1 — Contrato de Aço',
    '4. Parte 2 — Cripta sem Deus',
    '5. Parte 3 — Cólera Celestial',
    '6. Parte 4 — Fulgor Dourado',
    '7. NPCs & Criaturas + Apêndices'
  ];
  for (const title of expectedTitles) {
    assert(pages.some(p => p.name === title), `Página "${title}" presente (digest §5)`);
  }

  let allContent = '';
  for (const page of pages) {
    const content = String(page.text?.content || '');
    assert(page.type === 'text' && content.length > 500, `Página "${page.name}" tem conteúdo textual (>500 chars)`);
    assert(page.ownership?.default === -1, `Página "${page.name}" tem ownership.default -1`);
    allContent += content + '\n';
  }

  for (const id of ACTOR_IDS) {
    assert(allContent.includes(`Actor.${id}`), `Diário referencia o ator desta edição via @UUID: ${id}`);
  }
  assert(allContent.includes(`RollTable.${TABLE_ENCONTROS_ID}`), `Diário referencia a tabela ${TABLE_ENCONTROS_ID}`);
  assert(allContent.includes(`RollTable.${TABLE_CONGELADO_ID}`), `Diário referencia a tabela ${TABLE_CONGELADO_ID}`);
  assert(allContent.includes(`Macro.${MACRO_ID}`), `Diário referencia a macro ${MACRO_ID}`);
  assert(allContent.includes(PACK_REF + 'ameacas'), 'Links @UUID apontam para o pack rt20-021-ameacas');
  assert(allContent.includes(PACK_REF + 'tabelas'), 'Links @UUID apontam para o pack rt20-021-tabelas');
  assert(allContent.includes(PACK_REF + 'macros'), 'Links @UUID apontam para o pack rt20-021-macros');

  // Todas as referências @UUID do diário apontam para packs desta edição
  const uuids = allContent.match(/@UUID\[([^\]]+)\]/g) || [];
  assert(uuids.length >= 10, `Diário tem pelo menos 10 ganchos @UUID (obtido: ${uuids.length})`);
  for (const u of uuids) {
    assert(u.includes('Compendium.compendios-para-t20.rt20-021-'), `@UUID aponta para pack da edição: ${u}`);
  }

  // Conteúdo verbatim obrigatório
  assert(/Marcelo Cassaro/.test(allContent), 'Epígrafe assinada por Marcelo Cassaro (pessoa real dos créditos)');
  assert(/A verdadeira origem deste infame clérigo da guerra se perde no tempo/.test(allContent), 'Epígrafe de Cassaro verbatim (p. 3)');
  assert(/Todos os personagens chegam ao 2º nível/.test(allContent), 'Registro de nível final verbatim (p. 24)');
  assert(/Promessa de Cinzas/.test(allContent), 'Gancho para a próxima aventura (p. 24)');
  assert(/A Cripta de Keenn é a primeira aventura de Fulgor dos Deuses, para quatro personagens de 1º nível/.test(allContent), 'Nível de entrada verbatim (p. 5)');
  assert(/quatro partes, cada uma com três cenas/.test(allContent), 'Estrutura da aventura verbatim (p. 5)');
  assert(!/Grunk/i.test(allContent), 'Nenhuma persona inventada (Grunk Ferroforja) no diário');
  assert(!/Tanna-Toh/i.test(allContent), 'Nenhuma divindade de outra edição vazada (Tanna-Toh)');

  await db.close();
}

// ============================================================================
// 3. TABELAS (rt20-021-tabelas)
// ============================================================================

async function validateTables() {
  console.log('\n--- 3. Validando Tabelas da Edição 21 (rt20-021-tabelas) ---');
  const db = await openPack('tabelas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na tabela: "${key}" → "${id}" (len=${id.length})`);
  }

  assert(roots.length === 2, `Pack de tabelas deve conter 2 RollTable (obtido: ${roots.length})`);

  const encontros = roots.find(e => e.key === `!tables!${TABLE_ENCONTROS_ID}`);
  assert(Boolean(encontros), `Tabela [${TABLE_ENCONTROS_ID}] existe`);
  if (encontros) {
    const tDoc = encontros.doc;
    assert(tDoc.name === 'Encontros Aleatórios — A Cripta de Keenn (Edição 21)', `Nome da tabela de encontros (obtido: "${tDoc.name}")`);
    assert(tDoc.formula === '1d6', `Fórmula da tabela de encontros é 1d6 (obtido: ${tDoc.formula})`);
    assert(Array.isArray(tDoc.results) && tDoc.results.length === 6, `Tabela de encontros tem 6 resultados (obtido: ${(tDoc.results || []).length})`);

    const results = entries.filter(e => e.key.startsWith(`!tables.results!${TABLE_ENCONTROS_ID}.`)).map(e => e.doc);
    assert(results.length === 6, `6 resultados de encontros materializados no LevelDB (obtido: ${results.length})`);

    const expected = [
      'Bárbaro Solitário',
      'Cicatrizes de Keenn',
      'Mercador Hynne',
      'Gorloggs Malditos',
      'Guerreiro Congelado',
      'Ruína da Guerra'
    ];
    for (let i = 0; i < expected.length; i++) {
      const res = results.find(r => r.name === expected[i]);
      assert(Boolean(res), `Resultado "${expected[i]}" presente na tabela de encontros`);
      if (res) {
        assert(res.range[0] === i + 1 && res.range[1] === i + 1, `Resultado "${res.name}" ocupa a faixa ${i + 1} (obtido: ${res.range.join('-')})`);
        assert(res.weight === 1, `Resultado "${res.name}" tem peso 1`);
      }
    }
  }

  const congelado = roots.find(e => e.key === `!tables!${TABLE_CONGELADO_ID}`);
  assert(Boolean(congelado), `Tabela [${TABLE_CONGELADO_ID}] existe`);
  if (congelado) {
    const tDoc = congelado.doc;
    assert(tDoc.name === 'Guerreiro Congelado (Edição 21)', `Nome da tabela Guerreiro Congelado (obtido: "${tDoc.name}")`);
    assert(tDoc.formula === '1d6', `Fórmula da tabela Guerreiro Congelado é 1d6 (obtido: ${tDoc.formula})`);
    assert(Array.isArray(tDoc.results) && tDoc.results.length === 3, `Tabela Guerreiro Congelado tem 3 resultados (obtido: ${(tDoc.results || []).length})`);
    assert(/Mestre, role 1d6/.test(String(tDoc.description || '')), 'Enunciado verbatim "Mestre, role 1d6:" na descrição');

    const results = entries.filter(e => e.key.startsWith(`!tables.results!${TABLE_CONGELADO_ID}.`)).map(e => e.doc);
    assert(results.length === 3, `3 resultados materializados no LevelDB (obtido: ${results.length})`);

    const faixa = results.find(r => r.range?.[0] === 1 && r.range?.[1] === 4);
    assert(Boolean(faixa), 'Faixa 1–4 presente (Cadáver comum)');
    if (faixa) {
      assert(faixa.text === 'Cadáver comum, devoto de Keenn em sua última súplica.', `Texto da faixa 1–4 verbatim (obtido: "${faixa.text}")`);
    }
    const cinco = results.find(r => r.range?.[0] === 5 && r.range?.[1] === 5);
    assert(Boolean(cinco), 'Faixa 5 presente (Guardião das cinzas)');
    if (cinco) {
      assert(cinco.text === 'Guardião das cinzas, com maça e escudo pesado, que se ergue e ataca.', `Texto da faixa 5 verbatim (obtido: "${cinco.text}")`);
    }
    const seis = results.find(r => r.range?.[0] === 6 && r.range?.[1] === 6);
    assert(Boolean(seis), 'Faixa 6 presente (Soterrado vagante)');
    if (seis) {
      assert(/Soterrado vagante \(Ameaças de Arton, p\. 353; se não tiver este acessório, 5 e 6 resultam em um guardião das cinzas\)\./.test(seis.text),
        `Texto da faixa 6 verbatim (obtido: "${seis.text}")`);
    }
  }

  await db.close();
}

// ============================================================================
// 4. MACROS (rt20-021-macros)
// ============================================================================

async function validateMacros() {
  console.log('\n--- 4. Validando Macro da Edição 21 (rt20-021-macros) ---');
  const db = await openPack('macros');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na macro: "${key}" → "${id}"`);
    assert(/^fld021/i.test(id), `ID com prefixo fld021: "${id}"`);
  }

  assert(roots.length === 1, `Pack de macros deve conter 1 Macro (obtido: ${roots.length})`);

  const macro = roots.find(e => e.key === `!macros!${MACRO_ID}`);
  assert(Boolean(macro), `Macro [${MACRO_ID}] existe`);
  if (macro) {
    const mDoc = macro.doc;
    const cmd = String(mDoc.command || '');
    assert(mDoc.type === 'script', `Macro é do tipo script (obtido: ${mDoc.type})`);
    assert(cmd.length > 1000, `Macro tem script substantial (obtido: ${cmd.length} chars)`);
    assert(/DialogV2/.test(cmd) && /new Dialog\(/.test(cmd), 'Macro usa DialogV2 com fallback para Dialog (v12–v14)');
    assert(/Runas Protetoras/.test(cmd) && /Renascer Dourado/.test(cmd), 'Macro tem seletor com os 2 perigos complexos da edição');
    assert(/suc: 4, fal: 4/.test(cmd), 'Macro define os contadores 4 x 4 dos dois perigos');
    assert(/ND 1/.test(cmd) && /ND 9/.test(cmd), 'Macro registra os NDs 1 e 9 dos perigos');
    assert(/new Roll\("1d6"\)/.test(cmd), 'Macro rola 1d6 dos Encontros Aleatórios');
    assert(/Bárbaro Solitário/.test(cmd) && /Ruína da Guerra/.test(cmd), 'Macro carrega os 6 encontros da tabela da p. 9');
    assert(/FALHAS\[p\.perigo\]/.test(cmd), 'Macro aplica os efeitos escalonados de falha');
    assert(/Forma Contida/.test(cmd) && /Forma Parcial/.test(cmd) && /Forma Plena/.test(cmd), 'Macro traz as três formas do Protetor Fullgori (p. 21–22)');
    assert(/Vontade \(CD 14\)/.test(cmd), 'Macro transcreve a Vontade CD 14 da 3ª falha de Renascer Dourado');
    assert(/Religião ou Diplomacia \(CD 18\)/.test(cmd), 'Macro transcreve a redenção Religião/Diplomacia CD 18 da Forma Contida');
    assert(/Enganação \(CD 20\)/.test(cmd), 'Macro transcreve a Enganação CD 20 da Forma Parcial');
    assert(/símbolo sagrado de Keenn/.test(cmd), 'Macro registra o +2 do símbolo sagrado de Keenn');
    assert(/FLAG_KEY/.test(cmd) && /setFlag/.test(cmd), 'Macro persiste o estado em flag de usuário');
  }

  await db.close();
}

async function main() {
  console.log('='.repeat(80));
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — FÚLGOR DOS DEUSES (EDIÇÃO 21)');
  console.log('='.repeat(80));

  await validateThreats();
  await validateJournals();
  await validateTables();
  await validateMacros();

  console.log('\n' + '='.repeat(80));
  console.log(`Total de verificações realizadas: ${totalChecks}`);
  console.log(`Total de erros encontrados: ${errors}`);
  if (errors === 0) {
    console.log('🎉 100% DE APROVAÇÃO! Todos os materiais da Edição 21 estão em conformidade canônica estrita!');
  } else {
    console.error('⚠️ ALERTA: Foram detectadas não-conformidades na Edição 21.');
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
