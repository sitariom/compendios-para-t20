#!/usr/bin/env node
/**
 * Construtor canônico v3 de PUB-ATLAS-DE-ARTON (Tormenta 20 — Atlas de Arton, JdA).
 *
 * Gera 9 packs segregados em `packs/publicacoes/atlas-de-arton/pub-atlas-art-*`:
 *   ameacas, armas, equipamentos, consumiveis, tesouros, poderes, tabelas, diarios, macros
 *
 * Uso:
 *   node scripts/atlas-de-arton/build.js          # dry-run + validação completa
 *   node scripts/atlas-de-arton/build.js --apply  # grava LevelDB + registra em module.json
 */

const fs = require('fs');
const path = require('path');
const { buildAndWriteMaterial } = require('../lib/v3-pack-writer');

const MATERIAL_ID = 'PUB-ATLAS-DE-ARTON';
const PACK_PREFIX = 'pub-atlas-art';

function loadModule(rel) {
  const full = path.join(__dirname, rel);
  if (!fs.existsSync(full)) return [];
  const mod = require(full);
  return typeof mod === 'function' ? mod() : mod;
}

function resolveAtlasFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath.slice(0, 3);
  }
  return null;
}

async function main() {
  const apply = process.argv.includes('--apply');

  const actors = await loadModule('./actors-hazards.js');
  const items = [
    ...(await loadModule('./items-origens.js')),
    ...(await loadModule('./items-parceiros-regras.js')),
    ...(await loadModule('./items-equipamentos.js'))
  ];
  const tables = await loadModule('./tables.js');
  const macros = await loadModule('./macros.js');
  const buildJournals = require('./journals.js');
  const journals = buildJournals({ actors, items, tables, macros });

  const spec = {
    id: MATERIAL_ID,
    titulo: 'Tormenta 20 — Atlas de Arton (JdA)',
    tituloCurto: 'Atlas de Arton',
    packPrefix: PACK_PREFIX,
    basePath: 'packs/publicacoes/atlas-de-arton',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Atlas de Arton (JdA)',
    requireImmersiveFlavor: true,
    requireFullJournalLinks: true,
    folderResolver: resolveAtlasFolder,
    actors,
    items,
    tables,
    journals,
    macros
  };

  console.log(`📚 ${MATERIAL_ID} — ${actors.length} perigos | ${items.length} itens | ${tables.length} tabelas | ${journals.length} diários | ${macros.length} macros`);
  const summary = await buildAndWriteMaterial(spec, { apply });
  console.log(apply ? '✅ Gravado com sucesso:' : '🧪 Dry-run validado com sucesso:');
  console.log(JSON.stringify(summary, null, 2));
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`❌ Erro em ${MATERIAL_ID}:`, err.message);
    process.exit(1);
  });
}

module.exports = { main, MATERIAL_ID, PACK_PREFIX };
