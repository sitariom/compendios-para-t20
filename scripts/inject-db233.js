#!/usr/bin/env node
/**
 * Orquestrador Mestre da Dragão Brasil #233 (DB-0233)
 */

const { injectThreats } = require('./inject-db233-threats');
const { injectItems } = require('./inject-db233-items');
const { injectJournals } = require('./inject-db233-journals');
const { injectTables } = require('./inject-db233-tables');

async function runAll() {
  console.log('================================================================================');
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DA DRAGÃO BRASIL #233 (DB-0233)');
  console.log('================================================================================');

  await injectThreats();
  await injectItems();
  await injectJournals();
  await injectTables();

  console.log('================================================================================');
  console.log('🎉 INJEÇÃO DA DB #233 CONCLUÍDA NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('================================================================================\n');
}

if (require.main === module) {
  runAll().catch((err) => {
    console.error('❌ Falha na injeção DB #233:', err);
    process.exit(1);
  });
}

module.exports = { runAll };
