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
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isCanonicalSpell, findSpell, findSupplementSpell } = require('./spell-library');
const { validateAtaqueRoll } = require('./reparar-ataque-rolls');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes');
const MATERIAIS_DIR = path.join(ROOT_DIR, 'catalogo', 'materiais');

const VALID_POWER_TYPES = new Set(['ability', 'classe', 'concedido', 'geral', 'origem', 'racial', 'distincao', 'complicacao']);
const VALID_GENERAL_POWER_SUBTYPES = new Set(['combate', 'concedido', 'tormenta', 'destino', 'magia', 'distincao', 'origem', 'parceiro', 'geral']);
const VALID_SPELL_TIPO = new Set(['arc', 'div', 'uni']);
const VALID_SPELL_ESCOLA = new Set(['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra']);
const VALID_EXECUCAO = new Set(['passive', 'action', 'move', 'full', 'reaction', 'free', 'minute', 'hour', 'day', 'special']);
/** Atributos de conjuração aceitos em `magia.resistencia.atributo` (CD do lançador). */
const VALID_CASTER_ATTRS = new Set(['int', 'sab', 'car']);

let checks = 0;
let errors = 0;
let debtCount = 0;
const failures = [];
const debts = [];

function fail(material, where, message, extra = null) {
  errors++;
  failures.push({ material, where, message, ...(extra || {}) });
}

function ok() {
  checks++;
}

function norm(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2013\u2212]/g, '-')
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

/**
 * Deriva o material_id a partir do nome do pack hierárquico.
 * `db-0210-ameacas` → DB-0210 · `rt20-021-ameacas` → RT20-021 · demais → null (legado).
 */
function materialIdFromPackName(packPath) {
  const base = path.basename(packPath);
  const db = base.match(/^db-(\d{2,4})-/i);
  if (db) return `DB-${db[1].padStart(4, '0')}`;
  const rt = base.match(/^rt20-(\d{2,3})-/i);
  if (rt) return `RT20-${rt[1].padStart(3, '0')}`;
  if (/^pub-/i.test(base)) {
    const slug = base.replace(/-(ameacas|itens|poderes|magias|diarios|tabelas|macros|classes|racas|consumiveis|tesouros|bases|armas|equipamentos)$/i, '').toLowerCase();
    const PUB_ALIASES = {
      'pub-ameacas-art': 'PUB-AMEACAS-DE-ARTON',
      'pub-atlas-art': 'PUB-ATLAS-DE-ARTON',
      'pub-best-art': 'PUB-BESTIARIO-DE-ARTON',
      'pub-col-arton': 'PUB-COLECAO-ARTON-ENCARTES',
      'pub-cor-rubi': 'PUB-CORACAO-DE-RUBI',
      'pub-deuses-art': 'PUB-DEUSES-DE-ARTON',
      'pub-deuses-men': 'PUB-GUIA-DE-DEUSES-MENORES',
      'pub-duelo-drag': 'PUB-DUELO-DE-DRAGOES',
      'pub-enc-deuses': 'PUB-ENCARTES-MUNDOS-DOS-DEUSES',
      'pub-faq-123': 'PUB-FAQ-123',
      'pub-fdt-arco1': 'PUB-FIM-DOS-TEMPOS-1',
      'pub-fdt-arco2': 'PUB-FIM-DOS-TEMPOS-2',
      'pub-folclore': 'PUB-BESTIARIO-FOLCLORE',
      'pub-fullgor': 'PUB-FULLGOR-DOS-DEUSES',
      'pub-gha-av': 'PUB-GHANOR-SO-AVENTURAS',
      'pub-gha-buscas': 'PUB-GHANOR-LIVRO-DAS-BUSCAS',
      'pub-ghanor-rpg': 'PUB-GHANOR-RPG',
      'pub-guerra-art': 'PUB-GUERRA-ARTONIANA',
      'pub-guia-npcs': 'PUB-GUIA-DE-NPCS',
      'pub-herois-art': 'PUB-HEROIS-DE-ARTON',
      'pub-lib-valk': 'PUB-A-LIBERTACAO-DE-VALKARIA',
      'pub-livro-base': 'PUB-LIVRO-BASICO',
      'pub-skyfall': 'PUB-SKYFALL-RPG',
      'pub-so-av': 'PUB-SO-AVENTURAS-T20',
      'pub-torre-pesadelos': 'PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS',
      'pub-vis-vectora': 'PUB-UMA-VISITA-A-VECTORA',
      'pub-voz-mares': 'PUB-VOZ-DAS-MARES'
    };
    return PUB_ALIASES[slug] || `PUB-${slug.replace(/^pub-/, '').toUpperCase()}`;
  }
  return null;
}

/**
 * Varre TODO pack `Actor` declarado em `module.json` que não esteja em `packs/publicacoes`
 * (já coberto pelo laço principal). Sem isto, o Gate B1/B2 cobria 3 packs e 40 atores de um
 * universo de 27 packs e 2.152 biografias.
 */
async function listActorPacksOutsidePublications() {
  const modPath = path.join(ROOT_DIR, 'module.json');
  if (!fs.existsSync(modPath)) return [];
  let mod;
  try {
    mod = JSON.parse(fs.readFileSync(modPath, 'utf8'));
  } catch {
    return [];
  }
  return (mod.packs || [])
    .filter((p) => p && p.type === 'Actor' && typeof p.path === 'string' && !p.path.startsWith('packs/publicacoes/'))
    .map((p) => {
      const dir = path.join(ROOT_DIR, p.path);
      return {
        relPath: p.path,
        dir,
        materialId: materialIdFromPackName(p.path) || `LEGADO-${path.basename(dir)}`
      };
    })
    .filter((p) => fs.existsSync(path.join(p.dir, 'CURRENT')));
}

const VALID_BASE_PORTES = new Set(['min', 'mod', 'bas', 'for', 'gra', 'sup']);

async function validateActorPack(pack, extraction) {
  const docs = await readPack(pack.dir);
  const legado = pack.materialId.startsWith('LEGADO-');
  const mode = legado ? 'debt' : 'gate';
  const packName = path.basename(pack.dir);
  if (!legado) {
    checkV3NpcSubdocsAndLore(pack.materialId, packName, docs);
    checkV3ActiveEffectOrigins(pack.materialId, packName, docs);
    checkV3EffectKeys(pack.materialId, packName, docs);
  }
  let atores = 0;
  for (const { doc } of docs) {
    checkItemAtaqueRolls(pack.materialId, packName, doc);
    if (!legado) checkV3FractionalNd(pack.materialId, packName, doc);
    if (doc.type === 'hazard') {
      atores++;
      ok();
      if (doc.system?.attributes?.nd === undefined || doc.system?.attributes?.nd === null) {
        fail(pack.materialId, `${packName} → ${doc.name}`, 'hazard sem system.attributes.nd');
      }
      const det = doc.system?.detalhes || {};
      ok();
      if (!String(det.actions || '').trim() && !String(det.effects || '').trim() && !String(det.goal || '').trim()) {
        fail(pack.materialId, `${packName} → ${doc.name}`, 'hazard sem detalhes (actions/effects/goal)');
      }
      checkActorToken(pack.materialId, packName, doc, { allowMystery: legado });
      continue;
    }
    if (doc.type === 'bases') {
      atores++;
      const sys = doc.system || {};
      ok();
      if (!VALID_BASE_PORTES.has(String(sys.porte || ''))) {
        fail(pack.materialId, `${packName} → ${doc.name}`, `bases.porte inválido: "${sys.porte}" (esperado min|mod|bas|for|gra|sup)`);
      }
      ok();
      if (!Number.isFinite(Number(sys.rooms)) || Number(sys.rooms) < 0) {
        fail(pack.materialId, `${packName} → ${doc.name}`, `bases.rooms inválido: ${sys.rooms}`);
      }
      const seg = sys.seguranca || {};
      ok();
      if (Number(seg.total) !== Number(seg.base || 0) + Number(seg.bonus || 0)) {
        fail(pack.materialId, `${packName} → ${doc.name}`, `bases.seguranca.total (${seg.total}) difere de base+bonus`);
      }
      checkActorToken(pack.materialId, packName, doc, { allowMystery: legado });
      continue;
    }
    if (doc.type !== 'npc') continue;
    atores++;
    checkBiography(pack.materialId, doc, extraction, { mode, packDir: pack.dir });
    checkActorToken(pack.materialId, packName, doc, { allowMystery: legado });
  }
  return { atores, sinal: legado ? 'divida' : 'gate' };
}

async function readPack(packDir) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't20-spec-'));
  try {
    fs.cpSync(packDir, tmpDir, {
      recursive: true,
      filter: (src) => path.basename(src) !== 'LOCK'
    });
    const db = new ClassicLevel(tmpDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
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
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/* ------------------------------------------------------------------ *
 * Gate A — classificação magia × poder e schema de magia
 * ------------------------------------------------------------------ */

function checkItemAtaqueRolls(material, packName, item) {
  const rolls = item?.system?.rolls;
  if (!Array.isArray(rolls) || rolls.length === 0) return;
  for (const roll of rolls) {
    if (roll?.type !== 'ataque') continue;
    ok();
    const err = validateAtaqueRoll(roll);
    if (err) {
      fail(material, `${packName} → ${item.name}`, `${err} (quebra ItemT20.getAttackToHit no Foundry)`);
    }
  }
}

function checkActorToken(material, packName, actor, { allowMystery = false } = {}) {
  const tok = String(actor.prototypeToken?.texture?.src || '');
  const isLynel = /\blynel\b/i.test(actor.name || '');
  ok();
  if (tok.includes('lynel.png') && !isLynel) {
    fail(material, `${packName} → ${actor.name}`, `token reutiliza fallback "lynel.png" em criatura não-Lynel`);
  }
  if (!allowMystery) {
    ok();
    if (!tok || tok.includes('mystery-man') || !tok.endsWith('.png')) {
      fail(material, `${packName} → ${actor.name}`, `token não é PNG 2MTT válido: "${tok}"`);
    }
  }
}

function checkItemClassification(material, packName, item) {
  if (!item || !item.type) return;
  checkItemAtaqueRolls(material, packName, item);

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
    const cleanDesc = desc.replace(/<[^>]+>/g, ' ');
    const dmgDiceMatch = cleanDesc.match(/(?:causa(?:m|ndo)?|sofre(?:m|ndo)?|recebe(?:m)?|recupera(?:m)?|perde(?:m)?|\+)\s*(?:até\s+)?(\d+d\d+(?:[+-]\d+)?)\s*(?:pontos\s+de\s+dano|de\s+dano|PV\b|pontos\s+de\s+vida)|(\d+d\d+(?:[+-]\d+)?)\s*(?:pontos\s+de\s+dano|de\s+dano|PV\b|pontos\s+de\s+vida)/i);
    const dmgDice = dmgDiceMatch ? (dmgDiceMatch[1] || dmgDiceMatch[2]) : null;
    if (dmgDice) {
      ok();
      const rolls = Array.isArray(sys.rolls) ? sys.rolls.filter((r) => r.type === 'dano' || r.type === 'ataque') : [];
      if (!rolls.length) fail(material, `${packName} → ${item.name}`, `magia cita "${dmgDice}" de dano na descrição mas não tem rolls[]`);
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
    const canonicaMagia = findSpell(item.name);
    const suplementoMagia = !canonicaMagia ? findSupplementSpell(item.name) : null;
    ok();
    const fixedInternalSave = !String(res.txt || '').trim() && /teste de [A-Za-zÀ-ú]+\s*\(CD\s*\d+\)/i.test(desc);
    if (/CD\s*\d/i.test(desc) && !fixedInternalSave && !((canonicaMagia && /CD\s*\d/i.test(canonicaMagia.description || '')) || (suplementoMagia && /CD\s*\d/i.test(suplementoMagia.description || '')))) {
      fail(material, `${packName} → ${item.name}`, 'magia.system.description.value não pode citar a CD — o valor exibido na ficha é o atributo do ator');
    }
    if (canonicaMagia) {
      ok();
      const normRes = (s) => String(s || '')
        .trim()
        .toLowerCase()
        .replace(/\brelfexos\b/g, 'reflexos')
        .replace(/\bvontade anual\b/g, 'vontade anula');
      const canonico = String(canonicaMagia.resistencia?.txt || '');
      if (normRes(res.txt) !== normRes(canonico)) {
        fail(
          material,
          `${packName} → ${item.name}`,
          `magia.resistencia.txt divergente do sistema: esperado ${JSON.stringify(canonico)}, recebido ${JSON.stringify(res.txt || '')}`
        );
      }
      if (Array.isArray(canonicaMagia.effects) && canonicaMagia.effects.length > 0) {
        ok();
        if (!Array.isArray(item.effects) || item.effects.length === 0) {
          fail(material, `${packName} → ${item.name}`, 'magia canônica sem ActiveEffects (effects: [])');
        }
      }
    }
  }

  if (['comodo', 'mobilia'].includes(item.type)) {
    const sys = item.system || {};
    ok();
    if (!Number.isFinite(Number(sys.preco)) || Number(sys.preco) < 0) {
      fail(material, `${packName} → ${item.name}`, `${item.type}.preco inválido: ${sys.preco}`);
    }
    ok();
    if (typeof sys.residentes !== 'boolean') {
      fail(material, `${packName} → ${item.name}`, `${item.type}.residentes deve ser boolean`);
    }
  }

  if (['poder', 'magia', 'arma', 'armadura', 'escudo', 'equipamento', 'consumivel', 'tesouro', 'classe', 'race', 'comodo', 'mobilia'].includes(item.type)) {
    const rawDesc = String(item.system?.description?.value || '');
    ok();
    if (/Grunk Ferroforja/i.test(rawDesc)) {
      fail(material, `${packName} → ${item.name}`, 'descrição de item contém fala inventada de Grunk Ferroforja');
    }
    if (!material.startsWith('LEGADO-') && !/^legado-/i.test(packName)) {
      ok();
      if (/\.\.\.\s*(<\/p>|\s*$)/.test(rawDesc)) {
        fail(material, `${packName} → ${item.name}`, 'descrição truncada terminando em "..."');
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
  // O estilo pode vir como `font-family:Arial` ou `font-family: Arial` (com espaco, e ate
  // com aspas). Comparar a string literal reprovava 49 atores que ESTAO no padrao.
  { padrao: /font-family\s*:\s*['"]?Arial/i, label: 'parágrafo descritivo Arial' },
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

function decodeHtml(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function blocosDeBiografia(bio) {
  return [...bio.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g)].map((m) => {
    // Estrutura canônica: "texto"<br /><span>— Autor</span>
    const partes = m[1].split(/<br\s*\/?>/i);
    const corpo = decodeHtml((partes[0] || '').replace(/<[^>]+>/g, ' '))
      .replace(/^["“”\s]+|["“”\s]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const autor = decodeHtml(((partes.slice(1).join(' ').match(/—\s*([^<]*)/) || [null, ''])[1] || '')).trim();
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

function checkBiography(material, actor, extraction = null, options = {}) {
  if (actor.type !== 'npc') return;
  // `debt`: acervo legado sem PDF de origem. O contrato exige `Fonte:` com publicação e página,
  // e o próprio design proíbe inventá-la — então a ausência é registrada como dívida rastreável,
  // não como violação imputável ao material.
  const modo = options.mode === 'debt' ? 'debt' : 'gate';
  const registrar = (where, message) => {
    if (modo === 'debt') {
      debtCount++;
      debts.push({ material, where, message });
      return;
    }
    fail(material, where, message);
  };

  const bio = String(actor.system?.detalhes?.biography?.value || '');
  for (const marker of BIO_MARKERS) {
    ok();
    const achou = marker.padrao ? marker.padrao.test(bio) : bio.includes(marker.needle);
    if (!achou) {
      registrar(`ator ${actor.name}`, `biografia fora do padrão canônico: falta ${marker.label}`);
    }
  }

  // Gate B1 — contrato de duas vozes: fala do personagem + reporte de campo de Grunk.
  const errosVozes = errosDeVozes(bio, actor.name);
  ok();
  for (const erro of errosVozes) registrar(`ator ${actor.name}`, erro);

  const fala = blocosDeBiografia(bio)[0];
  if (!extraction || !fala) return;

  // Gate B2 — a fala do personagem é a citação: verbatim do PDF, ou autoral registrada.
  const pdf = pdfNormalizado(material);
  const autoral = vozesAutorais.get(actor._id);
  ok();
  if (!autoral?.citacao && fala.corpo && !pdf.includes(normDoc(fala.corpo))) {
    if (modo === 'debt') {
      registrar(
        `ator ${actor.name}`,
        `citação de biografia não é verbatim do PDF e não está registrada em scripts/data/biografias-voz-e-reporte.json: "${fala.corpo.slice(0, 70)}…"`
      );
    } else {
      fail(
        material,
        `ator ${actor.name}`,
        `citação de biografia não é verbatim do PDF e não está registrada em scripts/data/biografias-voz-e-reporte.json: "${fala.corpo.slice(0, 70)}…"`,
        {
          tipo: 'biografia_citacao',
          actorId: actor._id,
          ator: actor.name,
          citacao: fala.corpo,
          pack: options.packDir ? path.relative(ROOT_DIR, options.packDir).split(path.sep).join('/') : null
        }
      );
    }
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
  const idx = nomeCompleto ? pdf.indexOf(`${nomeCompleto} lanca magias`) : -1;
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
      const before = text.slice(Math.max(0, idx - 12), idx);
      if (/\b(?:de|do|da|dos|das)\s+$/.test(before)) {
        idx = text.indexOf(target, idx + 1);
        continue;
      }
      const rawSeg = text.slice(idx, idx + 1500);
      // Interrompe o bloco antes do próximo statblock (evita vazar Pontos de Mana/atributos da criatura seguinte)
      const nextNdRel = rawSeg.slice(120).search(/\bnd\s+(?:\d+|1\/\d+|s\+?)\b/);
      const seg = nextNdRel >= 0 ? rawSeg.slice(0, 120 + nextNdRel) : rawSeg;
      const after = seg.slice(target.length).trim();
      const isHeader = /^(?:nd\s*[\d/]+|(?:monstro|humanoide|animal|construto|morto-vivo|espirito|aberr\s*acao|aberracao|vegetal)\b)/.test(after);
      const hasNd = /nd\s*\d/.test(seg.slice(0, 350));
      const hasDef = /defesa\s+\d+/.test(seg);
      const hasType = typeLine.test(seg.slice(0, 320));
      if (isHeader && hasNd && hasDef && hasType) {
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
  const inicPos = blockText.indexOf('iniciativa ');
  const t = inicPos > 0 ? blockText.slice(inicPos) : blockText;
  const grab = (re) => {
    const m = t.match(re);
    return m ? m[1] : null;
  };
  // Ignora linhas de lacaios invocados ("tem For 1, Des 3...") e usa o último bloco completo de atributos
  const atrMatches = [...t.matchAll(/\bfor\s+(-?\d+|—)\s*,\s*des\s+(-?\d+|—)\s*,\s*con\s+(-?\d+|—)\s*,\s*int\s+(-?\d+|—)\s*,\s*sab\s+(-?\d+|—)\s*,\s*car\s+(-?\d+|—)/g)];
  const realAtr = atrMatches.reverse().find((m) => !/\btem\s*$/i.test(t.slice(Math.max(0, m.index - 10), m.index)));
  return {
    defesa: grab(/defesa\s+(\d+)/),
    pv: grab(/pontos de vida\s+([\d.]+)/),
    pm: grab(/pontos de mana\s+(\d+)/),
    inic: grab(/iniciativa\s*\+?(-?\d+)/),
    perc: grab(/percepcao\s*\+?(-?\d+)/),
    fort: grab(/fort\s*\+?(-?\d+)/),
    refl: grab(/ref\s*\+?(-?\d+)/),
    von: grab(/von\s*\+?(-?\d+)/),
    for: realAtr ? realAtr[1] : grab(/\bfor\s+(-?\d+|—)\s*,/),
    des: realAtr ? realAtr[2] : grab(/\bdes\s+(-?\d+|—)\s*,/),
    con: realAtr ? realAtr[3] : grab(/\bcon\s+(-?\d+|—)\s*,/),
    int: realAtr ? realAtr[4] : grab(/\bint\s+(-?\d+|—)\s*,/),
    sab: realAtr ? realAtr[5] : grab(/\bsab\s+(-?\d+|—)\s*,/),
    car: realAtr ? realAtr[6] : grab(/\bcar\s+(-?\d+|—)/)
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
 * Gates D1–D5 — Qualidade v3 (ND fracionário, ataque NPC, chatFlavor,
 * biografia imersiva e integridade @UUID de diários)
 * ------------------------------------------------------------------ */

function checkV3FractionalNd(material, packName, actor) {
  if (!actor || !['npc', 'hazard'].includes(actor.type)) return;
  ok();
  const ndRaw = String(actor.system?.attributes?.nd ?? '').trim();
  if (/^0[.,]\d+$/.test(ndRaw)) {
    fail(material, `${packName} → ${actor.name}`, `Gate D1: ND decimal "${ndRaw}" — use fração canônica (ex.: "1/2", "1/4")`);
  }
}

function checkV3NpcSubdocsAndLore(material, packName, docs) {
  const actorsById = new Map();
  for (const { key, doc } of docs) {
    if (key.startsWith('!actors!') && doc && doc.type === 'npc') {
      actorsById.set(doc._id, doc);
      // Gate D4 — biografia narrativa imersiva (>= 180 chars fora das blockquotes e Fonte:)
      ok();
      const bio = String(doc.system?.detalhes?.biography?.value || '');
      const bodyOnly = bio
        .replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '')
        .replace(/<p[^>]*>\s*Fonte:[\s\S]*?<\/p>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (bodyOnly.length < 180) {
        fail(material, `${packName} → ${doc.name}`, `Gate D4: biografia descritiva curta demais (${bodyOnly.length} chars; mínimo 180 chars de história/background)`);
      }
    }
  }

  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors.items!') || !doc) continue;
    const parentId = key.slice('!actors.items!'.length).split('.')[0];
    const actor = actorsById.get(parentId);
    if (!actor) continue;

    // Gate D2 — arma de NPC exige perícia luta/pont marcada como treinada no ator
    if (doc.type === 'arma') {
      const atkRoll = (doc.system?.rolls || []).find((r) => r && r.type === 'ataque');
      const sk = atkRoll?.parts?.[1]?.[0];
      if (sk && ['luta', 'pont'].includes(sk)) {
        ok();
        if (!actor.system?.pericias?.[sk]?.treinado) {
          fail(material, `${packName} → ${actor.name} / ${doc.name}`, `Gate D2: perícia de ataque "${sk}" não marcada como treinada no ator`);
        }
      }
    }

    // Gate D3 — chatFlavor imersivo em armas, poderes e magias embutidos em NPC
    if (['arma', 'poder', 'magia'].includes(doc.type)) {
      ok();
      const cf = String(doc.system?.chatFlavor || '');
      const bq = cf.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
      const quoteText = bq ? bq[1].replace(/<[^>]+>/g, '').replace(/^[\s"\u201c\u201d]+|[\s"\u201c\u201d]+$/g, '').trim() : '';
      const normSimple = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u00c0-\u017f]+/g, ' ').trim();
      if (!quoteText) {
        fail(material, `${packName} → ${actor.name} / ${doc.name}`, 'Gate D3: chatFlavor sem fala ou onomatopeia em <blockquote>');
      } else if (normSimple(quoteText) === normSimple(doc.name)) {
        fail(material, `${packName} → ${actor.name} / ${doc.name}`, `Gate D3: chatFlavor repete apenas o nome do item ("${quoteText}")`);
      }
      if (/Habilidade especial ativada!/i.test(cf)) {
        fail(material, `${packName} → ${actor.name} / ${doc.name}`, 'Gate D3: chatFlavor contém texto genérico proibido ("Habilidade especial ativada!")');
      }
      if (/<\/p>\.\s/i.test(cf)) {
        fail(material, `${packName} → ${actor.name} / ${doc.name}`, 'Gate D3: chatFlavor contém pontuação duplicada "</p>. "');
      }
    }
  }
}

async function checkV3JournalUuidLinks(modJson, { wantedMaterial = null, rootDir = ROOT_DIR } = {}) {
  const startErrors = errors;
  const packs = modJson.packs || [];
  const byName = new Map(packs.map((p) => [p.name, p]));
  const docIdCache = new Map();
  const loadPackIds = async (packName) => {
    if (docIdCache.has(packName)) return docIdCache.get(packName);
    const meta = byName.get(packName);
    const ids = new Set();
    if (meta && meta.path) {
      const dir = path.join(rootDir, meta.path);
      if (fs.existsSync(path.join(dir, 'CURRENT'))) {
        const docs = await readPack(dir);
        for (const { key, doc } of docs) {
          if (!key.includes('.') && doc && doc._id) ids.add(doc._id);
        }
      }
    }
    docIdCache.set(packName, ids);
    return ids;
  };

  let journalPacks = 0;
  let checkedLinks = 0;
  for (const p of packs) {
    if (!p || p.type !== 'JournalEntry' || typeof p.path !== 'string') continue;
    if (p.path.startsWith('packs/legado/') || p.path === 'packs/Diarios_T20') continue;
    const matId = materialIdFromPackName(p.path) || p.name.toUpperCase();
    if (wantedMaterial && matId !== wantedMaterial) continue;
    const jDir = path.join(rootDir, p.path);
    if (!fs.existsSync(path.join(jDir, 'CURRENT'))) continue;
    journalPacks++;
    const docs = await readPack(jDir);
    for (const { key, doc } of docs) {
      if (!key.startsWith('!journal.pages!') || !doc?.text?.content) continue;
      for (const m of String(doc.text.content).matchAll(/@UUID\[Compendium\.compendios-para-t20\.([^.]+)\.(Actor|Item|RollTable|Macro|JournalEntry)\.([a-zA-Z0-9]{16})\]/g)) {
        const [, targetPack, targetType, targetId] = m;
        ok();
        checkedLinks++;
        const targetMeta = byName.get(targetPack);
        if (!targetMeta) {
          fail(matId, `${p.name} → ${doc.name}`, `Gate D5: pack inexistente em @UUID → ${targetPack}.${targetType}.${targetId}`);
          continue;
        }
        if (targetMeta.type !== targetType) {
          fail(matId, `${p.name} → ${doc.name}`, `Gate D5: tipo incompatível em @UUID (${targetType} ≠ ${targetMeta.type}) → ${targetPack}.${targetType}.${targetId}`);
          continue;
        }
        const ids = await loadPackIds(targetPack);
        if (!ids.has(targetId)) {
          fail(matId, `${p.name} → ${doc.name}`, `Gate D5: link @UUID quebrado → ${targetPack}.${targetType}.${targetId}`);
        }
      }
    }
  }
  return { journalPacks, checkedLinks, errors: errors - startErrors };
}

/* ------------------------------------------------------------------ *
 * Gates D6–D8 — Qualidade v3.2 (ActiveEffect.origin UUID, integridade
 * `onuse` de magias e taxonomia de poderes)
 * ------------------------------------------------------------------ */

function checkV3ActiveEffectOrigins(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.includes('.effects!') || !doc) continue;
    let expected = null;
    if (key.startsWith('!items.effects!')) {
      const itemId = key.slice('!items.effects!'.length).split('.')[0];
      expected = `Item.${itemId}`;
    } else if (key.startsWith('!actors.items.effects!')) {
      const parts = key.slice('!actors.items.effects!'.length).split('.');
      if (parts.length >= 2) expected = `Actor.${parts[0]}.Item.${parts[1]}`;
    }
    if (!expected) continue;
    ok();
    checked++;
    if (doc.origin !== expected) {
      bad++;
      fail(material, `${packName} → ${key}`, `Gate D6: ActiveEffect.origin inválido ("${doc.origin}" ≠ "${expected}")`);
    }
  }
  return { checked, bad };
}

function checkV3SpellOnUse(material, packName, docs) {
  const spells = [];
  const effectsByItem = new Map();
  for (const { key, doc } of docs) {
    if (!doc) continue;
    if (key.startsWith('!items!') && doc.type === 'magia') {
      spells.push(doc);
    } else if (key.startsWith('!items.effects!')) {
      const itemId = key.slice('!items.effects!'.length).split('.')[0];
      if (!effectsByItem.has(itemId)) effectsByItem.set(itemId, []);
      effectsByItem.get(itemId).push(doc);
    }
  }

  let checked = 0;
  let bad = 0;
  for (const sp of spells) {
    const effs = effectsByItem.get(sp._id) || [];
    const apr = Array.isArray(sp.system?.aprimoramentos) ? sp.system.aprimoramentos : [];
    const onUse = effs.filter((e) => e.flags?.tormenta20?.onuse === true);

    ok();
    checked++;
    if (onUse.length < apr.length) {
      bad++;
      fail(material, `${packName} → ${sp.name}`, `Gate D7: menos efeitos onuse (${onUse.length}) que aprimoramentos (${apr.length})`);
    }

    for (const ef of effs) {
      const fOn = ef.flags?.tormenta20?.onuse === true;
      const sOn = ef.system?.onuse === true;
      ok();
      checked++;
      if (fOn !== sOn) {
        bad++;
        fail(material, `${packName} → ${sp.name} / ${ef.name}`, `Gate D7: divergência system.onuse (${sOn}) ≠ flags.tormenta20.onuse (${fOn})`);
      }

      if (fOn) {
        const custo = ef.flags?.tormenta20?.custo;
        ok();
        checked++;
        if (custo === null || custo === undefined || String(custo).trim() === '') {
          bad++;
          fail(material, `${packName} → ${sp.name} / ${ef.name}`, 'Gate D7: efeito onuse sem flags.tormenta20.custo (use "0" para Truques/toggles)');
        }
      }

      for (const ch of ef.changes || []) {
        const ck = String(ch?.key || '');
        const cv = ch?.value;
        if (/^system\.attibutes\./i.test(ck) || ck === 'resistência') {
          ok();
          checked++;
          bad++;
          fail(material, `${packName} → ${sp.name} / ${ef.name}`, `Gate D7: chave com typo em changes: "${ck}"`);
        }
        if (ck === 'duracao' && String(cv).trim().toLowerCase() === 'in') {
          ok();
          checked++;
          bad++;
          fail(material, `${packName} → ${sp.name} / ${ef.name}`, 'Gate D7: duracao truncada "in" (esperado "instantânea")');
        }
        if (ck === 'execucao' && String(cv ?? '').trim() === '') {
          ok();
          checked++;
          bad++;
          fail(material, `${packName} → ${sp.name} / ${ef.name}`, 'Gate D7: execucao vazia em changes');
        }
        if (fOn && ck === 'system.attributes.defesa.bonus' && String(cv).trim() === '0') {
          ok();
          checked++;
          bad++;
          fail(material, `${packName} → ${sp.name} / ${ef.name}`, 'Gate D7: placeholder "0" em system.attributes.defesa.bonus de efeito onuse');
        }
      }
    }
  }
  return { checked, bad };
}

function checkV3PowerTaxonomy(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc || doc.type !== 'poder') continue;
    const tipo = String(doc.system?.tipo || '');
    const subtipo = String(doc.system?.subtipo || '');
    ok();
    checked++;
    if (!VALID_POWER_TYPES.has(tipo)) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D8: poder com system.tipo inválido ("${tipo}")`);
      continue;
    }
    if (tipo === 'geral') {
      ok();
      checked++;
      if (!VALID_GENERAL_POWER_SUBTYPES.has(subtipo)) {
        bad++;
        fail(material, `${packName} → ${doc.name}`, `Gate D8: poder geral com system.subtipo inválido ("${subtipo}")`);
      }
    }
  }
  return { checked, bad };
}

/* ------------------------------------------------------------------ *
 * Gates D9–D11 — Qualidade v3.2.1 (chaves oficiais T20 v1.5.015,
 * Item:race atributos+grants e qualidade de diários sem dump bruto)
 * ------------------------------------------------------------------ */

const OBSOLETE_EFFECT_KEY_RE = /^(system\.modificadores\.pericias\.atr\.|system\.modificadores\.atributos\.(mentais|fisicos)$)/i;
const RAW_ATTR_VALUE_KEY_RE = /^system\.atributos\.(for|des|con|int|sab|car)\.value$/i;
const BARE_POOL_BONUS_KEY_RE = /^system\.attributes\.(pv|pm)\.bonus$/i;
const RACE_GRANT_UUID_RE = /^Compendium\.[^.]+\.[^.]+\.Item\.[a-zA-Z0-9]{16}$/;
const JOURNAL_RAW_DUMP_RE = /<h3[^>]*>\s*Refer[eê]ncia\s*[—–-]\s*p\.\s*\d+\s*<\/h3>/i;
const PDF_WATERMARK_RE = /Felipe Sim[oõ]es de Almeida/i;

function checkV3EffectKeys(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.includes('.effects!') || !doc) continue;
    for (const ch of doc.changes || []) {
      const ck = String(ch?.key || '').trim();
      if (!ck) continue;
      ok();
      checked++;
      if (OBSOLETE_EFFECT_KEY_RE.test(ck)) {
        bad++;
        fail(material, `${packName} → ${key}`, `Gate D9: chave obsoleta no tormenta20 1.5.015 ("${ck}") — use system.pericias.<skill>.condi/.outros`);
      } else if (RAW_ATTR_VALUE_KEY_RE.test(ck)) {
        bad++;
        fail(material, `${packName} → ${key}`, `Gate D9: chave "${ck}" modifica o atributo base — use system.atributos.<atr>.bonus no tormenta20 1.5.015`);
      } else if (BARE_POOL_BONUS_KEY_RE.test(ck)) {
        bad++;
        fail(material, `${packName} → ${key}`, `Gate D9: chave "${ck}" corrompe o objeto bonus no tormenta20 1.5.015 — use ${ck}.total`);
      }
    }
  }
  return { checked, bad };
}

function checkV3RaceGrants(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc || doc.type !== 'race') continue;
    const atr = doc.system?.atributos;
    ok();
    checked++;
    if (!atr || !['for', 'des', 'con', 'int', 'sab', 'car'].every((k) => Number.isFinite(atr[k]))) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, 'Gate D10: raça sem system.atributos numéricos completos (for/des/con/int/sab/car)');
    }
    const dyn = doc.system?.atributosDinamicos;
    ok();
    checked++;
    if (!dyn || typeof dyn !== 'object' || typeof dyn.description !== 'string') {
      bad++;
      fail(material, `${packName} → ${doc.name}`, 'Gate D10: raça sem system.atributosDinamicos válido');
    }
    for (const g of doc.system?.grants || []) {
      for (const ch of g?.choices || []) {
        const u = String(ch?.uuid || '');
        ok();
        checked++;
        if (!RACE_GRANT_UUID_RE.test(u)) {
          bad++;
          fail(material, `${packName} → ${doc.name}`, `Gate D10: grants[].choices[].uuid inválido ("${u}")`);
        }
      }
    }
  }
  return { checked, bad };
}

function checkV3JournalQuality(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.startsWith('!journal.pages!') || !doc) continue;
    const html = String(doc.text?.content || '');
    ok();
    checked++;
    if (JOURNAL_RAW_DUMP_RE.test(html)) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, 'Gate D11: página contém dump bruto do PDF ("Referência — p. N")');
    }
    ok();
    checked++;
    if (PDF_WATERMARK_RE.test(html)) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, 'Gate D11: página contém marca d\'água residual do PDF');
    }
  }
  return { checked, bad };
}

/* ------------------------------------------------------------------ *
 * Gates D12–D14 — Qualidade v3.3.0 (sincronismo de prefixos PUB-*,
 * integridade de Item:comodo/mobilia e integridade de faixas em RollTables)
 * ------------------------------------------------------------------ */

function checkV3PackPrefixSync(modJson, { wantedMaterial = null } = {}) {
  let checked = 0;
  let bad = 0;
  const packs = (modJson?.packs || []).filter(
    (p) => p && typeof p.path === 'string' && p.path.startsWith('packs/publicacoes/') && typeof p.name === 'string'
  );
  const seenDirs = new Map();
  const seenPrefixes = new Map();
  for (const p of packs) {
    const dirSlug = path.basename(path.dirname(p.path));
    const matId = materialIdFromPackName(p.name);
    const prefix = p.name.replace(/-(ameacas|itens|poderes|magias|diarios|tabelas|macros|classes|racas|consumiveis|tesouros|bases|armas|equipamentos)$/i, '').toLowerCase();
    if (wantedMaterial && matId !== wantedMaterial) continue;
    ok();
    checked++;
    if (!matId || /^PUB-[A-Z0-9-]+$/.test(matId) === false) {
      bad++;
      fail(matId || 'GLOBAL', p.name, `Gate D12: materialIdFromPackName("${p.name}") não resolveu para PUB-* válido`);
      continue;
    }
    if (seenDirs.has(dirSlug) && seenDirs.get(dirSlug) !== matId) {
      bad++;
      fail(matId, p.name, `Gate D12: diretório "${dirSlug}" mistura IDs (${seenDirs.get(dirSlug)} × ${matId})`);
    } else if (seenPrefixes.has(dirSlug) && seenPrefixes.get(dirSlug) !== prefix) {
      bad++;
      fail(matId, p.name, `Gate D12: diretório "${dirSlug}" mistura prefixos (${seenPrefixes.get(dirSlug)} × ${prefix})`);
    } else {
      seenDirs.set(dirSlug, matId);
      seenPrefixes.set(dirSlug, prefix);
    }
  }
  return { checked, bad };
}

function checkV3BaseItems(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const baseIds = new Set();
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc || !['comodo', 'mobilia'].includes(doc.type)) continue;
    baseIds.add(doc._id);
    ok();
    checked++;
    if (!Number.isFinite(Number(doc.system?.preco)) || Number(doc.system.preco) < 0) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D13: ${doc.type}.system.preco inválido (${doc.system?.preco})`);
    }
    ok();
    checked++;
    if (typeof doc.system?.residentes !== 'boolean') {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D13: ${doc.type}.system.residentes deve ser booleano`);
    }
  }
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items.effects!') || !doc) continue;
    const itemId = key.split('!')[2]?.split('.')[0];
    if (!baseIds.has(itemId)) continue;
    ok();
    checked++;
    if (doc.transfer === true) {
      bad++;
      fail(material, `${packName} → ${key}`, 'Gate D13: ActiveEffect em comodo/mobilia não deve usar transfer=true');
    }
  }
  return { checked, bad };
}

/* ------------------------------------------------------------------ *
 * Gates D15–D17 — Qualidade v3.3.1 (separação Distinção×Marca,
 * cobertura de efeitos em Bases/Domínios, Idades Variadas & ícones v3)
 * ------------------------------------------------------------------ */

function checkV3DistinctionSeparation(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const effCountByItem = new Map();
  for (const { key } of docs) {
    if (!key.startsWith('!items.effects!')) continue;
    const iid = key.split('!')[2]?.split('.')[0];
    if (iid) effCountByItem.set(iid, (effCountByItem.get(iid) || 0) + 1);
  }
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc || doc.type !== 'poder') continue;
    const name = String(doc.name || '');
    if (name.startsWith('Distinção: ')) {
      ok();
      checked++;
      const desc = String(doc.system?.description?.value || '');
      if ((effCountByItem.get(doc._id) || 0) > 0) {
        bad++;
        fail(material, `${packName} → ${name}`, 'Gate D15: resumo de Distinção não pode conter ActiveEffects (mova para Marca da Distinção)');
      }
      if (/<h[23][^>]*>\s*Marca da Distin/i.test(desc)) {
        bad++;
        fail(material, `${packName} → ${name}`, 'Gate D15: Marca da Distinção ainda embutida no resumo da Distinção');
      }
      if (!desc.includes('data-linked-marca')) {
        bad++;
        fail(material, `${packName} → ${name}`, 'Gate D15: resumo de Distinção sem link @UUID (data-linked-marca)');
      }
    } else if (name.startsWith('Marca da Distinção: ')) {
      ok();
      checked++;
      if (doc.system?.tipo !== 'geral' || doc.system?.subtipo !== 'distincao') {
        bad++;
        fail(material, `${packName} → ${name}`, `Gate D15: Marca da Distinção deve ter tipo=geral e subtipo=distincao (recebido ${doc.system?.tipo}/${doc.system?.subtipo})`);
      }
    }
  }
  return { checked, bad };
}

function checkV3BaseAndDomainCoverage(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const effCountByItem = new Map();
  for (const { key } of docs) {
    if (!key.startsWith('!items.effects!')) continue;
    const iid = key.split('!')[2]?.split('.')[0];
    if (iid) effCountByItem.set(iid, (effCountByItem.get(iid) || 0) + 1);
  }
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc || !['comodo', 'mobilia'].includes(doc.type)) continue;
    ok();
    checked++;
    if ((effCountByItem.get(doc._id) || 0) === 0) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D16: ${doc.type} sem ActiveEffect associado`);
    }
    const tags = Array.isArray(doc.system?.tags) ? doc.system.tags : [];
    if (tags.includes('Tipo de Base')) {
      ok();
      checked++;
      if (Number(doc.system?.preco) !== 0 || !tags.includes('Não Ocupa Limite')) {
        bad++;
        fail(material, `${packName} → ${doc.name}`, 'Gate D16: Tipo de Base deve ter preco=0 e tag "Não Ocupa Limite"');
      }
    }
  }
  return { checked, bad };
}

function checkV3AgesAndIcons(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc) continue;
    const name = String(doc.name || '');
    ok();
    checked++;
    if (String(doc.img || '').includes('icons/svg/')) {
      bad++;
      fail(material, `${packName} → ${name}`, `Gate D17: ícone genérico SVG não permitido em item v3 ("${doc.img}")`);
    }
    if (/^(Faixa Etária|Idade|Complicação de Idade): /.test(name)) {
      ok();
      checked++;
      if (doc.type !== 'poder' || doc.system?.tipo !== 'geral' || doc.system?.subtipo !== 'geral') {
        bad++;
        fail(material, `${packName} → ${name}`, `Gate D17: item de Idades Variadas deve ser poder geral/geral (recebido ${doc.type} ${doc.system?.tipo}/${doc.system?.subtipo})`);
      }
    }
  }
  return { checked, bad };
}

function checkV3RollTableIntegrity(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const resultsByTable = new Map();
  for (const { key, doc } of docs) {
    if (!key.startsWith('!tables.results!') || !doc) continue;
    const tId = key.split('!')[2]?.split('.')[0];
    if (!tId) continue;
    if (!resultsByTable.has(tId)) resultsByTable.set(tId, []);
    resultsByTable.get(tId).push(doc);
  }
  for (const { key, doc } of docs) {
    if (!key.startsWith('!tables!') || !doc) continue;
    const formula = String(doc.formula || '').trim();
    const m = formula.match(/^(\d+)d(\d+)$/i);
    if (!m) continue;
    const minExp = Number(m[1]);
    const maxExp = Number(m[1]) * Number(m[2]);
    const rows = resultsByTable.get(doc._id) || [];
    if (rows.length === 0) continue;
    const covered = new Set();
    let overlap = false;
    for (const r of rows) {
      const [lo, hi] = Array.isArray(r.range) ? [Number(r.range[0]), Number(r.range[1])] : [NaN, NaN];
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi) {
        overlap = true;
        break;
      }
      for (let v = lo; v <= hi; v++) {
        if (covered.has(v)) overlap = true;
        covered.add(v);
      }
    }
    ok();
    checked++;
    if (overlap) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D14: faixas inválidas ou sobrepostas na tabela (${formula})`);
      continue;
    }
    let gap = null;
    for (let v = minExp; v <= maxExp; v++) {
      if (!covered.has(v)) { gap = v; break; }
    }
    if (gap !== null) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D14: lacuna no valor ${gap} para fórmula ${formula}`);
    }
  }
  return { checked, bad };
}

function checkV3NpcSpellResistencia(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors.items!') || !doc || doc.type !== 'magia') continue;
    const res = doc.system?.resistencia || {};
    ok();
    checked++;
    if (String(res.pericia ?? '') !== '') {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D18: magia embutida com resistencia.pericia não vazio ("${res.pericia}")`);
    }
    ok();
    checked++;
    if (!VALID_CASTER_ATTRS.has(String(res.atributo ?? ''))) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D18: magia embutida com resistencia.atributo inválido ("${res.atributo}") — use int|sab|car`);
    }
  }
  return { checked, bad };
}

function checkV3ActorAttrAndCdIntegrity(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const spellActors = new Set();
  for (const { key, doc } of docs) {
    if (key.startsWith('!actors.items!') && doc?.type === 'magia') {
      spellActors.add(key.slice('!actors.items!'.length).split('.')[0]);
    }
  }
  const seenQuotes = new Map();
  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors!') || !doc || doc.type !== 'npc') continue;
    for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
      const ao = doc.system?.atributos?.[ak];
      if (!ao || ao.base === undefined || ao.value === undefined) continue;
      ok();
      checked++;
      if (Number(ao.base) !== Number(ao.value)) {
        bad++;
        fail(material, `${packName} → ${doc.name}`, `Gate D19: atributo "${ak}" dessincronizado (base=${ao.base} ≠ value=${ao.value})`);
      }
    }
    if (spellActors.has(doc._id)) {
      ok();
      checked++;
      if (!(Number(doc.system?.attributes?.cd || 0) > 0)) {
        bad++;
        fail(material, `${packName} → ${doc.name}`, 'Gate D19: NPC com magias embutidas possui attributes.cd <= 0');
      }
    }
    const bio = String(doc.system?.detalhes?.biography?.value || '');
    const bq = bio.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
    if (bq) {
      const qNorm = bq[1].split(/<br\s*\/?>/i)[0].replace(/<[^>]+>/g, '').replace(/^[\s"\u201c\u201d]+|[\s"\u201c\u201d]+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (qNorm.length > 0) {
        ok();
        checked++;
        const prev = seenQuotes.get(qNorm);
        if (prev && prev !== doc.name) {
          bad++;
          fail(material, `${packName} → ${doc.name}`, `Gate D19: citação da biografia duplicada com "${prev}"`);
        } else {
          seenQuotes.set(qNorm, doc.name);
        }
      }
    }
  }
  return { checked, bad };
}

function checkV3PartnerBidirectionalParity(material, packLabel, actorDocs, powerDocs) {
  let checked = 0;
  let bad = 0;
  const standaloneEntries = [];
  for (const { key, doc } of powerDocs) {
    if (!key.startsWith('!items!') || doc?.type !== 'poder') continue;
    const nm = String(doc.name || '');
    const m = nm.match(/^(Parceiro|Montaria|Familiar):\s*(.+)$/i);
    if (!m) continue;
    ok();
    checked++;
    const core = norm(m[2]);
    standaloneEntries.push({ name: nm, core, kind: norm(m[1]), tipo: doc.system?.tipo, subtipo: doc.system?.subtipo });
    if (doc.system?.tipo !== 'geral' || doc.system?.subtipo !== 'geral') {
      bad++;
      fail(material, `${packLabel} → ${nm}`, `Gate D20: poder standalone de parceiro/montaria/familiar deve usar tipo="geral" e subtipo="geral" (recebido ${doc.system?.tipo}/${doc.system?.subtipo})`);
    }
  }

  const actors = new Map();
  const actorTraits = new Map();
  for (const { key, doc } of actorDocs) {
    if (key.startsWith('!actors!') && doc?.type === 'npc') {
      actors.set(doc._id, doc);
    } else if (key.startsWith('!actors.items!') && doc?.type === 'poder') {
      const aid = key.slice('!actors.items!'.length).split('.')[0];
      const nm = String(doc.name || '');
      if (/^(Parceiro|Montaria|Familiar)\b/i.test(nm)) {
        if (!actorTraits.has(aid)) actorTraits.set(aid, []);
        actorTraits.get(aid).push(nm);
      }
    }
  }

  for (const [aid, traits] of actorTraits) {
    const actor = actors.get(aid);
    if (!actor) continue;
    ok();
    checked++;
    const candidates = [norm(actor.name)];
    for (const tr of traits) {
      const pm = tr.match(/\(([^)]+)\)/);
      if (pm && norm(pm[1]).length >= 3) candidates.push(norm(pm[1]));
      const cm = tr.match(/:\s*(.+)$/);
      if (cm && norm(cm[1]).length >= 3) candidates.push(norm(cm[1]));
    }
    const matched = standaloneEntries.some((st) =>
      candidates.some((c) => c.length >= 3 && (st.core === c || st.core.includes(c) || c.includes(st.core)))
    );
    if (!matched) {
      bad++;
      fail(material, `${packLabel} → ${actor.name}`, `Gate D20: ator possui traço [${traits.join(', ')}] sem poder standalone correspondente (Parceiro:/Montaria:/Familiar:) em *-poderes`);
    }
  }

  return { checked, bad };
}

function checkV3FolderMaxDepthAndAttackRolls(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const folders = new Map();
  for (const { key, doc } of docs) {
    if (key.startsWith('!folders!') && doc?._id) folders.set(doc._id, doc);
  }
  for (const [fid, f] of folders) {
    ok();
    checked++;
    let depth = 0;
    let cur = f;
    const seen = new Set();
    while (cur && !seen.has(cur._id) && depth < 12) {
      seen.add(cur._id);
      depth++;
      cur = cur.folder ? folders.get(cur.folder) : null;
    }
    if (depth > 3) {
      bad++;
      fail(material, `${packName} → pasta "${f.name}"`, `Gate D21: profundidade ${depth} excede CONST.FOLDER_MAX_DEPTH=3 do Foundry VTT (itens ficam ocultos na árvore do compêndio)`);
    }
  }
  for (const { key, doc } of docs) {
    if (key.startsWith('!actors!') && doc?.type === 'npc') {
      for (const [sk, sv] of Object.entries(doc.system?.pericias || {})) {
        if (!sv?.treinado) continue;
        ok();
        checked++;
        if (Number(sv.outros ?? 0) <= -10) {
          bad++;
          fail(material, `${packName} → ${doc.name}`, `Gate D21: perícia treinada "${sk}" possui outros=${sv.outros} (value=${sv.value}) — provável valor legado sem base/atributos/treino`);
        }
      }
      continue;
    }
    if (!key.startsWith('!actors.items!') || !['arma', 'poder'].includes(doc?.type)) continue;
    for (const r of doc.system?.rolls || []) {
      if (r?.type !== 'ataque') continue;
      ok();
      checked++;
      const sk = String(r.parts?.[1]?.[0] || '').trim();
      const bVal = Number(r.parts?.[2]?.[0] || 0);
      if (!sk && Number.isFinite(bVal) && bVal !== 0) {
        bad++;
        fail(material, `${packName} → ${doc.name}`, `Gate D21: roll "${r.name || 'ataque'}" com type="ataque", parts[1] vazio e bônus ${bVal} causa soma dupla com @luta no tormenta20 1.5.015`);
      }
    }
  }
  return { checked, bad };
}

/**
 * Gate D22 — Blindagem pós-Ameaças de Arton (Regra 36):
 *  - Nenhum NPC não-legado com ND >= 4 pode ter Fort/Ref/Von simultaneamente sem `outros` e sem `treinado`.
 *  - Nenhum NPC não-legado com ND >= 2 e PV > 1 pode ter >= 2 de Fort/Ref/Von simultaneamente sem `outros` e sem `treinado` (saves parcialmente zerados do legado como Aquin'ne, Mercenário de Aslothia, Chacal-Zumbi).
 */
function checkV3NpcSaveSanity(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors!') || !doc || doc.type !== 'npc') continue;
    const ndRaw = String(doc.system?.attributes?.nd || '').trim();
    const ndNum = /^S\+?$/i.test(ndRaw) ? 20 : (Number(ndRaw) || 0);
    if (ndNum < 2) continue;
    const pvMax = Number(doc.system?.attributes?.pv?.max ?? 0);
    const p = doc.system?.pericias || {};
    ok();
    checked++;
    const wipedSaves = ['fort', 'refl', 'vont'].filter(
      (sk) => !p[sk]?.treinado && Number(p[sk]?.outros || 0) === 0
    );
    if (ndNum >= 4 && wipedSaves.length === 3) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D22: NPC ND ${ndRaw} com Fort/Ref/Von zerados (outros=0 e treinado=false) — conferir statblock no PDF`);
    } else if (ndNum >= 2 && pvMax > 1 && wipedSaves.length >= 2) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D22: NPC ND ${ndRaw} (PV ${pvMax}) com ${wipedSaves.length} saves zerados [${wipedSaves.join(', ')}] (outros=0 e treinado=false) — conferir statblock no PDF`);
    }
  }
  return { checked, bad };
}

/**
 * Gate D23 — Deduplicação Semântica de Atores (Regra 37):
 *  - Bloqueia nomes normalizados duplicados no mesmo pack.
 *  - Bloqueia duplicatas de grafia/preposição/plural (ex.: "Enxame Estirge" × "Enxame de Estirges")
 *    quando ambos compartilham mesmo tipo, ND, PV e Defesa.
 */
function actorDupStem(name) {
  return norm(name)
    .split(/\s+/)
    .filter((w) => w && !['de', 'da', 'do', 'dos', 'das', 'e', 'o', 'a'].includes(w))
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w))
    .join(' ');
}

function checkV3NoDuplicateActors(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const seenExact = new Map();
  const seenStemSig = new Map();
  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors!') || !doc?.name) continue;
    ok();
    checked++;
    const nk = `${doc.type}:${norm(doc.name)}`;
    if (seenExact.has(nk)) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, `Gate D23: ator duplicado por nome normalizado com "${seenExact.get(nk)}"`);
    } else {
      seenExact.set(nk, doc.name);
    }
    const ndRaw = String(doc.system?.attributes?.nd || '').trim().toUpperCase();
    const pv = Number(doc.system?.attributes?.pv?.max ?? -1);
    const def = Number(doc.system?.attributes?.defesa?.value ?? -1);
    const stem = actorDupStem(doc.name);
    if (stem && doc.type === 'npc' && pv > 0 && def > 0) {
      const sig = `${stem}|${ndRaw}|${pv}|${def}`;
      if (seenStemSig.has(sig) && seenStemSig.get(sig) !== doc.name) {
        bad++;
        fail(material, `${packName} → ${doc.name}`, `Gate D23: provável duplicata semântica (mesmo radical/ND/PV/Def) de "${seenStemSig.get(sig)}"`);
      } else {
        seenStemSig.set(sig, doc.name);
      }
    }
  }
  return { checked, bad };
}

/**
 * Gate D24 — Higiene & Semântica de Tokens 2MTT e Pastas Categoria → ND (Regra 38):
 *  - Em `PUB-AMEACAS-DE-ARTON` e `PUB-LIVRO-BASICO`, todos os atores/perigos devem usar PNGs quadrados
 *    exclusivamente em `assets/tokens/2mtt/` (sem tokens da raiz, sem PNGs distorcidos e sem
 *    incompatibilidades grosseiras de arquétipo nome × token).
 *  - Nenhum NPC pode residir na pasta genérica "Atores" (exige `<Categoria> → ND X`, profundidade 2 <= 3).
 */
const {
  D24_BAD_ASPECT_TOKENS,
  D24_MISMATCH_RULES,
  D24_STRICT_MATERIALS,
  checkActorTokenRules
} = require('./lib/d24-token-rules');

function checkV3ActorTokenHygiene(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const strict = D24_STRICT_MATERIALS.has(material);
  const folders = new Map();
  for (const { key, doc } of docs) {
    if (key.startsWith('!folders!') && doc?._id) folders.set(doc._id, doc);
  }
  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors!') || !doc?.name) continue;
    if (doc.type !== 'npc' && doc.type !== 'hazard') continue;
    ok();
    checked++;
    const tokSrc = String(doc.prototypeToken?.texture?.src || '');
    for (const msg of checkActorTokenRules(doc.name, tokSrc, { strict })) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, msg);
    }
    if (strict && doc.type === 'npc' && doc.folder) {
      let cur = folders.get(doc.folder);
      const seen = new Set();
      while (cur && cur.folder && !seen.has(cur._id)) {
        seen.add(cur._id);
        cur = folders.get(cur.folder);
      }
      if (cur && norm(cur.name) === 'atores') {
        bad++;
        fail(material, `${packName} → ${doc.name}`, 'Gate D24: NPC ainda está na pasta genérica "Atores" — exige categoria temática do livro → ND X');
      }
    }
  }
  return { checked, bad };
}

/* ------------------------------------------------------------------ *
 * Gate D25: Integridade de ActiveEffects em Origens e Itens (Regra 41)
 * ------------------------------------------------------------------ */

const {
  D25_STRICT_MATERIALS,
  checkValidResistKeys,
  checkOriginAndResistanceEffects
} = require('./lib/d25-origin-rules');

function checkV3OriginEffects(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const strictCoverage = D25_STRICT_MATERIALS.has(material);
  const fxByParent = new Map();
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items.effects!') || !doc) continue;
    const parentId = key.slice('!items.effects!'.length).split('.')[0];
    if (!fxByParent.has(parentId)) fxByParent.set(parentId, []);
    fxByParent.get(parentId).push(doc);
  }
  for (const { key, doc } of docs) {
    if (!key.startsWith('!items!') || !doc?.name) continue;
    if (!['poder', 'equipamento', 'arma', 'consumivel', 'tesouro', 'magia'].includes(doc.type)) continue;
    ok();
    checked++;
    const effs = fxByParent.get(doc._id) || [];
    for (const msg of checkOriginAndResistanceEffects(doc, effs, { strictCoverage })) {
      bad++;
      fail(material, `${packName} → ${doc.name}`, msg);
    }
  }
  // Trava global anti-crash também em !actors.items.effects! (evita res.bonus is not iterable em atores)
  for (const { key, doc } of docs) {
    if (!key.startsWith('!actors.items.effects!') || !doc) continue;
    ok();
    checked++;
    for (const msg of checkValidResistKeys(doc.name || key, [doc])) {
      bad++;
      fail(material, `${packName} → ${key}`, msg);
    }
  }
  return { checked, bad };
}

/* ------------------------------------------------------------------ *
 * Gate D26: Higiene de Armas, Duplicação Léxica, Ícones & Multiforma (Regra 43)
 * ------------------------------------------------------------------ */

const {
  D26_STRICT_MATERIALS,
  checkPackD26Hygiene
} = require('./lib/d26-hygiene-rules');

function checkV3D26Hygiene(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const strict = D26_STRICT_MATERIALS.has(material);
  ok();
  checked++;
  for (const err of checkPackD26Hygiene(docs, { strict })) {
    bad++;
    fail(material, `${packName} → ${err.where}`, err.message);
  }
  return { checked, bad };
}

/* ------------------------------------------------------------------ *
 * Gate D27: Fidelidade de Atores, Poderes Atômicos, Vozes & Itens (Regra 44)
 * ------------------------------------------------------------------ */

const {
  D27_STRICT_MATERIALS,
  checkPackD27Fidelity
} = require('./lib/d27-actor-fidelity-rules');
const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');

function checkV3UniversalSchema(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  ok();
  checked++;
  for (const iss of checkUniversalPackRules(docs, { strict: true })) {
    bad++;
    fail(material, `${packName} → ${iss.where}`, iss.message);
  }
  return { checked, bad, warns: 0 };
}

function checkV3D27Fidelity(material, packName, docs) {
  let checked = 0;
  let bad = 0;
  const strict = D27_STRICT_MATERIALS.has(material);
  ok();
  checked++;
  for (const err of checkPackD27Fidelity(docs, { strict })) {
    bad++;
    fail(material, `${packName} → ${err.where}`, err.message);
  }
  return { checked, bad };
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
  const actorPackDocs = [];
  const powerPackDocs = [];
  const racePackDocs = [];
  const validItemIdsByPack = new Map();

  for (const packName of packs) {
    const docs = await readPack(path.join(pubDir, packName));
    if (packName.endsWith('-ameacas')) actorPackDocs.push(...docs);
    if (packName.endsWith('-poderes')) powerPackDocs.push(...docs);
    if (packName.endsWith('-racas')) racePackDocs.push({ packName, docs });
    const ids = new Set();
    for (const { key, doc } of docs) if (key.startsWith('!items!') && doc?._id) ids.add(doc._id);
    if (ids.size > 0) validItemIdsByPack.set(packName, ids);
    checkV3NpcSubdocsAndLore(materialId, packName, docs);
    checkV3ActiveEffectOrigins(materialId, packName, docs);
    checkV3SpellOnUse(materialId, packName, docs);
    checkV3PowerTaxonomy(materialId, packName, docs);
    checkV3EffectKeys(materialId, packName, docs);
    checkV3JournalQuality(materialId, packName, docs);
    checkV3BaseItems(materialId, packName, docs);
    checkV3DistinctionSeparation(materialId, packName, docs);
    checkV3BaseAndDomainCoverage(materialId, packName, docs);
    checkV3AgesAndIcons(materialId, packName, docs);
    checkV3RollTableIntegrity(materialId, packName, docs);
    checkV3NpcSpellResistencia(materialId, packName, docs);
    checkV3ActorAttrAndCdIntegrity(materialId, packName, docs);
    checkV3FolderMaxDepthAndAttackRolls(materialId, packName, docs);
    checkV3NpcSaveSanity(materialId, packName, docs);
    checkV3NoDuplicateActors(materialId, packName, docs);
    checkV3ActorTokenHygiene(materialId, packName, docs);
    checkV3OriginEffects(materialId, packName, docs);
    checkV3D26Hygiene(materialId, packName, docs);
    checkV3D27Fidelity(materialId, packName, docs);
    checkV3UniversalSchema(materialId, packName, docs);
    for (const { doc } of docs) {
      if (doc.type === 'npc' || doc.type === 'hazard') {
        actors++;
        checkV3FractionalNd(materialId, packName, doc);
      }
      if (doc.type && ['poder', 'magia', 'arma', 'equipamento', 'consumivel', 'tesouro'].includes(doc.type)) items++;
      checkItemClassification(materialId, packName, doc);
      if (doc.type === 'npc') {
        checkBiography(materialId, doc, extraction, { packDir: path.join(pubDir, packName) });
        checkActorToken(materialId, packName, doc, { allowMystery: false });
        if (extraction) {
          checkStatblockFidelity(materialId, doc, extraction);
          checkCastingDc(materialId, doc);
        }
      }
    }
  }

  for (const { packName, docs } of racePackDocs) {
    checkV3RaceGrants(materialId, packName, docs, validItemIdsByPack);
  }

  if (actorPackDocs.length && powerPackDocs.length) {
    checkV3PartnerBidirectionalParity(materialId, `${slug} (ameacas↔poderes)`, actorPackDocs, powerPackDocs);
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

  if (!selected.length && !wantedMaterial) {
    console.error('❌ Nenhuma publicação encontrada em packs/publicacoes.');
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

  // Gate B1/B2 sobre TODOS os packs `Actor` fora de `packs/publicacoes` (revistas + acervo legado).
  const actorPacks = await listActorPacksOutsidePublications();
  const packsSelecionados = wantedMaterial
    ? actorPacks.filter((p) => p.materialId === wantedMaterial)
    : actorPacks;

  if (packsSelecionados.length) {
    console.log('-'.repeat(80));
    console.log('📚 GATE DE BIOGRAFIA EM TODOS OS PACKS DE ATOR (revistas + acervo legado)');
    const extracoesDisponiveis = new Map();
    let packsVarridos = 0;
    let atoresVarridos = 0;
    const semExtracao = new Set();

    for (const pack of packsSelecionados) {
      if (!extracoesDisponiveis.has(pack.materialId)) {
        extracoesDisponiveis.set(pack.materialId, loadExtraction(pack.materialId));
      }
      const extraction = extracoesDisponiveis.get(pack.materialId);
      if (!extraction) semExtracao.add(pack.materialId);

      const before = { checks, errors, debtCount };
      const resultado = await validateActorPack(pack, extraction);
      packsVarridos++;
      atoresVarridos += resultado.atores;
      const deltaChecks = checks - before.checks;
      const deltaErrors = errors - before.errors;
      const deltaDebt = debtCount - before.debtCount;
      const flag = resultado.sinal === 'divida' ? '⚠' : (deltaErrors === 0 ? '✓' : '❌');
      const marca = extraction ? '' : ' [sem extração: verbatim não verificado]';
      const divida = deltaDebt ? ` · dívida registrada: ${deltaDebt}` : '';
      console.log(`${flag} ${pack.materialId} (${path.basename(pack.relPath)}): ${resultado.atores} atores — ${deltaChecks} checagens, ${deltaErrors} erros${divida}${marca}`);
    }

    console.log(
      `   Escopo varrido: ${packsVarridos} pack(s) de Ator fora de packs/publicacoes, ${atoresVarridos} ator(es).`
    );
    if (semExtracao.size) {
      console.log(
        `   Sem extração (verbatim não verificado, contabilizado como pendência): ${[...semExtracao].sort().join(', ')}`
      );
    }
  }

  // Gate A sobre packs `Item` não-legado fora de `packs/publicacoes/` (revistas + livros).
  const modFile = path.join(ROOT_DIR, 'module.json');
  const modJson = fs.existsSync(modFile) ? JSON.parse(fs.readFileSync(modFile, 'utf8')) : { packs: [] };
  const extraItemPacks = (modJson.packs || []).filter(
    (p) => p && p.type === 'Item' && typeof p.path === 'string' &&
      !p.path.startsWith('packs/publicacoes/') && !p.path.startsWith('packs/legado/') && p.path !== 'packs/Itens_T20'
  );
  if (extraItemPacks.length && !wantedMaterial) {
    let extraItems = 0;
    const beforeGateA = { checks, errors };
    for (const ip of extraItemPacks) {
      const ipDir = path.join(ROOT_DIR, ip.path);
      if (!fs.existsSync(path.join(ipDir, 'CURRENT'))) continue;
      const matId = materialIdFromPackName(ip.path) || path.basename(ip.path).toUpperCase();
      const docs = await readPack(ipDir);
      checkV3ActiveEffectOrigins(matId, path.basename(ip.path), docs);
      checkV3SpellOnUse(matId, path.basename(ip.path), docs);
      checkV3PowerTaxonomy(matId, path.basename(ip.path), docs);
      checkV3EffectKeys(matId, path.basename(ip.path), docs);
      checkV3RaceGrants(matId, path.basename(ip.path), docs);
      for (const { doc } of docs) {
        if (doc && doc.type) {
          checkItemClassification(matId, path.basename(ip.path), doc);
          extraItems++;
        }
      }
    }
    console.log(`   Gate A/D6–D8 (Itens fora de packs/publicacoes): ${extraItemPacks.length} packs, ${extraItems} itens — ${checks - beforeGateA.checks} checagens, ${errors - beforeGateA.errors} erros`);
  }

  {
    const beforeD5 = { checks, errors };
    const d5 = await checkV3JournalUuidLinks(modJson, { wantedMaterial });
    if (d5.journalPacks > 0 || !wantedMaterial) {
      console.log(`   Gate D5 (Links @UUID em diários não-legado): ${d5.journalPacks} packs, ${d5.checkedLinks} links — ${checks - beforeD5.checks} checagens, ${errors - beforeD5.errors} erros`);
    }
  }
  {
    const beforeD12 = { checks, errors };
    const d12 = checkV3PackPrefixSync(modJson, { wantedMaterial });
    console.log(`   Gate D12 (Sincronismo de prefixo PUB-*): ${d12.checked} packs — ${checks - beforeD12.checks} checagens, ${errors - beforeD12.errors} erros`);
  }

  const argJson = process.argv.indexOf('--json');
  if (argJson > -1 && process.argv[argJson + 1]) {
    fs.writeFileSync(
      path.resolve(process.argv[argJson + 1]),
      JSON.stringify({ gerado_em: new Date().toISOString(), checks, errors, debtCount, failures }, null, 2) + '\n',
      'utf8'
    );
    console.log(`relatório JSON: ${process.argv[argJson + 1]}`);
  }

  console.log('-'.repeat(80));
  console.log(`Total de checagens: ${checks} | Erros: ${errors}`);
  if (debtCount > 0) {
    console.log(
      `Dívida registrada (acervo legado sem PDF de origem, não contabilizada como erro): ${debtCount}`
    );
  }
  if (errors > 0) {    console.log('\nFalhas:');
    for (const f of failures.slice(0, 400)) {
      console.log(`  ❌ [${f.material}] ${f.where}: ${f.message}`);
    }
    if (failures.length > 400) console.log(`  … e mais ${failures.length - 400} falhas.`);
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

module.exports = {
  validateMaterial,
  parseStatblock,
  findStatblock,
  blocosDeBiografia,
  errosDeVozes,
  checkV3JournalUuidLinks,
  checkV3ActiveEffectOrigins,
  checkV3SpellOnUse,
  checkV3PowerTaxonomy,
  checkV3EffectKeys,
  checkV3RaceGrants,
  checkV3JournalQuality,
  checkV3PackPrefixSync,
  checkV3BaseItems,
  checkV3DistinctionSeparation,
  checkV3BaseAndDomainCoverage,
  checkV3AgesAndIcons,
  checkV3RollTableIntegrity,
  checkV3NpcSpellResistencia,
  checkV3ActorAttrAndCdIntegrity,
  checkV3PartnerBidirectionalParity,
  checkV3FolderMaxDepthAndAttackRolls,
  checkV3NpcSaveSanity,
  checkV3NoDuplicateActors,
  checkV3ActorTokenHygiene,
  checkV3OriginEffects,
  checkV3D26Hygiene,
  checkV3D27Fidelity,
  checkV3UniversalSchema,
  SIGN_OBSERVADOR,
  BIO_MARKERS
};
