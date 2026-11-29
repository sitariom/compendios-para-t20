#!/usr/bin/env node
/**
 * Validador Geral de Conformidade: Encartes Mundos dos Deuses (PUB-ENCARTES-MUNDOS-DOS-DEUSES)
 */

const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isVerifiedIconPath } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'encartes-mundos-deuses');

let checks = 0;
let errors = 0;

function assert(cond, msg) {
  checks++;
  if (!cond) {
    errors++;
    console.error(`  ❌ FALHA: ${msg}`);
  }
}

async function run() {
  console.log('================================================================================');
  console.log('🛡️  VALIDAÇÃO GERAL — ENCARTES MUNDOS DOS DEUSES (PUB-ENCARTES-MUNDOS-DOS-DEUSES)');
  console.log('================================================================================\n');

  const dDb = new ClassicLevel(path.join(PUB_DIR, 'pub-enc-deuses-diarios'), { valueEncoding: 'json' });
  await dDb.open();
  const journal = await dDb.get('!journal!pubEncDeusesJrn1').catch(() => null);
  let pageCount = 0;
  for await (const [, pg] of dDb.iterator({ gte: '!journal.pages!pubEncDeusesJrn1.', lte: '!journal.pages!pubEncDeusesJrn1.\uffff' })) {
    pageCount++;
    assert(/^[a-zA-Z0-9]{16}$/.test(pg._id), `Página ${pg.name} ID 16 chars`);
  }
  await dDb.close();
  assert(Boolean(journal) && journal.ownership?.default === -1, 'Diário com ownership=-1');
  assert(isVerifiedIconPath(journal?.img), 'Diário com ícone verificado');
  assert(pageCount === 21, `Diário com 21 páginas (${pageCount})`);
  console.log(`  ✓ Diário validado (${pageCount}/21 páginas).`);

  const tDb = new ClassicLevel(path.join(PUB_DIR, 'pub-enc-deuses-tabelas'), { valueEncoding: 'json' });
  await tDb.open();
  const tbl = await tDb.get('!tables!pubEncDeusesTab1').catch(() => null);
  let rCount = 0;
  for await (const [, r] of tDb.iterator({ gte: '!tables.results!pubEncDeusesTab1.', lte: '!tables.results!pubEncDeusesTab1.\uffff' })) {
    rCount++;
    assert(/^[a-zA-Z0-9]{16}$/.test(r._id), `Resultado ${r.name} ID 16 chars`);
  }
  await tDb.close();
  assert(Boolean(tbl) && rCount === 20, `Tabela com 20 Mundos Divinos (${rCount})`);
  console.log(`  ✓ Tabela validada (${rCount}/20 Mundos Divinos).`);

  console.log(`\nTotal de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) process.exit(1);
  console.log('🎉 100% APROVADO — PUB-ENCARTES-MUNDOS-DOS-DEUSES em conformidade total!');
}

run().catch(err => {
  console.error('❌ Erro fatal na validação:', err);
  process.exit(1);
});
