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
 *   node scripts/varrer-itens.js                  # varre o escopo D2 inteiro (182 materiais)
 *   node scripts/varrer-itens.js --material DB-0115
 *   node scripts/varrer-itens.js --limite 10
 *   node scripts/varrer-itens.js --pendentes      # recorte: só quem está PENDENTE hoje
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
// Nome de coluna de tabela de item (`Preço | Dano | Crítico | Peso`): no cabeçalho a palavra vem
// sozinha, sem valor — por isso a checagem de coluna não pode exigir número.
const RE_COLUNA = /\b(dano|prote[çc][ãa]o|defesa)\b/i;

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
 * Entrada de item em prosa de loja/equipamento. A diagramação imprime o nome em destaque, a
 * descrição corrida e a ficha no fim do parágrafo:
 *
 *   `Mapa Planar. Este pedaço de pergaminho rasgado mostra ... Catalisador, T$ 300, 0,5 espaço.`
 *
 * A categoria no fim é o que autoriza chamar aquilo de item: é o rótulo que o próprio livro usa.
 */
const CATEGORIAS_DE_ITEM =
  'Equipamento de aventura|Servi[çc]o|Catalisador|Item m[áa]gico|Arma|Armadura|Escudo|Consum[íi]vel|Acess[óo]rio|Componente';
const RE_CAUDA_ITEM = new RegExp(`(${CATEGORIAS_DE_ITEM})\\s*,\\s*T\\$\\s*([\\d.,]+)(?:\\s*,\\s*([\\d,.]+)\\s*espa[çc]o)?\\s*\\.`, 'gi');

/** Junta as linhas de layout num parágrafo único, desfazendo a hifenização de fim de linha. */
function achatarLinhas(linhas) {
  return linhas
    .join('\n')
    .replace(/-\s*\n\s*/g, '')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// A primeira frase do parágrafo é o nome do item — mas quando a abertura é de seção, a frase também
// é curta e terminaria virando item ("Mas Vectora tem um submundo — literalmente. ... Catalisador").
// Nome de item é substantivo próprio: não começa com conectivo nem estoura seis palavras.
const CONECTIVOS_INICIAIS =
  /^(Mas|E|Ou|Além|Porém|Também|Então|Assim|Quando|Se|Como|Este|Esta|Estes|Estas|Esse|Essa|Esses|Essas|Todo|Toda|Todos|Todas|Não|Para|Com|Sem|Depois|Antes|Cada|Outro|Outra|Nem|Ainda) /i;

function nomeDeItemValido(nome) {
  const limpo = String(nome || '').trim();
  if (limpo.length < 2 || limpo.length > 60) return false;
  if (!/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(limpo)) return false;
  if (/\d|[!?:;]/.test(limpo)) return false;
  if (limpo.split(/\s+/).length > 6) return false;
  if (CONECTIVOS_INICIAIS.test(limpo)) return false;
  return true;
}

/**
 * Extrai as entradas de loja de um texto já achatado. O nome é a **primeira frase** do trecho que
 * termina na cauda — exatamente como o livro imprime —, e a descrição é o resto.
 * @returns {Array<{nome:string, categoria:string, preco:string, espaco:string|null, descricao:string, prova:string}>}
 */
function entradasDeLoja(texto) {
  const marcas = [];
  RE_CAUDA_ITEM.lastIndex = 0;
  let m;
  while ((m = RE_CAUDA_ITEM.exec(texto))) {
    marcas.push({ inicio: m.index, fim: RE_CAUDA_ITEM.lastIndex, categoria: m[1], preco: m[2], espaco: m[3] || null, prova: m[0] });
  }
  const saida = [];
  let cursor = 0;
  for (const marca of marcas) {
    const corpo = texto.slice(cursor, marca.inicio).trim();
    cursor = marca.fim;
    if (corpo.length < 3) continue;
    const nome = corpo.match(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ][^.]{1,60})\.\s/);
    if (!nome || !nomeDeItemValido(nome[1])) continue;
    saida.push({ nome: nome[1].trim(), categoria: marca.categoria, preco: marca.preco, espaco: marca.espaco, descricao: corpo.slice(nome[0].length).trim(), prova: marca.prova });
  }
  return saida;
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

  // Entrada de loja em prosa: `Mapa Planar. Este pergaminho ... Catalisador, T$ 300, 0,5 espaço.`
  // A categoria do item é o que separa item de valor solto — sem ela, "Recompensa pequena (em
  // torno de T$3.000)" passaria por item, e não é: é prêmio de aventura.
  const textoPlano = achatarLinhas(limpas);
  const entradas = entradasDeLoja(textoPlano);
  if (entradas.length) {
    return {
      pagina: pg.pagina,
      classe: 'ENTRADA_DE_LOJA',
      itens: entradas.length,
      prova: entradas[0].prova + (entradas.length > 1 ? ` (+${entradas.length - 1})` : '')
    };
  }

  // Tabela de itens: cabeçalho de coluna com `Preço` e `Dano`/`Proteção` na mesma página. Aqui o
  // item existe e o defeito é do extrator de tabela.
  const temPrecoNoCabecalho = limpas.some((l, i) => /\bpre[çc]o\b/i.test(l) && i < 60);
  const temAtributoNoCabecalho = limpas.some((l, i) => i < 60 && RE_COLUNA.test(l));
  const comValor = limpas.filter((l) => l && RE_VALOR_TO.test(l));
  if (temPrecoNoCabecalho && temAtributoNoCabecalho && comValor.length >= 3) {
    return { pagina: pg.pagina, classe: 'TABELA_DE_ARMAS', valores_em_to: comValor.length, prova: comValor.slice(0, 6).join(' ⏎ ').slice(0, 400) };
  }

  // Valores em TO sem nome nem categoria: prêmio, tesouro, taxa. Não é item.
  if (comValor.length >= 3) return { pagina: pg.pagina, classe: 'VALORES_SOLTOS', prova: comValor.slice(0, 6).join(' ⏎ ').slice(0, 400) };

  const emProsa = limpas.find((l) => RE_PRECO_VALOR.test(l));
  if (emProsa) return { pagina: pg.pagina, classe: 'PRECO_EM_PROSA', prova: emProsa.slice(0, 300) };

  return null;
}

/** Varre um material inteiro e devolve o veredito da varredura. */
function varrerMaterial(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const achados = [];
  for (const pg of paginas) {
    const ev = classificarPagina(pg);
    // Preço em prosa e valor solto (prêmio, tesouro, taxa) não são item: ficam fora dos achados.
    if (ev && ev.classe !== 'PRECO_EM_PROSA' && ev.classe !== 'VALORES_SOLTOS') achados.push(ev);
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

/**
 * Materiais do escopo D2 (tudo menos `FORA_DE_ESCOPO`). A varredura cobre o escopo inteiro, não só
 * os pendentes: o relatório é a prova de ausência de cada material, e um relatório que só lista
 * quem estava pendente hoje apaga a prova de quem foi declarado ausente ontem.
 */
function materiaisDoEscopo() {
  if (!fs.existsSync(VEREDITOS_PATH)) throw new Error('catalogo/vereditos.json ausente: rode `npm run vereditos` primeiro.');
  const dados = JSON.parse(fs.readFileSync(VEREDITOS_PATH, 'utf8'));
  const lista = Array.isArray(dados.materiais) ? dados.materiais : dados.linhas || [];
  return lista.filter((m) => m?.tipos?.itens?.veredito !== 'FORA_DE_ESCOPO').map((m) => m.id);
}

/** Só os pendentes — recorte de diagnóstico, não gera relatório utilizável por `vereditos.js`. */
function materiaisPendentes() {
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
  l.push(`| ENTRADA_DE_LOJA | ${resultado.totais.ENTRADA_DE_LOJA || 0} | item em prosa com categoria e preço (\`Catalisador, T$ 300\`) |`);
  l.push(`| TABELA_DE_ARMAS | ${resultado.totais.TABELA_DE_ARMAS || 0} | cabeçalho com Preço + Dano/Proteção e três valores: tabela de itens |`);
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
    else if (argv[i] === '--pendentes') o.pendentes = true;
  }
  return o;
}

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  let alvos = opcoes.pendentes ? materiaisPendentes() : materiaisDoEscopo();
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

module.exports = { classificarPagina, varrerMaterial, linhaDeFicha, entradasDeLoja, achatarLinhas, nomeDeItemValido };
