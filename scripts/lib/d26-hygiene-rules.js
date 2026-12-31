/**
 * Fonte única de verdade para higiene de nomes de armas, duplicação léxica
 * por patch/errata, ícones verificados e NPCs multiforma (Gate D26 / Regra 43).
 *
 * Previne regressões encontradas durante a re-auditoria de `PUB-BESTIARIO-DE-ARTON`:
 *   1. Nomes de armas embutidas/standalone com conjunção inicial (`"E chifres"`, `"Ou cascos"`).
 *   2. Duplicação acidental de substantivo por regex de errata (`"gládio gládio certeiro"`).
 *   3. Ícones não verificados escapando em `RollTable`/`Macro`/`Item` (ex.: `tables.js` sem `safeIcon()`).
 *   4. NPCs com `Corpo a Corpo: Conforme sua forma` que ficam sem nenhuma arma embutida.
 */

const { isVerifiedIconPath } = require('../icon-resolver');

const D26_STRICT_MATERIALS = new Set(['PUB-BESTIARIO-DE-ARTON']);

const BAD_WEAPON_PREFIX_RX = /^(?:e|ou|mais|,|\.)\s+/i;
const DUP_WORD_ALLOWLIST = new Set([
  'muito', 'cada', 'mais', 'menos', 'pouco', 'tudo', 'nada', 'logo', 'quase', 'bem', 'mal', 'sem', 'para', 'como', 'todo', 'toda', 'todos', 'todas', 'esse', 'essa', 'este', 'esta', 'isso', 'aquilo', 'outra', 'outro', 'mesmo', 'mesma', 'sobre', 'entre', 'apos', 'antes', 'ainda', 'onde', 'quando', 'porque', 'porém', 'porem', 'contudo', 'portanto', 'dano', 'pontos', 'vida', 'mana', 'acao', 'turno', 'rodada', 'cena', 'teste', 'nivel', 'patamar'
]);
const DUP_WORD_RX = /\b([a-zà-ú]{5,})\s+\1\b/gi;

/**
 * Verifica nomes de armas (embutidas ou standalone).
 * @param {string} weaponName
 * @returns {string[]}
 */
function checkWeaponNameHygiene(weaponName) {
  const name = String(weaponName || '');
  const errs = [];
  if (!name.trim() || name.trim().length < 2) {
    errs.push(`Gate D26: nome de arma vazio ou curto demais: ${JSON.stringify(name)}`);
    return errs;
  }
  if (BAD_WEAPON_PREFIX_RX.test(name)) {
    errs.push(`Gate D26: nome de arma inicia com conjunção/pontuação residual: ${JSON.stringify(name)} (faça .trim() antes do replace)`);
  }
  if (/\s{2,}/.test(name)) {
    errs.push(`Gate D26: nome de arma contém espaços duplos: ${JSON.stringify(name)}`);
  }
  return errs;
}

/**
 * Verifica duplicação acidental de palavras (ex.: "gládio gládio" após errata cega).
 * Ignora tags HTML e conteúdo de código/links.
 * @param {string} text
 * @returns {string[]}
 */
function checkDuplicateWordArtifacts(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/@UUID\[[^\]]+\]/g, ' ')
    .replace(/\s+/g, ' ');
  const found = new Set();
  for (const m of clean.matchAll(DUP_WORD_RX)) {
    const w = m[1].toLowerCase();
    if (!DUP_WORD_ALLOWLIST.has(w)) found.add(`${m[1]} ${m[1]}`);
  }
  return [...found].map((pair) => `Gate D26: palavra duplicada detectada ("${pair}") — possível patch/errata aplicada em dobro`);
}

/**
 * Verifica se o ícone (`img`) de um documento não-legado existe no acervo verificado.
 * Ignora caminhos de módulo (`modules/compendios-para-t20/...`) que são validados por D24/audit.
 * @param {string} docLabel
 * @param {string} img
 * @returns {string[]}
 */
function checkVerifiedSystemIcon(docLabel, img) {
  const src = String(img || '').trim();
  if (!src) return [];
  if (src.startsWith('modules/')) return [];
  if (src.includes('icons/svg/')) {
    return [`Gate D26: "${docLabel}" usa ícone SVG proibido: "${src}"`];
  }
  if (src.startsWith('systems/tormenta20/icons/') && !isVerifiedIconPath(src)) {
    return [`Gate D26: "${docLabel}" usa ícone não verificado/quebrado: "${src}"`];
  }
  return [];
}

/**
 * Executa todas as verificações do Gate D26 sobre os documentos de um pack.
 * @param {Array<{key: string, doc: object}>} docs
 * @param {{ strict?: boolean }} [opts]
 * @returns {Array<{where: string, message: string}>}
 */
function checkPackD26Hygiene(docs, { strict = false } = {}) {
  const errs = [];
  const actorWeapons = new Map();
  const actorsById = new Map();

  for (const { key, doc } of docs) {
    if (!doc) continue;
    if (key.startsWith('!actors!') && doc.type === 'npc') {
      actorsById.set(doc._id, doc);
      actorWeapons.set(doc._id, 0);
      if (strict) {
        for (const msg of checkDuplicateWordArtifacts(doc.system?.detalhes?.biography?.value || '')) {
          errs.push({ where: doc.name, message: msg });
        }
      }
    } else if (key.startsWith('!actors.items!') && doc.type === 'arma') {
      const aid = key.slice('!actors.items!'.length).split('.')[0];
      actorWeapons.set(aid, (actorWeapons.get(aid) || 0) + 1);
      for (const msg of checkWeaponNameHygiene(doc.name)) {
        errs.push({ where: `${aid}:${doc.name}`, message: msg });
      }
    } else if (key.startsWith('!items!') && doc.type === 'arma') {
      for (const msg of checkWeaponNameHygiene(doc.name)) {
        errs.push({ where: doc.name, message: msg });
      }
    }

    if (strict && /^!(?:items|tables|macros)!/.test(key) && doc.name) {
      for (const msg of checkVerifiedSystemIcon(doc.name, doc.img)) {
        errs.push({ where: doc.name, message: msg });
      }
    }
  }

  // NPCs multiforma ("conforme sua forma") não podem ficar silenciosamente sem armas embutidas
  if (strict) {
    for (const [aid, a] of actorsById.entries()) {
      const bio = String(a.system?.detalhes?.biography?.value || '');
      if (/mudan[çc]a de forma/i.test(bio) && /forma h[íi]brida/i.test(bio) && (actorWeapons.get(aid) || 0) === 0) {
        errs.push({ where: a.name, message: 'Gate D26: NPC multiforma (Forma Híbrida) sem nenhuma arma embutida — adicione override em verified-fixes.json' });
      }
    }
  }

  return errs;
}

module.exports = {
  D26_STRICT_MATERIALS,
  checkWeaponNameHygiene,
  checkDuplicateWordArtifacts,
  checkVerifiedSystemIcon,
  checkPackD26Hygiene
};
