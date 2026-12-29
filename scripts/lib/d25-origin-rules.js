/**
 * Fonte única de verdade para integridade de ActiveEffects em Origens, Poderes e
 * Equipamentos (Gate D25 / Regra 41), compatível com `tormenta20 1.5.015`.
 *
 * IMPORTANTE (validado ao vivo no Foundry VTT 13.351 + tormenta20 1.5.015):
 * `actor.system.tracos.resistencias` possui APENAS 13 chaves válidas (cada uma com
 * `bonus: Array`). Referenciar chaves inexistentes como `magia`, `medo` ou `mental`
 * cria um número escalar em `res.bonus` e derruba `ActorT20._safePrepareData()`
 * com `TypeError: res.bonus is not iterable`.
 * Bônus situacionais de resistência a magia, medo ou efeitos mentais usam
 * `system.modificadores.pericias.resistencia` (mode 2, `disabled: true`).
 */

const D25_STRICT_MATERIALS = new Set(['PUB-ATLAS-DE-ARTON', 'PUB-LIVRO-BASICO']);

const VALID_T20_RESIST_KEYS = new Set([
  'dano',
  'perda',
  'acido',
  'corte',
  'eletricidade',
  'essencia',
  'fogo',
  'frio',
  'impacto',
  'luz',
  'psiquico',
  'perfuracao',
  'trevas'
]);

function stripHtmlAndNorm(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normResistKey(word) {
  return String(word || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Valida se um ActiveEffect usa alguma chave inexistente em `system.tracos.resistencias.*`
 * (bloqueado GLOBALMENTE em todos os packs v3 para evitar crash `res.bonus is not iterable`).
 *
 * @param {string} label
 * @param {Array<object>} effects
 * @returns {string[]}
 */
function checkValidResistKeys(label, effects = []) {
  const errs = [];
  for (const ef of Array.isArray(effects) ? effects : []) {
    for (const ch of ef?.changes || []) {
      const key = String(ch?.key || '');
      const m = key.match(/^system\.tracos\.resistencias\.([^.]+)\./);
      if (m && !VALID_T20_RESIST_KEYS.has(m[1])) {
        errs.push(`Gate D25: "${label}" usa "${key}" inexistente no tormenta20 1.5.015 (crash "res.bonus is not iterable") — use system.modificadores.pericias.resistencia (disabled: true)`);
      }
    }
  }
  return errs;
}

/**
 * Valida regras de cobertura de ActiveEffects em Origens/Equipamentos (`D25_STRICT_MATERIALS`)
 * e chaves válidas de `system.tracos.resistencias.*` (globalmente).
 *
 * @param {object} itemDoc
 * @param {Array<object>} effects
 * @param {{ strictCoverage?: boolean }} [opts]
 * @returns {string[]}
 */
function checkOriginAndResistanceEffects(itemDoc, effects = [], { strictCoverage = true } = {}) {
  const errs = [];
  if (!itemDoc || !itemDoc.name) return errs;
  const allEffects = Array.isArray(effects) ? effects : [];

  // Trava global anti-crash: nenhum item v3 pode usar chave inexistente em tracos.resistencias.*
  errs.push(...checkValidResistKeys(itemDoc.name, allEffects));

  if (!strictCoverage) return errs;

  const isOrigin = itemDoc.type === 'poder' && (itemDoc.system?.subtipo === 'origem' || /^Origem:/i.test(itemDoc.name));
  const isEquip = itemDoc.type === 'equipamento';
  if (!isOrigin && !isEquip) return errs;

  const txt = stripHtmlAndNorm(itemDoc.system?.description?.value);
  if (!txt) return errs;

  const keys = new Set(allEffects.flatMap((ef) => (ef?.changes || []).map((c) => String(c.key || ''))));

  if (isOrigin && /\+1\s+PV\s+por\s+n[íi]vel/i.test(txt) && !keys.has('system.attributes.pv.bonus.total')) {
    errs.push(`Gate D25: "${itemDoc.name}" concede "+1 PV por nível" no texto mas não possui ActiveEffect system.attributes.pv.bonus.total (@nivel)`);
  }

  for (const m of txt.matchAll(/redu[çc][ãa]o\s+de\s+(frio|fogo|trevas|eletricidade|[áa]cido|corte|impacto|perfura[çc][ãa]o|luz)(?:\s+e\s+(frio|fogo|trevas|eletricidade|[áa]cido|corte|impacto|perfura[çc][ãa]o|luz))?\s+(\d+)/gi)) {
    const types = [m[1], m[2]].filter(Boolean).map(normResistKey);
    for (const t of types) {
      const expected = `system.tracos.resistencias.${t}.bonus`;
      if (!keys.has(expected)) {
        errs.push(`Gate D25: "${itemDoc.name}" concede redução de ${t} mas falta ActiveEffect ${expected}`);
      }
    }
  }

  for (const m of txt.matchAll(/resist[êe]ncia\s+a\s+(?:esp[íi]ritos\s+e\s+)?(magia|medo|mental)\s+\+(\d+)/gi)) {
    if (!keys.has('system.modificadores.pericias.resistencia')) {
      errs.push(`Gate D25: "${itemDoc.name}" concede resistência a ${normResistKey(m[1])} mas falta ActiveEffect system.modificadores.pericias.resistencia (disabled: true)`);
    }
  }

  if (isOrigin && /(?:empunhando\b[^.]{0,60}\brecebe\b|caso\s+j[áa]\s+tenha\b[^.]{0,60}\baumenta\s+em\b)/i.test(txt)) {
    const alwaysOnDef = allEffects.some(
      (ef) => ef && ef.disabled === false && (ef.changes || []).some((c) => c.key === 'system.attributes.defesa.bonus')
    );
    if (alwaysOnDef) {
      errs.push(`Gate D25: "${itemDoc.name}" possui bônus de Defesa condicional mas ActiveEffect está disabled: false`);
    }
  }

  return errs;
}

module.exports = {
  D25_STRICT_MATERIALS,
  VALID_T20_RESIST_KEYS,
  checkValidResistKeys,
  checkOriginAndResistanceEffects
};
