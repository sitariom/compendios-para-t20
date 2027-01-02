#!/usr/bin/env node
/**
 * Construtor canônico v3 de PUB-BESTIARIO-DE-ARTON (Tormenta 20 — Bestiário de Arton, JdA).
 *
 * Gera 9 packs segregados em `packs/publicacoes/bestiario-de-arton/pub-best-art-*`:
 *   ameacas, racas, poderes, magias, consumiveis, tesouros, tabelas, diarios, macros
 *
 * Uso:
 *   node scripts/bestiario-de-arton/build.js          # dry-run + validação completa
 *   node scripts/bestiario-de-arton/build.js --apply  # grava LevelDB + registra em module.json
 */

const { buildAndWriteMaterial } = require('../lib/v3-pack-writer');
const buildActors = require('./actors-bestiario');
const buildRacas = require('./items-racas');
const { buildParceirosEChefes } = require('./items-parceiros-chefes');
const { buildPesadeloStandalonePowers } = require('./pesadelos-data');
const buildLicantropia = require('./items-licantropia');
const buildMagias = require('./items-magias');
const buildItens = require('./items-itens');
const buildTables = require('./tables');
const buildJournals = require('./journals');
const buildMacros = require('./macros');

const MATERIAL_ID = 'PUB-BESTIARIO-DE-ARTON';
const PACK_PREFIX = 'pub-best-art';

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
    ...buildRacas(),
    ...buildParceirosEChefes(),
    ...buildPesadeloStandalonePowers(),
    ...buildLicantropia(),
    ...buildMagias(),
    ...buildItens()
  ];
  const tables = buildTables({ actors });
  const macros = buildMacros();
  const journals = buildJournals({ actors, items, tables, macros });

  const spec = {
    id: MATERIAL_ID,
    titulo: 'Tormenta 20 — Bestiário de Arton (JdA)',
    tituloCurto: 'Bestiário de Arton',
    packPrefix: PACK_PREFIX,
    basePath: 'packs/publicacoes/bestiario-de-arton',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Bestiário de Arton (JdA)',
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
