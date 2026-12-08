#!/usr/bin/env node
/**
 * Extrator de ITEM a partir da geometria da tabela de equipamento.
 *
 * Por que geometria: o texto do layout achata a tabela em uma célula por linha (`Arma`, `Dano`,
 * `Preço`…), então a linha do equipamento não é recuperável por regex. `scripts/extract-geometria.py`
 * entrega cada linha visual com o `x` de cada célula; aqui as colunas são reconstruídas pelo
 * cabeçalho (`Preço`, `Dano`, `Crítico`, `Alcance`, `Tipo`, `Espaços`) e cada célula cai na coluna
 * de `x` mais próximo.
 *
 * Regra de aceitação (nada é inventado):
 *   1. a página tem cabeçalho com `Preço` e (`Dano` ou `Proteção`/`Defesa`);
 *   2. a linha tem preço com valor (`T$ 15` ou `15`);
 *   3. a linha tem dano com dado (`1d8`) **ou** proteção numérica — senão é categoria, não item.
 *
 * Uso (dry-run):
 *   python scripts/extract-geometria.py <pdf> --paginas 220-222 > /tmp/geo.json
 *   node scripts/extrair-itens.js --geometria /tmp/geo.json
 */

const fs = require('fs');
const path = require('path');

const TOLERANCIA_COLUNA = 34; // pontos: célula mais distante que isso não é da coluna
const COLUNAS = {
  preco: ['preço', 'preco', 'preço (t$)', 'custo'],
  dano: ['dano'],
  critico: ['crítico', 'critico', 'margem'],
  alcance: ['alcance'],
  tipo: ['tipo'],
  espacos: ['espaços', 'espacos', 'slots'],
  protecao: ['proteção', 'protecao', 'defesa', 'bônus', 'bonus'],
  penalidade: ['penalidade']
};

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Coluna a partir do texto do cabeçalho. */
function colunaDeCabecalho(texto) {
  const t = norm(texto).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  // Comparação EXATA: com prefixo, a palavra "e" de "Armaduras e Escudos" casava com "Espaços" e
  // movia a âncora para x=125 — o que engolia o nome do item ("Escudo de vime" virava "Escudo de").
  for (const [coluna, nomes] of Object.entries(COLUNAS)) {
    if (nomes.some((n) => norm(n) === t)) return coluna;
  }
  return null;
}

/** Cabeçalho da tabela na página: âncoras por coluna. */
function ancorasDoCabecalho(linhas) {
  for (const linha of linhas || []) {
    const celulas = linha.celulas || [];
    const mapa = {};
    for (const c of celulas) {
      const coluna = colunaDeCabecalho(c.texto);
      if (coluna && mapa[coluna] === undefined) mapa[coluna] = c.x;
    }
    if (mapa.preco !== undefined && (mapa.dano !== undefined || mapa.protecao !== undefined)) {
      return { y: linha.y, ancoras: mapa };
    }
  }
  return null;
}

function valorDePreco(texto) {
  const m = String(texto || '').match(/(\d[\d.]*)/);
  return m ? Number(m[1].replace(/\./g, '')) : null;
}

function extrairPenalidade(texto) {
  const m = String(texto || '').match(/[-–−]?\s*(\d+)/);
  if (!m) return 0;
  const sinal = /[-–−]/.test(String(texto)) ? -1 : 1;
  return sinal * Number(m[1]);
}

function valorDeDano(texto) {
  const m = String(texto || '').match(/(\d+)\s*d\s*(\d+)/i);
  return m ? `${m[1]}d${m[2]}` : null;
}

/**
 * Reconstrói os itens de UMA página com geometria.
 * @param {{pagina:number, linhas:Array<{y:number, celulas:Array<{x:number, texto:string}>}>}} pagina
 */
function itensDePagina(pagina) {
  const cabecalho = ancorasDoCabecalho(pagina.linhas);
  if (!cabecalho) return [];
  const { ancoras } = cabecalho;
  const xs = Object.values(ancoras);
  const inicioNome = Math.min(...xs);

  const itens = [];
  let categoria = '';
  for (const linha of pagina.linhas || []) {
    if (linha.y <= cabecalho.y) continue;
    const celulas = linha.celulas || [];
    if (!celulas.length) continue;

    // Faixa de categoria ("Corpo a Corpo — Leves", "Armas Marciais"): linha sem preço, sem dado e
    // sem dígito. Não pode ser `x < primeiro campo`: a categoria é centralizada e cai sob as colunas.
    const textoLinha = celulas.map((c) => c.texto).join(' ').replace(/\s+/g, ' ').trim();
    if (!/T\$|\d/.test(textoLinha)) {
      if (textoLinha) categoria = textoLinha;
      continue;
    }

    const porColuna = {};
    const nome = [];
    for (const c of celulas) {
      let melhor = null;
      let dist = Infinity;
      for (const [coluna, x] of Object.entries(ancoras)) {
        const d = Math.abs(c.x - x);
        if (d < dist) {
          dist = d;
          melhor = coluna;
        }
      }
      if (melhor && dist <= TOLERANCIA_COLUNA) {
        porColuna[melhor] = porColuna[melhor] ? `${porColuna[melhor]} ${c.texto}` : c.texto;
      } else if (c.x < inicioNome) {
        nome.push(c.texto);
      }
    }

    const preco = valorDePreco(porColuna.preco);
    const dano = valorDeDano(porColuna.dano);
    // Proteção só vale em célula curta (`+2`, `5`): parágrafo que cai sob a coluna por acidente
    // ("em +3. Preço") não pode transformar prosa em item.
    const protecaoTexto = (porColuna.protecao || '').trim();
    const protecao = /^[+-]?\d+$/.test(protecaoTexto) ? protecaoTexto : null;
    if (preco === null || (!dano && !protecao)) continue;
    const nomeItem = nome.join(' ').replace(/\s+/g, ' ').trim();
    if (nomeItem.length < 2) continue;

    itens.push({
      pagina: pagina.pagina,
      nome: nomeItem,
      categoria,
      preco,
      dano,
      critico: (porColuna.critico || '').trim() || null,
      alcance: (porColuna.alcance || '').trim() || null,
      tipoDano: (porColuna.tipo || '').trim() || null,
      espacos: (porColuna.espacos || '').trim() || null,
      protecao,
      penalidade: extrairPenalidade(porColuna.penalidade),
      tipo: dano ? 'arma' : 'equipamento'
    });
  }
  return itens;
}

function itensDoArquivo(geometria) {
  const itens = [];
  const rejeitadas = [];
  for (const pagina of geometria.paginas || []) {
    const achados = itensDePagina(pagina);
    if (achados.length) itens.push(...achados);
    else if (ancorasDoCabecalho(pagina.linhas)) rejeitadas.push(pagina.pagina);
  }
  return { itens, rejeitadas };
}

function main() {
  const args = process.argv.slice(2);
  const lerArg = (nome) => {
    const i = args.indexOf(nome);
    return i >= 0 ? args[i + 1] : null;
  };
  const arquivo = lerArg('--geometria');
  if (!arquivo) {
    console.error('uso: node scripts/extrair-itens.js --geometria <arquivo.json> [--json saida.json]');
    process.exit(1);
  }
  const geometria = JSON.parse(fs.readFileSync(path.resolve(arquivo), 'utf8'));
  const { itens, rejeitadas } = itensDoArquivo(geometria);
  const saida = lerArg('--json');
  if (saida) fs.writeFileSync(path.resolve(saida), JSON.stringify({ itens, rejeitadas }, null, 1) + '\n');
  for (const item of itens) {
    console.log(`${item.pagina} | ${item.nome} | T$ ${item.preco} | ${item.dano || item.protecao} | ${item.tipo}`);
  }
  console.log(`\nitens detectados: ${itens.length}${rejeitadas.length ? ` | páginas com cabeçalho sem item: ${rejeitadas.join(', ')}` : ''}`);
}

if (require.main === module) main();

module.exports = { itensDePagina, itensDoArquivo, colunaDeCabecalho, ancorasDoCabecalho };
