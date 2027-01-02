#!/usr/bin/env node
/**
 * Dados canônicos completos do núcleo Pesadelos (PDF pp. 143–151 / livro pp. 139–147)
 * de PUB-BESTIARIO-DE-ARTON:
 *   - 4 poderes independentes de Natureza do Pesadelo + Pesadelo Primordial
 *   - 4 caudas independentes (Zangão ND 5, Polivalente ND 10, Mestre ND 15)
 *   - 4 Mestres do Pesadelo conhecidos (Arquean, Zulfahar, Daennya, Tolzir)
 *   - Judara, Soberana dos Pesadelos completa (Vilã Modular c/ 3 partes e 8 sub-poderes)
 */

const { ICONS, makePowerEntry } = require('./helpers');

const NATUREZAS_PESADELO = [
  {
    key: 'desastre',
    name: 'Pesadelo de Desastre',
    shortDesc: 'Uma criatura atingida pela mordida do pesadelo fica confusa (Vontade evita; uma criatura só pode ficar confusa por esta habilidade uma vez por cena).',
    fullDesc: '<p><strong>Natureza do Pesadelo (1 — Arquean):</strong> Uma criatura atingida pela mordida do pesadelo fica <strong>confusa</strong> (Vontade evita; uma criatura só pode ficar confusa por esta habilidade uma vez por cena). A CD é igual à da habilidade <em>Mente Alienígena</em> do pesadelo.</p>'
  },
  {
    key: 'fracasso',
    name: 'Pesadelo de Fracasso',
    shortDesc: 'Uma criatura atingida pela mordida do pesadelo perde 1d6 PM e fica esmorecida (Vontade evita).',
    fullDesc: '<p><strong>Natureza do Pesadelo (2 — Zulfahar):</strong> Uma criatura atingida pela mordida do pesadelo <strong>perde 1d6 PM</strong> e fica <strong>esmorecida</strong> (Vontade evita). A CD é igual à da habilidade <em>Mente Alienígena</em> do pesadelo.</p>'
  },
  {
    key: 'perseguicao',
    name: 'Pesadelo de Perseguição',
    shortDesc: 'Uma criatura atingida pela mordida do pesadelo deve fazer um teste de Vontade. Se falhar, até o fim da cena considera seus aliados como inimigos para efeitos de como suas habilidades interagem com eles.',
    fullDesc: '<p><strong>Natureza do Pesadelo (3 — Daennya):</strong> Uma criatura atingida pela mordida do pesadelo deve fazer um teste de <strong>Vontade</strong>. Se falhar, até o fim da cena considera seus aliados como inimigos para efeitos de como suas habilidades interagem com eles. A CD é igual à da habilidade <em>Mente Alienígena</em> do pesadelo.</p>'
  },
  {
    key: 'morte',
    name: 'Pesadelo de Morte',
    shortDesc: 'Uma criatura atingida pela mordida do pesadelo não pode recuperar pontos de vida por 1 rodada.',
    fullDesc: '<p><strong>Natureza do Pesadelo (4 — Tolzir):</strong> Uma criatura atingida pela mordida do pesadelo <strong>não pode recuperar pontos de vida por 1 rodada</strong>.</p>'
  }
];

const PESADELO_PRIMORDIAL_DESC = '<p>Cada Mestre do Pesadelo possui a habilidade <strong>Natureza do Pesadelo</strong> correspondente ao pesadelo que representa (<em>Desastre</em>, <em>Fracasso</em>, <em>Perseguição</em> ou <em>Morte</em>). Além disso, ele pode aplicar esta habilidade também com seus ataques de <strong>garra</strong> (além da mordida).</p>';

const CAUDAS_BY_TIER = {
  zangao: {
    atk: 17,
    cd: 20,
    tails: [
      { name: 'Cauda-espinho', ranged: true, dano: '2d6', bonusDano: 8, tipoDano: 'perfuracao', critM: 20, critX: 2, desc: 'Dano 2d6+8 perfuração, alcance curto. A cauda é um ataque à distância que pode ser usado como parte da mesma ação agredir que a mordida.' },
      { name: 'Cauda-ferrão', ranged: false, dano: '1d6', bonusDano: 4, tipoDano: 'perfuracao', critM: 20, critX: 2, cd: 20, desc: 'Dano 1d6+4 perfuração, mais peçonha concentrada (perde 1d12 pontos de vida por rodada durante 3 rodadas, Fort CD 20 reduz para 1 rodada).' },
      { name: 'Cauda-lâmina', ranged: false, dano: '2d8', bonusDano: 11, tipoDano: 'corte', critM: 18, critX: 3, desc: 'Dano 2d8+11, 18/x3, corte.' },
      { name: 'Cauda-tentáculo', ranged: false, dano: '1d8', bonusDano: 8, tipoDano: 'impacto', critM: 20, critX: 2, maneuverBonus: 19, desc: 'Dano 1d8+8 impacto, mais agarrar aprimorado (teste +19).' }
    ]
  },
  polivalente: {
    atk: 29,
    cd: 30,
    tails: [
      { name: 'Cauda-espinho', ranged: true, dano: '2d4', bonusDano: 10, tipoDano: 'perfuracao', critM: 20, critX: 2, desc: 'Dano 2d4+10 perfuração, alcance curto. A cauda se torna um ataque à distância, que pode ser usada em conjunto com as demais caudas.' },
      { name: 'Cauda-ferrão', ranged: false, dano: '2d4', bonusDano: 5, tipoDano: 'perfuracao', critM: 20, critX: 2, cd: 30, desc: 'Dano 2d4+5 perfuração, mais peçonha concentrada (perde 2d12 pontos de vida por rodada durante 3 rodadas, Fort CD 30 reduz para 1 rodada).' },
      { name: 'Cauda-lâmina', ranged: false, dano: '2d6', bonusDano: 10, tipoDano: 'corte', critM: 18, critX: 3, desc: 'Dano 2d6+10, 18/x3, corte.' },
      { name: 'Cauda-tentáculo', ranged: false, dano: '1d6', bonusDano: 5, tipoDano: 'impacto', critM: 20, critX: 2, maneuverBonus: 33, desc: 'Dano 1d6+5 esmagamento, mais agarrar aprimorado (teste +33).' }
    ]
  },
  mestre: {
    atk: 43,
    cd: 40,
    tails: [
      { name: 'Cauda-espinho', ranged: true, dano: '3d4', bonusDano: 20, tipoDano: 'perfuracao', critM: 20, critX: 2, desc: 'Dano 3d4+20 perfuração, alcance curto. A cauda se torna um ataque à distância, que pode ser usada em conjunto com as demais caudas.' },
      { name: 'Cauda-ferrão', ranged: false, dano: '3d4', bonusDano: 10, tipoDano: 'perfuracao', critM: 20, critX: 2, cd: 40, desc: 'Dano 3d4+10 perfuração, mais peçonha anciã (perde 3d12 pontos de vida por rodada durante 3 rodadas e ignora imunidade a venenos, Fort CD 40 reduz para 1 rodada).' },
      { name: 'Cauda-lâmina', ranged: false, dano: '3d6', bonusDano: 20, tipoDano: 'corte', critM: 18, critX: 3, desc: 'Dano 3d6+20, 18/x3, corte.' },
      { name: 'Cauda-tentáculo', ranged: false, dano: '1d6', bonusDano: 10, tipoDano: 'impacto', critM: 20, critX: 2, maneuverBonus: 50, desc: 'Dano 1d6+10 esmagamento, mais agarrar aprimorado (teste +50).' }
    ]
  }
};

const MESTRE_BASE = {
  typeLabel: 'Construto',
  size: 'huge',
  nd: '15',
  bookPage: 145,
  pdfPage: 149,
  inic: 16,
  perc: 18,
  senses: 'faro, percepção às cegas (longo), visão no escuro',
  def: 48,
  fort: 22,
  refl: 28,
  vont: 15,
  pv: 780,
  pm: 0,
  cd: 40,
  movimentoRaw: '15m (10q)',
  resistText: 'cura acelerada 20, imunidade a ácido, efeitos mentais, eletricidade, encantamento, medo e trevas, redução de dano 20/mágico',
  cacRaw: 'Mordida +43 (4d8+20), duas garras +43 (2d8+10) e quatro caudas +43 (um ataque de cada; veja Múltiplas Caudas).',
  distRaw: '',
  atributos: { for: 11, des: 3, con: 6, int: 4, sab: 3, car: 5 },
  skills: { atle: 26, guer: 19, inti: 23, intu: 18 },
  tesouroRaw: 'Centelha onírica (CD 30 para extrair). Se absorvida, a centelha permite lançar uma magia de ilusão de até 2º círculo, escolhida ao receber esta habilidade (atributo-chave Carisma).'
};

const NAMED_MESTRES_PESADELO = [
  {
    name: 'Arquean, Mestre do Pesadelo do Desastre',
    naturezaKey: 'desastre',
    lore: 'Um dos quatro Mestres do Pesadelo originais, Arquean personifica a angústia diante do desastre inevitável. Foi ele quem estabeleceu contato com a jovem maga Judara Gigger na fronteira entre Sambúrdia e Trebuck, induzindo-a a abrir o primeiro portal do Reino dos Pesadelos em Arton entre 1398 e 1400. Hoje serve sob a liderança da Soberana, mas continua comandando incursões brutais de soldados do pesadelo.'
  },
  {
    name: 'Zulfahar, Mestre do Pesadelo do Fracasso',
    naturezaKey: 'fracasso',
    lore: 'Um dos quatro Mestres do Pesadelo originais, Zulfahar encarna o pavor visceral do fracasso e da impotência. Seu corpo colossal de ossos metálicos cobertos por carne translúcida ecoa o desespero de mortais que veem suas forças e planos ruírem no instante decisivo. Sob o reinado de Judara, lidera tropas destinadas a drenar a confiança e a mana dos defensores de Arton.'
  },
  {
    name: 'Daennya, Mestra do Pesadelo da Perseguição',
    naturezaKey: 'perseguicao',
    lore: 'A única entre os quatro Mestres do Pesadelo originais conhecida no feminino, Daennya personifica a paranoia e o terror de ser caçado sem descanso, mesmo por aqueles em quem mais se confia. Com suas quatro caudas necromecânicas e mente astuta, volta aliados uns contra os outros enquanto seus soldados fecham o cerco pelo campo de batalha.'
  },
  {
    name: 'Tolzir, Mestre do Pesadelo da Morte',
    naturezaKey: 'morte',
    lore: 'Um dos quatro Mestres do Pesadelo originais, Tolzir materializa o terror primitivo da morte certa e da impossibilidade de cura. Nas planícies metálicas e florestas calcificadas do Reino dos Pesadelos, moldou tropas de zangões e ceifadores antes da ascensão de Judara. Em combate, suas mordidas e garras selam os ferimentos das vítimas contra qualquer recuperação.'
  }
];

const JUDARA_DATA = {
  name: 'Judara, Soberana dos Pesadelos',
  typeLabel: 'Construto',
  size: 'med',
  nd: '19',
  bookPage: 146,
  pdfPage: 150,
  inic: 19,
  perc: 20,
  senses: 'percepção às cegas (longo), visão no escuro',
  def: 51,
  fort: 17,
  refl: 24,
  vont: 30,
  pv: 720,
  pm: 0,
  cd: 46,
  movimentoRaw: 'voo 18m (12q)',
  resistText: 'cura acelerada 20, imunidade a ácido, efeitos mentais, eletricidade, encantamento, medo e trevas, incorpórea, maior que a morte, redução de dano 30',
  cacRaw: 'Quatro tentáculos oníricos +44 (6d12+28 psíquico).',
  distRaw: '',
  atributos: { for: 0, des: 5, con: 2, int: 6, sab: 4, car: 8 },
  skills: { conh: 20, cura: 18, dipl: 22, furt: 24, inti: 24, intu: 18, mist: 22 },
  tesouroRaw: 'Centelha onírica real (CD 32 para extrair). Se absorvida, permite lançar duas magias, de encantamento e ilusão, de até 2º círculo (atributo-chave Carisma).',
  lore: 'Nascida em Tallban, Sambúrdia, Judara Gigger destacou-se cedo como prodígio arcano e foi atraída por vislumbres do Reino dos Pesadelos. Manipulada por Arquean na fronteira com Trebuck, sacrificou-se duas vezes para selar o portal aberto em sua vila natal, ficando presa como fantasma onírico do outro lado. Fundindo sua forma imaterial à energia dos sonhos e pesadelos, sobrepujou os quatro Mestres originais e assumiu o trono daquele mundo. Hoje exibe pele translúcida sobre ossos metálicos incorpóreos e uma massa de gavinhas oníricas abaixo da cintura.'
};

function buildPesadeloStandalonePowers() {
  const out = [];
  out.push(makePowerEntry({
    name: 'Pesadelo Primordial',
    subtipo: 'geral',
    page: 145,
    img: ICONS.tormenta,
    tags: ['Pesadelo', 'Mestre do Pesadelo'],
    folderPath: ['Pesadelos', 'Natureza do Pesadelo'],
    description: PESADELO_PRIMORDIAL_DESC
  }));
  for (const n of NATUREZAS_PESADELO) {
    out.push(makePowerEntry({
      name: n.name,
      subtipo: 'geral',
      page: 145,
      img: ICONS.tormenta,
      tags: ['Pesadelo', 'Natureza do Pesadelo'],
      folderPath: ['Pesadelos', 'Natureza do Pesadelo'],
      description: n.fullDesc
    }));
  }
  return out;
}

module.exports = {
  NATUREZAS_PESADELO,
  PESADELO_PRIMORDIAL_DESC,
  CAUDAS_BY_TIER,
  MESTRE_BASE,
  NAMED_MESTRES_PESADELO,
  JUDARA_DATA,
  buildPesadeloStandalonePowers
};
