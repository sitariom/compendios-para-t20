#!/usr/bin/env node
/**
 * Seletor determinístico de tokens PNG quadrados 2-Minute Tabletop (assets/tokens/2mtt/)
 * para PUB-GUIA-DE-NPCS (Gate D24 estrito).
 */

const fs = require('fs');
const path = require('path');
const { D24_BAD_ASPECT_TOKENS } = require('../lib/d24-token-rules');

const TOK_DIR = path.resolve(__dirname, '..', '..', 'assets', 'tokens', '2mtt');
const AVAILABLE = new Set(
  fs.readdirSync(TOK_DIR).filter((f) => f.endsWith('.png') && !D24_BAD_ASPECT_TOKENS.has(f))
);

const NAME_MATCHERS = [
  [/beluhga|benthos|drag[ãa]o|dragoa|tekametsu/i, ['bluedragon.png', 'whitedragon.png', 'blackdragonwyrmling1.png', 'teendragon1.png']],
  [/fiz-?grin/i, ['teendragon1.png', 'pseudodragon.png', 'fairy1.png']],
  [/hippion/i, ['pegasus.png', 'horse1.png', 'warhorse.png', 'unicorn.png']],
  [/falc[ãa]o/i, ['eagle1.png', 'hawk.png', 'raven1.png', 'giantowl.png']],
  [/molosso|gorlogg/i, ['direwolf.png', 'wolf1.png', 'worg.png', 'hound.png']],
  [/goblin|go blinn/i, ['goblin1.png', 'goblinfighter1.png', 'goblinrogue1.png', 'goblinarcher1.png']],
  [/golem/i, ['clockworkgolem3.png', 'bouldergolem.png', 'brickgolem1.png']],
  [/cr[âa]nio negro|ichabod|vladislav|espinhos|sislach|carcereiro|urazyel/i, ['lich.png', 'deathknight.png', 'armoredskeleton1.png', 'cultist.png']],
  [/inghlblhpholtsgt|sapo/i, ['bullywug.png', 'giantfrog.png', 'grung.png']],
  [/klunc|barba branca|b[áa]rbaro|porrada|brucutu|nargom|khorr/i, ['orcbarbarian.png', 'barbarian.png', 'humanbarbarian1.png', 'fighter1.png']],
  [/rainha|shivara|euphana|ayleth|lady|cortes[ãa]o|bar[ãa]o|castel[ãa]o/i, ['noblewoman.png', 'queen.png', 'nobleman.png', 'king.png']],
  [/gwen|paladina|alenn|cavaleiro|guarda|capit[ãa]o|alcaide|patrulheiro|sargento|tenente|condotiero|soldado|besteiro|mil[íi]cia/i, ['paladin.png', 'humanfighter1.png', 'knight.png', 'guard.png', 'dwarfbanditcaptain1.png']],
  [/vectorius|niebling|luriel|mago|arquivista|vidente|s[áa]bio|haggenfar|tannara|thantalla|nialandarena|kasumi|danna|stridnix|lisandra/i, ['wizard.png', 'elfwizard.png', 'sorcerer.png', 'druid.png', 'brassdragonbornsorcerer2.png']],
  [/assassino|punguista|charlat[ãa]o|espi[ãa]o|paollus|maryx|desonesto/i, ['rogue.png', 'elfbandit.png', 'assassin.png', 'thief.png']],
  [/ac[óo]lito|sacerdote|alto sacerdote/i, ['cleric.png', 'priest.png', 'monk.png']],
  [/campon[êe]s|matuto|menestrel|mercador|ferreiro|taverneiro|mercante|val\b/i, ['commoner.png', 'bard.png', 'merchant.png', 'blacksmith.png', 'peasant.png']]
];

const FALLBACK_BY_TYPE = {
  'Animal': ['direwolf.png', 'bear3.png', 'boar.png'],
  'Construto': ['clockworkgolem3.png', 'bouldergolem.png'],
  'Espírito': ['angel1.png', 'airelemental.png'],
  'Humanoide': ['cultist.png', 'elfbandit.png', 'dwarfbanditcaptain1.png'],
  'Monstro': ['chimera.png', 'manticore.png', 'hydra.png'],
  'Morto-vivo': ['armoredskeleton1.png', 'lich.png', 'huskzombie.png']
};

function resolveGuiaToken(name, typeLabel = 'Humanoide') {
  const s = String(name || '');
  for (const [rx, cands] of NAME_MATCHERS) {
    if (rx.test(s)) {
      for (const c of cands) {
        if (AVAILABLE.has(c)) return `2mtt/${c}`;
      }
    }
  }
  const byType = FALLBACK_BY_TYPE[typeLabel] || FALLBACK_BY_TYPE.Humanoide;
  for (const c of byType) {
    if (AVAILABLE.has(c)) return `2mtt/${c}`;
  }
  return `2mtt/${[...AVAILABLE][0]}`;
}

module.exports = { resolveGuiaToken, AVAILABLE };
