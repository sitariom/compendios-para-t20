#!/usr/bin/env node
/**
 * Classificador de era/sistema do material catalogado.
 *
 * Decide, por EVIDÊNCIA TEXTUAL, se um PDF pertence à era Tormenta20 ou ao
 * Tormenta RPG/D20 3.5 — e portanto se pode entrar na fila de adaptação.
 * Nenhuma suposição por data, edição ou título: só marcadores presentes no texto.
 *
 * Marcadores Tormenta20: `Defesa 13` + `fort/ref/von`, `Pontos de Vida`, `PV 7`.
 * Marcadores legado 3.5: `CA 24 (+…)`, `LB;`, `For 10, Des 14`.
 */

const RE_T20_FICHA = /(^|[^A-Za-z])Defesa\s*\d/;
const RE_T20_RESIST = /(fort|ref|von)\s*[+-]?\d/i;
const RE_T20_PV = /Pontos de Vida/i;
const RE_T20_PV_CURTO = /\bPV\s*\d/;
const RE_LEGADO_CA = /\bCA\s*\d+\s*\(/;
const RE_LEGADO_LB = /\bLB\b/;
const RE_LEGADO_ATRIBUTOS = /\bFor\s*\d+\s*,\s*Des\s*\d+/i;

/**
 * @param {Array<{texto?: string}>} paginas
 * @returns {{era: 'T20'|'TORMENTA_RPG_3.5'|'INDEFINIDO', evidencias: {t20: number, legado: number, paginas: number[]}}}
 */
function classificarEra(paginas) {
  const cont = { t20: 0, legado: 0, paginas: [] };
  for (const pg of paginas || []) {
    const t = String(pg.texto || '');
    let contou = false;
    if (RE_T20_FICHA.test(t) && RE_T20_RESIST.test(t)) {
      cont.t20 += 2;
      contou = true;
    } else if (RE_T20_PV.test(t) || RE_T20_PV_CURTO.test(t)) {
      cont.t20 += 1;
      contou = true;
    }
    if (RE_LEGADO_CA.test(t) || RE_LEGADO_LB.test(t)) {
      cont.legado += 2;
      contou = true;
    }
    if (RE_LEGADO_ATRIBUTOS.test(t)) {
      cont.legado += 1;
      contou = true;
    }
    if (contou && pg.pagina) cont.paginas.push(pg.pagina);
  }
  const era =
    cont.t20 >= 6 && cont.t20 > cont.legado * 2
      ? 'T20'
      : cont.legado >= 6 && cont.legado > cont.t20 * 2
        ? 'TORMENTA_RPG_3.5'
        : 'INDEFINIDO';
  return { era, evidencias: cont };
}

/**
 * Séries que são Tormenta 20 **por definição do catálogo**, não por contagem de marcador.
 *
 * A Revista Tormenta 20 tem no sumário matérias de lore, publicidade e uma ficha de criatura
 * por edição; as edições #1–#4 e #15 ficaram com evidência textual abaixo do limite (4–16 pontos,
 * ratio 2:1) e eram tratadas como "revista de sistema misturado", herdando a régua da Dragão
 * Brasil. Mas o statblock dessas edições é Tormenta 20 puro: `ND`, `Defesa`, `Fort/Ref/Von`,
 * `Pontos de Vida`, `Deslocamento 9m (6q)` — zero `CA`, `Teste de Resistência`, `3D&T`.
 *
 * A pasta `T20_valido` é o canon da edição; a série é o canon da revista.
 */
const SERIES_T20_POR_DEFINICAO = [/^revista tormenta\s*20$/i];

function materialT20PorDefinicao(material) {
  if (!material) return false;
  const serie = String(material.serie || '').trim();
  if (SERIES_T20_POR_DEFINICAO.some((re) => re.test(serie))) return true;
  return String(material.arquivo_fonte || '').replace(/\\/g, '/').includes('T20_valido');
}

/**
 * Era do material, com o prior de catálogo aplicado sobre a evidência textual.
 *
 * @param {Array<{texto?: string}>} paginas
 * @param {{serie?: string, arquivo_fonte?: string}} [material]
 * @returns {{era: 'T20'|'TORMENTA_RPG_3.5'|'INDEFINIDO', evidencias: object, origem: 'texto'|'serie'}}
 */
function classificarEraDoMaterial(paginas, material) {
  const resultado = classificarEra(paginas);
  if (materialT20PorDefinicao(material)) return { ...resultado, era: 'T20', origem: 'serie' };
  return { ...resultado, origem: 'texto' };
}

module.exports = { classificarEra, classificarEraDoMaterial, materialT20PorDefinicao, SERIES_T20_POR_DEFINICAO };
