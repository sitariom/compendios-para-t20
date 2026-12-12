#!/usr/bin/env node
/**
 * Tabela ORDINAL impressa em caixa: cabeçalho `1D10` + coluna de rótulo + N blocos, um por
 * resultado. É a forma que o extrator de linhas não vê, porque o número e o texto de cada resultado
 * vivem no MESMO bloco (e às vezes o número sai no meio, depois da primeira linha).
 *
 *   `1D10` / `ENCONTRO`            ← cabeçalho
 *   `1` / `Estamos sendo observados!`
 *   `2` / `Sir Zendgraff`
 *   ...
 *   `7-8` / `Calmaria`             ← faixa cobre dois resultados
 *
 * A aceitação é dura: a cobertura tem de fechar 1..face exatamente, cada resultado precisa de texto
 * depois do número, e os blocos têm de ser consecutivos na mesma coluna. Sem isso, não vira tabela.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const RE_CABECALHO = /^1[Dd](\d{1,2})$/;
const RE_ROTULO = /^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?$/;

/** Blocos por página do material (`extract-blocos.py`), ou null quando não foi extraído. */
function lerBlocos(materialId) {
  const arquivo = path.join(ROOT, 'catalogo', 'materiais', materialId, 'blocos.json.gz');
  if (!fs.existsSync(arquivo)) return null;
  try {
    const dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(arquivo)).toString('utf8'));
    return Array.isArray(dados.paginas) ? dados.paginas : null;
  } catch {
    return null;
  }
}

/** Nome impresso da tabela: a coluna de rótulo (`ENCONTRO`, `O GRUPO...`). */
function nomeDoCabecalho(linhas) {
  const candidato = (linhas[1] || '').trim();
  if (candidato.length < 3 || candidato.length > 40) return null;
  if (RE_CABECALHO.test(candidato)) return null;
  return candidato;
}

/**
 * Tabela ordinal de UMA página de blocos. Pura — recebe os blocos e devolve as tabelas fechadas.
 * @param {Array<{linhas: string[], coluna?: number}>} blocos
 * @param {number} pagina
 */
function tabelasDosBlocos(blocos, pagina) {
  const tabelas = [];
  for (let i = 0; i < blocos.length; i++) {
    const linhas = blocos[i].linhas || [];
    // Cabeçalho de DUAS linhas (dado + um rótulo). Tabela com mais colunas (dado + NOME + RAÇA +
    // traço...) sai embaralhada quando as colunas são lidas uma a uma: a linha do resultado viraria
    // "musculosa animada humana Clementine". Fica de fora até haver leitor de coluna.
    if (linhas.length !== 2) continue;
    if (!RE_CABECALHO.test(linhas[0] || '')) continue;
    const face = Number(RE_CABECALHO.exec(linhas[0])[1]);
    if (!Number.isInteger(face) || face < 2) continue;
    const coluna = blocos[i].coluna;
    const itens = [];
    let cobertura = 0;
    let ultimo = i;
    for (let j = i + 1; j < blocos.length; j++) {
      const bloco = blocos[j];
      if (coluna !== undefined && bloco.coluna !== undefined && bloco.coluna !== coluna) break;
      const idxRotulo = (bloco.linhas || []).findIndex((l) => RE_ROTULO.test(l));
      if (idxRotulo < 0) break;
      const marca = RE_ROTULO.exec(bloco.linhas[idxRotulo]);
      const numero = Number(marca[1]);
      const ate = marca[2] ? Number(marca[2]) : numero;
      if (numero !== cobertura + 1) break;
      const texto = bloco.linhas
        .filter((_, k) => k !== idxRotulo)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (texto.replace(/[^A-Za-zÀ-ÿ0-9]/g, '').length < 2) break;
      itens.push({ range: [numero, ate], texto });
      cobertura = ate;
      ultimo = j;
      if (cobertura >= face) break;
    }
    if (cobertura === face && itens.length >= 2) {
      tabelas.push({
        nome: nomeDoCabecalho(linhas),
        formula: `1d${face}`,
        itens,
        pagina,
        paginas: [pagina],
        forma: 'ordinal'
      });
      i = ultimo;
    }
  }
  return tabelas;
}

/** Tabelas ordinais de um material inteiro. */
function detectarTabelasOrdinais(materialId) {
  const paginas = lerBlocos(materialId);
  if (!paginas) return [];
  const tabelas = [];
  for (const pg of paginas) tabelas.push(...tabelasDosBlocos(pg.blocos || [], pg.pagina));
  return tabelas;
}

module.exports = { detectarTabelasOrdinais, tabelasDosBlocos, nomeDoCabecalho, lerBlocos };
