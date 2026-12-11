#!/usr/bin/env node
/**
 * Validador Estrito e Canônico de Conformidade da
 * Revista Tormenta 20 — Fúlgor dos Deuses #33 (Visita à Memória)
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { ALL_SKILLS } = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');
const BASE_PACK = path.join(ROOT_DIR, 'packs', 'revistas', 'revista-tormenta-20', 'fulgor-dos-deuses', 'edicao-33');

let totalErrors = 0;
let totalChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (!condition) {
    console.error(`  ❌ ERRO: ${message}`);
    totalErrors++;
  }
}

async function openPack(subName) {
  const db = new ClassicLevel(path.join(BASE_PACK, subName), { valueEncoding: 'json' });
  await db.open();
  return db;
}

async function validateActors() {
  console.log('--- 1. Validando Ameaças & Perigos Complexos RT20 #33 ---');
  const db = await openPack('rt20-033-ameacas');

  const npcs = [
    {
      id: 'fld33ProboOrdemA',
      name: 'Probo',
      nd: '11',
      tamanho: 'med',
      pv: 550,
      pm: 58,
      def: 40,
      cd: 31,
      inic: 7,
      perc: 13,
      powers: ['Analisar Suspeito', 'Ler seus Direitos', 'Negar Recurso'],
      spells: ['Disfarce Ilusório', 'Dissipar Magia', 'Imobilizar', 'Silêncio'],
      token: 'probo.png'
    },
    {
      id: 'fld33KluncBarbar',
      name: 'Klunc, o Bárbaro',
      nd: '13',
      tamanho: 'grd',
      pv: 410,
      pm: 0,
      def: 42,
      cd: 35,
      inic: 11,
      perc: 13,
      powers: ['Amigo de Klunc', 'Klunc Mais Klunc', 'Klunc Não Morre', 'Klunc Quebra', 'Klunc Quase Ogro'],
      spells: [],
      token: 'klunc-o-barbaro.png'
    }
  ];

  for (const r of npcs) {
    const doc = await db.get(`!actors!${r.id}`);
    assert(doc && doc.name === r.name, `Ator "${r.name}" encontrado`);
    assert(String(doc.system?.attributes?.nd) === r.nd, `ND ${r.nd} em ${r.name}`);
    assert(doc.system?.tracos?.tamanho === r.tamanho, `Tamanho ${r.tamanho} em ${r.name}`);
    assert(doc.system?.attributes?.pv?.max === r.pv, `PV ${r.pv} em ${r.name}`);
    assert(doc.system?.attributes?.pm?.max === r.pm, `PM ${r.pm} em ${r.name}`);
    assert(doc.system?.attributes?.cd === r.cd, `CD ${r.cd} em ${r.name}`);

    const def = doc.system?.attributes?.defesa;
    const des = doc.system?.atributos?.des?.value || 0;
    assert(def?.value === r.def && def.base + des === def.value, `Defesa ${r.def} (${def?.base}+${des}) em ${r.name}`);
    assert(Object.keys(doc.system?.pericias || {}).length >= ALL_SKILLS.length, `>= 34 perícias em ${r.name}`);
    assert(doc.system?.pericias?.inic?.value === r.inic, `Iniciativa ${r.inic} em ${r.name}`);
    assert(doc.system?.pericias?.perc?.value === r.perc, `Percepção ${r.perc} em ${r.name}`);

    const tokenSrc = doc.prototypeToken?.texture?.src || '';
    assert(tokenSrc.endsWith(r.token) && fs.existsSync(path.join(ROOT_DIR, tokenSrc.replace('modules/compendios-para-t20/', ''))), `Token 2MTT ${r.token} válido`);

    const subs = [];
    for (const itemId of (doc.items || [])) {
      subs.push(await db.get(`!actors.items!${r.id}.${itemId}`));
    }
    const subNames = subs.map(i => i.name);
    for (const pName of r.powers) assert(subNames.includes(pName), `Poder "${pName}" em ${r.name}`);
    for (const sName of r.spells) {
      const sp = subs.find(i => i.name === sName && i.type === 'magia');
      assert(Boolean(sp), `Magia individual "${sName}" em ${r.name}`);
    }
  }

  for (const [hzId, hzName] of [
    ['fld33RuinaLembra', 'A Ruína que Lembra'],
    ['fld33SelvaPedraA', 'Selva de Pedra'],
    ['fld33TomosInfini', 'Tomos Infinitos'],
    ['fld33BatalhasHis', 'Batalhas Históricas']
  ]) {
    const hz = await db.get(`!actors!${hzId}`);
    assert(hz && hz.type === 'hazard' && String(hz.system?.attributes?.nd) === '13' && hz.name.includes(hzName), `Perigo "${hzName}" (ND 13) válido`);
  }
  await db.close();
}

async function validatePowersJournalsTablesMacros() {
  console.log('--- 2. Validando Poderes, Diário, Tabelas e Macro RT20 #33 ---');
  const iDb = await openPack('rt20-033-poderes');
  const pwIds = [
    'fld33BencaoVidaA', 'fld33BencaoManaA', 'fld33BencaoPeric', 'fld33BencaoGuerr',
    'fld33BencaoResis', 'fld33BencaoDefes', 'fld33BencaoCaosA',
    'fld33MemPrimCidA', 'fld33MemChamArmA', 'fld33MemLabirint',
    'fld33MemAliancaC', 'fld33MemImperioR', 'fld33MemHorrorAb'
  ];
  for (const id of pwIds) {
    const doc = await iDb.get(`!items!${id}`);
    assert(doc && doc.type === 'poder' && doc.system?.description?.value, `Poder "${doc?.name || id}" válido`);
  }
  await iDb.close();

  const jDb = await openPack('rt20-033-diarios');
  const jDoc = await jDb.get('!journal!fld33DiarioVisit');
  assert(jDoc && Array.isArray(jDoc.pages) && jDoc.pages.length === 7, 'Diário Edição 33 com 7 páginas');
  for (const pId of jDoc.pages) {
    const p = await jDb.get(`!journal.pages!fld33DiarioVisit.${pId}`);
    assert(p && p.ownership?.default === -1 && p.text?.content, `Página "${p?.name}" válida`);
  }
  await jDb.close();

  const tDb = await openPack('rt20-033-tabelas');
  for (const [tId, count] of [['fld33TabTomoMemo', 6], ['fld33TabTerapoli', 3], ['fld33TabKluncFra', 6]]) {
    const tDoc = await tDb.get(`!tables!${tId}`);
    assert(tDoc && Array.isArray(tDoc.results) && tDoc.results.length === count, `Tabela "${tDoc?.name}" com ${count} resultados`);
    for (const rId of tDoc.results) {
      const rDoc = await tDb.get(`!tables.results!${tId}.${rId}`);
      assert(rDoc && rDoc.name && rDoc.description, `Resultado "${rDoc?.name}" válido`);
    }
  }
  await tDb.close();

  const mDb = await openPack('rt20-033-macros');
  const mDoc = await mDb.get('!macros!fld33MacroVisitM');
  assert(mDoc && mDoc.type === 'script' && mDoc.command.includes('DialogV2'), 'Macro Edição 33 válida (v12-v14)');
  await mDb.close();
}

async function main() {
  await validateActors();
  await validatePowersJournalsTablesMacros();

  console.log('\n================================================================================');
  console.log(`Validação RT20 #33 concluída: ${totalChecks} checagens | ${totalErrors} erros`);
  console.log('================================================================================');
  if (totalErrors > 0) process.exit(1);
}

main().catch((err) => {
  console.error('❌ Erro fatal na validação RT20 #33:', err);
  process.exit(1);
});
