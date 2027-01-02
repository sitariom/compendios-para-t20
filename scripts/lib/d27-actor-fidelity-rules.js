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
const { detectBioStatLeak } = require('./d29-universal-schema-rules');

const VALID_PROPOSITOS = new Set(['', 'corpo-a-corpo', 'corpo-a-corpo-arremesso', 'disparo', 'arremesso', 'adaptavel', 'dupla', 'agil', 'alongada', 'desarmar', 'derrubar', 'versatil']);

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

    // Em modo estrito: nenhum item de arma pode usar proposito inválido "ataque-a-distancia" / "distancia" nem empunhadura "uma-mao"
    if ((key.startsWith('!actors.items!') || key.startsWith('!items!')) && doc.type === 'arma') {
      const prop = String(doc.system?.proposito || '');
      if (prop === 'ataque-a-distancia' || (prop && !VALID_PROPOSITOS.has(prop))) {
        errs.push({ where: doc.name, message: `Gate D27: arma usa proposito inválido "${prop}" (use "corpo-a-corpo", "disparo" ou "arremesso")` });
      }
      if (doc.system?.empunhadura === 'uma-mao') {
        errs.push({ where: doc.name, message: 'Gate D27: arma usa empunhadura "uma-mao" (use "uma", "duas" ou "leve")' });
      }
    }

    // Em modo estrito: poderes embutidos não podem ser blobs nem lixo de parser de statblock
    if (key.startsWith('!actors.items!') && doc.type === 'poder') {
      if (/^Habilidades\s+de\s+/i.test(doc.name)) {
        errs.push({ where: doc.name, message: 'Gate D27: poder blob "Habilidades de <Nome>" proibido — separe em poderes atômicos individuais' });
      }
      if (/^(Corpo\s+a\s+Corpo|À\s+Dist[âa]ncia|Deslocamento|M[ée]di[oa]|Grande|Enorme|Colossal|Pequen[oa]|Min[úu]scul[oa]|Até|Dano|Magias|Magia|Ataque|Olhar)$/i.test(doc.name.trim())) {
        errs.push({ where: doc.name, message: `Gate D27: poder embutido com nome inválido/truncado "${doc.name}"` });
      }
      if (/^Aspecto\s+de\s+Aspecto|^Elfa-do-gelo\s+Elfa-do-gelo|^Tra[çc]o\s+Especial\s*\(•|^Pesadelo\s+de$/i.test(doc.name.trim())) {
        errs.push({ where: doc.name, message: `Gate D27/D28: poder embutido com título corrompido "${doc.name}"` });
      }
    }

    if (key.startsWith('!actors!') && doc.type === 'npc') {
      const bio = String(doc.system?.detalhes?.biography?.value || '');
      if (/surge no horizonte \(ND\s|N[ãa]o confunda o sil[êe]ncio de|Meu nome ecoa como|Cada viajante que atravessa o caminho de|Pague o respeito devido a|Os mapas velhos erram quando ignoram|Voc[êe]s ouviram boatos de taverna sobre|Se vieram negociar com/i.test(bio)) {
        errs.push({ where: doc.name, message: 'Gate D27: citação genérica de template detectada na biografia' });
      }
      if (/Registro de campo referente a\s|Um sobrevivente jurou me pagar uma caneca|Comparei tr[êe]s relatos antigos sobre|Entre poeira e tinta borrada, registrei|Se um editor perguntar por que manchei|Anotei no caderno da Gazeta que|Os veteranos de Valkaria trocam olhares|Guardei esta ficha com clipe duplo/i.test(bio)) {
        errs.push({ where: doc.name, message: 'Gate D27: reporte genérico de Grunk detectado na biografia' });
      }
      // Gate D28: bloqueia vazamento de dados estatísticos no corpo narrativo da biografia (fonte única em D29)
      const leakTxt = detectBioStatLeak(bio);
      if (leakTxt) {
        errs.push({ where: doc.name, message: `Gate D28: dado estatístico vazado na biografia ("${leakTxt}")` });
      }
      const walk = doc.system?.attributes?.movement?.walk;
      if (typeof walk !== 'object' || walk === null || typeof walk.base !== 'number') {
        errs.push({ where: doc.name, message: 'Gate D27: system.attributes.movement.walk deve ser objeto { base: number, bonus: [] }' });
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

    if (key.startsWith('!items!') && doc.type === 'equipamento' && doc.system?.equipado === true) {
      errs.push({ where: doc.name, message: 'Gate D27: equipamento de compêndio não deve vir com equipado=true' });
    }

    if (key.startsWith('!items!') && doc.type === 'poder') {
      const custo = Number(doc.system?.ativacao?.custo || 0);
      const exec = String(doc.system?.ativacao?.execucao || 'passive');
      if (custo > 0 && exec === 'passive') {
        errs.push({ where: doc.name, message: `Gate D27: poder tem custo=${custo} PM mas execucao="passive" (defina action/move/free/full/reaction)` });
      }
      if (/^Parceiro:\s+/i.test(doc.name) && (!Array.isArray(doc.effects) || doc.effects.length === 0)) {
        errs.push({ where: doc.name, message: 'Gate D27: item Parceiro sem ActiveEffects por nível (disabled: true, transfer: true)' });
      }
    }
  }
  return errs;
}

module.exports = {
  D27_STRICT_MATERIALS,
  checkPackD27Fidelity
};
