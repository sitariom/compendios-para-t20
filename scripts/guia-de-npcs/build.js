#!/usr/bin/env node
/**
 * Construtor canônico v3 de PUB-GUIA-DE-NPCS (Tormenta 20 — Guia de NPCs, JdA).
 *
 * Gera 9 packs segregados em `packs/publicacoes/guia-de-npcs/pub-guia-npcs-*`:
 *   ameacas, poderes, magias, armas, equipamentos, tesouros, tabelas, diarios, macros
 *
 * Uso:
 *   node scripts/guia-de-npcs/build.js          # dry-run + validação completa
 *   node scripts/guia-de-npcs/build.js --apply  # grava LevelDB + registra em module.json
 */

const { buildAndWriteMaterial } = require('../lib/v3-pack-writer');
const buildActors = require('./actors-guia');
const buildPoderes = require('./items-poderes');
const buildMagias = require('./items-magias');
const buildItens = require('./items-itens');
const buildTables = require('./tables');
const buildJournals = require('./journals');
const buildMacros = require('./macros');

const MATERIAL_ID = 'PUB-GUIA-DE-NPCS';
const PACK_PREFIX = 'pub-guia-npcs';

function resolveFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath.slice(0, 3);
  }
  return null;
}

async function main() {
  const apply = process.argv.includes('--apply');

  const actors = buildActors();
  const items = [
    ...buildPoderes(),
    ...buildMagias(),
    ...buildItens()
  ];
  const tables = buildTables({ actors });
  const macros = buildMacros();
  const journals = buildJournals({ actors, items, tables, macros });

  const spec = {
    id: MATERIAL_ID,
    titulo: 'Tormenta 20 — Guia de NPCs (JdA)',
    tituloCurto: 'Guia de NPCs',
    packPrefix: PACK_PREFIX,
    basePath: 'packs/publicacoes/guia-de-npcs',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Guia de NPCs (JdA)',
    requireImmersiveFlavor: true,
    requireFullJournalLinks: true,
    folderResolver: resolveFolder,
    actors,
    items,
    tables,
    journals,
    macros
  };

  console.log(`📚 ${MATERIAL_ID} — ${actors.length} atores | ${items.length} itens | ${tables.length} tabelas | ${journals.length} diários | ${macros.length} macros`);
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
