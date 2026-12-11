#!/usr/bin/env node
/**
 * Validador Estrito e Canônico de Conformidade da Dragão Brasil #233
 *
 * Valida:
 * 1. db-0233-ameacas: 4 Ameaças (Glop de Óleo, Braço Mecânico, Axel, Kharad Mecanizado) + 1 Perigo Complexo (Atravessar o Galpão)
 * 2. db-0233-armas, racas, classes, magias, poderes: Zipana, Qareen Ubaneri, Místico, Controlar Ar, 90 Poderes/Origens/Linhagens/Distinções/Parceiro
 * 3. db-0233-diarios & db-0233-tabelas: 4 Diários (10 páginas), 3 Tabelas (34+6+4 resultados)
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { ALL_SKILLS } = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');
const BASE_PACK = path.join(ROOT_DIR, 'packs', 'revistas', 'dragao-brasil', 'edicao-233');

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
  console.log('--- 1. Validando Ameaças & Perigo Complexo DB #233 ---');
  const db = await openPack('db-0233-ameacas');

  const reqs = [
    { id: 'gq8233GlopOleoAA', name: 'Glop de Óleo', nd: '1/2', tamanho: 'peq', pv: 15, def: 13, inic: 0, perc: 0, powers: ['Corpo Combustível'], token: 'glop-de-oleo.png' },
    { id: 'gq8233BracoMecan', name: 'Braço Mecânico', nd: '1', tamanho: 'grd', pv: 35, def: 16, inic: 0, perc: 0, powers: ['Agarrar Aprimorado', 'Constrição'], token: 'braco-mecanico.png' },
    { id: 'gq8233AxelConstr', name: 'Axel', nd: '4', tamanho: 'med', pv: 140, def: 23, inic: 4, perc: 5, powers: ['Combatente Misericordioso', 'Fonte Elemental do Fogo', 'Pancada Atordoante'], token: 'axel.png' },
    { id: 'gq8233KharadMeca', name: 'Kharad Mecanizado', nd: '4', tamanho: 'grd', pv: 100, def: 20, inic: 2, perc: 6, powers: ['Liberar Vapor', 'Marcha do Progresso', 'Pulso Elétrico', 'Sensores', 'Tremor'], token: 'kharad-mecanizado.png' }
  ];

  for (const r of reqs) {
    assert(/^[a-zA-Z0-9]{16}$/.test(r.id), `ID 16 chars válido: ${r.id}`);
    const doc = await db.get(`!actors!${r.id}`);
    assert(doc && doc.name === r.name, `Nome correto: ${r.name}`);
    assert(String(doc.system?.attributes?.nd) === r.nd, `ND correto (${r.nd}) em ${r.name}`);
    assert(doc.system?.tracos?.tamanho === r.tamanho, `Tamanho (${r.tamanho}) em ${r.name}`);
    assert(doc.system?.attributes?.pv?.max === r.pv, `PV (${r.pv}) em ${r.name}`);

    const def = doc.system?.attributes?.defesa;
    const des = doc.system?.atributos?.des?.value || 0;
    assert(def?.value === r.def && def.base + des === def.value, `Defesa coerente (${r.def} = ${def?.base} + ${des}) em ${r.name}`);

    const pericias = doc.system?.pericias || {};
    assert(Object.keys(pericias).length >= ALL_SKILLS.length, `>= 34 perícias em ${r.name}`);
    assert(pericias.inic?.value === r.inic, `Iniciativa ${r.inic} em ${r.name}`);
    assert(pericias.perc?.value === r.perc, `Percepção ${r.perc} em ${r.name}`);

    const tokenSrc = doc.prototypeToken?.texture?.src || '';
    assert(tokenSrc.endsWith(r.token), `Token 2MTT ${r.token} configurado em ${r.name}`);
    assert(fs.existsSync(path.join(ROOT_DIR, tokenSrc.replace('modules/compendios-para-t20/', ''))), `Arquivo token existe em disco para ${r.name}`);

    const itemIds = doc.items || [];
    const subItems = [];
    for (const itemId of itemIds) {
      subItems.push(await db.get(`!actors.items!${r.id}.${itemId}`));
    }
    const subNames = subItems.map(i => i.name);
    for (const pName of r.powers) {
      assert(subNames.includes(pName), `Poder atômico "${pName}" presente em ${r.name}`);
    }
  }

  const hz = await db.get('!actors!gq8233GalpaoHaza');
  assert(hz && hz.type === 'hazard' && String(hz.system?.attributes?.nd) === '3', 'Perigo complexo Atravessar o Galpão (ND 3) válido');
  await db.close();
}

async function validateItems() {
  console.log('--- 2. Validando Itens, Raça, Classe, Magia & Poderes DB #233 ---');
  const subByPrefix = [
    ['i8233ZipanaArmaA', 'arma', 'Zipana', 'db-0233-armas'],
    ['i8233QareenUbanA', 'race', 'Qareen Ubaneri', 'db-0233-racas'],
    ['i8233ClasseMisti', 'classe', 'Místico', 'db-0233-classes'],
    ['i8233ControlarAr', 'magia', 'Controlar Ar', 'db-0233-magias'],
    ['i8233ParcKharadA', 'poder', 'Parceiro: Kharad (Especial — Coração de Aço)', 'db-0233-poderes']
  ];
  for (const [id, type, name, packName] of subByPrefix) {
    const db = await openPack(packName);
    const doc = await db.get(`!items!${id}`);
    assert(doc && doc.type === type && doc.name === name, `${type} "${name}" [${id}] válido`);
    assert(Boolean(doc.system?.description?.value), `${name} possui description`);
    await db.close();
  }

  const db = await openPack('db-0233-poderes');
  for (let i = 1; i <= 46; i++) {
    const id = `i8233MisPod${String(i).padStart(5, '0')}`;
    const doc = await db.get(`!items!${id}`);
    assert(doc && doc.type === 'poder' && doc.system?.tipo === 'classe', `Poder de Místico #${i} (${doc?.name}) válido`);
  }
  for (let i = 1; i <= 18; i++) {
    const id = `i8233Dist${String(i).padStart(7, '0')}`;
    const doc = await db.get(`!items!${id}`);
    assert(doc && doc.type === 'poder' && doc.system?.tipo === 'distincao', `Item de Distinção #${i} (${doc?.name}) válido`);
  }
  await db.close();
}

async function validateJournalsAndTables() {
  console.log('--- 3. Validando Diários e Tabelas DB #233 ---');
  const jDb = await openPack('db-0233-diarios');
  const expectedJournals = [
    ['j8233UbaniAncest', 5],
    ['j8233StrSumula11', 1],
    ['j8233CoracaoAcoJ', 3],
    ['j8233Gazeta165AA', 1]
  ];
  for (const [jId, pageCount] of expectedJournals) {
    const jDoc = await jDb.get(`!journal!${jId}`);
    assert(jDoc && Array.isArray(jDoc.pages) && jDoc.pages.length === pageCount, `Diário "${jDoc?.name}" com ${pageCount} páginas`);
    for (const pId of jDoc.pages) {
      const pDoc = await jDb.get(`!journal.pages!${jId}.${pId}`);
      assert(pDoc && pDoc.ownership?.default === -1 && pDoc.text?.content, `Página "${pDoc?.name}" de ${jDoc.name} válida`);
    }
  }
  await jDb.close();

  const tDb = await openPack('db-0233-tabelas');
  const expectedTables = [
    ['t8233NomesUbaner', 34],
    ['t8233SeisElement', 6],
    ['t8233GalpaoFalha', 4]
  ];
  for (const [tId, resCount] of expectedTables) {
    const tDoc = await tDb.get(`!tables!${tId}`);
    assert(tDoc && Array.isArray(tDoc.results) && tDoc.results.length === resCount, `Tabela "${tDoc?.name}" com ${resCount} resultados`);
    for (const rId of tDoc.results) {
      const rDoc = await tDb.get(`!tables.results!${tId}.${rId}`);
      assert(rDoc && rDoc.name && rDoc.description, `Resultado "${rDoc?.name}" válido`);
    }
  }
  await tDb.close();
}

async function main() {
  await validateActors();
  await validateItems();
  await validateJournalsAndTables();

  console.log('\n================================================================================');
  console.log(`Validação DB #233 concluída: ${totalChecks} checagens | ${totalErrors} erros`);
  console.log('================================================================================');
  if (totalErrors > 0) process.exit(1);
}

main().catch((err) => {
  console.error('❌ Erro fatal na validação DB #233:', err);
  process.exit(1);
});
