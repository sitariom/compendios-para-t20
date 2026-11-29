#!/usr/bin/env node
/**
 * Validador Geral de Conformidade: Tormenta 20 FAQ 1.2 (PUB-FAQ-123)
 */

const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isVerifiedIconPath } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'faq-123');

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
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — TORMENTA 20 FAQ 1.2 (PUB-FAQ-123)');
  console.log('================================================================================\n');

  const dDb = new ClassicLevel(path.join(PUB_DIR, 'pub-faq-123-diarios'), { valueEncoding: 'json' });
  await dDb.open();
  const journal = await dDb.get('!journal!pubFaq123Diario1').catch(() => null);
  assert(Boolean(journal), 'JournalEntry pubFaq123Diario1 presente');
  if (journal) {
    assert(journal.ownership?.default === -1, 'JournalEntry com ownership.default === -1');
    assert(isVerifiedIconPath(journal.img), `JournalEntry imagem verificada: ${journal.img}`);
  }

  let pageCount = 0;
  for await (const [k, v] of dDb.iterator({ gte: '!journal.pages!pubFaq123Diario1.', lte: '!journal.pages!pubFaq123Diario1.\uffff' })) {
    pageCount++;
    assert(/^[a-zA-Z0-9]{16}$/.test(v._id), `Página ${v.name} ID 16 chars (${v._id})`);
    assert(!String(v.text?.content || '').includes('simoesfsa@gmail.com'), `Página ${v.name} sem marca d'água pessoal`);
    assert(String(v.text?.content || '').length > 100, `Página ${v.name} possui conteúdo substantivo`);
  }
  await dDb.close();
  assert(pageCount === 10, `JournalEntry com 10 capítulos/páginas (obtido: ${pageCount})`);
  console.log(`  ✓ Diário validado (${pageCount} capítulos).`);

  const mDb = new ClassicLevel(path.join(PUB_DIR, 'pub-faq-123-macros'), { valueEncoding: 'json' });
  await mDb.open();
  const mac = await mDb.get('!macros!pubFaq123Macro01').catch(() => null);
  await mDb.close();
  assert(Boolean(mac), 'Macro pubFaq123Macro01 presente');
  if (mac) {
    assert(isVerifiedIconPath(mac.img), `Macro imagem verificada: ${mac.img}`);
    assert(mac.command.includes('DialogV2') && mac.command.includes('new Dialog'), 'Macro suporta Foundry v12–v14');
  }
  console.log('  ✓ Macro validada.');

  console.log(`\n================================================================================`);
  console.log(`Total de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) process.exit(1);
  console.log('🎉 100% DE APROVAÇÃO EM TORMENTA 20 FAQ 1.2 (PUB-FAQ-123)!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
