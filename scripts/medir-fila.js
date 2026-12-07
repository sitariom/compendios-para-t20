#!/usr/bin/env node
/**
 * Mede a fila de trabalho que sobrou, por material e por tipo, sem julgar veredito.
 *
 * Existe porque "PENDENTE" sozinho não diz se falta autoria mecânica ou edição humana. Para atores
 * a medida é o número de **fichas completas** que o parser de bloco consegue fechar (nome, tipo,
 * Defesa com Fort/Ref/Von, PV, atributos e ND — nada inferido). Para itens a medida é o número de
 * **páginas com cabeçalho de tabela de item** (`Preço`, `Dano`, `Arma`, `Armadura` isolados na
 * linha) ou com preço em valor — sinal de tabela de equipamento, que ainda exige leitura de
 * colunas.
 *
 * Nenhum veredito é alterado aqui: `scripts/vereditos.js` é quem decide. Este relatório só torna a
 * fila honesta — quantas fichas/páginas existem de fato em cada material pendente.
 *
 * Uso:
 *   node scripts/medir-fila.js            # grava catalogo/fila-medida.json + .md
 */

const fs = require('fs');
const path = require('path');

const { extrairBlocos } = require('./lib/statblock-parser');
const { lerExtracao } = require('./extrair-tabelas');

const ROOT = path.resolve(__dirname, '..');
const VEREDITOS = path.join(ROOT, 'catalogo/vereditos.json');

const RE_PRECO = /\bPre[çc]o\b|\bT\$\s*\d/;
const RE_ITEM = /\bDano\b|\bArma\b|\bArmadura\b|\bConsum[íi]vel\b|\bItem\b/i;
const RE_CABECALHO = /^\s*(Pre[çc]o|Dano|Arma|Armadura|Prote[çc][ãa]o)\s*$/i;
const RE_PRECO_VALOR = /(?:Pre[çc]o|T\$)\s*:?\s*(?:T\$)?\s*\d/;

/** Páginas que mostram tabela de item (cabeçalho de coluna ou preço com valor). */
function paginasDeItem(paginas) {
  const achadas = [];
  for (const pg of paginas || []) {
    const texto = String(pg.texto || '');
    if (!RE_PRECO.test(texto) || !RE_ITEM.test(texto)) continue;
    const linhas = texto.split(/\r?\n/).map((l) => l.trim());
    const cabecalhos = linhas.filter((l) => RE_CABECALHO.test(l)).length;
    const valor = RE_PRECO_VALOR.test(texto);
    if (cabecalhos || valor) achadas.push({ pagina: pg.pagina, cabecalhos, valor });
  }
  return achadas;
}

function medir() {
  const vereditos = JSON.parse(fs.readFileSync(VEREDITOS, 'utf8'));
  const materiais = [];
  const totais = { atores_fichas: 0, itens_paginas: 0, materiais_pendentes: 0 };

  for (const v of vereditos.materiais) {
    const pendentes = Object.entries(v.tipos)
      .filter(([, t]) => t.veredito === 'PENDENTE')
      .map(([tipo]) => tipo);
    if (!pendentes.length) continue;
    totais.materiais_pendentes++;

    const paginas = lerExtracao(v.id);
    const linha = { id: v.id, titulo: v.titulo, pendentes };

    if (pendentes.includes('atores') && paginas) {
      const { blocos, rejeitadas } = extrairBlocos(paginas);
      linha.atores = {
        fichas: blocos.length,
        rejeitadas: rejeitadas.length,
        paginas: blocos.map((b) => b.pagina)
      };
      totais.atores_fichas += blocos.length;
    }

    if (pendentes.includes('itens') && paginas) {
      const achadas = paginasDeItem(paginas);
      linha.itens = { paginas_com_tabela: achadas.length, paginas: achadas.map((a) => a.pagina) };
      totais.itens_paginas += achadas.length;
    }

    materiais.push(linha);
  }

  materiais.sort((a, b) => (b.atores?.fichas || 0) - (a.atores?.fichas || 0));
  return { gerado_em: new Date().toISOString(), totais, materiais };
}

function paraMarkdown(relatorio) {
  const { totais, materiais } = relatorio;
  const linhas = [
    '# Fila medida — o que falta, em números',
    '',
    `Materiais com pendência: **${totais.materiais_pendentes}** · fichas de ator parseáveis: **${totais.atores_fichas}** · páginas com tabela de item: **${totais.itens_paginas}**`,
    '',
    'Atores: ficha completa reconhecida pelo parser (nome, tipo, Defesa com Fort/Ref/Von, PV,',
    'atributos, ND). Itens: página com cabeçalho de tabela de item ou preço em valor — sinal de',
    'tabela de equipamento que ainda exige leitura de colunas.',
    '',
    '| material | pendentes | fichas de ator | páginas de item |',
    '| --- | --- | ---: | ---: |',
    ...materiais.map(
      (m) =>
        `| \`${m.id}\` | ${m.pendentes.join(', ')} | ${m.atores ? m.atores.fichas : '—'} | ${
          m.itens ? m.itens.paginas_com_tabela : '—'
        } |`
    ),
    ''
  ];
  return linhas.join('\n');
}

function main() {
  const relatorio = medir();
  fs.writeFileSync(path.join(ROOT, 'catalogo/fila-medida.json'), JSON.stringify(relatorio, null, 1) + '\n');
  fs.writeFileSync(path.join(ROOT, 'catalogo/fila-medida.md'), paraMarkdown(relatorio));
  console.log(
    `materiais pendentes: ${relatorio.totais.materiais_pendentes} | fichas de ator: ${relatorio.totais.atores_fichas} | páginas de item: ${relatorio.totais.itens_paginas}`
  );
}

if (require.main === module) main();

module.exports = { medir, paginasDeItem };
