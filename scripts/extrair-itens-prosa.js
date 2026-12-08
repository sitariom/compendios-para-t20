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
 *   node scripts/extrair-itens-prosa.js                       # varre o escopo D2 inteiro
 *   node scripts/extrair-itens-prosa.js --material PUB-UMA-VISITA-A-VECTORA
 *   node scripts/extrair-itens-prosa.js --pendentes           # recorte: só quem tem ENTRADA_DE_LOJA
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

/**
 * Ficha de arma em UMA linha, como a coluna de equipamento de revista imprime:
 *
 *   `ATIGILI (ARMA exoTICA). O atigili e uma concha afiada ...`
 *   `ARMA exoTICA De uMA MAO - T$ 150 - DAnO 1D8 - CRiTICO 19/x2 - 3kG - CORTe`
 *
 * O nome vem do rotulo `NOME (CATEGORIA).` - o mesmo formato da prosa de loja -, mas aqui a
 * ficha traz preco, dano, critico e tipo de dano na propria linha. So `ARMA` entra: armadura e
 * escudo precisariam de defesa e a linha nao a imprime. Material especial e melhoria ficam de
 * fora por decisao: sao modificacao de item, nao item com ficha propria.
 */
const RE_ROTULO = /([A-ZÀ-Ú][A-Za-zÀ-ú0-9' ’\-]{2,40})\s*\(([^)]{3,40})\)\s*\.\s/g;
const RE_LINHA_FICHA = /T\$\s*([\d.,]+)[^]*?dano\s*[:]*?\s*(\d+\s*d\s*\d+)/i;
const RE_CRITICO = /cr[íi]tico\s*[:]*?\s*(\d{2}(?:\/x\d+)?|x\d+)/i;
const RE_PESO_TXT = /([\d,.]+)\s*kg/i;
const RE_TIPO_DANO = /[^A-Za-zÀ-ú]+(corte|perfura\w*|impacto|fogo|frio|elétrico|ácido|trevas|luz|psíquico|veneno)\b/i;

function itensDeFichaEmLinha(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const itens = [];
  for (const pg of paginas) {
    const texto = achatarLinhas(String(pg.texto || '').split(/\r?\n/));
    const marcas = [...texto.matchAll(RE_ROTULO)].map((m) => ({ nome: m[1].trim(), categoria: m[2].trim(), inicio: m.index, fim: m.index + m[0].length }));
    for (let i = 0; i < marcas.length; i++) {
      const marca = marcas[i];
      if (!/^arma\b/i.test(marca.categoria)) continue;
      const corpo = texto.slice(marca.fim, i + 1 < marcas.length ? marcas[i + 1].inicio : texto.length);
      const linha = RE_LINHA_FICHA.exec(corpo);
      if (!linha) continue;
      // O que vem depois do dado de dano na MESMA linha de ficha: critico, peso e tipo de dano.
      const inicioResto = linha.index + linha[0].length;
      const resto = corpo.slice(inicioResto, inicioResto + 160);
      const critico = RE_CRITICO.exec(resto);
      const peso = RE_PESO_TXT.exec(resto);
      const tipoDano = RE_TIPO_DANO.exec(resto);
      const preco = Number(String(linha[1]).replace(/\./g, '').replace(',', '.')) || 0;
      itens.push({
        nome: marca.nome,
        categoria: marca.categoria,
        preco,
        preco_texto: linha[1],
        dano: linha[2].toLowerCase().replace(/\s+/g, ''),
        critico: critico ? critico[1] : '',
        tipoDano: tipoDano ? tipoDano[1].toLowerCase() : '',
        peso_texto: peso ? peso[0] : '',
        descricao_verbatim: corpo.slice(0, 400).trim(),
        pagina: pg.pagina,
        prova: linha[0].slice(0, 200).trim(),
        forma: 'ficha_em_linha'
      });
    }
  }
  return itens;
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
  // Fichas de arma em uma linha (coluna de equipamento de revista): mesma lista, forma diferente.
  for (const item of itensDeFichaEmLinha(materialId)) {
    const chave = item.nome.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    itens.push(item);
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
    else if (argv[i] === '--pendentes') o.pendentes = true;
  }
  return o;
}

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  let alvos = opcoes.pendentes ? materiaisComEntradaDeLoja() : materiaisDoEscopo();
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

module.exports = { itensDeProsa, itensDeFichaEmLinha, normalizar };
