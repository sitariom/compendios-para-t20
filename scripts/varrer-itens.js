#!/usr/bin/env node
/**
 * Varredura dirigida de ITENS nos materiais que a triagem marcou e o pack não tem item.
 *
 * O marcador da triagem (`Preço` | `T$ n` + `Dano` | `Arma` | `Armadura` | `Item`) é largo de
 * propósito: ele não decide nada, só levanta a página. Mas ele casa com prosa ("uma arma custa
 * um preço alto") e por isso NÃO sustenta `AUSENTE_NA_FONTE` por si. Esta varredura lê **todas**
 * as páginas do material e classifica cada uma pelo que a diagramação de T20 imprime:
 *
 *   FICHA          — linha com preço numérico e (`Dano` com dado | `Proteção`/`Defesa` numérica).
 *                    É a caixa de estatística de item (arma, armadura, escudo).
 *   ITEM_SIMPLES   — linha com preço numérico e `Peso`, sem combate: equipamento, consumível,
 *                    componente, serviço. Item existe na fonte, mesmo sem dado de dano.
 *   TABELA_PRECOS  — três ou mais linhas com valor em TO/T$ na página: lista de preços tabulada
 *                    (a tabela de armas, a de equipamento de aventura). Item existe na fonte.
 *   PRECO_EM_PROSA — preço citado em texto corrido, sem linha de ficha nem tabela de preços.
 *   SEM_SINAL      — nenhuma linha com preço.
 *
 * A decisão continua fora do script: ele grava `catalogo/varrer-itens.{json,md}` com a prova
 * verbatim por página. Só o material em que **todas as páginas** foram lidas e **nenhuma** passou
 * de `PRECO_EM_PROSA` pode receber `AUSENTE_NA_FONTE` para itens — e é `vereditos.js` que aplica
 * essa regra, lendo este arquivo.
 *
 * Uso:
 *   node scripts/varrer-itens.js                  # varre os materiais com itens pendentes
 *   node scripts/varrer-itens.js --material DB-0115
 *   node scripts/varrer-itens.js --limite 10
 *   node scripts/varrer-itens.js --todos          # ignora a lista de pendentes e varre o escopo
 */

const fs = require('fs');
const path = require('path');

const { lerExtracao } = require('./extrair-tabelas');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_DIR = path.join(ROOT, 'catalogo');
const VEREDITOS_PATH = path.join(CATALOGO_DIR, 'vereditos.json');
const SAIDA_JSON = path.join(CATALOGO_DIR, 'varrer-itens.json');
const SAIDA_MD = path.join(CATALOGO_DIR, 'varrer-itens.md');

// Preço com valor: `Preço 3.000 TO`, `Preço: T$ 15`, `Preço de 1.500 TO`. O número é obrigatório:
// "um preço elevado" não é preço de item.
const RE_PRECO_VALOR = /\bpre[çc]o\b[\s:.]{0,3}(?:de\s+)?(?:T\$\s*)?(\d[\d.,]*)/i;
// Valor em TO sem a palavra "preço" — usado só para detectar tabela de preços (coluna de custo).
const RE_VALOR_TO = /\bT\$\s*(\d[\d.,]*)|(\d[\d.,]*)\s*TO\b/;
const RE_DANO = /\bdano\b[\s:.]{0,3}(?:[+\-−–]?\d+)?\s*(?:d\s*\d+|1d\d+|\d+d\d+)/i;
const RE_DANO_CURTO = /\bdano\b[\s:.]{0,3}\d+\s*d\s*\d+/i;
const RE_PROTECAO = /\bprote[çc][ãa]o\b[\s:.]{0,3}\+?\d|\bdefesa\b[\s:.]{0,3}\+?\d/i;
const RE_PESO = /\bpeso\b[\s:.]{0,3}\d/i;

/**
 * A caixa de estatística de item quebra em várias linhas na diagramação:
 *
 *   Arma Exótica de Uma Mão • Preço 3.000 TO
 *   • Dano 2d6 • Crítico 19-20/x3 • Peso 0,5kg
 *
 * Por isso o preço é procurado numa linha e os atributos na janela de duas linhas em volta —
 * exigir tudo na mesma linha perde toda caixa cujo preço fica na primeira linha quebrada.
 */
const JANELA = 2;
function janelaDaLinha(linhas, i) {
  return linhas.slice(Math.max(0, i - 1), i + JANELA + 1).join(' ');
}

/** `{tipo, linha}` quando a linha de preço abre uma ficha de item; null caso contrário. */
function linhaDeFicha(linhas, i) {
  const linha = linhas[i];
  if (!RE_PRECO_VALOR.test(linha)) return null;
  const janela = janelaDaLinha(linhas, i);
  if (RE_DANO.test(janela) || RE_DANO_CURTO.test(janela) || RE_PROTECAO.test(janela)) return 'FICHA';
  if (RE_PESO.test(janela)) return 'ITEM_SIMPLES';
  return null;
}

/**
 * Classifica uma página. Pura: recebe `{pagina, texto}` e devolve a evidência (ou null se a
 * página não tem nenhum sinal de item — o chamador conta as páginas sem sinal).
 * @returns {null | {pagina:number, classe:string, prova:string, linhas_de_ficha?:string[], valores_em_to?:number}}
 */
function classificarPagina(pg) {
  const texto = String(pg?.texto || '');
  if (!texto.trim()) return null;
  const linhas = texto.split(/\r?\n/);

  const deFicha = [];
  let classe = null;
  const limpas = linhas.map((l) => l.trim());
  for (let i = 0; i < limpas.length; i++) {
    if (!limpas[i]) continue;
    const tipo = linhaDeFicha(limpas, i);
    if (tipo) {
      deFicha.push({ tipo, linha: `${limpas[i]} ${limpas[i + 1] || ''}`.trim().slice(0, 300) });
      // FICHA vence ITEM_SIMPLES na página: se há caixa de arma, a página é de ficha.
      if (tipo === 'FICHA') classe = 'FICHA';
      else if (!classe) classe = 'ITEM_SIMPLES';
    }
  }
  if (classe === 'FICHA') {
    return { pagina: pg.pagina, classe, linhas_de_ficha: deFicha.filter((d) => d.tipo === 'FICHA').map((d) => d.linha), prova: deFicha.find((d) => d.tipo === 'FICHA').linha };
  }
  if (classe === 'ITEM_SIMPLES') {
    return { pagina: pg.pagina, classe, linhas_de_ficha: deFicha.map((d) => d.linha), prova: deFicha[0].linha };
  }

  // Tabela de preços: três ou mais linhas com valor em TO/T$ (coluna de custo).
  const comValor = linhas.map((l) => l.trim()).filter((l) => l && RE_VALOR_TO.test(l));
  if (comValor.length >= 3) {
    return { pagina: pg.pagina, classe: 'TABELA_PRECOS', valores_em_to: comValor.length, prova: comValor.slice(0, 6).join(' ⏎ ').slice(0, 400) };
  }

  const emProsa = linhas.find((l) => RE_PRECO_VALOR.test(l));
  if (emProsa) return { pagina: pg.pagina, classe: 'PRECO_EM_PROSA', prova: emProsa.trim().slice(0, 300) };

  return null;
}

/** Varre um material inteiro e devolve o veredito da varredura. */
function varrerMaterial(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const achados = [];
  for (const pg of paginas) {
    const ev = classificarPagina(pg);
    // PRECO_EM_PROSA não é item: fica fora dos achados e vira `sem_item` quando nada mais aparece.
    if (ev && ev.classe !== 'PRECO_EM_PROSA') achados.push(ev);
  }
  const classes = {};
  for (const a of achados) classes[a.classe] = (classes[a.classe] || 0) + 1;
  const conclusao = achados.length === 0 ? 'SEM_ITEM' : 'TEM_ITEM';
  return {
    material_id: materialId,
    paginas_totais: paginas.length,
    paginas_lidas: paginas.length,
    paginas_com_item: achados.length,
    classes,
    conclusao,
    achados
  };
}

function materiaisPendentes() {
  if (!fs.existsSync(VEREDITOS_PATH)) throw new Error('catalogo/vereditos.json ausente: rode `npm run vereditos` primeiro.');
  const dados = JSON.parse(fs.readFileSync(VEREDITOS_PATH, 'utf8'));
  const lista = Array.isArray(dados.materiais) ? dados.materiais : dados.linhas || [];
  return lista.filter((m) => m?.tipos?.itens?.veredito === 'PENDENTE').map((m) => m.id);
}

function relatorioMarkdown(resultado) {
  const l = [];
  l.push('# Varredura de itens — marcador da triagem vs. prova na página');
  l.push('');
  l.push(`Materiais varridos: **${resultado.materiais.length}** · com item na fonte: **${resultado.totais.TEM_ITEM || 0}** · sem item: **${resultado.totais.SEM_ITEM || 0}**`);
  l.push('');
  l.push('| classe | páginas | significado |');
  l.push('| --- | ---: | --- |');
  l.push(`| FICHA | ${resultado.totais.FICHA || 0} | preço + dano/proteção: caixa de estatística de item |`);
  l.push(`| ITEM_SIMPLES | ${resultado.totais.ITEM_SIMPLES || 0} | preço + peso, sem combate: equipamento/consumível |`);
  l.push(`| TABELA_PRECOS | ${resultado.totais.TABELA_PRECOS || 0} | três ou mais valores em TO/T$ na página |`);
  l.push('');
  const comItem = resultado.materiais.filter((m) => m.conclusao === 'TEM_ITEM');
  if (comItem.length) {
    l.push('## Materiais com item na fonte (falta extrator, não ausência)');
    l.push('');
    for (const m of comItem) {
      l.push(`### \`${m.material_id}\` — ${m.paginas_com_item} página(s): ${Object.entries(m.classes).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
      for (const a of m.achados.slice(0, 8)) {
        l.push(`- **p. ${a.pagina}** — ${a.classe}`);
        l.push(`  > ${a.prova}`);
      }
      l.push('');
    }
  }
  const semItem = resultado.materiais.filter((m) => m.conclusao === 'SEM_ITEM');
  l.push('## Sem item (candidatos a `AUSENTE_NA_FONTE` com prova)');
  l.push('');
  for (const m of semItem) l.push(`- \`${m.material_id}\` — ${m.paginas_lidas}/${m.paginas_totais} página(s) lidas, nenhuma com preço de item`);
  l.push('');
  return l.join('\n');
}

function parseArgs(argv) {
  const o = { todos: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--material' && argv[i + 1]) o.material = argv[++i];
    else if (argv[i] === '--limite' && argv[i + 1]) o.limite = Number(argv[++i]);
    else if (argv[i] === '--todos') o.todos = true;
  }
  return o;
}

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  let alvos = opcoes.todos
    ? (() => {
        const dados = JSON.parse(fs.readFileSync(VEREDITOS_PATH, 'utf8'));
        const lista = Array.isArray(dados.materiais) ? dados.materiais : dados.linhas || [];
        return lista.filter((m) => m?.tipos?.itens?.veredito !== 'FORA_DE_ESCOPO').map((m) => m.id);
      })()
    : materiaisPendentes();
  if (opcoes.material) alvos = alvos.filter((id) => id === opcoes.material);
  if (opcoes.limite) alvos = alvos.slice(0, opcoes.limite);
  if (!alvos.length) {
    console.log('nenhum material com itens pendentes');
    return;
  }

  const materiais = [];
  for (const id of alvos) {
    const r = varrerMaterial(id);
    materiais.push(r);
    console.log(`${id}: ${r.paginas_com_item} página(s) com item — ${r.conclusao}${r.paginas_com_item ? ' · ' + Object.entries(r.classes).map(([k, v]) => `${k} ${v}`).join(' · ') : ''}`);
  }

  const totais = { TEM_ITEM: 0, SEM_ITEM: 0 };
  for (const m of materiais) {
    totais[m.conclusao] = (totais[m.conclusao] || 0) + 1;
    for (const [k, v] of Object.entries(m.classes)) totais[k] = (totais[k] || 0) + v;
  }
  const resultado = { gerado_em: new Date().toISOString(), materiais, totais };

  fs.writeFileSync(SAIDA_JSON, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
  fs.writeFileSync(SAIDA_MD, relatorioMarkdown(resultado) + '\n', 'utf8');
  console.log(`\n${materiais.length} material(is): ${totais.TEM_ITEM} com item · ${totais.SEM_ITEM} sem item`);
  console.log('relatório: catalogo/varrer-itens.md');
}

if (require.main === module) {
  try {
    main();
  } catch (erro) {
    console.error('❌ varrer-itens:', erro.message);
    process.exit(1);
  }
}

module.exports = { classificarPagina, varrerMaterial, linhaDeFicha };
