#!/usr/bin/env node
/**
 * Shared compliance validator for Fúlgor dos Deuses hierarchical editions (21..24).
 */
const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { ALL_SKILLS } = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');

async function validateEdition({ edition, actors = [], items = [], journalId, journalPages, tableId, tableResults, macroId }) {
  const basePack = path.join(ROOT_DIR, 'packs', 'revistas', 'revista-tormenta-20', 'fulgor-dos-deuses', `edicao-${edition}`);
  let totalChecks = 0;
  let totalErrors = 0;

  function assert(cond, msg) {
    totalChecks++;
    if (!cond) {
      console.error(`  ❌ ERRO: ${msg}`);
      totalErrors++;
    }
  }

  async function openPack(sub) {
    const db = new ClassicLevel(path.join(basePack, sub), { valueEncoding: 'json' });
    await db.open();
    return db;
  }

  const aDb = await openPack(`rt20-0${edition}-ameacas`);
  for (const r of actors) {
    const doc = await aDb.get(`!actors!${r.id}`);
    assert(doc && doc.name === r.name, `Ator "${r.name}" encontrado`);
    assert(String(doc.system?.attributes?.nd) === r.nd, `ND ${r.nd} em ${r.name}`);
    assert(doc.system?.tracos?.tamanho === r.tamanho, `Tamanho ${r.tamanho} em ${r.name}`);
    assert(doc.system?.attributes?.pv?.max === r.pv, `PV ${r.pv} em ${r.name}`);
    const def = doc.system?.attributes?.defesa;
    const des = doc.system?.atributos?.des?.value || 0;
    assert(def?.value === r.def && def.base + des === def.value, `Defesa ${r.def} coerente em ${r.name}`);
    assert(Object.keys(doc.system?.pericias || {}).length >= ALL_SKILLS.length, `>= 34 perícias em ${r.name}`);
    const tok = doc.prototypeToken?.texture?.src || '';
    assert(tok.endsWith(r.token) && fs.existsSync(path.join(ROOT_DIR, tok.replace('modules/compendios-para-t20/', ''))), `Token ${r.token} válido`);
    const subs = [];
    for (const iid of (doc.items || [])) subs.push(await aDb.get(`!actors.items!${r.id}.${iid}`));
    const subNames = subs.map(s => s.name);
    for (const p of (r.powers || [])) assert(subNames.includes(p), `Poder "${p}" em ${r.name}`);
    for (const s of (r.spells || [])) assert(subs.some(it => it.name === s && it.type === 'magia'), `Magia "${s}" em ${r.name}`);
  }
  await aDb.close();

  for (const it of items) {
    const iDb = await openPack(it.pack);
    const doc = await iDb.get(`!items!${it.id}`);
    assert(doc && doc.type === it.type && doc.name === it.name, `Item "${it.name}" válido`);
    await iDb.close();
  }

  const jDb = await openPack(`rt20-0${edition}-diarios`);
  const jDoc = await jDb.get(`!journal!${journalId}`);
  assert(jDoc && Array.isArray(jDoc.pages) && jDoc.pages.length === journalPages, `Diário com ${journalPages} páginas`);
  for (const pid of jDoc.pages) {
    const p = await jDb.get(`!journal.pages!${journalId}.${pid}`);
    assert(p && p.ownership?.default === -1 && p.text?.content, `Página "${p?.name}" válida`);
  }
  await jDb.close();

  const tDb = await openPack(`rt20-0${edition}-tabelas`);
  const tDoc = await tDb.get(`!tables!${tableId}`);
  assert(tDoc && Array.isArray(tDoc.results) && tDoc.results.length === tableResults, `Tabela com ${tableResults} resultados`);
  for (const rid of tDoc.results) {
    const res = await tDb.get(`!tables.results!${tableId}.${rid}`);
    assert(res && res.name && res.description, `Resultado "${res?.name}" válido`);
  }
  await tDb.close();

  const mDb = await openPack(`rt20-0${edition}-macros`);
  const mDoc = await mDb.get(`!macros!${macroId}`);
  assert(mDoc && mDoc.type === 'script' && mDoc.command.includes('DialogV2'), `Macro Edição ${edition} válida`);
  await mDb.close();

  console.log(`\n================================================================================`);
  console.log(`Validação RT20 #${edition} concluída: ${totalChecks} checagens | ${totalErrors} erros`);
  console.log(`================================================================================`);
  if (totalErrors > 0) process.exit(1);
}

module.exports = { validateEdition };
