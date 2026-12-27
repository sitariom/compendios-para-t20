#!/usr/bin/env node
/**
 * Pipeline declarativo v3.1.1 — Tormenta 20: Livro Básico (Jogo do Ano)
 * ID: PUB-LIVRO-BASICO | Prefixo: pub-livro-base-* | Pasta: packs/publicacoes/livro-basico/
 *
 * Uso:
 *   node scripts/livro-basico/build.js            # dry-run (valida sem gravar)
 *   node scripts/livro-basico/build.js --apply    # valida e grava packs + module.json
 */

const fs = require('fs');
const path = require('path');
const { buildAndWriteMaterial } = require('../lib/v3-pack-writer');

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

const RACA_LABELS = {
  anao: 'Anão',
  dahllan: 'Dahllan',
  elfo: 'Elfo',
  goblin: 'Goblin',
  golem: 'Golem',
  humano: 'Humano',
  hynne: 'Hynne',
  kliren: 'Kliren',
  lefou: 'Lefou',
  medusa: 'Medusa',
  minotauro: 'Minotauro',
  osteon: 'Osteon',
  qareen: 'Qareen',
  sereia: 'Sereia e Tritão',
  silfide: 'Sílfide',
  suraggel: 'Suraggel',
  trog: 'Trog'
};

const CLASSE_LABELS = {
  arcanista: 'Arcanista',
  barbaro: 'Bárbaro',
  bardo: 'Bardo',
  bucaneiro: 'Bucaneiro',
  cacador: 'Caçador',
  cavaleiro: 'Cavaleiro',
  clerigo: 'Clérigo',
  druida: 'Druida',
  guerreiro: 'Guerreiro',
  inventor: 'Inventor',
  ladino: 'Ladino',
  lutador: 'Lutador',
  nobre: 'Nobre',
  paladino: 'Paladino'
};

const GERAL_SUBTIPO_LABELS = {
  combate: 'Combate',
  concedido: 'Concedido',
  destino: 'Destino',
  magia: 'Magia',
  tormenta: 'Tormenta',
  geral: 'Geral'
};

function loadModule(rel, fallback = []) {
  const full = path.join(__dirname, rel);
  if (!fs.existsSync(full)) return fallback;
  const mod = require(full);
  return typeof mod === 'function' ? mod() : mod;
}

function normalizeAndTagPower(entry) {
  const item = entry.item;
  if (!item || item.type !== 'poder') return entry;

  const sys = item.system || {};
  const tags = Array.isArray(sys.tags) ? [...sys.tags] : [];
  const addTag = (t) => { if (t && !tags.includes(t)) tags.push(t); };
  const name = String(item.name || '');

  // Características/habilidades atribuíveis a atores sem tipo próprio entram como Geral/Geral
  if (name.startsWith('Condição: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Condição');
    entry.folderPath = ['Geral', 'Geral', 'Condições'];
  } else if (name.startsWith('Doença: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Doença');
    entry.folderPath = ['Geral', 'Geral', 'Doenças'];
  } else if (name.startsWith('Parceiro: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Parceiro');
    entry.folderPath = ['Geral', 'Geral', 'Parceiros'];
  } else if (name.startsWith('Montaria: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Montaria');
    entry.folderPath = ['Geral', 'Geral', 'Montarias'];
  } else if (name.startsWith('Familiar: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Familiar');
    entry.folderPath = ['Geral', 'Geral', 'Familiares'];
  } else if (sys.tipo === 'origem' || sys.subtipo === 'origem') {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Origem');
    entry.folderPath = ['Geral', 'Geral', 'Origens'];
  } else if (sys.tipo === 'racial') {
    const label = RACA_LABELS[sys.subtipo] || sys.subtipo || 'Outras';
    entry.folderPath = ['Racial', label];
  } else if (sys.tipo === 'classe') {
    const label = CLASSE_LABELS[sys.subtipo] || sys.subtipo || 'Outras';
    entry.folderPath = ['Classe', label];
  } else {
    sys.tipo = 'geral';
    const validSub = GERAL_SUBTIPO_LABELS[sys.subtipo] ? sys.subtipo : 'geral';
    sys.subtipo = validSub;
    entry.folderPath = ['Geral', GERAL_SUBTIPO_LABELS[validSub]];
  }

  sys.tags = tags;
  item.system = sys;
  return entry;
}

function resolveLivroBaseFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath;
  }
  if (docType === 'Item' && doc.type === 'magia') {
    const circ = Number(doc.system?.circulo || 1);
    const esc = ESCOLA_LABELS[doc.system?.escola] || String(doc.system?.escola || 'Outras');
    return [`${circ}º Círculo`, esc];
  }
  return null;
}

async function main() {
  const apply = process.argv.includes('--apply');

  const actors = [
    ...loadModule('./actors-part1.js'),
    ...loadModule('./actors-part2.js'),
    ...loadModule('./actors-part3.js'),
    ...loadModule('./actors-extras.js')
  ];

  const items = [
    ...loadModule('./items-equipamento.js'),
    ...loadModule('./items-magicos.js'),
    ...loadModule('./items-aprimoramentos.js'),
    ...loadModule('./items-racas-classes.js'),
    ...loadModule('./items-poderes-racas.js'),
    ...loadModule('./items-poderes-classes.js'),
    ...loadModule('./items-poderes.js'),
    ...loadModule('./items-parceiros.js'),
    ...loadModule('./items-condicoes.js'),
    ...loadModule('./items-doencas.js'),
    ...loadModule('./items-magias.js')
  ].map(normalizeAndTagPower);

  const tables = loadModule('./tables.js');
  const macros = loadModule('./macros.js');
  const buildJournals = require('./journals.js');
  const journals = buildJournals({ actors, items, tables, macros });

  const spec = {
    id: 'PUB-LIVRO-BASICO',
    titulo: 'Tormenta 20 — Livro Básico (JdA)',
    tituloCurto: 'Livro Básico JdA',
    packPrefix: 'pub-livro-base',
    basePath: 'packs/publicacoes/livro-basico',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Livro Básico (JdA)',
    requireImmersiveFlavor: true,
    requireFullJournalLinks: true,
    folderResolver: resolveLivroBaseFolder,
    actors,
    items,
    tables,
    journals,
    macros
  };

  console.log(`📚 PUB-LIVRO-BASICO — ${actors.length} atores | ${items.length} itens | ${tables.length} tabelas | ${journals.length} diários | ${macros.length} macros`);
  const summary = await buildAndWriteMaterial(spec, { apply });
  console.log(apply ? '✅ Gravado com sucesso:' : '🧪 Dry-run validado com sucesso:');
  console.log(JSON.stringify(summary, null, 2));
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Erro em PUB-LIVRO-BASICO:', err.message);
    process.exit(1);
  });
}

module.exports = { main };
