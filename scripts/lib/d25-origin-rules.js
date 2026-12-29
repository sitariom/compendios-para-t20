/**
 * Fonte única de verdade para integridade de ActiveEffects em Origens e Itens com
 * resistências/RD/PV por nível (Gate D25 / Regra 41).
 * Compartilhado entre `scripts/lib/v3-pack-writer.js` (write-time) e
 * `scripts/validate-spec-conformance.js` (pós-build).
 */

const D25_STRICT_MATERIALS = new Set(['PUB-ATLAS-DE-ARTON', 'PUB-LIVRO-BASICO']);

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
 * Valida se um Item `poder` (`subtipo === 'origem'`) ou `equipamento` com texto de
 * bônus numérico incondicional (`+1 PV por nível`, `redução de <tipo> N`,
 * `resistência a (magia|medo|mental) +N`) possui as chaves correspondentes nos ActiveEffects,
 * e impede `defesa.bonus` sempre ativo em Origens claramente condicionais.
 *
 * @param {object} itemDoc
 * @param {Array<object>} effects
 * @returns {string[]}
 */
function checkOriginAndResistanceEffects(itemDoc, effects = []) {
  const errs = [];
  if (!itemDoc || !itemDoc.name) return errs;
  const isOrigin = itemDoc.type === 'poder' && (itemDoc.system?.subtipo === 'origem' || /^Origem:/i.test(itemDoc.name));
  const isEquip = itemDoc.type === 'equipamento';
  if (!isOrigin && !isEquip) return errs;

  const txt = stripHtmlAndNorm(itemDoc.system?.description?.value);
  if (!txt) return errs;

  const allEffects = Array.isArray(effects) ? effects : [];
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
    const t = normResistKey(m[1]);
    const expected = `system.tracos.resistencias.${t}.bonus`;
    if (!keys.has(expected)) {
      errs.push(`Gate D25: "${itemDoc.name}" concede resistência a ${t} mas falta ActiveEffect ${expected}`);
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
  checkOriginAndResistanceEffects
};
