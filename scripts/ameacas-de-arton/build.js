#!/usr/bin/env node
/**
 * Construtor canônico v3.4.x de PUB-AMEACAS-DE-ARTON (Tormenta 20 — Ameaças de Arton, JdA).
 *
 * Gera todos os packs segregados em `packs/publicacoes/ameacas-de-arton/pub-ameacas-art-*`:
 *   ameacas, armas, equipamentos, consumiveis, tesouros, racas, poderes, magias, diarios, tabelas, macros
 *
 * Uso:
 *   node scripts/ameacas-de-arton/build.js          # dry-run + validação completa
 *   node scripts/ameacas-de-arton/build.js --apply  # grava LevelDB + registra em module.json
 */

const fs = require('fs');
const path = require('path');
const { buildAndWriteMaterial, detId } = require('../lib/v3-pack-writer');

const MATERIAL_ID = 'PUB-AMEACAS-DE-ARTON';
const PACK_PREFIX = 'pub-ameacas-art';

const ESCOLA_LABELS = {
  abj: 'Abjuração',
  adv: 'Adivinhação',
  con: 'Convocação',
  enc: 'Encantamento',
  evo: 'Evocação',
  ilu: 'Ilusão',
  nec: 'Necromancia',
  tra: 'Transmutação'
};

async function loadModule(rel) {
  const full = path.join(__dirname, rel);
  if (!fs.existsSync(full)) return [];
  const mod = require(full);
  if (typeof mod === 'function') return await mod();
  if (Array.isArray(mod)) return mod;
  if (mod && typeof mod.build === 'function') return await mod.build();
  return [];
}

function formatNdFolder(rawNd) {
  const nd = String(rawNd ?? '').trim();
  if (!nd || nd === '-' || nd === '?') return 'Sem ND';
  if (/^varia/i.test(nd)) return 'ND Variável';
  return /^ND\s+/i.test(nd) ? nd : `ND ${nd}`;
}

function deduplicateItems(items) {
  const seen = new Map();
  const out = [];
  for (const entry of items) {
    const doc = entry?.item || entry;
    if (!doc?.name) continue;
    const key = doc.name.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.set(key, true);
    out.push(entry);
  }
  return out;
}

function linkRaceGrants(items) {
  const powerIdByName = new Map();
  for (const entry of items) {
    const it = entry?.item;
    if (it && it.type === 'poder') {
      powerIdByName.set(it.name.trim().toLowerCase(), detId(`${MATERIAL_ID}:item:poder:${it.name}`));
    }
  }
  for (const entry of items) {
    const it = entry?.item;
    if (!it || it.type !== 'race' || !Array.isArray(entry._grantPowerNames)) continue;
    const choices = [];
    for (const pName of entry._grantPowerNames) {
      const pid = powerIdByName.get(String(pName || '').trim().toLowerCase());
      if (pid) {
        choices.push({ uuid: `Compendium.compendios-para-t20.${PACK_PREFIX}-poderes.Item.${pid}` });
      }
    }
    it.system.grants = choices.length
      ? [{ title: 'Habilidades e Poderes de Raça', desc: '', type: 'multi', choices }]
      : [];
    delete entry._grantPowerNames;
  }
  return items;
}

function resolveAmeacasFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath.slice(0, 3);
  }
  if (docType === 'Actor') {
    const ndFolder = formatNdFolder(doc.system?.attributes?.nd);
    if (doc.type === 'hazard') {
      const name = String(doc.name || '');
      if (/^(Doença:|Febre|Gripe|Podridão|Pulmão|Rinite|Infecção|Praga|Tremedeira|Náusea|Alergia|Doença de)/i.test(name)) {
        return ['Perigos', 'Doenças'];
      }
      if (/^Maldição/i.test(name)) return ['Perigos', 'Maldições'];
      if (/^Fenômeno Rubro/i.test(name)) return ['Perigos', 'Fenômenos Rubros'];
      if (/^(Naufrágio|Tempestade|Pesquisa|Inundação|Labirinto|Biblioteca|Construção|Briga|Ciclone)/i.test(name)) {
        return ['Perigos Complexos', ndFolder];
      }
      return ['Perigos', ndFolder];
    }
    return ['Atores', ndFolder];
  }
  if (docType === 'Item') {
    if (doc.type === 'magia') {
      const circ = Number(doc.system?.circulo || 1);
      const esc = ESCOLA_LABELS[doc.system?.escola] || String(doc.system?.escola || 'Outras');
      return [`${circ}º Círculo`, esc];
    }
    if (doc.type === 'race') return ['Raças'];
    if (doc.type === 'poder') {
      const st = doc.system?.subtipo || 'geral';
      if (st === 'racial' || doc.system?.tipo === 'racial') return ['Racial'];
      return ['Geral', st === 'geral' ? 'Geral' : st];
    }
  }
  return null;
}

async function main() {
  const apply = process.argv.includes('--apply');

  const actors = [
    ...(await loadModule('./actors-npcs.js')),
    ...(await loadModule('./actors-hazards.js'))
  ];

  const rawItems = [
    ...(await loadModule('./items-armas-armaduras.js')),
    ...(await loadModule('./items-gerais.js')),
    ...(await loadModule('./items-materiais-recursos.js')),
    ...(await loadModule('./items-magicos-artefatos.js')),
    ...(await loadModule('./items-magias.js')),
    ...(await loadModule('./items-racas.js')),
    ...(await loadModule('./items-parceiros.js')),
    ...(await loadModule('./items-perigos-poderes.js'))
  ];

  const items = linkRaceGrants(deduplicateItems(rawItems));

  const tables = await loadModule('./tables.js');
  const macros = await loadModule('./macros.js');
  const buildJournals = require('./journals.js');
  const journals = typeof buildJournals === 'function' ? buildJournals({ actors, items, tables, macros }) : [];

  const spec = {
    id: MATERIAL_ID,
    titulo: 'Tormenta 20 — Ameaças de Arton (JdA)',
    tituloCurto: 'Ameaças de Arton',
    packPrefix: PACK_PREFIX,
    basePath: 'packs/publicacoes/ameacas-de-arton',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Ameaças de Arton (JdA)',
    requireImmersiveFlavor: true,
    requireFullJournalLinks: true,
    folderResolver: resolveAmeacasFolder,
    actors,
    items,
    tables,
    journals,
    macros
  };

  console.log(`📚 ${MATERIAL_ID} — ${actors.length} atores/perigos | ${items.length} itens | ${tables.length} tabelas | ${journals.length} diários | ${macros.length} macros`);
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
