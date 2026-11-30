#!/usr/bin/env node
/**
 * Suíte de Validação Estrita de Conformidade:
 * Fúlgor dos Deuses — Edição 23: Glória à Humanidade (RT20-023)
 *
 * Abre os quatro packs hierárquicos da edição e asserta:
 *  1. IDs de 16 caracteres com prefixo `fld023` (documentos e subdocumentos);
 *  2. contagens canônicas (8 atores = 6 npc + 2 hazard, 1 diário de 7 páginas,
 *     2 tabelas 1d6 — 6 e 5 resultados —, 1 macro);
 *  3. valores de ficha verbatim das seis criaturas (ND, Defesa value/base + Des,
 *     PV, PM, ataques, resistências, 34 perícias, CD oficial, equipamento/tesouro);
 *  4. tabelas: dado, quantidade de resultados e faixas de cada resultado;
 *  5. diário: 7 páginas e todos os `@UUID` resolvidos nos packs desta edição;
 *  6. macro: script v12–v14 com DialogV2, fallback Dialog e contadores do PDF;
 *  7. tokens 2-Minute Tabletop e ícones de sistema existentes (sem placeholder).
 *
 * Sai com código != 0 em caso de erro.
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const { isVerifiedIconPath } = require('./icon-resolver');
const { normEquipStr, parseEquipmentLine } = require('./create-entry');
const { MONITORED_EQUIPAMENTOS } = require('./avrl-runner');

const ROOT_DIR = path.resolve(__dirname, '..');
const ED23_PACKS_DIR = path.join(
  ROOT_DIR,
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-23'
);

const PACKS = {
  ameacas: { dir: 'rt20-023-ameacas', type: 'Actor' },
  diarios: { dir: 'rt20-023-diarios', type: 'JournalEntry' },
  tabelas: { dir: 'rt20-023-tabelas', type: 'RollTable' },
  macros: { dir: 'rt20-023-macros', type: 'Macro' }
};

const NPC_IDS = [
  'fld023CarvEnfraq',
  'fld023CarvFullgo',
  'fld023CultPurist',
  'fld023EspiPurist',
  'fld023AcolPurist',
  'fld023IdoloFullg'
];

const HAZARD_IDS = ['fld023RitualPuri', 'fld023GemaPurifi'];

const TABLE_IDS = ['fld023TabJornada', 'fld023TabCacaPur'];

const JOURNAL_ID = 'fld023DiarioGlor';
const MACRO_ID = 'fld023MacroGlori';

const ID_RE = /^[a-zA-Z0-9]{16}$/;
const TOKEN_PREFIX = 'modules/compendios-para-t20/assets/tokens/';
const MODULE_PREFIX = 'modules/compendios-para-t20/';

let totalChecks = 0;
let errors = 0;
const failures = [];

function assert(condition, message) {
  totalChecks++;
  if (!condition) {
    console.error(`  ❌ FALHA: ${message}`);
    failures.push(message);
    errors++;
  }
}

async function openPack(key) {
  const packDir = path.join(ED23_PACKS_DIR, PACKS[key].dir);
  assert(fs.existsSync(packDir), `Pack ${PACKS[key].dir} existe em edicao-23/`);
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
  return fs.existsSync(path.join(ROOT_DIR, tokenSrc.replace(MODULE_PREFIX, '')));
}

// ============================================================================
// 1. AMEAÇAS (rt20-023-ameacas)
// ============================================================================

async function validateThreats() {
  console.log('\n--- 1. Validando Ameaças e Perigos da Edição 23 (rt20-023-ameacas) ---');
  const db = await openPack('ameacas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));
  const children = entries.filter(e => e.key.includes('.'));

  const actorRoots = roots.filter(e => e.key.startsWith('!actors!'));
  assert(actorRoots.length === 8, `Pack de ameaças deve conter 8 atores (obtido: ${actorRoots.length})`);

  for (const { key, doc } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres: "${key}" → "${id}" (len=${id.length})`);
    assert(doc._id === id, `_id "${doc._id}" coerente com a chave "${key}"`);
    // Os itens embutidos usam IDs gerados (mesma convenção das edições 25–33).
    if (!key.startsWith('!actors.items!')) {
      assert(/^fld023/i.test(id), `ID com prefixo fld023: "${id}"`);
    }
  }

  const npcRoots = actorRoots.filter(e => e.doc.type === 'npc');
  const hazardRoots = actorRoots.filter(e => e.doc.type === 'hazard');
  assert(npcRoots.length === 6, `Deve haver 6 npc (obtido: ${npcRoots.length})`);
  assert(hazardRoots.length === 2, `Deve haver 2 hazard (obtido: ${hazardRoots.length})`);

  const actorIds = actorRoots.map(e => e.key.split('!').pop());
  for (const id of [...NPC_IDS, ...HAZARD_IDS]) {
    assert(actorIds.includes(id), `Ator canônico "${id}" presente no pack`);
  }

  // Sem subdocumentos órfãos
  for (const { doc } of actorRoots) {
    const subDocs = children.filter(e => e.key.startsWith(`!actors.items!${doc._id}.`));
    assert(
      subDocs.length === (doc.items || []).length,
      `Ator "${doc.name}" sem itens órfãos (DB=${subDocs.length}, actor.items=${(doc.items || []).length})`
    );
  }

  const byId = new Map(actorRoots.map(e => [e.doc._id, e.doc]));
  const itemsOf = id =>
    children.filter(e => e.key.startsWith(`!actors.items!${id}.`)).map(e => e.doc);

  /**
   * Checagens comuns a todas as fichas: 34 perícias, Defesa dinâmica, ícones,
   * token 2MTT e biografia canônica (4 marcadores de `buildCanonicalBiography`).
   */
  function checkCommonSheet(id, label) {
    const a = byId.get(id);
    assert(Boolean(a), `Ator [${id}] existe`);
    if (!a) return null;
    const sys = a.system || {};
    const pericias = sys.pericias || {};
    assert(
      Object.keys(pericias).length === 34,
      `${label}: 34 perícias preenchidas (obtido: ${Object.keys(pericias).length})`
    );
    const des = sys.atributos?.des?.value;
    assert(
      sys.attributes?.defesa?.base + des === sys.attributes?.defesa?.value,
      `${label}: Defesa fecha (base ${sys.attributes?.defesa?.base} + Des ${des} = ${sys.attributes?.defesa?.value})`
    );
    assert(
      Boolean(sys.detalhes?.resistencias?.trim()),
      `${label}: linha de resistências preenchida (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(Boolean(sys.detalhes?.ataquescac?.trim()), `${label}: linha de ataques verbatim preenchida`);
    assert(a.prototypeToken?.texture?.src?.startsWith(TOKEN_PREFIX), `${label}: token do acervo 2MTT`);
    assert(tokenFileExists(a.prototypeToken?.texture?.src), `${label}: arquivo de token existe em assets/tokens/`);
    assert(
      !String(a.prototypeToken?.texture?.src || '').includes('mystery-man'),
      `${label}: token não é placeholder`
    );
    assert(isVerifiedIconPath(a.img), `${label}: ícone do ator verificado (${a.img})`);
    const bio = String(sys.detalhes?.biography?.value || '');
    assert(bio.includes('#800000') && bio.includes('#006400'), `${label}: biografia com as duas citações canônicas`);
    assert(bio.includes('font-family:Arial'), `${label}: biografia com parágrafo Arial`);
    assert(/Fonte: /.test(bio), `${label}: biografia com rodapé "Fonte:"`);
    assert(/p\. \d+/.test(bio), `${label}: biografia com lastro de página`);
    for (const item of itemsOf(id)) {
      assert(isVerifiedIconPath(item.img), `${label} → item "${item.name}": ícone verificado (${item.img})`);
    }
    return a;
  }

  function checkSkills(a, label, expected) {
    const pericias = a.system?.pericias || {};
    for (const [key, value] of Object.entries(expected)) {
      assert(pericias[key]?.value === value, `${label}: perícia "${key}" = ${value} (obtido: ${pericias[key]?.value})`);
    }
  }

  // --- Carvarel Enfraquecido (p. 28) ---
  const carvEnf = checkCommonSheet('fld023CarvEnfraq', 'Carvarel Enfraquecido');
  if (carvEnf) {
    const sys = carvEnf.system;
    assert(carvEnf.name === 'Carvarel Enfraquecido', `Nome do Carvarel Enfraquecido (obtido: "${carvEnf.name}")`);
    assert(sys.attributes?.nd === '1', `ND do Carvarel Enfraquecido é "1" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Espírito (abissal)', `Raça verbatim (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'med', 'Carvarel Enfraquecido é Médio (token 1x1)');
    assert(sys.attributes?.defesa?.value === 16 && sys.attributes?.defesa?.base === 14, `Defesa 16/14 (obtido: ${sys.attributes?.defesa?.value}/${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 2, `Des 2 (obtido: ${sys.atributos?.des?.value})`);
    assert(sys.attributes?.pv?.value === 30 && sys.attributes?.pv?.max === 30, `PV 30 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, `PM ausente no PDF → 0 (obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 0, `CD ausente na ficha → 0 (obtido: ${sys.attributes?.cd})`);
    assert(sys.detalhes?.resistencias === 'imunidade a ácido e venenos, redução de dano 5, redução de fogo e frio 10', `Resistências verbatim (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.tracos?.resistencias?.dano?.value === 5, 'RD 5 em tracos.resistencias.dano');
    assert(sys.tracos?.resistencias?.fogo?.value === 10 && sys.tracos?.resistencias?.frio?.value === 10, 'Redução de fogo e frio 10');
    assert(sys.tracos?.resistencias?.acido?.imunidade === true, 'Imunidade a ácido');
    assert(sys.detalhes?.ataquescac === 'Machado de guerra +9 (1d12+5, x3) ou chifres +9 (2d6+5 impacto)', `Ataques verbatim (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(sys.detalhes?.equipamento === 'Machado de guerra cruel', `Equipamento verbatim (obtido: "${sys.detalhes?.equipamento}")`);
    assert(sys.detalhes?.tesouro === 'Padrão.', `Tesouro "Padrão." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.movimento === '9m (6q)', `Deslocamento 9m (6q) (obtido: ${sys.detalhes?.movimento})`);
    assert(/faro/.test(sys.attributes?.sentidos?.custom || ''), 'Sentidos: faro, visão no escuro');
    checkSkills(carvEnf, 'Carvarel Enfraquecido', { inic: 4, perc: 2, fort: 9, refl: 7, vont: 5, atle: 6, inti: 2 });
    const names = itemsOf('fld023CarvEnfraq').map(i => i.name);
    for (const n of ['Machado de guerra cruel', 'Chifres', 'Marrada']) {
      assert(names.includes(n), `Carvarel Enfraquecido: habilidade/arma "${n}" presente`);
    }
  }

  // --- Carvarel fullgori (p. 28) ---
  const carvFull = checkCommonSheet('fld023CarvFullgo', 'Carvarel fullgori');
  if (carvFull) {
    const sys = carvFull.system;
    assert(carvFull.name === 'Carvarel fullgori', `Nome do Carvarel fullgori (obtido: "${carvFull.name}")`);
    assert(sys.attributes?.nd === '2', `ND do Carvarel fullgori (etiqueta da p. 28) é "2" (obtido: ${sys.attributes?.nd})`);
    assert(sys.attributes?.defesa?.value === 18 && sys.attributes?.defesa?.base === 15, `Defesa 18/15 (obtido: ${sys.attributes?.defesa?.value}/${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 3, `Des 3 (obtido: ${sys.atributos?.des?.value})`);
    assert(sys.attributes?.pv?.value === 65, `PV 65 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, 'PM ausente no PDF → 0');
    assert(sys.attributes?.cd === 0, 'CD ausente na ficha → 0');
    assert(sys.detalhes?.resistencias === 'imunidade a ácido e venenos, redução de dano 10, resistência a magia divina +2', `Resistências verbatim (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.tracos?.resistencias?.dano?.value === 10, 'RD 10 em tracos.resistencias.dano');
    assert(sys.detalhes?.ataquescac === 'Machado de guerra +13 (1d12+5, x3) e chifres +13 (2d6+5 impacto)', `Ataques verbatim (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(sys.detalhes?.equipamento === 'Machado de guerra cruel', `Equipamento verbatim (obtido: "${sys.detalhes?.equipamento}")`);
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro "Nenhum." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.movimento === '12m (8q)', `Deslocamento 12m (8q) (obtido: ${sys.detalhes?.movimento})`);
    checkSkills(carvFull, 'Carvarel fullgori', { inic: 6, perc: 3, fort: 10, refl: 8, vont: 2, atle: 8, inti: 5 });
    const items = itemsOf('fld023CarvFullgo');
    const names = items.map(i => i.name);
    for (const n of ['Machado de guerra cruel', 'Chifres', 'Decepador Divino', 'Marrada Fullgori', 'Teofagia', 'Imunidades Fullgori']) {
      assert(names.includes(n), `Carvarel fullgori: habilidade/arma "${n}" presente`);
    }
    const decepador = items.find(i => i.name === 'Decepador Divino');
    if (decepador) {
      assert(
        String(decepador.system?.description?.value || '').includes('causa +1d6 de dano de essência contra devotos e suraggel'),
        'Decepador Divino com o efeito verbatim'
      );
    }
  }

  // --- Cultista da Pureza Divina (p. 29) ---
  const cultista = checkCommonSheet('fld023CultPurist', 'Cultista da Pureza Divina');
  if (cultista) {
    const sys = cultista.system;
    assert(sys.attributes?.nd === '1/2', `ND do Cultista é "1/2" (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Humanoide (humano)', `Raça verbatim (obtido: ${sys.detalhes?.raca})`);
    assert(sys.attributes?.defesa?.value === 15 && sys.attributes?.defesa?.base === 15, `Defesa 15/15 (obtido: ${sys.attributes?.defesa?.value}/${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 0, `Des 0 (obtido: ${sys.atributos?.des?.value})`);
    assert(sys.attributes?.pv?.value === 6, `PV 6 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, 'PM ausente no PDF → 0');
    assert(sys.attributes?.cd === 0, 'CD ausente na ficha → 0');
    assert(sys.detalhes?.resistencias === 'Nenhuma', `Resistências "Nenhuma" (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.detalhes?.ataquescac === 'Martelo de guerra +7 (1d8+3, x3)', `Ataques verbatim (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(sys.detalhes?.equipamento === 'Brunea, martelo de guerra.', `Equipamento verbatim (obtido: "${sys.detalhes?.equipamento}")`);
    assert(sys.detalhes?.tesouro === 'Padrão.', `Tesouro "Padrão." (obtido: "${sys.detalhes?.tesouro}")`);
    checkSkills(cultista, 'Cultista da Pureza Divina', { inic: 4, perc: 2, fort: 3, refl: 0, vont: 5 });
    const names = itemsOf('fld023CultPurist').map(i => i.name);
    assert(names.includes('Martelo de guerra') && names.includes('Ódio Puro') && names.includes('Brunea'), 'Cultista: martelo, Ódio Puro e brunea presentes');
  }

  // --- Espião Purista (p. 30) ---
  const espiao = checkCommonSheet('fld023EspiPurist', 'Espião Purista');
  if (espiao) {
    const sys = espiao.system;
    assert(sys.attributes?.nd === '', `ND do Espião registrado como ausente ("") (obtido: "${sys.attributes?.nd}")`);
    assert(sys.attributes?.defesa?.value === 14 && sys.attributes?.defesa?.base === 11, `Defesa 14/11 (obtido: ${sys.attributes?.defesa?.value}/${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 3, `Des 3 (obtido: ${sys.atributos?.des?.value})`);
    assert(sys.attributes?.pv?.value === 20, `PV 20 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, 'PM ausente no PDF → 0');
    assert(sys.attributes?.cd === 16, `CD oficial 16 ("Fort CD 16 evita" do Veneno) (obtido: ${sys.attributes?.cd})`);
    assert(sys.detalhes?.resistencias === 'evasão', `Resistências "evasão" (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.detalhes?.ataquescac === 'Adaga +7 (1d4+1, 19, mais veneno)', `Ataques verbatim (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(
      sys.detalhes?.equipamento === 'Adaga, armadura de couro, dose de peçonha comum x6, estojo de disfarces aprimorado, gazua.',
      `Equipamento verbatim (obtido: "${sys.detalhes?.equipamento}")`
    );
    assert(sys.detalhes?.tesouro === 'Padrão.', `Tesouro "Padrão." (obtido: "${sys.detalhes?.tesouro}")`);
    checkSkills(espiao, 'Espião Purista', { inic: 7, perc: 5, fort: 0, refl: 11, vont: 5, acro: 5, enga: 9, furt: 10, intu: 5, inve: 5, ladi: 7 });
    const items = itemsOf('fld023EspiPurist');
    const names = items.map(i => i.name);
    for (const n of ['Adaga', 'Ataque Furtivo', 'Ódio Puro', 'Um Na Multidão', 'Veneno']) {
      assert(names.includes(n), `Espião Purista: habilidade/arma "${n}" presente`);
    }
    const poison = items.find(i => i.name === 'Veneno');
    if (poison) {
      assert(
        /Peçonha comum \(perde 1d12 PV, Fort CD 16 evita\)\./.test(String(poison.system?.description?.value || '')),
        'Veneno com o efeito verbatim ("Peçonha comum (perde 1d12 PV, Fort CD 16 evita)")'
      );
    }
    const adaga = items.find(i => i.type === 'arma');
    if (adaga) {
      assert(adaga.system?.criticoM === 19, `Adaga com margem de ameaça 19 (obtido: ${adaga.system?.criticoM})`);
      assert(adaga.system?.dano === '1d4+1', `Dano da adaga 1d4+1 (obtido: ${adaga.system?.dano})`);
    }
  }

  // --- Acólito da Pureza Divina (p. 30) ---
  const acolito = checkCommonSheet('fld023AcolPurist', 'Acólito da Pureza Divina');
  if (acolito) {
    const sys = acolito.system;
    assert(sys.attributes?.nd === '1', `ND do Acólito é "1" (obtido: ${sys.attributes?.nd})`);
    assert(sys.attributes?.defesa?.value === 17 && sys.attributes?.defesa?.base === 17, `Defesa 17/17 (obtido: ${sys.attributes?.defesa?.value}/${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 0, `Des 0 (obtido: ${sys.atributos?.des?.value})`);
    assert(sys.attributes?.pv?.value === 56, `PV 56 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 18 && sys.attributes?.pm?.max === 18, `PM 18 (obtido: ${sys.attributes?.pm?.value})`);
    assert(sys.attributes?.cd === 16, `CD 16 (obtido: ${sys.attributes?.cd})`);
    assert(sys.detalhes?.resistencias === 'imunidade a medo', `Resistências verbatim (obtido: "${sys.detalhes?.resistencias}")`);
    assert(sys.tracos?.ic?.value?.includes('medo'), 'Imunidade a medo em tracos.ic');
    assert(sys.detalhes?.ataquescac === 'Martelo de guerra +10 (1d8+5, x3)', `Ataques verbatim (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(
      sys.detalhes?.equipamento === 'Escudo leve, martelo de guerra, meia armadura, símbolo sagrado.',
      `Equipamento verbatim (obtido: "${sys.detalhes?.equipamento}")`
    );
    assert(sys.detalhes?.tesouro === 'Padrão.', `Tesouro "Padrão." (obtido: "${sys.detalhes?.tesouro}")`);
    checkSkills(acolito, 'Acólito da Pureza Divina', { inic: 4, perc: 7, fort: 7, refl: 1, vont: 13, mist: 3, reli: 6 });
    const items = itemsOf('fld023AcolPurist');
    const spells = items.filter(i => i.type === 'magia');
    assert(spells.length === 4, `Acólito tem exatamente 4 magias (obtido: ${spells.length})`);
    for (const n of ['Arma Espiritual', 'Arma Mágica', 'Bênção', 'Curar Ferimentos']) {
      assert(spells.some(s => s.name === n), `Magia "${n}" presente como type "magia"`);
    }
    assert(spells.every(s => s.system?.ativacao?.custo === 3), 'Todas as magias do Acólito custam 3 PM (limite de PM 3)');
    assert(spells.every(s => s.system?.circulo === 1), 'Todas as magias do Acólito são de 1º círculo (clérigo de 3º nível)');
    assert(spells.every(s => !/CD\s*\d/i.test(String(s.system?.description?.value || ''))), 'Nenhuma magia do Acólito cita CD no texto');
    assert(
      spells.some(s => s.name === 'Arma Espiritual' && /2d6 pontos de dano de impacto/.test(String(s.system?.description?.value || ''))),
      'Arma Espiritual com o efeito verbatim (2d6 de impacto)'
    );
    assert(
      spells.some(s => s.name === 'Curar Ferimentos' && /cura 4d8\+4 PV/.test(String(s.system?.description?.value || ''))),
      'Curar Ferimentos com o efeito verbatim (4d8+4 PV)'
    );
    assert(items.filter(i => i.type === 'equipamento').length >= 3, 'Acólito possui escudo, meia armadura e símbolo sagrado como itens reais');
  }

  // --- Ídolo Fullgori (p. 31) ---
  const idolo = checkCommonSheet('fld023IdoloFullg', 'Ídolo Fullgori');
  if (idolo) {
    const sys = idolo.system;
    assert(idolo.name === 'Ídolo Fullgori', `Nome do Ídolo (obtido: "${idolo.name}")`);
    assert(sys.attributes?.nd === '1', `ND do Ídolo é a etiqueta da p. 31 ("1") (obtido: ${sys.attributes?.nd})`);
    assert(sys.detalhes?.raca === 'Espírito (fullgori)', `Raça verbatim (obtido: ${sys.detalhes?.raca})`);
    assert(sys.detalhes?.tamanho === 'gra', 'Ídolo é Grande (token 2x2)');
    assert(idolo.prototypeToken?.width === 2 && idolo.prototypeToken?.height === 2, 'Token do Ídolo é 2x2');
    assert(sys.attributes?.defesa?.value === 22 && sys.attributes?.defesa?.base === 22, `Defesa 22/22 (obtido: ${sys.attributes?.defesa?.value}/${sys.attributes?.defesa?.base})`);
    assert(sys.atributos?.des?.value === 0, `Des 0 (obtido: ${sys.atributos?.des?.value})`);
    assert(sys.attributes?.pv?.value === 150, `PV 150 (obtido: ${sys.attributes?.pv?.value})`);
    assert(sys.attributes?.pm?.value === 0, 'PM ausente no PDF → 0');
    assert(sys.attributes?.cd === 18, `CD 18 (Grilhões Luminosos / Sinos Infinitos) (obtido: ${sys.attributes?.cd})`);
    assert(
      sys.detalhes?.resistencias === 'imunidade a efeitos de movimento e a medo, redução de dano 10, resistência a magia divina +5',
      `Resistências verbatim (obtido: "${sys.detalhes?.resistencias}")`
    );
    assert(sys.tracos?.resistencias?.dano?.value === 10, 'RD 10 em tracos.resistencias.dano');
    assert(sys.tracos?.ic?.value?.includes('medo'), 'Imunidade a medo em tracos.ic');
    assert(sys.detalhes?.ataquescac === 'Pancada x2 +14 (1d10+5)', `Ataques verbatim (obtido: "${sys.detalhes?.ataquescac}")`);
    assert(sys.detalhes?.tesouro === 'Nenhum.', `Tesouro "Nenhum." (obtido: "${sys.detalhes?.tesouro}")`);
    assert(sys.detalhes?.equipamento === '', 'Equipamento ausente no PDF → vazio');
    assert(/percepção às cegas/.test(sys.attributes?.sentidos?.custom || ''), 'Sentidos: percepção às cegas');
    checkSkills(idolo, 'Ídolo Fullgori', { inic: 4, perc: 6, fort: 16, refl: 4, vont: 10 });

    const items = itemsOf('fld023IdoloFullg');
    const names = items.map(i => i.name);
    for (const n of [
      'Pancada',
      'Almejar o Fullgor',
      'Arsenal Fullgurante',
      'Grilhões Luminosos',
      'Ódio Fullgori',
      'Sinos Infinitos',
      'Teofagia',
      'Imunidades Fullgori'
    ]) {
      assert(names.includes(n), `Ídolo Fullgori: habilidade/arma "${n}" presente`);
    }
    const pancada = items.find(i => i.type === 'arma');
    if (pancada) {
      assert(pancada.system?.dano === '1d10+5', `Dano da pancada 1d10+5 (obtido: ${pancada.system?.dano})`);
      assert(pancada.system?.ataques === 2, `Pancada x2 (obtido: ${pancada.system?.ataques})`);
      assert(pancada.system?.tipoDano === 'impacto', `Tipo de dano impacto (obtido: ${pancada.system?.tipoDano})`);
    }
    const sinos = items.find(i => i.name === 'Sinos Infinitos');
    if (sinos) {
      const desc = String(sinos.system?.description?.value || '');
      assert(!/ND\s*\d/.test(desc), 'Sinos Infinitos NÃO contém o selo de layout "ND 1" no texto');
      assert(/sofrem 4d8\+4 pontos de dano de essência/.test(desc), 'Sinos Infinitos transcreve "4d8+4 pontos de dano de essência"');
      assert(/Fort CD 18 reduz o dano à metade e evita as condições/.test(desc), 'Sinos Infinitos transcreve a resistência "Fort CD 18"');
      assert(sinos.system?.ativacao?.execucao === 'action', 'Sinos Infinitos é ação de Padrão');
    }
    const grilhoes = items.find(i => i.name === 'Grilhões Luminosos');
    if (grilhoes) {
      assert(grilhoes.system?.ativacao?.execucao === 'move', 'Grilhões Luminosos é ação de Movimento');
      assert(/Ref CD 18 evita/.test(String(grilhoes.system?.description?.value || '')), 'Grilhões Luminosos transcreve "Ref CD 18 evita"');
    }
    const teofagia = items.find(i => i.name === 'Teofagia');
    if (teofagia) {
      assert(
        /perde 1 PM por patamar do fullgori/.test(String(teofagia.system?.description?.value || '')),
        'Teofagia transcreve o efeito verbatim'
      );
    }
  }

  // --- Perigos ---
  for (const { key, doc } of hazardRoots) {
    assert(HAZARD_IDS.includes(doc._id), `Perigo [${key}] com _id canônico (obtido: ${doc._id})`);
    assert(Boolean(doc.system?.detalhes?.goal?.trim()), `Perigo "${doc.name}" possui goal`);
    assert(Boolean(doc.system?.detalhes?.effects?.trim()), `Perigo "${doc.name}" possui effects`);
    assert(/<ul>[\s\S]*<li>/.test(String(doc.system?.detalhes?.actions || '')), `Perigo "${doc.name}" possui actions como <ul> com <li>`);
    assert(tokenFileExists(doc.prototypeToken?.texture?.src), `Token 2MTT do perigo "${doc.name}" existe em assets/tokens/`);
    assert(!String(doc.prototypeToken?.texture?.src || '').includes('mystery-man'), `Token do perigo "${doc.name}" não é placeholder`);
    assert(isVerifiedIconPath(doc.img), `Ícone do perigo "${doc.name}" verificado (${doc.img})`);
  }

  const ritual = byId.get('fld023RitualPuri');
  assert(Boolean(ritual), 'Perigo complexo [fld023RitualPuri] existe');
  if (ritual) {
    assert(ritual.system?.attributes?.nd === '4', `Ritual Purista tem ND 4 (obtido: ${ritual.system?.attributes?.nd})`);
    const effects = String(ritual.system?.detalhes?.effects || '');
    assert(/cinco sucessos antes de quatro falhas/.test(effects), 'Ritual Purista usa o contador 5 x 4');
    assert(/Cada sucesso reduz a CD do perigo/.test(effects), 'Ritual Purista: cada sucesso reduz a CD');
    assert(/anula uma habilidade do ídolo fullgori/.test(effects), 'Ritual Purista: cada sucesso anula uma habilidade do ídolo');
    assert(/2d6 pontos de dano de corte/.test(effects), 'Ritual Purista: falha causa 2d6 de corte');
    assert(/\+1d6 cativos morrem/.test(effects), 'Ritual Purista: falha alternativa mata +1d6 cativos');
    assert(/2d6\+20 prisioneiros/.test(effects), 'Ritual Purista: 2d6+20 prisioneiros');
    assert(/será completado em 5 rodadas/.test(effects), 'Ritual Purista: variante de combate com 5 rodadas');
    const actions = String(ritual.system?.detalhes?.actions || '');
    assert((actions.match(/<li>/g) || []).length === 9, `Ritual Purista tem 9 linhas de perícia (obtido: ${(actions.match(/<li>/g) || []).length})`);
    assert(/CD do perigo/.test(actions), 'Ritual Purista declara que a CD é a do perigo (a tabela do PDF não tem coluna de CD por perícia)');
    assert(/Roga a Arsenal e Valkaria/.test(actions), 'Ritual Purista transcreve a linha de Religião verbatim');
  }

  const gema = byId.get('fld023GemaPurifi');
  assert(Boolean(gema), 'Desafio [fld023GemaPurifi] existe');
  if (gema) {
    assert(gema.system?.attributes?.nd === '', 'Gema da Purificação não inventa ND (o PDF não traz selo)');
    const effects = String(gema.system?.detalhes?.effects || '');
    assert(/A CD dos testes começa em 10\. A cada rodada, ela aumenta \+5\./.test(effects), 'Gema: CD 10 +5 por rodada');
    assert(/8 rodadas bem-sucedidas/.test(effects), 'Gema: 8 rodadas bem-sucedidas salvam Velmira');
    assert(/6d6 pontos de dano de essência \(Reflexos CD 20 reduz à metade\)/.test(effects), 'Gema: detonação 6d6 (Ref CD 20)');
    assert(/reduz o dano da explosão em –1d6/.test(effects), 'Gema: após 2 rodadas o dano cai –1d6 por rodada');
    assert(/CD 28, três sucessos/.test(effects), 'Gema: versão alternativa da p. 17 registrada (CD 28, três sucessos)');
    const actions = String(gema.system?.detalhes?.actions || '');
    assert((actions.match(/<li>/g) || []).length === 12, `Gema: 12 perícias de Desarme (obtido: ${(actions.match(/<li>/g) || []).length})`);
    assert(/Adia por 1 rodada/.test(actions) && /\+2 em outro teste/.test(actions), 'Gema: efeitos verbatim de adiar e de bônus');
  }

  // --- Paridade com os gates globais (validate:fidelity / avrl) ---
  for (const { doc } of npcRoots) {
    const id = doc._id;
    const label = doc.name;
    const eqLine = doc.system?.detalhes?.equipamento || '';
    const monitored = MONITORED_EQUIPAMENTOS[normEquipStr(label)];
    if (monitored !== undefined) {
      assert(
        eqLine === monitored,
        `${label}: detalhes.equipamento idêntico ao registro canônico (esperado "${monitored}", obtido "${eqLine}")`
      );
    }
    const items = itemsOf(id);
    for (const entry of parseEquipmentLine(eqLine)) {
      const isShield = entry.norm.includes('escudo');
      const matched = items.find(it => {
        if (isShield && it.type !== 'equipamento') return false;
        const dn = normEquipStr(it.name);
        if (dn === entry.norm || dn.includes(entry.norm) || entry.norm.includes(dn)) return true;
        const baseWord = entry.norm.split(' ')[0];
        return !isShield && baseWord.length >= 4 && dn.includes(baseWord) && it.type === 'arma';
      });
      assert(Boolean(matched), `${label}: item real embutido para o equipamento "${entry.name}"`);
    }
    for (const it of items) {
      if (it.type === 'equipamento') {
        assert(it.system?.equipado === false, `${label}: equipamento "${it.name}" com equipado=false (não duplica Defesa/PDA)`);
      }
      assert(!String(it.img || '').includes('mystery-man'), `${label}: item "${it.name}" sem ícone placeholder`);
      const exec = it.system?.ativacao?.execucao;
      if (exec) {
        assert(
          ['passive', 'action', 'move', 'full', 'reaction', 'free', 'minute', 'hour', 'day', 'special'].includes(exec),
          `${label}: item "${it.name}" com execucao válida (${exec})`
        );
      }
      if (it.system?.alcance) {
        assert(
          ['none', 'self', 'touch', 'short', 'medium', 'long', 'spec', 'any', 'm', 'km'].includes(it.system.alcance),
          `${label}: item "${it.name}" com alcance válido (${it.system.alcance})`
        );
      }
      for (const r of it.system?.rolls || []) {
        assert(['ataque', 'dano', 'formula'].includes(r.type), `${label}: rolagem de "${it.name}" com type válido (${r.type})`);
        for (const part of r.parts || []) {
          assert(
            !['perfuração', 'ácido', 'essência', 'psíquico', 'elétrico'].includes(String(part[1] || '').toLowerCase()),
            `${label}: rolagem de "${it.name}" com tipo de dano sem acento (${part[1]})`
          );
        }
      }
    }
  }

  await db.close();
  return { actorIds };
}

// ============================================================================
// 2. DIÁRIO (rt20-023-diarios)
// ============================================================================

async function validateJournals(knownIds) {
  console.log('\n--- 2. Validando Diário da Edição 23 (rt20-023-diarios) ---');
  const db = await openPack('diarios');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres no diário: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld023|^p023/i.test(id), `ID com prefixo fld023/p023: "${id}"`);
  }

  assert(roots.length === 1, `Pack de diários deve conter 1 JournalEntry (obtido: ${roots.length})`);

  const journal = roots.find(e => e.key === `!journal!${JOURNAL_ID}`);
  assert(Boolean(journal), `Diário [${JOURNAL_ID}] existe`);
  if (!journal) {
    await db.close();
    return;
  }

  const jDoc = journal.doc;
  assert(
    jDoc.name === 'Fúlgor dos Deuses — Edição 23: Glória à Humanidade',
    `Título do diário (obtido: "${jDoc.name}")`
  );
  assert(Array.isArray(jDoc.pages) && jDoc.pages.length === 7, `Diário deve ter 7 páginas (obtido: ${(jDoc.pages || []).length})`);
  assert(jDoc.ownership?.default === -1, `ownership.default do diário é -1 (obtido: ${jDoc.ownership?.default})`);

  const pages = entries.filter(e => e.key.startsWith(`!journal.pages!${JOURNAL_ID}.`)).map(e => e.doc);
  assert(pages.length === 7, `7 páginas materializadas no LevelDB (obtido: ${pages.length})`);

  const expectedTitles = [
    '1. Ficha da Edição 23 · Glória à Humanidade',
    '2. Parte 1 — O Silêncio de Izmorra',
    '3. Parte 2 — Segredo Terrível',
    '4. Parte 3 — Pureza Divina',
    '5. Parte 4 — Deturpação do Mal',
    '6. NPCs e Criaturas',
    '7. Rol de heróis e heroínas'
  ];
  for (const title of expectedTitles) {
    assert(pages.some(p => p.name === title), `Página "${title}" presente (digest §5)`);
  }
  for (const id of jDoc.pages || []) {
    assert(pages.some(p => p._id === id), `Página referenciada em journal.pages [${id}] existe materializada`);
  }

  let allContent = '';
  for (const page of pages) {
    const content = String(page.text?.content || '');
    assert(page.type === 'text' && content.length > 500, `Página "${page.name}" tem conteúdo textual (>500 chars)`);
    assert(page.ownership?.default === -1, `Página "${page.name}" tem ownership.default -1`);
    allContent += content;
  }

  // @UUID resolvido: todo link aponta para um documento realmente criado neste ciclo
  const uuidRe = /@UUID\[([^\]]+)\]/g;
  const uuids = [];
  let match;
  while ((match = uuidRe.exec(allContent)) !== null) uuids.push(match[1]);
  assert(uuids.length >= 12, `Diário tem @UUID suficientes (obtido: ${uuids.length})`);
  for (const uuid of uuids) {
    const parts = uuid.split('.');
    const id = parts[parts.length - 1];
    const packName = parts[2] || '';
    assert(packName.startsWith('rt20-023-'), `@UUID "${uuid}" aponta para um pack rt20-023-*`);
    assert(knownIds.has(id), `@UUID "${uuid}" resolvido em documento criado neste ciclo`);
  }
  for (const id of [...NPC_IDS, ...HAZARD_IDS]) {
    assert(allContent.includes(`Actor.${id}`), `Diário referencia o ator desta edição via @UUID: ${id}`);
  }
  for (const id of TABLE_IDS) {
    assert(allContent.includes(`RollTable.${id}`), `Diário referencia a tabela ${id}`);
  }
  assert(allContent.includes(`Macro.${MACRO_ID}`), `Diário referencia a macro ${MACRO_ID}`);
  assert(/Marcelo Cassaro/.test(allContent), 'Epígrafe atribuída a Marcelo Cassaro (autor real do PDF, p. 3)');
  assert(/O Jardim e o Tumor/.test(allContent), 'Gancho para a próxima aventura presente (p. 27)');
  assert(!/Grunk Ferroforja/.test(allContent), 'Nenhuma persona inventada (Grunk Ferroforja) no diário');

  await db.close();
}

// ============================================================================
// 3. TABELAS (rt20-023-tabelas)
// ============================================================================

async function validateTables(knownIds) {
  console.log('\n--- 3. Validando Tabelas da Edição 23 (rt20-023-tabelas) ---');
  const db = await openPack('tabelas');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.includes('.') ? key.split('.').pop() : key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na tabela: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld023|^res023/i.test(id), `ID com prefixo fld023/res023: "${id}"`);
  }

  assert(roots.length === 2, `Pack de tabelas deve conter 2 RollTables (obtido: ${roots.length})`);

  const expected = [
    {
      id: 'fld023TabJornada',
      name: 'Encontros Aleatórios (1d6) — Jornada Suspeita (Edição 23)',
      count: 6,
      ranges: [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]],
      resultNames: [
        '1. Vozes no Caminho',
        '2. Cruzamento Cego',
        '3. Totens de Sangue Seco',
        '4. Ecos Lamentosos',
        '5. Caminho Fechado',
        '6. Perigo: Medusa'
      ]
    },
    {
      id: 'fld023TabCacaPur',
      name: 'Encontros Aleatórios (1d6) — Caça aos Puristas (Edição 23)',
      count: 5,
      ranges: [[1, 2], [3, 3], [4, 4], [5, 5], [6, 6]],
      resultNames: [
        '1-2. Rastros Recentes',
        '3. Aviso Macabro',
        '4. Espião Purista',
        '5. Patrulha Purista',
        '6. Guardião Carvarel'
      ]
    }
  ];

  for (const exp of expected) {
    const table = roots.find(e => e.key === `!tables!${exp.id}`);
    assert(Boolean(table), `Tabela [${exp.id}] existe`);
    if (!table) continue;
    const tDoc = table.doc;
    assert(tDoc.name === exp.name, `Nome da tabela [${exp.id}] (obtido: "${tDoc.name}")`);
    assert(tDoc.formula === '1d6', `Fórmula da tabela [${exp.id}] é 1d6 (obtido: ${tDoc.formula})`);
    assert(
      Array.isArray(tDoc.results) && tDoc.results.length === exp.count,
      `Tabela [${exp.id}] tem ${exp.count} resultados (obtido: ${(tDoc.results || []).length})`
    );
    assert(isVerifiedIconPath(tDoc.img), `Ícone da tabela [${exp.id}] verificado (${tDoc.img})`);
    assert(tDoc.displayRoll === true, `Tabela [${exp.id}] exibe a rolagem (displayRoll)`);
    assert(Boolean(String(tDoc.description || '').trim()), `Tabela [${exp.id}] tem descrição com a regra de uso`);

    const results = entries.filter(e => e.key.startsWith(`!tables.results!${exp.id}.`)).map(e => e.doc);
    assert(results.length === exp.count, `Tabela [${exp.id}]: ${exp.count} resultados materializados (obtido: ${results.length})`);
    for (const id of tDoc.results || []) {
      assert(results.some(r => r._id === id), `Tabela [${exp.id}]: resultado [${id}] materializado`);
      assert(knownIds.has(id), `Tabela [${exp.id}]: resultado [${id}] é documento criado neste ciclo`);
    }

    const byRange = new Map();
    for (const r of results) byRange.set(`${r.range?.[0]}-${r.range?.[1]}`, r);
    for (const [from, to] of exp.ranges) {
      const r = byRange.get(`${from}-${to}`);
      assert(Boolean(r), `Tabela [${exp.id}]: faixa ${from}-${to} preenchida`);
      if (r) {
        assert(exp.resultNames.includes(r.name), `Tabela [${exp.id}]: nome do resultado da faixa ${from}-${to} (obtido: "${r.name}")`);
        assert(String(r.text || '').length > 60, `Tabela [${exp.id}]: resultado "${r.name}" traz texto verbatim (>60 chars)`);
        assert(r.weight === 1, `Tabela [${exp.id}]: resultado "${r.name}" tem weight 1`);
      }
    }
    // Faixas contíguas cobrindo 1..6
    const covered = new Set();
    for (const r of results) {
      for (let i = r.range[0]; i <= r.range[1]; i++) covered.add(i);
    }
    assert(covered.size === 6 && [1, 2, 3, 4, 5, 6].every(n => covered.has(n)), `Tabela [${exp.id}] cobre 1..6 sem lacunas`);

    if (exp.id === 'fld023TabJornada') {
      const medusa = results.find(r => r.name === '6. Perigo: Medusa');
      assert(Boolean(medusa) && /Misticismo \(CD 20\)/.test(medusa.text), 'Jornada Suspeita: resultado 6 transcreve "Misticismo (CD 20)"');
    }
    if (exp.id === 'fld023TabCacaPur') {
      const patrulha = results.find(r => r.name === '5. Patrulha Purista');
      assert(Boolean(patrulha) && /1d4\+1 cultistas da Pureza Divina/.test(patrulha.text), 'Caça aos Puristas: 1d4+1 cultistas');
      const guardiao = results.find(r => r.name === '6. Guardião Carvarel');
      assert(Boolean(guardiao) && /demônio carvarel enfraquecido \(p\. 28\)/.test(guardiao.text), 'Caça aos Puristas: Guardião Carvarel remete à p. 28');
    }
  }

  await db.close();
}

// ============================================================================
// 4. MACROS (rt20-023-macros)
// ============================================================================

async function validateMacros() {
  console.log('\n--- 4. Validando Macro da Edição 23 (rt20-023-macros) ---');
  const db = await openPack('macros');
  const entries = await dump(db);
  const roots = entries.filter(e => !e.key.includes('.'));

  for (const { key } of entries) {
    const id = key.split('!').pop();
    assert(ID_RE.test(id), `ID de 16 caracteres na macro: "${key}" → "${id}" (len=${id.length})`);
    assert(/^fld023/i.test(id), `ID com prefixo fld023: "${id}"`);
  }

  assert(roots.length === 1, `Pack de macros deve conter 1 Macro (obtido: ${roots.length})`);

  const macro = roots.find(e => e.key === `!macros!${MACRO_ID}`);
  assert(Boolean(macro), `Macro [${MACRO_ID}] existe`);
  if (macro) {
    const mDoc = macro.doc;
    const cmd = String(mDoc.command || '');
    assert(mDoc.type === 'script', `Macro é do tipo script (obtido: ${mDoc.type})`);
    assert(mDoc.scope === 'global', `Macro tem escopo global (obtido: ${mDoc.scope})`);
    assert(isVerifiedIconPath(mDoc.img), `Ícone da macro verificado (${mDoc.img})`);
    assert(cmd.length > 3000, `Macro tem script substancial (obtido: ${cmd.length} chars)`);
    assert(/DialogV2/.test(cmd) && /new Dialog\(/.test(cmd), 'Macro usa DialogV2 com fallback para Dialog (v12–v14)');
    assert(/Ritual Purista/.test(cmd) && /Gema da Purificação/.test(cmd), 'Macro tem os dois modos com estado (Ritual e Gema)');
    assert(/5 x 4/.test(cmd) && /8 rodadas/.test(cmd), 'Macro define os contadores 5x4 (ritual) e 8 (gema)');
    assert(/Math\.min\(30/.test(cmd), 'Macro limita a CD do ritual em 30 (máximo do PDF)');
    assert(/10 \+ 5 \* p\.rodadas/.test(cmd), 'Macro aplica CD 10 +5 por rodada na gema');
    for (const hab of [
      'Almejar o Fullgor',
      'Arsenal Fullgurante',
      'Grilhões Luminosos',
      'Ódio Fullgori',
      'Sinos Infinitos'
    ]) {
      assert(cmd.includes(hab), `Macro lista a habilidade "${hab}" do Ídolo (ordem da ficha, p. 31)`);
    }
    assert(/new Roll\("1d6"\)/.test(cmd), 'Macro rola 1d6 (prisioneiros por rodada)');
    assert(/new Roll\("2d6"\)/.test(cmd), 'Macro rola 2d6 (cultistas da variante de combate)');
    assert(/d6 pontos de dano de essência \(Reflexos CD 20 reduz à metade\)/.test(cmd), 'Macro registra a detonação de essência (Ref CD 20)');
    assert(/6 - Math\.max\(0, p\.rodadas - 2\)/.test(cmd), 'Macro reduz o dano da explosão em –1d6 após 2 rodadas');
    assert(/Defesa 28/.test(cmd) && /23 desprevenido/.test(cmd), 'Macro registra a Defesa 28/23 de Kalhast');
    assert(/FLAG_KEY/.test(cmd) && /setFlag/.test(cmd), 'Macro persiste o estado em flags do usuário');
  }

  await db.close();
}

async function main() {
  console.log('='.repeat(80));
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — FÚLGOR DOS DEUSES (EDIÇÃO 23)');
  console.log('='.repeat(80));

  const threats = await validateThreats();

  // Conjunto de IDs criados neste ciclo (para resolver os @UUID do diário e das tabelas)
  const knownIds = new Set(threats.actorIds);
  for (const key of ['diarios', 'tabelas', 'macros']) {
    const dir = path.join(ED23_PACKS_DIR, PACKS[key].dir);
    if (!fs.existsSync(dir)) continue;
    const db = new ClassicLevel(dir, { valueEncoding: 'json' });
    await db.open();
    for await (const [k, v] of db.iterator()) {
      knownIds.add(k.includes('.') ? k.split('.').pop() : k.split('!').pop());
      if (v && v._id) knownIds.add(v._id);
    }
    await db.close();
  }

  await validateJournals(knownIds);
  await validateTables(knownIds);
  await validateMacros();

  console.log('\n' + '='.repeat(80));
  console.log(`Total de verificações realizadas: ${totalChecks}`);
  console.log(`Total de erros encontrados: ${errors}`);
  if (errors === 0) {
    console.log('🎉 100% DE APROVAÇÃO! Todos os materiais da Edição 23 estão em conformidade canônica estrita!');
  } else {
    console.error('⚠️ ALERTA: Foram detectadas não-conformidades na Edição 23.');
    for (const f of failures.slice(0, 40)) console.error(`   - ${f}`);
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
