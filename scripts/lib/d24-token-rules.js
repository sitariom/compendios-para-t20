/**
 * Fonte única de verdade para as regras de higiene semântica de tokens 2MTT
 * e pastas Categoria → ND (Gate D24 / Regra 38).
 * Compartilhado entre `scripts/lib/v3-pack-writer.js` e `scripts/validate-spec-conformance.js`.
 */

const path = require('path');

const D24_BAD_ASPECT_TOKENS = new Set([
  'clockworkdragon.png',
  'dragonlich.png',
  'minotaur2.png',
  'orderangel.png',
  'seamonster13.png',
  'wolf1.png',
  'wolf2.png',
  'wolf3.png'
]);

const D24_MISMATCH_RULES = [
  { nameRx: /\bdrag[ãa]o\b/i, nameExclude: /esqueleto|zumbi|lich|necrodraco/i, tokBadRx: /(goblin|golem|skeleton|demonchurl|commoner|insectfairy|halfling)/i, label: 'dragão com token não-dracônico' },
  { nameRx: /\b(cavalo|unic[óo]rnio)\b/i, nameExclude: /esqueleto/i, tokBadRx: /(troll|goblin|dwarf|sahuagin|gemstone|halfling|perdigueiro)/i, label: 'equino/unicórnio com token incompatível' },
  { nameRx: /\bgoblin\b/i, nameExclude: /ferro\s*mark|esqueleto/i, tokBadRx: /(bouldergolem|skeleton|devilking|tiefling|elfbloodhunter)/i, label: 'goblin com token incompatível' },
  { nameRx: /\b(elefante|mamute|rinoceronte)\b/i, nameExclude: /esqueleto/i, tokBadRx: /(nobleknife|ogre|crownsguard)/i, label: 'megafauna com token incompatível' },
  { nameRx: /\b(pantera|tigre|le[ãa]o)\b/i, nameExclude: /le[ãa]o-marinho/i, tokBadRx: /(rabbitfolk|fireelemental|goblinwizard)/i, label: 'grande felino com token incompatível' },
  { nameRx: /\burso\b/i, nameExclude: /esqueleto/i, tokBadRx: /(fireelemental|skeleton|halforc)/i, label: 'urso com token incompatível' },
  { nameRx: /\b(capivara|hiena)\b/i, nameExclude: null, tokBadRx: /(dragonborn|bouldergolem|humanbanditcaptain)/i, label: 'animal com token incompatível' }
];

const D24_STRICT_MATERIALS = new Set(['PUB-AMEACAS-DE-ARTON', 'PUB-LIVRO-BASICO', 'PUB-ATLAS-DE-ARTON', 'PUB-BESTIARIO-DE-ARTON']);

/**
 * Remove trechos redundantes de velocidade (`9m (6q), voo 18m (12q)`) de `detalhes.movimento`
 * preservando observações especiais (ex.: "sem redução por terreno difícil natural").
 */
function stripRedundantSpeedText(rawMov) {
  const s = String(rawMov || '').trim();
  if (!s) return '';
  const cleaned = s
    .split(/,(?!\d)\s*/)
    .map((part) => part.trim())
    .filter((part) => {
      if (!part) return false;
      // Remove apenas cláusulas puramente numéricas de deslocamento já representadas em attributes.movement
      return !/^(?:(?:escava(?:ção|r)|escalada|escalar|voo|voar|natação|nadar)\s+)?\d+(?:[.,]\d+)?\s*m(?:\s*\(\d+\s*q\))?$/i.test(part);
    })
    .join(', ');
  return cleaned;
}

function checkActorTokenRules(actorName, tokSrc, { strict = false } = {}) {
  const issues = [];
  const src = String(tokSrc || '');
  const base = path.basename(src).toLowerCase();
  if (base && D24_BAD_ASPECT_TOKENS.has(base)) {
    issues.push(`Gate D24: token com proporção irregular "${base}" — substituir por PNG quadrado 2MTT`);
  }
  if (strict) {
    if (!src.includes('/assets/tokens/2mtt/') || !src.toLowerCase().endsWith('.png')) {
      issues.push(`Gate D24: token fora de assets/tokens/2mtt/*.png ("${src}")`);
    }
  }
  for (const rule of D24_MISMATCH_RULES) {
    if (!rule.nameRx.test(actorName)) continue;
    if (rule.nameExclude && rule.nameExclude.test(actorName)) continue;
    if (rule.tokBadRx.test(base)) {
      issues.push(`Gate D24: ${rule.label} ("${base}")`);
    }
  }
  return issues;
}

module.exports = {
  D24_BAD_ASPECT_TOKENS,
  D24_MISMATCH_RULES,
  D24_STRICT_MATERIALS,
  stripRedundantSpeedText,
  checkActorTokenRules
};
