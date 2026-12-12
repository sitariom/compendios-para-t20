#!/usr/bin/env node
/**
 * Remediação completa de Duelo de Dragões (RT20-001 a RT20-020):
 *  1. Restaura os 1.818 sub-registros (`!actors.items!`, `!actors.effects!`,
 *     `!actors.items.effects!`) a partir de `3d6e8d4:packs/Ameacas_T20`, perdidos durante
 *     a migração histórica por edição.
 *  2. Deduplica atores repetidos na mesma edição mantendo a ficha canônica com mais itens
 *     e Defesa fiel ao PDF.
 *  3. Corrige Defesas em desacordo com o PDF (`base = pdfDef - des`, `value = pdfDef`).
 *  4. Mapeia tokens e retratos para PNGs verificados em `assets/tokens/*.png` (sem SVG genérico).
 *  5. Completa todas as 34 perícias canônicas do Tormenta20 via `buildSkills`.
 *  6. Cria e registra os 6 compêndios de Tabelas (`rt20-002/007/008/012/014/016-tabelas`)
 *     extraídos dos PDFs de Duelo de Dragões.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');
const { ClassicLevel } = require('classic-level');

const { generateId, buildSkills } = require('./create-entry');
const { repairBrokenIconPath } = require('./icon-resolver');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const TOKENS_DIR = path.join(ROOT, 'assets', 'tokens');

/** Defesas conferidas diretamente nos PDFs de Duelo de Dragões (correção de subtração dupla / corrupção). */
const PDF_DEFENSE_FIXES = {
  'RT20-002': { 'lobo branco': 14, 'carcaju': 15, 'thalassa': 24 },
  'RT20-003': { 'kobold corajoso': 15, 'kobold patrulheiro': 14, 'hip higgarin': 27 },
  'RT20-004': { 'serpe branca': 23, 'zumbi': 11, 'turba zumbi': 11, 'frisiano': 14 },
  'RT20-005': { 'dame lia': 27, 'arcano de guerra adepto': 22, 'soldado purista': 20 },
  'RT20-006': { 'cavaleiro iniciante': 22, 'serpe jovem': 20, 'hanalendariana': 55, 'dame lia': 27 },
  'RT20-007': { 'kallyagrai do veneno superior': 28 },
  'RT20-008': { 'capitão tabalinn': 31, 'alvolis': 22, 'ária / aranzirius': 31, 'acácia': 24 },
  'RT20-010': { 'duplo cultista': 34 }
};

/** Regras semânticas por palavra-chave para PNGs existentes em `assets/tokens/`. */
const ARCHETYPE_TOKEN_RULES = [
  [/sckhar,|mzzileyn|hanalendariana|aranzirius|drag[aã]o|vener[aá]vel|koivus/i, 'serpe-ancia.png'],
  [/revoada|revoada de serpes/i, 'revoada-de-serpes.png'],
  [/serpe/i, 'serpe-ancia.png'],
  [/kobold/i, 'kobold-patrulheiro.png'],
  [/lacedon/i, 'lacedon-lacerado.png'],
  [/turba zumbi|horda|tropa/i, 'tropa-de-mortos.png'],
  [/zumbi|morto/i, 'zumbi-fullgori.png'],
  [/verme/i, 'verme-da-areia.png'],
  [/troll/i, 'lagann-troll.png'],
  [/minotauro|manada/i, 'minotauro-agiota.png'],
  [/glop/i, 'glop-de-oleo.png'],
  [/lobo|carcaju|gorlogg|urso/i, 'lobisomem-predador-urbano.png'],
  [/megalodon|mega-selako|selako|cardume|piranha/i, 'licantropo-selako-terror-dos-mares.png'],
  [/besouro|enxame/i, 'enxame-caustico.png'],
  [/corcel|golem|construto|est[aá]tua|simulacro/i, 'kharad-mecanizado.png'],
  [/cavaleiro|sir |dame |ginete|paladino/i, 'sir-massimilliann.png'],
  [/purista|recruta|soldado|sargento|guarda|marujo|capanga|saqueador|b[aá]rbaro|rebelde|bando/i, 'soldado-reinado.png'],
  [/cl[eé]rig|sacerdote/i, 'sacerdote-caido.png'],
  [/cultista|kallyagrai|kallyanach|ceifador|duplo/i, 'cultista-da-pureza-divina.png'],
  [/dracomante|arcano|mago|feiti|mari |zaldrin|vitruvio|vitr[uú]vio|trina|tannara|edauros|razza|stridnix|khirollandra|zadbb?lein|lyuba|saragi|thalassa|ac[aá]cia|alvolis|veskaranda|frisiano|hip |moggo|zakkrad|dennis|tabalinn|elias|gatuno|trishantyr|oger|ogra|mineiros|uriel|safira|nicanor|orendir|mojo/i, 'eucharion-do-fullgor.png']
];

const DUELO_TABLES = [
  {
    ed: '02',
    material: 'RT20-002',
    titulo: 'Duelo de Dragões — Edição 2',
    tables: [
      {
        name: 'Tabela: Encontros nas Uivantes',
        formula: '1d6',
        pagina: 14,
        entries: [
          [1, 1, 'Lobos desgarrados (Dois lobos brancos, p. 19)'],
          [2, 2, 'Fonte termal (+5 em Fortitude contra frio; cura dano por frio)'],
          [3, 3, 'Lobo solitário (Lobo branco faminto com 7 PV; Adestramento CD 15)'],
          [4, 4, 'Presente inesperado (Poção de Curar Ferimentos 2d8+2; Misticismo CD 20)'],
          [5, 5, 'Armadilha (Fosso oculto: Reflexos CD 15 ou sofre 1d6 de impacto)'],
          [6, 6, 'Guerreiro caído (Escudo pesado reforçado intacto sob a neve)']
        ]
      }
    ]
  },
  {
    ed: '07',
    material: 'RT20-007',
    titulo: 'Duelo de Dragões — Edição 7',
    tables: [
      {
        name: 'Encontros Aleatórios (Caverna do Deus Dragão)',
        formula: '1d12',
        pagina: 9,
        entries: [
          [1, 6, 'Nenhum encontro'],
          [7, 7, '1d6 kobolds patrulheiros'],
          [8, 8, '1d6 cultistas'],
          [9, 9, '1d3 kallyagrai do veneno inferiores'],
          [10, 10, 'Patrulha kobold'],
          [11, 11, '1d6 cultistas e 1 kallyagrai do veneno inferior'],
          [12, 12, 'Serpe']
        ]
      }
    ]
  },
  {
    ed: '08',
    material: 'RT20-008',
    titulo: 'Duelo de Dragões — Edição 8',
    tables: [
      {
        name: 'Nomes de Tribos — Animal',
        formula: '1d6',
        pagina: 8,
        entries: [
          [1, 1, 'Urso'],
          [2, 2, 'Lobo'],
          [3, 3, 'Gorlogg'],
          [4, 4, 'Aranha'],
          [5, 5, 'Águia'],
          [6, 6, 'Cervo']
        ]
      },
      {
        name: 'Nomes de Tribos — Característica',
        formula: '1d6',
        pagina: 8,
        entries: [
          [1, 1, 'Cinzento'],
          [2, 2, 'Feroz'],
          [3, 3, 'Invencível'],
          [4, 4, 'Imortal'],
          [5, 5, 'Púrpura'],
          [6, 6, 'Rubro']
        ]
      },
      {
        name: 'Encontros à Margem do Rio',
        formula: '1d6',
        pagina: 9,
        entries: [
          [1, 2, 'Nada acontece'],
          [3, 3, 'Peixes saltadores'],
          [4, 4, 'Gorlogg engasgado'],
          [5, 5, 'Bárbaros!'],
          [6, 6, 'Mais Bárbaros!']
        ]
      }
    ]
  },
  {
    ed: '12',
    material: 'RT20-012',
    titulo: 'Duelo de Dragões — Edição 12',
    tables: [
      {
        name: 'Encontros a Caminho do Lago',
        formula: '1d6',
        pagina: 5,
        entries: [
          [1, 1, 'Nada acontece'],
          [2, 2, 'Patrulha do exército'],
          [3, 3, 'Carroça de carne seca'],
          [4, 4, 'Alquimista itinerante'],
          [5, 5, 'Procissão de fiéis'],
          [6, 6, 'Caçadores de dragões']
        ]
      },
      {
        name: 'Encontros no Pântano',
        formula: '1d6',
        pagina: 7,
        entries: [
          [1, 1, '2d6 gorloggs (Tormenta20, p. 291)'],
          [2, 2, '1d6 ganchadores (Tormenta20, p. 308)'],
          [3, 3, '1d4+1 falanges (Tormenta20, p. 298)'],
          [4, 4, '1d4 trolls das cavernas (Tormenta20, p. 309)'],
          [5, 5, '1 hidra (Tormenta20, p. 308)'],
          [6, 6, '1 lagash (Tormenta20, p. 308)']
        ]
      }
    ]
  },
  {
    ed: '14',
    material: 'RT20-014',
    titulo: 'Duelo de Dragões — Edição 14',
    tables: [
      {
        name: 'Sobre Dianara',
        formula: '1d6',
        pagina: 11,
        entries: [
          [1, 1, 'Dianara é uma artista talentosa, mas nunca parece conseguir escolher no que vai se concentrar. Já foi cantora, dançarina, pintora…'],
          [2, 2, 'Uma vez Dianara entrou numa briga com o anão Jarggen Forjardente. O coitado ficou de cama por uma semana.'],
          [3, 3, 'Dianara respeitava muito Teluris. Até mais do que respeitava o pai!'],
          [4, 4, 'Assim que chegou na cidade, Dianara foi pega causando arruaça no mercado junto com as crianças Forjardente.'],
          [5, 5, 'Dianara é devota de Sckhar, mas está longe de ser fanática.'],
          [6, 6, 'Dianara adora canções de grandes amores, especialmente aquelas com final trágico.']
        ]
      }
    ]
  },
  {
    ed: '16',
    material: 'RT20-016',
    titulo: 'Duelo de Dragões — Edição 16',
    tables: [
      {
        name: 'Perguntas dos Cavaleiros',
        formula: '1d20',
        pagina: 5,
        entries: [
          [1, 1, 'De onde você veio?'],
          [2, 2, 'Pretende viver em Sckharshantallas pelo resto da vida?'],
          [3, 3, 'Por que se tornou aventureiro?'],
          [4, 4, 'O que acha de nosso reino?'],
          [5, 5, 'Qual a pior parte de enfrentar os servos de Kallyadranoch?'],
          [6, 6, 'O que significa ser aventureiro?'],
          [7, 7, 'É verdade que já trabalhou para a Princesa Khirollandra?'],
          [8, 8, 'Quantas pessoas já matou?'],
          [9, 9, 'Qual o maior tesouro que conquistou?'],
          [10, 10, 'Qual seu maior arrependimento?'],
          [11, 11, 'Qual a cidade mais linda que já visitou?'],
          [12, 12, 'Existe algum ser em toda Arton tão grandioso quanto nosso senhor Sckhar?'],
          [13, 13, 'Qual de nossos pratos locais é o seu favorito?'],
          [14, 14, 'Quantos dragões já matou?'],
          [15, 15, 'Quantos tipos de kallyagrai existem, no final das contas?'],
          [16, 16, 'Para quais deuses oferece suas preces?'],
          [17, 17, 'Quantos dias acha que nosso exército levaria para invadir Valkaria?'],
          [18, 18, 'Há quanto tempo está a serviço da Princesa Stridnix?'],
          [19, 19, 'Qual das princesas é sua favorita?'],
          [20, 20, 'As Montanhas Uivantes são mesmo tão frias quanto dizem?']
        ]
      },
      {
        name: 'Presentes para Sckhar',
        formula: '1d20',
        pagina: 15,
        entries: [
          [1, 1, 'Estátua de Sckhar em sua forma de elfo, no estilo titanoeico, feita em aventurina. Dois metros de altura.'],
          [2, 2, 'Pintura pré-tempestuosa retratando os campos de Treckod.'],
          [3, 3, 'Conjunto de anéis dourados, entalhados com escamas de dragão.'],
          [4, 4, 'Túnica feita com couro de dragão.'],
          [5, 5, 'Máscara de baile no estilo ahleniano, feita de couro de dragão.'],
          [6, 6, 'Pintura sobrenaturalista do Dragão da Tormenta em chamas.'],
          [7, 7, 'Par de luvas de couro de basilisco decorada com fios de mitral.'],
          [8, 8, 'Cetro de adamante com a ponta no formato de uma garra de dragão, segurando uma ametista.'],
          [9, 9, 'Busto de Sckhar esculpido em mitral.'],
          [10, 10, 'Um ovo de grifo.'],
          [11, 11, 'Transcrição a mão do roteiro da peça Duelo de Dragões, em élfico. Encadernado em couro de serpe.'],
          [12, 12, 'Frasco ornamentado contendo a essência de um elemental de fogo.'],
          [13, 13, 'Capacete estilizado como mandíbula de dragão.'],
          [14, 14, 'Premiado cavalo de corrida de Namalkah.'],
          [15, 15, 'Pintura de Sckhar, Stridnix e Khirollandra no estilo régio.'],
          [16, 16, 'Réplica extremamente fiel da coroa de Beluhga, em gelo eterno.'],
          [17, 17, 'Cimitarra feita inteiramente de ouro, no estilo de Halak-Tûr.'],
          [18, 18, 'Manopla de adamante com dimensões abrutalhadas. Os nós dos dedos são enfeitados com esferas de aço-rubi, imitando os Rubis da Virtude.'],
          [19, 19, 'Coleção de manuais de medicina de Salistick.'],
          [20, 20, 'Busto de Beluga em gelo eterno.']
        ]
      }
    ]
  }
];

function slugifyName(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveDueloToken(name, availableSet) {
  const slug = slugifyName(name);
  if (availableSet.has(`${slug}.png`)) return `modules/compendios-para-t20/assets/tokens/${slug}.png`;
  for (const [re, file] of ARCHETYPE_TOKEN_RULES) {
    if (re.test(name) && availableSet.has(file)) {
      return `modules/compendios-para-t20/assets/tokens/${file}`;
    }
  }
  return availableSet.has('serpe-ancia.png')
    ? 'modules/compendios-para-t20/assets/tokens/serpe-ancia.png'
    : `modules/compendios-para-t20/assets/tokens/${[...availableSet][0]}`;
}

function loadHistoricalSubkeys(tmpRoot) {
  const files = execSync('git ls-tree -r --name-only 3d6e8d4 -- packs/Ameacas_T20', {
    cwd: ROOT,
    encoding: 'utf8'
  })
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);

  const histDir = path.join(tmpRoot, 'hist-ameacas');
  fs.mkdirSync(histDir, { recursive: true });
  for (const f of files) {
    const base = path.basename(f);
    if (base === 'LOCK') continue;
    const buf = execSync(`git show 3d6e8d4:${f}`, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
    fs.writeFileSync(path.join(histDir, base), buf);
  }
  return histDir;
}

async function readHistoricalSubsByActor(histDir) {
  const db = new ClassicLevel(histDir, { valueEncoding: 'json' });
  await db.open();
  const subsByActor = new Map();
  for await (const [k, v] of db.iterator()) {
    if (!k.startsWith('!actors.')) continue;
    const aid = k.split('!')[2]?.split('.')[0];
    if (!aid) continue;
    if (!subsByActor.has(aid)) subsByActor.set(aid, []);
    subsByActor.get(aid).push([k, v]);
  }
  await db.close();
  return subsByActor;
}

function chooseCanonicalActor(group, subsByActor, targetDef) {
  return [...group].sort((a, b) => {
    const aDef = a.system?.attributes?.defesa?.value ?? 0;
    const bDef = b.system?.attributes?.defesa?.value ?? 0;
    const aMatch = targetDef != null ? (aDef === targetDef ? 1 : 0) : 0;
    const bMatch = targetDef != null ? (bDef === targetDef ? 1 : 0) : 0;
    if (aMatch !== bMatch) return bMatch - aMatch;
    if (targetDef == null && aDef !== bDef) return bDef - aDef;

    const aSubs = subsByActor.get(a._id) || [];
    const bSubs = subsByActor.get(b._id) || [];
    // Prefere ficha sem nomes de item duplicados ("Veneno" duplicado) e com quantidade saudável
    const aUniqueNames = new Set(aSubs.filter(([k]) => k.startsWith('!actors.items!')).map(([, v]) => v.name)).size;
    const bUniqueNames = new Set(bSubs.filter(([k]) => k.startsWith('!actors.items!')).map(([, v]) => v.name)).size;
    if (aUniqueNames !== bUniqueNames) return bUniqueNames - aUniqueNames;
    return bSubs.length - aSubs.length;
  })[0];
}

function ensurePackInModuleJson(mod, { name, label, packPath, type, ed }) {
  if (!mod.packs.some((p) => p.name === name)) {
    mod.packs.push({ name, label, path: packPath, type, system: 'tormenta20' });
  }
  const rev = (mod.packFolders || []).find((f) => f.name === 'Revista Tormenta 20');
  const duelo = (rev?.folders || []).find((f) => /Duelo de Drag/i.test(f.name));
  const edFolder = (duelo?.folders || []).find((f) => f.name === `Edição ${ed}`);
  if (edFolder && !edFolder.packs.includes(name)) {
    edFolder.packs.push(name);
  }
}

async function writeTablePack(spec) {
  const packName = `rt20-0${spec.ed}-tabelas`;
  const packRel = `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-${spec.ed}/${packName}`;
  const packDir = path.join(ROOT, packRel);
  if (fs.existsSync(packDir)) fs.rmSync(packDir, { recursive: true, force: true });
  fs.mkdirSync(packDir, { recursive: true });

  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  const batch = db.batch();
  const now = Date.now();
  for (const t of spec.tables) {
    const tid = generateId();
    const resIds = [];
    for (const [min, max, txt] of t.entries) {
      const rid = generateId();
      resIds.push(rid);
      batch.put(`!tables.results!${tid}.${rid}`, {
        _id: rid,
        type: 'text',
        text: txt,
        name: txt.slice(0, 60),
        img: 'icons/svg/d20-grey.svg',
        weight: 1,
        range: [min, max],
        drawn: false,
        flags: {}
      });
    }
    batch.put(`!tables!${tid}`, {
      _id: tid,
      name: `${t.name} (${spec.material})`,
      img: 'icons/svg/d20-grey.svg',
      description: `<p>Tabela transcrita de <em>${spec.titulo}, p. ${t.pagina}</em>.</p>`,
      results: resIds,
      formula: t.formula,
      replacement: true,
      displayRoll: true,
      folder: null,
      sort: 0,
      ownership: { default: 0 },
      flags: { compendios: { material: spec.material, pagina: t.pagina } },
      _stats: {
        coreVersion: '13.351',
        systemId: 'tormenta20',
        systemVersion: '1.5.015',
        createdTime: now,
        modifiedTime: now,
        lastModifiedBy: 'kL8nfmJOQTqjeU2x'
      }
    });
  }
  await batch.write();
  await db.close();
  fs.rmSync(path.join(packDir, 'LOCK'), { force: true });
  return { name: packName, label: `Tabelas (${spec.material})`, packPath: packRel, type: 'RollTable', ed: spec.ed };
}

async function main() {
  const tokensAvail = new Set(fs.readdirSync(TOKENS_DIR).filter((f) => f.endsWith('.png')));
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'remediar-duelo-'));

  try {
    console.log('[1/4] Extraindo sub-registros históricos de 3d6e8d4:packs/Ameacas_T20...');
    const histDir = loadHistoricalSubkeys(tmpRoot);
    const subsByActor = await readHistoricalSubsByActor(histDir);
    console.log(`      ${subsByActor.size} atores históricos indexados.`);

    let keptTotal = 0;
    let dedupedTotal = 0;
    let subsRestored = 0;
    let defFixed = 0;
    let tokFixed = 0;

    console.log('[2/4] Remediando packs rt20-001..020-ameacas...');
    for (let i = 1; i <= 20; i++) {
      const ed = String(i).padStart(2, '0');
      const matId = `RT20-0${ed}`;
      const packDir = path.join(ROOT, 'packs/revistas/revista-tormenta-20/duelo-de-dragoes', `edicao-${ed}`, `rt20-0${ed}-ameacas`);
      const copyDir = path.join(tmpRoot, `read-${ed}`);
      fs.cpSync(packDir, copyDir, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });

      const rdb = new ClassicLevel(copyDir, { valueEncoding: 'json' });
      await rdb.open();
      const actors = [];
      for await (const [k, v] of rdb.iterator()) {
        if (k.startsWith('!actors!') && !k.includes('.')) actors.push(v);
      }
      await rdb.close();

      // Agrupar por nome normalizado para deduplicação
      const byName = new Map();
      for (const a of actors) {
        const key = a.name.toLowerCase().trim();
        if (!byName.has(key)) byName.set(key, []);
        byName.get(key).push(a);
      }

      const outDocs = new Map();
      const fixes = PDF_DEFENSE_FIXES[matId] || {};

      for (const [normName, group] of byName) {
        const targetDef = fixes[normName] ?? null;
        const winner = group.length === 1 ? group[0] : chooseCanonicalActor(group, subsByActor, targetDef);
        dedupedTotal += group.length - 1;
        keptTotal++;

        const doc = JSON.parse(JSON.stringify(winner));
        doc.folder = null;

        // 1. Corrigir Defesa se conhecida no PDF
        const des = Number(doc.system?.atributos?.des?.value ?? doc.system?.atributos?.des?.base ?? 0);
        if (targetDef != null && doc.system?.attributes?.defesa) {
          if (doc.system.attributes.defesa.value !== targetDef || doc.system.attributes.defesa.base !== targetDef - des) {
            doc.system.attributes.defesa.base = targetDef - des;
            doc.system.attributes.defesa.value = targetDef;
            defFixed++;
          }
        }

        // 2. Completar 34 perícias canônicas preservando valores existentes
        const fullSkills = buildSkills(doc.system?.attributes?.nd ?? 1, {
          for: doc.system?.atributos?.for?.value ?? 0,
          des,
          con: doc.system?.atributos?.con?.value ?? 0,
          int: doc.system?.atributos?.int?.value ?? 0,
          sab: doc.system?.atributos?.sab?.value ?? 0,
          car: doc.system?.atributos?.car?.value ?? 0
        });
        doc.system.pericias = { ...fullSkills, ...(doc.system.pericias || {}) };

        // 3. Token 2MTT verificado
        const desiredToken = resolveDueloToken(doc.name, tokensAvail);
        if (doc.img !== desiredToken || doc.prototypeToken?.texture?.src !== desiredToken) {
          doc.img = desiredToken;
          if (!doc.prototypeToken) doc.prototypeToken = {};
          if (!doc.prototypeToken.texture) doc.prototypeToken.texture = {};
          doc.prototypeToken.texture.src = desiredToken;
          tokFixed++;
        }

        // 4. Restaurar sub-registros (!actors.items!, !actors.effects!, !actors.items.effects!)
        const subs = subsByActor.get(doc._id) || [];
        const itemIds = [];
        const effectIds = [];
        for (const [sk, sv] of subs) {
          const cloned = JSON.parse(JSON.stringify(sv));
          if (sk.startsWith('!actors.items!')) {
            if (cloned.img) cloned.img = repairBrokenIconPath(cloned.img, { name: cloned.name, type: cloned.type });
            itemIds.push(cloned._id);
          } else if (sk.startsWith('!actors.effects!') && !sk.includes('.items.')) {
            if (cloned.icon) cloned.icon = repairBrokenIconPath(cloned.icon, { name: cloned.name, type: 'poder' });
            if (cloned.img) cloned.img = repairBrokenIconPath(cloned.img, { name: cloned.name, type: 'poder' });
            effectIds.push(cloned._id);
          }
          outDocs.set(sk, cloned);
          subsRestored++;
        }
        if (itemIds.length) doc.items = itemIds;
        if (effectIds.length) doc.effects = effectIds;

        outDocs.set(`!actors!${doc._id}`, doc);
      }

      // Reescrever LevelDB limpo
      fs.rmSync(packDir, { recursive: true, force: true });
      fs.mkdirSync(packDir, { recursive: true });
      const wdb = new ClassicLevel(packDir, { valueEncoding: 'json' });
      await wdb.open();
      const batch = wdb.batch();
      for (const [k, v] of outDocs) batch.put(k, v);
      await batch.write();
      await wdb.close();
      fs.rmSync(path.join(packDir, 'LOCK'), { force: true });
    }

    console.log(`      Mantidos: ${keptTotal} atores | Deduplicados: ${dedupedTotal} | Sub-registros restaurados: ${subsRestored} | Defesas corrigidas: ${defFixed} | Tokens PNG aplicados: ${tokFixed}`);

    console.log('[3/4] Criando packs de RollTables ausentes de Duelo (02, 07, 08, 12, 14, 16)...');
    const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
    for (const spec of DUELO_TABLES) {
      const reg = await writeTablePack(spec);
      ensurePackInModuleJson(mod, reg);
      console.log(`      ${reg.name}: ${spec.tables.length} tabela(s)`);
    }
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
    console.log('[4/4] Concluído com sucesso.');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
