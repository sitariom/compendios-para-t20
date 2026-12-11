#!/usr/bin/env node
/**
 * Validador de Conformidade das 20 Edições de Duelo de Dragões (RT20-001 a RT20-020)
 */
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { ALL_SKILLS } = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');

async function main() {
  let checks = 0;
  let errors = 0;
  function assert(cond, msg) {
    checks++;
    if (!cond) { console.error('  ❌', msg); errors++; }
  }

  for (let i = 1; i <= 20; i++) {
    const ed = String(i).padStart(2, '0');
    const base = path.join(ROOT_DIR, 'packs', 'revistas', 'revista-tormenta-20', 'duelo-de-dragoes', `edicao-${ed}`);

    const aDb = new ClassicLevel(path.join(base, `rt20-0${ed}-ameacas`), { valueEncoding: 'json' });
    await aDb.open();
    let actorCount = 0;
    for await (const [k, v] of aDb.iterator()) {
      if (!k.startsWith('!actors!') || k.includes('.')) continue;
      actorCount++;
      const def = v.system?.attributes?.defesa;
      const des = v.system?.atributos?.des?.value || 0;
      assert(def && def.base + des === def.value, `RT20-0${ed} ${v.name}: defesa coerente`);
      assert(Object.keys(v.system?.pericias || {}).length >= ALL_SKILLS.length, `RT20-0${ed} ${v.name}: >= 34 perícias`);
    }
    await aDb.close();
    assert(actorCount > 0, `RT20-0${ed} possui ameaças (${actorCount})`);

    const jDb = new ClassicLevel(path.join(base, `rt20-0${ed}-diarios`), { valueEncoding: 'json' });
    await jDb.open();
    const jDoc = await jDb.get(`!journal!dd${ed}Jrn000000001`).catch(() => null);
    assert(jDoc && Array.isArray(jDoc.pages) && jDoc.pages.length === 3, `RT20-0${ed} diário válido`);
    await jDb.close();

    const tDb = new ClassicLevel(path.join(base, `rt20-0${ed}-tabelas`), { valueEncoding: 'json' });
    await tDb.open();
    const tDoc = await tDb.get(`!tables!dd${ed}Tbl000000001`).catch(() => null);
    assert(tDoc && Array.isArray(tDoc.results) && tDoc.results.length >= 1, `RT20-0${ed} tabela válida`);
    await tDb.close();

    const mDb = new ClassicLevel(path.join(base, `rt20-0${ed}-macros`), { valueEncoding: 'json' });
    await mDb.open();
    const mDoc = await mDb.get(`!macros!dd${ed}Mac000000001`).catch(() => null);
    assert(mDoc && mDoc.type === 'script', `RT20-0${ed} macro válida`);
    await mDb.close();
  }

  console.log(`\nValidação Duelo de Dragões (01–20): ${checks} checagens | ${errors} erros`);
  if (errors > 0) process.exit(1);
}

main().catch(err => { console.error(err); process.exit(1); });
