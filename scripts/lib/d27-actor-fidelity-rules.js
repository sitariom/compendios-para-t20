/**
 * Fonte única de verdade para fidelidade profunda de atores, habilidades atômicas,
 * magias embutidas, resistências estruturadas, propósito de arma e vozes únicas
 * (Gate D27 / Regra 44).
 *
 * Criado após auditoria ao vivo de `PUB-BESTIARIO-DE-ARTON` v3.7.0 para garantir
 * que os defeitos estruturais encontrados nunca se repitam em nenhuma publicação:
 *   1. ZERO poderes blob `"Habilidades de <Nome>"` (exige habilidades atômicas individuais).
 *   2. ZERO armas à distância com `proposito: "ataque-a-distancia"` (apenas `corpo-a-corpo`, `disparo`, `arremesso`).
 *   3. ZERO citações ou reportes genéricos de template (`"surge no horizonte (ND"`, `"Registro de campo referente a"`).
 *   4. NPCs com texto de RD/imunidade/vulnerabilidade DEVEM preencher `system.tracos.resistencias` ou `system.tracos.ic`.
 *   5. Poderes standalone com `ativacao.custo > 0` NÃO podem ficar com `ativacao.execucao === 'passive'`.
 *   6. Equipamentos (`type: 'equipamento'`) NÃO podem usar `system.tipo === 'arma'`.
 */

const D27_STRICT_MATERIALS = new Set(['PUB-BESTIARIO-DE-ARTON']);

const VALID_PROPOSITOS = new Set(['', 'corpo-a-corpo', 'disparo', 'arremesso', 'adaptavel', 'dupla', 'agil', 'alongada', 'desarmar', 'derrubar', 'versatil']);

/**
 * Executa verificações Gate D27 sobre os documentos de um pack.
 * @param {Array<{key: string, doc: object}>} docs
 * @param {{ strict?: boolean }} [opts]
 * @returns {Array<{where: string, message: string}>}
 */
function checkPackD27Fidelity(docs, { strict = false } = {}) {
  const errs = [];
  for (const { key, doc } of docs) {
    if (!doc) continue;

    // Trava global: equipamento não pode ter system.tipo === 'arma'
    if (key.startsWith('!items!') && doc.type === 'equipamento' && doc.system?.tipo === 'arma') {
      errs.push({ where: doc.name, message: 'Gate D27: equipamento usa system.tipo="arma" (deve ser Item:arma)' });
    }

    if (!strict) continue;

    // Em modo estrito: nenhum item de arma pode usar proposito inválido "ataque-a-distancia" / "distancia"
    if ((key.startsWith('!actors.items!') || key.startsWith('!items!')) && doc.type === 'arma') {
      const prop = String(doc.system?.proposito || '');
      if (prop === 'ataque-a-distancia' || (prop && !VALID_PROPOSITOS.has(prop))) {
        errs.push({ where: doc.name, message: `Gate D27: arma usa proposito inválido "${prop}" (use "corpo-a-corpo", "disparo" ou "arremesso")` });
      }
    }

    if (key.startsWith('!actors.items!') && doc.type === 'poder' && /^Habilidades\s+de\s+/i.test(doc.name)) {
      errs.push({ where: doc.name, message: 'Gate D27: poder blob "Habilidades de <Nome>" proibido — separe em poderes atômicos individuais' });
    }

    if (key.startsWith('!actors!') && doc.type === 'npc') {
      const bio = String(doc.system?.detalhes?.biography?.value || '');
      if (/surge no horizonte \(ND\s/i.test(bio)) {
        errs.push({ where: doc.name, message: 'Gate D27: citação genérica de template detectada na biografia' });
      }
      if (/Registro de campo referente a\s/i.test(bio)) {
        errs.push({ where: doc.name, message: 'Gate D27: reporte genérico de Grunk detectado na biografia' });
      }
      const resTxt = String(doc.system?.detalhes?.resistencias || '');
      if (/(?:redu[çc][ãa]o\s+de|imunidade\s+a\s+(?:[áa]cido|corte|eletricidade|ess[êe]ncia|fogo|frio|impacto|luz|ps[íi]quico|perfura[çc][ãa]o|trevas)|vulnerabilidade\s+a)/i.test(resTxt)) {
        const resObj = doc.system?.tracos?.resistencias || {};
        const hasStruct = Object.values(resObj).some((r) => Number(r?.base || 0) > 0 || r?.imunidade || r?.vulnerabilidade);
        if (!hasStruct) {
          errs.push({ where: doc.name, message: `Gate D27: detalhes.resistencias ("${resTxt.slice(0, 60)}") não está estruturado em system.tracos.resistencias` });
        }
      }
    }

    if (key.startsWith('!items!') && doc.type === 'poder') {
      const custo = Number(doc.system?.ativacao?.custo || 0);
      const exec = String(doc.system?.ativacao?.execucao || 'passive');
      if (custo > 0 && exec === 'passive') {
        errs.push({ where: doc.name, message: `Gate D27: poder tem custo=${custo} PM mas execucao="passive" (defina action/move/free/full/reaction)` });
      }
    }
  }
  return errs;
}

module.exports = {
  D27_STRICT_MATERIALS,
  checkPackD27Fidelity
};
