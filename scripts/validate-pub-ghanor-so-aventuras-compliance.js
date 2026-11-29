#!/usr/bin/env node
/**
 * Validador Geral de Conformidade: A Lenda de Ghanor — Só Aventuras (PUB-GHANOR-SO-AVENTURAS)
 */

const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isVerifiedIconPath } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'ghanor-so-aventuras');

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
  console.log('🛡️  VALIDAÇÃO GERAL — GHANOR: SÓ AVENTURAS (PUB-GHANOR-SO-AVENTURAS)');
  console.log('================================================================================\n');

  const actorsDb = new ClassicLevel(path.join(PUB_DIR, 'pub-gha-av-ameacas'), { valueEncoding: 'json' });
  await actorsDb.open();
  let npcCount = 0;
  let hazardCount = 0;
  for await (const [k, doc] of actorsDb.iterator()) {
    if (!k.startsWith('!actors!')) continue;
    assert(/^[a-zA-Z0-9]{16}$/.test(doc._id), `Ator ${doc.name} ID 16 chars`);
    assert(isVerifiedIconPath(doc.img), `Ator ${doc.name} imagem verificada: ${doc.img}`);
    if (doc.type === 'npc') {
      npcCount++;
      assert(doc.prototypeToken?.texture?.src?.endsWith('.png'), `${doc.name} token PNG 2MTT`);
      assert(Object.keys(doc.system?.pericias || {}).length === 34, `${doc.name} 34/34 perícias`);
      assert(doc.system?.pericias?.nobr?.atributo === 'int', `${doc.name} nobr=int`);
      assert(doc.system?.attributes?.defesa?.base + doc.system?.atributos?.des?.value === doc.system?.attributes?.defesa?.value, `${doc.name} defesa.base coerente`);
      for await (const [, sub] of actorsDb.iterator({ gte: `!actors.items!${doc._id}.`, lte: `!actors.items!${doc._id}.\uffff` })) {
        assert(isVerifiedIconPath(sub.img), `${doc.name} -> ${sub.name} ícone verificado (${sub.img})`);
        if (sub.type === 'equipamento') {
          assert(sub.system?.equipado === false, `${doc.name} -> ${sub.name} equipado=false`);
        }
      }
    } else if (doc.type === 'hazard') {
      hazardCount++;
      assert(Boolean(doc.system?.detalhes?.goal && doc.system?.detalhes?.actions), `${doc.name} goal/actions presentes`);
    }
  }
  await actorsDb.close();
  assert(npcCount === 22 && hazardCount === 5, `Esperado 22 NPCs e 5 Hazards (obtido ${npcCount} NPCs, ${hazardCount} Hazards)`);
  console.log(`  ✓ Pack pub-gha-av-ameacas validado (${npcCount} ameaças + ${hazardCount} perigos complexos).`);

  for (const [packName, expectedCount] of [
    ['pub-gha-av-armas', 4],
    ['pub-gha-av-equipamentos', 5],
    ['pub-gha-av-poderes', 7]
  ]) {
    const db = new ClassicLevel(path.join(PUB_DIR, packName), { valueEncoding: 'json' });
    await db.open();
    let count = 0;
    for await (const [k, it] of db.iterator()) {
      if (!k.startsWith('!items!')) continue;
      count++;
      assert(/^[a-zA-Z0-9]{16}$/.test(it._id), `${packName} -> ${it.name} ID 16 chars`);
      assert(isVerifiedIconPath(it.img), `${packName} -> ${it.name} ícone verificado`);
    }
    await db.close();
    assert(count === expectedCount, `${packName} tem ${expectedCount} itens (${count})`);
    console.log(`  ✓ Pack ${packName} validado (${count} itens).`);
  }

  const dDb = new ClassicLevel(path.join(PUB_DIR, 'pub-gha-av-diarios'), { valueEncoding: 'json' });
  await dDb.open();
  const journal = await dDb.get('!journal!pubGhaAvDiario01').catch(() => null);
  let pCount = 0;
  for await (const _ of dDb.iterator({ gte: '!journal.pages!pubGhaAvDiario01.', lte: '!journal.pages!pubGhaAvDiario01.\uffff' })) pCount++;
  await dDb.close();
  assert(Boolean(journal) && pCount === 6, `Diário com 6 páginas (${pCount})`);
  console.log(`  ✓ Diário validado (${pCount} páginas).`);

  const tDb = new ClassicLevel(path.join(PUB_DIR, 'pub-gha-av-tabelas'), { valueEncoding: 'json' });
  await tDb.open();
  let tCount = 0;
  for await (const [k] of tDb.iterator()) if (k.startsWith('!tables!')) tCount++;
  await tDb.close();
  assert(tCount === 3, `3 tabelas de rolagem (${tCount})`);
  console.log(`  ✓ Tabelas validadas (${tCount} tabelas).`);

  console.log(`\nTotal de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) process.exit(1);
  console.log('🎉 100% APROVADO — PUB-GHANOR-SO-AVENTURAS em conformidade total!');
}

run().catch(err => {
  console.error('❌ Erro fatal na validação:', err);
  process.exit(1);
});
