#!/usr/bin/env node
/**
 * Auditoria cruzada: fichas extraídas do PDF (scripts/extract-statblocks.py) contra o
 * acervo de atores legado já importado (`scripts/data/legado-atores.json`).
 *
 * Por que assim e não criando atores: o pack legado `Ameacas_T20` já tem 1.851 atores.
 * Recriar as mesmas criaturas a partir do PDF duplicaria o compêndio. O que falta é
 * PROVA de que os valores em tela batem com o livro — é o que este script mede:
 * nome → PV, Defesa e ND, com divergência listada linha por linha.
 *
 * Uso:
 *   node scripts/audit-statblocks-ameacas.js [--fichas scripts/data/statblocks-ameacas.json]
 *                                            [--out catalogo/relatorios/ameacas-fichas-auditoria]
 *
 * Não grava pack, não altera catálogo: só mede e escreve relatório.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function arg(nome, padrao) {
  const i = process.argv.indexOf(nome);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : padrao;
}

const fichasPath = path.resolve(ROOT, arg('--fichas', 'scripts/data/statblocks-ameacas.json'));
const outBase = path.resolve(ROOT, arg('--out', 'catalogo/relatorios/ameacas-fichas-auditoria'));

function normaliza(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function inteiro(texto, re) {
  const m = String(texto || '').match(re);
  return m ? Number(m[1]) : null;
}

const dados = JSON.parse(fs.readFileSync(fichasPath, 'utf8'));
const legado = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/data/legado-atores.json'), 'utf8')).atores;

const indice = new Map();
for (const [nome, valores] of Object.entries(legado)) {
  const chave = normaliza(nome);
  if (!indice.has(chave)) indice.set(chave, { nome, ...valores });
}

// A mesma criatura pode aparecer em duas colunas da mesma página; conta uma vez.
const vistas = new Set();
const unicas = [];
for (const ficha of dados.fichas) {
  const chave = `${ficha.pagina}|${normaliza(ficha.nome)}`;
  if (vistas.has(chave)) continue;
  vistas.add(chave);
  unicas.push(ficha);
}

const completas = unicas.filter((f) => !f.faltando.length);
const linhas = [];
let casaram = 0;
let pvOk = 0;
let defesaOk = 0;
let ndOk = 0;
let tudoOk = 0;

for (const ficha of completas) {
  const alvo = indice.get(normaliza(ficha.nome));
  if (!alvo) continue;
  casaram += 1;
  const pv = inteiro(ficha.texto, /Pontos de Vida\s+(\d+)/i);
  const defesa = inteiro(ficha.texto, /Defesa\s+(\d+)/i);
  const nd = String(ficha.nd || '').replace(/[^\d/]/g, '');
  const okPv = pv === alvo.pv;
  const okDefesa = defesa === alvo.defesa;
  const okNd = String(alvo.nd) === nd;
  if (okPv) pvOk += 1;
  if (okDefesa) defesaOk += 1;
  if (okNd) ndOk += 1;
  if (okPv && okDefesa && okNd) tudoOk += 1;
  else {
    linhas.push({
      pagina: ficha.pagina,
      nome: ficha.nome,
      pdf: { pv, defesa, nd },
      legado: { pv: alvo.pv, defesa: alvo.defesa, nd: String(alvo.nd) },
      diverge: [
        okPv ? null : 'PV',
        okDefesa ? null : 'Defesa',
        okNd ? null : 'ND'
      ].filter(Boolean)
    });
  }
}

const pct = (a, b) => (b === 0 ? '0%' : `${Math.round((a / b) * 100)}%`);
const resumo = {
  gerado_em: new Date().toISOString(),
  fichas_extraidas: dados.fichas.length,
  fichas_unicas: unicas.length,
  fichas_completas: completas.length,
  casaram_com_legado: casaram,
  pv_ok: pvOk,
  defesa_ok: defesaOk,
  nd_ok: ndOk,
  tudo_ok: tudoOk,
  divergencias: linhas.length
};

fs.mkdirSync(path.dirname(outBase), { recursive: true });
fs.writeFileSync(`${outBase}.json`, JSON.stringify({ resumo, divergencias: linhas }, null, 1), 'utf8');

const md = [
  '# Auditoria de fichas — Ameaças de Arton',
  '',
  `- **PDF:** \`${dados.resumo.pdf}\``,
  `- **Fichas recortadas do PDF:** ${resumo.fichas_extraidas} (${resumo.fichas_unicas} únicas, ${resumo.fichas_completas} com todos os campos)`,
  `- **Casadas por nome com o acervo legado:** ${resumo.casaram_com_legado}`,
  `- **PV conferem:** ${resumo.pv_ok} (${pct(resumo.pv_ok, resumo.casaram_com_legado)})`,
  `- **Defesa conferem:** ${resumo.defesa_ok} (${pct(resumo.defesa_ok, resumo.casaram_com_legado)})`,
  `- **ND conferem:** ${resumo.nd_ok} (${pct(resumo.nd_ok, resumo.casaram_com_legado)})`,
  `- **Tudo confere:** ${resumo.tudo_ok} (${pct(resumo.tudo_ok, resumo.casaram_com_legado)})`,
  '',
  '## Divergências para revisão',
  '',
  '| pág. | criatura | campo | PDF | legado |',
  '| --- | --- | --- | --- | --- |'
];
for (const linha of linhas) {
  for (const campo of linha.diverge) {
    const chave = campo === 'Defesa' ? 'defesa' : campo.toLowerCase();
    md.push(
      `| ${linha.pagina} | ${linha.nome} | ${campo} | ${linha.pdf[chave] ?? '—'} | ${linha.legado[chave] ?? '—'} |`
    );
  }
}
fs.writeFileSync(`${outBase}.md`, md.join('\n') + '\n', 'utf8');

console.log(JSON.stringify(resumo, null, 1));
console.log(`-> ${outBase}.json`);
console.log(`-> ${outBase}.md`);
