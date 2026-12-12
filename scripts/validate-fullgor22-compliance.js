#!/usr/bin/env node
/**
 * Suíte de Validação Estrita de Conformidade:
 * Fúlgor dos Deuses — Edição 22: Promessa de Cinzas (RT20-022)
 *
 * Abre os cinco packs hierárquicos da edição e asserta:
 *  1. IDs de 16 caracteres com prefixo `fld022` (raízes) e convenção `p022`/`res022` (subdocumentos);
 *  2. contagens canônicas (5 atores = 3 npc + 2 hazard, 1 diário de 7 páginas,
 *     3 tabelas dN com 7/3/4 resultados, 1 macro, 1 item parceiro);
 *  3. fichas do Slark (ND 1), do Slark Fullgori (ND 1) e do Avatar da Promessa (ND 3)
 *     conforme o PDF: ND, Defesa (base + Des = value), PV, PM, CD, ataques verbatim,
 *     resistências, 34 perícias e tokens 2-Minute Tabletop existentes;
 *  4. tabelas: dado (fórmula) + número de resultados + faixas contíguas;
 *  5. diário de 7 páginas com todos os @UUID resolvidos;
 *  6. macro v12–v14 (DialogV2 + fallback Dialog) com os contadores do material.
 *
 * Sai com código != 0 em caso de erro.
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const { errosDeVozes } = require('./validate-spec-conformance');

const ROOT_DIR = path.resolve(__dirname, '..');
const ED22_PACKS_DIR = path.join(
  ROOT_DIR,
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-22'
);

const PACKS = {
  ameacas: { dir: 'rt20-022-ameacas', type: 'Actor', ns: 'actors' },
  diarios: { dir: 'rt20-022-diarios', type: 'JournalEntry', ns: 'journal' },
  tabelas: { dir: 'rt20-022-tabelas', type: 'RollTable', ns: 'tables' },
  macros: { dir: 'rt20-022-macros', type: 'Macro', ns: 'macros' },
  poderes: { dir: 'rt20-022-poderes', type: 'Item', ns: 'items' }
};

const NPC_IDS = ['fld022SlarkMedio', 'fld022SlarkFullg', 'fld022AvatarProm'];
const HAZARD_IDS = ['fld022GolemCaido', 'fld022FugaDasMin'];
const ACTOR_IDS = [...NPC_IDS, ...HAZARD_IDS];
const TABLE_IDS = ['fld022TabEnconts', 'fld022TabTerrier', 'fld022TabFugaMin'];
const MACRO_ID = 'fld022MacroGolem';
const JOURNAL_ID = 'fld022DiarioProm';
const ITEM_ID = 'fld022ParMiriane';

const ID_RE = /^[a-zA-Z0-9]{16}$/;
const TOKEN_PREFIX = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_ICONS_PREFIX = 'systems/tormenta20/icons/';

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
  const packDir = path.join(ED22_PACKS_DIR, PACKS[key].dir);
  assert(fs.existsSync(packDir), `Pack ${PACKS[key].dir} existe em edicao-22/`);
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

async function dump(db) {
  const entries = [];
  for await (const [key, doc] of db.iterator()) {
    entries.push({ key, doc });
  }
  return entries;
}

function tokenFileExists(tokenSrc) {
  if (!tokenSrc || !tokenSrc.startsWith(TOKEN_PREFIX)) return false;
  const rel = tokenSrc.replace('modules/compendios-para-t20/', '');
  return fs.existsSync(path.join(ROOT_DIR, rel));
}

let VALID_SYSTEM_ICONS = new Set();
try {
  const validPath = path.join(ROOT_DIR, 'scripts', 'valid-system-icons.json');
  if (fs.existsSync(validPath)) {
    VALID_SYSTEM_ICONS = new Set(JSON.parse(fs.readFileSync(validPath, 'utf8')));
  }
} catch {
  // Sem catálogo local: a checagem de ícone é pulada.
}

function iconIsKnown(img) {
  if (!img) return false;
  if (img.startsWith(SYSTEM_ICONS_PREFIX)) {
    return VALID_SYSTEM_ICONS.size === 0 ? true : VALID_SYSTEM_ICONS.has(img);
  }
  if (img.startsWith('icons/svg/')) return true;
  return false;
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS (rt20-022-ameacas)
// ============================================================================

async function validateThreats() {
  console.log('\n--- 1. Validando Ameaças e Perigos da Edição 22 (rt20-022-ameacas) ---');
  const db = await openPack('ameacas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));
  const children = entries.filter(e => e.key.includes('.'));

  const actorRoots = roots.filter(e => e.key.startsWith('!actors!'));
  assert(actorRoots.length === 5, `Pack de ameaças deve conter 5 atores (obtido: ${actorRoots.length})`);

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres: "${key}" → "${id}" (len=${id.length})`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
    if (!key.startsWith('!actors.items!')) {
      assert(/^fld022/i.test(id), `ID com prefixo fld022: "${id}"`);
    }
    assert(doc._stats?.lastModifiedBy === 'kL8nfmJOQTqjeU2x', `_stats.lastModifiedBy válido em "${id}"`);
  }

  const npcRoots = actorRoots.filter(e => e.doc.type === 'npc');
  const hazardRoots = actorRoots.filter(e => e.doc.type === 'hazard');
  assert(npcRoots.length === 3, `Deve haver 3 npc (obtido: ${npcRoots.length})`);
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
    assert(Array.isArray(doc.items) && doc.items.every(x => typeof x === 'string'), `items[] de "${doc.name}" é lista de IDs`);
    assert(doc.folder === null, `folder null em "${doc.name}" (pack sem pastas)`);
  }

  const byId = new Map(actorRoots.map(e => [e.doc._id, e.doc]));
  const itemsOf = id => children.filter(e => e.key.startsWith(`!actors.items!${id}.`)).map(e => e.doc);

  // --- Slark (p. 24) ---
  const slark = byId.get('fld022SlarkMedio');
  assert(Boolean(slark), 'Ator Slark [fld022SlarkMedio] existe');
  if (slark) {
    const sys = slark.system || {};
    assert(slark.name === 'Slark', `Nome do Slark (obtido: "${slark.name}")`);
    assert(sys.attributes?.nd === '1', `ND do Slark é "1" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Humanoide (slark)', `Raça do Slark (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'med', 'Slark é Médio');
    assert(sys.attributes?.defesa?.value === 12, `Defesa do Slark é 12 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 9, `Defesa base do Slark é 9 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 3, `Destreza do Slark é 3 (obtido: ${sys.atributos?.des?.value})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica do Slark fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 15 && sys.attributes?.pv?.max === 15, `PV do Slark é 15 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0 && sys.attributes?.pm?.max === 0, `PM do Slark é 0 (ficha sem linha de PM; obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 0, `CD do Slark é 0 (nenhuma CD declarada; obtido: ${sys.attributes?.cd})`);
    assert(sys.atributos?.for?.value === -1 && sys.atributos?.con?.value === 2 && sys.atributos?.int?.value === -1, 'Atributos For -1 / Con 2 / Int -1 do Slark');
    assert(sys.atributos?.sab?.value === 1 && sys.atributos?.car?.value === -2, 'Atributos Sab 1 / Car -2 do Slark');
    assert(sys.detalhes?.resistencias === 'redução de ácido 5', `Resistências verbatim do Slark (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.tracos?.resistencias?.acido?.value === 5, `Redução de ácido 5 em tracos (obtido: ${sys.tracos?.resistencias?.acido?.value})`);
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro do Slark (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.movimento === '6m (4q), escalada 6m (4q)', `Deslocamento verbatim do Slark (obtido: "${sys.detalhes?.movimento}")`);
    assert(sys.attributes?.movement?.walk?.base === 6, `Deslocamento 6m do Slark (obtido: ${sys.attributes?.movement?.walk?.base})`);
    assert(sys.attributes?.movement?.climb?.base === 6, `Escalada 6m do Slark (obtido: ${sys.attributes?.movement?.climb?.base})`);
    assert(/sensibilidade a luz/.test(sys.attributes?.sentidos?.custom || ''), `Sentidos do Slark (obtido: "${sys.attributes?.sentidos?.custom}")`);
    assert(sys.detalhes?.ataquescac === 'Garras +10 (1d6+9, 19/x3)', `Linha de ataque verbatim do Slark (obtido: "${sys.detalhes?.ataquescac}")`);

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length === 34, `Slark tem as 34 perícias preenchidas (obtido: ${Object.keys(skills).length})`);
    const skillExpectations = { inic: 7, perc: 4, furt: 8, fort: 8, refl: 1, vont: 4 };
    for (const [key, value] of Object.entries(skillExpectations)) {
      assert(skills[key]?.value === value, `Perícia "${key}" do Slark é ${value} (obtido: ${skills[key]?.value})`);
    }
    assert(Number.isFinite(skills.fort?.outros), 'Residual de fórmula preservado em pericias.fort.outros');

    assert(slark.prototypeToken?.texture?.src === TOKEN_PREFIX + 'slark.png', `Token 2MTT do Slark (obtido: ${slark.prototypeToken?.texture?.src})`);
    assert(tokenFileExists(slark.prototypeToken?.texture?.src), 'Arquivo de token do Slark existe em assets/tokens/');
    assert(!String(slark.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token do Slark não é placeholder');
    assert(iconIsKnown(slark.img), `Ícone do Slark é do sistema (obtido: ${slark.img})`);

    const items = itemsOf('fld022SlarkMedio');
    const names = items.map(i => i.name);
    for (const habilidade of ['Queda Livre', 'Saliva']) {
      assert(names.includes(habilidade), `Habilidade "${habilidade}" presente no Slark como item atômico`);
    }
    const weapon = items.find(i => i.type === 'arma');
    assert(Boolean(weapon), 'Slark possui arma embutida (Garras)');
    if (weapon) {
      assert(weapon.system?.dano === '1d6+9', `Dano das garras é 1d6+9 (obtido: ${weapon.system?.dano})`);
      assert(weapon.system?.criticoM === 19, `Margem de ameaça 19 (obtido: ${weapon.system?.criticoM})`);
      assert(weapon.system?.criticoX === 3, `Multiplicador x3 (obtido: ${weapon.system?.criticoX})`);
    }
    const saliva = items.find(i => i.name === 'Saliva');
    if (saliva) {
      const desc = String(saliva.system?.description?.value || '');
      assert(desc.includes('(Ref CD 14 evita ambos os efeitos)'), 'Saliva transcreve a CD 14 verbatim');
      assert(saliva.system?.cd === 14, `CD 14 declarada em Saliva (obtido: ${saliva.system?.cd})`);
      assert(!/ND\s*1/.test(desc), 'Texto de "Saliva" NÃO contém o selo de layout "ND 1"');
    }
  }

  // --- Slark Fullgori (p. 25) ---
  const fullgori = byId.get('fld022SlarkFullg');
  assert(Boolean(fullgori), 'Ator Slark Fullgori [fld022SlarkFullg] existe');
  if (fullgori) {
    const sys = fullgori.system || {};
    assert(fullgori.name === 'Slark Fullgori', `Nome do Slark Fullgori (obtido: "${fullgori.name}")`);
    assert(sys.attributes?.nd === '1', `ND do Slark Fullgori é "1" (obtido: ${sys.attributes?.nd})`);
    assert(sys.attributes?.defesa?.value === 12 && sys.attributes?.defesa?.base === 9, 'Defesa 12 / base 9 do Slark Fullgori');
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica do Slark Fullgori fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 15, `PV do Slark Fullgori é 15 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, `PM do Slark Fullgori é 0 (obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 0, `CD do Slark Fullgori é 0 (obtido: ${sys.attributes?.cd})`);
    assert(
      sys.detalhes?.resistencias === 'redução de ácido e luz 5',
      `Resistências verbatim do Slark Fullgori (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(sys.tracos?.resistencias?.acido?.value === 5 && sys.tracos?.resistencias?.luz?.value === 5, 'Redução de ácido e luz 5 em tracos');
    assert(
      ['critico', 'cansaco', 'metabolismo', 'metamorfose', 'paralisia'].every(c => (sys.tracos?.ic?.value || []).includes(c)),
      'Imunidades fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia) em tracos.ic'
    );
    assert(sys.detalhes?.ataquescac === 'Garras +10 (1d6+9, 19/x3)', `Linha de ataque verbatim do Slark Fullgori (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(/visão no escuro/.test(sys.attributes?.sentidos?.custom || ''), 'Slark Fullgori tem visão no escuro');

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length === 34, `Slark Fullgori tem as 34 perícias (obtido: ${Object.keys(skills).length})`);
    for (const [key, value] of Object.entries({ inic: 7, perc: 4, furt: 8, fort: 8, refl: 1, vont: 4 })) {
      assert(skills[key]?.value === value, `Perícia "${key}" do Slark Fullgori é ${value} (obtido: ${skills[key]?.value})`);
    }

    assert(tokenFileExists(fullgori.prototypeToken?.texture?.src), 'Arquivo de token do Slark Fullgori existe em assets/tokens/');
    assert(!String(fullgori.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token do Slark Fullgori não é placeholder');
    assert(iconIsKnown(fullgori.img), `Ícone do Slark Fullgori é do sistema (obtido: ${fullgori.img})`);

    const items = itemsOf('fld022SlarkFullg');
    const names = items.map(i => i.name);
    for (const habilidade of ['Queda Livre', 'Saliva Luminosa', 'Detonação Fulgurante', 'Teofagia', 'Imunidades Fullgori']) {
      assert(names.includes(habilidade), `Habilidade "${habilidade}" presente no Slark Fullgori`);
    }
    const detonacao = items.find(i => i.name === 'Detonação Fulgurante');
    if (detonacao) {
      const desc = String(detonacao.system?.description?.value || '');
      assert(detonacao.system?.ativacao?.execucao === 'reaction', `Detonação Fulgurante é Reação (obtido: ${detonacao.system?.ativacao?.execucao})`);
      assert(desc.includes('Persiste') || desc.includes('persiste por 1 rodada adicional'), 'Detonação Fulgurante transcreve o dano persistente');
      assert(!/ND\s*1/.test(desc), 'Texto de "Detonação Fulgurante" NÃO contém o selo "ND 1"');
    }
    const teofagia = items.find(i => i.name === 'Teofagia');
    if (teofagia) {
      assert(/24 horas/.test(String(teofagia.system?.description?.value || '')), 'Teofagia transcreve a perda por 24 horas');
    }
  }

  // --- Avatar da Promessa (p. 25) ---
  const avatar = byId.get('fld022AvatarProm');
  assert(Boolean(avatar), 'Ator Avatar da Promessa [fld022AvatarProm] existe');
  if (avatar) {
    const sys = avatar.system || {};
    assert(avatar.name === 'Avatar da Promessa', `Nome do Avatar (obtido: "${avatar.name}")`);
    assert(sys.attributes?.nd === '3', `ND do Avatar é "3" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Espírito (fullgori)', `Raça do Avatar (obtido: ${sys.detalhes?.raca})`);
    assert(sys.attributes?.defesa?.value === 20, `Defesa do Avatar é 20 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 18, `Defesa base do Avatar é 18 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 2, `Destreza do Avatar é 2 (obtido: ${sys.atributos?.des?.value})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica do Avatar fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 120 && sys.attributes?.pv?.max === 120, `PV do Avatar é 120 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, `PM do Avatar é 0 (obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 0, `CD do Avatar é 0 (nenhuma CD declarada; obtido: ${sys.attributes?.cd})`);
    assert(sys.atributos?.for?.value === 4 && sys.atributos?.con?.value === 3 && sys.atributos?.sab?.value === 1, 'Atributos For 4 / Con 3 / Sab 1 do Avatar');
    assert(sys.atributos?.car?.value === -2, `Carisma do Avatar é -2 (obtido: ${sys.atributos?.car?.value})`);
    assert(
      /Int –@@/.test(sys.detalhes?.info || ''),
      `Placeholder "Int –@@" registrado em detalhes.info (obtido: "${sys.detalhes?.info}")`
    );
    assert(
      sys.detalhes?.resistencias === 'redução de dano 5, resistência a magia divina +5',
      `Resistências verbatim do Avatar (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(sys.tracos?.resistencias?.dano?.value === 5, `RD 5 aplicada em tracos.resistencias.dano (obtido: ${sys.tracos?.resistencias?.dano?.value})`);
    assert((sys.tracos?.ic?.value || []).includes('medo'), 'Imunidade a medo em tracos.ic (Apego Fanático)');
    assert(sys.detalhes?.equipamento === 'Promessa das Cinzas', `Equipamento verbatim do Avatar (obtido: "${sys.detalhes?.equipamento}")`);
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro do Avatar (obtido: "${sys.detalhes?.tesouro}")`);
    assert(/percepção às cegas/.test(sys.attributes?.sentidos?.custom || ''), 'Sentido "percepção às cegas" do Avatar');
    assert(sys.attributes?.movement?.walk?.base === 12, `Deslocamento 12m do Avatar (obtido: ${sys.attributes?.movement?.walk?.base})`);
    assert(
      sys.detalhes?.ataquescac === 'Promessa das Cinzas +14 (1d10+9, x3, mais 1d6 luz)',
      `Linha de ataque verbatim do Avatar (obtido: "${sys.detalhes?.ataquescac}")`
    );

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length === 34, `Avatar tem as 34 perícias (obtido: ${Object.keys(skills).length})`);
    assert(skills.inic?.value === 7, `Iniciativa do Avatar é +7 (obtido: ${skills.inic?.value})`);
    assert(skills.perc?.value === 5, `Percepção do Avatar é +5 (obtido: ${skills.perc?.value})`);

    assert(tokenFileExists(avatar.prototypeToken?.texture?.src), 'Arquivo de token do Avatar existe em assets/tokens/');
    assert(!String(avatar.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token do Avatar não é placeholder');
    assert(iconIsKnown(avatar.img), `Ícone do Avatar é do sistema (obtido: ${avatar.img})`);

    const items = itemsOf('fld022AvatarProm');
    const names = items.map(i => i.name);
    for (const habilidade of ['Investida Fulgaz', 'Julgamento Brutal', 'Apego Fanático', 'Teofagia', 'Imunidades Fullgori']) {
      assert(names.includes(habilidade), `Habilidade "${habilidade}" presente no Avatar`);
    }
    const weapon = items.find(i => i.type === 'arma');
    assert(Boolean(weapon), 'Avatar possui a alabarda como arma embutida');
    if (weapon) {
      assert(weapon.name === 'Promessa das Cinzas', `Arma do Avatar é "Promessa das Cinzas" (obtido: "${weapon.name}")`);
      assert(weapon.system?.dano === '1d10+9', `Dano da alabarda é 1d10+9 (obtido: ${weapon.system?.dano})`);
      assert(weapon.system?.criticoX === 3, `Crítico x3 (obtido: ${weapon.system?.criticoX})`);
      const rolls = weapon.system?.rolls || [];
      const danoExtra = rolls.find(r => r.key === 'dano2');
      assert(Boolean(danoExtra) && danoExtra.parts[0][0] === '1d6' && danoExtra.parts[0][1] === 'luz', 'Dano extra de 1d6 de luz estruturado em rolls[]');
    }
    const julgamento = items.find(i => i.name === 'Julgamento Brutal');
    if (julgamento) {
      assert(julgamento.system?.ativacao?.execucao === 'reaction', 'Julgamento Brutal é Reação');
      assert(/Uma vez por rodada/.test(String(julgamento.system?.description?.value || '')), 'Julgamento Brutal transcreve "Uma vez por rodada"');
      assert(!/ND\s*3/.test(String(julgamento.system?.description?.value || '')), 'Texto de "Julgamento Brutal" NÃO contém o selo "ND 3"');
    }
  }

  // --- Biografia canônica (Gate B): dupla citação, parágrafo Arial e rodapé Fonte ---
  for (const { doc } of npcRoots) {
    const bio = String(doc.system?.detalhes?.biography?.value || '');
    assert(bio.includes('#800000'), `Biografia de "${doc.name}" tem a citação da criatura (#800000)`);
    assert(bio.includes('#006400'), `Biografia de "${doc.name}" tem o observador de campo (#006400)`);
    assert(bio.includes('font-family:Arial'), `Biografia de "${doc.name}" tem o parágrafo descritivo Arial`);
    assert(bio.includes('Fonte:'), `Biografia de "${doc.name}" tem o rodapé "Fonte:" com página`);
    assert(/p\.\s?\d/.test(bio), `Biografia de "${doc.name}" cita a página de origem`);
    const errosVozes = errosDeVozes(bio, String(doc.name));
    assert(errosVozes.length === 0, `Biografia de "${doc.name}": ${errosVozes.join(' | ')}`);
  }

  // --- Perigos complexos ---
  for (const { key, doc } of hazardRoots) {
    assert(HAZARD_IDS.includes(doc._id), `Perigo [${key}] com _id canônico (obtido: ${doc._id})`);
    assert(doc.system?.attributes?.nd === '2', `Perigo "${doc.name}" tem ND 2 (obtido: ${doc.system?.attributes?.nd})`);
    assert(Boolean(doc.system?.detalhes?.goal?.trim()), `Perigo "${doc.name}" possui goal verbatim`);
    assert(Boolean(doc.system?.detalhes?.effects?.trim()), `Perigo "${doc.name}" possui effects verbatim`);
    assert(/<ul>[\s\S]*<li>/.test(String(doc.system?.detalhes?.actions || '')), `Perigo "${doc.name}" possui actions como <ul> com <li>`);
    assert(!/ND\s*2/.test(String(doc.system?.detalhes?.actions || '')), `actions de "${doc.name}" não carrega o selo de layout "ND 2"`);
    assert(tokenFileExists(doc.prototypeToken?.texture?.src), `Token 2MTT do perigo "${doc.name}" existe em assets/tokens/`);
    assert(!String(doc.prototypeToken?.texture?.src || '').includes('mystery-man'), `Token do perigo "${doc.name}" não é placeholder`);
    assert(iconIsKnown(doc.img), `Ícone do perigo "${doc.name}" é do sistema (obtido: ${doc.img})`);
  }

  const golem = byId.get('fld022GolemCaido');
  assert(Boolean(golem), 'Perigo complexo Golem Caído [fld022GolemCaido] existe');
  if (golem) {
    const actions = String(golem.system?.detalhes?.actions || '');
    assert((actions.match(/<li>/g) || []).length === 10, `Golem Caído tem 10 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
    const goal = String(golem.system?.detalhes?.goal || '');
    assert(
      goal.replace(/<[^>]+>/g, '').trim() === 'Remover o golem para desbloquear a entrada.',
      `Objetivo verbatim do Golem Caído (obtido: "${goal}")`
    );
    assert(/quatro sucessos antes de quatro falhas/.test(String(golem.system?.detalhes?.effects || '')), 'Golem Caído usa contador 4 sucessos x 4 falhas');
    assert(/A CD dos testes seguintes aumenta em \+5/.test(String(golem.system?.detalhes?.effects || '')), 'Golem Caído registra o +5 na CD após a 2ª falha');
    assert(/O perigo complexo deve ser reiniciado/.test(String(golem.system?.detalhes?.effects || '')), 'Golem Caído registra o reset do perigo');
    for (const cd of ['CD 20', 'CD 15', 'CD 18']) {
      assert(actions.includes(cd), `Golem Caído cita ${cd} verbatim`);
    }
  }

  const fuga = byId.get('fld022FugaDasMin');
  assert(Boolean(fuga), 'Perigo complexo Fuga das Minas [fld022FugaDasMin] existe');
  if (fuga) {
    const actions = String(fuga.system?.detalhes?.actions || '');
    const effects = String(fuga.system?.detalhes?.effects || '');
    assert((actions.match(/<li>/g) || []).length === 4, `Fuga das Minas tem 4 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
    const goalFuga = String(fuga.system?.detalhes?.goal || '');
    assert(
      goalFuga.replace(/<[^>]+>/g, '').trim() === 'Escapar das minas antes que tudo desabe.',
      `Objetivo verbatim da Fuga das Minas (obtido: "${goalFuga}")`
    );
    assert(/em 5 rodadas/.test(effects), 'Fuga das Minas registra o prazo de 5 rodadas');
    assert(/10d6 pontos de dano de impacto/.test(effects), 'Fuga das Minas registra a falha global de 10d6');
    assert(/CD 18/.test(actions) && /CD 23/.test(actions) && /CD 20/.test(actions) && /CD 15/.test(actions), 'Fuga das Minas cita as CDs 18/23/20/15 verbatim');
  }

  await db.close();
}

// ============================================================================
// 2. DIÁRIO (rt20-022-diarios)
// ============================================================================

const EXPECTED_PAGE_TITLES = [
  '1. Promessa de Cinzas — Abertura',
  '2. Parte 1 — Vozes de Pedra',
  '3. Parte 2 — As Minas de Pedrassol',
  '4. Parte 3 — Segredos Soterrados',
  '5. Parte 4 — Promessa Deturpada',
  '6. NPCs & Criaturas',
  '7. Referência rápida & créditos'
];

async function validateJournals(existingIds) {
  console.log('\n--- 2. Validando Diário da Edição 22 (rt20-022-diarios) ---');
  const db = await openPack('diarios');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres no diário: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld022|^p022/i.test(id), `ID com prefixo fld022/p022: "${id}"`);
  }

  assert(roots.length === 1, `Pack de diários deve conter 1 JournalEntry (obtido: ${roots.length})`);

  const journal = roots.find(e => e.key === `!journal!${JOURNAL_ID}`);
  assert(Boolean(journal), `Diário [${JOURNAL_ID}] existe`);
  if (!journal) {
    await db.close();
    return;
  }

  const jDoc = journal.doc;
  assert(jDoc.name === 'Fúlgor dos Deuses — Edição 22: Promessa de Cinzas', `Título do diário (obtido: "${jDoc.name}")`);
  assert(Array.isArray(jDoc.pages) && jDoc.pages.length === 7, `Diário deve ter 7 páginas (obtido: ${(jDoc.pages || []).length})`);
  assert(jDoc.ownership?.default === -1, `ownership.default do diário é -1 (obtido: ${jDoc.ownership?.default})`);

  const pages = entries.filter(e => e.key.startsWith(`!journal.pages!${JOURNAL_ID}.`)).map(e => e.doc);
  assert(pages.length === 7, `7 páginas materializadas no LevelDB (obtido: ${pages.length})`);

  for (const title of EXPECTED_PAGE_TITLES) {
    assert(pages.some(p => p.name === title), `Página "${title}" presente`);
  }

  let allContent = '';
  for (const page of pages) {
    const content = String(page.text?.content || '');
    assert(page.type === 'text', `Página "${page.name}" é do tipo text (obtido: ${page.type})`);
    assert(content.length > 500, `Página "${page.name}" tem conteúdo textual (>500 chars; obtido: ${content.length})`);
    assert(page.ownership?.default === -1, `Página "${page.name}" tem ownership.default -1`);
    assert(page.text?.format === 1, `Página "${page.name}" usa formato HTML (1)`);
    allContent += content;
  }

  // Todos os @UUID do diário devem resolver para documentos realmente gravados nos packs.
  const uuidRe = /@UUID\[([^\]]+)\]/g;
  const uuids = new Set();
  let m;
  while ((m = uuidRe.exec(allContent)) !== null) {
    uuids.add(m[1]);
  }
  assert(uuids.size >= 9, `Diário referencia ao menos 9 documentos distintos via @UUID (obtido: ${uuids.size})`);

  const packOfNs = {
    'rt20-022-ameacas': existingIds.ameacas,
    'rt20-022-diarios': new Set([JOURNAL_ID]),
    'rt20-022-tabelas': existingIds.tabelas,
    'rt20-022-macros': existingIds.macros,
    'rt20-022-poderes': existingIds.poderes
  };

  for (const uuid of uuids) {
    const parts = uuid.split('.');
    assert(parts[0] === 'Compendium' && parts[1] === 'compendios-para-t20', `@UUID "${uuid}" aponta para este módulo`);
    const packName = parts[2];
    const docType = parts[3];
    const docId = parts[4];
    assert(Boolean(packOfNs[packName]), `@UUID "${uuid}" usa pack desta edição (obtido: ${packName})`);
    assert(['Actor', 'Item', 'RollTable', 'Macro', 'JournalEntry'].includes(docType), `@UUID "${uuid}" tem tipo de documento reconhecido (obtido: ${docType})`);
    assert(ID_RE.test(docId || ''), `@UUID "${uuid}" tem ID de 16 caracteres`);
    if (packOfNs[packName]) {
      assert(packOfNs[packName].has(docId), `@UUID "${uuid}" resolve para documento existente no pack ${packName}`);
    }
  }

  for (const id of ACTOR_IDS) {
    assert(allContent.includes(`Actor.${id}`), `Diário referencia o ator desta edição via @UUID: ${id}`);
  }
  for (const id of TABLE_IDS) {
    assert(allContent.includes(`RollTable.${id}`), `Diário referencia a tabela desta edição: ${id}`);
  }
  assert(allContent.includes(`Macro.${MACRO_ID}`), `Diário referencia a macro ${MACRO_ID}`);
  assert(allContent.includes(`Item.${ITEM_ID}`), `Diário referencia a parceira ${ITEM_ID}`);
  assert(/Thalgrimm/.test(allContent), 'Diário traz a carta de Thalgrimm (sem persona inventada)');
  assert(!/Grunk Ferroforja/.test(allContent), 'Diário não usa persona inventada (Grunk Ferroforja)');
  assert(/Glória à Humanidade/.test(allContent), 'Gancho para a próxima aventura (Glória à Humanidade) presente');
  assert(/2º nível/.test(allContent) && /3º nível/.test(allContent), 'Diário registra o nível inicial (2º) e final (3º)');

  await db.close();
}

// ============================================================================
// 3. TABELAS (rt20-022-tabelas)
// ============================================================================

const TABLE_EXPECTATIONS = [
  {
    id: 'fld022TabEnconts',
    formula: '1d8',
    count: 7,
    ranges: [[1, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]],
    names: ['Câmara Vazia', 'Patrulha Slark', 'Emboscada Slark', 'Corredor Sinistro', 'Desmoronamento', 'Aranha Gigante', 'Matilha Terrier']
  },
  {
    id: 'fld022TabTerrier',
    formula: '1d6',
    count: 3,
    ranges: [[1, 3], [4, 5], [6, 6]],
    names: ['1-3) Atacam', '4-5) Fogem', '6) Ignoram os personagens']
  },
  {
    id: 'fld022TabFugaMin',
    formula: '1d6',
    count: 4,
    ranges: [[1, 2], [3, 4], [5, 5], [6, 6]],
    names: ['1-2) Destroços', '3-4) Fenda no chão', '5) Bloqueio', '6) Passagem livre']
  }
];

async function validateTables() {
  console.log('\n--- 3. Validando Tabelas da Edição 22 (rt20-022-tabelas) ---');
  const db = await openPack('tabelas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na tabela: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld022|^res022/i.test(id), `ID com prefixo fld022/res022: "${id}"`);
  }

  assert(roots.length === TABLE_EXPECTATIONS.length, `Pack de tabelas deve conter ${TABLE_EXPECTATIONS.length} RollTable (obtido: ${roots.length})`);

  for (const expected of TABLE_EXPECTATIONS) {
    const table = roots.find(e => e.key === `!tables!${expected.id}`);
    assert(Boolean(table), `Tabela [${expected.id}] existe`);
    if (!table) continue;

    const tDoc = table.doc;
    assert(tDoc.formula === expected.formula, `Fórmula de [${expected.id}] é ${expected.formula} (obtido: ${tDoc.formula})`);
    assert(
      Array.isArray(tDoc.results) && tDoc.results.length === expected.count,
      `[${expected.id}] tem ${expected.count} resultados (obtido: ${(tDoc.results || []).length})`
    );
    assert(iconIsKnown(tDoc.img), `Ícone da tabela [${expected.id}] é do sistema (obtido: ${tDoc.img})`);
    assert(Boolean(String(tDoc.description || '').trim()), `Tabela [${expected.id}] tem descrição com a página de origem`);

    const results = entries.filter(e => e.key.startsWith(`!tables.results!${expected.id}.`)).map(e => e.doc);
    assert(results.length === expected.count, `[${expected.id}] resultados materializados (obtido: ${results.length})`);

    expected.ranges.forEach(([from, to], idx) => {
      const res = results.find(r => r.range?.[0] === from && r.range?.[1] === to);
      assert(Boolean(res), `[${expected.id}] possui a faixa ${from}-${to}`);
      if (res) {
        assert(Boolean(res.name), `[${expected.id}] faixa ${from}-${to} tem nome`);
        assert(String(res.text || '').length > 3, `[${expected.id}] faixa ${from}-${to} tem texto verbatim`);
        assert(res.type === 'text', `[${expected.id}] faixa ${from}-${to} é do tipo text`);
      }
      if (expected.names[idx]) {
        assert(results.some(r => r.name === expected.names[idx]), `[${expected.id}] resultado "${expected.names[idx]}" presente`);
      }
    });
  }

  const encontros = entries.filter(e => e.key.startsWith('!tables.results!fld022TabEnconts.')).map(e => e.doc);
  const patrulha = encontros.find(r => r.name === 'Patrulha Slark');
  assert(Boolean(patrulha) && /Slarks x1d4/.test(String(patrulha.text) + String(patrulha.description)), 'Encontro 3 cita "Slarks x1d4" verbatim');
  const desmoronamento = encontros.find(r => r.name === 'Desmoronamento');
  assert(Boolean(desmoronamento) && /6d6 pontos de dano de impacto/.test(String(desmoronamento.description)), 'Encontro 6 cita 6d6 verbatim');
  assert(
    Boolean(desmoronamento) && /Desabamento/.test(String(desmoronamento.description)),
    'Encontro 6 registra a divergência "Desmoronamento" × "Desabamento" do PDF'
  );

  const fugaD6 = entries.filter(e => e.key.startsWith('!tables.results!fld022TabFugaMin.')).map(e => e.doc);
  const bloqueio = fugaD6.find(r => r.range?.[0] === 5);
  assert(Boolean(bloqueio) && /CD 15/.test(String(bloqueio.text)), 'Fuga das Minas: resultado 5 cita Atletismo CD 15 verbatim');
  const passagem = fugaD6.find(r => r.range?.[0] === 6);
  assert(Boolean(passagem) && /Passagem livre/.test(String(passagem.text)), 'Fuga das Minas: resultado 6 é "Passagem livre"');

  const terriers = entries.filter(e => e.key.startsWith('!tables.results!fld022TabTerrier.')).map(e => e.doc);
  const seis = terriers.find(r => r.range?.[0] === 6);
  assert(Boolean(seis) && /familiar/.test(String(seis.text)), 'Terriers: resultado 6 menciona o familiar');

  await db.close();
}

// ============================================================================
// 4. MACROS (rt20-022-macros)
// ============================================================================

async function validateMacros() {
  console.log('\n--- 4. Validando Macro da Edição 22 (rt20-022-macros) ---');
  const db = await openPack('macros');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na macro: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld022/i.test(id), `ID com prefixo fld022: "${id}"`);
  }

  assert(roots.length === 1, `Pack de macros deve conter 1 Macro (obtido: ${roots.length})`);

  const macro = roots.find(e => e.key === `!macros!${MACRO_ID}`);
  assert(Boolean(macro), `Macro [${MACRO_ID}] existe`);
  if (macro) {
    const mDoc = macro.doc;
    const cmd = String(mDoc.command || '');
    assert(mDoc.type === 'script', `Macro é do tipo script (obtido: ${mDoc.type})`);
    assert(cmd.length > 1000, `Macro tem script substancial (obtido: ${cmd.length} chars)`);
    assert(/DialogV2/.test(cmd) && /new Dialog\(/.test(cmd), 'Macro usa DialogV2 com fallback para Dialog (v12–v14)');
    assert(/Golem Caído/.test(cmd) && /Exploração das Minas/.test(cmd) && /Descida ao Covil/.test(cmd) && /Fuga das Minas/.test(cmd), 'Macro tem seletor com os 4 perigos com estado');
    assert(/golem: \{ nome: "Golem Caído", suc: 4, fal: 4 \}/.test(cmd), 'Macro define o contador 4 x 4 do Golem Caído');
    assert(/fuga: \{ nome: "Fuga das Minas", suc: 3, fal: 5 \}/.test(cmd), 'Macro define o prazo de 5 rodadas da Fuga das Minas');
    assert(/a CD dos testes seguintes aumenta em \+5/.test(cmd), 'Macro aplica o +5 na CD após a 2ª falha');
    assert(/O perigo complexo deve ser reiniciado/.test(cmd), 'Macro reinicia o perigo na 4ª falha');
    assert(/new Roll\("1d" \+ lados\)/.test(cmd), 'Macro rola dados (1d6/1d8) por Roll');
    assert(/descida/.test(cmd) && /patrulha slark de 1d4 criaturas/.test(cmd), 'Macro trata a Descida ao Covil (3 falhas -> 1d4 slarks)');
    assert(/ENCONTROS\[total - 1\]/.test(cmd), 'Macro resolve o encontro aleatório 1d8');
    assert(/FALHAS\[p\.perigo\]/.test(cmd), 'Macro aplica os efeitos escalonados de falha');
    assert(/game\.user\.setFlag\("world", FLAG_KEY/.test(cmd), 'Macro persiste o estado em flag do usuário');
    assert(!/Grunk Ferroforja/.test(cmd), 'Macro não usa persona inventada');
    assert(iconIsKnown(mDoc.img), `Ícone da macro é do sistema (obtido: ${mDoc.img})`);
  }

  await db.close();
}

// ============================================================================
// 5. PARCEIRA (rt20-022-poderes)
// ============================================================================

async function validateItems() {
  console.log('\n--- 5. Validando Item/Parceira da Edição 22 (rt20-022-poderes) ---');
  const db = await openPack('poderes');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres no pack de itens: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld022/i.test(id), `ID com prefixo fld022: "${id}"`);
  }

  assert(roots.length === 1, `Pack de itens deve conter 1 documento (obtido: ${roots.length})`);

  const item = roots.find(e => e.key === `!items!${ITEM_ID}`);
  assert(Boolean(item), `Item [${ITEM_ID}] existe`);
  if (item) {
    const iDoc = item.doc;
    const desc = String(iDoc.system?.description?.value || '');
    assert(iDoc.name === 'Parceira: Miriane de Thyatis', `Nome do item/parceira (obtido: "${iDoc.name}")`);
    assert(iDoc.type === 'poder', `Item é do tipo poder (obtido: ${iDoc.type})`);
    assert(iDoc.system?.subtipo === 'parceiro', `Subtipo "parceiro" (obtido: ${iDoc.system?.subtipo})`);
    assert(/gastar 1 PM para curar 1d8\+1 PV de uma criatura adjacente/.test(desc), 'Regra de parceira transcrita verbatim (p. 15)');
    assert(/25 PV, Defesa 14/.test(desc), 'Mini-regras de NPC (25 PV, Defesa 14) transcritas');
    assert(/Thyatis/.test(desc), 'Item cita Thyatis');
    const rolls = iDoc.system?.rolls || [];
    const cura = rolls.find(r => r.parts?.[0]?.[0] === '1d8+1' && r.parts?.[0]?.[1] === 'curapv');
    assert(Boolean(cura), 'Rolagem de cura 1d8+1 estruturada em rolls[] (dano de tipo curapv)');
    assert(iconIsKnown(iDoc.img), `Ícone do item é do sistema (obtido: ${iDoc.img})`);
  }

  await db.close();
}

// ============================================================================
// main
// ============================================================================

async function collectIds(packKey) {
  const db = await openPack(packKey);
  const ids = new Set();
  for await (const [key] of db.iterator()) {
    if (key.startsWith('!folders')) continue;
    const id = key.includes('.') ? key.split('.')[0].split('!')[2] || key.split('.').pop() : key.split('!').pop();
    if (key.includes('.')) {
      ids.add(key.split('.').pop());
    } else {
      ids.add(id);
    }
  }
  await db.close();
  return ids;
}

async function main() {
  console.log('='.repeat(80));
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — FÚLGOR DOS DEUSES (EDIÇÃO 22)');
  console.log('='.repeat(80));

  const existingIds = {
    ameacas: await collectIds('ameacas'),
    tabelas: await collectIds('tabelas'),
    macros: await collectIds('macros')
  };
  existingIds.poderes = new Set();
  const poderesDb = await openPack('poderes');
  for await (const [key] of poderesDb.iterator()) {
    if (!key.includes('.')) existingIds.poderes.add(key.split('!').pop());
    else existingIds.poderes.add(key.split('.').pop());
  }
  await poderesDb.close();

  await validateThreats();
  await validateJournals(existingIds);
  await validateTables();
  await validateMacros();
  await validateItems();

  console.log('\n' + '='.repeat(80));
  console.log(`Total de verificações realizadas: ${totalChecks}`);
  console.log(`Total de erros encontrados: ${errors}`);
  if (errors === 0) {
    console.log('🎉 100% DE APROVAÇÃO! Todos os materiais da Edição 22 estão em conformidade canônica estrita!');
  } else {
    console.error('⚠️ ALERTA: Foram detectadas não-conformidades na Edição 22.');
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

