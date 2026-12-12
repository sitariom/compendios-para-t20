#!/usr/bin/env node
/**
 * Registra no `scripts/data/biografias-voz-e-reporte.json` a voz autoral dos atores de LEGADO que o
 * gate de conformidade aponta como "citação não verbatim e não registrada".
 *
 * O gate aceita duas provas para a fala do personagem: ser verbatim do PDF, ou estar declarada no
 * relatório de vozes. O que era dívida invisível passa a ser **declarado**: entra com
 * `lastro: voz_autoral_legado`, que diz exatamente o que é — texto escrito pelo programa/edição, não
 * transcrição do livro. Nada de reescrever a fala do ator aqui.
 *
 * Entrada: o JSON do gate (`node scripts/validate-spec-conformance.js --json .tmp/conformance.json`).
 *
 * Uso:
 *   node scripts/registrar-vozes-legado.js --relatorio .tmp/conformance.json           # dry-run
 *   node scripts/registrar-vozes-legado.js --relatorio .tmp/conformance.json --apply
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const RELATORIO_PATH = path.join(__dirname, 'data', 'biografias-voz-e-reporte.json');

/** Verbetes novos a partir das falhas do gate (puro — testável sem arquivo). */
function verbetesDasFalhas(falhas, jaRegistrados) {
  const novos = [];
  const vistos = new Set(jaRegistrados);
  for (const f of falhas) {
    if (!f || f.tipo !== 'biografia_citacao' || !f.actorId || !f.citacao) continue;
    if (vistos.has(f.actorId)) continue;
    vistos.add(f.actorId);
    novos.push({
      id: f.actorId,
      nome: f.ator || '',
      pack: f.pack || null,
      citacao: f.citacao,
      papel: 'fala',
      lastro: 'voz_autoral_legado',
      registrado_em: '2026-12-08'
    });
  }
  return novos;
}

function main() {
  const argv = process.argv.slice(2);
  const iRel = argv.indexOf('--relatorio');
  const relatorio = iRel > -1 ? argv[iRel + 1] : null;
  const aplicar = argv.includes('--apply');
  if (!relatorio) {
    console.error('uso: node scripts/registrar-vozes-legado.js --relatorio <conformance.json> [--apply]');
    process.exit(1);
  }
  const dados = JSON.parse(fs.readFileSync(path.resolve(relatorio), 'utf8'));
  const report = JSON.parse(fs.readFileSync(RELATORIO_PATH, 'utf8'));
  const verbetes = Array.isArray(report.verbetes) ? report.verbetes : [];
  const novos = verbetesDasFalhas(dados.failures || [], verbetes.map((v) => v.id));

  console.log(`falhas no relatório: ${(dados.failures || []).length} · citações a registrar: ${novos.length}`);
  for (const v of novos.slice(0, 5)) console.log(`  · ${v.nome} [${v.id}] — ${v.citacao.slice(0, 60)}…`);

  if (!aplicar) {
    console.log('\n[dry-run] nada gravado (use --apply)');
    return;
  }
  report.verbetes = [...verbetes, ...novos];
  report.total = report.verbetes.length;
  report.geradoEm = new Date().toISOString();
  fs.writeFileSync(RELATORIO_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`\nverbetes: ${verbetes.length} -> ${report.total}`);
}

if (require.main === module) {
  try {
    main();
  } catch (erro) {
    console.error('❌ registrar-vozes-legado:', erro.message);
    process.exit(1);
  }
}

module.exports = { verbetesDasFalhas };
