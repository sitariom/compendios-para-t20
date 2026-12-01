#!/usr/bin/env node
/**
 * Gate de Conformidade de Spec (`scripts/validate-spec-conformance.js`)
 *
 * Portões (ver `openspec/changes/enforce-spec-conformance-gates`):
 *  A. Classificação magia × poder — nome de poder que é magia canônica do T20 é erro;
 *     todo `magia` valida `SpellData` (circulo/tipo/escola/ativacao/descrição) e `rolls`
 *     quando a descrição cita dados.
 *  B. Biografia canônica — todo `npc` precisa de dupla citação (#800000 / #006400),
 *     parágrafo Arial e rodapé `Fonte:`.
 *  C. Fidelidade de statblock — Defesa, PV, PM, atributos, Iniciativa, Percepção,
 *     Fort, Ref e Von comparados ao texto do PDF em `catalogo/materiais/<ID>/extracao.json`.
 *
 * Uso:
 *   node scripts/validate-spec-conformance.js                # todas as publicações
 *   node scripts/validate-spec-conformance.js --material PUB-GHANOR-SO-AVENTURAS
 *   node scripts/validate-spec-conformance.js --no-statblock # só Gates A e B
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isCanonicalSpell, findSpell } = require('./spell-library');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes');
const MATERIAIS_DIR = path.join(ROOT_DIR, 'catalogo', 'materiais');

const VALID_POWER_TYPES = new Set(['ability', 'classe', 'concedido', 'geral', 'origem', 'racial', 'distincao', 'complicacao']);
const VALID_SPELL_TIPO = new Set(['arc', 'div', 'uni']);
const VALID_SPELL_ESCOLA = new Set(['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra']);
const VALID_EXECUCAO = new Set(['passive', 'action', 'move', 'full', 'reaction', 'free', 'minute', 'hour', 'day', 'special']);
/** Atributos de conjuração aceitos em `magia.resistencia.atributo` (CD do lançador). */
const VALID_CASTER_ATTRS = new Set(['int', 'sab', 'car']);

let checks = 0;
let errors = 0;
const failures = [];

function fail(material, where, message) {
  errors++;
  failures.push({ material, where, message });
}

function ok() {
  checks++;
}

function norm(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function listPublicationDirs() {
  if (!fs.existsSync(PUBS_DIR)) return [];
  return fs
    .readdirSync(PUBS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({ slug: e.name, dir: path.join(PUBS_DIR, e.name) }))
    .filter(({ dir }) => fs.readdirSync(dir, { withFileTypes: true }).some((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'CURRENT'))));
}

async function readPack(packDir) {
  const db = new ClassicLevel(packDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  const docs = [];
  for await (const [key, value] of db.iterator()) {
    if (key.startsWith('!folders')) continue;
    let doc;
    try {
      doc = JSON.parse(value);
    } catch {
      continue;
    }
    docs.push({ key, doc });
  }
  await db.close();
  return docs;
}

/* ------------------------------------------------------------------ *
 * Gate A — classificação magia × poder e schema de magia
 * ------------------------------------------------------------------ */

function checkItemClassification(material, packName, item) {
  if (!item || !item.type) return;

  if (item.type === 'poder') {
    if (item.system?.tipo && !VALID_POWER_TYPES.has(item.system.tipo)) {
      fail(material, `${packName} → ${item.name}`, `poder.system.tipo inválido: "${item.system.tipo}" (esperado ${[...VALID_POWER_TYPES].join('|')})`);
    } else ok();

    if (isCanonicalSpell(item.name)) {
      const spell = findSpell(item.name);
      fail(
        material,
        `${packName} → ${item.name}`,
        `Divergência de classificação: "${item.name}" é magia canônica do Tormenta20 (${spell.circulo}º círculo/${spell.escola}) e está como type "poder" — use type "magia" (buildSpellItem / makeSpell)`
      );
    } else ok();
  }

  if (item.type === 'magia') {
    const sys = item.system || {};
    const circ = Number(sys.circulo);
    ok();
    if (!Number.isInteger(circ) || circ < 1 || circ > 5) fail(material, `${packName} → ${item.name}`, `magia.circulo fora de 1..5: ${sys.circulo}`);
    ok();
    if (!VALID_SPELL_TIPO.has(String(sys.tipo))) fail(material, `${packName} → ${item.name}`, `magia.tipo inválido: "${sys.tipo}"`);
    ok();
    if (!VALID_SPELL_ESCOLA.has(String(sys.escola))) fail(material, `${packName} → ${item.name}`, `magia.escola inválida: "${sys.escola}"`);
    ok();
    if (!VALID_EXECUCAO.has(String(sys.ativacao?.execucao))) fail(material, `${packName} → ${item.name}`, `magia.ativacao.execucao inválida: "${sys.ativacao?.execucao}"`);
    const desc = String(sys.description?.value || '');
    ok();
    if (!desc.trim()) fail(material, `${packName} → ${item.name}`, 'magia sem system.description.value');

    // Descrição que cita dados DE DANO/CURA exige rolls (duração de condição em dados não conta)
    const dice = desc.match(/\d+d\d+(?:[+-]\d+)?/);
    const isDamageText = /(pontos de dano|de dano|dano de|perde\s+\d|perdem\s+\d|recupera|pontos de vida|\bPV\b)/i.test(desc);
    if (dice && isDamageText) {
      ok();
      const rolls = Array.isArray(sys.rolls) ? sys.rolls.filter((r) => r.type === 'dano' || r.type === 'ataque') : [];
      if (!rolls.length) fail(material, `${packName} → ${item.name}`, `magia cita "${dice[0]}" de dano na descrição mas não tem rolls[]`);
    }

    // Gate A2 — convenção canônica de system.resistencia
    // `atributo` é o atributo de CONJURAÇÃO (define a CD); a resistência do alvo
    // mora em `txt`/`pericia` e nunca carrega o número da CD (que é do ator).
    const res = sys.resistencia || {};
    ok();
    if (res.pericia) {
      fail(material, `${packName} → ${item.name}`, `magia.resistencia.pericia deve ser vazio (é a resistência do alvo, não a perícia usada); recebido "${res.pericia}"`);
    }
    ok();
    if (!VALID_CASTER_ATTRS.has(String(res.atributo || ''))) {
      fail(material, `${packName} → ${item.name}`, `magia.resistencia.atributo deve ser o atributo de conjuração (${[...VALID_CASTER_ATTRS].join('|')}); recebido "${res.atributo}"`);
    }
    ok();
    if (/CD\s*\d/i.test(String(res.txt || ''))) {
      fail(material, `${packName} → ${item.name}`, `magia.resistencia.txt não pode citar a CD (${res.txt}) — a CD pertence ao ator (attributes.cd)`);
    }
    ok();
    if (/CD\s*\d/i.test(desc)) {
      fail(material, `${packName} → ${item.name}`, 'magia.system.description.value não pode citar a CD — o valor exibido na ficha é o atributo do ator');
    }
    const canonicaMagia = findSpell(item.name);
    if (canonicaMagia) {
      ok();
      const canonico = String(canonicaMagia.resistencia?.txt || '');
      if (String(res.txt || '') !== canonico) {
        fail(
          material,
          `${packName} → ${item.name}`,
          `magia.resistencia.txt divergente do sistema: esperado ${JSON.stringify(canonico)}, recebido ${JSON.stringify(res.txt || '')}`
        );
      }
    }
  }
}

/* ------------------------------------------------------------------ *
 * Gate B — biografia canônica
 * ------------------------------------------------------------------ */

const BIO_MARKERS = [
  { needle: 'border-left:5px solid #800000', label: 'blockquote da fala do personagem (#800000)' },
  { needle: 'border-left:5px solid #006400', label: 'blockquote do reporte de campo (#006400)' },
  { needle: 'font-family:Arial', label: 'parágrafo descritivo Arial' },
  { needle: 'Fonte:', label: 'rodapé Fonte:' }
];

/** Assinatura canônica do observador (change `2026-12-01-canonical-biography-grunk-field-report`). */
const SIGN_OBSERVADOR = 'Grunk Ferroforja, Goblin Escriba';
const VOZES_DATA_FILE = path.join(ROOT_DIR, 'scripts', 'data', 'biografias-voz-e-reporte.json');

/** `_id` → verbete autoral registrado (fala do personagem sem lastro verbatim no PDF). */
const vozesAutorais = (() => {
  const map = new Map();
  try {
    const raw = JSON.parse(fs.readFileSync(VOZES_DATA_FILE, 'utf8'));
    for (const v of raw.verbetes || []) {
      if (v && v.id) map.set(v.id, v);
    }
  } catch {
    /* arquivo ausente: o gate segue exigindo verbatim */
  }
  return map;
})();

function blocosDeBiografia(bio) {
  return [...bio.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g)].map((m) => {
    // Estrutura canônica: "texto"<br /><span>— Autor</span>
    const partes = m[1].split(/<br\s*\/?>/i);
    const corpo = (partes[0] || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/^["“”\s]+|["“”\s]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const autor = String(((partes.slice(1).join(' ').match(/—\s*([^<]*)/) || [null, ''])[1] || '')).trim();
    return { corpo, autor };
  });
}

/**
 * Regras puras do contrato de duas vozes (testáveis por `scripts/test-biography-contract.js`).
 * @returns {string[]} lista de erros; vazia quando a biografia está conforme.
 */
function errosDeVozes(bio, nomeAtor) {
  const erros = [];
  const [fala, reporte] = blocosDeBiografia(String(bio || ''));

  if (!fala) erros.push('biografia sem a blockquote da fala do personagem (#800000)');
  else if (norm(fala.autor) !== norm(nomeAtor)) {
    erros.push(`fala do personagem assinada por "${fala.autor}" — a assinatura deve ser o próprio nome do ator: "${nomeAtor}"`);
  }

  if (!reporte) {
    erros.push('biografia sem a blockquote do reporte de campo de Grunk (#006400)');
    return erros;
  }
  if (norm(reporte.autor) !== norm(SIGN_OBSERVADOR)) {
    erros.push(`reporte de campo assinado por "${reporte.autor}" — a assinatura canônica é "${SIGN_OBSERVADOR}"`);
  }
  if (!reporte.corpo || reporte.corpo.length < 80) {
    erros.push('reporte de campo de Grunk ausente ou insuficiente (mínimo 80 caracteres)');
  }
  if (/[—–]/.test(reporte.corpo)) {
    erros.push('reporte de campo não pode conter travessão — a assinatura é uma só, no fim do bloco');
  }
  return erros;
}

function checkBiography(material, actor, extraction = null) {
  if (actor.type !== 'npc') return;
  const bio = String(actor.system?.detalhes?.biography?.value || '');
  for (const marker of BIO_MARKERS) {
    ok();
    if (!bio.includes(marker.needle)) {
      fail(material, `ator ${actor.name}`, `biografia fora do padrão canônico: falta ${marker.label}`);
    }
  }

  // Gate B1 — contrato de duas vozes: fala do personagem + reporte de campo de Grunk.
  const errosVozes = errosDeVozes(bio, actor.name);
  ok();
  for (const erro of errosVozes) fail(material, `ator ${actor.name}`, erro);

  const fala = blocosDeBiografia(bio)[0];
  if (!extraction || !fala) return;

  // Gate B2 — a fala do personagem é a citação: verbatim do PDF, ou autoral registrada.
  const pdf = pdfNormalizado(material);
  const autoral = vozesAutorais.get(actor._id);
  ok();
  if (!autoral?.citacao && fala.corpo && !pdf.includes(normDoc(fala.corpo))) {
    fail(
      material,
      `ator ${actor.name}`,
      `citação de biografia não é verbatim do PDF e não está registrada em scripts/data/biografias-voz-e-reporte.json: "${fala.corpo.slice(0, 70)}…"`
    );
  }
}

/** Normalização tolerante a artefatos do PDF (hifenização de justificação). */
function normDoc(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z])\s*-\s+([a-z])/g, '$1$2')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const pdfCache = new Map();
function pdfNormalizado(materialId) {
  if (pdfCache.has(materialId)) return pdfCache.get(materialId);
  const ext = loadExtraction(materialId);
  const texto = ext && Array.isArray(ext.paginas) ? ext.paginas.map((p) => p.texto || '').join(' ') : '';
  const normalizado = normDoc(texto);
  pdfCache.set(materialId, normalizado);
  return normalizado;
}

/**
 * Gate C2 — CD de conjuração declarada no PDF.
 * Só é verificável quando o livro traz a linha "Magias <nome> lança magias ... (CD nn":
 * nesse caso `attributes.cd` deve ser >= a CD declarada para magias (a linha pode
 * indicar uma CD maior para necromancia). Sem essa linha o gate não opina — a CD da
 * ficha também cobre habilidades do statblock e não é derivável do texto.
 */
function checkCastingDc(material, actor) {
  if (actor.type !== 'npc') return;
  const atual = Number(actor.system?.attributes?.cd ?? 0);
  const pdf = pdfNormalizado(material);
  const nomeCompleto = normDoc(actor.name).replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const candidatos = [nomeCompleto, nomeCompleto.split(' ')[0]].filter(Boolean);
  let idx = -1;
  for (const candidato of candidatos) {
    const pos = pdf.indexOf(`${candidato} lanca magias`);
    if (pos >= 0) {
      idx = pos;
      break;
    }
  }
  if (idx < 0) return;
  const trecho = pdf.slice(idx, idx + 160);
  const achado = trecho.match(/cd (\d+)/);
  const esperado = achado ? Number(achado[1]) : 0;
  ok();
  if (atual < esperado) {
    fail(material, `ator ${actor.name}`, `attributes.cd ${atual} é menor que a CD de conjuração declarada no PDF (${esperado})`);
  }
}

/* ------------------------------------------------------------------ *
 * Gate C — fidelidade numérica do statblock (PDF)
 * ------------------------------------------------------------------ */

function loadExtraction(materialId) {
  const dir = path.join(MATERIAIS_DIR, materialId);
  const gz = path.join(dir, 'extracao.json.gz');
  const file = path.join(dir, 'extracao.json');
  try {
    if (fs.existsSync(gz)) {
      return JSON.parse(require('zlib').gunzipSync(fs.readFileSync(gz)).toString('utf8'));
    }
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function num(raw) {
  if (raw === undefined || raw === null) return null;
  const cleaned = String(raw).replace(/[.\s]/g, (m) => (m === '.' ? '' : '')).replace('+', '');
  if (cleaned === '—' || cleaned === '-' || cleaned === '') return -5;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Localiza o bloco de statblock do ator no texto do PDF (busca pelo nome completo normalizado). */
function findStatblock(extraction, actorName) {
  if (!extraction || !Array.isArray(extraction.paginas)) return null;
  const typeLine = /(monstro|humanoide|animal|construto|morto-vivo|espirito|aberr acao|aberracao|vegetal)\b/;

  // Nome sem o sufixo de desambiguação entre parênteses, normalizado e com espaços colapsados
  const target = norm(actorName).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (!target) return null;

  const candidates = [];
  for (const page of extraction.paginas) {
    const text = norm(String(page.texto || '')).replace(/\s+/g, ' ');
    let idx = text.indexOf(target);
    while (idx >= 0) {
      const seg = text.slice(idx, idx + 1500);
      const head = text.slice(idx, idx + 60);
      const hasNd = /nd\s*\d/.test(head);
      const hasDef = /defesa\s+\d+/.test(seg);
      const hasType = typeLine.test(seg.slice(0, 320));
      if (hasNd && hasDef && hasType) {
        candidates.push({ page: page.pagina, text: seg, score: (hasType ? 2 : 0) + (idx === 0 ? 1 : 0) });
      }
      idx = text.indexOf(target, idx + 1);
    }
  }

  if (!candidates.length) return null;
  // Blocos de statblock ficam nos apêndices (páginas finais): prioriza a última ocorrência válida
  candidates.sort((a, b) => (b.page - a.page) || (b.score - a.score));
  return candidates[0];
}

function parseStatblock(blockText) {
  const t = blockText;
  const grab = (re) => {
    const m = t.match(re);
    return m ? m[1] : null;
  };
  return {
    defesa: grab(/defesa\s+(\d+)/),
    pv: grab(/pontos de vida\s+([\d.]+)/),
    pm: grab(/pontos de mana\s+(\d+)/),
    inic: grab(/iniciativa\s*\+?(-?\d+)/),
    perc: grab(/percepcao\s*\+?(-?\d+)/),
    fort: grab(/fort\s*\+?(-?\d+)/),
    refl: grab(/ref\s*\+?(-?\d+)/),
    von: grab(/von\s*\+?(-?\d+)/),
    for: grab(/\bfor\s+(-?\d+|—)\s*,/),
    des: grab(/\bdes\s+(-?\d+|—)\s*,/),
    con: grab(/\bcon\s+(-?\d+|—)\s*,/),
    int: grab(/\bint\s+(-?\d+|—)\s*,/),
    sab: grab(/\bsab\s+(-?\d+|—)\s*,/),
    car: grab(/\bcar\s+(-?\d+|—)/)
  };
}

function checkStatblockFidelity(material, actor, extraction) {
  if (actor.type !== 'npc') return;
  const block = findStatblock(extraction, actor.name);
  if (!block) {
    checks++;
    return; // não extraído: ignorado, nunca erro (ver design.md)
  }
  const pdf = parseStatblock(block.text);
  const sys = actor.system || {};
  const atr = sys.atributos || {};
  const per = sys.pericias || {};

  const pairs = [
    ['Defesa', pdf.defesa, sys.attributes?.defesa?.value],
    ['Pontos de Vida', pdf.pv, sys.attributes?.pv?.max],
    ['Pontos de Mana', pdf.pm, sys.attributes?.pm?.max],
    ['Iniciativa', pdf.inic, per.inic?.value],
    ['Percepção', pdf.perc, per.perc?.value],
    ['Fortitude', pdf.fort, per.fort?.value],
    ['Reflexos', pdf.refl, per.refl?.value],
    ['Vontade', pdf.von, per.vont?.value],
    ['Força', pdf.for, atr.for?.value],
    ['Destreza', pdf.des, atr.des?.value],
    ['Constituição', pdf.con, atr.con?.value],
    ['Inteligência', pdf.int, atr.int?.value],
    ['Sabedoria', pdf.sab, atr.sab?.value],
    ['Carisma', pdf.car, atr.car?.value]
  ];

  for (const [label, pdfRaw, docRaw] of pairs) {
    const expected = num(pdfRaw);
    if (expected === null) continue;
    checks++;
    const actual = num(docRaw);
    if (actual === null) {
      fail(material, `ator ${actor.name}`, `${label} ausente no documento (PDF: ${expected}, p. ${block.page})`);
      continue;
    }
    if (actual !== expected) {
      fail(material, `ator ${actor.name}`, `Divergência numérica em ${label}: documento ${actual} ≠ PDF ${expected} (p. ${block.page})`);
    }
  }
}

/* ------------------------------------------------------------------ *
 * Execução
 * ------------------------------------------------------------------ */

async function validateMaterial(materialId, slug, { statblock = true } = {}) {
  const pubDir = path.join(PUBS_DIR, slug);
  const packs = fs.readdirSync(pubDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(pubDir, e.name, 'CURRENT')))
    .map((e) => e.name);

  const extraction = statblock ? loadExtraction(materialId) : null;
  if (statblock && !extraction) {
    checks++;
  }

  let items = 0;
  let actors = 0;

  for (const packName of packs) {
    const docs = await readPack(path.join(pubDir, packName));
    for (const { doc } of docs) {
      if (doc.type === 'npc' || doc.type === 'hazard') actors++;
      if (doc.type && ['poder', 'magia', 'arma', 'equipamento', 'consumivel', 'tesouro'].includes(doc.type)) items++;
      checkItemClassification(materialId, packName, doc);
      if (doc.type === 'npc') {
        checkBiography(materialId, doc, extraction);
        if (extraction) {
          checkStatblockFidelity(materialId, doc, extraction);
          checkCastingDc(materialId, doc);
        }
      }
    }
  }

  return { packs: packs.length, actors, items };
}

async function main() {
  const argv = process.argv.slice(2);
  const materialIdx = argv.indexOf('--material');
  const wantedMaterial = materialIdx >= 0 ? argv[materialIdx + 1] : null;
  const statblock = !argv.includes('--no-statblock');

  // mapa material_id -> slug do pack
  const catalogoFile = path.join(ROOT_DIR, 'catalogo', 'catalogo.json');
  const catalogo = fs.existsSync(catalogoFile) ? JSON.parse(fs.readFileSync(catalogoFile, 'utf8')) : { materiais: {} };

  const dirs = listPublicationDirs();
  const targets = [];
  for (const { slug, dir } of dirs) {
    const entry = Object.values(catalogo.materiais || {}).find((m) => m && m.hierarquia && norm(m.hierarquia.join(' ')).includes(norm(slug.replace(/-/g, ' '))));
    targets.push({ slug, dir, materialId: entry?.id || null });
  }

  // fallback: resolve pelo diretório do PDF
  for (const t of targets) {
    if (t.materialId) continue;
    const match = Object.values(catalogo.materiais || {}).find((m) => m && m.arquivo_fonte && norm(m.arquivo_fonte).includes(norm(t.slug.split('-').slice(0, 3).join(' '))));
    t.materialId = match?.id || `PUB-${t.slug.toUpperCase()}`;
  }

  const selected = wantedMaterial
    ? targets.filter((t) => t.materialId === wantedMaterial || norm(t.slug).includes(norm(wantedMaterial.replace(/^PUB-/, '').replace(/-/g, ' '))))
    : targets;

  if (!selected.length) {
    console.error(`❌ Nenhuma publicação encontrada para ${wantedMaterial || '(todas)'}`);
    process.exit(1);
  }

  console.log('='.repeat(80));
  console.log('🔎 GATE DE CONFORMIDADE DE SPEC (magia × poder · biografia · fidelidade de statblock)');
  console.log('='.repeat(80));

  for (const t of selected) {
    const before = { checks, errors };
    const res = await validateMaterial(t.materialId, t.slug, { statblock });
    const deltaChecks = checks - before.checks;
    const deltaErrors = errors - before.errors;
    const flag = deltaErrors === 0 ? '✓' : '❌';
    console.log(`${flag} ${t.materialId} (${t.slug}): ${res.packs} packs, ${res.actors} atores, ${res.items} itens — ${deltaChecks} checagens, ${deltaErrors} erros`);
  }

  console.log('-'.repeat(80));
  console.log(`Total de checagens: ${checks} | Erros: ${errors}`);
  if (errors > 0) {
    console.log('\nFalhas:');
    for (const f of failures.slice(0, 60)) {
      console.log(`  ❌ [${f.material}] ${f.where}: ${f.message}`);
    }
    if (failures.length > 60) console.log(`  … e mais ${failures.length - 60} falhas.`);
    process.exit(1);
  }
  console.log('🎉 100% APROVADO — todas as publicações em conformidade com os specs.');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Erro fatal no gate de conformidade:', err);
    process.exit(1);
  });
}

module.exports = { validateMaterial, parseStatblock, findStatblock, blocosDeBiografia, errosDeVozes, SIGN_OBSERVADOR };
