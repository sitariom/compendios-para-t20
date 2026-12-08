#!/usr/bin/env node
/**
 * Extrai os itens que a fonte imprime em PROSA de loja (não em tabela, não em caixa).
 *
 * A diagramação de suplemento de loja usa um padrão fixo: nome em destaque, descrição corrida e a
 * ficha no fim do parágrafo —
 *
 *   `Mapa Planar. Este pedaço de pergaminho rasgado mostra ... Catalisador, T$ 300, 0,5 espaço.`
 *
 * O reconhecimento é o mesmo de `scripts/varrer-itens.js` (`entradasDeLoja`), que já provou a
 * ausência de item em 150 materiais. Aqui o resultado é normalizado no formato que
 * `scripts/autorar-itens.js --itens` consome: nome, categoria, preço, espaços, descrição e página.
 *
 * Regra de aceitação (nada é inventado): nome com no máximo 60 caracteres antes do primeiro ponto,
 * categoria do vocabulário do livro, preço com valor e a página de origem. O que não casa fica fora.
 *
 * Uso:
 *   node scripts/extrair-itens-prosa.js                       # só materiais com ENTRADA_DE_LOJA
 *   node scripts/extrair-itens-prosa.js --material PUB-UMA-VISITA-A-VECTORA
 *   node scripts/extrair-itens-prosa.js --todos               # varre o escopo inteiro
 */

const fs = require('fs');
const path = require('path');

const { lerExtracao } = require('./extrair-tabelas');
const { entradasDeLoja, achatarLinhas } = require('./varrer-itens');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_DIR = path.join(ROOT, 'catalogo');
const VARREDURA_PATH = path.join(CATALOGO_DIR, 'varrer-itens.json');
const SAIDA_JSON = path.join(CATALOGO_DIR, 'itens-prosa.json');
const SAIDA_MD = path.join(CATALOGO_DIR, 'itens-prosa.md');

/** Normaliza para o mesmo formato de linha que `extrair-itens.js` entrega à autoria. */
function normalizar(entrada, pagina) {
  return {
    nome: entrada.nome,
    categoria: entrada.categoria,
    preco: Number(String(entrada.preco).replace(/\./g, '').replace(',', '.')) || 0,
    preco_texto: entrada.preco,
    espacos: entrada.espaco ? Number(String(entrada.espaco).replace(',', '.')) : 0,
    descricao_verbatim: entrada.descricao,
    pagina,
    prova: entrada.prova
  };
}

/** Itens de prosa de um material, deduplicados por nome (a mesma entrada pode repetir na página). */
function itensDeProsa(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const vistos = new Set();
  const itens = [];
  for (const pg of paginas) {
    const texto = achatarLinhas(String(pg.texto || '').split(/\r?\n/));
    for (const entrada of entradasDeLoja(texto)) {
      const chave = entrada.nome.toLowerCase();
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      itens.push(normalizar(entrada, pg.pagina));
    }
  }
  return { material_id: materialId, paginas_lidas: paginas.length, itens };
}

function materiaisComEntradaDeLoja() {
  if (!fs.existsSync(VARREDURA_PATH)) throw new Error('catalogo/varrer-itens.json ausente: rode `npm run varrer:itens` primeiro.');
  const varredura = JSON.parse(fs.readFileSync(VARREDURA_PATH, 'utf8'));
  return (varredura.materiais || []).filter((m) => Number((m.classes || {}).ENTRADA_DE_LOJA || 0) > 0).map((m) => m.material_id);
}

function materiaisDoEscopo() {
  if (!fs.existsSync(VARREDURA_PATH)) throw new Error('catalogo/varrer-itens.json ausente: rode `npm run varrer:itens` primeiro.');
  const varredura = JSON.parse(fs.readFileSync(VARREDURA_PATH, 'utf8'));
  return (varredura.materiais || []).map((m) => m.material_id);
}

function relatorioMarkdown(resultado) {
  const l = [];
  l.push('# Itens em prosa de loja — extração com prova');
  l.push('');
  l.push(`Materiais com item: **${resultado.materiais.length}** · itens: **${resultado.totais.itens}**`);
  l.push('');
  for (const m of resultado.materiais) {
    l.push(`## \`${m.material_id}\` — ${m.itens.length} item(ns) em ${m.paginas_lidas} página(s)`);
    l.push('');
    l.push('| item | categoria | preço | espaços | p. |');
    l.push('| --- | --- | ---: | ---: | ---: |');
    for (const it of m.itens) l.push(`| ${it.nome} | ${it.categoria} | T$ ${it.preco_texto} | ${it.espacos || '—'} | ${it.pagina} |`);
    l.push('');
  }
  return l.join('\n');
}

function parseArgs(argv) {
  const o = { todos: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--material' && argv[i + 1]) o.material = argv[++i];
    else if (argv[i] === '--todos') o.todos = true;
  }
  return o;
}

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  let alvos = opcoes.todos ? materiaisDoEscopo() : materiaisComEntradaDeLoja();
  if (opcoes.material) alvos = [opcoes.material];
  if (!alvos.length) {
    console.log('nenhum material com item em prosa de loja');
    return;
  }

  const materiais = [];
  for (const id of alvos) {
    const r = itensDeProsa(id);
    if (!r.itens.length) {
      if (opcoes.material) console.log(`${id}: nenhum item em prosa`);
      continue;
    }
    materiais.push(r);
    console.log(`${id}: ${r.itens.length} item(ns) — ${r.itens.map((i) => i.nome).slice(0, 4).join(', ')}${r.itens.length > 4 ? ', …' : ''}`);
  }

  const totais = { itens: materiais.reduce((s, m) => s + m.itens.length, 0) };
  const resultado = { gerado_em: new Date().toISOString(), totais, materiais };
  fs.writeFileSync(SAIDA_JSON, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
  fs.writeFileSync(SAIDA_MD, relatorioMarkdown(resultado) + '\n', 'utf8');
  console.log(`\n${materiais.length} material(is) · ${totais.itens} item(ns) em prosa`);
  console.log('relatório: catalogo/itens-prosa.md');
}

if (require.main === module) {
  try {
    main();
  } catch (erro) {
    console.error('❌ extrair-itens-prosa:', erro.message);
    process.exit(1);
  }
}

module.exports = { itensDeProsa, normalizar };
