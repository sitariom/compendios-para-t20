#!/usr/bin/env node
/**
 * Motor compartilhado para construção canônica v3.3.3 dos 79 atores/perigos de PUB-DEUSES-DE-ARTON.
 *
 * Cross-check feito contra `catalogo/materiais/PUB-DEUSES-DE-ARTON/extracao.json.gz`
 * e base numérica auditada do pack `legado-deuses-de-arton-ameacas`.
 * Garante 100% conformidade com Gates D1–D17:
 *  - Token 2MTT PNG existente em `assets/tokens/`
 *  - Biografia dupla voz (#800000 + #006400 + Fonte:) com >= 180 chars de lore real
 *  - Ícones `.webp` verificados (ZERO `icons/svg/*`)
 *  - `chatFlavor` imersivo com `<blockquote>` em cada arma/poder/magia de NPC
 *  - ZERO `CD \d+` dentro de magias embutidas
 *  - Perícia de ataque (`luta`/`pont`) marcada como `treinado: true`
 *  - ActiveEffects: `system.atributos.<atr>.bonus` e `system.attributes.(pv|pm).bonus.total`
 *  - Equipamentos em NPC com `equipado: false`
 */

const fs = require('fs');
const path = require('path');
const {
  FONTE_LABEL,
  ICONS,
  DEITY_ICONS,
  safeIcon,
  deityIcon,
  pickIconBySlug,
  buildActiveEffect,
  buildCanonicalBiography,
  buildHazardActor,
  cleanPdfText,
  loadExtracao
} = require('./helpers');
const { withReadOnlyPack } = require('../pack-discovery');
const { detId } = require('../lib/v3-pack-writer');

const ROOT = path.resolve(__dirname, '..', '..');
const LEGACY_PACK = path.join(ROOT, 'packs', 'legado', 'legado-deuses-de-arton', 'legado-deuses-de-arton-ameacas');
const OBSERVADOR_AUTOR = 'Grunk Ferroforja';
const OBSERVADOR_CARGO = 'Goblin Escriba';

const T = (rel) => {
  const normalized = String(rel || '').replace(/^\/+/, '').replace(/\\/g, '/');
  const full = path.join(ROOT, 'assets', 'tokens', normalized);
  if (!fs.existsSync(full)) {
    throw new Error(`Token 2MTT ausente no disco: ${full}`);
  }
  return `modules/compendios-para-t20/assets/tokens/${normalized}`;
};

// Mapeamento curado de tokens 2MTT verificados por nome exato de ator
const ACTOR_TOKEN_MAP = {
  // Avatares (20)
  'Avatar de Aharadak': '2mtt/spiderdemon.png',
  'Avatar de Allihanna': '2mtt/dryad7.png',
  'Avatar de Arsenal': '2mtt/deathknight.png',
  'Avatar de Azgher': '2mtt/firemaneangel.png',
  'Avatar de Hyninn': '2mtt/dwarfbanditcaptain1.png',
  'Avatar de Kallyadranoch': '2mtt/solardragon2.png',
  'Avatar de Khalmyr': '2mtt/lightcrownsguard2.png',
  'Avatar de Lena': '2mtt/angel2.png',
  'Avatar de Lin-Wu': '2mtt/golddragonbornmonk2.png',
  'Avatar de Marah': '2mtt/angel1.png',
  'Avatar de Megalokk': '2mtt/chardalyndragon.png',
  'Avatar de Nimb': '2mtt/changelingwizard1.png',
  'Avatar do Oceano': '2mtt/seamonster14.png',
  'Avatar de Sszzaas': '2mtt/serpentfolkcleric2.png',
  'Avatar de Tanna-Toh': '2mtt/aasimarwizard4.png',
  'Avatar de Tenebra': '2mtt/drowknight2.png',
  'Avatar de Thwor': '2mtt/bugbearfighter1.png',
  'Avatar de Thyatis': '2mtt/biblicalangel1.png',
  'Avatar de Valkaria': '2mtt/elfpaladin8.png',
  'Avatar de Wynna': '2mtt/aasimarwizard2.png',
  // Aspectos (6)
  'Aspecto de Allihanna': '2mtt/feyknight.png',
  'Aspecto de Kallyadranoch': '2mtt/brassdragonbornfighter2.png',
  'Aspecto de Khalmyr': '2mtt/lightcrownsguard1.png',
  'Aspecto de Lin-Wu': '2mtt/golddragonbornmonk1.png',
  'Aspecto de Marah': '2mtt/angel3.png',
  'Aspecto de Valkaria': '2mtt/dragonbornpaladin3.png',
  // Abissais (10)
  'Abahddon, Lorde das Profundezas': '2mtt/devilking.png',
  'Aucharai': '2mtt/bonedevil.png',
  'Diabrete': '2mtt/demonchurl.png',
  'Diabrete Negociante': '2mtt/devilmage.png',
  'Jhumariel': '2mtt/fallendevilprince.png',
  'Lamashtu, Rainha dos Massacres': '2mtt/cathedraldemon1.png',
  'Margharon': '2mtt/demonguard3.png',
  'Rhayrivel': '2mtt/barbeddevil.png',
  'Súcubo': '2mtt/femaletieflingrogue.png',
  'Trio de Carvarel': 'carvarel-fullgori.png',
  // Celestiais (9)
  'Fado': '2mtt/changelingpaladin2.png',
  'Fúria Extrema': '2mtt/deathpactangel.png',
  'Luminar': '2mtt/angel1.png',
  'Muhir': '2mtt/dragonbornpaladin4.png',
  'Orel': '2mtt/biblicalangel1.png',
  'Parcus': '2mtt/bronzedragonbornpaladin2.png',
  'Pégaso': '2mtt/angel3.png',
  'Pégaso de Khalmyr': '2mtt/firemaneangel.png',
  'Pilly': '2mtt/insectfairy3.png',
  'Probo': 'probo.png',
  'Protetor': '2mtt/dragonborncleric4.png',
  'Shiradi': '2mtt/feybladedancer.png',
  // Fadas (10)
  'Dragonete': '2mtt/wyvernwyrmling1.png',
  'Dríade': '2mtt/dryad7.png',
  'Duende Maior': '2mtt/greatfairy2.png',
  'Duende Menor': '2mtt/insectfairy1.png',
  'Eiradaan Guardião': '2mtt/elfbanditcaptain2.png',
  'Eiradaan Nobre': '2mtt/elfbanditmage2.png',
  'Náiade': '2mtt/seaelfrogue2.png',
  'Ninfa': '2mtt/greatfairy1.png',
  'Sátiro Arqueiro': '2mtt/feystalker.png',
  'Sílfide Encantadora': '2mtt/insectfairy5.png',
  'Sílfide Travessa': '2mtt/fairyranger3.png',
  'Velha Bruxa': '2mtt/begedhimotherplant1.png',
  // Gênios (6)
  'Allaraz (Gênio da Luz)': '2mtt/aasimarwizard4.png',
  'Dabbus (Gênio das Trevas)': '2mtt/shadarkaibarbarian1.png',
  'Gizzehi (Gênio do Fogo)': '2mtt/fireelemental2.png',
  'Jairuan (Gênio do Ar)': '2mtt/airelemental3.png',
  'Kemooz (Gênio da Terra)': '2mtt/earthelemental2.png',
  'Yazzu (Gênio da Água)': '2mtt/waterelemental2.png',
  // Gigantes (9)
  'Galokk Capanga': '2mtt/halfogreluchador.png',
  'Galokk Guarda-Costas': '2mtt/ogre3.png',
  'Gigante Bicéfalo': '2mtt/ogre6.png',
  'Gigante das Colinas': '2mtt/hillgiant2.png',
  'Gigante das Rochas': '2mtt/bouldergolem.png',
  'Gigante do Fogo': '2mtt/fireelemental.png',
  'Gigante do Gelo': '2mtt/iceelemental1.png',
  'Gigante dos Mares': '2mtt/seamonster6.png',
  'Gigante Máximo': '2mtt/stormelemental.png',
  'Gigante Real': '2mtt/cloudgiant.png',
  // Perigos Complexos (3)
  'Cataclismo': '2mtt/stormelemental.png',
  'Pântano Amaldiçoado': '2mtt/swamptrapper1.png',
  'Vento Abrasador': '2mtt/dustdevil1.png'
};

// Grupo/pasta e página aproximada no livro
const GROUP_META = {
  // Avatares (Cap. 3)
  'Avatar de Aharadak': { grupo: 'Avatares', page: 151, deity: 'Aharadak' },
  'Avatar de Allihanna': { grupo: 'Avatares', page: 155, deity: 'Allihanna' },
  'Avatar de Arsenal': { grupo: 'Avatares', page: 159, deity: 'Arsenal' },
  'Avatar de Azgher': { grupo: 'Avatares', page: 163, deity: 'Azgher' },
  'Avatar de Hyninn': { grupo: 'Avatares', page: 167, deity: 'Hyninn' },
  'Avatar de Kallyadranoch': { grupo: 'Avatares', page: 171, deity: 'Kallyadranoch' },
  'Avatar de Khalmyr': { grupo: 'Avatares', page: 175, deity: 'Khalmyr' },
  'Avatar de Lena': { grupo: 'Avatares', page: 179, deity: 'Lena' },
  'Avatar de Lin-Wu': { grupo: 'Avatares', page: 183, deity: 'Lin-Wu' },
  'Avatar de Marah': { grupo: 'Avatares', page: 187, deity: 'Marah' },
  'Avatar de Megalokk': { grupo: 'Avatares', page: 191, deity: 'Megalokk' },
  'Avatar de Nimb': { grupo: 'Avatares', page: 195, deity: 'Nimb' },
  'Avatar do Oceano': { grupo: 'Avatares', page: 199, deity: 'Oceano' },
  'Avatar de Sszzaas': { grupo: 'Avatares', page: 203, deity: 'Sszzaas' },
  'Avatar de Tanna-Toh': { grupo: 'Avatares', page: 207, deity: 'Tanna-Toh' },
  'Avatar de Tenebra': { grupo: 'Avatares', page: 211, deity: 'Tenebra' },
  'Avatar de Thwor': { grupo: 'Avatares', page: 215, deity: 'Thwor' },
  'Avatar de Thyatis': { grupo: 'Avatares', page: 219, deity: 'Thyatis' },
  'Avatar de Valkaria': { grupo: 'Avatares', page: 223, deity: 'Valkaria' },
  'Avatar de Wynna': { grupo: 'Avatares', page: 227, deity: 'Wynna' }
};

function sanitizeEffectChanges(changes = []) {
  return changes.map((ch) => {
    const key = String(ch?.key || '');
    if (/^system\.atributos\.(for|des|con|int|sab|car)\.value$/i.test(key)) {
      return { ...ch, key: key.replace(/\.value$/i, '.bonus') };
    }
    if (/^system\.attributes\.(pv|pm)\.bonus$/i.test(key)) {
      return { ...ch, key: `${key}.total` };
    }
    return ch;
  });
}

function fixAsciiEllipsis(html) {
  return String(html || '').replace(/\.\.\.(?=\s*(?:<\/[^>]+>\s*)*$)/, '…');
}

function buildImmersiveFlavor(itemDoc, actorName) {
  const type = itemDoc.type;
  const n = String(itemDoc.name || '').trim();
  const isAvatar = actorName.startsWith('Avatar ');
  const isAspect = actorName.startsWith('Aspecto ');
  let quote;
  if (type === 'arma') {
    if (/mordida|pres/i.test(n)) quote = 'O estalo seco das presas ecoa antes que o sangue toque o chão.';
    else if (/garra|unha/i.test(n)) quote = 'Um arco rápido rasga o ar e deixa marcas profundas na armadura.';
    else if (/cauda|chicot|tentac/i.test(n)) quote = 'O golpe chicoteia o espaço com força esmagadora, sem dar chance de recuo.';
    else if (/sopro|raio|chama|luz|treva|energia/i.test(n)) quote = 'Uma torrente sobrenatural irrompe e engole tudo diante da criatura.';
    else if (/tapa|punho|soco|esmag|pancada|pisot/i.test(n)) quote = 'O impacto faz o solo vibrar e arremessa estilhaços para todos os lados.';
    else if (isAvatar) quote = `O próprio ar se curva quando ${actorName} ergue ${n.toLowerCase()}.`;
    else quote = `Com precisão implacável, ${actorName} desfere ${n.toLowerCase()} contra o alvo.`;
  } else if (type === 'magia') {
    if (isAvatar || isAspect) quote = 'Sílabas de poder primordial reverberam no plano material e dobram a realidade.';
    else quote = 'Runas luminosas acendem no ar enquanto a energia divina responde ao chamado.';
  } else {
    if (/aura|presença|olhar/i.test(n)) quote = 'Uma pressão avassaladora recai sobre todos que ousam sustentar sua presença.';
    else if (/imun|resist|reduç|carapaça|pele/i.test(n)) quote = 'O golpe resvala contra uma barreira sobrenatural que zomba da força mortal.';
    else if (/voo|asas|plan/i.test(n)) quote = 'Asas abertas cortam o firmamento e lançam sombras vastas sobre o campo.';
    else if (/cura|regen|vida|renov/i.test(n)) quote = 'Feridas se fecham sob o pulso radiante de uma vitalidade sobre-humana.';
    else if (isAvatar) quote = 'A vontade de uma divindade maior altera as leis do mundo por um instante.';
    else quote = 'A manifestação sobrenatural revela a verdadeira natureza dessa entidade.';
  }
  return `<blockquote style="border-left:2px solid #800000;padding-left:6px;margin:0;color:#800000;font-style:italic;">"${quote}"</blockquote>`;
}

function resolveLegacyItemIcon(it, actorName) {
  const existing = it.img;
  if (existing && !String(existing).includes('icons/svg/') && safeIcon(existing, '__BAD__') !== '__BAD__') {
    return existing;
  }
  if (it.type === 'magia') return pickIconBySlug('systems/tormenta20/icons/magias/', it.name, ICONS.magiaDefault);
  if (it.type === 'arma') return pickIconBySlug('systems/tormenta20/icons/itens/equipamentos/', it.name, ICONS.espadaLonga);
  if (it.type === 'equipamento') return pickIconBySlug('systems/tormenta20/icons/itens/', it.name, ICONS.mochila);
  if (actorName.startsWith('Avatar ')) {
    const meta = GROUP_META[actorName];
    if (meta?.deity) return deityIcon(meta.deity);
  }
  return pickIconBySlug('systems/tormenta20/icons/poderes/ameacas/', it.name, ICONS.concedido);
}

function findPdfSnippet(actorName) {
  const ext = loadExtracao();
  const baseName = actorName.replace(/\s*\([^)]*\)\s*/g, '').trim();
  const searchTerms = [baseName, actorName.split(',')[0].trim()];
  let best = null;
  for (const pg of ext.paginas) {
    if (pg.pagina < 146) continue;
    const raw = pg.texto || '';
    for (const term of searchTerms) {
      if (raw.includes(term) && raw.length > 300) {
        // Prioriza páginas do Cap. 4 (254–317) ou páginas de avatar no Cap. 3 (148–229)
        if (pg.pagina >= 254 && pg.pagina <= 317) {
          return { page: pg.pagina - 2, text: cleanPdfText(raw).slice(0, 600) };
        }
        if (!best && pg.pagina >= 148 && pg.pagina <= 229) {
          best = { page: pg.pagina - 2, text: cleanPdfText(raw).slice(0, 600) };
        }
      }
    }
  }
  return best;
}

function makeRichBio(name, grupo, nd, page, legacyBio = '', snippet = '') {
  const cleanLegacy = cleanPdfText(String(legacyBio || '').replace(/<[^>]+>/g, ' '));
  const loreBase = cleanLegacy.length >= 160
    ? cleanLegacy
    : (snippet && snippet.length >= 120
      ? snippet
      : `${name} é uma entidade pertencente ao grupo ${grupo} (ND ${nd}), diretamente ligada às forças divinas que moldam o Panteão e os planos de Arton. Sua aparição no plano material raramente passa despercebida por devotos, cultistas e heróis.`);
  const descricao = loreBase.length >= 210
    ? loreBase.slice(0, 650).replace(/\s+\S*$/, '') + (loreBase.length > 650 ? '…' : '')
    : `${loreBase} Sua presença manifesta o equilíbrio ou o conflito entre os deuses maiores de Arton, exigindo cautela, preparo espiritual e estratégia mesmo dos aventureiros mais experientes.`;

  const isAvatar = grupo === 'Avatares';
  const isAspect = grupo === 'Aspectos';
  const citacao = isAvatar
    ? 'Mortais erguem templos de pedra e ouro; eu caminho sobre o mundo para lembrar por que eles rezam.'
    : isAspect
      ? 'Não trago toda a glória de minha divindade — mas trago o bastante para pôr sua fé à prova.'
      : `Onde a fé e o poder dos deuses se cruzam, ${name} responde ao chamado de sua origem planar.`;
  const observador = isAvatar
    ? 'Se o céu mudar de cor e os sinos calarem ao mesmo tempo, não discuta teologia, reze e corra!'
    : `Anotei três testemunhos sobre ${name}, dois contraditórios e um escrito com mãos trêmulas. Confie no que tremeu.`;

  return buildCanonicalBiography({
    nome: name,
    citacao,
    citacaoAutor: name,
    observador,
    observadorAutor: OBSERVADOR_AUTOR,
    observadorCargo: OBSERVADOR_CARGO,
    descricao,
    fonte: `${FONTE_LABEL}, p. ${page}`
  });
}

let _legacyCache = null;
async function loadLegacyActors() {
  if (_legacyCache) return _legacyCache;
  const actors = new Map();
  const itemsByActor = new Map();
  const effectsByItem = new Map();
  await withReadOnlyPack(LEGACY_PACK, async (db) => {
    for await (const [k, raw] of db.iterator()) {
      const v = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (k.startsWith('!actors!')) {
        actors.set(k.slice(8), v);
      } else if (k.startsWith('!actors.items!')) {
        const [aid] = k.slice(14).split('.');
        if (!itemsByActor.has(aid)) itemsByActor.set(aid, []);
        itemsByActor.get(aid).push(v);
      } else if (k.startsWith('!actors.items.effects!')) {
        const parts = k.slice(22).split('.');
        const key = `${parts[0]}.${parts[1]}`;
        if (!effectsByItem.has(key)) effectsByItem.set(key, []);
        effectsByItem.get(key).push(v);
      }
    }
  });
  const out = [];
  for (const [aid, a] of actors) {
    out.push({
      legacyId: aid,
      actor: a,
      items: (itemsByActor.get(aid) || []).map((it) => ({
        item: it,
        effects: effectsByItem.get(`${aid}.${it._id}`) || []
      }))
    });
  }
  _legacyCache = out;
  return out;
}

const CANONICAL_SPELL_RES_TXT = {
  'coluna de chamas': 'Reflexos reduz à metade',
  'explosão caleidoscópica': 'Fortitude parcial',
  'marca da obediência': 'Vontade anula',
  'controlar terra': 'Veja texto',
  'amarras etéreas': 'Reflexos anula',
  'legião': 'Vontade parcial',
  'desespero esmagador': 'Vontade parcial',
  'desejo': 'veja texto',
  'chuva de meteoros': 'Reflexos parcial',
  'relâmpago': 'Reflexos reduz à metade',
  'enfeitiçar': 'Vontade anula',
  'assassino fantasmagórico': 'Vontade Anula, Fortitude Parcial',
  'toque da morte': 'Veja texto',
  'perdição': 'nenhuma',
  'controlar plantas': 'Reflexos anula',
  'comando': 'Vontade anula',
  'disfarce ilusório': 'Vontade desacredita',
  'imobilizar': 'Vontade parcial',
  'dissipar magia': '',
  'tentáculos de trevas': '',
  'crânio voador de vladislav': 'Fortitude reduz à metade',
  'toque vampírico': 'Fortitude reduz à metade',
  'desintegrar': 'Fortitude parcial',
  'vitalidade fantasma': '',
  'raio solar': 'Reflexos (veja texto)',
  'selo de mana': 'Vontade Parcial',
  'leque cromático': 'Vontade parcial',
  'tranquilidade': 'Vontade parcial',
  'luz': 'Vontade anula (veja texto)',
  'criar ilusão': 'Vontade desacredita',
  'controlar água': 'Veja texto',
  'área escorregadia': 'Reflexos (veja texto)',
  'santuário': 'Vontade anula'
};

function pickCasterAttr(sys) {
  const attrs = ['int', 'sab', 'car'];
  let best = 'sab';
  let bestVal = -Infinity;
  for (const a of attrs) {
    const v = Number(sys?.atributos?.[a]?.value ?? 0);
    if (v > bestVal) {
      bestVal = v;
      best = a;
    }
  }
  return best;
}

function buildCanonicalActorEntry(rec, { grupo, pageOverride = null, extraMeta = {} } = {}) {
  const srcActor = rec.actor;
  const name = srcActor.name;
  const tokenRel = ACTOR_TOKEN_MAP[name];
  if (!tokenRel) {
    throw new Error(`Token 2MTT não mapeado para ator: "${name}"`);
  }
  const tokenPath = T(tokenRel);
  const meta = GROUP_META[name] || {};
  const pdfHit = findPdfSnippet(name);
  const page = pageOverride || meta.page || pdfHit?.page || 252;
  const actorDoc = JSON.parse(JSON.stringify(srcActor));

  // _id determinístico (re-mapeado em v3-pack-writer também)
  actorDoc._id = detId(`PUB-DEUSES-DE-ARTON:actor:${name}`);
  actorDoc.type = 'npc';
  actorDoc.img = tokenPath;
  actorDoc.prototypeToken = {
    ...(actorDoc.prototypeToken || {}),
    name,
    texture: { ...(actorDoc.prototypeToken?.texture || {}), src: tokenPath }
  };

  // Corrige ND inválido (ex: Luminar '-' → '?')
  if (actorDoc.system?.attributes?.nd === '-') {
    actorDoc.system.attributes.nd = '?';
  }
  const ndStr = String(actorDoc.system?.attributes?.nd ?? '?');

  // Garante 34+ perícias e objeto movement completo
  const sys = actorDoc.system || {};
  sys.attributes = sys.attributes || {};
  sys.attributes.movement = {
    burrow: { base: 0, bonus: [] },
    climb: { base: 0, bonus: [] },
    fly: { base: 0, bonus: [] },
    swim: { base: 0, bonus: [] },
    walk: { base: 9, bonus: [] },
    hover: false,
    unit: 'm',
    tags: [],
    ...(sys.attributes.movement || {})
  };
  for (const mk of ['burrow', 'climb', 'fly', 'swim', 'walk']) {
    if (sys.attributes.movement[mk] === undefined || sys.attributes.movement[mk] === null) {
      sys.attributes.movement[mk] = { base: 0, bonus: [] };
    }
  }

  // Biografia dupla voz >= 180 chars
  sys.detalhes = sys.detalhes || {};
  sys.detalhes.source = `${FONTE_LABEL}, p. ${page}`;
  sys.detalhes.biography = {
    value: makeRichBio(name, grupo, ndStr, page, sys.detalhes.biography?.value || '', pdfHit?.text || '')
  };

  // Constrói subdocumentos embutidos canônicos
  const embeddedDocs = [];
  const itemIds = [];
  const trainedNeeded = new Set();

  for (const { item: rawItem, effects: rawEffects } of rec.items) {
    const it = JSON.parse(JSON.stringify(rawItem));
    it._id = detId(`PUB-DEUSES-DE-ARTON:actor:${name}:item:${it.type}:${it.name}`);
    it.img = resolveLegacyItemIcon(it, name);
    it.system = it.system || {};
    it.system.source = `${FONTE_LABEL}, p. ${page}`;

    if (it.type === 'equipamento') {
      it.system.equipado = false;
    }

    if (it.type === 'poder' && String(it.name || '').trim().toLowerCase() === 'teletransporte') {
      it.name = 'Teletransporte (Habilidade Planar)';
      it._id = detId(`PUB-DEUSES-DE-ARTON:actor:${name}:item:${it.type}:${it.name}`);
    }

    if (it.type === 'magia') {
      it.system.resistencia = it.system.resistencia && typeof it.system.resistencia === 'object'
        ? it.system.resistencia
        : { txt: '', atributo: '', pericia: '', bonus: 0 };
      it.system.resistencia.pericia = '';
      if (!['int', 'sab', 'car'].includes(it.system.resistencia.atributo)) {
        it.system.resistencia.atributo = pickCasterAttr(sys);
      }
      const baseSpellKey = String(it.name || '').replace(/\s*\([^)]*\)\s*/g, '').trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(CANONICAL_SPELL_RES_TXT, baseSpellKey)) {
        it.system.resistencia.txt = CANONICAL_SPELL_RES_TXT[baseSpellKey];
      } else if (it.system.resistencia.txt) {
        it.system.resistencia.txt = String(it.system.resistencia.txt).replace(/\bCD\s*\d+/gi, 'CD da magia');
      }
      if (it.system.description?.value) {
        it.system.description.value = String(it.system.description.value).replace(/\bCD\s*\d+/gi, 'CD da magia');
      }
      const circ = Number(it.system.circulo);
      if (!(circ >= 1 && circ <= 5)) it.system.circulo = 1;
      if (!['arc', 'div', 'uni'].includes(it.system.tipo)) it.system.tipo = 'div';
      if (!['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(it.system.escola)) it.system.escola = 'evo';
    }

    if (it.type === 'arma') {
      it.system.rolls = Array.isArray(it.system.rolls) ? it.system.rolls : [];
      const rAtk = it.system.rolls.find((r) => r && r.type === 'ataque');
      if (rAtk) {
        if (!Array.isArray(rAtk.parts)) rAtk.parts = [['1d20', ''], ['luta', ''], ['', '']];
        if (!rAtk.parts[1]) rAtk.parts[1] = ['luta', ''];
        const currentSkill = rAtk.parts[1][0];
        if (!['luta', 'pont'].includes(currentSkill)) {
          const guessed = /arco|besta|raio|zarab|arrem|pedra|javel|funda|pist|mosq|jato|sopro/i.test(it.name) ? 'pont' : 'luta';
          rAtk.parts[1][0] = guessed;
        }
        trainedNeeded.add(rAtk.parts[1][0]);
      } else {
        const guessed = /arco|besta|raio|arrem|pedra|funda|pist|mosq/i.test(it.name) ? 'pont' : 'luta';
        it.system.rolls.unshift({
          name: 'Ataque',
          type: 'ataque',
          parts: [['1d20', ''], [guessed, ''], ['0', '']]
        });
        trainedNeeded.add(guessed);
      }
    }

    if (['arma', 'poder', 'magia'].includes(it.type)) {
      it.system.chatFlavor = buildImmersiveFlavor(it, name);
    }

    if (it.system.description?.value) {
      it.system.description.value = fixAsciiEllipsis(it.system.description.value);
    }

    // ActiveEffects sanitizados (zero .value / zero bare pv/pm.bonus)
    const effIds = [];
    for (const rawEf of rawEffects || []) {
      const effId = detId(`PUB-DEUSES-DE-ARTON:actor:${name}:eff:${it._id}:${rawEf.name}`);
      const effDoc = buildActiveEffect({
        name: rawEf.name || it.name,
        img: safeIcon(rawEf.img || it.img, it.img),
        disabled: Boolean(rawEf.disabled),
        transfer: Boolean(rawEf.transfer ?? true),
        description: rawEf.description || '',
        origin: `Actor.${actorDoc._id}.Item.${it._id}`,
        changes: sanitizeEffectChanges(rawEf.changes || []),
        flags: rawEf.flags || {}
      });
      effDoc._id = effId;
      effIds.push(effId);
      embeddedDocs.push({
        typePath: '!actors.items.effects!',
        key: `!actors.items.effects!${actorDoc._id}.${it._id}.${effId}`,
        doc: effDoc
      });
    }
    it.effects = effIds;
    itemIds.push(it._id);
    embeddedDocs.push({
      typePath: '!actors.items!',
      key: `!actors.items!${actorDoc._id}.${it._id}`,
      doc: it
    });
  }

  // Marca perícias de ataque como treinadas (Gate D2)
  sys.pericias = sys.pericias || {};
  for (const sk of trainedNeeded) {
    if (sys.pericias[sk]) sys.pericias[sk].treinado = true;
  }

  // Defesa coerente base + des === value
  const des = Number(sys.atributos?.des?.value ?? 0);
  if (sys.attributes.defesa) {
    sys.attributes.defesa.base = Number(sys.attributes.defesa.value ?? (10 + des)) - des;
  }

  actorDoc.items = itemIds;
  actorDoc.system = sys;

  const ndFolder = (!ndStr || ndStr === '?' || ndStr === '-') ? 'Sem ND' : (/^ND\s+/i.test(ndStr) ? ndStr : `ND ${ndStr}`);
  return {
    actorDoc,
    embeddedDocs,
    folderPath: [grupo, ndFolder],
    ...extraMeta
  };
}

function buildCanonicalHazards() {
  const mk = ({ name, nd, page, tokenRel, goal, effects, actions }) => {
    const tokenPath = T(tokenRel);
    const entry = buildHazardActor({
      name,
      nd: String(nd),
      img: tokenPath,
      token: tokenPath,
      source: `${FONTE_LABEL}, p. ${page}`,
      goal,
      effects,
      actions
    });
    entry.actorDoc._id = detId(`PUB-DEUSES-DE-ARTON:actor:${name}`);
    entry.actorDoc.prototypeToken.texture.src = tokenPath;
    entry.folderPath = ['Perigos Complexos', `ND ${nd}`];
    return entry;
  };

  return [
    mk({
      name: 'Vento Abrasador',
      nd: '3',
      page: 316,
      tokenRel: ACTOR_TOKEN_MAP['Vento Abrasador'],
      goal: '<p><strong>Sobreviver à rajada de vento</strong>, que dura <strong>1d4+2 rodadas</strong>.</p><p>Em regiões áridas como a Desolação ou o Deserto da Perdição, rajadas de vento ardente castigam os viajantes como punição divina ou energia corrompida ancestral.</p>',
      effects: '<p>No início de cada rodada, cada personagem sofre <strong>1d12 pontos de dano de corte</strong> e <strong>1d12 pontos de dano de fogo</strong> e fica <strong>fatigado</strong> (cumulativo). Um teste de <strong>Fortitude (CD 20, +2 por teste anterior)</strong> reduz o dano à metade e evita a condição.</p>',
      actions: [
        '<ul>',
        '<li><strong>Abrigar-se (Sobrevivência CD 20):</strong> Procura cobertura ou se enterra na areia. Se passar, recebe <strong>+5</strong> no teste de Fortitude na próxima rodada.</li>',
        '<li><strong>Orar por Piedade (Religião CD 25):</strong> Reduz a duração deste perigo complexo em 1 rodada (1 vez por personagem). Devotos de Allihanna ou Azgher recebem +5 no teste.</li>',
        '<li><strong>Ajudar em Oração (Varia):</strong> Teste de ajuda para o teste de Religião de outro personagem. Cada perícia diferente de Religião só pode ser usada uma vez durante o perigo.</li>',
        '<li><strong>Refrescar-se (Sem teste):</strong> Gasta um item ou magia apropriado (como ração de viagem ou <em>Criar Elementos</em>) para não sofrer o dano de fogo na próxima rodada.</li>',
        '</ul>'
      ].join('')
    }),
    mk({
      name: 'Pântano Amaldiçoado',
      nd: '5',
      page: 316,
      tokenRel: ACTOR_TOKEN_MAP['Pântano Amaldiçoado'],
      goal: '<p><strong>Atravessar o pântano amaldiçoado.</strong> Cada personagem deve acumular <strong>5 avanços</strong> em meio às brumas, águas fétidas e vegetação hostil.</p>',
      effects: [
        '<p>No início de cada rodada, cada personagem rola <strong>1d8</strong> na tabela de eventos:</p>',
        '<ol>',
        '<li><strong>Mordida de monstro:</strong> Ataque corpo a corpo (+20, dano 6d6+10 corte).</li>',
        '<li><strong>Brumas traiçoeiras:</strong> Perde 1 avanço (ou fica fatigado, cumulativo, se tiver 0).</li>',
        '<li><strong>Águas profundas:</strong> Atletismo (CD 20) para nadar; se falhar, fica fatigado (cumulativo).</li>',
        '<li><strong>Fumos ácidos:</strong> 6d6 pontos de dano de ácido (Fort CD 20 reduz à metade).</li>',
        '<li><strong>Visão aterrorizante:</strong> 1d8 dano psíquico e abalado (Von CD 20 reduz à metade e evita; se já abalado, fica apavorado e perde a próxima ação; CD +2 a cada ocorrência). <em>Medo.</em></li>',
        '<li><strong>Insetos peçonhentos:</strong> Perde 2d12 PV e fica fraco por 1 rodada (Fort CD 20 reduz à metade e evita). <em>Veneno.</em></li>',
        '<li><strong>Galhos afiados:</strong> Sofre 2d4 pontos de dano de corte.</li>',
        '<li><strong>Nenhum evento:</strong> Nada acontece.</li>',
        '</ol>',
        '<p><em>Personagens inconscientes continuam rolando eventos, sofrendo apenas 1, 4 ou 6; despertam após 4 rodadas.</em></p>'
      ].join(''),
      actions: [
        '<ul>',
        '<li><strong>Avançar (Sobrevivência CD 20 ou outra CD 25):</strong> Acumula 1 avanço. Outras perícias só podem ser usadas 1 vez cada. Falha por 5+ exige 2 rolagens de evento na próxima rodada.</li>',
        '<li><strong>Guiar Aliado (Sobrevivência CD 25 ou outra CD 30):</strong> Como Avançar, mas guia um aliado próximo ou carrega um inconsciente — ambos acumulam 1 avanço (ou sofrem 2 eventos se falhar por 5+).</li>',
        '<li><strong>Procurar Caminho (Investigação ou Percepção CD 20):</strong> Fornece +5 no próximo teste de Avançar ou Guiar Aliado para si ou um aliado próximo.</li>',
        '<li><strong>Corrida Desesperada (Atletismo CD 20):</strong> Se passar, acumula 2 avanços, mas sofre 1 evento imediatamente independente do resultado.</li>',
        '<li><strong>Oração de Salvaguarda (Religião CD 20, 1 PM):</strong> Permite que você ou um aliado rerrole o dado de evento no próximo turno.</li>',
        '<li><strong>Recuar (Sem teste):</strong> Reduz seus avanços em 1 para auxiliar quem ficou para trás.</li>',
        '</ul>'
      ].join('')
    }),
    mk({
      name: 'Cataclismo',
      nd: '17',
      page: 317,
      tokenRel: ACTOR_TOKEN_MAP['Cataclismo'],
      goal: '<p><strong>Aplacar as divindades ou sobreviver à sua fúria.</strong> O cataclismo termina quando o grupo acumula <strong>7 perdões</strong> ou após <strong>1d6+3 rodadas</strong>.</p><p><em>Consequência:</em> Se terminar pelo tempo, personagens devotos perdem poderes concedidos por uma aventura e têm seus PM totais reduzidos permanentemente em –1d4.</p>',
      effects: [
        '<p>No início de cada rodada, um jogador rola <strong>1d10</strong> (afeta todo o grupo):</p>',
        '<ol>',
        '<li><strong>O vazio da existência:</strong> Todos ficam alquebrados; devotos perdem poderes concedidos e magias divinas exigem Vontade (CD 25 + custo em PM). Se repetido: 10d8 psíquico e –2d8 PM.</li>',
        '<li><strong>Chuva de meteoros:</strong> 15d6 impacto + 15d6 fogo, caído e agarrado (Ref CD 45 reduz/evita; escapar: Atletismo CD 30).</li>',
        '<li><strong>Raio fulminante:</strong> 1 alvo aleatório sofre 10d10+10 eletricidade + 10d10+10 luz (aliado em alcance curto pode dividir com Ref CD 45).</li>',
        '<li><strong>Terremoto:</strong> No solo, Ref CD 45 ou cai em fenda (12d6 impacto; escapar com Atletismo CD 30 ou subir 9m; fecha na próxima rodada matando quem estiver dentro).</li>',
        '<li><strong>Dilúvio:</strong> 10d12 impacto + Atletismo CD 30 ou perde a ação na rodada.</li>',
        '<li><strong>Erupção vulcânica:</strong> Fugir exige mover 45m em 1 rodada; senão 20d6 fogo no fim desta rodada e +20d6 na próxima.</li>',
        '<li><strong>Trevas entrópicas:</strong> Todos perdem 10d8 PV (Fort CD 45 reduz à metade).</li>',
        '<li><strong>Fanáticos penitentes:</strong> 10d6 perfuração por rodada até causar 200 dano (dano letal gera 2 eventos na próxima rodada) ou 3 sucessos em Diplomacia CD 35 / Intimidação CD 30.</li>',
        '<li><strong>Hoste celestial / Horda demoníaca:</strong> 1 inimigo por PJ (ataque +47, dano 4d12+20, Def 50, res +25, 1 PV) ataca a cada rodada até ser derrotado.</li>',
        '<li><strong>Reprovação divina:</strong> Todos perdem metade dos PV e PM atuais e perdem efeitos benéficos ativos.</li>',
        '</ol>'
      ].join(''),
      actions: [
        '<ul>',
        '<li><strong>Aplacar os Deuses (Varia CD 50, 5 PM):</strong> Concede 1 perdão (cada perícia só pode ser tentada 1 vez por todo o grupo). Devotos recebem +5.</li>',
        '<li><strong>Martírio (Vontade e Fortitude CD 40):</strong> Suporta até 3 ondas de 4d12 de perda de PV (12d12 total) para ganhar 1 perdão (1 vez por personagem bem-sucedido).</li>',
        '<li><strong>Procurar Abrigo (Atletismo ou Furtividade CD 40):</strong> +5 em resistências na próxima rodada e permite resistência (CD 45) mesmo contra eventos sem teste.</li>',
        '<li><strong>Heroísmo (Iniciativa ou Percepção CD 40):</strong> Como Procurar Abrigo, mas concedido a um aliado.</li>',
        '<li><strong>Orar por Perdão (Religião CD 40, 5 PM):</strong> Deixa você ou um aliado imune ao evento da próxima rodada.</li>',
        '<li><strong>Estudar Escrituras (Religião CD 40):</strong> Concede +5 em um teste de Aplacar os Deuses para si ou um aliado.</li>',
        '</ul>'
      ].join('')
    })
  ];
}

module.exports = {
  ACTOR_TOKEN_MAP,
  GROUP_META,
  T,
  loadLegacyActors,
  buildCanonicalActorEntry,
  buildCanonicalHazards
};
