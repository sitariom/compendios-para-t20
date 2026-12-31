#!/usr/bin/env node
/**
 * Seletor semântico de tokens PNG quadrados em `assets/tokens/2mtt/` para PUB-BESTIARIO-DE-ARTON.
 * Todos os nomes foram verificados diretamente contra os 911 PNGs quadrados no disco
 * (zero `D24_BAD_ASPECT_TOKENS`, zero `D24_MISMATCH_RULES`, zero fallback aleatório).
 */

const fs = require('fs');
const path = require('path');
const { D24_BAD_ASPECT_TOKENS } = require('../lib/d24-token-rules');

const TOK_DIR = path.resolve(__dirname, '..', '..', 'assets', 'tokens', '2mtt');
const AVAILABLE = new Set(
  fs.readdirSync(TOK_DIR).filter((f) => f.endsWith('.png') && !D24_BAD_ASPECT_TOKENS.has(f))
);

const NAME_MATCHERS = [
  [/drag[ãa]o|drachnir|dragotauro/i, ['blackdragonwyrmling1.png', 'blackdragonbornfighter1.png', 'brassdragonbornsorcerer2.png', 'teendragon1.png']],
  [/vampiro/i, ['lordofvampires.png', 'gentlemanvampire.png', 'vampirate1.png', 'vampiratecaptain2.png']],
  [/lobisomem/i, ['werewolf3.png', 'wereworg.png', 'direwolf.png']],
  [/elfo-do-gelo/i, ['glacialghost.png', 'elfbandit.png', 'elfbanditmage1.png', 'elfrogue.png']],
  [/\belfo\b/i, ['elfbandit.png', 'elfbanditcaptain1.png', 'elfbanditmage1.png', 'elfrogue.png']],
  [/troll/i, ['icetroll.png', 'fightertroll1.png', 'fightertroll2.png', 'capturedtroll1.png']],
  [/ogro/i, ['ogre.png', 'ogre3.png', 'ogre5.png', 'halfogreluchador.png']],
  [/bugbear/i, ['bugbearfighter1.png', 'bugbearwizard1.png', 'bugbearwizard2.png']],
  [/gnoll|chacal|rafeiro|mastim|canifado/i, ['hyena.png', 'hyena1.png', 'gnoll.png', 'gnollmelee1.png', 'direwolf.png']],
  [/javali|su[íi]no/i, ['giantboar.png', 'boar.png']],
  [/crocodilo/i, ['lizardfolkbarbarian.png', 'lizardfolkcleric3.png', 'swampbehir.png']],
  [/hipop[óo]tamo/i, ['hippopotamus.png']],
  [/elefante/i, ['elephant.png', 'elephant2.png', 'mammoth.png']],
  [/texugo/i, ['badger.png', 'tinybadger.png']],
  [/aranha/i, ['giantspider3.png', 'spiderdemon.png', 'spiderslime.png']],
  [/escorpi[ãa]o|khelk/i, ['giantscorpion.png', 'scorpionwildshape1.png']],
  [/hidra/i, ['hydra.png', 'hydraxin1.png']],
  [/quimera/i, ['chimera.png', 'chimera5.png']],
  [/mant[íi]cora/i, ['manticore.png', 'manticore3.png']],
  [/grifo|grifilho|hipogrifo|abelha-grifo/i, ['griffon.png', 'owlbearwyvern.png']],
  [/centauro|rodrocentar|alce|corcel|bovino|caprino|alghari/i, ['centaurranger2.png', 'centaurcleric1.png', 'warhorse.png', 'snowhorse1.png', 'unicorn4.png']],
  [/coruja/i, ['owlfolkwizard2.png', 'owlfolkwizard1.png', 'owlfolkfighter1.png']],
  [/f[êe]nix|roca/i, ['arclightphoenix.png', 'griffon.png']],
  [/lula|golfinho|pirata|veleiro|barca[çc]a|profano/i, ['krakenjuvenile.png', 'giantoctopus.png', 'piratecaptainmale.png', 'femalepiratecaptain.png', 'corruptedgiantshark1.png']],
  [/tigre/i, ['sabertoothtiger1.png', 'tigersoldier.png', 'weretiger1.png']],
  [/le[ãa]o|leoa/i, ['largelion.png', 'sealion.png']],
  [/urso|giralon/i, ['bear3.png', 'brownbearwildshape1.png']],
  [/engenhoca|mec[âa]nic|cari[áa]tide|mecan[óo]fago|medic[ôo]mato|nogg|pistoleiro|mitral/i, ['clockworkgolem3.png', 'clockworksoldier1.png', 'clockworkinsect1.png', 'admantinegolem1.png', 'alchemicalgolem1.png']],
  [/g[áa]rgula|topi[áa]ria|cip[óo]|entessombra|orqu[íi]dea|protetor|palha/i, ['treegolem1.png', 'gargoyle2.png', 'gargoyle4.png', 'bouldergolem.png']],
  [/ameba|enxame|tempestade/i, ['gelatinouscube.png', 'crystalslime1.png', 'hungryslime.png', 'squishyslime.png']],
  [/zumbi|esqueleto|retornad|dec[úu]ria|centuri[ãa]o|legion[áa]rio|saedius|devolvid|empalhad|necro|am[áa]lgama/i, ['armoredskeleton1.png', 'basicskeleton.png', 'huskzombie.png', 'deathtouchedzombie1.png', 'ogrezombie.png']],
  [/ceifeiro|vulto|pesadelo|judara|bhargaal|ankhenaten|pileus|fobossuco|sarcodio|come-sonhos/i, ['deathknight.png', 'lich.png', 'glacialghost.png', 'egyptianghost1.png', 'nobleghost.png']],
  [/diabrete|aspecto/i, ['barbariandemon.png', 'barbeddevil.png', 'angel1.png', 'demonchurl.png']],
  [/couatl|eur[íi]ade|salamandra|l[âa]mia|nagah|lagarto|camale[ãa]o/i, ['aztecmedusa.png', 'medusa.png', 'firesnake.png', 'bigsnake1.png', 'lizardfolk1.png']],
  [/tirano ocular/i, ['swampbehir.png', 'lich.png']],
  [/an[ãa]o/i, ['dwarfbanditcaptain1.png', 'dwarfbanditcaptain2.png', 'dwarfrogue.png']],
  [/mercador|falso vidente|bruxo|saqueador|carrasco|cavaleiro|encantador|feiticeir|rubro|iniciad|enlouquecid|inumano|ferani|varghar/i, ['cultist.png', 'devilmage.png', 'elfbanditcaptain1.png', 'drowknight2.png', 'orccultist.png']],
  [/manotauro|tausideros/i, ['minotaur.png', 'minotaur3.png', 'minotaurgladiator.png']],
  [/rocha|defensor|anci[ãa]o|equil[íi]brio|v[óo]rtice|agelfeld|hav|khov|vest[íi]gio|drigg/i, ['bouldergolem.png', 'brickgolem1.png', 'airelemental.png', 'airelemental1.png', 'caverat.png']]
];

const FALLBACK_BY_TYPE = {
  'Animal': ['bear3.png', 'boar.png', 'direwolf.png'],
  'Construto': ['clockworkgolem3.png', 'bouldergolem.png', 'treegolem1.png'],
  'Espírito': ['airelemental.png', 'angel1.png', 'barbeddevil.png'],
  'Humanoide': ['cultist.png', 'elfbandit.png', 'dwarfbanditcaptain1.png'],
  'Monstro': ['chimera.png', 'manticore.png', 'hydra.png'],
  'Morto-vivo': ['armoredskeleton1.png', 'huskzombie.png', 'lich.png']
};

function resolveBestiarioToken(name, typeLabel = 'Monstro') {
  const s = String(name || '');
  for (const [rx, cands] of NAME_MATCHERS) {
    if (rx.test(s)) {
      for (const c of cands) {
        if (AVAILABLE.has(c)) return `2mtt/${c}`;
      }
    }
  }
  const byType = FALLBACK_BY_TYPE[typeLabel] || FALLBACK_BY_TYPE.Monstro;
  for (const c of byType) {
    if (AVAILABLE.has(c)) return `2mtt/${c}`;
  }
  return `2mtt/${[...AVAILABLE][0]}`;
}

module.exports = { resolveBestiarioToken, AVAILABLE };
