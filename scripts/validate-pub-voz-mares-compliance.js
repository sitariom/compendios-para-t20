#!/usr/bin/env node
/**
 * Validador Geral de Conformidade: A Voz das Marés (PUB-VOZ-DAS-MARES)
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isVerifiedIconPath } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'a-voz-das-mares');

const LEGACY_IDS = [
  '2BmrArallXxZUgPR', '4G73juhBKoLBCKaD', 'NwYa6TWEc2vbjkZs', 'Og81NruQOj2Z0Huo',
  'ZLEu4zaPuBFhLFj7', 'ibK1Kdj9vZTj7q9N', 'vSx6ZihEZ6Aw8OT8', 'wcLwUURAQA1o8akm'
];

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
  console.log('🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — A VOZ DAS MARÉS (PUB-VOZ-DAS-MARES)');
  console.log('================================================================================\n');

  // 1. Verificar zero duplicatas em Ameacas_T20
  const legDb = new ClassicLevel(path.join(ROOT_DIR, 'packs', 'Ameacas_T20'), { valueEncoding: 'json' });
  await legDb.open();
  for (const id of LEGACY_IDS) {
    const leftover = await legDb.get(`!actors!${id}`).catch(() => null);
    assert(!leftover, `Ameacas_T20 não deve conter cópia legado residual de ${id}`);
  }
  await legDb.close();

  // 2. Validar Atores e Perigo em pub-voz-mares-ameacas
  const actorsDb = new ClassicLevel(path.join(PUB_DIR, 'pub-voz-mares-ameacas'), { valueEncoding: 'json' });
  await actorsDb.open();
  const expectedActors = [
    ...LEGACY_IDS,
    'pubVozMangueND01'
  ];
  for (const id of expectedActors) {
    const doc = await actorsDb.get(`!actors!${id}`).catch(() => null);
    assert(Boolean(doc), `Ator ${id} presente em pub-voz-mares-ameacas`);
    if (!doc) continue;
    assert(/^[a-zA-Z0-9]{16}$/.test(doc._id), `ID 16 chars em ${doc.name}`);
    assert(!String(doc.img).includes('mystery-man'), `${doc.name} sem mystery-man.svg`);
    assert(isVerifiedIconPath(doc.img), `${doc.name} imagem verificada: ${doc.img}`);

    if (doc.type === 'npc') {
      assert(doc.prototypeToken?.texture?.src?.endsWith('.png'), `${doc.name} usa token 2MTT PNG`);
      assert(Object.keys(doc.system?.pericias || {}).length === 34, `${doc.name} tem 34/34 perícias`);
      assert(doc.system?.pericias?.nobr?.atributo === 'int', `${doc.name} nobr=int`);
      assert(doc.system?.attributes?.defesa?.base + doc.system?.atributos?.des?.value === doc.system?.attributes?.defesa?.value, `${doc.name} defesa.base coerente`);
      if (doc._id === '4G73juhBKoLBCKaD') {
        assert(doc.system?.atributos?.int?.value === -5, 'Lacedon Lacerado tem Int=-5 (Int —)');
      }
    }

    let subCount = 0;
    for await (const [, sub] of actorsDb.iterator({ gte: `!actors.items!${id}.`, lte: `!actors.items!${id}.\uffff` })) {
      subCount++;
      assert(isVerifiedIconPath(sub.img), `Subitem "${sub.name}" de ${doc.name} com ícone verificado (${sub.img})`);
      if (sub.type === 'equipamento') {
        assert(sub.system?.equipado === false, `Equipamento "${sub.name}" em ${doc.name} com equipado=false`);
      }
    }
    if (doc.type === 'npc') {
      assert(subCount > 0, `${doc.name} possui subdocumentos em !actors.items!`);
    } else if (doc.type === 'hazard') {
      assert(Boolean(doc.system?.detalhes?.goal && doc.system?.detalhes?.actions), `${doc.name} possui goal/actions de Perigo Complexo`);
    }
    console.log(`  ✓ "${doc.name}" validado (${subCount} subitens).`);
  }
  await actorsDb.close();

  // 3. Validar packs de itens
  for (const [packName, minDocs] of [
    ['pub-voz-mares-armas', 4],
    ['pub-voz-mares-equipamentos', 5],
    ['pub-voz-mares-consumiveis', 4],
    ['pub-voz-mares-tesouros', 2]
  ]) {
    const db = new ClassicLevel(path.join(PUB_DIR, packName), { valueEncoding: 'json' });
    await db.open();
    let count = 0;
    for await (const [k, v] of db.iterator()) {
      if (!k.startsWith('!items!')) continue;
      count++;
      assert(/^[a-zA-Z0-9]{16}$/.test(v._id), `${packName} -> ${v.name} ID 16 chars`);
      assert(isVerifiedIconPath(v.img), `${packName} -> ${v.name} ícone verificado (${v.img})`);
    }
    assert(count >= minDocs, `${packName} tem ${count} >= ${minDocs} itens`);
    await db.close();
    console.log(`  ✓ Pack ${packName} validado (${count} itens).`);
  }

  // 4. Diário, Tabelas e Macro
  const dDb = new ClassicLevel(path.join(PUB_DIR, 'pub-voz-mares-diarios'), { valueEncoding: 'json' });
  await dDb.open();
  const journal = await dDb.get('!journal!pubVozDiarioMain').catch(() => null);
  let pCount = 0;
  for await (const _ of dDb.iterator({ gte: '!journal.pages!pubVozDiarioMain.', lte: '!journal.pages!pubVozDiarioMain.\uffff' })) pCount++;
  await dDb.close();
  assert(Boolean(journal) && journal.ownership?.default === -1 && pCount === 6, `Diário com 6 páginas e ownership=-1`);
  console.log(`  ✓ Diário validado (${pCount} páginas).`);

  const tDb = new ClassicLevel(path.join(PUB_DIR, 'pub-voz-mares-tabelas'), { valueEncoding: 'json' });
  await tDb.open();
  let tCount = 0;
  for await (const [k] of tDb.iterator()) if (k.startsWith('!tables!')) tCount++;
  await tDb.close();
  assert(tCount === 3, `3 RollTables presentes (encontradas: ${tCount})`);
  console.log(`  ✓ Tabelas validadas (${tCount}).`);

  const mDb = new ClassicLevel(path.join(PUB_DIR, 'pub-voz-mares-macros'), { valueEncoding: 'json' });
  await mDb.open();
  const mac = await mDb.get('!macros!pubVozMacroTrack').catch(() => null);
  await mDb.close();
  assert(Boolean(mac) && isVerifiedIconPath(mac.img), 'Macro presente e ícone verificado');
  console.log(`  ✓ Macro validada.`);

  console.log(`\n================================================================================`);
  console.log(`Total de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) process.exit(1);
  console.log('🎉 100% DE APROVAÇÃO EM A VOZ DAS MARÉS (PUB-VOZ-DAS-MARES)!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
