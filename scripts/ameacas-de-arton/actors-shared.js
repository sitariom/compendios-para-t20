#!/usr/bin/env node
/**
 * Motor compartilhado para construção canônica v3.4.x dos atores/perigos de PUB-AMEACAS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Ameaças de Arton).
 *
 * Lê exclusivamente via `withReadOnlyPack()` (Regra 13 — nunca abre ClassicLevel direto em packs/legado/).
 * Garante 100% conformidade com Gates D1–D21:
 *  - ZERO tokens SVG/tokenizer/lynel-errado: todos os atores usam PNGs verificados em `assets/tokens/`
 *  - ZERO `icons/svg/*` em itens embutidos: todos mapeados para `.webp` verificados
 *  - Deduplicação de `Brawar` (mantém registro mais rico `aBQZmoUEZZtajtId` com 5 itens)
 *  - Correção estatística PDF-verificada de `Bispo do Forte Sagrado` (p. 371)
 *  - `Enxame` sem rolagem de ataque convertido para `poder` (fiel às regras de T20)
 *  - `Grumete Afogado` (`Pancada Afogada`) com rolagem de ataque `luta` treinada
 *  - Poderes com `type: 'ataque'`, `parts[1]` vazio e bônus != 0 convertidos para `type: 'formula'`
 *  - ZERO `CD \d+` dentro de magias embutidas; `resistencia.pericia === ''`, `resistencia.atributo` em `int|sab|car`
 *  - Biografias dupla voz (#800000 + #006400 sem travessão em 2ª blockquote + bodyOnly >= 180 + Fonte:)
 *  - Citações 100% únicas em 1ª blockquote entre todos os NPCs
 *  - `chatFlavor` imersivo com `<blockquote>` em armas, poderes e magias
 *  - ActiveEffects sanitizados (`type: 'base'`, `.atributos.<atr>.bonus`, `.attributes.(pv|pm).bonus.total`)
 *  - Equipamentos em NPC com `equipado: false`
 *  - Todos os traços embutidos `Parceiro`/`Montaria`/`Familiar` preservados para paridade D20
 */

const fs = require('fs');
const path = require('path');
const {
  ROOT,
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  slugify,
  pickIconBySlug,
  sourceLabel,
  sanitizeEllipsis,
  buildActiveEffect,
  buildCanonicalBiography,
  buildNpcActor,
  buildWeaponItem,
  buildArmorItem,
  buildSpellItem,
  buildItem
} = require('./helpers');
const { withReadOnlyPack } = require('../pack-discovery');
const { detId } = require('../lib/v3-pack-writer');
const { findSpell } = require('../spell-library');

const LEGACY_PACK = path.join(ROOT, 'packs', 'legado', 'legado-ameacas-de-arton', 'legado-ameacas-de-arton-ameacas');
const VERIFIED_PDF_STATS = require('./verified-pdf-stats.json');
const { ACTOR_TOKEN_MAP } = require('./actor-tokens');
const { resolveAmeacasActorFolder } = require('./actor-categories');
const { stripRedundantSpeedText } = require('../lib/d24-token-rules');
const DUPLICATE_DROP_IDS = new Set([
  'xG6Z7w4AOzIgZKWW', // Brawar duplicado (4 itens; mantém aBQZmoUEZZtajtId com 5)
  'YRSLqOq97tx5P30Y'  // Enxame Estirge legado (3 itens; mantém canônico "Enxame de Estirges" com 4 itens)
]);

const NAME_RENAMES = {
  'Goblin de Sombrero': 'Goblin de Sombreiro',
  'Líder Goblin de Sombrero': 'Líder Goblin de Sombreiro'
};

// Mapeamento curado de tokens verificados em assets/tokens/ para os atores com token inválido/SVG/tokenizer
// + os NPCs recém-criados do Apêndice C + os 4 NPCs com img tokenizer
const CURATED_ACTOR_TOKENS = {
  // Apêndice C / recém-criados / renomeados
  'Slark': 'slark.png',
  'Cavaleiro Finntroll': '2mtt/fightertroll1.png',
  'Coletor de Arsenal': '2mtt/heavycrownsguard2.png',
  'Coruja Druida': '2mtt/owlfolkwizard2.png',
  'Finntroll Senhor de Estábulo': '2mtt/trollking1.png',
  'Enxame de Estirges': '2mtt/swarmofinsects.png',
  'Górgona Matriarca': '2mtt/aztecmedusa.png',
  'Oxxdon': 'oxxdon.png',
  'Avatar de Kallyadranoch': '2mtt/solardragon2.png',
  'Goblin de Sombreiro': '2mtt/slingshotgoblin.png',
  'Líder Goblin de Sombreiro': '2mtt/goblinrogue6.png',

  // 4 NPCs com tokenizer img/tok
  'Kobold Patrulheiro': 'kobold-patrulheiro.png',
  'Trog Anão Eremita': '2mtt/lizardfolkcleric3.png',
  'Bruxo da Tormenta': '2mtt/devilmage.png',
  'Lefeu, Hurobakk': '2mtt/insectilesoldier1.png',

  // Lefeu & Tormenta
  'Lefeu, Ezzayn': '2mtt/spiderdemon.png',
  'Lefeu, Veridak': '2mtt/wingeddemon.png',
  'Lefeu, Burodron': '2mtt/mawdemon.png',
  'Lefeu, Morgadrel': '2mtt/demonguard3.png',
  'Gatzvalith, Lorde da Tormenta': '2mtt/devilking.png',
  'Keylor': '2mtt/demonguard1.png',
  'Pliorex Abissal': '2mtt/bonedevil.png',
  'Pliorex': '2mtt/demonchurl.png',
  'Defeituoso': '2mtt/fleshgolem.png',
  'Enxame Infernal': '2mtt/swarmofinsects.png',
  'Demônio da Pólvora': '2mtt/barbeddevil.png',
  'Raagoran': '2mtt/cathedraldemon1.png',
  'Uraghian Jovem': '2mtt/fireelemental.png',
  'Uraghian Adulto': '2mtt/magmaelemental11.png',

  // Finntroll & Mycotann
  'Alto Sacerdote Finntroll': '2mtt/trollcleric2.png',
  'Arcanista Finntroll': '2mtt/trollwizard2.png',
  'Sacerdote Finntroll': '2mtt/trollcleric1.png',
  'Finntroll Caçador': '2mtt/trollranger1.png',
  'Horda Mycotann': '2mtt/mycelirogue2.png',
  'Mycotann Labutador': '2mtt/mycelirogue1.png',

  // Mortos-vivos & Aslothia
  'Garra-Zumbi': '2mtt/zombieleg.png',
  'Garra-Zumbi Ogro': '2mtt/ogrezombie.png',
  'Garra-Zumbi Gigante': '2mtt/fleshgolem3.png',
  'Garra-Zumbi Enxame': '2mtt/huskzombie.png',
  'Mamute Esqueleto': '2mtt/elderboneelemental1.png',
  'Líder Mercenário de Aslothia': '2mtt/humanbanditcaptain2.png',
  'Mercenário de Aslothia': '2mtt/bandit15.png',
  'Afogado': 'lacedon-lacerado.png',
  'Grumete Afogado': '2mtt/aztecghoul2.png',
  'Lacedon': 'lacedon-lacerado.png',
  'Tarso, Dragão-Rei dos Mortos': '2mtt/dragonlich.png',
  'Fantasma Ancestral': '2mtt/nobleghost2.png',
  'Fantasma': '2mtt/nobleghost.png',
  'Soterrado Vagante': '2mtt/glacialghost.png',
  'Morgue\'raz': '2mtt/ghoul4.png',
  'Turba de Infectos': '2mtt/zombie4.png',
  'Infecto': '2mtt/deathtouchedzombie1.png',
  'Cemitério Vivo': '2mtt/bonegolem2.png',
  'Hidra Esqueleto': '2mtt/deathdragon1.png',
  'Urso Pardo Esqueleto': '2mtt/minotaurskeleton.png',
  'Gigante Esqueleto': '2mtt/skeletondoubletorso.png',
  'Esmagador Coletivo': '2mtt/carriongolem.png',
  'Nastarrath': '2mtt/deathknight.png',
  'Necrodraco Zumbi': '2mtt/deathdragon1.png',
  'Necrodraco Esqueleto': '2mtt/dragonlich.png',
  'Senhor das Múmias': '2mtt/mummy2.png',
  'Lich': '2mtt/legendarynecromancer1.png',
  'Lich de Aslothia': '2mtt/legendarynecromancer1.png',
  'Arquilich Ferren Asloth': '2mtt/legendarywizard1.png',
  'Cavalo Esqueleto': '2mtt/skeletoncentaur.png',
  'Rei-Tirano Esqueleto': '2mtt/mergleskeleton.png',
  'Mortalha': '2mtt/skeletonshade2.png',
  'Chacal-Zumbi': '2mtt/ectoplasmghoul1.png',

  // Aquáticos & Piratas
  'Água-Viva': '2mtt/squishyslime.png',
  'Água-Viva Gigante': '2mtt/crystalslime1.png',
  'Enxame de Águas-Vivas': '2mtt/blobfolkfighter1.png',
  'Selako': '2mtt/brineshark1.png',
  'Selako-Tigre': '2mtt/reefsharkwildshape1.png',
  'Cardume de Selakos': '2mtt/schooloffish.png',
  'Mega-Selako': '2mtt/corruptedgiantshark1.png',
  'Tentáculo do Kraken': '2mtt/seamonster5.png',
  'Kraken': '2mtt/seamonster14.png',
  'Peixe-Recife': '2mtt/seamonster8.png',
  'Sahuagin Predador': '2mtt/sahuaginfighter.png',
  'Sahuagin Metamorfo': '2mtt/lizardfolkroguefemael.png',
  'Homem-Piranha Capitão': '2mtt/sharkknight5.png',
  'Homem-Piranha Imediato': '2mtt/sharkknight3.png',
  'Enguia Rainha': '2mtt/eel2.png',
  'Imediato': '2mtt/piratecrew2.png',
  'Capitão Pirata': '2mtt/piratecaptainmale.png',
  'Lobo do Mar': '2mtt/pirate.png',
  'Canceronte': 'canceronte-filhote.png',
  'Canceronte de Guerra': '2mtt/shellshark.png',
  'Nereida': '2mtt/seaelfrogue2.png',
  'Irukanjin': '2mtt/seamonster9.png',

  // Feras, Monstros & Dinossauros
  'Armento de Burafontes': '2mtt/giantboar.png',
  'Burafonte': '2mtt/boar.png',
  'Urso das Neves': '2mtt/largebear.png',
  'Mamute': '2mtt/loxodonwizard3.png',
  'Deinonico': '2mtt/raptorfolkfighter1.png',
  'Bando de Deinonicos': '2mtt/raptorfolkfighter1.png',
  'Rei-Tirano': '2mtt/triceratopsrogue2.png',
  'Kaiju': '2mtt/seamonster13.png',
  'Stagh': '2mtt/wolf6.png',
  'Mímico': '2mtt/giftgolem1.png',
  'Cocatriz': '2mtt/birdofprey.png',
  'Cocatriz-Real': '2mtt/owlbearwyvern.png',
  'Quimera': 'quimera-fenix.png',
  'Górgona': '2mtt/aztecmedusa.png',
  'Serpe Anciã': 'serpe-ancia.png',
  'Tigre-de-Hyninn': 'tigre-de-hyninn-deturpado.png',
  'Tigre-de-Hyninn Primordial': '2mtt/bigcat2.png',
  'Verme do Gelo Adulto': '2mtt/chainworm1.png',
  'Grande Tachygloss': '2mtt/giantsnail.png',
  'Grande Battham': '2mtt/bouldergolem.png',
  'Oxxdon Imenso': 'oxxdon.png',
  'Glop': 'glop-de-oleo.png',
  'Glooop': '2mtt/squishyslime.png',
  'Enxame de Gali-Gali': 'gali-gali.png',
  'Platan': '2mtt/topiarybird1.png',
  'Cerianthar': '2mtt/begedhimotherplant1.png',
  'Árvore-Matilha': '2mtt/treegolem1.png',
  'Galhada Macho': '2mtt/forestguardian.png',
  'Galhada Fêmea': '2mtt/dryad7.png',
  'Espada-da-Floresta': '2mtt/feybladedancer.png',
  'Wisphago': '2mtt/dustdevil1.png',

  // Humanoides, Cultistas, Soldados & Construtos
  'Dançarino de Guerra Veterano': '2mtt/elffighter4.png',
  'Dançarino de Guerra': '2mtt/elffighter2.png',
  'Iniciada de Sszzaas': '2mtt/serpentfolkcleric1.png',
  'Armeiro de Tenebra Devoto': '2mtt/dwarffighter3.png',
  'Armeiro de Tenebra Clérigo': '2mtt/dwarfbanditmage2.png',
  'Nagah Sacerdotisa': '2mtt/serpentfolkcleric2.png',
  'Tuntram': '2mtt/shieldguardian1.png',
  'Golem de Nor Médio': '2mtt/stonegolem.png',
  'Golem de Nor Grande': '2mtt/bouldergolem.png',
  'Golem de Nor Enorme': '2mtt/ironrotlichen1.png',
  'Brawar': '2mtt/admantinegolem1.png',
  'Armadilhas Kobolds': '2mtt/koboldtraptinker1.png',
  'Armadilhas Vivas': '2mtt/clockworkinsect1.png',
  'Hynne Dormente': '2mtt/halflingrogue.png',
  'Mantor': '2mtt/forsakenrogue2.png',
  'Companhia Blindada de Elite': '2mtt/heavycrownsguard1.png',
  'Carruagem de Comando': '2mtt/conveyancegolem1.png',
  'Harpia Saqueadora': '2mtt/demonharpy.png',
  'Ogro Furioso': '2mtt/ogre5.png',
  'Purificado': '2mtt/robedcrownsguard1.png',
  'Protetor-Refém': '2mtt/robedcrownsguard2.png',
  'Chapéu-Preto': '2mtt/humanbanditsniper2.png',
  'Minotauro Chefe da Manada': '2mtt/minotaurgladiator.png',
  'Elemental do Veneno Médio': '2mtt/pestilenceelemental1.png',
  'Elemental do Veneno Grande': '2mtt/mossformwrither1.png'
};

// Correção PDF-verificada para `Bispo do Forte Sagrado` (p. 371)
const VERIFIED_STATS_OVERRIDES = {
  'Bispo do Forte Sagrado': {
    page: 371,
    nd: '10',
    pv: 460,
    pm: 82,
    def: 30,
    cd: 30,
    atributos: { for: 3, des: 0, con: 4, int: 2, sab: 6, car: 1 },
    skills: {
      inic: 10,
      perc: 16,
      fort: 17,
      refl: 10,
      vont: 28,
      luta: 26,
      guer: 18,
      mist: 14,
      reli: 18
    }
  }
};

function parseNdNumeric(nd) {
  const s = String(nd ?? '').trim().toUpperCase();
  if (/^S\+?$/.test(s)) return 20;
  if (!s || s === '-' || s === '?' || /varia/i.test(s)) return 1;
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = Number(s.replace(',', '.'));
  return Number.isFinite(num) && num >= 0 ? num : 1;
}

function normalizeNdString(rawNd) {
  const s = String(rawNd ?? '').trim();
  if (!s) return '?';
  if (/^0[.,]25$/.test(s)) return '1/4';
  if (/^0[.,]5$/.test(s)) return '1/2';
  if (/^0[.,]33/.test(s)) return '1/3';
  if (/^0[.,]16/.test(s)) return '1/6';
  if (/^0[.,]125$/.test(s)) return '1/8';
  return s;
}

function resolveActorTokenPath(actorName) {
  // Descarta integralmente qualquer token legado/raiz/tokenizer:
  // usa exclusivamente o mapeamento explícito 2-Minute Tabletop (`assets/tokens/2mtt/*.png`).
  if (ACTOR_TOKEN_MAP[actorName]) {
    return T(`2mtt/${ACTOR_TOKEN_MAP[actorName]}`);
  }
  if (CURATED_ACTOR_TOKENS[actorName]) {
    const c = CURATED_ACTOR_TOKENS[actorName];
    if (c.startsWith('2mtt/')) return T(c);
  }
  // Fallback semântico seguro baseado exclusivamente em `assets/tokens/2mtt/`
  const n = slugify(actorName);
  if (/dragao|draco|wyvern/.test(n)) return T('2mtt/reddragon.png');
  if (/goblin/.test(n)) return T('2mtt/goblinbarbarian.png');
  if (/kobold/.test(n)) return T('2mtt/koboldfighter1.png');
  if (/orc/.test(n)) return T('2mtt/orccleric2.png');
  if (/troll/.test(n)) return T('2mtt/troll.png');
  if (/esqueleto|skeleton/.test(n)) return T('2mtt/skeleton.png');
  if (/zumbi|zombie/.test(n)) return T('2mtt/zombie4.png');
  if (/golem/.test(n)) return T('2mtt/stonegolem.png');
  if (/elemental/.test(n)) return T('2mtt/earthelemental.png');
  if (/minotauro/.test(n)) return T('2mtt/minotaur.png');
  if (/lobo|cao|warg/.test(n)) return T('2mtt/direwolf.png');
  if (/urso/.test(n)) return T('2mtt/brownbearwildshape1.png');
  if (/serpente|cobra|nagah/.test(n)) return T('2mtt/bigsnake1.png');
  if (/aranha|inseto|enxame|besouro/.test(n)) return T('2mtt/swarmofinsects.png');
  if (/fada|silfide|duende/.test(n)) return T('2mtt/insectfairy3.png');
  if (/demonio|diabo|abissal/.test(n)) return T('2mtt/demonguard2.png');
  if (/pirata|marinheiro/.test(n)) return T('2mtt/pirate.png');
  if (/mago|arcanista|bruxo|feiticeir/.test(n)) return T('2mtt/classicwizard.png');
  if (/clerigo|sacerdote|cultista/.test(n)) return T('2mtt/cultist.png');
  if (/soldado|guarda|cavaleiro|guerreir/.test(n)) return T('2mtt/soldier1.png');
  return T('2mtt/bandit2.png');
}

function resolveItemIconWebp(it, actorName = '') {
  const existing = String(it?.img || '').trim();
  if (existing && !existing.includes('icons/svg/') && !existing.includes('mystery-man') && !existing.includes('item-bag')) {
    if (safeIcon(existing, '__BAD__') !== '__BAD__') return existing;
  }
  const type = it?.type || 'poder';
  const name = String(it?.name || '');
  const n = slugify(name);

  if (type === 'magia') {
    if (/fogo|chama|meteor|explosao|incend/.test(n)) return safeIcon(ICONS.magiaFogo);
    if (/gelo|frio|raio|eletric|relamp|tempest|choq/.test(n)) return safeIcon(ICONS.magiaGelo);
    if (/acido|veneno|necro|podr/.test(n)) return safeIcon(ICONS.magiaAcido);
    if (/treva|escur|sombra|medo|desesp|amadro/.test(n)) return safeIcon(ICONS.magiaTrevas);
    if (/luz|sol|sagr|cura|escudo|bencao|oracao/.test(n)) return safeIcon(ICONS.magiaLuz);
    return pickIconBySlug('systems/tormenta20/icons/magias/', name, ICONS.magiaDefault);
  }
  if (type === 'arma') {
    if (/mordid|presa|abocan/.test(n)) return safeIcon(ICONS.mordida);
    if (/garra|unha|pata|pinça|pinca/.test(n)) return safeIcon(ICONS.garra);
    if (/chifre|marrad|chifrad/.test(n)) return safeIcon(ICONS.chifres);
    if (/cauda|tentac|flagel/.test(n)) return safeIcon(ICONS.cauda);
    if (/espada-longa|katana/.test(n)) return safeIcon(ICONS.espadaLonga);
    if (/espada-curta|gladio|florete|sabre/.test(n)) return safeIcon(ICONS.espadaCurta);
    if (/espada-bastarda/.test(n)) return safeIcon(ICONS.espadaBastarda);
    if (/montante/.test(n)) return safeIcon(ICONS.montante);
    if (/cimitarra/.test(n)) return safeIcon(ICONS.cimitarra);
    if (/adaga|punhal|faca|estilet/.test(n)) return safeIcon(ICONS.adaga);
    if (/machado-de-guerra|machadao/.test(n)) return safeIcon(ICONS.machadoGuerra);
    if (/machado/.test(n)) return safeIcon(ICONS.machado);
    if (/martelo|marret/.test(n)) return safeIcon(ICONS.martelo);
    if (/maca|mangual/.test(n)) return safeIcon(ICONS.maca);
    if (/tacape/.test(n)) return safeIcon(ICONS.tacape);
    if (/clava|porret|pancad|pisot|esmag|soco|punho|investid/.test(n)) return safeIcon(ICONS.clava);
    if (/bordao|cajad/.test(n)) return safeIcon(ICONS.bordao);
    if (/trident/.test(n)) return safeIcon(ICONS.tridente);
    if (/lanca|pique|alabard|azagaia|arpao/.test(n)) return safeIcon(ICONS.lanca);
    if (/chicote|acoite|corrent/.test(n)) return safeIcon(ICONS.chicote);
    if (/pistola|garruch/.test(n)) return safeIcon(ICONS.pistola);
    if (/mosquet|arcabuz|canhao|rifle/.test(n)) return safeIcon(ICONS.mosquete);
    if (/arco-longo/.test(n)) return safeIcon(ICONS.arcoLongo);
    if (/arco|besta|seta|virot/.test(n)) return safeIcon(ICONS.arcoCurto);
    if (/zarabat/.test(n)) return safeIcon(ICONS.zarabatana);
    if (/shurik/.test(n)) return safeIcon(ICONS.shuriken);
    if (/sopro|jato|cusp|raio|chama/.test(n)) return safeIcon(ICONS.cospeChamas);
    if (/ferrao|espinho|bicada|bico/.test(n)) return safeIcon(ICONS.ataquePerf);
    return pickIconBySlug('systems/tormenta20/icons/itens/equipamentos/', name, ICONS.espadaLonga);
  }
  if (type === 'equipamento') {
    if (/escudo-pesado|paves/.test(n)) return safeIcon(ICONS.escudoPesado);
    if (/escudo/.test(n)) return safeIcon(ICONS.escudoLeve);
    if (/armadura-completa|meia-armadura|couraca|loriga|cota/.test(n)) return safeIcon(ICONS.armaduraCompleta);
    if (/brunea/.test(n)) return safeIcon(ICONS.brunea);
    if (/couro-batido|giban/.test(n)) return safeIcon(ICONS.armaduraBatida);
    if (/armadura|couro/.test(n)) return safeIcon(ICONS.armaduraCouro);
    if (/capa|manto|traje|farrap|veste/.test(n)) return safeIcon(ICONS.capaPesada);
    if (/simbolo/.test(n)) return safeIcon(ICONS.simbolo);
    if (/bota/.test(n)) return safeIcon(ICONS.botas);
    if (/manopla/.test(n)) return safeIcon(ICONS.manopla);
    if (/anel/.test(n)) return safeIcon(ICONS.anel);
    if (/amuleto|colar|coroa/.test(n)) return safeIcon(ICONS.amuleto);
    if (/grimor|livro/.test(n)) return safeIcon(ICONS.grimorio);
    if (/bala|munic|virot|flech/.test(n)) return safeIcon(ICONS.balas);
    if (/oficio|ferram|instrument/.test(n)) return safeIcon(ICONS.ferramenta);
    return pickIconBySlug('systems/tormenta20/icons/itens/', name, ICONS.mochila);
  }
  if (type === 'consumivel') {
    if (/essencia/.test(n)) return safeIcon(ICONS.essencia);
    if (/pocao|elixir|extrato/.test(n)) return safeIcon(ICONS.pocao);
    if (/veneno|peconh|tox/.test(n)) return safeIcon(ICONS.veneno);
    if (/bomba|polvor/.test(n)) return safeIcon(ICONS.bomba);
    if (/acido/.test(n)) return safeIcon(ICONS.acido);
    if (/fogo-alquim/.test(n)) return safeIcon(ICONS.fogoAlquimico);
    if (/balsamo|unguent/.test(n)) return safeIcon(ICONS.balsamo);
    if (/racao|comida/.test(n)) return safeIcon(ICONS.racao);
    return pickIconBySlug('systems/tormenta20/icons/itens/', name, ICONS.balsamo);
  }
  if (type === 'tesouro') {
    if (/gema|joia|ouro|moed|tibar|tesouro/.test(n)) return safeIcon(ICONS.gema);
    if (/materia-vermelha|tormenta|lefeu/.test(n)) return safeIcon(ICONS.materiaVermelha);
    if (/osso|costela|cranio|caveira|dente/.test(n)) return safeIcon(ICONS.dente);
    if (/adamante|metal|ferro|mitral/.test(n)) return safeIcon(ICONS.adamante);
    return pickIconBySlug('systems/tormenta20/icons/itens/', name, ICONS.gema);
  }
  // Poderes e habilidades de ameaça
  if (/mordid|presa/.test(n)) return safeIcon(ICONS.mordida);
  if (/garra/.test(n)) return safeIcon(ICONS.garra);
  if (/asa|voo|plan/.test(n)) return safeIcon(ICONS.asas);
  if (/chifre|marrad/.test(n)) return safeIcon(ICONS.chifres);
  if (/cauda/.test(n)) return safeIcon(ICONS.cauda);
  if (/aura|aterror|medo|panico|insanidad/.test(n)) return safeIcon(ICONS.auraAterradora);
  if (/calor|fogo|chama|sopro|cusp/.test(n)) return safeIcon(ICONS.cospeChamas);
  if (/agarrar|constri|enred/.test(n)) return safeIcon(ICONS.agarrar);
  if (/derrub|atropel|pisot|investid/.test(n)) return safeIcon(ICONS.derrubar);
  if (/dilacer|rasg|sangr/.test(n)) return safeIcon(ICONS.dilacerar);
  if (/treva|sombra|necro|morte/.test(n)) return safeIcon(ICONS.ataqueTrevas);
  if (/furtiv|embosc|surpres/.test(n)) return safeIcon(ICONS.furtivo);
  if (/comand|lider|ordem|grito|rugid/.test(n)) return safeIcon(ICONS.comandar);
  if (/magia|arcana|conjura/.test(n)) return safeIcon(ICONS.magiaPoder);
  if (/tormenta|lefeu|aberr/.test(n)) return safeIcon(ICONS.tormenta);
  if (/naturez|planta|animal|parceiro|montaria|familiar/.test(n)) return safeIcon(ICONS.natureza);
  if (/combate|golpe|ataque|arma/.test(n)) return safeIcon(ICONS.combate);
  if (/deus|divin|sagr|fe|devot/.test(n)) return safeIcon(ICONS.concedido);
  if (/dragao|escam/.test(n)) return safeIcon(ICONS.dragoes);
  return pickIconBySlug('systems/tormenta20/icons/poderes/ameacas/', name, ICONS.monstros);
}

function buildImmersiveChatFlavor(itemDoc, actorName) {
  const existing = String(itemDoc?.system?.chatFlavor || '');
  const bq = existing.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
  const existingQuote = bq
    ? bq[1].replace(/<[^>]+>/g, '').replace(/^[\s"\u201c\u201d]+|[\s"\u201c\u201d]+$/g, '').trim()
    : '';
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u00c0-\u017f]+/g, ' ').trim();
  if (existingQuote && norm(existingQuote) !== norm(itemDoc.name) && !/<\/p>\.\s/i.test(existing)) {
    return existing;
  }

  const type = itemDoc.type;
  const n = String(itemDoc.name || '').trim();
  const nl = slugify(n);
  let quote;
  if (type === 'arma') {
    if (/mordid|presa/.test(nl)) quote = 'O estalo feroz das mandíbulas ecoa antes que o sangue toque o chão.';
    else if (/garra|pinca/.test(nl)) quote = 'Garras rasgam o ar em um arco rápido, buscando carne e armadura.';
    else if (/cauda|chicot|acoite|tentac/.test(nl)) quote = 'O golpe chicoteia o espaço com força esmagadora, sem deixar brecha.';
    else if (/sopro|jato|cusp|raio|chama/.test(nl)) quote = 'Uma torrente elemental irrompe e engole tudo diante da criatura.';
    else if (/chifre|marrad/.test(nl)) quote = 'A investida baixa os chifres e avança como um aríete vivo.';
    else if (/arco|besta|pistola|mosquet|atir|pedra/.test(nl)) quote = 'O projétil silva pelo ar em direção ao ponto mais fraco do alvo.';
    else if (/tapa|punho|soco|pancad|clava|tacape|martelo|esmag/.test(nl)) quote = 'O impacto faz o solo vibrar e arremessa poeira para todos os lados.';
    else quote = `Com brutalidade treinada, ${actorName} desfere um golpe preciso.`;
  } else if (type === 'magia') {
    if (/cura|salva|bencao|oracao/.test(nl)) quote = 'Uma energia luminosa envolve os aliados e afasta o desespero.';
    else if (/fogo|chama|raio|relamp|soco|acido/.test(nl)) quote = 'Runas intensas se acendem no ar enquanto o poder mágico explode contra o inimigo.';
    else if (/medo|amadro|desesp|enfeit|ilus|silenc/.test(nl)) quote = 'Um sussurro arcano atravessa a mente dos oponentes e turva seus sentidos.';
    else quote = 'Sílabas arcanas ecoam pelo ambiente e dobram a realidade por um instante.';
  } else {
    if (/aura|presenca|olhar|insanid|aterror/.test(nl)) quote = 'Uma pressão sufocante recai sobre todos que ousam encarar a criatura.';
    else if (/imun|resist|reduc|carapac|pele|defes/.test(nl)) quote = 'A couraça natural absorve o choque e zomba dos golpes mortais.';
    else if (/voo|asas|plan|salto|queda/.test(nl)) quote = 'O predador corta o ar em mergulho silencioso sobre a presa.';
    else if (/enxam/.test(nl)) quote = 'Dezenas de corpos avançam em uníssono, cobrindo tudo ao redor.';
    else if (/parceiro|montaria|familiar/.test(nl)) quote = 'O laço com a criatura revela toda a sua utilidade em campo.';
    else if (/agarrar|derrub|dilacer|atropel|investid/.test(nl)) quote = 'A fera aproveita o embalo para subjugar o oponente sem piedade.';
    else if (/esporo|veneno|acido|saliva|doenc/.test(nl)) quote = 'Uma secreção nociva se espalha no ar em busca de qualquer ferida aberta.';
    else if (/cura|regen|vital/.test(nl)) quote = 'Tecidos se fecham sob uma vitalidade monstruosa.';
    else quote = `A natureza peculiar de ${actorName} manifesta-se no campo de batalha.`;
  }
  return `<blockquote style="border-left:2px solid #800000;padding-left:6px;margin:0;color:#800000;font-style:italic;">"${quote}"</blockquote>`;
}

function sanitizeEffectChanges(changes = []) {
  return (changes || []).map((ch) => {
    const key = String(ch?.key || '');
    if (/^system\.atributos\.(for|des|con|int|sab|car)\.value$/i.test(key)) {
      return { ...ch, key: key.replace(/\.value$/i, '.bonus') };
    }
    if (/^system\.attributes\.(pv|pm)\.bonus$/i.test(key)) {
      return { ...ch, key: `${key}.total` };
    }
    if (/^system\.tracos\.resistencias\.(magia|medo|mental)\.bonus$/i.test(key)) {
      return { ...ch, key: 'system.modificadores.pericias.resistencia' };
    }
    return { ...ch };
  });
}

function pickCasterAttr(sys) {
  const attrs = ['int', 'sab', 'car'];
  let best = 'int';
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

function ensureBioHygiene(bioRaw, actorName, page = null) {
  let bio = String(bioRaw || '').trim();

  // Caso especial: Heróis Kobolds (Habilidades de Raça) tem bodyOnly = 112 chars
  if (actorName === 'Heróis Kobolds (Habilidades de Raça)') {
    bio = buildCanonicalBiography({
      nome: actorName,
      citacao: 'Todo mundo acha que a gente é pequeno. Pequeno é a porta que vocês deixam aberta. Venha, tem armadilha em cada passo e você já deu três.',
      citacaoAutor: actorName,
      observador: 'Apuramos que kobold que sobrevive tempo suficiente vira outra coisa: esperto, paciente, cheio de manha de clã. Encontrei um que me curou e me roubou na mesma tarde. Registro aqui o apreço e a desconfiança na mesma linha.',
      observadorAutor: 'Grunk Ferroforja',
      observadorCargo: 'Goblin Escriba',
      descricao: 'Este registro reúne as habilidades raciais e talentos de nicho dos Heróis Kobolds, pequenos reptilianos astutos que compensam sua estatura frágil com cooperação de clã, engenhosidade improvisada e forte instinto de sobrevivência. Quando se tornam aventureiros, utilizam desde armadilhas improvisadas e ataques coordenados até truques herdados de antigos laços dracônicos para desafiar inimigos muito maiores.',
      fonte: sourceLabel(page || 312)
    });
    return bio;
  }

  // Remove eventuais travessões em 2ª blockquote (reporte de campo)
  const bqMatches = [...bio.matchAll(/<blockquote[^>]*>[\s\S]*?<\/blockquote>/gi)];
  if (bqMatches.length >= 2) {
    const obsFull = bqMatches[1][0];
    const parts = obsFull.split(/<br\s*\/?>/i);
    if (parts.length >= 1 && /\u2014/.test(parts[0])) {
      parts[0] = parts[0].replace(/\u2014/g, ', ');
      bio = bio.replace(obsFull, parts.join('<br />'));
    }
  }

  // Garante Fonte: no final
  if (!/Fonte:/i.test(bio)) {
    const srcTxt = sourceLabel(page);
    bio = `${bio}\n<p style="font-size:0.85em;color:#555;margin-top:8px;"><em>Fonte: ${srcTxt}</em></p>`;
  }

  // Garante cores dupla voz (#800000 e #006400) se faltarem
  if (!bio.includes('#800000') || !bio.includes('#006400')) {
    bio = buildCanonicalBiography({
      nome: actorName,
      citacao: `Os ecos de ${actorName} ressoam muito antes que o combate realmente comece.`,
      citacaoAutor: actorName,
      observador: 'As testemunhas concordam em poucos detalhes, exceto na necessidade de manter distância segura e vigiar os flancos o tempo todo.',
      observadorAutor: 'Grunk Ferroforja',
      observadorCargo: 'Goblin Escriba',
      descricao: bio.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      fonte: sourceLabel(page)
    });
  }

  // Garante parágrafo descritivo em Arial (contrato canônico do validador de biografias)
  if (!/font-family\s*:\s*Arial/i.test(bio)) {
    bio = bio.replace(/(<\/blockquote>\s*)<p(?![^>]*font-family)([^>]*)>/i, '$1<p style="font-family:Arial,sans-serif;text-align:justify;"$2>');
    if (!/font-family\s*:\s*Arial/i.test(bio)) {
      bio = bio.replace(/<\/blockquote>([\s\S]*?)<p[^>]*>\s*<em>\s*Fonte:/i, (_, mid) => {
        const cleanMid = mid.trim();
        return `</blockquote><p style="font-family:Arial,sans-serif;text-align:justify;">${cleanMid.replace(/^<p[^>]*>|<\/p>$/gi, '')}</p><p style="font-size:0.85em;color:#555;margin-top:8px;"><em>Fonte:`;
      });
    }
  }

  // Limpa artefatos literais de escape (`\"`, `\.`) na primeira blockquote
  bio = bio.replace(/(<blockquote[^>]*>[\s\S]*?<br\s*\/?>)/i, (bq) =>
    bq.replace(/\\"/g, '').replace(/\\\./g, '.').replace(/""+/g, '"')
  );

  return sanitizeEllipsis(bio);
}

let _legacyCache = null;
async function loadLegacyActors() {
  if (_legacyCache) return _legacyCache;
  const actors = new Map();
  const itemsByActor = new Map();
  const effsByItem = new Map();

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
        if (!effsByItem.has(key)) effsByItem.set(key, []);
        effsByItem.get(key).push(v);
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
        effects: effsByItem.get(`${aid}.${it._id}`) || []
      }))
    });
  }
  _legacyCache = out;
  return out;
}

function normalizeLegacyNpcActor(rec) {
  const srcActor = rec.actor;
  const rawName = String(srcActor.name || '').trim();
  const name = NAME_RENAMES[rawName] || rawName;
  const override = VERIFIED_STATS_OVERRIDES[name] || null;
  const pdfFix = VERIFIED_PDF_STATS[name] || null;
  const page = override?.page || pdfFix?.bookPage || null;

  const actorDoc = JSON.parse(JSON.stringify(srcActor));
  actorDoc._id = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}`);
  actorDoc.type = 'npc';
  actorDoc.name = name;

  const tokenPath = resolveActorTokenPath(
    name,
    actorDoc.prototypeToken?.texture?.src,
    actorDoc.img
  );
  actorDoc.img = tokenPath;
  actorDoc.prototypeToken = {
    ...(actorDoc.prototypeToken || {}),
    name,
    texture: { ...(actorDoc.prototypeToken?.texture || {}), src: tokenPath }
  };

  const sys = actorDoc.system || {};
  sys.attributes = sys.attributes || {};
  sys.atributos = sys.atributos || {};

  // 1. Atributos sincronizados (base === value)
  for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    if (!sys.atributos[ak]) sys.atributos[ak] = { base: 0, value: 0, bonus: 0 };
    if (override?.atributos && override.atributos[ak] !== undefined) {
      sys.atributos[ak].base = override.atributos[ak];
      sys.atributos[ak].value = override.atributos[ak];
    } else {
      const b = Number(sys.atributos[ak].base ?? 0);
      const v = Number(sys.atributos[ak].value ?? 0);
      if (b !== v) {
        const chosen = v !== 0 ? v : b;
        sys.atributos[ak].base = chosen;
        sys.atributos[ak].value = chosen;
      }
    }
  }

  // 2. ND, nível, meio-nível, treino, PV/PM, CD
  const ndStr = normalizeNdString(override?.nd ?? sys.attributes.nd);
  const ndNum = parseNdNumeric(ndStr);
  const meionivel = Math.floor(ndNum / 2);
  const treino = ndNum >= 15 ? 6 : (ndNum >= 7 ? 4 : 2);
  sys.attributes.nd = ndStr;
  sys.attributes.nivel = { ...(sys.attributes.nivel || { xp: { value: 0, pct: 0, proximo: 0 } }), value: ndNum };
  sys.attributes.meionivel = meionivel;
  sys.attributes.treino = treino;

  if (override?.pv !== undefined) {
    sys.attributes.pv = { ...(sys.attributes.pv || {}), value: override.pv, max: override.pv };
  } else if (pdfFix?.pv !== undefined) {
    sys.attributes.pv = { ...(sys.attributes.pv || {}), value: pdfFix.pv, max: pdfFix.pv };
  }
  if (override?.pm !== undefined) {
    sys.attributes.pm = { ...(sys.attributes.pm || {}), value: override.pm, max: override.pm };
  } else if (pdfFix?.pm !== undefined) {
    sys.attributes.pm = { ...(sys.attributes.pm || {}), value: pdfFix.pm, max: pdfFix.pm };
  }
  if (override?.cd !== undefined) {
    sys.attributes.cd = override.cd;
  }

  // 3. Movement completo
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

  // 4. Biografia dupla voz + Fonte + remove velocidade redundante em detalhes.movimento
  sys.detalhes = sys.detalhes || {};
  sys.detalhes.source = sourceLabel(page);
  sys.detalhes.movimento = stripRedundantSpeedText(sys.detalhes.movimento);
  let rawBioHtml = sys.detalhes.biography?.value;
  if (rawName !== name && typeof rawBioHtml === 'string') {
    rawBioHtml = rawBioHtml.split(rawName).join(name);
  }
  sys.detalhes.biography = {
    value: ensureBioHygiene(rawBioHtml, name, page)
  };

  // 5. Subdocumentos embutidos (dedup nome dentro do mesmo tipo no ator para IDs determinísticos únicos)
  const embeddedDocs = [];
  const itemIds = [];
  const usedSubNames = new Map();
  const trainedNeeded = new Set();

  for (const { item: rawItem, effects: rawEffects } of rec.items) {
    const it = JSON.parse(JSON.stringify(rawItem));
    it.system = it.system || {};

    // Converte `arma` de enxame sem rolagem de ataque em `poder` (fiel às regras T20!)
    if (it.type === 'arma') {
      const rolls = Array.isArray(it.system.rolls) ? it.system.rolls : [];
      const hasAtk = rolls.some((r) => r && r.type === 'ataque');
      if (!hasAtk && /enxame/i.test(it.name || '')) {
        it.type = 'poder';
        it.system.tipo = it.system.tipo || 'geral';
        it.system.subtipo = it.system.subtipo || 'geral';
        it.system.ativacao = it.system.ativacao || { execucao: 'action', custo: 0, qtd: '', condicao: '', especial: '' };
      }
    }

    // Regra 29: desambigua poder homônimo à magia canônica `Voo`
    if (it.type === 'poder' && String(it.name || '').trim().toLowerCase() === 'voo') {
      it.name = 'Voo (Habilidade)';
    }

    // Evita colisão de _id determinístico se o mesmo ator tiver 2 itens de mesmo tipo+nome
    const typeNameKey = `${it.type}:${String(it.name || '').trim().toLowerCase()}`;
    const dupCount = usedSubNames.get(typeNameKey) || 0;
    usedSubNames.set(typeNameKey, dupCount + 1);
    if (dupCount > 0) {
      it.name = `${it.name} (${dupCount + 1})`;
    }

    it._id = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}:item:${it.type}:${it.name}`);
    it.img = resolveItemIconWebp(it, name);
    it.system.source = sourceLabel(page);

    if (it.type === 'equipamento') {
      it.system.equipado = false;
    }

    let itemEffectsToUse = Array.isArray(rawEffects) ? rawEffects : [];
    if (it.type === 'magia') {
      const canon = findSpell(it.name);
      it.system.resistencia = it.system.resistencia && typeof it.system.resistencia === 'object'
        ? it.system.resistencia
        : { txt: '', atributo: '', pericia: '', bonus: 0 };
      it.system.resistencia.pericia = '';
      if (!['int', 'sab', 'car'].includes(it.system.resistencia.atributo)) {
        it.system.resistencia.atributo = pickCasterAttr(sys);
      }
      if (canon) {
        it.system.resistencia.txt = String(canon.resistencia?.txt || '');
        if (!String(it.system.description?.value || '').trim() && canon.description) {
          it.system.description = { ...(it.system.description || {}), value: String(canon.description).replace(/\bCD\s*\d+\b/gi, 'CD da magia') };
        }
        const curRolls = Array.isArray(it.system.rolls) ? it.system.rolls : [];
        if (curRolls.length === 0 && Array.isArray(canon.rolls) && canon.rolls.length > 0) {
          it.system.rolls = JSON.parse(JSON.stringify(canon.rolls));
        } else if (curRolls.length === 0 && /^muralha elemental$/i.test(String(it.name || '').trim())) {
          it.system.rolls = [{ name: 'Dano', key: 'dano0', type: 'dano', parts: [['2d6', 'fogo', '']], versatil: '' }];
        }
        if (itemEffectsToUse.length === 0 && Array.isArray(canon.effects) && canon.effects.length > 0) {
          itemEffectsToUse = canon.effects.map((ef) => JSON.parse(JSON.stringify(ef)));
        }
      } else if (it.system.resistencia.txt) {
        it.system.resistencia.txt = String(it.system.resistencia.txt).replace(/\bCD\s*\d+\b/gi, 'CD da magia');
      }
      if (it.system.description?.value) {
        it.system.description.value = String(it.system.description.value).replace(/\bCD\s*\d+\b/gi, 'CD da magia');
      }
      const circ = Number(it.system.circulo);
      if (!(circ >= 1 && circ <= 5)) it.system.circulo = 1;
      if (!['arc', 'div', 'uni'].includes(it.system.tipo)) it.system.tipo = 'arc';
      if (!['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(it.system.escola)) it.system.escola = 'evo';
    }

    if (it.type === 'arma') {
      it.system.rolls = Array.isArray(it.system.rolls) ? it.system.rolls : [];
      const atkRolls = it.system.rolls.filter((r) => r && r.type === 'ataque');
      if (atkRolls.length > 0) {
        for (const rAtk of atkRolls) {
          if (!Array.isArray(rAtk.parts)) rAtk.parts = [['1d20', ''], ['luta', ''], ['0', '']];
          if (!rAtk.parts[1]) rAtk.parts[1] = ['luta', ''];
          const p1 = String(rAtk.parts[1][0] || '').trim();
          if (!['luta', 'pont'].includes(p1)) {
            const guessed = /arco|besta|raio|zarab|arrem|pedra|javel|funda|pist|mosq|jato|sopro/i.test(it.name) ? 'pont' : 'luta';
            rAtk.parts[1][0] = guessed;
          }
          trainedNeeded.add(rAtk.parts[1][0]);
        }
      } else {
        // Ex.: Grumete Afogado -> Pancada Afogada
        const guessed = /arco|besta|raio|arrem|pedra|funda|pist|mosq|cusp|jato/i.test(it.name) ? 'pont' : 'luta';
        it.system.rolls.unshift({
          name: 'Ataque',
          key: 'ataque0',
          type: 'ataque',
          parts: [['1d20', ''], [guessed, ''], ['0', '']]
        });
        trainedNeeded.add(guessed);
      }
    }

    if (it.type === 'poder' && Array.isArray(it.system.rolls)) {
      for (const r of it.system.rolls) {
        if (!r || !Array.isArray(r.parts)) continue;
        const p1 = String(r.parts[1]?.[0] || '').trim();
        const p2Raw = String(r.parts[2]?.[0] || '').trim();
        const p2Num = Number(p2Raw);
        if (r.type === 'ataque' && !['luta', 'pont'].includes(p1) && p2Raw !== '' && Number.isFinite(p2Num) && p2Num !== 0) {
          r.type = 'formula';
          r.parts = [[`1d20${p2Num >= 0 ? '+' : ''}${p2Num}`, '', '']];
        } else if (r.type === 'ataque' && ['luta', 'pont'].includes(p1)) {
          trainedNeeded.add(p1);
        }
      }
    }

    if (['arma', 'poder', 'magia'].includes(it.type)) {
      it.system.chatFlavor = buildImmersiveChatFlavor(it, name);
    }

    if (it.system.description?.value) {
      it.system.description.value = sanitizeEllipsis(it.system.description.value);
    }

    // ActiveEffects sanitizados
    const effIds = [];
    const seenEffNames = new Map();
    for (const rawEf of itemEffectsToUse) {
      const baseEffName = rawEf.name || it.name;
      const eCnt = seenEffNames.get(baseEffName) || 0;
      seenEffNames.set(baseEffName, eCnt + 1);
      const uniqueEffName = eCnt > 0 ? `${baseEffName} (${eCnt + 1})` : baseEffName;
      const effId = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}:eff:${it._id}:${uniqueEffName}`);
      const effDoc = buildActiveEffect({
        name: uniqueEffName,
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

  // 6. Perícias (aplica overrides PDF-verificados + garante `treinado: true` nas perícias de ataque usadas)
  sys.pericias = sys.pericias || {};
  if (pdfFix) {
    if (pdfFix.cd !== undefined && pdfFix.cd > 0) sys.attributes.cd = pdfFix.cd;
    const applyCoreSkill = (sk, targetVal) => {
      if (targetVal === undefined || targetVal === null || !sys.pericias[sk]) return;
      const atrKey = sys.pericias[sk].atributo || (sk === 'fort' ? 'con' : (sk === 'refl' || sk === 'inic' ? 'des' : 'sab'));
      const atrVal = Number(sys.atributos?.[atrKey]?.value ?? 0);
      const isTrained = targetVal - meionivel - atrVal >= treino;
      sys.pericias[sk].treinado = isTrained;
      sys.pericias[sk].value = targetVal;
      sys.pericias[sk].outros = targetVal - meionivel - atrVal - (isTrained ? treino : 0);
    };
    for (const sk of ['inic', 'perc', 'fort', 'refl', 'vont']) {
      if (pdfFix[sk] !== undefined) applyCoreSkill(sk, Number(pdfFix[sk]));
    }
    if (pdfFix.extraSkills) {
      for (const [sk, targetVal] of Object.entries(pdfFix.extraSkills)) {
        if (!sys.pericias[sk]) continue;
        const atrKey = sys.pericias[sk].atributo || 'des';
        const atrVal = Number(sys.atributos?.[atrKey]?.value ?? 0);
        const target = Number(targetVal);
        const tr = target - meionivel - atrVal >= treino;
        sys.pericias[sk].treinado = tr;
        sys.pericias[sk].value = target;
        sys.pericias[sk].outros = target - meionivel - atrVal - (tr ? treino : 0);
      }
    }
  }
  if (override?.skills) {
    for (const [sk, targetVal] of Object.entries(override.skills)) {
      if (!sys.pericias[sk]) continue;
      const atrKey = sys.pericias[sk].atributo || 'des';
      const atrVal = Number(sys.atributos?.[atrKey]?.value ?? 0);
      sys.pericias[sk].treinado = true;
      sys.pericias[sk].value = targetVal;
      sys.pericias[sk].outros = targetVal - meionivel - atrVal - treino;
    }
  }
  for (const sk of trainedNeeded) {
    if (sys.pericias[sk]) sys.pericias[sk].treinado = true;
  }

  // Garante CD > 0 se NPC tiver magias embutidas
  const hasSpells = embeddedDocs.some((e) => e.typePath === '!actors.items!' && e.doc?.type === 'magia');
  if (hasSpells && Number(sys.attributes.cd || 0) <= 0) {
    const maxMental = Math.max(
      Number(sys.atributos.int?.value ?? 0),
      Number(sys.atributos.sab?.value ?? 0),
      Number(sys.atributos.car?.value ?? 0)
    );
    sys.attributes.cd = Math.max(12, 10 + meionivel + maxMental);
  }

  // 7. Defesa coerente `base + des === value`
  const des = Number(sys.atributos?.des?.value ?? 0);
  const targetDef = Number(override?.def ?? pdfFix?.def ?? sys.attributes.defesa?.value ?? (10 + des));
  sys.attributes.defesa = {
    ...(sys.attributes.defesa || {}),
    value: targetDef,
    base: targetDef - des,
    outros: 0
  };

  actorDoc.items = itemIds;
  actorDoc.system = sys;

  return {
    actorDoc,
    embeddedDocs,
    folderPath: resolveAmeacasActorFolder(name, 'npc', ndStr)
  };
}

/**
 * Constrói um NPC novo diretamente a partir de dados verificados do PDF oficial.
 * Usa `buildNpcActor` de `create-entry.js` para garantir 34+ perícias, movimento completo e schema exato.
 */
function buildPdfNpcEntry({
  name,
  nd,
  page,
  tipo = 'humanoide',
  tamanho = 'med',
  raca = '',
  pv,
  pm = 0,
  def,
  cd = 0,
  atributos,
  movement = { walk: 9 },
  sentidos = '',
  imunidades = '',
  skills = {},
  citacao,
  observador,
  descricao,
  weapons = [],
  powers = [],
  spells = [],
  gear = []
}) {
  const tokenPath = resolveActorTokenPath(name);
  const ndStr = normalizeNdString(nd);
  const ndNum = parseNdNumeric(ndStr);
  const meionivel = Math.floor(ndNum / 2);
  const treino = ndNum >= 15 ? 6 : (ndNum >= 7 ? 4 : 2);

  const bio = buildCanonicalBiography({
    nome: name,
    citacao,
    citacaoAutor: name,
    observador,
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao,
    fonte: sourceLabel(page)
  });

  const actorEntry = buildNpcActor({
    name,
    nd: ndStr,
    img: tokenPath,
    token: tokenPath,
    source: sourceLabel(page),
    pv,
    pm,
    def,
    cd,
    atributos,
    tamanho,
    tipo,
    raca,
    sentidos,
    imunidades,
    movement: {
      walk: movement.walk ?? 9,
      burrow: movement.burrow ?? 0,
      climb: movement.climb ?? 0,
      fly: movement.fly ?? 0,
      swim: movement.swim ?? 0
    },
    biography: bio
  });

  const actorDoc = actorEntry.actorDoc;
  actorDoc._id = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}`);
  actorDoc.prototypeToken.texture.src = tokenPath;
  const sys = actorDoc.system;

  // Sincroniza atributos base === value
  for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    const val = Number(atributos[ak] ?? 0);
    sys.atributos[ak] = { ...(sys.atributos[ak] || {}), base: val, value: val, bonus: 0 };
  }
  sys.attributes.nd = ndStr;
  sys.attributes.nivel = { ...(sys.attributes.nivel || { xp: { value: 0, pct: 0, proximo: 0 } }), value: ndNum };
  sys.attributes.meionivel = meionivel;
  sys.attributes.treino = treino;
  sys.attributes.cd = cd;
  sys.attributes.pv = { ...(sys.attributes.pv || {}), value: pv, max: pv };
  sys.attributes.pm = { ...(sys.attributes.pm || {}), value: pm, max: pm };

  // Defesa coerente base + des === value
  const des = Number(atributos.des ?? 0);
  sys.attributes.defesa = { ...(sys.attributes.defesa || {}), value: def, base: def - des, outros: 0 };

  // Movement completo
  sys.attributes.movement = {
    burrow: { base: Number(movement.burrow || 0), bonus: [] },
    climb: { base: Number(movement.climb || 0), bonus: [] },
    fly: { base: Number(movement.fly || 0), bonus: [] },
    swim: { base: Number(movement.swim || 0), bonus: [] },
    walk: { base: Number(movement.walk ?? 9), bonus: [] },
    hover: false,
    unit: 'm',
    tags: []
  };

  sys.detalhes = sys.detalhes || {};
  sys.detalhes.source = sourceLabel(page);
  sys.detalhes.movimento = ''; // Evita texto residual ", 9m (6q)" além de attributes.movement
  sys.detalhes.biography = { value: bio };

  const embeddedDocs = [];
  const itemIds = [];
  const trainedNeeded = new Set();

  const pushSub = (it) => {
    it._id = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}:item:${it.type}:${it.name}`);
    it.img = resolveItemIconWebp(it, name);
    it.effects = [];
    it.system = it.system || {};
    it.system.source = sourceLabel(page);
    if (it.type === 'equipamento') it.system.equipado = false;
    if (['arma', 'poder', 'magia'].includes(it.type)) {
      it.system.chatFlavor = buildImmersiveChatFlavor(it, name);
    }
    itemIds.push(it._id);
    embeddedDocs.push({
      typePath: '!actors.items!',
      key: `!actors.items!${actorDoc._id}.${it._id}`,
      doc: it
    });
  };

  for (const w of weapons) {
    const sk = w.pericia || 'luta';
    trainedNeeded.add(sk);
    const it = buildWeaponItem({
      name: w.name,
      img: resolveItemIconWebp({ type: 'arma', name: w.name }, name),
      description: `<p>${sanitizeEllipsis(w.description || w.name)}</p>`,
      empunhadura: w.empunhadura || 'uma',
      dano: w.dano || '1d6',
      tipoDano: w.tipoDano || 'corte',
      criticoMargem: w.criticoMargem || 20,
      criticoMultiplicador: w.criticoMultiplicador || 2,
      alcance: w.alcance || '',
      proposito: sk === 'pont' ? 'disparo' : 'corpo-a-corpo',
      tipo: sk === 'pont' ? 'distancia' : 'corpo-a-corpo'
    });
    it.system.rolls = [
      { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', ''], [sk, ''], ['0', '']] },
      { name: 'Dano', key: 'dano1', type: 'dano', parts: [[w.dano || '1d6', w.tipoDano || 'corte', '']] }
    ];
    if (w.bonus !== undefined && skills[sk] === undefined) {
      skills[sk] = w.bonus;
    }
    pushSub(it);
  }

  for (const p of powers) {
    const it = buildItem({
      name: p.name,
      type: 'poder',
      img: resolveItemIconWebp({ type: 'poder', name: p.name }, name),
      description: `<p>${sanitizeEllipsis(p.description)}</p>`,
      system: {
        tipo: p.tipo || 'geral',
        subtipo: p.subtipo || 'geral',
        ativacao: { execucao: p.execucao || 'passive', custo: Number(p.custo || 0), qtd: '', condicao: '', especial: '' },
        rolls: Array.isArray(p.rolls) ? p.rolls : [],
        chatFlavor: '',
        source: sourceLabel(page)
      }
    });
    pushSub(it);
  }

  for (const sp of spells) {
    const canon = findSpell(sp.name);
    const rawDesc = sp.description || canon?.description || sp.name;
    const safeDesc = sanitizeEllipsis(String(rawDesc).replace(/\bCD\s*\d+\b/gi, 'CD da magia'));
    const safeRes = canon
      ? String(canon.resistencia?.txt || '')
      : String(sp.resistencia || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia');
    const it = buildSpellItem({
      name: sp.name,
      img: resolveItemIconWebp({ type: 'magia', name: sp.name }, name),
      description: `<p>${safeDesc}</p>`,
      circulo: sp.circulo || canon?.circulo || 1,
      tipo: sp.tipo || canon?.tipo || 'arc',
      escola: sp.escola || canon?.escola || 'evo',
      execucao: sp.execucao || 'action',
      alcance: sp.alcance || 'short',
      alvo: sp.alvo || '',
      area: sp.area || '',
      duracao: sp.duracao || 'instant',
      resistencia: safeRes,
      source: sourceLabel(page)
    });
    it.system.resistencia = {
      ...(it.system.resistencia || {}),
      txt: safeRes,
      pericia: '',
      atributo: ['int', 'sab', 'car'].includes(sp.resAtr) ? sp.resAtr : pickCasterAttr(sys)
    };
    if (canon && Array.isArray(canon.rolls) && canon.rolls.length > 0 && (!Array.isArray(it.system.rolls) || it.system.rolls.length === 0)) {
      it.system.rolls = JSON.parse(JSON.stringify(canon.rolls));
    } else if (sp.name === 'Muralha Elemental' && (!Array.isArray(it.system.rolls) || it.system.rolls.length === 0)) {
      it.system.rolls = [{ name: 'Dano', key: 'dano0', type: 'dano', parts: [['2d6', 'fogo', '']], versatil: '' }];
    }
    pushSub(it);
    if (canon && Array.isArray(canon.effects) && canon.effects.length > 0) {
      const effIds = [];
      const seenEff = new Map();
      for (const rawEf of canon.effects) {
        const bn = rawEf.name || it.name;
        const ec = seenEff.get(bn) || 0;
        seenEff.set(bn, ec + 1);
        const un = ec > 0 ? `${bn} (${ec + 1})` : bn;
        const eid = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}:eff:${it._id}:${un}`);
        const ed = buildActiveEffect({
          name: un,
          img: safeIcon(rawEf.img || it.img, it.img),
          disabled: Boolean(rawEf.disabled),
          transfer: Boolean(rawEf.transfer ?? true),
          description: rawEf.description || '',
          origin: `Actor.${actorDoc._id}.Item.${it._id}`,
          changes: sanitizeEffectChanges(rawEf.changes || []),
          flags: rawEf.flags || {}
        });
        ed._id = eid;
        effIds.push(eid);
        embeddedDocs.push({
          typePath: '!actors.items.effects!',
          key: `!actors.items.effects!${actorDoc._id}.${it._id}.${eid}`,
          doc: ed
        });
      }
      it.effects = effIds;
    }
  }

  for (const g of gear) {
    const isArmor = g.isArmor || g.type === 'armadura';
    const it = isArmor
      ? buildArmorItem({
          name: g.name,
          isShield: Boolean(g.isShield),
          img: resolveItemIconWebp({ type: 'equipamento', name: g.name }, name),
          description: `<p>${sanitizeEllipsis(g.description || g.name)}</p>`,
          defesa: g.defesa || 0,
          penalidade: g.penalidade || 0,
          espacos: g.espacos ?? 1,
          preco: g.preco || 0
        })
      : buildItem({
          name: g.name,
          type: g.type || 'equipamento',
          img: resolveItemIconWebp({ type: g.type || 'equipamento', name: g.name }, name),
          description: `<p>${sanitizeEllipsis(g.description || g.name)}</p>`,
          system: {
            tipo: g.tipo || 'geral',
            qtd: g.qtd || 1,
            espacos: g.espacos ?? 1,
            preco: g.preco || 0,
            carregado: true,
            equipado: false,
            chatFlavor: '',
            source: sourceLabel(page)
          }
        });
    pushSub(it);
  }

  // Perícias
  sys.pericias = sys.pericias || {};
  for (const sk of trainedNeeded) {
    if (sys.pericias[sk]) sys.pericias[sk].treinado = true;
  }
  for (const [sk, targetVal] of Object.entries(skills)) {
    if (!sys.pericias[sk]) continue;
    const atrKey = sys.pericias[sk].atributo || 'des';
    const atrVal = Number(sys.atributos?.[atrKey]?.value ?? 0);
    sys.pericias[sk].treinado = true;
    sys.pericias[sk].value = targetVal;
    sys.pericias[sk].outros = targetVal - meionivel - atrVal - treino;
  }

  actorDoc.items = itemIds;
  actorDoc.system = sys;

  return {
    actorDoc,
    embeddedDocs,
    folderPath: resolveAmeacasActorFolder(name, 'npc', ndStr)
  };
}

module.exports = {
  LEGACY_PACK,
  DUPLICATE_DROP_IDS,
  CURATED_ACTOR_TOKENS,
  VERIFIED_STATS_OVERRIDES,
  parseNdNumeric,
  normalizeNdString,
  resolveActorTokenPath,
  resolveItemIconWebp,
  buildImmersiveChatFlavor,
  sanitizeEffectChanges,
  ensureBioHygiene,
  loadLegacyActors,
  normalizeLegacyNpcActor,
  buildPdfNpcEntry
};
