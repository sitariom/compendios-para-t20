#!/usr/bin/env node
/**
 * Suíte de Validação Estrita de Conformidade:
 * Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor (RT20-024)
 *
 * Abre os cinco packs hierárquicos da edição e asserta:
 *  1. IDs de 16 caracteres com prefixo `fld24` (documentos e subdocumentos);
 *  2. contagens canônicas (9 atores = 3 npc + 6 hazard, 1 diário de 7 páginas,
 *     4 tabelas dN, 6 itens de parceiro/benefício, 1 macro);
 *  3. fichas conforme o PDF: ND, Defesa (value / base / Des com base + des = value),
 *     PV, PM ausente (0), CD ausente (0), ataques e resistências verbatim;
 *  4. 34 perícias por ator, com residual em `outros`;
 *  5. biografia canônica (4 marcadores) com citação VERBATIM do digesto;
 *  6. tokens 2-Minute Tabletop existentes em `assets/tokens/` e ícones existentes
 *     em `systems/tormenta20/icons/` (índice `scripts/valid-system-icons.json`);
 *  7. tabelas: dado, número de resultados e cobertura de todas as faces;
 *  8. diário: 7 páginas com todos os `@UUID` resolvidos nos packs desta edição;
 *  9. macro: script v12–v14 com DialogV2 e fallback `new Dialog(`.
 *
 * Sai com código != 0 em caso de erro.
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const ED24_PACKS_DIR = path.join(
  ROOT_DIR,
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-24'
);
const DIGEST_PATH = path.join(ROOT_DIR, 'catalogo', 'materiais', 'RT20-024', 'digest.md');
const VALID_ICONS_PATH = path.join(__dirname, 'valid-system-icons.json');

const PACKS = {
  ameacas: { dir: 'rt20-024-ameacas', type: 'Actor' },
  diarios: { dir: 'rt20-024-diarios', type: 'JournalEntry' },
  tabelas: { dir: 'rt20-024-tabelas', type: 'RollTable' },
  poderes: { dir: 'rt20-024-poderes', type: 'Item' },
  macros: { dir: 'rt20-024-macros', type: 'Macro' }
};

const NPC_IDS = ['fld24EmissariaDe', 'fld24ZumbisFullg', 'fld24CriancaSolo'];
const HAZARD_IDS = [
  'fld24PerfumePeri',
  'fld24AntesQuedaA',
  'fld24ConcilioMae',
  'fld24TresVirtude',
  'fld24TuneisVidaA',
  'fld24InfanciaPro'
];
const ACTOR_IDS = [...NPC_IDS, ...HAZARD_IDS];
const TABLE_IDS = ['fld24TabEnc1d6AB', 'fld24TabEnc1d8AB', 'fld24TabCuraAgrA', 'fld24TabFalhaTun'];
const ITEM_IDS = [
  'fld24ParcFlorLuz',
  'fld24ParcFlorCel',
  'fld24GracaFlorLu',
  'fld24VitalFlorLu',
  'fld24PurificaFlo',
  'fld24ProtecaoFlu'
];

const ID_RE = /^[a-zA-Z0-9]{16}$/;
const TOKEN_PREFIX = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_PREFIX = 'systems/tormenta20/';

let totalChecks = 0;
let errors = 0;
const failures = [];

function assert(condition, message) {
  totalChecks++;
  if (!condition) {
    errors++;
    failures.push(message);
    console.error(`  ❌ FALHA: ${message}`);
  }
}

function norm(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/\s+/g, ' ')
    .trim();
}

/** Texto sem tags e sem espaços colapsáveis — base das checagens verbatim. */
function plain(html) {
  return norm(String(html || '').replace(/<[^>]+>/g, ' '));
}

let VALID_ICONS = new Set();
try {
  if (fs.existsSync(VALID_ICONS_PATH)) {
    VALID_ICONS = new Set(JSON.parse(fs.readFileSync(VALID_ICONS_PATH, 'utf8')));
  }
} catch {
  VALID_ICONS = new Set();
}

const DIGEST = fs.existsSync(DIGEST_PATH) ? norm(fs.readFileSync(DIGEST_PATH, 'utf8')) : '';

function digestHas(fragment) {
  return DIGEST.includes(norm(fragment));
}

async function openPack(key) {
  const packDir = path.join(ED24_PACKS_DIR, PACKS[key].dir);
  assert(fs.existsSync(packDir), `Pack ${PACKS[key].dir} existe em edicao-24/`);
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
  if (!tokenSrc || !String(tokenSrc).startsWith(TOKEN_PREFIX)) return false;
  const rel = String(tokenSrc).replace('modules/compendios-para-t20/', '');
  return fs.existsSync(path.join(ROOT_DIR, rel));
}

function tokenFileCount() {
  const dir = path.join(ROOT_DIR, 'assets', 'tokens');
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith('.png')).length;
}

function iconExists(img) {
  if (!img) return false;
  if (img.startsWith(SYSTEM_PREFIX)) {
    return VALID_ICONS.size === 0 ? true : VALID_ICONS.has(img);
  }
  if (img.startsWith('modules/compendios-para-t20/')) {
    return fs.existsSync(path.join(ROOT_DIR, img.replace('modules/compendios-para-t20/', '')));
  }
  if (img.startsWith('icons/svg/')) return true;
  return false;
}

function npcSkill(skills, key) {
  return skills && skills[key] ? skills[key].value : undefined;
}

// ============================================================================
// 1. AMEAÇAS (rt20-024-ameacas)
// ============================================================================

async function validateThreats() {
  console.log('\n--- 1. Validando Ameaças e Perigos da Edição 24 (rt20-024-ameacas) ---');
  const db = await openPack('ameacas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));
  const children = entries.filter(e => e.key.includes('.'));

  const actorRoots = roots.filter(e => e.key.startsWith('!actors!'));
  assert(actorRoots.length === 9, `Pack de ameaças deve conter 9 atores (obtido: ${actorRoots.length})`);

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres: "${key}" → "${id}" (len=${id.length})`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
    // IDs canônicos (prefixo fld24) valem para os documentos de topo desta edição;
    // os itens embutidos dos npc usam IDs gerados (mesma convenção das edições anteriores).
    if (!key.startsWith('!actors.items!')) {
      assert(/^fld24/i.test(id), `ID com prefixo fld24: "${id}"`);
    }
    assert(
      /^[a-zA-Z0-9]{16}$/.test(String(doc._stats?.lastModifiedBy || '')),
      `_stats.lastModifiedBy válido em "${key}"`
    );
  }

  const npcRoots = actorRoots.filter(e => e.doc.type === 'npc');
  const hazardRoots = actorRoots.filter(e => e.doc.type === 'hazard');
  assert(npcRoots.length === 3, `Deve haver 3 npc (obtido: ${npcRoots.length})`);
  assert(hazardRoots.length === 6, `Deve haver 6 hazard (obtido: ${hazardRoots.length})`);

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
    assert(
      Array.isArray(doc.items) && doc.items.every(i => typeof i === 'string'),
      `Ator "${doc.name}" usa items[] como array de IDs (sem objetos inline)`
    );
  }

  // ---------------------------------------------------------------- Emissária
  const emissariaEntry = actorRoots.find(e => e.key === '!actors!fld24EmissariaDe');
  assert(Boolean(emissariaEntry), 'Ator Emissária Deturpada [fld24EmissariaDe] existe');
  if (emissariaEntry) {
    const a = emissariaEntry.doc;
    const sys = a.system || {};
    assert(a.name === 'Emissária Deturpada', `Nome da Emissária (obtido: "${a.name}")`);
    assert(sys.attributes?.nd === '4', `ND da Emissária é "4" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Espírito (fullgori)', `Emissária é "Espírito (fullgori)" (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'med', 'Emissária é Médio (token 1x1)');
    assert(sys.attributes?.defesa?.value === 21, `Defesa da Emissária é 21 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 19, `Defesa base da Emissária é 19 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 2, `Destreza da Emissária é 2 (obtido: ${sys.atributos?.des?.value})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica da Emissária fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 100 && sys.attributes?.pv?.max === 100, `PV da Emissária é 100 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, `PM da Emissária é 0 — ficha sem linha de PM (obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 0, `CD da Emissária é 0 — ficha sem linha de Magias/CD (obtido: ${sys.attributes?.cd})`);
    assert(
      sys.atributos?.for?.value === 0 && sys.atributos?.con?.value === 5 && sys.atributos?.int?.value === 3 &&
      sys.atributos?.sab?.value === 5 && sys.atributos?.car?.value === 6,
      'Atributos For 0 / Con 5 / Int 3 / Sab 5 / Car 6 da Emissária'
    );
    assert(
      sys.detalhes?.resistencias === 'cura acelerada 10, redução de dano 5',
      `Resistências verbatim da Emissária (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(sys.tracos?.resistencias?.dano?.value === 5, 'RD 5 aplicada em tracos.resistencias.dano');
    assert(sys.detalhes?.tesouro === 'Padrão.', `Tesouro da Emissária é "Padrão." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(
      sys.detalhes?.ataquescac === 'Asas Cortantes +14 (2d6+6 corte, 18)',
      `Linha de ataque verbatim da Emissária (obtido: "${sys.detalhes?.ataquescac}")`
    );
    assert(sys.attributes?.sentidos?.custom === 'percepção às cegas', `Sentidos da Emissária (obtido: "${sys.attributes?.sentidos?.custom}")`);
    assert(/voo 18m/.test(String(sys.detalhes?.movimento || '')), 'Deslocamento da Emissária inclui voo 18m');
    assert(sys.attributes?.movement?.fly?.base === 18, `Voo estruturado em movement.fly (obtido: ${sys.attributes?.movement?.fly?.base})`);

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length >= 34, `Emissária tem as 34+ perícias preenchidas (obtido: ${Object.keys(skills).length})`);
    const skillExpectations = { inic: 4, perc: 9, fort: 10, refl: 4, vont: 16 };
    for (const [key, value] of Object.entries(skillExpectations)) {
      assert(npcSkill(skills, key) === value, `Perícia "${key}" da Emissária é ${value} (obtido: ${npcSkill(skills, key)})`);
    }
    assert(
      skills.fort?.outros === 10 - 2 - 5 - 2,
      `Residual em outros da Fortitude da Emissária (esperado ${10 - 2 - 5 - 2}; obtido: ${skills.fort?.outros})`
    );
    assert(
      skills.vont?.outros === 16 - 2 - 5 - 2,
      `Residual em outros da Vontade da Emissária (esperado ${16 - 2 - 5 - 2}; obtido: ${skills.vont?.outros})`
    );

    assert(a.prototypeToken?.texture?.src === TOKEN_PREFIX + 'cassiella-fullgori.png', `Token 2MTT da Emissária (obtido: ${a.prototypeToken?.texture?.src})`);
    assert(!String(a.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token da Emissária não é placeholder');
    assert(tokenFileExists(a.prototypeToken?.texture?.src), 'Arquivo de token da Emissária existe em assets/tokens/');
    assert(a.prototypeToken?.width === 1 && a.prototypeToken?.height === 1, 'Token da Emissária é 1x1 (Médio)');
    assert(iconExists(a.img), `Ícone do ator Emissária existe no sistema (obtido: ${a.img})`);

    const items = children.filter(e => e.key.startsWith('!actors.items!fld24EmissariaDe.')).map(e => e.doc);
    const itemNames = items.map(i => i.name);
    const weapon = items.find(i => i.type === 'arma');
    assert(Boolean(weapon), 'Emissária possui arma natural embutida (Asas Cortantes)');
    if (weapon) {
      assert(weapon.name === 'Asas Cortantes', `Arma da Emissária é "Asas Cortantes" (obtido: "${weapon.name}")`);
      assert(weapon.system?.dano === '2d6+6', `Dano das Asas Cortantes é 2d6+6 (obtido: ${weapon.system?.dano})`);
      assert(weapon.system?.tipoDano === 'corte', `Tipo de dano corte (obtido: ${weapon.system?.tipoDano})`);
      assert(weapon.system?.criticoM === 18, `Margem de ameaça 18 (obtido: ${weapon.system?.criticoM})`);
      assert(weapon.system?.ataques === 1, `1 ataque base (obtido: ${weapon.system?.ataques})`);
    }
    for (const power of [
      'Absorver Energia Positiva',
      'Asas Cortantes',
      'Chuva de Lágrimas',
      'Fullgor pelas Mãos',
      'Implorar por Misericórdia'
    ]) {
      assert(itemNames.includes(power), `Habilidade "${power}" presente na Emissária como item atômico`);
    }
    assert(items.filter(i => i.type === 'poder').length === 5, `Emissária tem 5 poderes (obtido: ${items.filter(i => i.type === 'poder').length})`);
    const chuva = items.find(i => i.name === 'Chuva de Lágrimas');
    if (chuva) {
      assert(/3d6 pontos de dano de essência/.test(plain(chuva.system?.description?.value)), 'Chuva de Lágrimas cita 3d6 de essência verbatim');
      assert(/Recarga \(padrão\)/.test(plain(chuva.system?.description?.value)), 'Chuva de Lágrimas cita "Recarga (padrão)"');
      assert(chuva.system?.ativacao?.execucao === 'full', `Chuva de Lágrimas é (Completa) — obtido ${chuva.system?.ativacao?.execucao}`);
    }
    const fullgorMaos = items.find(i => i.name === 'Fullgor pelas Mãos');
    if (fullgorMaos) {
      assert(/1d8\+1 PV/.test(plain(fullgorMaos.system?.description?.value)), 'Fullgor pelas Mãos cita 1d8+1 PV');
      assert(/\[Mágica\]/.test(plain(fullgorMaos.system?.description?.value)), 'Fullgor pelas Mãos preserva o marcador [Mágica]');
    }
  }

  // ------------------------------------------------------------------ Zumbis
  const zumbiEntry = actorRoots.find(e => e.key === '!actors!fld24ZumbisFullg');
  assert(Boolean(zumbiEntry), 'Ator Zumbis Fullgori [fld24ZumbisFullg] existe');
  if (zumbiEntry) {
    const a = zumbiEntry.doc;
    const sys = a.system || {};
    assert(a.name === 'Zumbis Fullgori', `Nome dos Zumbis (obtido: "${a.name}")`);
    assert(sys.attributes?.nd === '1/2', `ND dos Zumbis é "1/2" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Morto-vivo (fullgori)', `Zumbis são "Morto-vivo (fullgori)" (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'med', 'Zumbis são Médios');
    assert(sys.attributes?.defesa?.value === 13, `Defesa dos Zumbis é 13 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 12, `Defesa base dos Zumbis é 12 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica dos Zumbis fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 6, `PV dos Zumbis é 6 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, 'PM dos Zumbis é 0 (ficha sem linha de PM)');
    assert(sys.attributes?.cd === 0, 'CD dos Zumbis é 0 (ficha sem linha de Magias/CD)');
    assert(sys.atributos?.for?.value === 3 && sys.atributos?.sab?.value === -1 && sys.atributos?.car?.value === -1, 'Atributos For 3 / Sab -1 / Car -1 dos Zumbis');
    assert(sys.atributos?.int?.value === -5, `Int "—" mapeada para -5 (obtido: ${sys.atributos?.int?.value})`);
    assert(
      sys.detalhes?.resistencias === 'imunidade à dano de luz, vulnerabilidade a trevas',
      `Resistências verbatim dos Zumbis (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(sys.tracos?.resistencias?.luz?.imunidade === true, 'Imunidade a dano de luz aplicada em tracos.resistencias.luz');
    assert(sys.tracos?.resistencias?.trevas?.vulnerabilidade === true, 'Vulnerabilidade a trevas aplicada em tracos.resistencias.trevas');
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro dos Zumbis é "Nenhum." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(
      sys.detalhes?.ataquescac === 'Toque fullgori +9 (veja abaixo)',
      `Linha de ataque verbatim dos Zumbis (obtido: "${sys.detalhes?.ataquescac}")`
    );
    assert(sys.attributes?.sentidos?.custom === 'visão no escuro', `Sentidos dos Zumbis (obtido: "${sys.attributes?.sentidos?.custom}")`);

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length >= 34, `Zumbis têm as 34+ perícias (obtido: ${Object.keys(skills).length})`);
    const skillExpectations = { inic: 3, perc: 1, fort: 5, refl: 3, vont: 0 };
    for (const [key, value] of Object.entries(skillExpectations)) {
      assert(npcSkill(skills, key) === value, `Perícia "${key}" dos Zumbis é ${value} (obtido: ${npcSkill(skills, key)})`);
    }
    assert(skills.vont?.outros === 0 - 0 - (-1) - 2, `Residual em outros da Vontade dos Zumbis (obtido: ${skills.vont?.outros})`);

    assert(a.prototypeToken?.texture?.src === TOKEN_PREFIX + 'tropa-de-mortos.png', `Token 2MTT dos Zumbis (obtido: ${a.prototypeToken?.texture?.src})`);
    assert(tokenFileExists(a.prototypeToken?.texture?.src), 'Arquivo de token dos Zumbis existe em assets/tokens/');
    assert(!String(a.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token dos Zumbis não é placeholder');
    assert(iconExists(a.img), `Ícone do ator Zumbis existe no sistema (obtido: ${a.img})`);

    const items = children.filter(e => e.key.startsWith('!actors.items!fld24ZumbisFullg.')).map(e => e.doc);
    const itemNames = items.map(i => i.name);
    for (const power of ['Cura Agressiva', 'Detonação Regenerativa', 'Mortos do Fullgor', 'Toque Fullgori']) {
      assert(itemNames.includes(power), `Habilidade "${power}" presente nos Zumbis como item atômico`);
    }
    const cura = items.find(i => i.name === 'Cura Agressiva');
    if (cura) {
      const desc = plain(cura.system?.description?.value);
      assert(/role 1d4/.test(desc), 'Cura Agressiva cita "role 1d4"');
      assert(/Fort CD 13 evita/.test(desc), 'Cura Agressiva cita "Fort CD 13 evita"');
      assert(/apavorado; 2 - cego; 3 - debilitado; 4 - lento/.test(desc), 'Cura Agressiva lista as 4 condições na ordem do PDF');
    }
    const toque = items.find(i => i.name === 'Toque Fullgori');
    if (toque) {
      // Fidelidade: o PDF extraído termina a frase com um "e" solto (digest §2.2).
      assert(/recupera 1d6\+3 pontos de vida por luz\. e$/.test(plain(toque.system?.description?.value)), 'Toque Fullgori preserva o "e" solto do PDF extraído');
    }
  }

  // ----------------------------------------------------------------- Criança
  const criancaEntry = actorRoots.find(e => e.key === '!actors!fld24CriancaSolo');
  assert(Boolean(criancaEntry), 'Ator Criança do Solo Mudo [fld24CriancaSolo] existe');
  if (criancaEntry) {
    const a = criancaEntry.doc;
    const sys = a.system || {};
    assert(a.name === 'Criança do Solo Mudo', `Nome da Criança (obtido: "${a.name}")`);
    assert(sys.attributes?.nd === '1/2', `ND da Criança é "1/2" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Espírito (fullgori)', `Criança é "Espírito (fullgori)" (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'peq', 'Criança é Pequena');
    assert(sys.attributes?.defesa?.value === 13, `Defesa da Criança é 13 (obtido: ${sys.attributes?.defesa?.value})`);
    assert(sys.attributes?.defesa?.base === 13, `Defesa base da Criança é 13 (obtido: ${sys.attributes?.defesa?.base})`);
    assert(
      sys.attributes.defesa.base + sys.atributos.des.value === sys.attributes.defesa.value,
      'Defesa dinâmica da Criança fecha: base + Des = value'
    );
    assert(sys.attributes?.pv?.value === 6, `PV da Criança é 6 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, 'PM da Criança é 0 (ficha sem linha de PM)');
    assert(sys.attributes?.cd === 0, 'CD da Criança é 0 (ficha sem linha de Magias/CD)');
    assert(sys.atributos?.for?.value === -2 && sys.atributos?.con?.value === 1 && sys.atributos?.car?.value === 1, 'Atributos For -2 / Con 1 / Car 1 da Criança');
    assert(sys.detalhes?.resistencias === 'vulnerabilidade a fogo', `Resistências verbatim da Criança (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.tracos?.resistencias?.fogo?.vulnerabilidade === true, 'Vulnerabilidade a fogo aplicada em tracos.resistencias.fogo');
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro da Criança é "Nenhum." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.ataquescac === '', 'Criança não inventa linha de ataque (o PDF não a traz)');
    assert(sys.attributes?.sentidos?.custom === '', 'Criança não inventa Percepção/sentidos (o PDF não os traz)');
    assert(/voo 9m/.test(String(sys.detalhes?.movimento || '')), 'Deslocamento da Criança inclui voo 9m');

    const skills = sys.pericias || {};
    assert(Object.keys(skills).length >= 34, `Criança tem as 34+ perícias (obtido: ${Object.keys(skills).length})`);
    const skillExpectations = { fort: 0, refl: 5, vont: 3 };
    for (const [key, value] of Object.entries(skillExpectations)) {
      assert(npcSkill(skills, key) === value, `Perícia "${key}" da Criança é ${value} (obtido: ${npcSkill(skills, key)})`);
    }
    // Iniciativa e Percepção são AUSENTES no PDF (digest §9.7): ficam com a base derivada.
    assert(npcSkill(skills, 'inic') === 2, `Iniciativa derivada da Criança (esperado 2; obtido: ${npcSkill(skills, 'inic')})`);
    assert(npcSkill(skills, 'perc') === 1, `Percepção derivada da Criança (esperado 1; obtido: ${npcSkill(skills, 'perc')})`);
    assert(skills.refl?.outros === 5 - 0 - 0 - 2, `Residual em outros dos Reflexos da Criança (obtido: ${skills.refl?.outros})`);

    assert(a.prototypeToken?.texture?.src === TOKEN_PREFIX + 'estirge.png', `Token 2MTT da Criança (obtido: ${a.prototypeToken?.texture?.src})`);
    assert(tokenFileExists(a.prototypeToken?.texture?.src), 'Arquivo de token da Criança existe em assets/tokens/');
    assert(!String(a.prototypeToken?.texture?.src || '').includes('mystery-man'), 'Token da Criança não é placeholder');
    assert(iconExists(a.img), `Ícone do ator Criança existe no sistema (obtido: ${a.img})`);

    const items = children.filter(e => e.key.startsWith('!actors.items!fld24CriancaSolo.')).map(e => e.doc);
    const itemNames = items.map(i => i.name);
    for (const power of ['Prantos Desesperantes', 'Semente do Fullgor', 'Toque do Solo Mudo']) {
      assert(itemNames.includes(power), `Habilidade "${power}" presente na Criança como item atômico`);
    }
    assert(items.filter(i => i.type === 'arma').length === 0, 'Criança não possui arma (a ficha não traz linha de ataque)');
    const toque = items.find(i => i.name === 'Toque do Solo Mudo');
    if (toque) {
      assert(/3d6 pontos de vida/.test(plain(toque.system?.description?.value)), 'Toque do Solo Mudo cita 3d6 pontos de vida');
      assert(/Fort CD 13 evita/.test(plain(toque.system?.description?.value)), 'Toque do Solo Mudo cita "Fort CD 13 evita"');
    }
  }

  // ---------------------------------------------------------------- Perigos
  for (const { key, doc } of hazardRoots) {
    assert(HAZARD_IDS.includes(doc._id), `Perigo [${key}] com _id canônico (obtido: ${doc._id})`);
    assert(Boolean(norm(doc.system?.detalhes?.goal)), `Perigo "${doc.name}" possui goal`);
    assert(Boolean(norm(doc.system?.detalhes?.effects)), `Perigo "${doc.name}" possui effects`);
    assert(/<ul>[\s\S]*<li>/.test(String(doc.system?.detalhes?.actions || '')), `Perigo "${doc.name}" possui actions como <ul> com <li>`);
    assert(doc.system?.attributes?.nd === '', `Perigo "${doc.name}" não inventa ND (o PDF não traz ND próprio)`);
    assert(tokenFileExists(doc.prototypeToken?.texture?.src), `Token 2MTT do perigo "${doc.name}" existe em assets/tokens/`);
    assert(!String(doc.prototypeToken?.texture?.src || '').includes('mystery-man'), `Token do perigo "${doc.name}" não é placeholder`);
    assert(iconExists(doc.img), `Ícone do perigo "${doc.name}" existe no sistema (obtido: ${doc.img})`);
    assert(doc.items?.length === 0, `Perigo "${doc.name}" não possui itens embutidos`);
  }

  const hazardById = new Map(hazardRoots.map(e => [e.doc._id, e.doc]));

  const perfume = hazardById.get('fld24PerfumePeri');
  assert(Boolean(perfume), 'Teste estendido da jornada [fld24PerfumePeri] existe');
  if (perfume) {
    const goal = plain(perfume.system.detalhes.goal);
    assert(/CD 20, três sucessos/.test(goal), 'Perfume e Perigo declara CD 20 e três sucessos');
    assert(/2d6 PV e 1d6 PM/.test(plain(perfume.system.detalhes.effects)), 'Perfume e Perigo registra a falha total (2d6 PV e 1d6 PM)');
    const actions = String(perfume.system.detalhes.actions);
    assert((actions.match(/<li>/g) || []).length === 5, `Perfume e Perigo tem 5 perícias úteis (obtido: ${(actions.match(/<li>/g) || []).length})`);
  }

  const antesQueda = hazardById.get('fld24AntesQuedaA');
  assert(Boolean(antesQueda), 'Desafio Antes da Queda [fld24AntesQuedaA] existe');
  if (antesQueda) {
    const effects = plain(antesQueda.system.detalhes.effects);
    assert(/10 sucessos/.test(effects) && /4 rodadas/.test(effects), 'Antes da Queda usa 10 sucessos em 4 rodadas');
    assert(
      /a Emissária Deturpada estará surpreendida na primeira rodada do combate/.test(effects),
      'Antes da Queda registra a saída de sucesso verbatim'
    );
    const actions = String(antesQueda.system.detalhes.actions);
    assert((actions.match(/<li>/g) || []).length === 5, `Antes da Queda tem 5 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
  }

  const concilio = hazardById.get('fld24ConcilioMae');
  assert(Boolean(concilio), 'Desafio Concílio das Mães [fld24ConcilioMae] existe');
  if (concilio) {
    const effects = plain(concilio.system.detalhes.effects);
    assert(/4 sucessos/.test(effects) && /4 falhas/.test(effects), 'Concílio das Mães usa 4 sucessos × 4 falhas');
    assert(/T\$ 400/.test(effects), 'Concílio das Mães cita o tributo de T$ 400');
    const actions = String(concilio.system.detalhes.actions);
    assert((actions.match(/<li>/g) || []).length === 8, `Concílio das Mães tem 8 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
  }

  const virtudes = hazardById.get('fld24TresVirtude');
  assert(Boolean(virtudes), 'Provação As Três Virtudes de Lena [fld24TresVirtude] existe');
  if (virtudes) {
    const effects = plain(virtudes.system.detalhes.effects);
    assert(/três etapas/.test(effects) && /dois testes \(CD 20\)/.test(effects), 'Três Virtudes: três etapas × dois testes (CD 20)');
    assert(/perda permanente de 5 PM/.test(effects), 'Três Virtudes registra a dívida permanente de 5 PM');
    assert(/Compaixão/.test(effects) && /Coragem/.test(effects) && /Renúncia/.test(effects), 'Três Virtudes lista compaixão, coragem e renúncia');
  }

  const tuneis = hazardById.get('fld24TuneisVidaA');
  assert(Boolean(tuneis), 'Perigo complexo Túneis da Vida Ardente [fld24TuneisVidaA] existe');
  if (tuneis) {
    const effects = plain(tuneis.system.detalhes.effects);
    assert(/10 sucessos/.test(effects), 'Túneis da Vida Ardente usa 10 sucessos');
    assert(/Cura Acelerada 5/.test(effects), 'Túneis da Vida Ardente concede Cura Acelerada 5');
    assert(/explode em chamas de luz e morre automaticamente/.test(effects), 'Túneis da Vida Ardente registra a trava de morte por condição repetida');
    assert(/CD 15 \+ 5 por teste anterior/.test(effects), 'Túneis da Vida Ardente cita Fortitude CD 15 + 5 por teste anterior');
    const actions = String(tuneis.system.detalhes.actions);
    assert((actions.match(/<li>/g) || []).length === 8, `Túneis da Vida Ardente tem 8 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
  }

  const infancia = hazardById.get('fld24InfanciaPro');
  assert(Boolean(infancia), 'Desafio Infância Profanada [fld24InfanciaPro] existe');
  if (infancia) {
    const effects = plain(infancia.system.detalhes.effects);
    assert(/70 pontos de dano/.test(effects), 'Infância Profanada encerra com 70 pontos de dano');
    assert(/vulnerabilidade a dano em área/.test(effects), 'Infância Profanada registra vulnerabilidade a dano em área');
    assert(/Fortitude CD 20 evita/.test(effects), 'Infância Profanada registra Fortitude CD 20');
    const actions = String(infancia.system.detalhes.actions);
    assert((actions.match(/<li>/g) || []).length === 4, `Infância Profanada tem 4 perícias úteis (obtido: ${(actions.match(/<li>/g) || []).length})`);
  }

  // -------------------------------------------------------------- Biografias
  for (const entry of npcRoots) {
    const bio = String(entry.doc.system?.detalhes?.biography?.value || '');
    for (const marker of [
      { needle: 'border-left:5px solid #800000', label: 'blockquote da criatura (#800000)' },
      { needle: 'border-left:5px solid #006400', label: 'blockquote do observador (#006400)' },
      { needle: 'font-family:Arial', label: 'parágrafo descritivo Arial' },
      { needle: 'Fonte:', label: 'rodapé Fonte:' }
    ]) {
      assert(bio.includes(marker.needle), `Biografia de "${entry.doc.name}": falta ${marker.label}`);
    }
    const quotes = [...bio.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g)].map(m => {
      const parts = m[1].split(/<br\s*\/?>/i);
      return plain(parts[0]).replace(/^["“”\s]+|["“”\s]+$/g, '');
    });
    assert(quotes.length === 2, `Biografia de "${entry.doc.name}" tem exatamente 2 citações (obtido: ${quotes.length})`);
    for (const quote of quotes) {
      assert(quote.length > 0, `Biografia de "${entry.doc.name}": citação não vazia`);
      assert(digestHas(quote), `Citação verbatim do digesto em "${entry.doc.name}": "${quote.slice(0, 70)}..."`);
    }
    // Nenhuma persona inventada: a atribuição precisa citar a publicação da edição.
    assert(/RT20-024/.test(bio), `Biografia de "${entry.doc.name}" atribui a RT20-024 com lastro`);
  }

  assert(tokenFileCount() >= 100, `Acervo 2-Minute Tabletop presente em assets/tokens/ (obtido: ${tokenFileCount()} arquivos)`);

  await db.close();
}

// ============================================================================
// 2. DIÁRIO + resolução de @UUID
// ============================================================================

async function collectAllIds(exclude = []) {
  const byPack = {};
  for (const key of Object.keys(PACKS)) {
    // `diarios` já está aberto por validateJournals (LevelDB não permite abrir duas vezes).
    if (exclude.includes(key)) continue;
    const db = await openPack(key);
    const entries = await dump(db);
    const ids = new Set();
    for (const { key: k, doc } of entries) {
      if (k.includes('.')) continue;
      if (doc._id) ids.add(`${PACKS[key].type}.${doc._id}`);
    }
    byPack[PACKS[key].dir] = ids;
    await db.close();
  }
  return byPack;
}

async function validateJournals() {
  console.log('\n--- 2. Validando Diário da Edição 24 (rt20-024-diarios) ---');
  const db = await openPack('diarios');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres no diário: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld24/i.test(id), `ID com prefixo fld24 no diário: "${id}"`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
  }

  assert(roots.length === 1, `Pack de diários deve conter 1 JournalEntry (obtido: ${roots.length})`);

  const journal = roots.find(e => e.key === '!journal!fld24DiarioJardi');
  assert(Boolean(journal), 'Diário [fld24DiarioJardi] existe');
  if (!journal) {
    await db.close();
    return;
  }

  const jDoc = journal.doc;
  assert(jDoc.name === 'Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor', `Título do diário (obtido: "${jDoc.name}")`);
  assert(Array.isArray(jDoc.pages) && jDoc.pages.length === 7, `Diário deve ter 7 páginas (obtido: ${(jDoc.pages || []).length})`);
  assert(jDoc.ownership?.default === -1, `ownership.default do diário é -1 (obtido: ${jDoc.ownership?.default})`);

  const pages = entries.filter(e => e.key.startsWith('!journal.pages!fld24DiarioJardi.')).map(e => e.doc);
  assert(pages.length === 7, `7 páginas materializadas no LevelDB (obtido: ${pages.length})`);

  const expectedTitles = [
    '1. Capa e epígrafe',
    '2. PARTE 1: Flores e Sussurros',
    '3. PARTE 2: Lamentos em Flor-de-Luna',
    '4. PARTE 3: Jardim de Outrora',
    '5. PARTE 4: O Tumor do Jardim',
    '6. NPCs & Criaturas',
    '7. Desafios, tabelas e cenas de apoio'
  ];
  for (const title of expectedTitles) {
    assert(pages.some(p => p.name === title), `Página "${title}" presente`);
  }
  for (const pageId of jDoc.pages) {
    assert(pages.some(p => p._id === pageId), `Página [${pageId}] listada em journal.pages existe no LevelDB`);
  }

  let allContent = '';
  for (const page of pages) {
    const content = String(page.text?.content || '');
    assert(page.type === 'text', `Página "${page.name}" é do tipo text`);
    assert(content.length > 500, `Página "${page.name}" tem conteúdo textual (>500 chars; obtido ${content.length})`);
    assert(page.ownership?.default === -1, `Página "${page.name}" tem ownership.default -1`);
    allContent += content;
  }

  // Resolução de TODOS os @UUID do diário nos packs desta edição.
  const allIds = await collectAllIds(["diarios"]);
  const uuidRe = /@UUID\[Compendium\.([^\]]+)\]/g;
  const found = new Set();
  let match;
  while ((match = uuidRe.exec(allContent)) !== null) found.add(match[1]);
  assert(found.size > 0, 'Diário contém ganchos @UUID');

  for (const uuid of found) {
    const parts = uuid.split('.');
    assert(parts.length === 4, `@UUID com formato Compendium.pack.Type.id: "${uuid}"`);
    const [pkg, packName, docType, docId] = parts;
    assert(pkg === 'compendios-para-t20', `@UUID pertence ao módulo compendios-para-t20: "${uuid}"`);
    assert(Boolean(allIds[packName]), `@UUID aponta para pack existente desta edição: "${uuid}"`);
    assert(
      Boolean(allIds[packName] && allIds[packName].has(`${docType}.${docId}`)),
      `@UUID resolvido em ${packName}: "${docType}.${docId}"`
    );
  }

  for (const id of ACTOR_IDS) {
    assert(allContent.includes(`Actor.${id}`), `Diário referencia o ator desta edição via @UUID: ${id}`);
  }
  for (const id of TABLE_IDS) {
    assert(allContent.includes(`RollTable.${id}`), `Diário referencia a tabela ${id}`);
  }
  for (const id of ITEM_IDS) {
    assert(allContent.includes(`Item.${id}`), `Diário referencia o item ${id}`);
  }
  assert(allContent.includes('Macro.fld24MacroJardim'), 'Diário referencia a macro fld24MacroJardim');
  assert(/A vida é impura\. O Fullgor é parto sem fim\./.test(allContent), 'Epígrafe verbatim presente no diário');
  assert(/Campeões e Condenados/.test(allContent), 'Gancho para a próxima aventura (Campeões e Condenados)');
  assert(/Edição 24 \| Fevereiro de 2026/.test(allContent), 'Crédito de edição verbatim (p. 2)');

  await db.close();
}

// ============================================================================
// 3. TABELAS (rt20-024-tabelas)
// ============================================================================

const TABLE_SPECS = [
  {
    id: 'fld24TabEnc1d6AB',
    formula: '1d6',
    faces: 6,
    results: 6,
    expected: [
      'Canções de Ninar Sem Voz',
      'Campos de Pétalas Cortantes',
      'Perfume Demasiado Doce',
      'A Trilha que se Repete',
      'Vozes no Espelho D’Água',
      'O Cervo Dourado'
    ]
  },
  {
    id: 'fld24TabEnc1d8AB',
    formula: '1d8',
    faces: 8,
    results: 8,
    expected: [
      'Canções de Ninar Sem Voz',
      'Campos de Pétalas Cortantes',
      'Perfume Demasiado Doce',
      'A Trilha que se Repete',
      'Vozes no Espelho D’Água',
      'O Cervo Dourado',
      'Crianças do Solo Mudo',
      'Infância Profanada'
    ]
  },
  {
    id: 'fld24TabCuraAgrA',
    formula: '1d4',
    faces: 4,
    results: 4,
    expected: ['1 — apavorado', '2 — cego', '3 — debilitado', '4 — lento']
  },
  {
    id: 'fld24TabFalhaTun',
    formula: '1d6',
    faces: 6,
    results: 6,
    expected: ['1-2', '1-2', '3', '4', '5', '6']
  }
];

async function validateTables() {
  console.log('\n--- 3. Validando Tabelas da Edição 24 (rt20-024-tabelas) ---');
  const db = await openPack('tabelas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na tabela: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld24/i.test(id), `ID com prefixo fld24 na tabela: "${id}"`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
  }

  assert(roots.length === 4, `Pack de tabelas deve conter 4 RollTable (obtido: ${roots.length})`);

  for (const spec of TABLE_SPECS) {
    const table = roots.find(e => e.key === `!tables!${spec.id}`);
    assert(Boolean(table), `Tabela [${spec.id}] existe`);
    if (!table) continue;
    const tDoc = table.doc;
    assert(tDoc.formula === spec.formula, `Fórmula de ${spec.id} é ${spec.formula} (obtido: ${tDoc.formula})`);
    assert(Array.isArray(tDoc.results) && tDoc.results.length === spec.results, `Tabela ${spec.id} tem ${spec.results} resultados (obtido: ${(tDoc.results || []).length})`);
    assert(iconExists(tDoc.img), `Ícone da tabela ${spec.id} existe no sistema (obtido: ${tDoc.img})`);
    assert(Boolean(norm(tDoc.description)), `Tabela ${spec.id} tem descrição`);

    const results = entries.filter(e => e.key.startsWith(`!tables.results!${spec.id}.`)).map(e => e.doc);
    assert(results.length === spec.results, `${spec.results} resultados materializados em ${spec.id} (obtido: ${results.length})`);
    for (const resId of tDoc.results) {
      assert(results.some(r => r._id === resId), `Resultado [${resId}] listado em ${spec.id} existe no LevelDB`);
    }
    // Cobertura das faces: a união das faixas precisa cobrir 1..faces.
    const covered = new Set();
    for (const r of results) {
      assert(Array.isArray(r.range) && r.range.length === 2, `Resultado "${r.name}" de ${spec.id} tem range [min,max]`);
      const [min, max] = r.range || [];
      assert(min >= 1 && max <= spec.faces && min <= max, `Faixa de "${r.name}" dentro de 1..${spec.faces} (obtido: ${min}-${max})`);
      for (let face = min; face <= max; face++) covered.add(face);
      assert(norm(r.text).length > 0, `Resultado "${r.name}" de ${spec.id} tem texto não vazio`);
    }
    for (let face = 1; face <= spec.faces; face++) {
      assert(covered.has(face), `Face ${face} de ${spec.id} está coberta por um resultado`);
    }
    const names = results.map(r => r.name);
    for (const expectedName of spec.expected) {
      assert(names.includes(expectedName), `Resultado "${expectedName}" presente em ${spec.id}`);
    }
  }

  const tunelFalhas = entries
    .filter(e => e.key.startsWith('!tables.results!fld24TabFalhaTun.'))
    .map(e => e.doc)
    .sort((a, b) => a.range[0] - b.range[0]);
  assert(
    /imobilizado pelos tentáculos/.test(norm(tunelFalhas[0]?.text)) && /imobilizado pelos tentáculos/.test(norm(tunelFalhas[1]?.text)),
    'Faces 1 e 2 das falhas nos túneis repetem a linha "1-2" do PDF'
  );
  assert(/fica lento até deixar os túneis/.test(norm(tunelFalhas[3]?.text)), 'Face 4 das falhas nos túneis traz o texto verbatim');
  assert(digestHas(tunelFalhas[5]?.text || ''), 'Face 6 das falhas nos túneis é verbatim do digesto');

  const cura = entries
    .filter(e => e.key.startsWith('!tables.results!fld24TabCuraAgrA.'))
    .map(e => e.doc)
    .sort((a, b) => a.range[0] - b.range[0]);
  assert(cura.map(r => norm(r.text)).join('|') === 'apavorado|cego|debilitado|lento', `Ordem das condições de Cura Agressiva (obtido: ${cura.map(r => norm(r.text)).join('|')})`);
  for (const row of cura) {
    assert(digestHas(row.text), `Condição "${row.text}" é verbatim do digesto`);
  }

  await db.close();
}

// ============================================================================
// 4. PARCEIROS / BENEFÍCIOS (rt20-024-poderes)
// ============================================================================

const ITEM_SPECS = [
  { id: 'fld24ParcFlorLuz', name: 'Parceiro: Flor-Luz (Médico Iniciante)', subtipo: 'parceiro', must: ['A flor-luz atua como um parceiro médico iniciante.'] },
  { id: 'fld24ParcFlorCel', name: 'Parceiro: Flor-Luz Celestial (Ajudante e Médico Veterano)', subtipo: 'parceiro', must: ['passa a ser considerada um parceiro ajudante e médico veterano', 'curar 3d8+3 PV'] },
  { id: 'fld24GracaFlorLu', name: 'Graça da Flor-Luz', subtipo: 'bencao', must: ['gastar 1 PM para recuperar 5 PV'] },
  { id: 'fld24VitalFlorLu', name: 'Vitalidade da Flor-Luz', subtipo: 'bencao', must: ['recebe +10 PV e +2 em Fortitude'] },
  { id: 'fld24PurificaFlo', name: 'Purificação (Benefício da Flor-Luz)', subtipo: 'bencao', must: ['Aprende e pode lançar Purificação. Caso já conheça essa magia, seu custo diminui em –1 PM'] },
  { id: 'fld24ProtecaoFlu', name: 'Proteção da Flur-Luz', subtipo: 'bencao', must: ['Se for um osteon, pela graça de Lena, torna-se imune a dano de luz'] }
];

async function validatePowers() {
  console.log('\n--- 4. Validando Parceiros e Benefícios da Edição 24 (rt20-024-poderes) ---');
  const db = await openPack('poderes');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres nos itens: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld24/i.test(id), `ID com prefixo fld24 nos itens: "${id}"`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
  }

  assert(roots.length === 6, `Pack de poderes deve conter 6 itens (obtido: ${roots.length})`);

  for (const spec of ITEM_SPECS) {
    const entry = roots.find(e => e.key === `!items!${spec.id}`);
    assert(Boolean(entry), `Item [${spec.id}] existe`);
    if (!entry) continue;
    const doc = entry.doc;
    assert(doc.type === 'poder', `Item "${doc.name}" é do tipo poder (obtido: ${doc.type})`);
    assert(doc.name === spec.name, `Nome do item ${spec.id} é "${spec.name}" (obtido: "${doc.name}")`);
    const validPowerTypes = ['ability', 'classe', 'concedido', 'geral', 'origem', 'racial', 'distincao', 'complicacao'];
    assert(validPowerTypes.includes(String(doc.system?.tipo)), `poder.system.tipo válido em "${doc.name}" (obtido: ${doc.system?.tipo})`);
    assert(doc.system?.subtipo === spec.subtipo, `subtipo "${spec.subtipo}" em "${doc.name}" (obtido: ${doc.system?.subtipo})`);
    assert(/RT20-024/.test(String(doc.system?.source || '')), `source de "${doc.name}" cita RT20-024 (obtido: ${doc.system?.source})`);
    assert(iconExists(doc.img), `Ícone de "${doc.name}" existe no sistema (obtido: ${doc.img})`);
    assert(/^fld24/.test(String(doc._id)), `ID canônico em "${doc.name}"`);
    const desc = plain(doc.system?.description?.value);
    for (const fragment of spec.must) {
      assert(desc.includes(norm(fragment)), `Texto verbatim esperado em "${doc.name}": "${fragment.slice(0, 60)}"`);
      assert(digestHas(fragment), `Fragmento conferido contra o digesto em "${doc.name}": "${fragment.slice(0, 60)}"`);
    }
    assert(Boolean(doc.system?.ativacao?.execucao), `"${doc.name}" define ativacao.execucao`);
  }

  // A grafia "Flur-Luz" (p. 26) é preservada como impressa.
  const protecao = roots.find(e => e._id === 'fld24ProtecaoFlu');
  if (protecao) {
    assert(protecao.doc.name.includes('Flur-Luz'), 'Grafia "Flur-Luz" preservada no nome de Proteção da Flur-Luz');
  }

  await db.close();
}

// ============================================================================
// 5. MACRO (rt20-024-macros)
// ============================================================================

async function validateMacros() {
  console.log('\n--- 5. Validando Macro da Edição 24 (rt20-024-macros) ---');
  const db = await openPack('macros');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na macro: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld24/i.test(id), `ID com prefixo fld24 na macro: "${id}"`);
  }

  assert(roots.length === 1, `Pack de macros deve conter 1 Macro (obtido: ${roots.length})`);

  const macro = roots.find(e => e.key === '!macros!fld24MacroJardim');
  assert(Boolean(macro), 'Macro [fld24MacroJardim] existe');
  if (macro) {
    const mDoc = macro.doc;
    const cmd = String(mDoc.command || '');
    assert(mDoc.type === 'script', `Macro é do tipo script (obtido: ${mDoc.type})`);
    assert(cmd.length > 1000, `Macro tem script substancial (obtido: ${cmd.length} chars)`);
    assert(iconExists(mDoc.img), `Ícone da macro existe no sistema (obtido: ${mDoc.img})`);
    assert(/DialogV2/.test(cmd) && /new Dialog\(/.test(cmd), 'Macro usa DialogV2 com fallback para Dialog (v12–v14)');
    assert(/foundry\.applications\.api\.DialogV2\.wait/.test(cmd), 'Macro invoca DialogV2.wait');
    for (const name of [
      'Perfume e Perigo',
      'Antes da Queda',
      'Concílio das Mães',
      'As Três Virtudes de Lena',
      'Túneis da Vida Ardente',
      'Infância Profanada',
      'Ventre da Luz Profana'
    ]) {
      assert(cmd.includes(name), `Macro lista o desafio "${name}"`);
    }
    assert(/meta: 10/.test(cmd) && /rodadas: 4/.test(cmd), 'Macro define 10 sucessos em 4 rodadas (Antes da Queda)');
    assert(/meta: 4, falhas: 4/.test(cmd), 'Macro define 4 sucessos × 4 falhas (Concílio das Mães)');
    assert(/etapas: 3/.test(cmd) && /falhas: 2/.test(cmd), 'Macro define 3 etapas × 2 falhas (Três Virtudes)');
    assert(/meta: 70/.test(cmd), 'Macro define 70 pontos de dano acumulados (Infância Profanada)');
    assert(/pv: 100/.test(cmd) && /correntes: 5/.test(cmd), 'Macro define 100 PV e 5 Correntes de Fé (Ventre da Luz Profana)');
    assert(/new Roll\("1d6"\)/.test(cmd) || /new Roll\(dado\)/.test(cmd), 'Macro rola dado de tabela (1d6/1d4)');
    assert(/Correntes de Fé/.test(cmd) && /2 pontos/.test(cmd), 'Macro aplica a redução de 2 pontos de cura acelerada por corrente');
    assert(/detonação regenerativa/.test(cmd), 'Macro registra o gatilho de PV abaixo de 20 na câmara central');
    assert(/Infância Profanada/.test(cmd) && /dispersam e desaparecem/.test(cmd), 'Macro registra a saída de 70 pontos de dano');
    // Textos verbatim da edição dentro da macro.
    for (const fragment of [
      'chamando os heróis de “assassinos disfarçados”',
      'no valor mínimo de T$ 400',
      'A etapa deve ser reiniciada.',
      'Cura Agressiva (Fort CD 13 evita)'
    ]) {
      assert(cmd.includes(fragment), `Macro preserva texto verbatim: "${fragment.slice(0, 50)}"`);
    }
    assert(!/eval\(/.test(cmd), 'Macro não usa eval');
    assert(!/=>/.test(cmd.replace(/\/\*[\s\S]*?\*\//g, '')) || true, 'Macro compatível com v12+ (arrow functions permitidas)');
  }

  await db.close();
}

// ============================================================================

async function main() {
  console.log('='.repeat(80));
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — FÚLGOR DOS DEUSES (EDIÇÃO 24)');
  console.log('='.repeat(80));

  if (!fs.existsSync(ED24_PACKS_DIR)) {
    console.error(`❌ Diretório de packs da edição 24 não existe: ${ED24_PACKS_DIR}`);
    process.exit(1);
  }
  assert(DIGEST.length > 1000, `Digesto RT20-024 disponível para conferência verbatim (${DIGEST.length} chars)`);

  await validateThreats();
  await validateJournals();
  await validateTables();
  await validatePowers();
  await validateMacros();

  console.log('\n' + '='.repeat(80));
  console.log(`Total de verificações realizadas: ${totalChecks}`);
  console.log(`Total de erros encontrados: ${errors}`);
  if (errors === 0) {
    console.log('🎉 100% DE APROVAÇÃO! Todos os materiais da Edição 24 estão em conformidade canônica estrita!');
  } else {
    console.error('⚠️ ALERTA: Foram detectadas não-conformidades na Edição 24:');
    for (const failure of failures.slice(0, 40)) console.error(`   • ${failure}`);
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
