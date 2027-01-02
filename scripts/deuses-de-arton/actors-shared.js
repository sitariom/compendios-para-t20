#!/usr/bin/env node
/**
 * Motor compartilhado para construção canônica v3.3.3 dos 79 atores/perigos de PUB-DEUSES-DE-ARTON.
 *
 * Cross-check completo realizado contra o PDF oficial `Tormenta 20 — Deuses de Arton (JdA)`
 * (`catalogo/materiais/PUB-DEUSES-DE-ARTON/extracao.json.gz`) e base estrutural de
 * `legado-deuses-de-arton-ameacas`.
 * Garante 100% conformidade com Gates D1–D18:
 *  - Token 2MTT PNG existente em `assets/tokens/`
 *  - 76/76 biografias dupla voz (#800000 + #006400 sem travessão + lore real >= 180 chars + Fonte:)
 *  - 76/76 citações em 1ª pessoa únicas e 76/76 reportes de Grunk Ferroforja únicos
 *  - Atributos sincronizados (value === base) nos 76 NPCs
 *  - Defesa exata do PDF com `base + des === value`
 *  - CD exata do PDF (nunca 0 em NPCs com magias/habilidades; apenas Luminar ND ? fica 0)
 *  - Perícias core (`inic`, `perc`, `fort`, `refl`, `vont`, `luta`, `pont`) e secundárias
 *    recalculadas com `outros = target - meionivel - atr - (treinado ? treino : 0)`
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
  safeIcon,
  deityIcon,
  pickIconBySlug,
  buildActiveEffect,
  buildCanonicalBiography,
  buildHazardActor
} = require('./helpers');
const { withReadOnlyPack } = require('../pack-discovery');
const { detId } = require('../lib/v3-pack-writer');
const VERIFIED_EXTRA_SKILLS = require('./verified-extra-skills.json');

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
  // Celestiais (12)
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
  // Fadas (12)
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
  // Gigantes (10)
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

// Grupo/pasta e divindade dos Avatares
const GROUP_META = {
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

// Estatísticas auditadas diretamente dos statblocks do PDF oficial Deuses de Arton (JdA)
const VERIFIED_STATS = {
  'Abahddon, Lorde das Profundezas': { p: 260, nd: 'S', cd: 51, def: 64, inic: 19, perc: 22, fort: 29, refl: 21, vont: 36, luta: 64, pont: 3, pv: 2555, pm: 156 },
  'Allaraz (Gênio da Luz)': { p: 302, nd: '14', cd: 40, def: 44, inic: 17, perc: 11, fort: 14, refl: 22, vont: 28, luta: 37, pont: 11, pv: 490, pm: 113 },
  'Aspecto de Allihanna': { p: 265, nd: '5', cd: 20, def: 24, inic: 10, perc: 11, fort: 17, refl: 11, vont: 5, luta: 17, pont: 6, pv: 200 },
  'Aspecto de Kallyadranoch': { p: 267, nd: '6', cd: 23, def: 28, inic: 10, perc: 5, fort: 19, refl: 12, vont: 7, luta: 22, pont: 6, pv: 240 },
  'Aspecto de Khalmyr': { p: 269, nd: '5', cd: 17, def: 24, inic: 4, perc: 6, fort: 11, refl: 5, vont: 17, luta: 17, pont: 17, pv: 200 },
  'Aspecto de Lin-Wu': { p: 269, nd: '4', cd: 20, def: 22, inic: 6, perc: 12, fort: 12, refl: 4, vont: 16, luta: 14, pont: 4, pv: 158, pm: 36 },
  'Aspecto de Marah': { p: 271, nd: '4', cd: 20, def: 21, inic: 6, perc: 13, fort: 5, refl: 12, vont: 17, luta: 4, pont: 4, pv: 132, pm: 25 },
  'Aspecto de Valkaria': { p: 273, nd: '5', cd: 18, def: 24, inic: 12, perc: 4, fort: 11, refl: 17, vont: 5, luta: 18, pont: 8, pv: 180 },
  'Aucharai': { p: 253, nd: '6', cd: 24, def: 26, inic: 10, perc: 6, fort: 8, refl: 18, vont: 10, luta: 20, pont: 8, pv: 195 },
  'Avatar de Aharadak': { p: 151, nd: 'S', cd: 51, def: 73, inic: 22, perc: 30, fort: 35, refl: 25, vont: 28, luta: 58, pont: 22, pv: 2477 },
  'Avatar de Allihanna': { p: 155, nd: '20', cd: 49, def: 61, inic: 24, perc: 34, fort: 29, refl: 34, vont: 31, luta: 54, pont: 24, pv: 1200 },
  'Avatar de Arsenal': { p: 159, nd: '18', cd: 47, def: 60, inic: 23, perc: 25, fort: 32, refl: 17, vont: 30, luta: 49, pont: 15, pv: 1080 },
  'Avatar de Azgher': { p: 163, nd: 'S', cd: 52, def: 58, inic: 27, perc: 32, fort: 38, refl: 29, vont: 21, luta: 58, pont: 58, pv: 2752 },
  'Avatar de Hyninn': { p: 167, nd: '19', cd: 49, def: 57, inic: 32, perc: 24, fort: 19, refl: 32, vont: 27, luta: 50, pont: 50, pv: 798 },
  'Avatar de Kallyadranoch': { p: 171, nd: '20', cd: 50, def: 50, inic: 20, perc: 18, fort: 20, refl: 28, vont: 35, luta: 52, pont: 20, pv: 1405 },
  'Avatar de Khalmyr': { p: 175, nd: 'S', cd: 52, def: 66, inic: 22, perc: 32, fort: 30, refl: 22, vont: 38, luta: 58, pont: 58, pv: 2500 },
  'Avatar de Lena': { p: 179, nd: '20', cd: 51, def: 59, inic: 22, perc: 34, fort: 28, refl: 20, vont: 34, luta: 48, pont: 22, pv: 900 },
  'Avatar de Lin-Wu': { p: 183, nd: '19', cd: 48, def: 56, inic: 29, perc: 35, fort: 19, refl: 27, vont: 33, luta: 54, pont: 21, pv: 1284 },
  'Avatar de Marah': { p: 187, nd: '19', cd: 49, def: 48, inic: 27, perc: 29, fort: 29, refl: 36, vont: 42, luta: 27, pont: 27, pv: 789 },
  'Avatar de Megalokk': { p: 191, nd: '20', cd: 48, def: 57, inic: 26, perc: 27, fort: 40, refl: 29, vont: 18, luta: 54, pont: 20, pv: 1800 },
  'Avatar de Nimb': { p: 195, nd: 'S+', cd: 55, def: 61, inic: 31, perc: 21, fort: 27, refl: 33, vont: 39, luta: 18, pont: 20, pv: 4777 },
  'Avatar de Sszzaas': { p: 203, nd: '19', cd: 49, def: 59, inic: 34, perc: 30, fort: 26, refl: 30, vont: 33, luta: 52, pont: 26, pv: 1007 },
  'Avatar de Tanna-Toh': { p: 207, nd: '20', cd: 51, def: 57, inic: 23, perc: 35, fort: 27, refl: 35, vont: 41, luta: 54, pont: 23, pv: 953 },
  'Avatar de Tenebra': { p: 211, nd: 'S', cd: 51, def: 63, inic: 30, perc: 28, fort: 22, refl: 30, vont: 36, luta: 55, pont: 30, pv: 1750 },
  'Avatar de Thwor': { p: 215, nd: '18', cd: 47, def: 56, inic: 25, perc: 27, fort: 32, refl: 22, vont: 22, luta: 49, pont: 19, pv: 1100 },
  'Avatar de Thyatis': { p: 219, nd: '19', cd: 47, def: 59, inic: 25, perc: 36, fort: 19, refl: 32, vont: 26, luta: 52, pont: 25, pv: 1140 },
  'Avatar de Valkaria': { p: 223, nd: 'S+', cd: 55, def: 68, inic: 32, perc: 24, fort: 33, refl: 25, vont: 38, luta: 58, pont: 26, pv: 3800 },
  'Avatar de Wynna': { p: 227, nd: 'S', cd: 55, def: 63, inic: 26, perc: 24, fort: 22, refl: 36, vont: 30, luta: 54, pont: 26, pv: 1800 },
  'Avatar do Oceano': { p: 199, nd: 'S', cd: 51, def: 65, inic: 34, perc: 28, fort: 36, refl: 30, vont: 22, luta: 58, pont: 58, pv: 2500 },
  'Dabbus (Gênio das Trevas)': { p: 304, nd: '15', cd: 42, def: 48, inic: 18, perc: 9, fort: 15, refl: 22, vont: 28, luta: 41, pont: 12, pv: 525, pm: 98 },
  'Diabrete': { p: 254, nd: '2', cd: 16, def: 19, inic: 5, perc: 4, fort: 3, refl: 9, vont: 7, luta: 14, pont: 3, pv: 44 },
  'Diabrete Negociante': { p: 254, nd: '4', cd: 18, def: 21, inic: 8, perc: 8, fort: 5, refl: 14, vont: 11, luta: 16, pont: 5, pv: 92 },
  'Dragonete': { p: 289, nd: '1', cd: 15, def: 16, inic: 4, perc: 5, fort: 6, refl: 10, vont: 4, luta: 9, pont: 2, pv: 30, pm: 10 },
  'Dríade': { p: 286, nd: '4', cd: 20, def: 21, inic: 7, perc: 12, fort: 4, refl: 11, vont: 15, luta: 12, pont: 5, pv: 120, pm: 35 },
  'Duende Maior': { p: 288, nd: '5', cd: 22, def: 22, inic: 6, perc: 8, fort: 6, refl: 12, vont: 16, luta: 15, pont: 4, pv: 127, pm: 34 },
  'Duende Menor': { p: 288, nd: '1', cd: 16, def: 16, inic: 4, perc: 6, fort: 1, refl: 6, vont: 10, luta: 7, pont: 2, pv: 27, pm: 12 },
  'Eiradaan Guardião': { p: 296, nd: '7', cd: 24, def: 28, inic: 12, perc: 10, fort: 7, refl: 14, vont: 20, luta: 22, pont: 7, pv: 215, pm: 35 },
  'Eiradaan Nobre': { p: 296, nd: '13', cd: 38, def: 41, inic: 16, perc: 14, fort: 14, refl: 19, vont: 26, luta: 36, pont: 10, pv: 470, pm: 65 },
  'Fado': { p: 279, nd: '8', cd: 18, def: 31, inic: 10, perc: 13, fort: 21, refl: 8, vont: 15, luta: 23, pont: 6, pv: 330 },
  'Fúria Extrema': { p: 284, nd: '20', cd: 51, def: 61, inic: 20, perc: 20, fort: 32, refl: 30, vont: 20, luta: 54, pont: 16, pv: 1200 },
  'Galokk Capanga': { p: 307, nd: '6', cd: 17, def: 26, inic: 3, perc: 3, fort: 17, refl: 7, vont: 12, luta: 24, pont: 3, pv: 50 },
  'Galokk Guarda-Costas': { p: 307, nd: '10', cd: 20, def: 35, inic: 5, perc: 7, fort: 21, refl: 11, vont: 16, luta: 34, pont: 5, pv: 80 },
  'Gigante Bicéfalo': { p: 308, nd: '13', cd: 35, def: 42, inic: 10, perc: 17, fort: 26, refl: 11, vont: 20, luta: 35, pont: 6, pv: 640 },
  'Gigante das Colinas': { p: 309, nd: '7', cd: 24, def: 31, inic: 2, perc: 2, fort: 20, refl: 14, vont: 7, luta: 24, pont: 2, pv: 280 },
  'Gigante das Rochas': { p: 311, nd: '9', cd: 28, def: 33, inic: 4, perc: 5, fort: 21, refl: 9, vont: 14, luta: 26, pont: 3, pv: 380 },
  'Gigante do Fogo': { p: 310, nd: '11', cd: 33, def: 41, inic: 7, perc: 7, fort: 24, refl: 9, vont: 15, luta: 34, pont: 5, pv: 550 },
  'Gigante do Gelo': { p: 311, nd: '9', cd: 28, def: 33, inic: 6, perc: 5, fort: 21, refl: 9, vont: 14, luta: 26, pont: 3, pv: 380 },
  'Gigante dos Mares': { p: 312, nd: '9', cd: 28, def: 33, inic: 6, perc: 5, fort: 21, refl: 9, vont: 14, luta: 26, pont: 3, pv: 380 },
  'Gigante Máximo': { p: 314, nd: 'S+', cd: 55, def: 70, inic: 7, perc: 16, fort: 38, refl: 25, vont: 33, luta: 65, pont: -3, pv: 7000 },
  'Gigante Real': { p: 313, nd: '19', cd: 47, def: 59, inic: 14, perc: 9, fort: 32, refl: 26, vont: 19, luta: 52, pont: 8, pv: 1140 },
  'Gizzehi (Gênio do Fogo)': { p: 301, nd: '12', cd: 35, def: 39, inic: 13, perc: 12, fort: 11, refl: 27, vont: 19, luta: 27, pont: 9, pv: 412, pm: 85 },
  'Jairuan (Gênio do Ar)': { p: 300, nd: '6', cd: 22, def: 21, inic: 10, perc: 5, fort: 12, refl: 16, vont: 8, luta: 18, pont: 8, pv: 158, pm: 41 },
  'Jhumariel': { p: 255, nd: '10', cd: 30, def: 35, inic: 13, perc: 9, fort: 21, refl: 11, vont: 17, luta: 29, pont: 9, pv: 450 },
  'Kemooz (Gênio da Terra)': { p: 304, nd: '9', cd: 30, def: 34, inic: 10, perc: 14, fort: 21, refl: 6, vont: 15, luta: 25, pont: 5, pv: 280, pm: 57 },
  'Lamashtu, Rainha dos Massacres': { p: 263, nd: 'S', cd: 51, def: 65, inic: 23, perc: 21, fort: 36, refl: 28, vont: 24, luta: 58, pont: 0, pv: 2500, pm: 126 },
  'Luminar': { p: 275, nd: '?', cd: 0, def: 0, inic: 12, perc: 8, fort: 0, refl: 5, vont: 1, luta: 0, pont: 5 },
  'Margharon': { p: 256, nd: '14', cd: 38, def: 46, inic: 16, perc: 14, fort: 28, refl: 22, vont: 14, luta: 38, pont: 12, pv: 700, pm: 72 },
  'Muhir': { p: 282, nd: '15', cd: 42, def: 50, inic: 20, perc: 9, fort: 22, refl: 28, vont: 15, luta: 41, pont: 39, pv: 685 },
  'Náiade': { p: 290, nd: '6', cd: 23, def: 24, inic: 10, perc: 7, fort: 6, refl: 12, vont: 18, luta: 14, pont: 7, pv: 158, pm: 40 },
  'Ninfa': { p: 291, nd: '10', cd: 32, def: 34, inic: 14, perc: 10, fort: 9, refl: 16, vont: 23, luta: 20, pont: 10, pv: 300, pm: 72 },
  'Orel': { p: 283, nd: '16', cd: 44, def: 52, inic: 8, perc: 19, fort: 24, refl: 16, vont: 30, luta: 20, pont: 44, pv: 550, pm: 106 },
  'Parcus': { p: 279, nd: '14', cd: 37, def: 44, inic: 10, perc: 15, fort: 22, refl: 14, vont: 28, luta: 34, pont: 9, pv: 700 },
  'Pégaso': { p: 280, nd: '3', cd: 17, def: 21, inic: 5, perc: 3, fort: 13, refl: 10, vont: 4, luta: 14, pont: 3, pv: 105 },
  'Pégaso de Khalmyr': { p: 280, nd: '15', cd: 40, def: 50, inic: 16, perc: 19, fort: 22, refl: 15, vont: 28, luta: 39, pont: 10, pv: 750, pm: 50 },
  'Pilly': { p: 274, nd: '3', cd: 18, def: 20, inic: 7, perc: 6, fort: 4, refl: 10, vont: 15, luta: 5, pont: 5, pv: 92, pm: 26 },
  'Probo': { p: 279, nd: '11', cd: 21, def: 40, inic: 7, perc: 13, fort: 16, refl: 9, vont: 22, luta: 26, pont: 7, pv: 550 },
  'Protetor': { p: 276, nd: '7', cd: 18, def: 32, inic: 9, perc: 10, fort: 18, refl: 9, vont: 14, luta: 24, pont: 5, pv: 280 },
  'Rhayrivel': { p: 258, nd: '7', cd: 24, def: 28, inic: 9, perc: 8, fort: 19, refl: 14, vont: 7, luta: 24, pont: 5, pv: 280 },
  'Sátiro Arqueiro': { p: 292, nd: '2', cd: 14, def: 17, inic: 6, perc: 3, fort: 3, refl: 8, vont: 1, luta: 9, pont: 14, pv: 55 },
  'Shiradi': { p: 277, nd: '7', cd: 24, def: 28, inic: 8, perc: 10, fort: 14, refl: 19, vont: 7, luta: 26, pont: 5, pv: 280 },
  'Sílfide Encantadora': { p: 294, nd: '8', cd: 28, def: 25, inic: 9, perc: 5, fort: 7, refl: 21, vont: 15, luta: 8, pont: 8, pv: 211, pm: 60 },
  'Sílfide Travessa': { p: 293, nd: '1', cd: 14, def: 16, inic: 4, perc: 1, fort: 0, refl: 6, vont: 1, luta: 0, pont: 2, pv: 22, pm: 12 },
  'Súcubo': { p: 259, nd: '8', cd: 28, def: 30, inic: 10, perc: 9, fort: 7, refl: 14, vont: 20, luta: 22, pont: 7, pv: 240, pm: 52 },
  'Trio de Carvarel': { p: 253, nd: '8', cd: 19, def: 33, inic: 6, perc: 3, fort: 19, refl: 16, vont: 15, luta: 26, pont: 7, pv: 305 },
  'Velha Bruxa': { p: 294, nd: '9', cd: 28, def: 32, inic: 5, perc: 8, fort: 14, refl: 7, vont: 21, luta: 20, pont: 5, pv: 270, pm: 64 },
  'Yazzu (Gênio da Água)': { p: 299, nd: '10', cd: 32, def: 31, inic: 14, perc: 5, fort: 23, refl: 18, vont: 10, luta: 25, pont: 23, pv: 292, pm: 72 }
};

// 76 biografias autorais fiéis ao livro: citação única (#800000) + reporte único de Grunk Ferroforja (#006400, zero travessão) + lore real >= 180 chars
const CURATED_BIOS = {
  // === AVATARES (20) ===
  'Avatar de Aharadak': {
    citacao: 'Cada olho que se fecha para o horror ainda é um olho que me pertence.',
    observador: 'Contei seis bocas na criatura antes de o papel começar a sangrar sozinho. Fechei o caderno e deixei o tinteiro para trás.',
    descricao: 'O avatar mais temido do Deus da Tormenta é uma abominação colossal de carne rubro-violeta, patas quitinosas e bocarras serrilhadas reunidas em torno de um único olho escarlate. Contudo, relatos em todo o Reinado afirmam que Aharadak também veste máscaras enganosas: um guerreiro em couraça vermelha, um feiticeiro sem rosto, uma barda de boca costurada ou até uma criança de família humilde moldada desde o berço para a degradação. Nenhuma tática é baixa ou perversa demais quando o Devorador decide caminhar entre os mortais.'
  },
  'Avatar de Allihanna': {
    citacao: 'Não ergam muralhas para me saudar; deixem as raízes quebrar a pedra e ouçam o vento responder.',
    observador: 'Tentei entrevistar o avatar dela com um pergaminho de couro e levei uma mordida de esquilo no polegar. Aprendi a levar frutas em vez de tinta.',
    descricao: 'A Deusa da Natureza raramente assume forma humana ao visitar Arton, preferindo manifestar-se como animais majestosos que refletem seu humor: uma ursa ou leoa quando furiosa, um pássaro ou macaco quando curiosa, ou ainda uma dríade ou sátiro ao lidar com aventureiros. Em quase todas as aparições, Allihanna evita a fala comum e comunica-se por uma linguagem ancestral feita de sons da mata, farfalhar de folhas e aromas selvagens compreendidos apenas por quem respeita os ermos.'
  },
  'Avatar de Arsenal': {
    citacao: 'Vitória não é um destino reservado aos justos. É o prêmio de quem sangrou menos e preparou melhor o golpe final.',
    observador: 'Anotar a armadura púrpura dele foi fácil; difícil foi parar de tremer enquanto o Martelo dos Trovões deixava meu elmo zumbindo por três dias.',
    descricao: 'O novo Deus da Guerra desce a Arton com a mesma aparência imponente que tinha como mortal: um guerreiro de armadura púrpura e capa esverdeada, ora oculto por seu elmo fechado, ora exibindo o rosto marcado pelas cicatrizes da batalha decisiva contra Keenn. Ele empunha dois dos artefatos mais célebres da história do mundo, o Martelo dos Trovões e a espada Holy Avenger, extraindo recursos intermináveis de sua algibeira infinita para esmagar qualquer adversário que ouse desafiá-lo.'
  },
  'Avatar de Azgher': {
    citacao: 'Onde minha luz alcança, não há sombra que esconda a covardia ou a mentira.',
    observador: 'Tentei desenhar o turbante dourado do avatar, mas a página pegou fogo antes mesmo de eu terminar o contorno. Fiquei com a descrição verbal.',
    descricao: 'O Deus-Sol manifesta-se como um guerreiro nômade alto e radiante, envolvido por manto claro e turbante dourado, com o rosto permanentemente velado por um brilho solar insuportável aos olhos mortais. Encobrir-se em disfarces vis contraria sua natureza franca, embora alguns contem lendas sobre uma feiticeira qareen tão luminosa e avassaladora que só poderia ser uma centelha do próprio Azgher. Sempre que desce ao Deserto da Perdição, mesmo durante festividades, caminha de peito aberto e aceita partilhar pão e água.'
  },
  'Avatar de Hyninn': {
    citacao: 'Se você notou que a bolsa sumiu, meu querido, é porque ainda falta descobrir o que realmente valia a pena.',
    observador: 'Juro que anotei seis parágrafos inteiros sobre este encontro. Quando abri o livro na taverna, havia só um desenho de galinha e nenhuma moeda no bolso.',
    descricao: 'O Deus da Trapaça aprecia caminhar disfarçado como mendigo, mercador atrapalhado ou jovem ladrão de vila para testar a índole e a esperteza de aventureiros poderosos. Quando revela sua forma verdadeira, surge como um hynne ágil de sorriso irônico e mãos impossivelmente velozes, pronto para aplicar peças que podem durar décadas inteiras. Aqueles que abusam de fracos e inocentes acabam presos em uma sucessão interminável de mentiras, sumiços e trocas impossíveis tecidas nas sombras pelo Deus da Trapaça.'
  },
  'Avatar de Kallyadranoch': {
    citacao: 'Ajoelhem-se diante do primeiro fogo do mundo, ou descubram quão curto é o espaço entre o orgulho e a cinza.',
    observador: 'Cada joia no pescoço dele custava mais do que meu bairro inteiro. Mantive os olhos no chão e fingi que minhas botas eram fascinantes.',
    descricao: 'Quando não assume a forma esmagadora de um dragão-rei capaz de obscurecer o céu, o Deus dos Dragões caminha entre mortais como um homem alto, esguio e inquietantemente atraente, dotado de garras e presas afiadas. Seus cabelos caem em longas tranças, uma para cada cor dos dragões originais, e seu corpo ostenta joias mágicas que são verdadeiros artefatos de valor incalculável. Arrogante ao extremo, trata qualquer mortal apenas como tributo potencial ou servo distraído.'
  },
  'Avatar de Khalmyr': {
    citacao: 'A balança não se inclina por lágrima nem por ouro. Ergue-se apenas diante do peso exato da lei.',
    observador: 'Não há suborno, piada ou desculpa que funcione diante daquela armadura. Endireitei a postura até meu joelho estalar e entreguei o relatório limpo.',
    descricao: 'O avatar mais frequente de Khalmyr reflete sua estatuária clássica nos templos de Arton: um guerreiro humano ou anão gigantesco, de feições severas, vestido em armadura completa sem elmo e empunhando uma descomunal espada mágica de duas mãos, a célebre Rhumnam. Em outras ocasiões, o Deus da Justiça manifesta-se como um juiz austero ou mesmo como um objeto geométrico impecável, como um cubo ou esfera de aço polido, impondo ordem absoluta e paralisando os culpados com sua mera presença.'
  },
  'Avatar de Lena': {
    citacao: 'Nenhum golpe merece mais glória do que uma respiração devolvida a quem já aceitava o silêncio.',
    observador: 'Quando ela sorriu, até uma cicatriz velha da minha orelha sumiu. Reclamei um pouco porque eu gostava da história, mas confesso que ficou melhor.',
    descricao: 'A Deusa da Vida raramente aparece para combater, surgindo quase sempre sem aviso para amparar partos difíceis, abençoar o nascimento de futuros heróis ou curar campeões feridos em missões vitais para Arton. Seu avatar é descrito como uma mulher serena e luminosa, envolta em vitalidade tão intensa que faz flores brotarem sobre pedra fria e fecha ferimentos antes mesmo que a dor termine. Onde Lena põe os pés, a morte perde autoridade e até os desesperados voltam a sonhar.'
  },
  'Avatar de Lin-Wu': {
    citacao: 'A lâmina só é reta quando o coração do guerreiro não se curva diante do medo nem da conveniência.',
    observador: 'Errei o ângulo da reverência por dois dedos e o ar da sala esfriou como inverno em Doherimm. Treinei a postura a viagem inteira de volta.',
    descricao: 'O Deus da Honra pode manifestar-se em toda a imponência de um samurai ancestral de Tamu-ra armado com a lâmina lendária Kaminari, mas quando deseja tratar de diplomacia e cortesia prefere a aparência de um galante meio-dragão ryuujin envolto em sedas esvoaçantes. Qualquer que seja a forma escolhida, sua destreza marcial permanece absoluta. Lin-Wu julga gestos, trajes e palavras com rigor implacável, exigindo respeito à etiqueta antes mesmo de ouvir um pedido.'
  },
  'Avatar de Marah': {
    citacao: 'Baixe o aço antes que ele decida quem você será amanhã. Há mais coragem no abraço do que na fúria.',
    observador: 'Um mercenário que queria me cobrar imposto largou o machado e começou a recitar poesia ruim. Fui embora antes que eu também começasse a cantar.',
    descricao: 'A presença do avatar de Marah é uma onda imediata de serenidade que desarma até as batalhas mais sangrentas. Feras ferozes recolhem as garras, soldados abaixam espadas e antigas rixas perdem sentido sob sua aura pacífica. A Deusa da Paz manifesta-se como uma figura radiante, leve e sorridente, que jamais desfere violência cruel, mas protege inocentes e desvia ataques com uma graça quase inatingível, lembrando aos mortais que a guerra é apenas a falha mais barulhenta do espírito.'
  },
  'Avatar de Megalokk': {
    citacao: 'Civilização é só uma casca macia esperando os dentes certos para se partir ao meio.',
    observador: 'Os dentes da criatura eram do tamanho da porta da taverna onde escrevo isto. Escrevi metade do relato em cima de uma árvore e a outra metade rezando.',
    descricao: 'Encarnação pura do instinto predatório, o avatar de Megalokk combina a fúria de todas as feras e kaiju de Arton em uma massa gigantesca de escamas, chifres, garras e mandíbulas incessantes. Quando desce ao plano material, não traz sermões nem enigmas: traz fome, destruição territorial e um rugido capaz de fazer cidades inteiras tremerem. Para os cultistas do Deus dos Monstros, presenciar o avatar é a prova máxima de que a lei da selva sobrevive sob qualquer império mortal.'
  },
  'Avatar de Nimb': {
    citacao: 'Hoje vou falar apenas verdades que acontecem às terças-feiras, exceto quando eu estiver mentindo sobre a quinta.',
    observador: 'Meu dado de seis lados rolou um sete enquanto eu anotava isto. Resolvi aceitar o resultado e mudar de assunto imediatamente.',
    descricao: 'Descrever o avatar de Nimb é tentar fotografar um raio que resolveu virar sopa. Ele pode parecer um velho demente em trajes de bobo da corte, um gato gigante com olhos de espiral ou algo que muda de forma a cada piscar de olhos, deslocando-se aos saltos impossíveis enquanto espalha sua aura de caos puro. Suas ações desafiam causa e efeito, confundindo até divindades ordeiras. Com o Deus da Sorte, a única certeza é que nenhuma regra dura mais que uma rodada.'
  },
  'Avatar do Oceano': {
    citacao: 'Todos os rios correm para mim, mas nenhum navio me atravessa sem pedir licença à maré.',
    observador: 'Encontrei uma concha úmida dentro da minha bota seca, a léguas da costa. Desde então, respeito muito qualquer poça d’água mais funda.',
    descricao: 'O Deus dos Mares já surgiu como um velho pirata de um único olho abissal, como um leão-marinho prateado de porte monumental e até como uma água-viva colosal cujos tentáculos poderiam envolver ilhas inteiras. Em todas as formas, carrega consigo a imensidão silenciosa e esmagadora das fossas marinhas, empunhando o temível Dente do Leviatã. Mesmo após seu dramático desaparecimento das águas conhecidas, marinheiros ainda sussurram que seu avatar espreita onde o céu e a espuma se misturam.'
  },
  'Avatar de Sszzaas': {
    citacao: 'A melhor lâmina nunca é a que você vê brilhar. É aquela que seu amigo mais leal já está limpando.',
    observador: 'Um escriba de manto verde me corrigiu duas vírgulas e sumiu no beco. Fiquei com medo até de conferir se o texto ainda diz o que eu escrevi.',
    descricao: 'Quando se revela em Arton, o avatar do Deus da Traição combina a elegância aristocrática de uma serpente humanoide com uma aura de veneno sutil e palavras impossíveis de refutar. Armado com a adaga Inoculadora, Sszzaas prefere corromper heróis, semear dúvidas entre aliados antigos e desmontar impérios por dentro antes de sujar as próprias mãos. Poucos sobrevivem para saber se de fato enfrentaram o avatar ou apenas o peão que o traidor escolheu sacrificar.'
  },
  'Avatar de Tanna-Toh': {
    citacao: 'O erro que você esconde por vergonha é a única página que realmente impedirá sua próxima vitória.',
    observador: 'Ela corrigiu três datas históricas minhas de cabeça e ainda recomendou bibliografia melhor. Fui embora envergonhado e inexplicavelmente mais culto.',
    descricao: 'A Deusa do Conhecimento manifesta-se com frequência como uma sábia de olhar penetrante e manto repleto de símbolos antigos, portando um Cajado do Poder e rodeada por pergaminhos que flutuam e se reescrevem sozinhos. Em sua presença, mentiras e omissões tornam-se fardos difíceis de sustentar. Embora prefira instruir mestres e preservar bibliotecas inteiras, o avatar de Tanna-Toh reage com firmeza implacável contra quem tenta destruir registros ou condenar povos à ignorância.'
  },
  'Avatar de Tenebra': {
    citacao: 'O sol exige aplausos por cada centímetro que ilumina. A noite simplesmente acolhe quem não quer ser achado.',
    observador: 'Escrevi este verbete à luz de uma vela comum, porque o candeeiro mágico recusou-se a acender perto das minhas anotações. Boa escolha da vela.',
    descricao: 'A Deusa da Noite caminha por Arton envolta em véus de penumbra que abafam sons, passos e medos, ora como uma belíssima mulher de pele de ébano e cabelos estrelados, ora como uma predadora noturna de garras afiadas e mordida letal. Tenebra ama todas as criaturas que florescem longe do sol, de mortos-vivos conscientes a anões de Doherimm e fadas sombrias. Enfrentar seu avatar sob o céu noturno é lutar contra a própria escuridão viva.'
  },
  'Avatar de Thwor': {
    citacao: 'O mundo inteiro aprendeu a nos chamar de monstros. Agora é nossa vez de ensinar o que o mundo chama de medo.',
    observador: 'Ele não ruge à toa, o que assusta o dobro. Quando apoiou o machado no chão, até as carroças da estrada pareceram ficar mais quietas.',
    descricao: 'O Deus dos Goblinoides surge em Arton com a estatura e o porte feroz que mantinha quando ainda era conhecido como o general Ayrrak: um bugbear monumental, astuto e imponente, trajando couro e aço de guerra e brandindo um machado gigantesco. Seu avatar não representa apenas brutalidade tribal, mas a vontade inflexível de um povo unido que derrubou fronteiras antigas e reivindicou seu lugar na história do continente, abençoando os fortes e punindo os covardes.'
  },
  'Avatar de Thyatis': {
    citacao: 'As cinzas não são o fim da jornada. São apenas o preço de aprender a voar mais alto na segunda chance.',
    observador: 'A pena da minha caneta começou a soltar fumaça só de eu repetir o nome dele. Deixei um balde de água do lado da escrivaninha por precaução.',
    descricao: 'Muitos supersticiosos afirmam que avistar o avatar de Thyatis é presságio certo de morte, seguida ou não de ressurreição. Quando decide visitar o plano material, o Deus da Ressurreição toma a forma arrebatadora de uma fênix gigantesca envolta em chamas douradas, capaz de reduzir vilões a brasas purificadoras e erguer aliados tombados novamente. Mesmo em suas manifestações mais ferozes, lembra ao mundo que o sacrifício nobre e a segunda chance sempre caminham juntos.'
  },
  'Avatar de Valkaria': {
    citacao: 'Quem fica na estrada segura nunca descobre se tinha mesmo estofo para mudar uma era.',
    observador: 'Passei meia hora escrevendo como ela é inspiradora e agora estou com vontade absurda de sair para explorar uma masmorra. Preciso de férias.',
    descricao: 'A líder do Panteão surge em armadura resplandecente, espada erguida e olhar repleto de ambição contagiante, lembrando sua célebre estátua na capital do Reinado. Valkaria quase nunca luta diretamente contra mortais como avatar, pois acredita que isso roubaria de seus amados heróis a glória da conquista. Ainda assim, quando os Libertadores desceram ao Labirinto de Valkaria, ela os desafiou com força total para provar que a humanidade merecia o próprio destino.'
  },
  'Avatar de Wynna': {
    citacao: 'Magia não é prêmio para sábios rabugentos. É uma canção linda demais para ficar trancada em um grimório.',
    observador: 'Ela transformou meu tinteiro em um passarinho azul por cinco minutos só para rir. Quando devolveu, a tinta escrevia melhor do que antes.',
    descricao: 'A Deusa da Magia adora passear por Arton sob disfarces variados e pitorescos: uma bruxa em sua vassoura, um ilusionista jovial, um jovem aprendiz de chapéu pontudo ou mesmo a lendária arquimaga élfica Nielendorane de Lenórienn. Quando revela sua presença verdadeira, o ar vibra com mana puro e cada feitiço simples transforma-se em espetáculo sobrenatural. Empunhando Belo Presente, Wynna abençoa quem usa a magia com generosidade e maravilha.'
  },

  // === ASPECTOS (6) ===
  'Aspecto de Allihanna': {
    citacao: 'Um osso bom ou um galho no caminho? Decida rápido, que o vento já está mudando de cheiro.',
    observador: 'Quase perdi o almoço quando ele virou um lobo para me olhar de perto. Dividi meu queijo duro e ganhei um excelente guia de trilha.',
    descricao: 'Manifestação menor da Deusa da Natureza, o aspecto de Allihanna surge quase sempre como uma fera vigorosa, um animal de carga confiável ou mesmo um moreau habilidoso nos ermos. Além de lutar ao lado de devotos, ele guia grupos por regiões selvagens, fareja rastros perdidos e garante sustento onde viajantes comuns morreriam de fome. Seu temperamento lembra um animal caprichoso e indócil, que responde muito melhor a gentileza, petiscos e paciência do que a ordens autoritárias.'
  },
  'Aspecto de Kallyadranoch': {
    citacao: 'Você me invocou para ajudá-lo, mortal? Que gentileza ofertar suas moedas junto com o pedido.',
    observador: 'Chamei o bicho de "lagartinho brilhante" por distração e quase virei carvão decorativo. Aprendi a sempre começar com "majestade".',
    descricao: 'Este aspecto surge como um dragão de porte modesto, mas dotado de toda a arrogância e brilho metálico que caracterizam os filhos de Kallyadranoch. Orgulhoso demais para aceitar ser montado sem suborno ou adulação constante, ele considera quem o conjurou uma espécie de servo útil e trata todos os inimigos como ladrões tentando tocar em "sua propriedade". Um punhado generoso de ouro ou uma joia vistosa costuma garantir sua boa vontade por algum tempo.'
  },
  'Aspecto de Khalmyr': {
    citacao: 'A regra está escrita em pedra. Se o guarda corrupto pedir moeda, prenda o guarda primeiro.',
    observador: 'Tentei contar uma mentirinha inocente para sair mais cedo e ele me deu uma palestra de quarenta minutos sobre dever cívico. Nunca mais.',
    descricao: 'O aspecto de Khalmyr lembra um paladino recém-sagrado: valente, disciplinado e inteiramente desprovido de malícia para contornar a letra fria da lei. Recusa-se a tolerar subornos, trapaças ou atalhos morais mesmo quando salvariam inocentes mais depressa, repreendendo aliados que violem qualquer estatuto. Ainda assim, sua coragem em combate é inquestionável, e ele jamais hesita em interpor o próprio corpo e espada para proteger companheiros dignos.'
  },
  'Aspecto de Lin-Wu': {
    citacao: 'Suas botas estão sujas, sua postura está torta e mesmo assim espera auxílio dos céus de Tamu-ra?',
    observador: 'Antes de eu perguntar sobre o sopro místico, ele mandou eu amarrar o colete direito. Pelo menos a caligrafia deste parágrafo ficou impecável.',
    descricao: 'Embora possa adotar a aparência de habitantes do Império de Jade, o aspecto de Lin-Wu quase sempre surge como um dragão celestial de corpo serpentino, escamas cintilantes, longas antenas e olhos que lembram pérolas antigas. Seu tamanho varia conforme a missão, desde pequeno como um gato conselheiro até grande como uma montaria. Ele exige conduta irrepreensível e etiqueta severa, preferindo proteger e fortificar aliados honrados em vez de buscar glória pessoal.'
  },
  'Aspecto de Marah': {
    citacao: 'Se um de nós precisar se ferir para que a sala silencie, que o primeiro golpe venha em mim.',
    observador: 'Nunca vi alguém transformar uma briga de taverna em soneca coletiva tão depressa. Até o anão ranzinza sorriu antes de cair no sono.',
    descricao: 'Manifestando-se com aparência serena e olhos acolhedores, o aspecto de Marah entra em batalha não para vencer inimigos, mas para interromper a violência de ambos os lados. Sua aura acalma os ânimos e reduz drasticamente a ferocidade de golpes ao redor, enquanto ele cura feridos, ergue ilusões para distrair atacantes e abre caminho para quem deseja fugir. Chega até a atrair golpes inimigos contra si para poupar mortais, o que torna sua passagem breve e comovente.'
  },
  'Aspecto de Valkaria': {
    citacao: 'Um plano silencioso? Que desperdício! Derrubamos a porta da frente e deixamos o bardo dar nome ao estrago.',
    observador: 'Conseguimos invadir o forte sem nenhum guarda notar, até o aspecto gritar o próprio nome de cima da muralha. O combate durou o dobro do previsto.',
    descricao: 'O aspecto de Valkaria possui habilidades comparáveis às de um aventureiro humano experiente, mas fala e age com a confiança absoluta de quem pretende abater o maior dos dragões no café da manhã. Criado para fomentar jornadas, empurra pessoas comuns rumo ao heroísmo e arrasta heróis até os desafios mais barulhentos possíveis. Em missões que exijam discrição, suas bravatas entusiastas costumam arruinar qualquer plano furtivo em questão de segundos.'
  },

  // === ABISSAIS (10) ===
  'Abahddon, Lorde das Profundezas': {
    citacao: 'Nunca obrigo um paladino a quebrar seu juramento. Apenas mostro a porta certa e seguro a lanterna.',
    observador: 'Um nobre muito educado elogiou minhas botas e perguntou o endereço do nosso quartel. Só percebi quem era quando vi a sombra sem cabeça no mármore.',
    descricao: 'Totalmente oposto à brutalidade direta de Lamashtu, Abahddon raramente recorre à força física em primeiro lugar. O Lorde das Profundezas prefere mentir, seduzir e manipular heróis bem-intencionados até que eles mesmos pratiquem o mal em nome de causas nobres. Quando age disfarçado, costuma assumir a figura cordial de um nobre idoso de voz rouca e sorriso atento. Se decide empunhar a temível montante Kazidhaan em combate aberto, pouquíssimos mortais em Arton sobrevivem.'
  },
  'Aucharai': {
    citacao: 'Se você ouviu minha respiração, o contrato já acabou faz três passos.',
    observador: 'Os cultistas dizem que são fáceis de invocar. Estranhamente, nenhum deles quis ficar na mesma sala para me provar isso.',
    descricao: 'Ágeis, esguios e silenciosos, os aucharai atuam como espiões e assassinos preferidos tanto de senhores abissais quanto de vilões mortais influentes. Quando um clérigo de Tenebra ou de Sszzaas implora por uma execução discreta nos reinos planos, muitas vezes é esta criatura que responde ao chamado. Eles evitam confrontos prolongados, preferindo surgir nas sombras com duas espadas curtas e desaparecer antes que o alvo tenha tempo de pedir socorro.'
  },
  'Diabrete': {
    citacao: 'Eu juro que não foi veneno, só um beliscãozinho na panturrilha para melhorar seu humor!',
    observador: 'Deixei um pote de mel destampado na escrivaninha e três desses pragas grudaram nele. A boa notícia é que pararam de cutucar meu tinteiro.',
    descricao: 'Diminutos humanoides carecas com asas de couro e cauda fina terminada em ferrão venenoso, diabretes parecem fracos demais para inspirar pavor à primeira vista. São os abissais menores mais comuns em Arton, muitas vezes mantidos como familiares ou espiões por arcanistas inescrupulosos. Covardes por natureza, preferem atacar de surpresa sob invisibilidade, fugir diante da primeira reação firme e provocar pequenos desastres sempre que acreditam estar seguros.'
  },
  'Diabrete Negociante': {
    citacao: 'Não quero o seu ouro, meu caro. Aceito só a lembrança do primeiro dia em que você se sentiu amado.',
    observador: 'Um mercador bem-falante me ofereceu uma pena que escrevia sozinha em troca de "um sorriso bobo". Fechei a porta e travei com duas cadeiras.',
    descricao: 'Muito mais perigosos do que seus primos comuns, diabretes negociantes não têm interesse em lucro material ou pilhas de tibares. Quando fecham um pacto, exigem algo imaterial e precioso da vítima, como força, juventude, memórias queridas ou fragmentos do próprio futuro, usando essa essência para forjar itens mágicos perversos. Sua maior satisfação não é acumular poder, mas contemplar a miséria e o vazio deixados em quem assinou o contrato.'
  },
  'Jhumariel': {
    citacao: 'A dor educa mais rápido do que qualquer padre. Vamos começar pela primeira lição da noite.',
    observador: 'O cheiro de enxofre ficou impregnado no meu capuz por uma semana só de ler o relato do sobrevivente. Não recomendo visitar o covil.',
    descricao: 'Guerreiros abissais implacáveis e comandantes intermediários das hostes infernais, os jhumariel combinam disciplina cruel com uma força física capaz de esmagar falanges inteiras de soldados mortais. Costumam liderar pelotões em incursões pelos planos ou servir como guardiões implacáveis de templos profanos e câmaras de sacrifício. Em batalha, avançam sem recuar e usam sua aura opressora para desestabilizar qualquer herói que ouse desafiar sua autoridade.'
  },
  'Lamashtu, Rainha dos Massacres': {
    citacao: 'Seis braços, seis lâminas e ainda falta espaço para tudo o que quero cortar nesta era.',
    observador: 'Os historiadores dizem que ela adora joias raras. Eu ofereceria o meu anel de latão e sairia correndo antes que ela notasse a ferrugem.',
    descricao: 'Lembrando uma nagah gigantesca de torso humanoide e seis braços musculosos, Lamashtu empunha uma arma mágica magnífica em cada mão e veste uma fortuna incalculável em joias encantadas em vez de armadura. Favorita de Keenn antes da ascensão de Arsenal, ela esculpiu sua lenda no caos e no derramamento de sangue puro, liderando exércitos demoníacos em batalhas intermináveis. Nos raros momentos fora do campo de guerra, repousa em seu covil contemplando os tesouros conquistados.'
  },
  'Margharon': {
    citacao: 'Sua armadura reluz bonito. Vai ficar uma decoração ótima derretida nos meus ombros.',
    observador: 'Um veterano de dez campanhas baixou o escudo só de lembrar o som dos passos dessa coisa. Escrevi tudo rapidinho e paguei a bebida dele.',
    descricao: 'Colossos infernais cobertos por couraças negras e cicatrizes de guerras planares, os margharon funcionam como aríetes vivos nos exércitos abissais. Reunindo resistência descomunal, magia destrutiva e uma ferocidade incansável, costumam ser enviados quando sutileza e manipulação já falharam. Onde um margharon pisa, fortificações cedem, linhas de defesa rompem e até guerreiros veteranos precisam reunir toda a coragem restante para não recuar.'
  },
  'Rhayrivel': {
    citacao: 'Gritar ajuda a soltar os pulmões, mas não vai adiantar nada até o ritual terminar.',
    observador: 'Os corvos do cemitério fugiram antes mesmo de o nome da criatura ser sussurrado no relatório. Deixei um giz de proteção em volta da cadeira.',
    descricao: 'Conhecidos como algozes e torturadores dos planos inferiores, os rhayrivel surgem sempre cercados por tormento e sofrimento intencional. Em rituais profanos de sacrifício, cultistas frequentemente os invocam para assegurar que a vítima suporte dores atrozes até o último suspiro. Aventureiros incumbidos de resgatar prisioneiros de seitas sombrias quase sempre precisam atravessar as lâminas e correntes destes assassinos metódicos.'
  },
  'Súcubo': {
    citacao: 'Que herói cansado você parece. Deite a espada aqui perto e deixe-me cuidar do resto.',
    observador: 'Um nobre de rosto abatido jura que só deu "um beijo de despedida" antes de acordar três dias depois sem forças para segurar uma colher.',
    descricao: 'Mestres da sedução e da infiltração social, súcubos assumem facilmente o papel de donzelas desprotegidas, cortesãos charmosos ou príncipes em apuros para se aproximar de heróis e governantes em qualquer palácio. Evitam combate aberto sempre que possível, preferindo enfeitiçar guardas e aliados para que lutem entre si. Após conquistar a confiança plena do alvo e render noites apaixonadas, aplicam o beijo mortal que drena silenciosamente sua energia vital.'
  },
  'Trio de Carvarel': {
    citacao: 'Um corta, o outro chifra e o terceiro pega o que sobrar da bota!',
    observador: 'Escrevi "trio" no título porque enfrentar um só já daria trabalho demais. Juntos eles derrubam porta de castelo como se fosse cortina.',
    descricao: 'Os carvarel são abissais brutamontes que atuam em bandos coordenados, combinando machados de guerra e investidas de chifres para atropelar formações inimigas. Em Arton, vagueiam por masmorras escuras em pequenos grupos errantes ou atuam como guardas e soldados de choque para conjuradores malignos. Apesar de difíceis de manter sob rédea curta, seu ritual de convocação é relativamente simples, o que os torna presença frequente em covis de vilões ambiciosos.'
  },

  // === CELESTIAIS (12) ===
  'Fado': {
    citacao: 'Fugiu por três reinos e trocou de nome duas vezes. Não importa, a estrada já me disse onde você dorme.',
    observador: 'Ele tem quatro cascos, corrente em chamas e zero senso de humor. Prometi nunca mais esquecer de devolver livro emprestado na biblioteca.',
    descricao: 'O fado é o tipo mais comum de inevitável celestial, assumindo a forma imponente de um centauro metálico encarregado de caçar criminosos fugitivos através de Arton. Assim como seus pares, ignora distrações e persegue seu alvo com paciência imortal, sabendo sempre sua localização exata. Empunhando uma corrente de espinhos sagrada, desarma e derruba o culpado sem jamais cair em armadilhas apressadas ou confrontos imprudentes.'
  },
  'Fúria Extrema': {
    citacao: 'O tempo de negociação acabou quando a primeira inocente caiu. Agora resta apenas o julgamento.',
    observador: 'As chamas das espadas dele não queimam papel comum, queimam má consciência. Descobri que eu devia uma moeda ao taverneiro e paguei correndo.',
    descricao: 'Manifestação implacável da ira divina justa, a fúria extrema só surge para cumprir decretos celestiais urgentes e decisivos. Sem discursos nem ofertas de rendição, ataca seu alvo com força total desde o primeiro instante, desestabilizando inimigos com seu olhar fumegante antes de avançar com duas lâminas flamejantes. Tão poderosas que dispensam companhia, estas entidades lutam sempre sozinhas contra os piores flagelos de Arton.'
  },
  'Luminar': {
    citacao: 'Não tenha medo da caverna, pequeno viajante. Enquanto houver uma esperança acesa, a noite recua.',
    observador: 'Uma bolinha de luz me seguiu até fora do pântano e ainda assobiou uma música bonita. Deixei um agradecimento em voz alta porque ela merece.',
    descricao: 'Manifestando-se como uma pequena esfera flutuante de luz branca mais intensa que uma tocha, o luminar fala com voz leve, musical e melodiosa, dominando todos os idiomas de Arton. Celestiais profundamente amistosos e esperançosos, quase nunca entram em combate direto: sua própria aura sagrada basta para espantar muitos malfeitores. Diante de perigos extremos, podem lançar raios luminosos ou sacrificar-se em uma detonação pura para salvar heróis valorosos.'
  },
  'Muhir': {
    citacao: 'Pode correr pelo telhado se quiser. A espada alcança a sua honra e as pistolas alcançam o seu passo.',
    observador: 'Pistolas celestiais fazem um barulho lindo e assustador ao mesmo tempo. Quase derrubei o tinteiro quando ele testou o gatilho no pátio.',
    descricao: 'Guerreiros celestiais versáteis e determinados, os muhir combinam o peso honroso de uma espada bastarda sagrada com a surpresa fulminante de um par de pistolas abençoadas. Quando adversários malignos tentam recuar ou escapar do alcance do aço, são rapidamente detidos pela saraivada luminosa das armas de fogo divinas. São enviados especialmente contra inimigos ardilosos que abusam de velocidade e distância para fugir da justiça.'
  },
  'Orel': {
    citacao: 'A ordem não é um privilégio de reis. É o chão firme que impede o abismo de engolir os pequenos.',
    observador: 'O brilho das asas dele deixou manchas azuis na minha vista por dez minutos. Escrevi metade desta entrada meio cego, mas ficou digno.',
    descricao: 'Sentinelas celestiais de grande poder e majestade, os orel são incumbidos de enfrentar hordas demoníacas e conter rupturas severas da ordem planar. Embora dirijam sua fúria radiante principalmente contra abissais, também existem relatos de orel confrontando aventureiros cujos atos imprudentes ameaçaram o equilíbrio cósmico. Seus feixes luminosos perfuram até as armaduras profanas mais resistentes enquanto sua aura inspira coragem inabalável.'
  },
  'Parcus': {
    citacao: 'Você tentou esconder a alma em uma caixa e enganar os anos. Eu vim cobrar a página que falta.',
    observador: 'Ele olhou para um anel mágico velho no meu dedo por cinco segundos inteiros. Respirei aliviado quando concluiu que não era filactério.',
    descricao: 'Entre os inevitáveis, os poderosos parcus cumprem uma das tarefas mais perigosas do cosmos: caçar quem tenta trapacear a morte, como necromantes, vampiros, liches e mortos-vivos excessivamente notórios. Armados com espada bastarda sagrada e protegidos por armadura pesada, jamais aceitam desistência ou suborno. Esperam o tempo que for preciso até que o alvo fique vulnerável, então aplicam a sentença inevitável de sua divindade criadora.'
  },
  'Pégaso': {
    citacao: 'Quem galopa apenas sobre a terra esquece que o horizonte foi feito para ser atravessado.',
    observador: 'Tentei medir a envergadura das asas com uma fita métrica e ganhei um sopro perfumado no chapéu. Criatura muito educada.',
    descricao: 'Magníficos cavalos alados de pelagem branca como a lua cheia, os pégasos são criaturas celestiais ligadas a deuses de bondade e justiça, especialmente Khalmyr. Lendas afirmam que outrora existia apenas um único pégaso primordial, montaria pessoal do Deus da Justiça, que se sacrificou para gerar todos os demais. Sua presença irradia nobreza e pureza, tornando-os parceiros lendários para paladinos e heróis em missões de grande honra.'
  },
  'Pégaso de Khalmyr': {
    citacao: 'Nenhuma nuvem carrega sombra suficiente para esconder quem foge do julgamento do céu.',
    observador: 'Um único bater de asas dele varreu três cadeiras da varanda e secou minha tinta na mesma hora. Respeito eterno ao cavalo.',
    descricao: 'Versão ancestral e muito mais poderosa dos cavalos alados comuns, o Pégaso de Khalmyr representa o espírito vivo da montaria sagrada do Deus da Justiça. Alguns sábios juram que o corcel primordial jamais pereceu, surgindo de repente entre nuvens douradas apenas em eras de crise extrema para conduzir campeões valorosos contra o mal. Suas asas guardiãs protegem o cavaleiro enquanto seus cascos ressoam como trovões.'
  },
  'Pilly': {
    citacao: 'Trouxe o recado urgentíssimo! Só espera um segundo que eu me lembre se era para virar à esquerda ou se eu vi uma borboleta!',
    observador: 'Ele esqueceu metade da carta no meio do caminho, mas me deu um abraço caloroso e um doce de mel. Perdoei imediatamente.',
    descricao: 'Pequenos, leves e transbordando alegria inocente, os pilly evitam qualquer confronto físico, fugindo em disparada para alertar celestiais mais fortes ao menor sinal de ameaça. Muitos clérigos e arcanistas divinos os empregam como mensageiros confiáveis de coração puro, embora precisem exercitar boa dose de paciência, pois os pilly distraem-se com facilidade diante de flores, músicas ou risadas curiosas.'
  },
  'Probo': {
    citacao: 'Sua palavra foi selada diante do céu e da testemunha. Eu sou o recibo que você esqueceu de pagar.',
    observador: 'Devolvi dois trocados que sobraram numa compra da semana passada assim que terminei de transcrever a ficha dele. Nunca se sabe.',
    descricao: 'Semelhante a um soldado humanoide forjado em metal dourado, o probo é o inevitável responsável por perseguir quem quebra grandes promessas, juramentos solenes e tratados entre nações. Assim como todo construto dessa linhagem, conhece sempre a localização exata da criatura jurada culpada e enxerga através de qualquer ilusão. Sua espada bastarda sagrada encerra disputas antigas com precisão fria e implacável.'
  },
  'Protetor': {
    citacao: 'Mantenham a linha atrás do meu escudo. Hoje nenhum inocente paga o preço pela cobardia dos outros.',
    observador: 'Vi um grupo deles fechar um corredor aéreo inteiro só com escudos brilhantes. Coisa mais bonita e intimidadora que já desenhei.',
    descricao: 'Combatentes inflamados e leais aos desígnios da luz, protetores descem a Arton sempre que vilões ameaçam inocentes indefesos. Não hesitam em recrutar aventureiros mortais quando precisam vencer obstáculos maiores que suas forças individuais. Em batalha, avançam com determinação feroz; quando lutam em bando, formam muralhas impenetráveis de escudos em pleno ar capazes de desanimar até os monstros mais temíveis.'
  },
  'Shiradi': {
    citacao: 'Já vai cair ou quer que eu vire de costas um instante para dar emoção ao duelo?',
    observador: 'Tem a graça de um gato de telhado e a língua afiada de um bardo bebendo de graça. Não recomendo subestimar as garras.',
    descricao: 'Ágeis e teatrais, os shiradi apreciam anunciar sua chegada do alto de telhados ou colunas, surpreendendo inimigos que julgavam enfrentar apenas um emissário solitário. Comportam-se de forma curiosamente felina, gostando de provocação e zombaria antes de abater vilões encurralados, muitas vezes oferecendo uma última chance de rendição. Quando a graça dá lugar ao combate real, suas garras rasgam aço com facilidade impressionante.'
  },

  // === FADAS (12) ===
  'Dragonete': {
    citacao: 'Se você não gritar nem balançar bastão perto das minhas escamas, talvez eu divida meu galho favorito.',
    observador: 'Deixei uma bolota açucarada perto da janela e ele não voou embora por dez minutos inteiros. Melhor progresso de campo do mês!',
    descricao: 'Pequenos e ariscos habitantes das florestas feéricas, dragonetes preferem fugir diante de qualquer ameaça a entrar em combate aberto. Ainda assim, são muito cobiçados por conjuradores devido à capacidade rara de potencializar determinadas magias quando criam laços de confiança. Conquistar a obediência dessa criatura travessa exige serenidade genuína: apenas almas calmas e gentis conseguem mantê-los por perto como familiares.'
  },
  'Dríade': {
    citacao: 'O bosque escolheu você para ficar. Não lute contra o que finalmente faz seu coração bater no ritmo certo.',
    observador: 'O sujeito que voltou da clareira parecia feliz demais para alguém que perdeu seis meses de vida. Mantive distância prudente das árvores floridas.',
    descricao: 'Alternando sua forma entre a delicadeza humana ou élfica e a beleza vegetal viva das árvores antigas, dríades encantam-se facilmente por pessoas de boa aparência, porte nobre ou espírito marcante. Quando apaixonada, uma dríade trata a conquista como uma caçada amorosa, usando ilusões e sedução para capturar o coração do escolhido. Muitos mortais aceitam o cativeiro de bom grado, perdendo-se na serenidade verde por anos a fio.'
  },
  'Duende Maior': {
    citacao: 'Claro que lhe digo o caminho da ponte! Basta que nunca conte em voz alta quantas botas eu tenho.',
    observador: 'Um mordomo azulado me serviu chá sem eu pedir nada. Tomei com muito respeito e me recusei a olhar para os pés dele o tempo todo.',
    descricao: 'Assim como outros duendes, os maiores exibem formas absurdas e pitorescas, lembrando personagens arrancados de fábulas infantis antigas. São mais versáteis na magia e muito mais ardilosos com suas regras secretas, conhecidas como tabus. Quem descobre o tabu de um duende pode obrigá-lo a cooperar, mas qualquer tentativa descuidada de ofendê-lo ou burlar o acordo costuma render maldições e partidas cruéis que duram estações inteiras.'
  },
  'Duende Menor': {
    citacao: 'Promete que não olha meu nariz enquanto eu contar até três, senão o leite da sua vaca vira espuma!',
    observador: 'Um homenzinho com cara de ovo mexeu nos meus alfinetes até formar uma carinha sorridente. Não toquei no desenho por medo de quebrar algum tabu.',
    descricao: 'Pequenos e excêntricos, duendes menores dificilmente ultrapassam a altura de um anão e raramente se parecem uns com os outros. Sua vida é governada por tabus complexos e arbitrários que jamais revelam de bom grado: deixar de olhar seu rosto no equinócio ou esquecer uma saudação específica pode transformar um amigo alegre em uma praga teimosa. Quando impedido de cumprir seu próprio tabu, um duende definha em poucos dias.'
  },
  'Eiradaan Guardião': {
    citacao: 'Dê meia-volta com a lâmina na bainha. Esta clareira não deve nada à pressa dos mortais.',
    observador: 'Os gamos celestiais que eles montam me fizeram sentir muito baixo e muito barulhento ao mesmo tempo. Saí devagarinho e sem pisar na grama.',
    descricao: 'Conhecidos como "elfos arcanos" e tidos por lendas como ancestrais distantes dos elfos atuais, os eiradaan guardiões formam a elite marcial da Rainha das Fadas. Imponentes, com pequenas galhadas na cabeça e olhos que guardam uma tristeza ancestral, seguem rígidos códigos de honra e protegem santuários feéricos sobre grandes gamos celestiais ofertados por Allihanna.'
  },
  'Eiradaan Nobre': {
    citacao: 'Lamento a necessidade deste duelo, viajante, mas a cortesia exige que minha espada esteja tão afiada quanto minha palavra.',
    observador: 'A espada de mitral dele cantou no ar antes mesmo de eu ver o movimento. Descrevi a elegância, mas nunca quero testar o corte.',
    descricao: 'Os nobres eiradaan governam cortes escondidas entre planos e florestas intocadas, unindo esgrima sobrenatural, magia refinada e um olhar carregado de melancolia secular. Embora tratem visitantes educados com cortesia aristocrática, jamais toleram insolência ou profanação de seus domínios. Em duelo singular, sua velocidade espantosa e domínio da espada de mitral transformam cada combate em uma dança letal.'
  },
  'Náiade': {
    citacao: 'A água limpa leva os segredos de todo mundo. Você tem certeza de que quer molhar os pés aqui?',
    observador: 'Os pescadores da vila me avisaram para jogar uma moeda no rio antes de anotar perto da margem. Joguei duas só por segurança.',
    descricao: 'Espíritos feéricos das águas doces, náiades guardam rios, lagos e cachoeiras cristalinas com dedicação ciumenta e imprevisível. Apesar do zelo protetor, não se prendem a um único córrego para sempre, mudando de morada conforme seus caprichos. Quando uma náiade escolhe viver em um pesqueiro muito frequentado, barcos tombam, redes arrebentam e pescadores incautos descobrem depressa quem manda na correnteza.'
  },
  'Ninfa': {
    citacao: 'Olhe mais uma vez para o espelho d’água e pergunte a si mesmo se alguma outra paisagem ainda vale o esforço.',
    observador: 'O relato dos três sobreviventes concordava apenas numa coisa: olhar de relance já doía no peito. Fiquei com os olhos firmes no meu caderno.',
    descricao: 'As ninfas encarnam a beleza feérica em sua forma mais extrema e perigosa. Atraentes além da medida mortal, são tão perfeitas que contemplá-las sem véus pode literalmente matar um observador desavisado, como se a vida comum perdesse todo o sentido diante do vislumbre do absoluto. Mesmo quando agem de forma gentil, sua presença exige respeito cuidadoso de qualquer viajante que cruze bosques encantados.'
  },
  'Sátiro Arqueiro': {
    citacao: 'Quer saber o caminho da colina? Acerte a maçã antes de mim ou pague uma caneca de vinho decente.',
    observador: 'Perdi a aposta de corrida, ganhei um conselho excelente e ainda fiquei devendo um queijo. Negociação típica com sátiro.',
    descricao: 'Bons conhecedores das matas e colinas onde habitam, sátiros conseguem indicar trilhas secretas para praticamente qualquer destino próximo. Contudo, nunca oferecem ajuda de graça: exigem ser vencidos em alguma disputa alegre ou subornados com boa música, vinho ou guloseimas. Se empurrados para a violência, atacam à distância com arco e flechas precisos, recorrendo à cabeçada poderosa quando alguém chega perto demais.'
  },
  'Sílfide Encantadora': {
    citacao: 'Escutem direitinho, pequeninas: primeiro a gente troca as botas dele, depois faz o chapéu cantar!',
    observador: 'Ela mandou uma dúzia de sílfides organizarem meus pergaminhos por cor. Perdi todas as páginas de ontem, mas ficou lindamente arco-íris.',
    descricao: 'Quando uma comunidade inteira de sílfides se reúne sob um mesmo bosque ou vale, frequentemente é uma encantadora que assume a liderança, até onde essas fadas caóticas aceitam ser lideradas. Dotadas de forte carisma feérico e magia ilusória refinada, coordenam grandes travessuras para expulsar intrusos rudes ou confundir exércitos inteiros sem derramar uma única gota de sangue desnecessário.'
  },
  'Sílfide Travessa': {
    citacao: 'Ei, orelhudo! Seu caderno está piscando ou foi só a poeirinha que eu joguei no seu nariz?',
    observador: 'Escrevi este verbete com três fitas coloridas presas na orelha esquerda. Não sei quando amarraram e tenho certeza de que estão rindo atrás da cortina.',
    descricao: 'Diminutas e nada tímidas, sílfides travessas acompanham os povos de Arton desde os primeiros dias da expansão humana a partir de Valkaria. Vivem zumbindo pelos bosques, jardins e cidades do Reinado, sobretudo onde existem comunidades hynne, como nas Repúblicas Livres de Sambúrdia. Apesar de frágeis em combate direto, transformam qualquer estrada tranquila em um festival de risadas, sumiços e luzes enganosas.'
  },
  'Velha Bruxa': {
    citacao: 'Entre logo antes que o caldo esfrie, querido. Meu telhado prometeu que não vai andar enquanto você come.',
    observador: 'A cabana tinha duas pernas de galinha maiores que a carroça da vila. Dei meia-volta com tanta educação que nem fiz barulho nas folhas.',
    descricao: 'Senhoras sombrias da tradição feérica, as velhas bruxas movem-se por motivos excêntricos e caprichosos que raramente têm outra finalidade além de espalhar desgraça. Todas dominam o voo montando instrumentos ordinários como vassouras, pilões ou caldeirões, e costumam habitar moradas encantadas como casas de doces ou cabanas apoiadas em imensas pernas de galinha capazes de caminhar sozinhas pelos ermos.'
  },

  // === GÊNIOS (6) ===
  'Allaraz (Gênio da Luz)': {
    citacao: 'A chama arcana nasceu para erguer e proteger, não para reduzir os templos à cinza fria.',
    observador: 'Quando ele pousou no pátio, até os espelhos pareciam mais limpos. Só tomei cuidado para não olhar direto na testa brilhante dele.',
    descricao: 'Os allaraz são gênios radiantes criados como versões arcanas das hostes celestiais, dedicados a proteger as obras dos deuses e enfrentar os destruidores dabbus. Não é incomum vê-los aliados a heróis e anjos em grandes batalhas contra trevas e demônios. Costumam escolher como amos devotos sinceros e conjuradores que usam a magia arcana para promover o bem e preservar o conhecimento.'
  },
  'Dabbus (Gênio das Trevas)': {
    citacao: 'Sirvo enquanto sua mão não tremer. No instante em que mostrar piedade, o acordo muda de dono.',
    observador: 'O ar em torno dele gelava a ponta do meu nariz mesmo à tarde. Se algum vilão tiver um desses como guarda-costas, eu mudo de taverna.',
    descricao: 'Ressentidos e cruéis, os dabbus servem apenas amos malignos ou devotos de deuses ligados à energia negativa, regozijando-se em espalhar destruição mesmo quando acorrentados por pactos antigos. Muitos grandes vilões os mantêm como armas arcanas devastadoras, mas o risco é imenso: no primeiro sinal de fraqueza ou clemência do mestre, um dabbus vira o jogo para cobrar sua vingança.'
  },
  'Gizzehi (Gênio do Fogo)': {
    citacao: 'Você pediu uma espada famosa? Excelente! Ela está logo ali embaixo, debaixo da pata direita daquele dragão.',
    observador: 'Li duas lendas sobre desejos concedidos por gênios do fogo e decidi que estou muito feliz com a minha caneta velha e lascada.',
    descricao: 'Arrogantes e tomados por ressentimento, os gizzehi cumprem ordens sempre entre rosnados de raiva e ameaças veladas. São famosos por deturpar desejos com malícia literal: o guerreiro que pediu uma espada mágica surgiu enterrado no tesouro de um dragão furioso, e o bardo que quis o amor de uma elfa virou um pássaro de estimação. Lidar com um gênio do fogo exige precisão jurídica e nervos de aço.'
  },
  'Jairuan (Gênio do Ar)': {
    citacao: 'Correntes pesam demais para quem tem o céu inteiro por telhado. Faça o pedido antes que o vento mude.',
    observador: 'Todas as minhas folhas saíram girando pela janela antes mesmo de eu assinar o rodapé. Tive de correr dois quarteirões atrás da letra J.',
    descricao: 'Velozes, inquietos e livres como tempestades de verão, os jairuan dominam os ventos e cruzam os céus com facilidade desconcertante. Quando em combate, erguem vendavais repentinos que arremessam inimigos longe antes de avançar com golpes velozes de cimitarra. Embora mais orgulhosos do que traiçoeiros, toleram mal ordens lentas ou amos incapazes de acompanhar seu ritmo impetuoso.'
  },
  'Kemooz (Gênio da Terra)': {
    citacao: 'A montanha não se apressa por causa do seu grito. Fique quieto e aprenda o peso da pedra.',
    observador: 'Ele saiu do chão bem onde eu estava apoiando o banco. Pedi desculpas à rocha e continuei escrevendo de pé mesmo.',
    descricao: 'Monstruosos e reclusos, os kemooz preferem o silêncio profundo de cavernas e montanhas à agitação das cidades mortais. Quando entram em contato com o solo firme, canalizam o poder da terra com eficiência devastadora, moldando abismos e muralhas de pedra à vontade. Raramente aceitam aventureiros comuns como mestres, embora alguns desenvolvam rara simpatia por anões e medusas.'
  },
  'Yazzu (Gênio da Água)': {
    citacao: 'A correnteza parece mansa até o momento em que fecha sobre o pescoço de quem esqueceu a maré.',
    observador: 'Desapareceu numa poça e reapareceu atrás do barril do capitão com o tridente em punho. Nunca mais me encosto em tina d’água.',
    descricao: 'Ágeis tanto sob as ondas quanto no ar, os yazzu são gênios criteriosos que aceitam apenas devotos de sua divindade criadora ou indivíduos que provaram grande valor. Em combate, combinam ataques de tridente à distância com teleportes instantâneos através da água, surgindo ao lado do alvo quando ele menos espera. Como todos os gênios, aguardam em forma dormente até encontrar um amo digno.'
  },

  // === GIGANTES (10) ===
  'Galokk Capanga': {
    citacao: 'Chama de pequeno mais uma vez para ver se eu consigo enfiar você inteiro dentro do barril.',
    observador: 'Dei o maior elogio de altura que meu vocabulário permite e paguei uma porção extra de carne assada. Saí com todos os ossos intactos.',
    descricao: 'Filhos dos antigos mitos gigantes de Arton e herdeiros da força primal de Megalokk, os galokk capangas atuam como brutamontes de rua, cobradores e guardas de tavernas perigosas. Sua força descomunal multiplica o estrago de cada machadada e permite resistir a ferimentos que derrubariam soldados treinados. Como qualquer gigante, consideram "pequeno" o pior insulto que um mortal pode pronunciar.'
  },
  'Galokk Guarda-Costas': {
    citacao: 'O chefe está ocupado. Ou você vira as costas agora, ou eu dobro a porta junto com você.',
    observador: 'Armadura completa, escudo do tamanho da minha mesa e um olhar de quem dorme mal. Deixei meu recado na soleira e acenei de longe.',
    descricao: 'Mais experientes, disciplinados e bem equipados do que simples capangas, os galokk guarda-costas protegem líderes de guildas, chefes mercenários e nobres excêntricos que valorizam intimidação acima de etiqueta. Combinando golpes pesados de machado de batalha com pancadas de escudo, seguram corredores inteiros sozinhos e punem severamente qualquer intruso que subestime sua resistência física.'
  },
  'Gigante Bicéfalo': {
    citacao: 'Cala a boca, ele é meu primeiro! Não, eu vi primeiro e vou esmagar você se tocar na minha clava!',
    observador: 'Conseguimos escapar só discutindo se o caminho da esquerda tinha mais comida do que o da direita. Melhor estratégia diplomática do ano.',
    descricao: 'Ninguém sabe ao certo se o gigante bicéfalo nasceu de uma mutação rara do gigante das rochas ou de um experimento insano de arcanistas antigos. Considerado bizarro até entre seus próprios primos, possui duas cabeças com mentes e vontades distintas disputando o controle do mesmo corpo. Quando concordam em um objetivo, seus golpes de clava dupla são devastadores; quando brigam entre si, abrem brechas valiosas para heróis astutos.'
  },
  'Gigante das Colinas': {
    citacao: 'Comida anda sozinha e barulhenta até a caverna. Isso é um bom dia na colina.',
    observador: 'Uma pedra arremessada por ele tirou a copa de um carvalho inteiro. Mantive a luneta apontada bem de longe e anotei o tamanho do buraco.',
    descricao: 'Tidos como a casta mais simples e menos astuta entre os gigantes, os gigantes das colinas vivem de caça, pilhagem e violência direta nas encostas distantes do Reinado. Lendas sobre a antiga nação de Ked’Rach sugerem que teriam servido como peões e soldados obedientes no passado. Apesar da inteligência limitada, compensam qualquer falta de sutileza com força bruta impressionante e pedras arremessadas com pontaria cruel.'
  },
  'Gigante das Rochas': {
    citacao: 'Sua cidade de tijolo parece fraca. Derruba fácil quando a montanha decide rolar.',
    observador: 'Eles se camuflam tão bem no paredão que só percebi quando uma rocha espirrou. Corri tanto que perdi uma sola de bota.',
    descricao: 'Imensos, silenciosos e moldados como se fossem pedaços arrancados de encostas cinzentas, gigantes das rochas habitam cadeias montanhosas isoladas e raramente toleram invasores. Em eras passadas, alguns teriam até combatido ao lado do Reinado contra ameaças piores, mas hoje costumam reagir a intrusos arremessando pedregulhos maciços e esmagando linhas inteiras com armas de pedra e ferro bruto.'
  },
  'Gigante do Fogo': {
    citacao: 'Seu ferro é mole como manteiga perto da bigorna de uma montanha viva.',
    observador: 'A barba dele parecia uma fornalha de ferreiro andando sobre botas de bronze. Fiquei com medo até de a página amarelar com o calor.',
    descricao: 'Lembrando anões de Doherimm multiplicados muitas vezes em estatura, os gigantes do fogo exibem pele cor de carvão atravessada por veias incandescentes, barba e cabelos em chamas e olhos ardendo em fúria contida. Vestindo armaduras douradas e brandindo machados flamejantes, queimam com energia elemental interna semelhante à dos dragões, tornando-se ferreiros temíveis e guerreiros implacáveis.'
  },
  'Gigante do Gelo': {
    citacao: 'O frio das Uivantes não mata quem bebe o barril inteiro antes do combate!',
    observador: 'O cheiro da bebida do barril gigante dele derreteu a geada no meu chapéu. Confesso que fiquei curioso pela receita, mas não pedi amostra.',
    descricao: 'Variante regional dos gigantes das rochas adaptada ao inverno eterno das Montanhas Uivantes, o gigante do gelo combina pele azulada e força brutal com resistência extrema ao frio. Sempre carregando um barril descomunal de bebida forte e um machado de batalha aumentado, arremessa blocos de geleira capazes de soterrar e congelar expedições inteiras que ousam cruzar seu território.'
  },
  'Gigante dos Mares': {
    citacao: 'Traz o barril para a praia que a maré trouxe janta fresca hoje!',
    observador: 'O machado de gelo eterno dele brilhava bonito sob o sol da ilha. Pena que ele também queria testar o corte em um barco de pesca.',
    descricao: 'Parentes costeiros e insulares dos gigantes das rochas, os gigantes dos mares dominam praias remotas, recifes e arquipélagos esquecidos. Excelentes nadadores e fãs declarados de banquetes ruidosos e bebidas exóticas, lutam com machados enormes forjados em gelo eterno e usam misturas inesperadas de seus barris gigantes para surpreender navegadores e aventureiros.'
  },
  'Gigante Máximo': {
    citacao: 'Formigas não fazem barulho suficiente para atrapalhar o sono de uma montanha.',
    observador: 'Meus dedos não conseguem desenhar o tamanho disso em papel nenhum. Se um dia esta coisa acordar de verdade, eu vou morar num barco bem longe.',
    descricao: 'Visão absurda que desafia a própria sanidade, o gigante máximo é tão vasto que sua cabeça desaparece entre as nuvens, abrigando florestas e até construções antigas sobre o próprio corpo. Muitíssimo maior que a estátua de Valkaria ou os kaiju das Sanguinárias, existe apenas em lendas nos últimos séculos. Caso um dia desperte de seu sono milenar, será necessário atingir seus pontos vitais para evitar a ruína de reinos inteiros.'
  },
  'Gigante Real': {
    citacao: 'Ergam seus castelos para alcançar meus joelhos, pequeninos. Ainda assim vou ver vocês tremerem.',
    observador: 'Os passos dele fizeram minha caneca pular da mesa a uma légua de distância. Dizem que em Tamu-ra eles chamam de kiojin; eu chamo de motivo para ir embora.',
    descricao: 'Também chamados de kiojin em Tamu-ra, os gigantes reais superam até os maiores castelos do continente, erguendo-se acima das copas das árvores com armaduras rústicas e tacapes esculpidos em troncos ancestrais. Lendas antigas contam que na sociedade perdida de Ked’Rach permaneciam dormentes como deuses protetores, despertados apenas por sacerdotes contra inimigos mortais do povo gigante.'
  }
};

const CORE_SKILLS = ['inic', 'perc', 'fort', 'refl', 'vont', 'luta', 'pont'];

function parseNdNumeric(nd) {
  const s = String(nd ?? '').trim().toUpperCase();
  if (/^S\+?$/.test(s)) return 20;
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = Number(s);
  return Number.isFinite(num) && num > 0 ? num : 1;
}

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

function makeRichBio(name, page) {
  const bio = CURATED_BIOS[name];
  if (!bio) {
    throw new Error(`Biografia curada ausente em CURATED_BIOS para ator: "${name}"`);
  }
  return buildCanonicalBiography({
    nome: name,
    citacao: bio.citacao,
    citacaoAutor: name,
    observador: bio.observador,
    observadorAutor: OBSERVADOR_AUTOR,
    observadorCargo: OBSERVADOR_CARGO,
    descricao: bio.descricao,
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
  const vs = VERIFIED_STATS[name];
  if (!vs) {
    throw new Error(`VERIFIED_STATS ausente para ator: "${name}"`);
  }
  const tokenPath = T(tokenRel);
  const meta = GROUP_META[name] || {};
  const page = vs.p || pageOverride || meta.page || 252;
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

  const sys = actorDoc.system || {};
  sys.attributes = sys.attributes || {};
  sys.atributos = sys.atributos || {};

  // 1. Sincroniza TODOS os atributos (`base === value`) — corrige os 8 NPCs com value === 0!
  for (const atrKey of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    if (!sys.atributos[atrKey]) {
      sys.atributos[atrKey] = { base: 0, value: 0, bonus: 0 };
      continue;
    }
    const baseVal = Number(sys.atributos[atrKey].base ?? 0);
    const curVal = Number(sys.atributos[atrKey].value ?? 0);
    if (curVal === 0 && baseVal !== 0) {
      sys.atributos[atrKey].value = baseVal;
    } else if (baseVal === 0 && curVal !== 0) {
      sys.atributos[atrKey].base = curVal;
    } else if (baseVal !== curVal) {
      sys.atributos[atrKey].value = baseVal;
    }
  }

  // 2. ND, nível, meio-nível, treino e CD verificados diretamente no PDF
  const ndStr = String(vs.nd ?? sys.attributes.nd ?? '?');
  const ndNum = parseNdNumeric(ndStr);
  const meionivel = Math.floor(ndNum / 2);
  const treino = ndNum >= 15 ? 6 : (ndNum >= 7 ? 4 : 2);
  sys.attributes.nd = ndStr === '-' ? '?' : ndStr;
  sys.attributes.nivel = { ...(sys.attributes.nivel || { xp: { value: 0, pct: 0, proximo: 0 } }), value: ndNum };
  sys.attributes.meionivel = meionivel;
  sys.attributes.treino = treino;

  // CD: nunca 0 em NPCs com magias/habilidades (apenas Luminar ND ? mantém 0)
  const maxAtr = Math.max(
    Number(sys.atributos.for?.value ?? 0),
    Number(sys.atributos.des?.value ?? 0),
    Number(sys.atributos.con?.value ?? 0),
    Number(sys.atributos.int?.value ?? 0),
    Number(sys.atributos.sab?.value ?? 0),
    Number(sys.atributos.car?.value ?? 0)
  );
  sys.attributes.cd = name === 'Luminar'
    ? 0
    : (Number(vs.cd) > 0 ? Number(vs.cd) : (10 + meionivel + maxAtr));

  // PV / PM sincronizados com o PDF (quando especificado)
  if (vs.pv > 0) {
    sys.attributes.pv = { ...(sys.attributes.pv || {}), value: vs.pv, max: vs.pv };
  }
  if (vs.pm > 0) {
    sys.attributes.pm = { ...(sys.attributes.pm || {}), value: vs.pm, max: vs.pm };
  }

  // Garante objeto movement completo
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

  // 3. Biografia canônica dupla voz (citação única + reporte único de Grunk sem travessão + lore real >= 180 chars)
  sys.detalhes = sys.detalhes || {};
  sys.detalhes.source = `${FONTE_LABEL}, p. ${page}`;
  sys.detalhes.biography = {
    value: makeRichBio(name, page)
  };

  // 4. Constrói subdocumentos embutidos canônicos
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
      const atkRolls = it.system.rolls.filter((r) => r && r.type === 'ataque');
      if (atkRolls.length > 0) {
        for (const rAtk of atkRolls) {
          if (!Array.isArray(rAtk.parts)) rAtk.parts = [['1d20', ''], ['luta', ''], ['0', '']];
          if (!rAtk.parts[1]) rAtk.parts[1] = ['luta', ''];
          const currentSkill = String(rAtk.parts[1][0] || '').trim();
          if (!['luta', 'pont'].includes(currentSkill)) {
            const p2Raw = String(rAtk.parts[2]?.[0] || '').trim();
            const p2Num = Number(p2Raw);
            if (/manobra|agarrar|derrubar|desarmar|empurrar|quebrar/i.test(rAtk.name || '') && p2Raw !== '' && Number.isFinite(p2Num) && p2Num !== 0) {
              rAtk.type = 'formula';
              rAtk.parts = [[`1d20${p2Num >= 0 ? '+' : ''}${p2Num}`, '', '']];
              continue;
            }
            const guessed = /arco|besta|raio|zarab|arrem|pedra|javel|funda|pist|mosq|jato|sopro/i.test(it.name) ? 'pont' : 'luta';
            rAtk.parts[1][0] = guessed;
            if (rAtk.parts[2] && Number(rAtk.parts[2][0]) > 20) {
              rAtk.parts[2][0] = '0';
            }
          }
          trainedNeeded.add(rAtk.parts[1][0]);
        }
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

    if (it.type === 'poder' && Array.isArray(it.system.rolls)) {
      for (const r of it.system.rolls) {
        if (!r || !Array.isArray(r.parts)) continue;
        const p1 = String(r.parts[1]?.[0] || '').trim();
        const p2Raw = String(r.parts[2]?.[0] || '').trim();
        const p2Num = Number(p2Raw);
        if (r.type === 'ataque' && !['luta', 'pont'].includes(p1) && p2Raw !== '' && Number.isFinite(p2Num) && p2Num !== 0) {
          // Evita soma dupla com @luta no tormenta20 1.5.015 (ex.: Gigante Máximo Agarrar 65+75=140!)
          r.type = 'formula';
          r.parts = [[`1d20${p2Num >= 0 ? '+' : ''}${p2Num}`, '', '']];
        } else if (r.type === 'formula' && r.parts.length >= 3 && !p1 && p2Raw !== '' && Number.isFinite(p2Num) && p2Num !== 0) {
          r.parts = [[`${String(r.parts[0]?.[0] || '1d20').trim()}${p2Num >= 0 ? '+' : ''}${p2Num}`, '', '']];
        } else if (r.type === 'ataque' && ['luta', 'pont'].includes(p1)) {
          trainedNeeded.add(p1);
        }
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

  // 5. Recalcula TODAS as perícias segundo fórmula exata do tormenta20 1.5.015:
  //    outros = targetValue - meionivel - atr - (treinado ? treino : 0)
  //    Remove flags `treinado: true` indevidas e corrige perícias secundárias corrompidas do legado
  //    usando `verified-extra-skills.json` extraído diretamente do PDF oficial.
  sys.pericias = sys.pericias || {};
  const extraPdf = VERIFIED_EXTRA_SKILLS[name] || {};
  const INTRINSIC_SKILLS = new Set(['inic', 'perc', 'fort', 'refl', 'vont']);
  for (const sk of trainedNeeded) {
    if (sys.pericias[sk]) sys.pericias[sk].treinado = true;
  }
  for (const [sk, skObj] of Object.entries(sys.pericias)) {
    if (!skObj || typeof skObj !== 'object') continue;
    const atrKey = skObj.atributo || 'des';
    const atrVal = Number(sys.atributos?.[atrKey]?.value ?? 0);
    if (INTRINSIC_SKILLS.has(sk)) {
      const targetVal = vs[sk] !== undefined && vs[sk] !== null ? Number(vs[sk]) : Number(skObj.value ?? 0);
      skObj.treinado = true;
      skObj.value = targetVal;
      skObj.outros = targetVal - meionivel - atrVal - treino;
    } else if (sk === 'luta' || sk === 'pont') {
      const isUsed = trainedNeeded.has(sk);
      const pdfHas = Object.prototype.hasOwnProperty.call(extraPdf, sk);
      if (isUsed || pdfHas) {
        const targetVal = pdfHas ? Number(extraPdf[sk]) : (vs[sk] !== undefined && vs[sk] !== null ? Number(vs[sk]) : Number(skObj.value ?? 0));
        skObj.treinado = true;
        skObj.value = targetVal;
        skObj.outros = targetVal - meionivel - atrVal - treino;
      } else {
        skObj.treinado = false;
        skObj.outros = 0;
        skObj.value = meionivel + atrVal;
      }
    } else if (Object.prototype.hasOwnProperty.call(extraPdf, sk)) {
      const targetVal = Number(extraPdf[sk]);
      skObj.treinado = true;
      skObj.value = targetVal;
      skObj.outros = targetVal - meionivel - atrVal - treino;
    } else if (/^of[ií]cio/i.test(sk) && Number(skObj.value ?? 0) > 0 && Number(skObj.outros ?? 0) >= -4) {
      const targetVal = Number(skObj.value);
      skObj.outros = targetVal - meionivel - atrVal - (skObj.treinado ? treino : 0);
    } else {
      skObj.treinado = false;
      skObj.outros = 0;
      skObj.value = meionivel + atrVal;
    }
  }

  // 6. Defesa coerente `base + des === value === PDF_DEFESA`
  const des = Number(sys.atributos?.des?.value ?? 0);
  const targetDef = Number(vs.def ?? sys.attributes.defesa?.value ?? (10 + des));
  sys.attributes.defesa = {
    ...(sys.attributes.defesa || {}),
    value: targetDef,
    base: targetDef - des,
    outros: 0
  };

  actorDoc.items = itemIds;
  actorDoc.system = sys;

  const ndFolder = (!sys.attributes.nd || sys.attributes.nd === '?' || sys.attributes.nd === '-')
    ? 'Sem ND'
    : (/^ND\s+/i.test(sys.attributes.nd) ? sys.attributes.nd : `ND ${sys.attributes.nd}`);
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
  VERIFIED_STATS,
  CURATED_BIOS,
  T,
  loadLegacyActors,
  buildCanonicalActorEntry,
  buildCanonicalHazards
};
