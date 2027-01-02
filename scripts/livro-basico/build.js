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
const { buildAndWriteMaterial, detId } = require('../lib/v3-pack-writer');
const { inferPowerExecucao } = require('../lib/d29-universal-schema-rules');

const COMPLEX_HAZARDS = new Set([
  'Avalanche',
  'Jornada pelos Ermos',
  'Sala Esmagadora',
  'Tempestade em Alto Mar'
]);

// Organização retroativa de atores por Categoria -> ND (profundidade 2 <= CONST.FOLDER_MAX_DEPTH = 3),
// análoga a PUB-DEUSES-DE-ARTON e PUB-AMEACAS-DE-ARTON.
const ACTOR_CATEGORY_MAP = {
  // Animais
  'Rato Gigante': 'Animais',
  'Lobo': 'Animais',
  'Lobo-das-Cavernas': 'Animais',
  'Jiboia': 'Animais',
  'Sucuri': 'Animais',
  'Cascavel': 'Animais',
  'Naja': 'Animais',
  'Aranha Gigante': 'Animais',
  'Gorlogg': 'Animais',
  // Construtos
  'Gárgula': 'Construtos',
  'Golem de Ferro': 'Construtos',
  'Colosso Supremo': 'Construtos',
  // Dragões
  'Dragão Filhote': 'Dragões',
  'Dragão Jovem': 'Dragões',
  'Dragão Adulto': 'Dragões',
  'Dragão Venerável': 'Dragões',
  'Dragão-Rei': 'Dragões',
  // Duyshidakk
  'Goblin Salteador': 'Duyshidakk',
  'Goblin Engenhoqueiro': 'Duyshidakk',
  'Engenho de Guerra Goblin': 'Duyshidakk',
  'Hobgoblin Soldado': 'Duyshidakk',
  'Hobgoblin Mago de Batalha': 'Duyshidakk',
  'Orc Combatente': 'Duyshidakk',
  'Orc Chefe': 'Duyshidakk',
  'Orc Mutante': 'Duyshidakk',
  'Arauto de Thwor': 'Duyshidakk',
  'Sombra de Thwor': 'Duyshidakk',
  // Ermos & Monstros
  'Glop': 'Ermos & Monstros',
  'Trog': 'Ermos & Monstros',
  'Gnoll Saqueador': 'Ermos & Monstros',
  'Gnoll Filibusteiro': 'Ermos & Monstros',
  'Centauro Combatente': 'Ermos & Monstros',
  'Centauro Xamã': 'Ermos & Monstros',
  'Ogro': 'Ermos & Monstros',
  'Grifo': 'Ermos & Monstros',
  'Urso-Coruja': 'Ermos & Monstros',
  'Basilisco': 'Ermos & Monstros',
  'Serpe': 'Ermos & Monstros',
  'Otyugh': 'Ermos & Monstros',
  'Mantícora': 'Ermos & Monstros',
  'Nagah Guardião': 'Ermos & Monstros',
  'Nagah Mística': 'Ermos & Monstros',
  'Centopeia-dragão': 'Ermos & Monstros',
  'Hidra': 'Ermos & Monstros',
  'Cão do Inferno': 'Ermos & Monstros',
  // Humanoides & Bandidos
  'Bandido': 'Humanoides & Bandidos',
  'Chefe Bandido': 'Humanoides & Bandidos',
  'Guarda de Cidade': 'Humanoides & Bandidos',
  'Sargento da Guarda': 'Humanoides & Bandidos',
  'Capitão-Baluarte': 'Humanoides & Bandidos',
  'Necromante': 'Humanoides & Bandidos',
  'Cultista de Sszzaas': 'Humanoides & Bandidos',
  'Cavaleiro do Leopardo Sangrento': 'Humanoides & Bandidos',
  // Mortos-Vivos
  'Zumbi': 'Mortos-Vivos',
  'Turba Zumbi': 'Mortos-Vivos',
  'Esqueleto': 'Mortos-Vivos',
  'Esqueleto de Elite': 'Mortos-Vivos',
  'Aparição': 'Mortos-Vivos',
  'Vampiro': 'Mortos-Vivos',
  // Puristas
  'Recruta Purista': 'Puristas',
  'Soldado Purista': 'Puristas',
  'Sargento-mor': 'Puristas',
  'Capelão de Guerra': 'Puristas',
  'Falange': 'Puristas',
  'Guerreiro de Chifres': 'Puristas',
  // Tormenta & Cultos
  'Maníaco Lefou': 'Tormenta & Cultos',
  'Uktril': 'Tormenta & Cultos',
  'Ganchador': 'Tormenta & Cultos',
  'Geraktril': 'Tormenta & Cultos',
  'Reishid': 'Tormenta & Cultos',
  'Devorador de Medos': 'Tormenta & Cultos',
  'Sacerdote de Aharadak': 'Tormenta & Cultos',
  'Tirano do Terceiro': 'Tormenta & Cultos',
  'Lagash': 'Tormenta & Cultos',
  'Thuwarokk': 'Tormenta & Cultos',
  // Trolls
  'Troll': 'Trolls',
  'Troll Ghillanin': 'Trolls',
  'Troll Vrakoll': 'Trolls',
  'Troll Glacioll': 'Trolls',
  'Troll das Cavernas': 'Trolls',
  'Finntroll Caçador': 'Trolls',
  'Finntroll Feitor': 'Trolls'
};

const RACE_NAME_TO_SLUG = {
  'Anão': 'anao',
  'Dahllan': 'dahllan',
  'Elfo': 'elfo',
  'Goblin': 'goblin',
  'Golem': 'golem',
  'Humano': 'humano',
  'Hynne': 'hynne',
  'Kliren': 'kliren',
  'Lefou': 'lefou',
  'Medusa': 'medusa',
  'Minotauro': 'minotauro',
  'Osteon': 'osteon',
  'Qareen': 'qareen',
  'Sereia/Tritão': 'sereia',
  'Sílfide': 'silfide',
  'Suraggel': 'suraggel',
  'Trog': 'trog'
};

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
  if (name.startsWith('Devoção: ') || name.startsWith('Crenças & Objetivos: ') || name.startsWith('Obrigações & Restrições: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Devoção');
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', 'Devoções'];
    }
  } else if (name.startsWith('Condição: ')) {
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
  } else if (name.startsWith('Origem: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Origem');
    entry.folderPath = ['Geral', 'Geral', 'Origens'];
  } else if (sys.tipo === 'origem' || sys.subtipo === 'origem') {
    sys.tipo = 'geral';
    sys.subtipo = 'origem';
    addTag('Poder de Origem');
    entry.folderPath = ['Geral', 'Origem'];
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

function formatNdFolder(rawNd) {
  const nd = String(rawNd ?? '').trim();
  if (!nd) return 'Sem ND';
  return /^ND\s+/i.test(nd) ? nd : `ND ${nd}`;
}

function linkRacesAndOrigins(items) {
  const materialId = 'PUB-LIVRO-BASICO';
  const racialPowersBySlug = new Map();
  for (const entry of items) {
    const it = entry.item;
    if (it && it.type === 'poder' && it.system?.tipo === 'racial') {
      const slug = it.system.subtipo;
      if (!racialPowersBySlug.has(slug)) racialPowersBySlug.set(slug, []);
      racialPowersBySlug.get(slug).push(it);
    }
  }

  for (const entry of items) {
    const it = entry.item;
    if (!it) continue;

    // Vincula poderes raciais a cada Item:race via system.grants + links @UUID na descrição
    if (it.type === 'race') {
      const slug = RACE_NAME_TO_SLUG[it.name];
      const powers = (racialPowersBySlug.get(slug) || []).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      if (powers.length > 0) {
        const choices = powers.map((p) => {
          const pid = detId(`${materialId}:item:poder:${p.name}`);
          return { uuid: `Compendium.compendios-para-t20.pub-livro-base-poderes.Item.${pid}` };
        });
        it.system.grants = [
          {
            title: 'Habilidades de Raça',
            desc: '',
            type: 'multi',
            choices
          }
        ];
        const linksHtml = powers
          .map((p) => {
            const pid = detId(`${materialId}:item:poder:${p.name}`);
            return `<li>@UUID[Compendium.compendios-para-t20.pub-livro-base-poderes.Item.${pid}]{${p.name}}</li>`;
          })
          .join('');
        if (!it.system.description.value.includes('data-linked-race-powers')) {
          it.system.description.value += `<h4 data-linked-race-powers="true">Poderes de Raça Vinculados</h4><ul>${linksHtml}</ul>`;
        }
      }
    }

    // Vincula cada descrição "Origem: <Nome>" ao seu poder exclusivo em Geral / Origem
    if (it.type === 'poder' && entry.origemMeta?.poderUnico) {
      const pName = entry.origemMeta.poderUnico;
      const pid = detId(`${materialId}:item:poder:${pName}`);
      const uuidTag = `@UUID[Compendium.compendios-para-t20.pub-livro-base-poderes.Item.${pid}]{${pName}}`;
      it.system.description.value = it.system.description.value.replace(
        `<p><strong>Poder Único Exclusivo:</strong> ${pName} — `,
        `<p><strong>Poder Único Exclusivo:</strong> ${uuidTag} — `
      );
      delete entry.origemMeta;
    }
  }
  return items;
}

function resolveLivroBaseFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath;
  }
  if (docType === 'Actor') {
    const ndFolder = formatNdFolder(doc.system?.attributes?.nd);
    if (doc.type === 'hazard') {
      return [COMPLEX_HAZARDS.has(doc.name) ? 'Perigos Complexos' : 'Perigos', ndFolder];
    }
    const category = ACTOR_CATEGORY_MAP[doc.name] || 'Ermos & Monstros';
    return [category, ndFolder];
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

  const items = linkRacesAndOrigins([
    ...loadModule('./items-equipamento.js'),
    ...loadModule('./items-magicos.js'),
    ...loadModule('./items-aprimoramentos.js'),
    ...loadModule('./items-racas-classes.js'),
    ...loadModule('./items-poderes-racas.js'),
    ...loadModule('./items-poderes-classes.js'),
    ...loadModule('./items-poderes.js'),
    ...loadModule('./items-deuses-devocao.js'),
    ...loadModule('./items-parceiros.js'),
    ...loadModule('./items-condicoes.js'),
    ...loadModule('./items-doencas.js'),
    ...loadModule('./items-magias.js')
  ].map(normalizeAndTagPower));
  for (const entry of items) {
    const sys = entry.item?.system;
    if (entry.item?.type === 'poder' && Number(sys?.ativacao?.custo || 0) > 0 && (!sys?.ativacao?.execucao || sys.ativacao.execucao === 'passive')) {
      sys.ativacao = { ...(sys.ativacao || {}), execucao: inferPowerExecucao(sys.description?.value) };
    }
  }
  for (const a of actors) {
    for (const emb of (a.embeddedDocs || a.embedded || [])) {
      if (emb.typePath === '!actors.items!' && emb.doc?.type === 'poder' && /^Magias$/i.test(String(emb.doc.name || '').trim())) {
        emb.doc.name = 'Conjuração';
      }
    }
  }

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
