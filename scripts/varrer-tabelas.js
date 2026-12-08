#!/usr/bin/env node
/**
 * Varredura dirigida das páginas que a triagem marcou como "tabela" mas não têm estrutura.
 *
 * A triagem (`catalogo/triagem.json`) distingue `paginas_marcadas` (alguma página manda rolar dado)
 * de `paginas_com_estrutura` (entradas numeradas contíguas). Quando o marcador existe e a estrutura
 * não, o veredito fica `PENDENTE` — honesto, mas sem prova de nada. Este script produz essa prova:
 * para cada página marcada ele mostra **o que está lá**, verbatim, e classifica em três casos:
 *
 *   TABELA          — a regra completa casa: dado + entradas 1..N com N = face. Se aparecer aqui e o
 *                     pack não tem tabela, o defeito é do extrator (`FALHA_EXTRATOR`).
 *   LISTA_PARCIAL   — há entradas numeradas, mas a contagem não fecha com a face ou a sequência
 *                     quebra: tabela partida entre páginas, ou lista que não é de rolagem.
 *   PROSA           — a rolagem é instrução em texto corrido, sem nenhuma entrada numerada. Não há
 *                     tabela impressa para copiar; é o caso que sustenta `AUSENTE_NA_FONTE`.
 *
 * Nada é decidido aqui: o script não grava pack nem veredito. Ele entrega a evidência por material
 * (`catalogo/varrer-tabelas.{json,md}`) para a decisão ser tomada olhando o PDF, não o palpite.
 *
 * Uso:
 *   node scripts/varrer-tabelas.js                 # varre os materiais com marcador
 *   node scripts/varrer-tabelas.js --material DB-0115
 *   node scripts/varrer-tabelas.js --limite 10
 */

const fs = require('fs');
const path = require('path');

const { lerExtracao, detectarTabelasNaPagina, entradaDaLinha } = require('./extrair-tabelas');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_DIR = path.join(ROOT, 'catalogo');
const TRIAGEM_PATH = path.join(CATALOGO_DIR, 'triagem.json');
const SAIDA_JSON = path.join(CATALOGO_DIR, 'varrer-tabelas.json');
const SAIDA_MD = path.join(CATALOGO_DIR, 'varrer-tabelas.md');

// Mesmos padrões do extrator: a varredura tem de olhar o que ele olha.
// Mesma régua do extrator: imperativo E infinitivo (`deve rolar 1d6`). Divergir aqui fazia a
// varredura declarar "sem tabela" num material cuja prosa usa o verbo "rolar" (DB #138 e #209
// ficavam PENDENTES por duas frases de tutorial).
const RE_ROLAGEM = /rol(?:e|ar|em)\s*1d(\d+)|1d(\d+)\s*(?:para|na tabela)/i;


/** Recorte verbatim em volta da instrução de rolagem, para a prova caber no relatório. */
function trechoDaProva(linhas, linhaRolagem, janela = 4) {
  const inicio = Math.max(0, linhaRolagem - 1);
  const fim = Math.min(linhas.length, linhaRolagem + janela + 1);
  return linhas
    .slice(inicio, fim)
    .map((l) => l.trim())
    .filter(Boolean)
    .join(' ⏎ ')
    .slice(0, 500);
}

/**
 * Classifica uma página marcada. Puro — recebe `{pagina, texto}` e devolve a evidência.
 * @returns {null | {pagina:number, classe:string, face:number|null, entradas:number[], prova:string}}
 */
function classificarPagina(pg) {
  const texto = String(pg?.texto || '');
  if (!RE_ROLAGEM.test(texto)) return null;

  const linhas = texto.split(/\r?\n/);
  const linhaRolagem = linhas.findIndex((l) => RE_ROLAGEM.test(l));
  const face = Number((RE_ROLAGEM.exec(texto) || [])[1] || (RE_ROLAGEM.exec(texto) || [])[2]) || null;

  const tabela = detectarTabelasNaPagina(pg);
  if (tabela.length) {
    return { pagina: pg.pagina, classe: 'TABELA', face, entradas: [1, tabela[0].itens.length], prova: trechoDaProva(linhas, linhaRolagem) };
  }

  // Entradas numeradas depois da rolagem (até 20 linhas: a lista pode começar depois de um parágrafo).
  const numeros = [];
  for (let i = linhaRolagem + 1; i < Math.min(linhas.length, linhaRolagem + 21); i++) {
    const marcador = entradaDaLinha(linhas[i]);
    if (marcador) numeros.push(marcador.numero);
  }
  const contigua = numeros.length > 0 && numeros.every((n, i) => n === i + 1);
  const classe = numeros.length >= 2 ? (contigua ? 'LISTA_PARCIAL' : 'LISTA_QUEBRADA') : 'PROSA';

  return {
    pagina: pg.pagina,
    classe,
    face,
    entradas: numeros,
    prova: trechoDaProva(linhas, linhaRolagem)
  };
}

function materiaisComMarcador(triagem) {
  const lista = Array.isArray(triagem.materiais)
    ? triagem.materiais
    : Object.entries(triagem.materiais || {}).map(([id, v]) => ({ material_id: id, ...v }));
  return lista.filter((m) => Number(m?.tabelas?.paginas_marcadas) > 0);
}

function varrerMaterial(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const achados = [];
  for (const pg of paginas) {
    const ev = classificarPagina(pg);
    if (ev) achados.push(ev);
  }
  return {
    material_id: materialId,
    paginas_lidas: paginas.length,
    paginas_marcadas: achados.length,
    classes: achados.reduce((acc, a) => ({ ...acc, [a.classe]: (acc[a.classe] || 0) + 1 }), {}),
    achados
  };
}

function relatorioMarkdown(resultado) {
  const linhas = [];
  linhas.push('# Varredura de tabelas — marcador da triagem vs. prova na página');
  linhas.push('');
  linhas.push(`Materiais varridos: **${resultado.materiais.length}** · páginas com instrução de rolagem: **${resultado.totais.paginas}**`);
  linhas.push('');
  linhas.push('| classe | páginas | significado |');
  linhas.push('| --- | ---: | --- |');
  linhas.push(`| TABELA | ${resultado.totais.TABELA || 0} | regra completa casa — se o pack não tem, o defeito é do extrator |`);
  linhas.push(`| LISTA_PARCIAL | ${resultado.totais.LISTA_PARCIAL || 0} | entradas 1..N contíguas, mas N ≠ face (tabela partida entre páginas) |`);
  linhas.push(`| LISTA_QUEBRADA | ${resultado.totais.LISTA_QUEBRADA || 0} | entradas numeradas fora de 1..N |`);
  linhas.push(`| PROSA | ${resultado.totais.PROSA || 0} | rolagem em texto corrido, sem tabela impressa |`);
  linhas.push('');
  const interessantes = resultado.materiais.filter((m) => m.classes.TABELA || m.classes.LISTA_PARCIAL || m.classes.LISTA_QUEBRADA);
  if (interessantes.length) {
    linhas.push('## Materiais com algo além de prosa');
    linhas.push('');
    for (const m of interessantes) {
      linhas.push(`### \`${m.material_id}\``);
      for (const a of m.achados.filter((x) => x.classe !== 'PROSA')) {
        linhas.push(`- **p. ${a.pagina}** — ${a.classe} · face ${a.face ?? '?'} · entradas [${a.entradas.join(', ')}]`);
        linhas.push(`  > ${a.prova}`);
      }
      linhas.push('');
    }
  }
  const prosa = resultado.materiais.filter((m) => m.classes.PROSA && !m.classes.TABELA && !m.classes.LISTA_PARCIAL && !m.classes.LISTA_QUEBRADA);
  linhas.push('## Só prosa (candidatos a `AUSENTE_NA_FONTE` com prova)');
  linhas.push('');
  for (const m of prosa) {
    const a = m.achados.find((x) => x.classe === 'PROSA');
    linhas.push(`- \`${m.material_id}\` — p. ${a.pagina}: ${a.prova.slice(0, 220)}`);
  }
  linhas.push('');
  return linhas.join('\n');
}

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--material' && argv[i + 1]) o.material = argv[++i];
    else if (argv[i] === '--limite' && argv[i + 1]) o.limite = Number(argv[++i]);
  }
  return o;
}

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(TRIAGEM_PATH)) throw new Error('catalogo/triagem.json ausente: rode `npm run triagem` primeiro.');

  let alvos = materiaisComMarcador(JSON.parse(fs.readFileSync(TRIAGEM_PATH, 'utf8')));
  if (opcoes.material) alvos = alvos.filter((m) => m.material_id === opcoes.material);
  if (opcoes.limite) alvos = alvos.slice(0, opcoes.limite);
  if (!alvos.length) {
    console.log('nenhum material com marcador de tabela');
    return;
  }

  const materiais = [];
  for (const { material_id } of alvos) {
    const r = varrerMaterial(material_id);
    if (r.paginas_marcadas === 0) continue;
    materiais.push(r);
    console.log(
      `${r.material_id}: ${r.paginas_marcadas} página(s) — ${Object.entries(r.classes).map(([k, v]) => `${k} ${v}`).join(' · ')}`
    );
  }

  const totais = {};
  for (const m of materiais) for (const [k, v] of Object.entries(m.classes)) totais[k] = (totais[k] || 0) + v;
  const resultado = {
    gerado_em: new Date().toISOString(),
    materiais: materiais,
    totais: { ...totais, paginas: materiais.reduce((s, m) => s + m.paginas_marcadas, 0) }
  };

  fs.writeFileSync(SAIDA_JSON, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
  fs.writeFileSync(SAIDA_MD, relatorioMarkdown(resultado) + '\n', 'utf8');
  console.log(`\n${materiais.length} material(is) · ${resultado.totais.paginas} página(s): ${JSON.stringify(totais)}`);
  console.log(`relatório: catalogo/varrer-tabelas.md`);
}

if (require.main === module) {
  try {
    main();
  } catch (erro) {
    console.error('❌ varrer-tabelas:', erro.message);
    process.exit(1);
  }
}

module.exports = { classificarPagina, materiaisComMarcador, trechoDaProva };
