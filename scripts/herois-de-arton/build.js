#!/usr/bin/env node
/**
 * Pipeline declarativo v3.2.1 — Tormenta 20: Heróis de Arton (Jogo do Ano)
 * ID: PUB-HEROIS-DE-ARTON | Prefixo: pub-herois-de-arton-* | Pasta: packs/publicacoes/herois-de-arton/
 *
 * Uso:
 *   node scripts/herois-de-arton/build.js            # dry-run (valida sem gravar)
 *   node scripts/herois-de-arton/build.js --apply    # valida e grava packs + module.json
 */

const fs = require('fs');
const path = require('path');
const { buildAndWriteMaterial, detId } = require('../lib/v3-pack-writer');
const { inferPowerExecucao } = require('../lib/d29-universal-schema-rules');

const MATERIAL_ID = 'PUB-HEROIS-DE-ARTON';
const PACK_PREFIX = 'pub-herois-art';

const NEW_RACE_NAME_TO_SLUG = {
  'Duende': 'duende',
  'Eiradaan': 'eiradaan',
  'Galokk': 'galokk',
  'Meio-Elfo': 'meio-elfo',
  'Sátiro': 'satiro'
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
  duende: 'Duende',
  eiradaan: 'Eiradaan',
  elfo: 'Elfo',
  galokk: 'Galokk',
  goblin: 'Goblin',
  golem: 'Golem',
  humano: 'Humano',
  hynne: 'Hynne',
  kliren: 'Kliren',
  lefou: 'Lefou',
  medusa: 'Medusa',
  'meio-elfo': 'Meio-Elfo',
  minotauro: 'Minotauro',
  osteon: 'Osteon',
  qareen: 'Qareen',
  satiro: 'Sátiro',
  sereia: 'Sereia e Tritão',
  silfide: 'Sílfide',
  suraggel: 'Suraggel',
  trog: 'Trog',
  outros: 'Outras / Universais'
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
  paladino: 'Paladino',
  treinador: 'Treinador',
  alquimista: 'Alquimista',
  atleta: 'Atleta',
  burgues: 'Burguês',
  duelista: 'Duelista',
  ermitao: 'Ermitão',
  inovador: 'Inovador',
  'machado-de-pedra': 'Machado de Pedra',
  magimarcialista: 'Magimarcialista',
  necromante: 'Necromante',
  santo: 'Santo',
  seteiro: 'Seteiro',
  usurpador: 'Usurpador',
  vassalo: 'Vassalo',
  ventanista: 'Ventanista'
};

const GERAL_SUBTIPO_LABELS = {
  combate: 'Combate',
  concedido: 'Concedido',
  destino: 'Destino',
  magia: 'Magia',
  tormenta: 'Tormenta',
  distincao: 'Distinção',
  origem: 'Origem',
  parceiro: 'Parceiro',
  geral: 'Geral'
};

const PORTE_LABELS = {
  min: 'Minúscula',
  mod: 'Modesta',
  bas: 'Básica',
  for: 'Formidável',
  gra: 'Grande',
  sup: 'Suprema'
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

  if (name.startsWith('Origem: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Origem');
    entry.folderPath = ['Geral', 'Geral', 'Origens'];
  } else if (sys.tipo === 'origem' || sys.subtipo === 'origem') {
    sys.tipo = 'geral';
    sys.subtipo = 'origem';
    addTag('Poder de Origem');
    entry.folderPath = ['Geral', 'Origem'];
  } else if (name.startsWith('Distinção: ')) {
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
  } else if (name.startsWith('Faixa Etária: ') || name.startsWith('Idade: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Idades Variadas');
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', 'Idades Variadas'];
    }
  } else if (sys.tipo === 'distincao' || sys.subtipo === 'distincao') {
    sys.tipo = 'geral';
    sys.subtipo = 'distincao';
    addTag('Poder de Distinção');
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', 'Distinção'];
    }
  } else if (name.startsWith('Complicação: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Complicação');
    entry.folderPath = ['Geral', 'Geral', 'Complicações'];
  } else if (name.startsWith('Papel no Grupo: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Papel no Grupo');
    entry.folderPath = ['Geral', 'Geral', 'Papéis no Grupo'];
  } else if (name.startsWith('Objetivo Heroico: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Objetivo Heroico');
    entry.folderPath = ['Geral', 'Geral', 'Objetivos Heroicos'];
  } else if (name.startsWith('Construção: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Domínio');
    addTag('Construção');
    entry.folderPath = ['Geral', 'Geral', 'Domínios', 'Construções'];
  } else if (name.startsWith('Unidade Militar: ')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    addTag('Domínio');
    addTag('Unidade Militar');
    entry.folderPath = ['Geral', 'Geral', 'Domínios', 'Unidades Militares'];
  } else if (tags.includes('Poder de Grupo')) {
    sys.tipo = 'geral';
    sys.subtipo = 'geral';
    entry.folderPath = ['Geral', 'Geral', 'Poderes de Grupo'];
  } else if (sys.tipo === 'racial') {
    const label = RACA_LABELS[sys.subtipo] || sys.subtipo || 'Outras / Universais';
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Racial', label];
    }
  } else if (sys.tipo === 'classe') {
    const label = CLASSE_LABELS[sys.subtipo] || sys.subtipo || 'Outras';
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Classe', label];
    }
  } else {
    sys.tipo = 'geral';
    const validSub = GERAL_SUBTIPO_LABELS[sys.subtipo] ? sys.subtipo : 'geral';
    sys.subtipo = validSub;
    if (!Array.isArray(entry.folderPath) || entry.folderPath.length === 0) {
      entry.folderPath = ['Geral', GERAL_SUBTIPO_LABELS[validSub]];
    }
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

function linkRacesAndOrigins(items) {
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

    // Vincula poderes raciais a cada nova Item:race via system.grants + @UUID na descrição (Gate D10)
    if (it.type === 'race') {
      const slug = NEW_RACE_NAME_TO_SLUG[it.name];
      const powers = (racialPowersBySlug.get(slug) || []).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      if (powers.length > 0) {
        const choices = powers.map((p) => {
          const pid = detId(`${MATERIAL_ID}:item:poder:${p.name}`);
          return { uuid: `Compendium.compendios-para-t20.${PACK_PREFIX}-poderes.Item.${pid}` };
        });
        it.system.grants = [
          {
            title: 'Habilidades e Poderes de Raça',
            desc: '',
            type: 'multi',
            choices
          }
        ];
        const linksHtml = powers
          .map((p) => {
            const pid = detId(`${MATERIAL_ID}:item:poder:${p.name}`);
            return `<li>@UUID[Compendium.compendios-para-t20.${PACK_PREFIX}-poderes.Item.${pid}]{${p.name}}</li>`;
          })
          .join('');
        if (!it.system.description.value.includes('data-linked-race-powers')) {
          it.system.description.value += `<h4 data-linked-race-powers="true">Poderes de Raça Vinculados</h4><ul>${linksHtml}</ul>`;
        }
      }
    }

    // Vincula cada "Origem: <Nome>" ao seu poder exclusivo em Geral / Origem (Regra 19)
    if (it.type === 'poder' && entry.origemMeta?.poderUnico) {
      const pName = entry.origemMeta.poderUnico;
      const pid = detId(`${MATERIAL_ID}:item:poder:${pName}`);
      const uuidTag = `@UUID[Compendium.compendios-para-t20.${PACK_PREFIX}-poderes.Item.${pid}]{${pName}}`;
      it.system.description.value = it.system.description.value.replace(
        `<p><strong>Poder Único Exclusivo:</strong> ${pName} — `,
        `<p><strong>Poder Único Exclusivo:</strong> ${uuidTag} — `
      );
      delete entry.origemMeta;
    }

    // Vincula cada "Distinção: <Nome>" à sua "Marca da Distinção: ..." independente
    if (it.type === 'poder' && entry.distMeta?.marcaNome) {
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

function resolveHeroisFolder(docType, doc, entry) {
  if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
    return entry.folderPath;
  }
  if (docType === 'Actor') {
    if (doc.type === 'bases') {
      const pLabel = PORTE_LABELS[doc.system?.porte] || 'Modelos';
      return ['Bases', pLabel];
    }
    const ndFolder = formatNdFolder(doc.system?.attributes?.nd);
    if (doc.type === 'hazard') return ['Perigos', ndFolder];
    return ['Atores', ndFolder];
  }
  if (docType === 'Item') {
    if (doc.type === 'magia') {
      const circ = Number(doc.system?.circulo || 1);
      const esc = ESCOLA_LABELS[doc.system?.escola] || String(doc.system?.escola || 'Outras');
      return [`${circ}º Círculo`, esc];
    }
    if (doc.type === 'comodo') return ['Bases', 'Cômodos'];
    if (doc.type === 'mobilia') return ['Bases', 'Mobílias'];
  }
  return null;
}

async function main() {
  const apply = process.argv.includes('--apply');

  const actors = loadModule('./actors.js');

  const rawItems = [
    ...loadModule('./items-racas-classes.js'),
    ...loadModule('./items-origens.js'),
    ...loadModule('./items-poderes-racas.js'),
    ...loadModule('./items-poderes-classes.js'),
    ...loadModule('./items-poderes-variantes.js'),
    ...loadModule('./items-poderes-gerais.js'),
    ...loadModule('./items-distincoes-1.js'),
    ...loadModule('./items-distincoes-2.js'),
    ...loadModule('./items-equipamentos.js'),
    ...loadModule('./items-bases.js'),
    ...loadModule('./items-dominios.js'),
    ...loadModule('./items-magias.js'),
    ...loadModule('./items-encantos.js'),
    ...loadModule('./items-magicos.js'),
    ...loadModule('./items-idades.js'),
    ...loadModule('./items-opcionais.js')
  ].map(normalizeAndTagPower);

  const items = linkRacesAndOrigins(deduplicateItems(rawItems));
  for (const entry of items) {
    const sys = entry.item?.system;
    if (entry.item?.type === 'poder' && Number(sys?.ativacao?.custo || 0) > 0 && (!sys?.ativacao?.execucao || sys.ativacao.execucao === 'passive')) {
      sys.ativacao = { ...(sys.ativacao || {}), execucao: inferPowerExecucao(sys.description?.value) };
    }
  }

  const tables = loadModule('./tables.js');
  const macros = loadModule('./macros.js');
  const buildJournals = require('./journals.js');
  const journals = buildJournals({ actors, items, tables, macros });

  const spec = {
    id: MATERIAL_ID,
    titulo: 'Tormenta 20 — Heróis de Arton (JdA)',
    tituloCurto: 'Heróis de Arton',
    packPrefix: PACK_PREFIX,
    basePath: 'packs/publicacoes/herois-de-arton',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'Tormenta 20 — Heróis de Arton (JdA)',
    requireImmersiveFlavor: true,
    requireFullJournalLinks: true,
    folderResolver: resolveHeroisFolder,
    actors,
    items,
    tables,
    journals,
    macros
  };

  console.log(`📚 ${MATERIAL_ID} — ${actors.length} atores/bases | ${items.length} itens | ${tables.length} tabelas | ${journals.length} diários | ${macros.length} macros`);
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
