#!/usr/bin/env node
/**
 * Pipeline declarativo v3.3.3 — Tormenta 20: Deuses de Arton (Jogo do Ano)
 * ID: PUB-DEUSES-DE-ARTON | Prefixo: pub-deuses-art-* | Pasta: packs/publicacoes/deuses-de-arton/
 *
 * Uso:
 *   node scripts/deuses-de-arton/build.js            # dry-run (valida sem gravar)
 *   node scripts/deuses-de-arton/build.js --apply    # valida e grava packs + module.json
 */

const fs = require('fs');
const path = require('path');
const { buildAndWriteMaterial, detId } = require('../lib/v3-pack-writer');
const { inferPowerExecucao } = require('../lib/d29-universal-schema-rules');

const MATERIAL_ID = 'PUB-DEUSES-DE-ARTON';
const PACK_PREFIX = 'pub-deuses-art';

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

const GERAL_SUBTIPO_LABELS = {
  combate: 'Combate',
  concedido: 'Concedido',
  destino: 'Destino',
  magia: 'Magia',
  tormenta: 'Tormenta',
  distincao: 'Distinção',
  origem: 'Origem',
  geral: 'Geral'
};

async function loadModule(rel, fallback = []) {
  const full = path.join(__dirname, rel);
  if (!fs.existsSync(full)) return fallback;
  const mod = require(full);
  return typeof mod === 'function' ? await mod() : mod;
}

function normalizeAndTagPower(entry) {
  const item = entry.item;
  if (!item || item.type !== 'poder') return entry;

  const sys = item.system || {};
  const tags = Array.isArray(sys.tags) ? [...sys.tags] : [];
  const addTag = (t) => { if (t && !tags.includes(t)) tags.push(t); };
  const name = String(item.name || '');

  if (name.startsWith('Distinção: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Distinção');
    entry.folderPath = ['Geral', 'Geral', 'Distinções'];
  } else if (name.startsWith('Marca da Distinção: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'distincao';
    addTag('Distinção');
    addTag('Marca da Distinção');
    entry.folderPath = ['Geral', 'Distinção', 'Marcas'];
  } else if (sys.tipo === 'distincao' || sys.subtipo === 'distincao') {
    sys.tipo = 'geral';
    sys.subtipo = 'distincao';
    addTag('Poder de Distinção');
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', 'Distinção'];
    }
  } else if (sys.tipo === 'racial') {
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      const label = sys.subtipo === 'suraggel' ? 'Suraggel' : (sys.subtipo || 'Outras');
      entry.folderPath = ['Racial', label];
    }
  } else if (sys.tipo === 'classe') {
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      const label = sys.subtipo === 'frade' ? 'Frade' : (sys.subtipo === 'arcanista' ? 'Arcanista (Linhagem Abençoada)' : (sys.subtipo || 'Outras'));
      entry.folderPath = ['Classe', label];
    }
  } else if (sys.tipo === 'concedido' || sys.subtipo === 'concedido') {
    sys.tipo = 'geral';
    sys.subtipo = 'concedido';
    addTag('Poder Concedido');
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', 'Concedido'];
    }
  } else {
    sys.tipo = 'geral';
    const validSub = GERAL_SUBTIPO_LABELS[sys.subtipo] ? sys.subtipo : 'geral';
    sys.subtipo = validSub;
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', GERAL_SUBTIPO_LABELS[validSub]];
    }
  }

  if (Number(sys.ativacao?.custo || 0) > 0 && (!sys.ativacao?.execucao || sys.ativacao.execucao === 'passive')) {
    sys.ativacao = { ...(sys.ativacao || {}), execucao: inferPowerExecucao(sys.description?.value) };
  }
  sys.tags = tags;
  item.system = sys;
  return entry;
}

function formatNdFolder(rawNd) {
  const nd = String(rawNd ?? '').trim();
  if (!nd || nd === '-' || nd === '?') return 'Sem ND';
  return /^ND\s+/i.test(nd) ? nd : `ND ${nd}`;
}

function deduplicateItems(items) {
  const seen = new Map();
  const out = [];
  for (const entry of items) {
    const it = entry.item;
    if (!it) continue;
    const key = `${it.type}:${it.name}`;
    if (!seen.has(key)) {
      seen.set(key, 1);
      out.push(entry);
    } else {
      const n = seen.get(key) + 1;
      seen.set(key, n);
      console.warn(`⚠️  Duplicata ignorada (${key}) #${n}`);
    }
  }
  return out;
}

function linkDistinctions(items) {
  for (const entry of items) {
    const it = entry.item;
    if (!it || it.type !== 'poder') continue;
    if (entry.distMeta?.marcaNome) {
      const mName = entry.distMeta.marcaNome;
      const mid = detId(`${MATERIAL_ID}:item:poder:${mName}`);
      const uuidTag = `@UUID[Compendium.compendios-para-t20.${PACK_PREFIX}-poderes.Item.${mid}]{${mName}}`;
      if (!it.system.description.value.includes('data-linked-marca')) {
        it.system.description.value += `<p data-linked-marca="true"><strong>Marca da Distinção:</strong> ${uuidTag}</p>`;
      }
      delete entry.distMeta;
    }
  }
  return items;
}

function resolveDeusesFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath;
  }
  if (docType === 'Actor') {
    const ndFolder = formatNdFolder(doc.system?.attributes?.nd);
    if (doc.type === 'hazard') return ['Perigos Complexos', ndFolder];
    return ['Atores', ndFolder];
  }
  if (docType === 'Item') {
    if (doc.type === 'magia') {
      const circ = Number(doc.system?.circulo || 1);
      const esc = ESCOLA_LABELS[doc.system?.escola] || String(doc.system?.escola || 'Outras');
      return [`${circ}º Círculo`, esc];
    }
  }
  return null;
}

async function main() {
  const apply = process.argv.includes('--apply');

  const actors = [
    ...(await loadModule('./actors-avatares-aspectos.js')),
    ...(await loadModule('./actors-abissais-celestiais.js')),
    ...(await loadModule('./actors-fadas-genios-gigantes-perigos.js'))
  ];

  const rawItems = [
    ...(await loadModule('./items-classe-frade.js')),
    ...(await loadModule('./items-deuses-devocao.js')),
    ...(await loadModule('./items-deuses-menores-sistema.js')),
    ...(await loadModule('./items-fundamentalistas.js')),
    ...(await loadModule('./items-poderes-concedidos.js')),
    ...(await loadModule('./items-distincoes-1.js')),
    ...(await loadModule('./items-distincoes-2.js')),
    ...(await loadModule('./items-distincoes-subpoderes.js')),
    ...(await loadModule('./items-equipamentos.js')),
    ...(await loadModule('./items-indumentarias.js')),
    ...(await loadModule('./items-liturgicos-artefatos.js')),
    ...(await loadModule('./items-artefatos-atores.js')),
    ...(await loadModule('./items-parceiros.js')),
    ...(await loadModule('./items-magias.js'))
  ].map(normalizeAndTagPower);

  const items = linkDistinctions(deduplicateItems(rawItems));

  const tables = await loadModule('./tables.js');
  const macros = await loadModule('./macros.js');
  const buildJournals = require('./journals.js');
  const journals = typeof buildJournals === 'function' ? buildJournals({ actors, items, tables, macros }) : [];

  const spec = {
    id: MATERIAL_ID,
    titulo: 'Tormenta 20 — Deuses de Arton (JdA)',
    tituloCurto: 'Deuses de Arton',
    packPrefix: PACK_PREFIX,
    basePath: 'packs/publicacoes/deuses-de-arton',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Deuses de Arton (JdA)',
    requireImmersiveFlavor: true,
    requireFullJournalLinks: true,
    folderResolver: resolveDeusesFolder,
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

module.exports = { main };
