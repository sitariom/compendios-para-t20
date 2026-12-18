#!/usr/bin/env node
/**
 * Biblioteca Canônica de Magias do Tormenta20 (`scripts/spell-library.js`)
 *
 * Fonte de verdade: exports YAML do sistema Tormenta20 (`packs/_source/magias/**`).
 * O índice é vendorizado em `scripts/data/tormenta20-spells.json` para que os gates
 * de validação não dependam de caminhos externos à máquina nem de rede.
 *
 * Uso:
 *   const { loadSpellIndex, findSpell, isCanonicalSpell, canonicalSpellFields, normalizeSpellName } = require('./spell-library');
 *   node scripts/spell-library.js --refresh           # regenera o índice a partir do sistema
 *   node scripts/spell-library.js --refresh --source <dir>
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const INDEX_PATH = path.join(__dirname, 'data', 'tormenta20-spells.json');
const SUPPLEMENT_INDEX_PATH = path.join(__dirname, 'data', 'tormenta20-supplement-spells.json');
const DEFAULT_SOURCE = process.env.T20_SYSTEM_SOURCE
  || 'C:/Users/simoe/OneDrive/Documentos/Tormenta20-master/Tormenta20-master';

/**
 * Aliases entre nomes artonianos (Tormenta20 Edição Jogo do Ano) e nomes SRD/OGL
 * do índice do sistema Foundry. Chaves em forma normalizada (`normalizeSpellName`).
 */
const JDA_SPELL_ALIASES = {
  'barragem elemental de vectorius': 'barragem elemental',
  'colera de azgher': 'colera do deus-sol',
  'cranio voador de vladislav': 'cranio voador',
  'enxame rubro de ichabod': 'enxame rubro',
  'globo da verdade de gwen': 'globo da verdade',
  'lagrimas de wynna': 'lagrimas da deusa da magia',
  'lanca ignea de aleph': 'lanca ignea',
  'mao poderosa de talude': 'mao poderosa',
  'relampago flamejante de reynard': 'relampago flamejante',
  'seta infalivel de talude': 'seta infalivel',
  'soco de arsenal': 'soco do mestre',
  'talho invisivel de edauros': 'talho invisivel'
};

/**
 * Correções de escola do PDF oficial Jogo do Ano onde o YAML exportado do sistema
 * traz classificação pré-JdA divergente.
 */
const JDA_SCHOOL_OVERRIDES = {
  'alterar destino': 'adv',
  'buraco negro': 'con'
};

/** Normaliza nome de magia: sem acento, minúsculo, sem asteriscos e espaços duplicados. */
function normalizeSpellName(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ------------------------------------------------------------------ *
 * Parser mínimo de YAML (subconjunto usado pelo export do Foundry)
 * ------------------------------------------------------------------ */

function parseScalar(raw) {
  const v = String(raw ?? '').trim();
  if (v === '' || v === "''" || v === '""' || v === 'null' || v === '~') return '';
  if (/^-?\d+$/.test(v)) return Number(v);
  if (/^-?\d+\.\d+$/.test(v)) return Number(v);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
    return v.slice(1, -1);
  }
  return v;
}

/**
 * Parser de indentação para mapas/listas simples + escalares de bloco (`>-`, `|`).
 * Suficiente para os arquivos `packs/_source/magias/**\/*.yml`.
 */
function parseYaml(text) {
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');

  function indentOf(line) {
    const m = line.match(/^( *)/);
    return m ? m[1].length : 0;
  }

  function readBlockScalar(startIdx, parentIndent, scalarType) {
    let j = startIdx;
    const collected = [];
    let blockIndent = null;
    while (j < lines.length) {
      const l2 = lines[j];
      if (!l2.trim()) { collected.push(''); j++; continue; }
      const ind2 = indentOf(l2);
      if (blockIndent === null) blockIndent = ind2;
      if (ind2 < blockIndent || ind2 <= parentIndent) break;
      collected.push(l2.slice(blockIndent));
      j++;
    }
    const text = scalarType === '|'
      ? collected.join('\n')
      : collected.join(' ').replace(/\s+/g, ' ').trim();
    return { text, next: j };
  }

  function parseBlock(start, indent) {
    let i = start;
    const map = {};
    const list = [];
    let isList = false;

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      const ind = indentOf(line);
      if (ind < indent) break;
      if (ind > indent) { i++; continue; }
      const trimmed = line.trim();

      if (trimmed.startsWith('- ')) {
        isList = true;
        const rest = trimmed.slice(2).trim();

        // Item de lista que é, ele mesmo, uma lista de escalares (ex.: rolls[].parts).
        if (rest.startsWith('- ')) {
          const sub = [parseScalar(rest.slice(2))];
          i++;
          while (i < lines.length) {
            const l2 = lines[i];
            if (!l2.trim()) { i++; continue; }
            const ind2 = indentOf(l2);
            if (ind2 <= indent || !l2.trim().startsWith('- ')) break;
            sub.push(parseScalar(l2.trim().slice(2)));
            i++;
          }
          list.push(sub);
          continue;
        }

        const kv = rest.match(/^([\w.-]+):\s*(.*)$/);
        if (kv) {
          const obj = {};
          const key = kv[1];
          const valueRaw = kv[2];
          if (valueRaw === '>-' || valueRaw === '|' || valueRaw === '>') {
            const blk = readBlockScalar(i + 1, indent, valueRaw);
            obj[key] = blk.text;
            i = blk.next;
          } else if (valueRaw === '') {
            const child = parseBlock(i + 1, indent + 2);
            obj[key] = child.value;
            i = child.next;
          } else {
            obj[key] = parseScalar(valueRaw);
            i++;
          }
          // continua consumindo chaves irmãs do mesmo item de lista
          while (i < lines.length) {
            const l2 = lines[i];
            if (!l2.trim()) { i++; continue; }
            const ind2 = indentOf(l2);
            if (ind2 !== indent + 2 || l2.trim().startsWith('- ')) break;
            const kv2 = l2.trim().match(/^([\w.-]+):\s*(.*)$/);
            if (!kv2) { i++; continue; }
            if (kv2[2] === '>-' || kv2[2] === '|' || kv2[2] === '>') {
              const blk = readBlockScalar(i + 1, ind2, kv2[2]);
              obj[kv2[1]] = blk.text;
              i = blk.next;
            } else if (kv2[2] === '') {
              const child = parseBlock(i + 1, ind2 + 2);
              obj[kv2[1]] = child.value;
              i = child.next;
            } else {
              obj[kv2[1]] = parseScalar(kv2[2]);
              i++;
            }
          }
          list.push(obj);
        } else {
          list.push(parseScalar(rest));
          i++;
        }
        continue;
      }

      const kv = trimmed.match(/^([\w.-]+):\s*(.*)$/);
      if (!kv) { i++; continue; }
      const key = kv[1];
      const valueRaw = kv[2];

      if (valueRaw === '>-' || valueRaw === '|' || valueRaw === '>') {
        const blk = readBlockScalar(i + 1, indent, valueRaw);
        map[key] = blk.text;
        i = blk.next;
        continue;
      }

      if (valueRaw === '') {
        const child = parseBlock(i + 1, indent + 2);
        map[key] = child.value;
        i = child.next;
        continue;
      }

      map[key] = parseScalar(valueRaw);
      i++;
    }

    const value = isList && Object.keys(map).length === 0 ? list : map;
    return { value, text: null, isList: isList && Object.keys(map).length === 0, next: i };
  }

  const root = parseBlock(0, 0);
  return root.value;
}

/* ------------------------------------------------------------------ *
 * Extração e índice
 * ------------------------------------------------------------------ */

function walkYaml(dir, acc = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkYaml(full, acc);
    else if (/\.ya?ml$/i.test(entry.name)) acc.push(full);
  }
  return acc;
}

function pickRolls(rawRolls) {
  if (!Array.isArray(rawRolls)) return [];
  return rawRolls
    .filter((r) => r && r.type)
    .map((r) => ({
      name: r.name || '',
      type: String(r.type),
      parts: Array.isArray(r.parts)
        ? r.parts.map((p) => (Array.isArray(p) ? p.map((x) => (x === null || x === undefined ? '' : String(x))) : [String(p)]))
        : []
    }));
}

function pickEffects(rawEffects, fallbackImg = '') {
  if (!Array.isArray(rawEffects)) return [];
  return rawEffects
    .filter((e) => e && typeof e === 'object')
    .map((e) => {
      const t20 = (e.flags && e.flags.tormenta20 && typeof e.flags.tormenta20 === 'object') ? e.flags.tormenta20 : {};
      const imgRaw = String(e.img || e.icon || '');
      const img = (imgRaw && (imgRaw.startsWith('systems/tormenta20/') || imgRaw.startsWith('icons/svg/')))
        ? imgRaw
        : (fallbackImg && (fallbackImg.startsWith('systems/tormenta20/') || fallbackImg.startsWith('icons/svg/'))
          ? fallbackImg
          : (t20.onuse ? 'icons/svg/upgrade.svg' : 'systems/tormenta20/icons/svg/skills.svg'));
      return {
        _id: typeof e._id === 'string' && /^[a-zA-Z0-9]{16}$/.test(e._id) ? e._id : undefined,
        name: String(e.name || 'Efeito'),
        img,
        type: String(e.type || 'base'),
        disabled: Boolean(e.disabled),
        transfer: Boolean(e.transfer),
        changes: Array.isArray(e.changes)
          ? e.changes.filter((c) => c && c.key).map((c) => ({
              key: String(c.key),
              mode: Number(c.mode ?? 2),
              value: String(c.value ?? ''),
              priority: c.priority === null || c.priority === undefined ? null : Number(c.priority)
            }))
          : [],
        duration: {
          startTime: null,
          seconds: null,
          combat: null,
          rounds: null,
          turns: null,
          startRound: null,
          startTurn: null,
          ...(e.duration && typeof e.duration === 'object' ? e.duration : {})
        },
        description: String(e.description || ''),
        statuses: Array.isArray(e.statuses) ? e.statuses : [],
        flags: { tormenta20: { ...t20 } }
      };
    });
}

function toSpellRecord(doc) {
  const sys = doc.system || {};
  const ativ = sys.ativacao || {};
  const dur = sys.duracao || {};
  const res = sys.resistencia || {};
  const descricao = typeof sys.description === 'object' ? (sys.description.value || '') : (sys.description || '');
  const nomeNorm = normalizeSpellName(doc.name);
  return {
    name: doc.name,
    img: doc.img || '',
    circulo: Number(sys.circulo) || 1,
    tipo: String(sys.tipo || 'arc'),
    escola: JDA_SCHOOL_OVERRIDES[nomeNorm] || String(sys.escola || 'evo'),
    execucao: String(ativ.execucao || 'action'),
    custo: Number(ativ.custo ?? 0),
    alcance: String(sys.alcance || ''),
    alvo: String(sys.alvo || ''),
    area: String(sys.area || ''),
    duracao: { value: Number(dur.value ?? 0), units: String(dur.units || 'inst'), special: String(dur.special || '') },
    resistencia: {
      pericia: String(res.pericia || ''),
      atributo: String(res.atributo || ''),
      txt: String(res.txt || '')
    },
    rolls: pickRolls(sys.rolls),
    effects: pickEffects(doc.effects, doc.img || ''),
    description: String(descricao || ''),
    source: String(sys.source || '')
  };
}

/** Regenera `scripts/data/tormenta20-spells.json` a partir do sistema Tormenta20. */
function refreshSpellIndex({ sourceDir = DEFAULT_SOURCE } = {}) {
  const magiasDir = path.join(sourceDir, 'packs', '_source', 'magias');
  if (!fs.existsSync(magiasDir)) {
    throw new Error(`Diretório de magias não encontrado: ${magiasDir}`);
  }
  const files = walkYaml(magiasDir);
  const spells = {};
  let skipped = 0;
  for (const file of files) {
    let doc;
    try {
      doc = parseYaml(fs.readFileSync(file, 'utf8'));
    } catch {
      skipped++;
      continue;
    }
    if (!doc || !doc.name || doc.type !== 'magia') { skipped++; continue; }
    const record = toSpellRecord(doc);
    const key = normalizeSpellName(record.name);
    if (!key) { skipped++; continue; }
    spells[key] = record;
  }
  const payload = {
    gerado_de: magiasDir,
    gerado_em: new Date().toISOString(),
    total: Object.keys(spells).length,
    arquivos_lidos: files.length,
    arquivos_ignorados: skipped,
    magias: spells
  };
  fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });
  fs.writeFileSync(INDEX_PATH, `${JSON.stringify(payload, null, 1)}\n`);
  return payload;
}

let cachedIndex = null;
let cachedSupplementIndex = null;

/** Carrega o índice vendorizado (memoizado). */
function loadSpellIndex() {
  if (cachedIndex) return cachedIndex;
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error(
      `Índice canônico de magias ausente (${INDEX_PATH}). Rode: node scripts/spell-library.js --refresh`
    );
  }
  cachedIndex = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  return cachedIndex;
}

/** Carrega o índice auxiliar de magias suplementares (quando presente). */
function loadSupplementSpellIndex() {
  if (cachedSupplementIndex) return cachedSupplementIndex;
  if (!fs.existsSync(SUPPLEMENT_INDEX_PATH)) {
    cachedSupplementIndex = { total: 0, magias: {} };
    return cachedSupplementIndex;
  }
  cachedSupplementIndex = JSON.parse(fs.readFileSync(SUPPLEMENT_INDEX_PATH, 'utf8'));
  return cachedSupplementIndex;
}

/** Retorna o registro de magia suplementar (se houver) ou null. */
function findSupplementSpell(name) {
  const key = resolveSpellKey(name);
  if (!key) return null;
  const index = loadSupplementSpellIndex();
  return index.magias[key] || null;
}

/** Resolve aliases JdA para a chave canônica em `tormenta20-spells.json`. */
function resolveSpellKey(name) {
  const key = normalizeSpellName(name);
  if (!key) return '';
  return JDA_SPELL_ALIASES[key] || key;
}

/** Retorna o registro canônico da magia ou null. */
function findSpell(name) {
  const key = resolveSpellKey(name);
  if (!key) return null;
  const index = loadSpellIndex();
  return index.magias[key] || null;
}

/** `true` quando o nome informado é uma magia canônica do sistema. */
function isCanonicalSpell(name) {
  return Boolean(findSpell(name));
}

/** Campos canônicos prontos para `buildSpellItem`, com overrides do statblock do PDF. */
function canonicalSpellFields(name, overrides = {}) {
  const spell = findSpell(name);
  if (!spell) return null;
  return {
    name: spell.name,
    img: spell.img || undefined,
    circulo: spell.circulo,
    tipo: spell.tipo,
    escola: spell.escola,
    execucao: spell.execucao,
    custoPM: spell.custo,
    alcance: spell.alcance,
    alvo: spell.alvo,
    area: spell.area,
    duracao: spell.duracao,
    resistenciaPericia: spell.resistencia.pericia,
    resistenciaAtributo: spell.resistencia.atributo,
    resistencia: spell.resistencia.txt,
    rolls: spell.rolls,
    effects: Array.isArray(spell.effects) ? spell.effects : [],
    description: spell.description,
    source: spell.source,
    ...overrides
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--refresh')) {
    const sourceIdx = args.indexOf('--source');
    const payload = refreshSpellIndex({ sourceDir: sourceIdx >= 0 ? args[sourceIdx + 1] : DEFAULT_SOURCE });
    console.log(`✅ Índice regenerado: ${payload.total} magias (${payload.arquivos_lidos} arquivos, ${payload.arquivos_ignorados} ignorados)`);
    console.log(`   destino: ${INDEX_PATH}`);
  } else {
    const index = loadSpellIndex();
    console.log(`Índice: ${index.total} magias (gerado de ${index.gerado_de} em ${index.gerado_em})`);
    for (const name of ['Armadura Arcana', 'Bola de Fogo', 'Explosão de Chamas', 'Primor Atlético', 'Amedrontar', 'Crânio Voador', 'Toque Vampírico']) {
      const s = findSpell(name);
      console.log(`  ${name}: ${s ? `${s.circulo}º/${s.escola} ${s.custo}PM` : 'AUSENTE'}`);
    }
  }
}

module.exports = {
  normalizeSpellName,
  resolveSpellKey,
  JDA_SPELL_ALIASES,
  parseYaml,
  refreshSpellIndex,
  loadSpellIndex,
  loadSupplementSpellIndex,
  findSpell,
  findSupplementSpell,
  isCanonicalSpell,
  canonicalSpellFields,
  INDEX_PATH,
  SUPPLEMENT_INDEX_PATH,
  DEFAULT_SOURCE
};
