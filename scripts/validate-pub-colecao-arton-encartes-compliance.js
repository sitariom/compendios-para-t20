#!/usr/bin/env node
/**
 * Validador Geral de Conformidade: Coleção Arton — Encartes (PUB-COLECAO-ARTON-ENCARTES)
 */

const path = require('path');
const { ClassicLevel } = require('classic-level');
const { isVerifiedIconPath } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'colecao-arton-encartes');

const ACTOR_IDS = ['JXiITgEfK6d7L7fw', 'arEC9ghmprJ6VMhR', 'lmZnrFbOJLNpTflR', 'sjv7gBGpUd8gTlXa'];
const CONSUMABLE_IDS = [
  'S7H1tzpMy3rRwUJ0', '27SYpe5hVypaJkNN', 'qao6mSSNJkGzBbts', 'Vx8uenRWQ1woKlPt',
  'H4MGaPbzlPCO45nJ', 'fqeh9UZHBIxikzK9', '8W86r0JoJbqXo3KV', 'BstDI4Arm9IhFItt',
  'jHGWkW6xIodNddSm', 'QK2NoWkYVVt9LXpu', 'D3d44x5IQyLP5tFw'
];
const ALL_PURGED_ITEM_IDS = [...CONSUMABLE_IDS, '77CAlj6vSwNj19TQ'];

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
  console.log('🛡️  VALIDAÇÃO GERAL — COLEÇÃO ARTON: ENCARTES (PUB-COLECAO-ARTON-ENCARTES)');
  console.log('================================================================================\n');

  // 1. Garantir zero resíduos nos packs legados raiz
  const legActors = new ClassicLevel(path.join(ROOT_DIR, 'packs', 'Ameacas_T20'), { valueEncoding: 'json' });
  await legActors.open();
  for (const id of ACTOR_IDS) {
    const leftover = await legActors.get(`!actors!${id}`).catch(() => null);
    assert(!leftover, `Ameacas_T20 livre da cópia legada ${id}`);
  }
  await legActors.close();

  const legItems = new ClassicLevel(path.join(ROOT_DIR, 'packs', 'Itens_T20'), { valueEncoding: 'json' });
  await legItems.open();
  for (const id of ALL_PURGED_ITEM_IDS) {
    const leftover = await legItems.get(`!items!${id}`).catch(() => null);
    assert(!leftover, `Itens_T20 livre da cópia legada ${id}`);
  }
  await legItems.close();

  // 2. Validar 4 atores revalidados
  const actorsDb = new ClassicLevel(path.join(PUB_DIR, 'pub-col-arton-ameacas'), { valueEncoding: 'json' });
  await actorsDb.open();
  const seenTokens = new Set();
  for (const id of ACTOR_IDS) {
    const doc = await actorsDb.get(`!actors!${id}`).catch(() => null);
    assert(Boolean(doc), `Ator ${id} presente em pub-col-arton-ameacas`);
    if (!doc) continue;
    assert(isVerifiedIconPath(doc.img), `${doc.name} img verificada: ${doc.img}`);
    assert(doc.prototypeToken?.texture?.src?.endsWith('.png'), `${doc.name} token PNG 2MTT`);
    assert(!seenTokens.has(doc.prototypeToken?.texture?.src), `${doc.name} possui token distinto (${doc.prototypeToken?.texture?.src})`);
    seenTokens.add(doc.prototypeToken?.texture?.src);
    assert(Object.keys(doc.system?.pericias || {}).length === 34, `${doc.name} com 34/34 perícias`);
    assert(doc.system?.pericias?.nobr?.atributo === 'int', `${doc.name} nobr=int`);
    assert(doc.system?.attributes?.defesa?.base + doc.system?.atributos?.des?.value === doc.system?.attributes?.defesa?.value, `${doc.name} defesa.base coerente`);

    let subCount = 0;
    let hasCouroBatidoRef = false;
    for await (const [, sub] of actorsDb.iterator({ gte: `!actors.items!${id}.`, lte: `!actors.items!${id}.\uffff` })) {
      subCount++;
      assert(isVerifiedIconPath(sub.img), `${doc.name} subitem "${sub.name}" ícone verificado (${sub.img})`);
      if (sub.type === 'equipamento') {
        assert(sub.system?.equipado === false, `${doc.name} "${sub.name}" equipado=false`);
      }
      if (sub.name === 'Couro Batido Reforçado') hasCouroBatidoRef = true;
    }
    if (id === 'JXiITgEfK6d7L7fw') {
      assert(hasCouroBatidoRef, 'Shatrur possui Couro Batido Reforçado instanciado');
    }
    console.log(`  ✓ Ator "${doc.name}" (${id}) validado com ${subCount} subitens.`);
  }
  await actorsDb.close();

  // 3. Validar 11 consumíveis do Empório Purpúrea
  const itemsDb = new ClassicLevel(path.join(PUB_DIR, 'pub-col-arton-consumiveis'), { valueEncoding: 'json' });
  await itemsDb.open();
  let itemCount = 0;
  for (const id of CONSUMABLE_IDS) {
    const it = await itemsDb.get(`!items!${id}`).catch(() => null);
    assert(Boolean(it), `Consumível ${id} presente em pub-col-arton-consumiveis`);
    if (!it) continue;
    itemCount++;
    assert(isVerifiedIconPath(it.img), `${it.name} ícone verificado (${it.img})`);
    assert(it.system?.ativacao?.custo === 0, `${it.name} ativacao.custo === 0`);
    if (['Vx8uenRWQ1woKlPt', 'H4MGaPbzlPCO45nJ', 'fqeh9UZHBIxikzK9'].includes(id)) {
      assert((it.system?.rolls || []).length > 0, `${it.name} possui rolagem de PM`);
    }
    if (['S7H1tzpMy3rRwUJ0', '27SYpe5hVypaJkNN', 'qao6mSSNJkGzBbts', '8W86r0JoJbqXo3KV', 'jHGWkW6xIodNddSm', 'QK2NoWkYVVt9LXpu', 'D3d44x5IQyLP5tFw'].includes(id)) {
      let effCount = 0;
      for await (const _ of itemsDb.iterator({ gte: `!items.effects!${id}.`, lte: `!items.effects!${id}.\uffff` })) effCount++;
      assert(effCount >= 1, `${it.name} possui ActiveEffect canônico`);
    }
  }
  assert(itemCount === 11, `Total de 11 consumíveis únicos do Empório Purpúrea (${itemCount})`);
  await itemsDb.close();
  console.log(`  ✓ Pack pub-col-arton-consumiveis validado (${itemCount}/11 consumíveis).`);

  // 4. Diário & Tabelas
  const dDb = new ClassicLevel(path.join(PUB_DIR, 'pub-col-arton-diarios'), { valueEncoding: 'json' });
  await dDb.open();
  const journal = await dDb.get('!journal!pubColArtDiario1').catch(() => null);
  let pCount = 0;
  for await (const _ of dDb.iterator({ gte: '!journal.pages!pubColArtDiario1.', lte: '!journal.pages!pubColArtDiario1.\uffff' })) pCount++;
  await dDb.close();
  assert(Boolean(journal) && pCount === 8, `Diário com 8 páginas (${pCount})`);
  console.log(`  ✓ Diário validado (${pCount} páginas).`);

  const tDb = new ClassicLevel(path.join(PUB_DIR, 'pub-col-arton-tabelas'), { valueEncoding: 'json' });
  await tDb.open();
  let tCount = 0;
  for await (const [k] of tDb.iterator()) if (k.startsWith('!tables!')) tCount++;
  await tDb.close();
  assert(tCount === 3, `3 tabelas de rolagem (${tCount})`);
  console.log(`  ✓ Tabelas validadas (${tCount} tabelas).`);

  console.log(`\nTotal de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) process.exit(1);
  console.log('🎉 100% APROVADO — PUB-COLECAO-ARTON-ENCARTES em conformidade total!');
}

run().catch(err => {
  console.error('❌ Erro fatal na validação:', err);
  process.exit(1);
});
