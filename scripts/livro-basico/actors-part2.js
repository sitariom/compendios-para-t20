#!/usr/bin/env node
/**
 * Atores v3.1.1 — PUB-LIVRO-BASICO (Parte 2: Puristas, Reino dos Mortos & Duyshidakk)
 * Tormenta 20 — Jogo do Ano — Livro Básico, Capítulo 7 (PDF pp. 300–309 / pp. 294–303).
 *
 * Contém todas as 23 fichas de ameaça das páginas 294–303:
 *  - Os Puristas (7): Recruta Purista, Soldado Purista, Sargento-mor, Capelão de Guerra,
 *    Capitão-Baluarte, Cavaleiro do Leopardo Sangrento, Colosso Supremo.
 *  - Reino dos Mortos (8): Zumbi, Turba Zumbi, Esqueleto, Esqueleto de Elite, Falange,
 *    Aparição, Necromante, Vampiro.
 *  - Os Duyshidakk (8): Goblin Salteador, Hobgoblin Soldado, Goblin Engenhoqueiro,
 *    Arauto de Thwor, Hobgoblin Mago de Batalha, Engenho de Guerra Goblin,
 *    Devorador de Medos, Sombra de Thwor.
 */

const {
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  buildNpcActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildItem,
  buildCanonicalBiography,
  npcEquip
} = require('./helpers');

// Ícones oficiais de ameaças (verificados em icons.txt)
const A_ICONS = {
  recruta: 'systems/tormenta20/icons/ameacas/recruta-supremacista.png',
  soldado: 'systems/tormenta20/icons/ameacas/soldado-supremacista.png',
  sargento: 'systems/tormenta20/icons/ameacas/sargento-mor.png',
  capelao: 'systems/tormenta20/icons/ameacas/capelao-de-guerra.png',
  capitao: 'systems/tormenta20/icons/ameacas/capitao-baluarte.png',
  cavaleiro: 'systems/tormenta20/icons/ameacas/cavaleiro-supremacista.png',
  colosso: 'systems/tormenta20/icons/ameacas/colosso-supremo.png',
  zumbi: 'systems/tormenta20/icons/ameacas/zumbi.png',
  turba: 'systems/tormenta20/icons/ameacas/turba-de-zumbis.png',
  esqueleto: 'systems/tormenta20/icons/ameacas/esqueleto.png',
  esqElite: 'systems/tormenta20/icons/ameacas/esqueleto-de-elite.png',
  falange: 'systems/tormenta20/icons/ameacas/falange.png',
  aparicao: 'systems/tormenta20/icons/ameacas/aparicao.png',
  necromante: 'systems/tormenta20/icons/ameacas/necromante.png',
  vampiro: 'systems/tormenta20/icons/ameacas/vampiro.png',
  goblinSalteador: 'systems/tormenta20/icons/ameacas/goblin-salteador.png',
  hobgoblinSoldado: 'systems/tormenta20/icons/ameacas/hobgoblin-soldado.png',
  goblinEngenhoqueiro: 'systems/tormenta20/icons/ameacas/goblin-engenhoqueiro.png',
  arauto: 'systems/tormenta20/icons/ameacas/arauto-dos-goblinoides.png',
  hobgoblinMago: 'systems/tormenta20/icons/ameacas/hobgoblin-mago-de-batalha.png',
  engenho: 'systems/tormenta20/icons/ameacas/engenho-de-guerra-goblin.png',
  devorador: 'systems/tormenta20/icons/ameacas/devorador-de-medos.png',
  sombra: 'systems/tormenta20/icons/ameacas/sombra-dos-goblinoides.png'
};

// Ícones oficiais de armas e equipamentos (verificados em icons.txt)
const W_ICONS = {
  espadaBastarda: 'systems/tormenta20/icons/itens/equipamentos/espada-bastarda.webp',
  machadinha: 'systems/tormenta20/icons/itens/equipamentos/machadinha.webp',
  couroBatido: 'systems/tormenta20/icons/itens/equipamentos/couro-batido.webp',
  engrenagens: 'systems/tormenta20/icons/itens/gerais/engrenagens.webp'
};

// Ícones oficiais de poderes de ameaças (verificados em icons.txt)
const P_ICONS = {
  odioPuro: 'systems/tormenta20/icons/poderes/ameacas/odio-puro.webp',
  varrer: 'systems/tormenta20/icons/poderes/ameacas/varrer.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  goblinsConsertadores: 'systems/tormenta20/icons/poderes/ameacas/goblins-consertadores.webp',
  fumosToxicos: 'systems/tormenta20/icons/poderes/ameacas/fumos-toxicos.webp',
  cospeChamas: 'systems/tormenta20/icons/poderes/ameacas/cospe-chamas.webp',
  gritador: 'systems/tormenta20/icons/poderes/ameacas/gritador.webp',
  fraquezaZumbi: 'systems/tormenta20/icons/poderes/ameacas/fraqueza-zumbi.webp',
  ergamSe: 'systems/tormenta20/icons/poderes/ameacas/ergam-se.webp',
  sacrificarServo: 'systems/tormenta20/icons/poderes/ameacas/sacrificar-servo.webp',
  sensibilidadeLuz: 'systems/tormenta20/icons/poderes/ameacas/sensibilidade-luz.webp',
  forma: 'systems/tormenta20/icons/poderes/ameacas/forma.webp',
  ataqueTrevas: 'systems/tormenta20/icons/poderes/ameacas/ataque-trevas.webp',
  ataqueFurtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  vulnerabilidade: 'systems/tormenta20/icons/poderes/ameacas/vulnerabilidade.webp',
  resistenciaMagia: 'systems/tormenta20/icons/poderes/ameacas/resistencia-magia.webp',
  magias: 'systems/tormenta20/icons/poderes/ameacas/magias.webp',
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  sopro: 'systems/tormenta20/icons/poderes/ameacas/sopro.webp',
  investida: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp'
};

// Ícones oficiais de magias (verificados em icons.txt)
const S_ICONS = {
  armaMagica: 'systems/tormenta20/icons/magias/arma-magica.webp',
  bencao: 'systems/tormenta20/icons/magias/bencao.webp',
  curarFerimentos: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
  socoArsenal: 'systems/tormenta20/icons/magias/soco-do-mestre.webp',
  concentracaoCombate: 'systems/tormenta20/icons/magias/concentracao-de-combate.webp',
  dissiparMagia: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
  pelePedra: 'systems/tormenta20/icons/magias/pele-de-pedra.webp',
  toqueChocante: 'systems/tormenta20/icons/magias/toque-chocante.webp',
  velocidade: 'systems/tormenta20/icons/magias/velocidade.webp',
  amedrontar: 'systems/tormenta20/icons/magias/amedrontar.webp',
  armaduraArcana: 'systems/tormenta20/icons/magias/armadura-arcana.webp',
  cranioVoador: 'systems/tormenta20/icons/magias/cranio-voador.webp',
  toqueVampirico: 'systems/tormenta20/icons/magias/toque-vampirico.webp',
  perdicao: 'systems/tormenta20/icons/magias/perdicao.webp',
  bolaFogo: 'systems/tormenta20/icons/magias/bola-de-fogo.webp'
};

const OBS_PURISTA = { autor: 'Grunk Ferroforja', cargo: 'Goblin Escriba' };
const OBS_MORTOS = { autor: 'Grunk Ferroforja', cargo: 'Goblin Escriba' };
const OBS_DUYSHIDAKK = { autor: 'Grunk Ferroforja', cargo: 'Goblin Escriba' };

function npcConsumable(name, tipo, { qtd = 1, esp = 0.5, preco = 0, img, desc = '' } = {}) {
  return buildItem({
    name,
    type: 'consumivel',
    img: safeIcon(img, ICONS.balsamo),
    description: desc || `<p>${name}.</p>`,
    system: {
      tipo,
      qtd,
      espacos: esp,
      preco,
      carregado: true,
      equipado: false,
      ativacao: { execucao: 'action', custo: 0 },
      source: FONTE_LABEL
    }
  });
}

function powerOdioPuro() {
  return buildSpecialPower({
    name: 'Ódio Puro',
    img: safeIcon(P_ICONS.odioPuro),
    execucao: 'passive',
    description: '<p>Puristas passam por um processo de doutrinação no qual aprendem a obedecer ordens sem questionar e a odiar todas as raças não humanas. Um purista recebe +5 em testes de Vontade quando está seguindo ordens de um superior (qualquer purista com ND maior) e +2 em rolagens de dano contra humanoides não humanos.</p>',
    flavorPhrase: 'A obediência é nossa armadura; o desprezo, nossa lâmina.',
    flavorAction: 'O fanatismo doutrinado endurece a vontade e guia golpes implacáveis contra povos não humanos.'
  });
}

function powerLutarEmFormacao() {
  return buildSpecialPower({
    name: 'Lutar em Formação',
    img: safeIcon(ICONS.combate),
    execucao: 'passive',
    description: '<p>Se estiver adjacente a um aliado que também possua este poder, recebe +2 em testes de ataque e na Defesa.</p>',
    flavorPhrase: 'Ombro a ombro, nenhum escudo cede!',
    flavorAction: 'Os combatentes puristas travam passo e aço em linha cerrada para reforçar ataque e guarda.'
  });
}

function buildActorsPart2() {
  const actors = [];

  // =========================================================================
  // OS PURISTAS (pp. 294–296 / PDF 300–302)
  // =========================================================================

  // 1. Recruta Purista — ND 1/2 (p. 294 / PDF 300)
  actors.push(buildNpcActor({
    name: 'Recruta Purista',
    img: safeIcon(A_ICONS.recruta),
    tokenTexture: T('2mtt/soldier01.png'),
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    tesouro: 'Nenhum.',
    equipamento: 'Alabarda, cota de malha.',
    atributos: { for: 2, des: 1, con: 2, int: -1, sab: -1, car: 0 },
    attributes: {
      pv: { value: 10, max: 10 },
      pm: { value: 0, max: 0 },
      defesa: { value: 16, base: 15 }
    },
    pericias: { inic: 3, perc: 0, fort: 6, refl: 2, vont: 0, luta: 8 },
    ataquescac: 'Alabarda +8 (1d10+5, x3).',
    items: [
      buildWeaponAttack({
        name: 'Alabarda',
        img: safeIcon(ICONS.alabarda),
        dano: '1d10+5',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        empunhadura: 'duas',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Alabarda +8 (1d10+5, x3).</p>',
        flavorPhrase: 'Segurem a linha e empurrem!',
        flavorAction: 'A haste pesada desce em arco largo para manter inimigos à distância.'
      }),
      powerLutarEmFormacao(),
      powerOdioPuro(),
      npcEquip('Cota de malha', 'pesada', { esp: 4, preco: 150, def: 6, pen: -2, maxAtr: 2, img: ICONS.cota })
    ],
    biography: buildCanonicalBiography({
      nome: 'Recruta Purista',
      citacao: 'Marcha reta, lança firme, ou o sargento acaba com a gente antes do inimigo.',
      observador: 'Mesmo com equipamento abaixo do padrão de elite da Supremacia, um pelotão desses recrutas chega às fronteiras mais bem armado que a milícia de metade do Reinado.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'é a ralé do exército da Supremacia Purista, recrutada entre filhos de camponeses, órfãos, criminosos e outros indesejados. Após treinamento militar rigoroso, recebe equipamento inferior aos padrões oficiais puristas, mas ainda superior ao de muitas tropas comuns do Reinado. É empregado em ataques a aldeias pouco defendidas, guarda de posições não estratégicas e patrulha de estradas secundárias.',
      fonte: `${FONTE_LABEL}, p. 294`
    })
  }));

  // 2. Soldado Purista — ND 1 (p. 294 / PDF 300)
  actors.push(buildNpcActor({
    name: 'Soldado Purista',
    img: safeIcon(A_ICONS.soldado),
    tokenTexture: T('2mtt/soldier1.png'),
    nd: '1',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    tesouro: 'Metade.',
    equipamento: 'Besta pesada, escudo pesado, espada bastarda, meia armadura, virotes x10.',
    atributos: { for: 3, des: 1, con: 3, int: 0, sab: -1, car: 0 },
    attributes: {
      pv: { value: 20, max: 20 },
      pm: { value: 0, max: 0 },
      defesa: { value: 20, base: 19 }
    },
    pericias: { inic: 4, perc: 1, fort: 10, refl: 4, vont: 1, luta: 9, pont: 7 },
    ataquescac: 'Espada bastarda +9 (1d10+9, 19).',
    ataquesad: 'Besta pesada +7 (1d12+4, 19).',
    items: [
      buildWeaponAttack({
        name: 'Espada Bastarda',
        img: safeIcon(W_ICONS.espadaBastarda),
        dano: '1d10+9',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'exotica',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada bastarda +9 (1d10+9, 19).</p>',
        flavorPhrase: 'Por Warton e pela pureza do aço!',
        flavorAction: 'A lâmina pesada golpeia com precisão treinada por anos de caserna.'
      }),
      buildWeaponAttack({
        name: 'Besta Pesada',
        img: safeIcon(ICONS.bestaPesada),
        dano: '1d12+4',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        alcance: 'medio',
        proposito: 'disparo',
        empunhadura: 'duas',
        proficiencia: 'marcial',
        skill: 'pont',
        description: '<p><strong>À distância:</strong> Besta pesada +7 (1d12+4, 19).</p>',
        flavorPhrase: 'Alvo travado. Disparar!',
        flavorAction: 'O virote de aço silva pelo ar com força suficiente para perfurar malha.'
      }),
      powerLutarEmFormacao(),
      powerOdioPuro(),
      npcEquip('Escudo pesado', 'escudo', { esp: 2, preco: 15, def: 2, pen: -2, slotType: 'hand', img: ICONS.escudoPesado }),
      npcEquip('Meia armadura', 'pesada', { esp: 3, preco: 600, def: 7, pen: -4, maxAtr: 1, img: ICONS.meiaArmadura }),
      npcConsumable('Virotes', 'ammo', { qtd: 10, esp: 0.5, preco: 1, img: ICONS.virotes, desc: '<p>Conjunto de 10 virotes para besta pesada.</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Soldado Purista',
      citacao: 'Sem piedade, sem hesitação, sem perguntas.',
      observador: 'Os que sobrevivem aos campos militares de Warton perdem qualquer traço de compaixão antes mesmo de completar dezoito anos.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'forma a espinha dorsal dos batalhões puristas. Recrutados entre crianças de 10 a 12 anos, esses combatentes atravessam anos de treino brutal nos campos militares da Supremacia, marcados por cicatrizes no corpo e na alma. Entre os 15 e 17 anos concluem a formação em quartéis como Warton, passando por uma lavagem cerebral que os converte em máquinas de matar sem remorso.',
      fonte: `${FONTE_LABEL}, p. 294`
    })
  }));

  // 3. Sargento-mor — ND 3 (p. 294 / PDF 300)
  actors.push(buildNpcActor({
    name: 'Sargento-mor',
    img: safeIcon(A_ICONS.sargento),
    tokenTexture: T('2mtt/guardofficer.png'),
    nd: '3',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    tesouro: 'Padrão.',
    equipamento: 'Armadura completa, besta pesada, escudo pesado, espada bastarda aumentada certeira, virotes x20.',
    atributos: { for: 4, des: 1, con: 4, int: 0, sab: 0, car: 0 },
    attributes: {
      pv: { value: 105, max: 105 },
      pm: { value: 0, max: 0 },
      defesa: { value: 24, base: 23 }
    },
    pericias: { inic: 4, perc: 3, fort: 14, refl: 9, vont: 5, luta: 14, pont: 12 },
    ataquescac: 'Espada bastarda +14 (1d12+15, 19).',
    ataquesad: 'Besta pesada +12 (1d12+10, 19).',
    items: [
      buildWeaponAttack({
        name: 'Espada Bastarda Aumentada Certeira',
        img: safeIcon(W_ICONS.espadaBastarda),
        dano: '1d12+15',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'exotica',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada bastarda +14 (1d12+15, 19).</p>',
        flavorPhrase: 'Avancem atrás de mim, seus cães!',
        flavorAction: 'A espada superdimensionada varre a linha de frente com força brutal.'
      }),
      buildWeaponAttack({
        name: 'Besta Pesada',
        img: safeIcon(ICONS.bestaPesada),
        dano: '1d12+10',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        alcance: 'medio',
        proposito: 'disparo',
        empunhadura: 'duas',
        proficiencia: 'marcial',
        skill: 'pont',
        description: '<p><strong>À distância:</strong> Besta pesada +12 (1d12+10, 19).</p>',
        flavorPhrase: 'Derrubem o estandarte primeiro!',
        flavorAction: 'O disparo certeiro atravessa o campo de batalha buscando o alvo prioritário.'
      }),
      powerLutarEmFormacao(),
      buildSpecialPower({
        name: 'Varrer',
        img: safeIcon(P_ICONS.varrer),
        execucao: 'free',
        description: '<p>Uma vez por rodada, quando o sargento-mor faz um ataque corpo a corpo e reduz os pontos de vida do alvo para 0 ou menos, pode realizar um ataque adicional contra outra criatura dentro do seu alcance.</p>',
        flavorPhrase: 'Quem é o próximo a cair?',
        flavorAction: 'Aproveitando o embalo da queda do oponente, a lâmina prossegue em arco para o próximo alvo.'
      }),
      powerOdioPuro(),
      npcEquip('Armadura completa', 'pesada', { esp: 5, preco: 3000, def: 10, pen: -5, maxAtr: 0, img: ICONS.armaduraCompleta }),
      npcEquip('Escudo pesado', 'escudo', { esp: 2, preco: 15, def: 2, pen: -2, slotType: 'hand', img: ICONS.escudoPesado }),
      npcConsumable('Virotes', 'ammo', { qtd: 20, esp: 1, preco: 2, img: ICONS.virotes, desc: '<p>Conjunto de 20 virotes para besta pesada.</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Sargento-mor',
      citacao: 'Um batalhão não segue mapas — segue a lâmina que abre o caminho.',
      observador: 'Mais guerreiros do que estrategistas, esses veteranos nunca recuam nem diante de heróis lendários.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'é o veterano embrutecido que já provou seu valor em combate e recebe o comando de um batalhão de cem soldados. Mesmo promovido, prefere liderar pelo exemplo, avançando à frente das tropas com sua armadura completa e sua espada bastarda certeira. Diante de exércitos ou aventureiros, jamais se abala, confiando cegamente em seu treino, experiência e força bruta.',
      fonte: `${FONTE_LABEL}, p. 294`
    })
  }));

  // 4. Capelão de Guerra — ND 4 (p. 295 / PDF 301)
  actors.push(buildNpcActor({
    name: 'Capelão de Guerra',
    img: safeIcon(A_ICONS.capelao),
    tokenTexture: T('2mtt/robedcrownsguard1.png'),
    nd: '4',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    tesouro: 'Padrão.',
    equipamento: 'Armadura completa, escudo leve, martelo de guerra certeiro, símbolo sagrado.',
    atributos: { for: 4, des: 0, con: 4, int: 1, sab: 3, car: -1 },
    attributes: {
      cd: 18,
      pv: { value: 105, max: 105 },
      pm: { value: 25, max: 25 },
      defesa: { value: 21, base: 21 }
    },
    resistencias: { icValue: ['medo'] },
    resistenciasTexto: 'imunidade a medo',
    pericias: { inic: 4, perc: 7, fort: 10, refl: 5, vont: 16, mist: 5, reli: 7, luta: 14 },
    ataquescac: 'Martelo de guerra +14 (1d8+15, x3).',
    items: [
      buildWeaponAttack({
        name: 'Martelo de Guerra Certeiro',
        img: safeIcon(ICONS.martelo),
        dano: '1d8+15',
        tipoDano: 'impacto',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Martelo de guerra +14 (1d8+15, x3).</p>',
        flavorPhrase: 'A forja divina esmaga a heresia!',
        flavorAction: 'O martelo consagrado desaba com peso esmagador sobre o adversário.'
      }),
      buildSpecialPower({
        name: 'Magias (Clérigo 5º nível)',
        img: safeIcon(P_ICONS.magias),
        execucao: 'passive',
        description: '<p>O capelão de guerra lança magias como um clérigo de 5º nível (CD 18).</p>',
        flavorPhrase: 'Ouçam o brado do Templo da Pureza Divina!',
        flavorAction: 'Orações guerreiras canalizam poder divino em apoio ao batalhão.'
      }),
      powerOdioPuro(),
      buildSpellItem({
        name: 'Arma Mágica',
        img: safeIcon(S_ICONS.armaMagica),
        circulo: 1,
        tipo: 'div',
        escola: 'tra',
        execucao: 'action',
        custoPM: 5,
        alcance: 'touch',
        alvo: '1 arma',
        duracao: 'scene',
        description: '<p>Uma arma do capelão se torna mágica, fornecendo +2 nos testes de ataque e rolagens de dano e +1d6 pontos de dano de fogo.</p>',
        rolls: [{ name: 'Dano elemental', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d6', 'fogo', '']] }],
        flavorPhrase: 'Arda com a fúria do aço sagrado!',
        flavorAction: 'Chamas divinas percorrem o metal da arma abençoada.'
      }),
      buildSpellItem({
        name: 'Bênção',
        img: safeIcon(S_ICONS.bencao),
        circulo: 1,
        tipo: 'div',
        escola: 'enc',
        execucao: 'action',
        custoPM: 3,
        alcance: 'short',
        alvo: 'aliados',
        duracao: 'scene',
        description: '<p>Aliados em alcance curto recebem +2 em testes de ataque e rolagens de dano até o fim da cena.</p>',
        flavorPhrase: 'Os escolhidos jamais conhecerão a derrota!',
        flavorAction: 'O cântico fanático infunde vigor e fúria sagrada nos aliados próximos.'
      }),
      buildSpellItem({
        name: 'Curar Ferimentos',
        img: safeIcon(S_ICONS.curarFerimentos),
        circulo: 1,
        tipo: 'div',
        escola: 'evo',
        execucao: 'action',
        custoPM: 5,
        alcance: 'touch',
        alvo: '1 criatura adjacente',
        duracao: 'inst',
        formulaCura: '6d8+6',
        description: '<p>Uma criatura adjacente cura 6d8+6 PV.</p>',
        flavorPhrase: 'Levante-se! A guerra ainda não acabou!',
        flavorAction: 'Energia vital sela cortes e reergue o combatente ao toque do capelão.'
      }),
      buildSpellItem({
        name: 'Soco de Arsenal',
        img: safeIcon(S_ICONS.socoArsenal),
        circulo: 1,
        tipo: 'div',
        escola: 'evo',
        execucao: 'action',
        custoPM: 5,
        alcance: 'medium',
        alvo: '1 criatura',
        duracao: 'inst',
        formulaDano: '5d6+5',
        tipoDano: 'impacto',
        resistencia: 'Fortitude parcial',
        description: '<p>Uma criatura em alcance médio sofre 5d6+5 pontos de dano de impacto e é empurrada 3m na direção oposta (Fortitude reduz o dano à metade e evita o empurrão).</p>',
        flavorPhrase: 'Sinta o punho da vitória implacável!',
        flavorAction: 'Um impacto invisível e colossal arremessa o inimigo para trás.'
      }),
      npcEquip('Armadura completa', 'pesada', { esp: 5, preco: 3000, def: 10, pen: -5, maxAtr: 0, img: ICONS.armaduraCompleta }),
      npcEquip('Escudo leve', 'escudo', { esp: 1, preco: 5, def: 1, pen: -1, slotType: 'hand', img: ICONS.escudoLeve }),
      npcEquip('Símbolo sagrado', 'esoterico', { esp: 0.5, preco: 5, slotType: 'hand', img: ICONS.simbolo })
    ],
    biography: buildCanonicalBiography({
      nome: 'Capelão de Guerra',
      citacao: 'A vitória não se pede de joelhos; conquista-se com sangue e ferro.',
      observador: 'Unindo a fé fanática em Valkaria e Arsenal, esses sacerdotes marcham lado a lado com os batalhões como braço armado do Templo da Pureza Divina.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'pertence ao Templo da Pureza Divina, ordem de adoradores fanáticos de Valkaria e Arsenal que prega que os humanos são a raça eleita e que os demais povos devem ser exterminados para purificar Arton. Como braço armado do templo, acompanha batalhões puristas em missão, reforçando armas, curando feridos e espantando qualquer sinal de medo entre os soldados.',
      fonte: `${FONTE_LABEL}, p. 295`
    })
  }));

  // 5. Capitão-Baluarte — ND 5 (p. 295 / PDF 301)
  actors.push(buildNpcActor({
    name: 'Capitão-Baluarte',
    img: safeIcon(A_ICONS.capitao),
    tokenTexture: T('2mtt/nobleknight1.png'),
    nd: '5',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    tesouro: 'Dobro.',
    equipamento: 'Armadura completa reforçada, escudo pesado reforçado, espada longa certeira.',
    atributos: { for: 3, des: 0, con: 4, int: 3, sab: 1, car: 4 },
    attributes: {
      pv: { value: 115, max: 115 },
      pm: { value: 0, max: 0 },
      defesa: { value: 33, base: 33 }
    },
    pericias: { inic: 4, perc: 5, fort: 15, refl: 5, vont: 13, cava: 4, guer: 7, nobr: 7, luta: 17 },
    ataquescac: 'Espada longa +17 (1d8+8, 19).',
    items: [
      buildWeaponAttack({
        name: 'Espada Longa Certeira',
        img: safeIcon(ICONS.espadaLonga),
        dano: '1d8+8',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada longa +17 (1d8+8, 19).</p>',
        flavorPhrase: 'Mantenham a guarda alta e avancem ao meu sinal!',
        flavorAction: 'O golpe preciso e disciplinado defende a posição enquanto ordena a investida.'
      }),
      buildSpecialPower({
        name: 'Comandar',
        img: safeIcon(P_ICONS.comandar),
        execucao: 'action',
        alcance: 'medium',
        duracao: 'round',
        description: '<p>Os aliados em alcance médio do capitão-baluarte recebem +4 em testes de ataque e rolagens de dano até o fim da rodada.</p>',
        flavorPhrase: 'Flanco esquerdo, fechar! Lâminas à frente!',
        flavorAction: 'A voz firme e treinada coordena os soldados em uma investida devastadora.'
      }),
      buildSpecialPower({
        name: 'Formação Invencível',
        img: safeIcon(ICONS.resist),
        execucao: 'passive',
        alcance: 'short',
        description: '<p>Os aliados em alcance curto do capitão-baluarte recebem +2 na Defesa.</p>',
        flavorPhrase: 'Nenhuma brecha enquanto eu estiver de pé!',
        flavorAction: 'Sob a liderança do oficial nobre, escudos e lanças formam uma muralha intransponível.'
      }),
      powerOdioPuro(),
      npcEquip('Armadura completa reforçada', 'pesada', { esp: 5, preco: 3100, def: 11, pen: -5, maxAtr: 0, img: ICONS.armaduraCompleta }),
      npcEquip('Escudo pesado reforçado', 'escudo', { esp: 2, preco: 115, def: 3, pen: -2, slotType: 'hand', img: ICONS.escudoPesado })
    ],
    biography: buildCanonicalBiography({
      nome: 'Capitão-Baluarte',
      citacao: 'Um verdadeiro oficial vence a batalha antes que a primeira espada seja sacada.',
      observador: 'Criados entre a jovem nobreza da Supremacia, seu talento real brilha quando comandam investidas disciplinadas e blindam seus subordinados.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'é um oficial escolhido entre a jovem nobreza da Supremacia Purista e treinado desde a infância nas artes do comando e da estratégia. Embora seja um combatente hábil, protegido por armadura completa e escudo reforçados, sua maior ameaça está na capacidade de coordenar as investidas de seus subordinados e manter a linha de batalha praticamente impenetrável.',
      fonte: `${FONTE_LABEL}, p. 295`
    })
  }));

  // 6. Cavaleiro do Leopardo Sangrento — ND 9 (p. 295 / PDF 301)
  actors.push(buildNpcActor({
    name: 'Cavaleiro do Leopardo Sangrento',
    img: safeIcon(A_ICONS.cavaleiro),
    tokenTexture: T('2mtt/deathknight.png'),
    nd: '9',
    papel: 'especial',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: '',
    tesouro: 'Padrão.',
    equipamento: 'Armadura completa reforçada, espada bastarda aumentada pungente de adamante.',
    atributos: { for: 5, des: 2, con: 4, int: 4, sab: 0, car: 2 },
    attributes: {
      cd: 28,
      pv: { value: 270, max: 270 },
      pm: { value: 58, max: 58 },
      defesa: { value: 36, base: 34 }
    },
    resistencias: { icValue: ['medo'] },
    resistenciasTexto: 'imunidade a medo',
    pericias: { inic: 17, perc: 15, fort: 21, refl: 11, vont: 17, furt: 8, inti: 17, mist: 19, luta: 28 },
    ataquescac: 'Espada bastarda +28 (3d6+15, 19).',
    items: [
      buildWeaponAttack({
        name: 'Espada Bastarda Aumentada Pungente de Adamante',
        img: safeIcon(W_ICONS.espadaBastarda),
        dano: '3d6+15',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'exotica',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada bastarda +28 (3d6+15, 19).</p>',
        flavorPhrase: 'Meu manto já bebeu o sangue de seres piores que você.',
        flavorAction: 'A lâmina de adamante corta aço e carne enquanto runas arcanas crepitam ao redor.'
      }),
      buildSpecialPower({
        name: 'Cavaleiro Místico',
        img: safeIcon(P_ICONS.magias),
        execucao: 'passive',
        description: '<p>O cavaleiro lança magias como um mago de 9º nível (CD 28). Ele pode lançar magias arcanas de armadura sem precisar de testes de Misticismo. Uma vez por rodada, quando usa a ação agredir para fazer ataques corpo a corpo, pode lançar uma magia como ação livre (pagando seu custo normal em PM).</p>',
        flavorPhrase: 'Aço e arcano em uma única sentença de morte.',
        flavorAction: 'O guerreiro tece feitiços diretamente de dentro da armadura completa no meio do golpe.'
      }),
      powerOdioPuro(),
      buildSpellItem({
        name: 'Concentração de Combate',
        img: safeIcon(S_ICONS.concentracaoCombate),
        circulo: 1,
        tipo: 'arc',
        escola: 'adv',
        execucao: 'action',
        custoPM: 3,
        alcance: 'self',
        duracao: 'scene',
        description: '<p>Até o final da cena, sempre que faz um ataque, o cavaleiro rola dois dados e usa o melhor resultado.</p>',
        flavorPhrase: 'Eu já vejo cada brecha na sua guarda.',
        flavorAction: 'Os olhos do cavaleiro brilham com presciência tática sob o elmo fechado.'
      }),
      buildSpellItem({
        name: 'Dissipar Magia',
        img: safeIcon(S_ICONS.dissiparMagia),
        circulo: 2,
        tipo: 'arc',
        escola: 'abj',
        execucao: 'action',
        custoPM: 3,
        alcance: 'medium',
        alvo: '1 criatura, objeto ou esfera de 3m',
        duracao: 'inst',
        description: '<p>O cavaleiro escolhe uma criatura, objeto ou esfera de 3m em alcance médio e faz um teste de Misticismo. Todas as magias no alvo escolhido com CD menor que o teste são dissipadas.</p>',
        flavorPhrase: 'Seus truques não têm valor aqui.',
        flavorAction: 'Um gesto rígido rasga o tecido mágico e desfaz encantamentos inimigos.'
      }),
      buildSpellItem({
        name: 'Pele de Pedra',
        img: safeIcon(S_ICONS.pelePedra),
        circulo: 3,
        tipo: 'arc',
        escola: 'tra',
        execucao: 'action',
        custoPM: 6,
        alcance: 'self',
        duracao: 'scene',
        description: '<p>Recebe RD 5 até o final da cena.</p>',
        flavorPhrase: 'Golpeie. Veja se o aço me alcança.',
        flavorAction: 'A superfície da pele e da armadura assume dureza pétrea sob runas protetoras.'
      }),
      buildSpellItem({
        name: 'Toque Chocante',
        img: safeIcon(S_ICONS.toqueChocante),
        circulo: 1,
        tipo: 'arc',
        escola: 'evo',
        execucao: 'action',
        custoPM: 9,
        alcance: 'touch',
        alvo: '1 criatura',
        duracao: 'inst',
        resistencia: 'Fortitude reduz à metade',
        formulaDano: '8d8+8',
        tipoDano: 'eletricidade',
        description: '<p>O cavaleiro faz um ataque corpo a corpo. Se acertar, além do dano normal, causa 8d8+8 pontos de dano de eletricidade.</p>',
        flavorPhrase: 'Que o relâmpago purifique sua carne!',
        flavorAction: 'Arcos elétricos explodem pela espada de adamante no instante do impacto.'
      }),
      buildSpellItem({
        name: 'Velocidade',
        img: safeIcon(S_ICONS.velocidade),
        circulo: 2,
        tipo: 'arc',
        escola: 'tra',
        execucao: 'action',
        custoPM: 3,
        alcance: 'short',
        alvo: 'pessoal',
        duracao: 'sust',
        description: '<p>O cavaleiro pode executar uma ação padrão adicional por turno, que não pode ser usada para lançar magias.</p>',
        flavorPhrase: 'Lento demais para sobreviver.',
        flavorAction: 'O vulto do cavaleiro se torna um borrão metálico sobre o campo de batalha.'
      }),
      npcEquip('Armadura completa reforçada', 'pesada', { esp: 5, preco: 3100, def: 11, pen: -5, maxAtr: 0, img: ICONS.armaduraCompleta })
    ],
    biography: buildCanonicalBiography({
      nome: 'Cavaleiro do Leopardo Sangrento',
      citacao: 'A capa vermelha não é enfeite. É o meu juramento.',
      observador: 'Considerados puristas entre os puristas, combinam fanatismo absoluto, lâminas de adamante e magia arcana lançada sem perder o ritmo do combate.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'é um dos combatentes mais fanáticos e temidos da Supremacia Purista. A sinistra capa com o símbolo da Ordem do Leopardo Sangrento atesta que sobreviveu ao terrível rito de iniciação — sacrificar um não humano com as próprias mãos. Além de proteger os líderes puristas como guarda-costas, executa missões estratégicas de sabotagem, espionagem e assassinato combinando esgrima brutal e magia arcana.',
      fonte: `${FONTE_LABEL}, p. 295`
    })
  }));

  // 7. Colosso Supremo — ND 14 (p. 296 / PDF 302)
  actors.push(buildNpcActor({
    name: 'Colosso Supremo',
    img: safeIcon(A_ICONS.colosso),
    tokenTexture: T('2mtt/steamwerksgolem1.png'),
    nd: '14',
    papel: 'solo',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'col',
    deslocamento: '12m (8q)',
    sentidos: 'visão no escuro',
    tesouro: '1d6 engrenagens (CD 29 para extrair; cada engrenagem conta como T$ 1.000 em matéria-prima para fabricar engenhocas).',
    equipamento: '',
    atributos: { for: 15, des: -1, con: 10, int: 0, sab: -5, car: -5 },
    attributes: {
      cd: 38,
      pv: { value: 675, max: 675 },
      pm: { value: 0, max: 0 },
      defesa: { value: 46, base: 47 }
    },
    resistencias: { rdGeral: 10 },
    resistenciasTexto: 'cura acelerada 20, redução de dano 10, resistência a magia +5',
    pericias: { inic: 8, perc: 9, fort: 31, refl: 19, vont: 20, luta: 39, pont: 39 },
    ataquescac: 'Espada titânica +39 (4d12+30, 19).',
    ataquesad: 'Balistas +39 (6d8, 19, alcance médio).',
    items: [
      buildWeaponAttack({
        name: 'Espada Titânica',
        img: safeIcon(ICONS.espadaLonga),
        dano: '4d12+30',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'duas',
        proficiencia: 'natural',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada titânica +39 (4d12+30, 19).</p>',
        flavorPhrase: 'Rrrrrrnghhh... CRAAAACK!',
        flavorAction: 'Uma lâmina do tamanho de uma torre cai sobre o solo com estrondo sísmico.'
      }),
      buildWeaponAttack({
        name: 'Balista de Ombro',
        img: safeIcon(ICONS.bestaPesada),
        dano: '6d8',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        alcance: 'medium',
        proposito: 'disparo',
        skill: 'pont',
        description: '<p><strong>À distância:</strong> Balistas +39 (6d8 perfuração, crítico 19, alcance médio).</p>',
        flavorPhrase: 'Alinhar tiro na plataforma! Soltar!',
        flavorAction: 'A balista montada no ombro dispara uma estaca de ferro do tamanho de uma lança.'
      }),
      buildSpecialPower({
        name: 'Balistas',
        img: safeIcon(ICONS.bestaPesada),
        execucao: 'free',
        description: '<p>O colosso possui duas balistas, uma em cada ombro. Cada balista é tripulada por soldados que a carregam e a disparam em rodadas alternadas (ataque +39, 6d8 pontos de dano de perfuração, crítico 19, alcance médio). É possível atacar as tripulações para impedir os disparos. Cada tripulação possui Defesa 26, 50 PV e usa os testes de resistência do colosso.</p>',
        flavorPhrase: 'Recarregar a esquerda! Fogo na direita!',
        flavorAction: 'As plataformas de ombro alternam disparos mortais de artilharia pesada.'
      }),
      buildSpecialPower({
        name: 'Fumos Tóxicos',
        img: safeIcon(P_ICONS.fumosToxicos),
        execucao: 'passive',
        cd: 38,
        alcance: 'short',
        resistencia: 'Fortitude CD 38 evita',
        description: '<p>Uma criatura que comece seu turno em alcance curto do colosso perde 4d6 PV e fica enjoada (Fort CD 38 evita). Veneno.</p>',
        flavorPhrase: 'Shhhhhhh... cough, cough!',
        flavorAction: 'Chaminés no dorso expelem nuvens espessas de fumaça escura e venenosa.'
      }),
      buildSpecialPower({
        name: 'Goblins Consertadores',
        img: safeIcon(P_ICONS.goblinsConsertadores),
        execucao: 'passive',
        description: '<p>Goblins especialmente pequenos rastejam por dentro dos dutos do colosso fazendo reparos, sendo a fonte da cura acelerada do construto. Por estarem dentro do colosso, os goblins são imunes a dano, mas ainda podem ser afetados por efeitos mentais. Eles possuem Vontade +3 (mas recebem a resistência a magia do colosso) e, se forem afetados por qualquer condição, a cura acelerada deixa de funcionar.</p>',
        flavorPhrase: 'Martela aqui! Aperta aquele parafuso antes que exploda!',
        flavorAction: 'Escravos goblins correm pelos dutos internos selando rachaduras e mantendo o gigante ativo.'
      }),
      buildSpecialPower({
        name: 'Jato de Chamas',
        img: safeIcon(P_ICONS.cospeChamas),
        execucao: 'move',
        cd: 38,
        area: 'cone de 12m',
        resistencia: 'Reflexos CD 38 reduz à metade',
        rolls: [{ name: 'Dano de Fogo', key: 'dano0', type: 'dano', parts: [['8d8+10', 'fogo', '']] }],
        description: '<p>O colosso dispara um jato de chamas que atinge um cone de 12m. Criaturas na área sofrem 8d8+10 pontos de dano de fogo (Ref CD 38 reduz à metade).</p>',
        flavorPhrase: 'FOOOOOOSH!',
        flavorAction: 'Canhões alquímicos vomitam uma parede abrasadora de chamas sobre o campo de batalha.'
      }),
      buildSpecialPower({
        name: 'Passar por Cima',
        img: safeIcon(P_ICONS.investida),
        execucao: 'full',
        cd: 38,
        resistencia: 'Reflexos CD 38 reduz à metade',
        rolls: [{ name: 'Dano de Impacto', key: 'dano0', type: 'dano', parts: [['6d8+15', 'impacto', '']] }],
        description: '<p>O colosso percorre até o dobro do seu deslocamento, passando por qualquer criatura Grande ou menor. Uma criatura atropelada sofre 6d8+15 pontos de dano de impacto (Ref CD 38 reduz à metade).</p>',
        flavorPhrase: 'THOOM! THOOM! THOOM!',
        flavorAction: 'O avanço indetenível esmaga tudo sob toneladas de pedra e ferro.'
      }),
      buildSpecialPower({
        name: 'Varrer',
        img: safeIcon(P_ICONS.varrer),
        execucao: 'free',
        description: '<p>Uma vez por rodada, quando o colosso supremo faz um ataque corpo a corpo e reduz os pontos de vida do alvo para 0 ou menos, pode realizar um ataque adicional contra outra criatura dentro do seu alcance.</p>',
        flavorPhrase: 'SKRAAAAAM!',
        flavorAction: 'A espada titânica atravessa o primeiro alvo e continua seu arco esmagador.'
      }),
      buildSpecialPower({
        name: 'Resistência a Magia',
        img: safeIcon(P_ICONS.resistenciaMagia),
        execucao: 'passive',
        description: '<p>O colosso supremo recebe +5 em testes de resistência contra magias e habilidades mágicas.</p>',
        flavorPhrase: 'Feitiços ricocheteiam na couraça rúnica.',
        flavorAction: 'Placas gravadas com runas de abjuração dispersam energia arcana hostil.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Colosso Supremo',
      citacao: 'CLANG... THOOM... FUUUUUUSH.',
      observador: 'Grande como um moinho de vento e movido pela combinação profana de magia purista e escravos goblins em suas entranhas, é o terror supremo da guerra moderna.',
      observadorAutor: OBS_PURISTA.autor,
      observadorCargo: OBS_PURISTA.cargo,
      descricao: 'é um engenho infernal colossal de pedra e metal, forjado pela Supremacia Purista mediante uma combinação de magia e tecnologia goblin. Plataformas em seus ombros abrigam soldados operando balistas e oficiais comandando as tropas no solo, enquanto em seu interior escravos goblins executam reparos contínuos. Armado com espada titânica, canhões lança-chamas e chaminés de fumaça venenosa, representa o avanço indetenível dos batalhões puristas.',
      fonte: `${FONTE_LABEL}, p. 296`
    })
  }));

  // =========================================================================
  // REINO DOS MORTOS (pp. 297–299 / PDF 303–305)
  // =========================================================================

  // 8. Zumbi — ND 1/4 (p. 297 / PDF 303)
  actors.push(buildNpcActor({
    name: 'Zumbi',
    img: safeIcon(A_ICONS.zumbi),
    tokenTexture: T('2mtt/zombie4.png'),
    nd: '1/4',
    papel: 'lacaio',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos: { for: 3, des: -1, con: 2, int: -5, sab: -1, car: 0 },
    attributes: {
      pv: { value: 20, max: 20 },
      pm: { value: 0, max: 0 },
      defesa: { value: 11, base: 12 }
    },
    pericias: { inic: -1, perc: -1, fort: 3, refl: -1, vont: -1, luta: 7 },
    ataquescac: 'Mordida +7 (1d6+6).',
    items: [
      buildWeaponAttack({
        name: 'Mordida',
        img: safeIcon(P_ICONS.mordida),
        dano: '1d6+6',
        tipoDano: 'perfuracao',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Mordida +7 (1d6+6).</p>',
        flavorPhrase: 'Grrruuuuhhh...',
        flavorAction: 'Mandíbulas podres se fecham com teimosia cega sobre a carne viva.'
      }),
      buildSpecialPower({
        name: 'Fraqueza Zumbi',
        img: safeIcon(P_ICONS.fraquezaZumbi),
        execucao: 'passive',
        description: '<p>O zumbi sofre o dobro de dano de acertos críticos ou de ataques feitos contra seu cérebro (Defesa 21).</p>',
        flavorPhrase: 'Urrgh...',
        flavorAction: 'Um golpe preciso no crânio cessa a energia negativa que anima o cadáver.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Zumbi',
      citacao: 'Grrraaaah... carne...',
      observador: 'Sozinho, é um adversário fácil até para camponeses armados; em horda, pode soterrar veteranos pelo puro peso da podridão.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'é o tipo mais comum e rudimentar de morto-vivo encontrado em Arton, pouco mais que um amontoado cambaleante de carne apodrecida movido por energia negativa. Pode ser erguido e controlado por conjuradores necromantes ou surgir espontaneamente em lugares amaldiçoados após a queda de Ragnar. Isolado oferece pouco perigo, mas raramente anda sozinho.',
      fonte: `${FONTE_LABEL}, p. 297`
    })
  }));

  // 9. Turba Zumbi — ND 2 (p. 297 / PDF 303)
  actors.push(buildNpcActor({
    name: 'Turba Zumbi',
    img: safeIcon(A_ICONS.turba),
    tokenTexture: T('2mtt/huskzombie.png'),
    nd: '2',
    papel: 'padrao',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo (bando)',
    tamanho: 'gra',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos: { for: 3, des: -1, con: 3, int: -5, sab: -1, car: 0 },
    attributes: {
      pv: { value: 100, max: 100 },
      pm: { value: 0, max: 0 },
      defesa: { value: 11, base: 12 }
    },
    pericias: { inic: 1, perc: 1, fort: 5, refl: 1, vont: 1, luta: 17 },
    ataquescac: '[Bando] Mordida +17 (2d6+12).',
    items: [
      buildWeaponAttack({
        name: '[Bando] Mordida',
        img: safeIcon(P_ICONS.mordida),
        dano: '2d6+12',
        tipoDano: 'perfuracao',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> [Bando] Mordida +17 (2d6+12).</p>',
        flavorPhrase: 'Urrgh! Grrraaah! Urrgh!',
        flavorAction: 'Dezenas de bocas e mãos putrefatas agarram e rasgam a vítima de todos os lados.'
      }),
      buildSpecialPower({
        name: 'Bando',
        img: safeIcon(A_ICONS.turba),
        execucao: 'passive',
        description: '<p>A turba é formada por um grupo de zumbis. Se um ataque da turba exceder a Defesa do inimigo por 10 ou mais, ele causa o dobro do dano. Se um ataque da turba errar, ele ainda assim causa metade do dano. A turba é imune a manobras de combate e efeitos que afetam apenas uma criatura e não causam dano, mas sofre 50% a mais de dano de efeitos de área, como Bola de Fogo. Um personagem com o poder Trespassar que acerte a turba pode usá-lo para fazer um ataque adicional contra ela (mas apenas uma vez por turno).</p>',
        flavorPhrase: 'Um mar incessante de mortos famintos.',
        flavorAction: 'A multidão de cadáveres avança sem formação, esmagando defesas individuais pela massa.'
      }),
      buildSpecialPower({
        name: 'Fraqueza Zumbi',
        img: safeIcon(P_ICONS.fraquezaZumbi),
        execucao: 'passive',
        description: '<p>A turba zumbi sofre o dobro de dano de acertos críticos ou de ataques feitos contra seus cérebros (Defesa 21).</p>',
        flavorPhrase: 'Arrgh...!',
        flavorAction: 'Golpes certeiros nos crânios ainda derrubam corpos rapidamente, mesmo em meio à horda.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Turba Zumbi',
      citacao: 'Os passos arrastados se somam até parecerem um rio de lama e ossos.',
      observador: 'Evite emboscá-los com duelos de espada; fogo e magias de área valem por dez guerreiros diante de uma horda.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'reúne uma grande massa cambaleante de cadáveres reanimados avançando em uníssono sobre qualquer criatura viva. Enquanto um zumbi isolado pouco assusta aventureiros experientes, uma turba inteira é capaz de sobrepujar escudos e causar ferimentos constantes mesmo quando parte dos ataques falha. Somente efeitos de área e golpes precisos contêm esse avanço incansável.',
      fonte: `${FONTE_LABEL}, p. 297`
    })
  }));

  // 10. Esqueleto — ND 2 (p. 297 / PDF 303)
  actors.push(buildNpcActor({
    name: 'Esqueleto',
    img: safeIcon(A_ICONS.esqueleto),
    tokenTexture: T('2mtt/basicskeleton.png'),
    nd: '2',
    papel: 'lacaio',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: 'Escudo pesado, espada longa.',
    atributos: { for: 5, des: 3, con: 0, int: -5, sab: 0, car: -5 },
    attributes: {
      pv: { value: 14, max: 14 },
      pm: { value: 0, max: 0 },
      defesa: { value: 19, base: 16 }
    },
    resistencias: { danos: { corte: 5, frio: 5, perfuracao: 5 } },
    resistenciasTexto: 'redução de corte, frio e perfuração 5',
    pericias: { inic: 7, perc: 3, fort: 3, refl: 7, vont: 12, luta: 14 },
    ataquescac: 'Espada longa +14 (2d8+12, 19).',
    items: [
      buildWeaponAttack({
        name: 'Espada Longa',
        img: safeIcon(ICONS.espadaLonga),
        dano: '2d8+12',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada longa +14 (2d8+12, 19).</p>',
        flavorPhrase: 'Clack-clack-clack...',
        flavorAction: 'Ossos secos rangem em sincronia mecânica ao desferir um corte surpreendentemente veloz.'
      }),
      npcEquip('Escudo pesado', 'escudo', { esp: 2, preco: 15, def: 2, pen: -2, slotType: 'hand', img: ICONS.escudoPesado })
    ],
    biography: buildCanonicalBiography({
      nome: 'Esqueleto',
      citacao: 'Nenhum gemido, nenhuma hesitação — apenas o tilintar frio de osso contra ferro.',
      observador: 'Não os confunda com osteon livres: estes soldados sem mente obedecem às ordens de necromantes em Aslothia e Wynlla até o último osso.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'é um morto-vivo desprovido de inteligência, movido inteiramente por energia negativa e submisso à vontade de seu criador. Diferente dos lentos zumbis, esqueletos lutam com agilidade e disciplina, empunhando armas e escudos com eficiência assustadora. São amplamente empregados como servos e soldados rasos por necromantes em reinos como Aslothia e Wynlla.',
      fonte: `${FONTE_LABEL}, p. 297`
    })
  }));

  // 11. Esqueleto de Elite — ND 4 (pp. 297–298 / PDF 303–304)
  actors.push(buildNpcActor({
    name: 'Esqueleto de Elite',
    img: safeIcon(A_ICONS.esqElite),
    tokenTexture: T('2mtt/skeletonarmored.png'),
    nd: '4',
    papel: 'padrao',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: 'Escudo pesado, espada longa, meia armadura.',
    atributos: { for: 6, des: 4, con: 2, int: -5, sab: 0, car: -5 },
    attributes: {
      pv: { value: 60, max: 60 },
      pm: { value: 0, max: 0 },
      defesa: { value: 25, base: 21 }
    },
    resistencias: { danos: { corte: 5, frio: 5, perfuracao: 5 } },
    resistenciasTexto: 'redução de corte, frio e perfuração 5',
    pericias: { inic: 10, perc: 4, fort: 4, refl: 10, vont: 16, luta: 18 },
    ataquescac: 'Espada longa +18 (2d8+15, 19, mais 2d8 trevas).',
    items: [
      buildWeaponAttack({
        name: 'Espada Longa',
        img: safeIcon(ICONS.espadaLonga),
        dano: '2d8+15',
        tipoDano: 'corte',
        extraDano: [{ formula: '2d8', tipo: 'trevas' }],
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada longa +18 (2d8+15, 19, mais 2d8 trevas).</p>',
        flavorPhrase: 'Shiiing... um rastro gélido de sombras segue a lâmina.',
        flavorAction: 'A espada longa imbui cada golpe com energia negativa mortal.'
      }),
      npcEquip('Escudo pesado', 'escudo', { esp: 2, preco: 15, def: 2, pen: -2, slotType: 'hand', img: ICONS.escudoPesado }),
      npcEquip('Meia armadura', 'pesada', { esp: 3, preco: 600, def: 7, pen: -4, maxAtr: 1, img: ICONS.meiaArmadura })
    ],
    biography: buildCanonicalBiography({
      nome: 'Esqueleto de Elite',
      citacao: 'As órbitas vazias brilham em treva fria antes da espada descer.',
      observador: 'As sentinelas preferidas da nobreza morta-viva de Aslothia: armadas, resistentes e carregadas com energia negativa letal.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'é um morto-vivo fortalecido com rituais sombrios e equipado com meia armadura, escudo pesado e lâmina imbuída em trevas. Embora continue seguindo ordens sem vontade própria, sua precisão marcial e resistência a corte, frio e perfuração o colocam muito acima dos esqueletos comuns. Constitui a guarda pessoal de necromantes poderosos e a base das temidas falanges de Aslothia.',
      fonte: `${FONTE_LABEL}, p. 297–298`
    })
  }));

  // 12. Falange — ND 8 (p. 298 / PDF 304)
  actors.push(buildNpcActor({
    name: 'Falange',
    img: safeIcon(A_ICONS.falange),
    tokenTexture: T('2mtt/skeletonmanofarms.png'),
    nd: '8',
    papel: 'padrao',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo (bando)',
    tamanho: 'gra',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: 'Escudo pesado, espada longa, meia armadura (1d8 cada).',
    atributos: { for: 6, des: 4, con: 2, int: -5, sab: 0, car: -5 },
    attributes: {
      pv: { value: 300, max: 300 },
      pm: { value: 0, max: 0 },
      defesa: { value: 25, base: 21 }
    },
    resistencias: { danos: { corte: 5, frio: 5, perfuracao: 5 } },
    resistenciasTexto: 'redução de corte, frio e perfuração 5',
    pericias: { inic: 12, perc: 6, fort: 6, refl: 12, vont: 18, luta: 28 },
    ataquescac: '[Bando] Espada longa +28 (4d8+30, 19, mais 4d8 trevas).',
    items: [
      buildWeaponAttack({
        name: '[Bando] Espada Longa',
        img: safeIcon(ICONS.espadaLonga),
        dano: '4d8+30',
        tipoDano: 'corte',
        extraDano: [{ formula: '4d8', tipo: 'trevas' }],
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> [Bando] Espada longa +28 (4d8+30, 19, mais 4d8 trevas).</p>',
        flavorPhrase: 'CLANK! CLANK! Uma muralha de escudos e lâminas negras.',
        flavorAction: 'Dezenas de esqueletos de elite golpeiam em cadência perfeita com espadas sombrias.'
      }),
      buildSpecialPower({
        name: 'Bando',
        img: safeIcon(A_ICONS.falange),
        execucao: 'passive',
        description: '<p>A falange é formada por um grupo de esqueletos. Se um ataque da falange exceder a Defesa do inimigo por 10 ou mais, ele causa o dobro do dano. Se um ataque da falange errar, ele ainda assim causa metade do dano. A falange é imune a manobras de combate e efeitos que afetam apenas uma criatura e não causam dano, mas sofre 50% a mais de dano de efeitos de área, como Bola de Fogo. Um personagem com o poder Trespassar que acerte a falange pode usá-lo para fazer um ataque adicional contra ela (mas apenas uma vez por turno).</p>',
        flavorPhrase: 'Muralha de ossos inabalável.',
        flavorAction: 'A formação cerrada tritura inimigos individuais e ignora manobras de combate.'
      }),
      npcEquip('Escudo pesado', 'escudo', { esp: 2, preco: 15, def: 2, pen: -2, slotType: 'hand', img: ICONS.escudoPesado }),
      npcEquip('Meia armadura', 'pesada', { esp: 3, preco: 600, def: 7, pen: -4, maxAtr: 1, img: ICONS.meiaArmadura })
    ],
    biography: buildCanonicalBiography({
      nome: 'Falange',
      citacao: 'Escudos erguidos, passo perfeito, silêncio absoluto.',
      observador: 'A principal linha de defesa de Aslothia: quando uma falange marcha, nem cavaleiros veteranos ousam quebrar o passo.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'é um destacamento inteiro de esqueletos de elite marchando em formação militar compacta sob o comando de Aslothia. Empunhando escudos pesados e espadas carregadas de trevas em cadência impecável, essas unidades representam uma das principais linhas de defesa do Reino dos Mortos. Sua disciplina sem medo e sua força coletiva tornam quase impossível detê-las sem magias de área devastadoras.',
      fonte: `${FONTE_LABEL}, p. 298`
    })
  }));

  // 13. Aparição — ND 5 (p. 298 / PDF 304)
  actors.push(buildNpcActor({
    name: 'Aparição',
    img: safeIcon(A_ICONS.aparicao),
    tokenTexture: T('2mtt/skeletonshade1.png'),
    nd: '5',
    papel: 'padrao',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo',
    tamanho: 'med',
    deslocamento: 'Voo 18m (12q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos: { for: 0, des: 6, con: 0, int: 0, sab: 2, car: 2 },
    attributes: {
      cd: 21,
      pv: { value: 110, max: 110 },
      pm: { value: 0, max: 0 },
      defesa: { value: 23, base: 17 }
    },
    resistenciasTexto: 'incorpóreo',
    pericias: { inic: 10, perc: 6, fort: 5, refl: 17, vont: 11, furt: 15, luta: 18 },
    ataquescac: 'Toque drenante +18 (3d8+6 trevas).',
    items: [
      buildWeaponAttack({
        name: 'Toque Drenante',
        img: safeIcon(P_ICONS.ataqueTrevas),
        dano: '3d8+6',
        tipoDano: 'trevas',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Toque drenante +18 (3d8+6 trevas). Uma criatura viva atingida deve fazer um teste de Fortitude (CD 21). Se falhar, fica fraca e a aparição recebe 20 PV temporários cumulativos.</p>',
        flavorPhrase: 'Seu calor... pertence à noite...',
        flavorAction: 'A mão sombria atravessa a armadura e drena a própria essência vital da vítima.'
      }),
      buildSpecialPower({
        name: 'Dreno Vital',
        img: safeIcon(P_ICONS.ataqueTrevas),
        execucao: 'passive',
        cd: 21,
        resistencia: 'Fortitude CD 21 evita',
        description: '<p>Uma criatura viva atingida pelo toque drenante deve fazer um teste de Fortitude (CD 21). Se falhar, fica fraca e a aparição recebe 20 PV temporários cumulativos.</p>',
        flavorPhrase: 'Frio até a medula...',
        flavorAction: 'A cada toque sombrio, o espectro se fortalece enquanto o alvo definha.'
      }),
      buildSpecialPower({
        name: 'Vulnerabilidade à Luz do Dia',
        img: safeIcon(P_ICONS.sensibilidadeLuz),
        execucao: 'passive',
        description: '<p>Uma aparição exposta a luz solar natural fica debilitada.</p>',
        flavorPhrase: 'Aaaaah! Apaguem essa luz!',
        flavorAction: 'Raios solares ferem e dissipam a forma sombria da aparição.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Aparição',
      citacao: 'Ssshhhh... eu sou a sombra que você deixou para trás.',
      observador: 'Mesmo quase invisíveis na escuridão, animais e crianças conseguem pressentir esses vultos odiosos antes do toque gelado.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'lembra um vulto de pura sombra envolto em mantos esvoaçantes quando avistada à distância. Dizem que são sombras arrancadas de seus antigos donos, agora consumidas pelo ódio aos vivos e à luz do sol. Extremamente furtiva nas trevas, concentra seu toque drenante em uma vítima por vez para sugar-lhe o vigor e fugir flutuando acima de obstáculos.',
      fonte: `${FONTE_LABEL}, p. 298`
    })
  }));

  // 14. Necromante — ND 7 (p. 298 / PDF 304)
  actors.push(buildNpcActor({
    name: 'Necromante',
    img: safeIcon(A_ICONS.necromante),
    tokenTexture: T('2mtt/legendarynecromancer1.png'),
    nd: '7',
    papel: 'especial',
    tipoMonstro: 'hum',
    raca: 'Humanoide (elfo)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'visão na penumbra',
    tesouro: 'Dobro.',
    equipamento: 'Adaga, essência de mana.',
    atributos: { for: 0, des: 2, con: 1, int: 5, sab: 0, car: 0 },
    attributes: {
      cd: 26,
      pv: { value: 180, max: 180 },
      pm: { value: 55, max: 55 },
      defesa: { value: 23, base: 21 }
    },
    pericias: { inic: 9, perc: 9, fort: 7, refl: 14, vont: 20, conh: 14, mist: 16, luta: 22 },
    ataquescac: 'Adaga +22 (1d4, 19, mais 1d8 trevas).',
    items: [
      buildWeaponAttack({
        name: 'Adaga',
        img: safeIcon(ICONS.adaga),
        dano: '1d4',
        tipoDano: 'perfuracao',
        extraDano: [{ formula: '1d8', tipo: 'trevas' }],
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'leve',
        proficiencia: 'simples',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Adaga +22 (1d4, 19, mais 1d8 trevas).</p>',
        flavorPhrase: 'Um corte mínimo basta para a podridão fazer o resto.',
        flavorAction: 'A lâmina ritualística escorre fumaça negra ao perfurar o alvo.'
      }),
      buildSpecialPower({
        name: 'Ergam-se!',
        img: safeIcon(P_ICONS.ergamSe),
        execucao: 'full',
        custo: 5,
        alcance: 'short',
        description: '<p>O necromante conjura seis mortos-vivos em espaços desocupados em alcance curto. Eles agem a partir da próxima rodada do necromante, têm deslocamento 9m e podem gastar uma ação padrão para causar 2d8 pontos de dano de trevas em uma criatura adjacente. Os mortos-vivos têm For 3, Des 3, Defesa 25, 1 PV e as habilidades de mortos-vivos (veja página 284), falham automaticamente em qualquer teste oposto e desaparecem quando mortos ou ao fim da cena.</p>',
        flavorPhrase: 'Do pó e da cinza, obedeçam ao meu chamado!',
        flavorAction: 'Seis silhuetas cadavéricas rompem o solo ao redor do conjurador.'
      }),
      buildSpecialPower({
        name: 'Sacrificar Servo',
        img: safeIcon(P_ICONS.sacrificarServo),
        execucao: 'reaction',
        description: '<p>Uma vez por rodada, quando sofre dano, o necromante sacrifica um de seus mortos-vivos conjurados para reduzir esse dano a 0.</p>',
        flavorPhrase: 'Sua existência não serve a nada além de me proteger!',
        flavorAction: 'Um dos servos se desfaz em pó negro para absorver o golpe inteiro.'
      }),
      buildSpecialPower({
        name: 'Magias (Mago 7º nível)',
        img: safeIcon(P_ICONS.magias),
        execucao: 'passive',
        description: '<p>O necromante lança magias como um mago de 7º nível (CD 26, 28 para necromancia).</p>',
        flavorPhrase: 'A morte não é o fim — é apenas uma ferramenta.',
        flavorAction: 'Símbolos macabros orbitam o elfo enquanto prepara conjurações de trevas.'
      }),
      buildSpellItem({
        name: 'Amedrontar',
        img: safeIcon(S_ICONS.amedrontar),
        circulo: 1,
        tipo: 'arc',
        escola: 'nec',
        execucao: 'action',
        custoPM: 7,
        alcance: 'short',
        alvo: 'animais e humanoides',
        duracao: 'scene',
        resistencia: 'Vontade parcial',
        description: '<p>Animais e humanoides a escolha do necromante em alcance curto ficam apavorados por 1d4+1 rodadas e depois abalados (Vontade reduz para abalado).</p>',
        flavorPhrase: 'Ajoelhem-se diante da certeza do túmulo!',
        flavorAction: 'Visões sepulcrais invadem a mente dos alvos, induzindo pânico incontrolável.'
      }),
      buildSpellItem({
        name: 'Armadura Arcana',
        img: safeIcon(S_ICONS.armaduraArcana),
        circulo: 1,
        tipo: 'arc',
        escola: 'abj',
        execucao: 'action',
        custoPM: 7,
        alcance: 'self',
        duracao: 'day',
        description: '<p>O necromante recebe +7 na Defesa por um dia.</p>',
        flavorPhrase: 'Nem o aço dos vivos toca minha pele.',
        flavorAction: 'Um manto invisível de energia arcana enrijece a guarda do conjurador.'
      }),
      buildSpellItem({
        name: 'Crânio Voador',
        img: safeIcon(S_ICONS.cranioVoador),
        circulo: 2,
        tipo: 'arc',
        escola: 'nec',
        execucao: 'action',
        custoPM: 6,
        alcance: 'medium',
        alvo: '1 criatura',
        duracao: 'inst',
        formulaDano: '6d8+6',
        tipoDano: 'trevas',
        resistencia: 'Fortitude reduz à metade',
        description: '<p>Um crânio de energia negativa causa 6d8+6 pontos de dano de trevas em uma criatura em alcance médio e deixa todas as criaturas a 3m do alvo abaladas (Fortitude reduz à metade e evita a condição).</p>',
        flavorPhrase: 'Sorriam para o mensageiro de Aslothia!',
        flavorAction: 'Um crânio envolto em chamas negras dispara gritando em direção ao alvo.'
      }),
      buildSpellItem({
        name: 'Toque Vampírico',
        img: safeIcon(S_ICONS.toqueVampirico),
        circulo: 2,
        tipo: 'arc',
        escola: 'nec',
        execucao: 'action',
        custoPM: 6,
        alcance: 'touch',
        alvo: '1 criatura',
        duracao: 'inst',
        formulaDano: '10d6',
        tipoDano: 'trevas',
        resistencia: 'Fortitude reduz à metade',
        description: '<p>O necromante toca em uma criatura e causa 10d6 pontos de dano de trevas (Fortitude reduz à metade) e recupera pontos de vida iguais à metade do dano causado.</p>',
        flavorPhrase: 'Empreste-me sua força, mortal.',
        flavorAction: 'Veias sombrias transferem o vigor da vítima diretamente para o conjurador.'
      }),
      npcConsumable('Essência de mana', 'potion', { qtd: 1, esp: 0.5, preco: 50, img: ICONS.essencia, desc: '<p>Frasco alquímico que restaura PM quando consumido.</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Necromante',
      citacao: 'Por que desperdiçar vidas jovens no arado ou na guerra quando os mortos nunca se cansam?',
      observador: 'Nunca subestime um conjurador de Aslothia: ele raramente anda desacompanhado e sacrifica seus próprios servos sem pestanejar.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'é um arcanista élfico especializado em magias de trevas e na animação de mortos-vivos. Nem todo necromante é um vilão sádico — muitos acreditam que cadáveres são mão de obra valiosa —, mas outros tratam esqueletos e zumbis como meras armas para ambições perversas. Raramente encontrado sozinho, mantém servos ao redor para protegê-lo enquanto enfraquece e destrói seus oponentes à distância.',
      fonte: `${FONTE_LABEL}, p. 298`
    })
  }));

  // 15. Vampiro — ND 12 (p. 299 / PDF 305)
  actors.push(buildNpcActor({
    name: 'Vampiro',
    img: safeIcon(A_ICONS.vampiro),
    tokenTexture: T('2mtt/lordofvampires.png'),
    nd: '12',
    papel: 'solo',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo',
    tamanho: 'med',
    deslocamento: '18m (12q), escalar 18m (12q)',
    sentidos: 'visão no escuro',
    tesouro: 'Dobro.',
    equipamento: 'Armadura completa delicada de mitral, espada longa precisa de mitral.',
    atributos: { for: 6, des: 5, con: 5, int: 3, sab: 3, car: 6 },
    attributes: {
      cd: 29,
      pv: { value: 550, max: 550 },
      pm: { value: 0, max: 0 },
      defesa: { value: 45, base: 40 }
    },
    resistencias: { danos: { dano: 10 }, excecoes: { luz: 10 } },
    resistenciasTexto: 'cura acelerada 10, redução de dano 10/luz',
    pericias: { inic: 15, perc: 13, fort: 12, refl: 26, vont: 20, dipl: 16, enga: 16, furt: 25, nobr: 13, luta: 36 },
    ataquescac: 'Espada longa x2 +36 (2d8+25, 17, mais 2d10 trevas) e garra +36 (2d6+25 mais 2d10 trevas).',
    items: [
      buildWeaponAttack({
        name: 'Espada Longa Precisa de Mitral',
        img: safeIcon(ICONS.espadaLonga),
        dano: '2d8+25',
        tipoDano: 'corte',
        extraDano: [{ formula: '2d10', tipo: 'trevas' }],
        criticoMargem: 17,
        criticoMultiplicador: 2,
        ataques: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada longa x2 +36 (2d8+25, 17, mais 2d10 trevas).</p>',
        flavorPhrase: 'Que elegância desperdiçada em mortais tão frágeis.',
        flavorAction: 'A lâmina prateada de mitral dança em dois cortes fulminantes envoltos em trevas.'
      }),
      buildWeaponAttack({
        name: 'Garra',
        img: safeIcon(P_ICONS.garra),
        dano: '2d6+25',
        tipoDano: 'corte',
        extraDano: [{ formula: '2d10', tipo: 'trevas' }],
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Garra +36 (2d6+25 mais 2d10 trevas).</p>',
        flavorPhrase: 'Permita-me aproximar um pouco mais...',
        flavorAction: 'Unhas afiadas como navalhas rasgam carne e couraça com força sobrenatural.'
      }),
      buildSpecialPower({
        name: 'Dominação Vampírica',
        img: safeIcon(P_ICONS.auraAterradora),
        execucao: 'action',
        cd: 29,
        alcance: 'short',
        resistencia: 'Vontade CD 29 evita',
        description: '<p>O vampiro sussurra palavras de controle para um humanoide em alcance curto. A vítima fica confusa, enfeitiçada ou fascinada até o final da cena ou perde suas memórias da última hora, a escolha do vampiro (Von CD 29 evita). Uma criatura só pode ser alvo desta habilidade uma vez por cena.</p>',
        flavorPhrase: 'Olhe nos meus olhos e esqueça o medo.',
        flavorAction: 'Um sussurro hipnótico verga a vontade do mortal ao capricho do lorde noturno.'
      }),
      buildSpecialPower({
        name: 'Drenar Sangue',
        img: safeIcon(P_ICONS.mordida),
        execucao: 'action',
        rolls: [{ name: 'Dano de Perfuração', key: 'dano0', type: 'dano', parts: [['6d6', 'perfuracao', '']] }],
        description: '<p>O vampiro drena sangue de uma criatura viva que esteja agarrando; ele causa 6d6 pontos de dano de perfuração e recupera a mesma quantidade de PV. Uma criatura morta pelo vampiro desta forma se erguerá como um vampiro na próxima noite e deverá vencer um teste de Vontade oposto contra o vampiro ou ficará sob o controle dele até que ele a liberte ou seja destruído.</p>',
        flavorPhrase: 'Ah... um sabor digno de nossa estirpe.',
        flavorAction: 'Presas afiadas bebem a vida diretamente das veias da presa imobilizada.'
      }),
      buildSpecialPower({
        name: 'Forma de Morcego',
        img: safeIcon(P_ICONS.forma),
        execucao: 'action',
        description: '<p>O vampiro se transforma em um morcego. Ele se torna Minúsculo (+5 em Furtividade e –5 em testes de manobra) e recebe deslocamento de voo 12m. Seu equipamento é absorvido (retornando quando ele volta ao normal) e suas outras estatísticas não são alteradas. A transformação dura quanto tempo ele desejar, mas termina caso faça um ataque, lance uma magia ou sofra dano.</p>',
        flavorPhrase: 'Fwoosh! Apenas o bater de asas na noite.',
        flavorAction: 'O nobre se dissolve em sombras e reaparece como um morcego veloz.'
      }),
      buildSpecialPower({
        name: 'Presença Majestosa',
        img: safeIcon(P_ICONS.auraAterradora),
        execucao: 'reaction',
        cd: 29,
        resistencia: 'Vontade CD 29 evita',
        description: '<p>Quando uma criatura ataca o vampiro, deve passar em um teste de Vontade (CD 29) ou não conseguirá machucá-lo e perderá a ação. Uma criatura que passe no teste de Vontade não é mais afetada por esta habilidade até o fim da cena.</p>',
        flavorPhrase: 'Ousa erguer aço contra seu senhor?',
        flavorAction: 'Uma aura aristocrática e aterradora paralisa o braço do agressor.'
      }),
      buildSpecialPower({
        name: 'Sensibilidade ao Sol',
        img: safeIcon(P_ICONS.sensibilidadeLuz),
        execucao: 'passive',
        description: '<p>Quando exposto a luz solar direta, o vampiro fica ofuscado e perde 6d6 PV por rodada.</p>',
        flavorPhrase: 'Maldito sol...!',
        flavorAction: 'A luz direta do dia queima a pele imortal do morto-vivo como fogo.'
      }),
      npcEquip('Armadura completa delicada de mitral', 'pesada', { esp: 5, preco: 3500, def: 10, pen: -3, maxAtr: 2, img: ICONS.armaduraCompleta })
    ],
    biography: buildCanonicalBiography({
      nome: 'Vampiro',
      citacao: 'Os mortos não dormem em Aslothia — nós governamos.',
      observador: 'Por trás de bailes, cortesias e seda cara, cada nobre vampírico é um predador imortal que só teme o amanhecer e a luz pura.',
      observadorAutor: OBS_MORTOS.autor,
      observadorCargo: OBS_MORTOS.cargo,
      descricao: 'alcança a imortalidade sombria por meio de pactos, rituais ou maldições — destino ambicionado por muitos necromantes e devotos de Tenebra. Cada vampiro preserva astúcia e elegância, embora seja eternamente vulnerável à luz solar e escravo da sede de sangue. Em Aslothia, muitos integram a alta nobreza, onde cometem atrocidades impunemente protegidos por leis e sombras.',
      fonte: `${FONTE_LABEL}, p. 299`
    })
  }));

  // =========================================================================
  // OS DUYSHIDAKK (pp. 300–303 / PDF 306–309)
  // =========================================================================

  // 16. Goblin Salteador — ND 1/4 (p. 300 / PDF 306)
  actors.push(buildNpcActor({
    name: 'Goblin Salteador',
    img: safeIcon(A_ICONS.goblinSalteador),
    tokenTexture: T('2mtt/mobgoblin1.png'),
    nd: '1/4',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (goblin)',
    tamanho: 'peq',
    deslocamento: '9m (6q), escalada 9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Adagas x2.',
    atributos: { for: 0, des: 3, con: 0, int: 0, sab: -1, car: -1 },
    attributes: {
      pv: { value: 4, max: 4 },
      pm: { value: 0, max: 0 },
      defesa: { value: 13, base: 10 }
    },
    pericias: { inic: 5, perc: 1, fort: 2, refl: 3, vont: -1, luta: 7 },
    ataquescac: 'Duas adagas +7 (1d4, 19).',
    items: [
      buildWeaponAttack({
        name: 'Adagas',
        img: safeIcon(ICONS.adaga),
        dano: '1d4',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        ataques: 2,
        qtd: 2,
        empunhadura: 'leve',
        proficiencia: 'simples',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Duas adagas +7 (1d4, 19).</p>',
        flavorPhrase: 'Fura! Corta! Espeta os grandões!',
        flavorAction: 'As duas adagas enferrujadas atacam em frenesi caótico pelas costas e joelhos.'
      }),
      buildSpecialPower({
        name: 'Frenesi',
        img: safeIcon(P_ICONS.investida),
        execucao: 'passive',
        description: '<p>O goblin salteador recebe +2 em testes de ataque e rolagens de dano para cada outro goblin salteador adjacente ao seu alvo.</p>',
        flavorPhrase: 'Mais goblins! Mais facadas!',
        flavorAction: 'O bando se excita e multiplica a ferocidade conforme cerca uma única presa.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Goblin Salteador',
      citacao: 'Um grandão cai fácil quando tem dez facas nas canelas!',
      observador: 'Subestimá-los é erro de calouro: em grupo, esses goblins rasgam até cavaleiros de armadura pesada antes que consigam reagir.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'é quase sempre subestimado como um oponente fraco, mas compensa sua estatura miúda com uma ferocidade caótica e letal. Escalando muros e atacando por todos os lados com adagas afiadas, um pequeno bando é capaz de chacinar povoados inteiros ou sobrepujar aventureiros novatos. Em grande número, tornam-se uma ameaça real até para heróis experientes.',
      fonte: `${FONTE_LABEL}, p. 300`
    })
  }));

  // 17. Hobgoblin Soldado — ND 2 (p. 300 / PDF 306)
  actors.push(buildNpcActor({
    name: 'Hobgoblin Soldado',
    img: safeIcon(A_ICONS.hobgoblinSoldado),
    tokenTexture: T('2mtt/goblinpaladin6.png'),
    nd: '2',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (hobgoblin)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Arco longo, cota de malha, escudo pesado, espada longa, flechas x20.',
    atributos: { for: 4, des: 2, con: 1, int: 0, sab: 0, car: -1 },
    attributes: {
      pv: { value: 18, max: 18 },
      pm: { value: 0, max: 0 },
      defesa: { value: 19, base: 17 }
    },
    pericias: { inic: 4, perc: 1, fort: 12, refl: 7, vont: 3, arme: 2, luta: 15, pont: 11 },
    ataquescac: 'Espada longa +15 (1d8+15, 19).',
    ataquesad: 'Arco longo +11 (1d8+6, x3).',
    items: [
      buildWeaponAttack({
        name: 'Espada Longa',
        img: safeIcon(ICONS.espadaLonga),
        dano: '1d8+15',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada longa +15 (1d8+15, 19).</p>',
        flavorPhrase: 'Formação! Por Thwor e pelo Mundo Como Deve Ser!',
        flavorAction: 'A espada de aço bem forjado ataca com disciplina militar exemplar.'
      }),
      buildWeaponAttack({
        name: 'Arco Longo',
        img: safeIcon(ICONS.arcoLongo),
        dano: '1d8+6',
        tipoDano: 'perfuracao',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        alcance: 'medium',
        proposito: 'disparo',
        empunhadura: 'duas',
        proficiencia: 'marcial',
        skill: 'pont',
        description: '<p><strong>À distância:</strong> Arco longo +11 (1d8+6, x3).</p>',
        flavorPhrase: 'Segunda fileira, soltar!',
        flavorAction: 'Flechas pesadas cruzam o céu em saraivada organizada sobre o inimigo.'
      }),
      npcEquip('Cota de malha', 'pesada', { esp: 4, preco: 150, def: 6, pen: -2, maxAtr: 2, img: ICONS.cota }),
      npcEquip('Escudo pesado', 'escudo', { esp: 2, preco: 15, def: 2, pen: -2, slotType: 'hand', img: ICONS.escudoPesado }),
      npcConsumable('Flechas', 'ammo', { qtd: 20, esp: 1, preco: 1, img: ICONS.flechas, desc: '<p>Aljava com 20 flechas para arco longo.</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Hobgoblin Soldado',
      citacao: 'Nós não somos feras. Somos o exército que vai tomar o que é nosso por direito.',
      observador: 'Esqueça o mito das hordas desorganizadas: armas forjadas com maestria e tática impecável tornam os hobgoblins rivais de qualquer reino humano.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'é o guerreiro mais disciplinado e militarista entre os duyshidakk. De porte semelhante ao de um humano robusto, empunha armas e armaduras de excelente qualidade forjadas por seu próprio povo. Em batalha, atua de modo inteligente e organizado, combinando infantaria pesada na linha de frente com apoio preciso de arqueiros na retaguarda.',
      fonte: `${FONTE_LABEL}, p. 300`
    })
  }));

  // 18. Goblin Engenhoqueiro — ND 3 (pp. 300–301 / PDF 306–307)
  actors.push(buildNpcActor({
    name: 'Goblin Engenhoqueiro',
    img: safeIcon(A_ICONS.goblinEngenhoqueiro),
    tokenTexture: T('2mtt/goblinwizard3.png'),
    nd: '3',
    papel: 'especial',
    tipoMonstro: 'hum',
    raca: 'Humanoide (goblin)',
    tamanho: 'peq',
    deslocamento: '9m (6q), escalada 9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Adaga, besta leve, instrumentos de Ofício (engenhoqueiro), virotes x20.',
    atributos: { for: 0, des: 2, con: 2, int: 3, sab: -1, car: 0 },
    attributes: {
      cd: 19,
      pv: { value: 74, max: 74 },
      pm: { value: 0, max: 0 },
      defesa: { value: 19, base: 17 }
    },
    pericias: { inic: 5, perc: 2, fort: 3, refl: 15, vont: 9, furt: 7, enge: 10, luta: 8, pont: 9 },
    ataquescac: 'Adaga +8 (1d4+3, 19).',
    ataquesad: 'Besta leve +9 (1d8+3, 19).',
    items: [
      buildWeaponAttack({
        name: 'Adaga',
        img: safeIcon(ICONS.adaga),
        dano: '1d4+3',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'leve',
        proficiencia: 'simples',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Adaga +8 (1d4+3, 19).</p>',
        flavorPhrase: 'Sai de perto da minha mochila!',
        flavorAction: 'Uma estocada nervosa afasta intrusos das preciosas geringonças.'
      }),
      buildWeaponAttack({
        name: 'Besta Leve',
        img: safeIcon(ICONS.bestaLeve),
        dano: '1d8+3',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        alcance: 'medium',
        proposito: 'disparo',
        empunhadura: 'uma',
        proficiencia: 'simples',
        skill: 'pont',
        description: '<p><strong>À distância:</strong> Besta leve +9 (1d8+3, 19).</p>',
        flavorPhrase: 'Toma isso enquanto eu ajusto o gatilho!',
        flavorAction: 'A besta leve dispara um virote improvisado durante a recarga das engenhocas.'
      }),
      buildSpecialPower({
        name: 'Engenhocas',
        img: safeIcon(W_ICONS.engrenagens),
        execucao: 'action',
        description: '<p>O goblin engenhoqueiro faz um teste de Ofício (engenhoqueiro) contra CD 15 para ativar uma de suas engenhocas. Para cada engenhoca, a CD aumenta em +5 a cada nova ativação no mesmo dia. Se passar no teste, a engenhoca é ativada. Se falhar, ela enguiça e não pode mais ser usada nesta cena.</p>',
        flavorPhrase: 'Se não explodir na minha cara, vai explodir na sua!',
        flavorAction: 'Alavancas rangem e molas disparam enquanto a invenção improvisa efeitos devastadores.'
      }),
      buildSpecialPower({
        name: 'Asa de Bambu',
        img: safeIcon(P_ICONS.asas),
        execucao: 'action',
        duracao: 'scene',
        description: '<p>Engenhoca: o engenhoqueiro recebe deslocamento de voo 12m até o fim da cena.</p>',
        flavorPhrase: 'Tchau, otários! Eu vou pelo céu!',
        flavorAction: 'Asas remendadas de bambu e lona se desdobram com um estalo ruidoso.'
      }),
      buildSpecialPower({
        name: 'Cospe-chamas',
        img: safeIcon(P_ICONS.cospeChamas),
        execucao: 'action',
        cd: 19,
        area: 'cone de 9m',
        resistencia: 'Reflexos CD 19 reduz o dano à metade e evita a condição',
        rolls: [{ name: 'Dano de Fogo', key: 'dano0', type: 'dano', parts: [['6d6', 'fogo', '']] }],
        description: '<p>Engenhoca: produz um cone de chamas de 9m. Criaturas na área sofrem 6d6 pontos de dano de fogo e ficam em chamas (Reflexos CD 19 reduz o dano à metade e evita a condição).</p>',
        flavorPhrase: 'Pega fogo, cabaré!',
        flavorAction: 'Um cano fumegante vomita chamas instáveis e óleo incandescente.'
      }),
      buildSpecialPower({
        name: 'Gritador',
        img: safeIcon(P_ICONS.gritador),
        execucao: 'action',
        alcance: 'short',
        duracao: 'scene',
        description: '<p>Engenhoca: produz um ruído ensurdecedor. Todas as criaturas em alcance curto escolhidas pelo goblin engenhoqueiro sofrem −2 em testes de ataque e rolagens de dano até o fim da cena.</p>',
        flavorPhrase: 'SKREEEEEEEE-BONG!',
        flavorAction: 'Cornetas metálicas e apitos soltam um berro ensurdecedor que desorienta os oponentes.'
      }),
      npcEquip('Instrumentos de Ofício (engenhoqueiro)', 'ferramenta', { esp: 1, preco: 30, slotType: 'hand', img: ICONS.ferramenta }),
      npcConsumable('Virotes', 'ammo', { qtd: 20, esp: 1, preco: 2, img: ICONS.virotes, desc: '<p>Conjunto de 20 virotes para besta leve.</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Goblin Engenhoqueiro',
      citacao: 'Sucata é só uma arma incrível que ainda não recebeu fita e óleo.',
      observador: 'As invenções quase sempre soltam fumaça suspeita, mas quando funcionam conseguem virar uma escaramuça inteira.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'cultiva a longa tradição goblinoide de transformar sucata, molas e pólvora em aparatos imprevisíveis e surpreendentemente úteis. Mesmo considerados pragas por muitos povos, esses inventores conquistaram lugar permanente entre as lanças e escudos das hordas duyshidakk, voando com asas de bambu, cuspindo fogo e ensurdecendo inimigos no calor da batalha.',
      fonte: `${FONTE_LABEL}, p. 300–301`
    })
  }));

  // 19. Arauto de Thwor — ND 4 (p. 301 / PDF 307)
  actors.push(buildNpcActor({
    name: 'Arauto de Thwor',
    img: safeIcon(A_ICONS.arauto),
    tokenTexture: T('2mtt/robedcrownsguard2.png'),
    nd: '4',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    tesouro: 'Padrão.',
    equipamento: 'Machado de guerra, símbolo sagrado de Thwor.',
    atributos: { for: 3, des: 1, con: 3, int: 0, sab: 4, car: 0 },
    attributes: {
      cd: 18,
      pv: { value: 135, max: 135 },
      pm: { value: 26, max: 26 },
      defesa: { value: 23, base: 22 }
    },
    pericias: { inic: 5, perc: 8, fort: 10, refl: 4, vont: 16, inti: 9, reli: 8, luta: 16 },
    ataquescac: 'Machado de guerra +16 (3d6+12, x3).',
    items: [
      buildWeaponAttack({
        name: 'Machado de Guerra',
        img: safeIcon(ICONS.machadoGuerra),
        dano: '3d6+12',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        empunhadura: 'duas',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Machado de guerra +16 (3d6+12, x3).</p>',
        flavorPhrase: 'A vontade do Mundo Como Deve Ser não pode falhar!',
        flavorAction: 'O machado colossal fende o ar com fúria sagrada em nome de Thwor.'
      }),
      buildSpecialPower({
        name: 'O Mundo como Ele É',
        img: safeIcon(ICONS.concedido),
        execucao: 'reaction',
        description: '<p>Quando erra um ataque, o arauto de Thwor pode repetir o teste de ataque. Ele pode usar esta habilidade uma vez contra cada oponente a cada cena.</p>',
        flavorPhrase: 'A segunda tentativa sempre encontra carne!',
        flavorAction: 'O clérigo corrige o arco do machado no último instante com fervor caótico.'
      }),
      buildSpecialPower({
        name: 'Magias (Clérigo de Thwor 4º nível)',
        img: safeIcon(P_ICONS.magias),
        execucao: 'passive',
        description: '<p>O arauto lança magias como um clérigo de Thwor de 4º nível (CD 18).</p>',
        flavorPhrase: 'Que a voz de Thwor estilhace suas correntes!',
        flavorAction: 'Cânticos selvagens invocam a benção feroz do deus dos goblinoides.'
      }),
      buildSpellItem({
        name: 'Amedrontar',
        img: safeIcon(S_ICONS.amedrontar),
        circulo: 1,
        tipo: 'div',
        escola: 'nec',
        execucao: 'action',
        custoPM: 3,
        alcance: 'short',
        alvo: '1 animal ou humanoide',
        duracao: 'scene',
        resistencia: 'Vontade parcial',
        description: '<p>Um animal ou humanoide em alcance curto fica apavorado por 1d4+1 rodadas e depois abalado (Vontade reduz para abalado apenas).</p>',
        flavorPhrase: 'Corram! A velha ordem desmoronou!',
        flavorAction: 'O olhar selvagem do clérigo quebra a coragem do alvo.'
      }),
      buildSpellItem({
        name: 'Curar Ferimentos',
        img: safeIcon(S_ICONS.curarFerimentos),
        circulo: 1,
        tipo: 'div',
        escola: 'evo',
        execucao: 'action',
        custoPM: 4,
        alcance: 'touch',
        alvo: '1 criatura adjacente',
        duracao: 'inst',
        formulaCura: '5d8+5',
        description: '<p>Uma criatura adjacente cura 5d8+5 PV.</p>',
        flavorPhrase: 'Sangue fecha sangue! Erga-se, irmão!',
        flavorAction: 'Energia divina selvagem estanca ferimentos e devolve fôlego ao aliado.'
      }),
      buildSpellItem({
        name: 'Perdição',
        img: safeIcon(S_ICONS.perdicao),
        circulo: 1,
        tipo: 'div',
        escola: 'nec',
        execucao: 'action',
        custoPM: 1,
        alcance: 'short',
        alvo: 'criaturas escolhidas',
        duracao: 'scene',
        resistencia: 'nenhuma',
        description: '<p>Criaturas escolhidas em alcance curto sofrem –1 em testes de ataque e rolagens de dano até o fim da cena.</p>',
        flavorPhrase: 'Seus deuses os abandonaram na poeira!',
        flavorAction: 'Uma maldição retumba pelo campo, enfraquecendo o ímpeto inimigo.'
      }),
      npcEquip('Símbolo sagrado de Thwor', 'esoterico', { esp: 0.5, preco: 5, slotType: 'hand', img: ICONS.simbolo })
    ],
    biography: buildCanonicalBiography({
      nome: 'Arauto de Thwor',
      citacao: 'Duyshidakk não é sangue — é irmandade sob o céu sem amarras!',
      observador: 'Humanos convertidos à causa de Lamnor provam que a verdade de Thwor já atravessou muito além das fronteiras goblinoides.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'mostra que o culto a Thwor não pertence mais apenas aos povos goblinoides. Tendo abraçado a história de sofrimento e resistência dos duyshidakk, esse clérigo humano foi acolhido como irmão e carrega o símbolo sagrado do novo Deus dos Goblinoides. Em combate, empunha seu machado de guerra com fé cega, disposto a semear O Mundo Como Deve Ser por toda Arton.',
      fonte: `${FONTE_LABEL}, p. 301`
    })
  }));

  // 20. Hobgoblin Mago de Batalha — ND 5 (p. 301 / PDF 307)
  actors.push(buildNpcActor({
    name: 'Hobgoblin Mago de Batalha',
    img: safeIcon(A_ICONS.hobgoblinMago),
    tokenTexture: T('2mtt/goblinwizard5.png'),
    nd: '5',
    papel: 'especial',
    tipoMonstro: 'hum',
    raca: 'Humanoide (hobgoblin)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Espada longa, essência de mana.',
    atributos: { for: 3, des: 1, con: 3, int: 4, sab: 0, car: -1 },
    attributes: {
      cd: 22,
      pv: { value: 120, max: 120 },
      pm: { value: 35, max: 35 },
      defesa: { value: 17, base: 16 }
    },
    pericias: { inic: 5, perc: 4, fort: 11, refl: 5, vont: 17, guer: 9, mist: 9, arme: 11, luta: 14 },
    ataquescac: 'Espada longa +14 (1d8+3, 19).',
    items: [
      buildWeaponAttack({
        name: 'Espada Longa',
        img: safeIcon(ICONS.espadaLonga),
        dano: '1d8+3',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        empunhadura: 'uma',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Espada longa +14 (1d8+3, 19).</p>',
        flavorPhrase: 'Os tomos de Lenórienn ensinaram um truque ótimo para usar com aço.',
        flavorAction: 'A espada longa acompanha conjurações arcanas em distância curta.'
      }),
      buildSpecialPower({
        name: 'Arcano de Batalha',
        img: safeIcon(ICONS.magiaPoder),
        execucao: 'passive',
        description: '<p>O hobgoblin mago de batalha soma sua Inteligência (+4) nas rolagens de dano com magias.</p>',
        flavorPhrase: 'Disciplina de guerra aplicada a cada sílaba arcana.',
        flavorAction: 'Cálculos precisos intensificam o poder destrutivo de cada feitiço.'
      }),
      buildSpecialPower({
        name: 'Magias (Mago 5º nível)',
        img: safeIcon(P_ICONS.magias),
        execucao: 'passive',
        description: '<p>O hobgoblin lança magias como um mago de 5º nível (CD 22).</p>',
        flavorPhrase: 'Se é eficiente em combate, pertence ao nosso arsenal.',
        flavorAction: 'Gestos sóbrios e precisos canalizam magia roubada dos antigos elfos.'
      }),
      buildSpellItem({
        name: 'Amedrontar',
        img: safeIcon(S_ICONS.amedrontar),
        circulo: 1,
        tipo: 'arc',
        escola: 'nec',
        execucao: 'action',
        custoPM: 3,
        alcance: 'short',
        alvo: '1 animal ou humanoide',
        duracao: 'scene',
        resistencia: 'Vontade parcial',
        description: '<p>Um animal ou humanoide em alcance curto fica apavorado por 1d4+1 rodadas e depois abalado (Vontade reduz para abalado apenas).</p>',
        flavorPhrase: 'Sinta o terror da conquista duyshidakk!',
        flavorAction: 'Ondas de pavor mágico quebram a moral do alvo.'
      }),
      buildSpellItem({
        name: 'Armadura Arcana',
        img: safeIcon(S_ICONS.armaduraArcana),
        circulo: 1,
        tipo: 'arc',
        escola: 'abj',
        execucao: 'action',
        custoPM: 5,
        alcance: 'self',
        duracao: 'day',
        description: '<p>O hobgoblin recebe +6 na Defesa por um dia.</p>',
        flavorPhrase: 'Melhor que aço, pesa nada.',
        flavorAction: 'Um escudo invisível se molda ao corpo do conjurador.'
      }),
      buildSpellItem({
        name: 'Bola de Fogo',
        img: safeIcon(S_ICONS.bolaFogo),
        circulo: 2,
        tipo: 'arc',
        escola: 'evo',
        execucao: 'action',
        custoPM: 5,
        alcance: 'medium',
        area: 'esfera de 6m',
        duracao: 'inst',
        formulaDano: '8d6+5',
        tipoDano: 'fogo',
        resistencia: 'Reflexos reduz à metade',
        description: '<p>O hobgoblin cria uma poderosa explosão em alcance médio que causa 8d6+5 pontos de dano de fogo em todas as criaturas em um raio de 6m (Reflexos reduz à metade).</p>',
        flavorPhrase: 'Artilharia pronta. Limpar o terreno!',
        flavorAction: 'Uma esfera incandescente cruza o campo e detona em labaredas devastadoras.'
      }),
      buildSpellItem({
        name: 'Concentração de Combate',
        img: safeIcon(S_ICONS.concentracaoCombate),
        circulo: 1,
        tipo: 'arc',
        escola: 'adv',
        execucao: 'free',
        custoPM: 1,
        alcance: 'self',
        duracao: 'inst',
        description: '<p>Quando faz um ataque, o hobgoblin rola dois dados e usa o melhor resultado.</p>',
        flavorPhrase: 'Ângulo calculado.',
        flavorAction: 'A mente tática prevê o movimento exato do oponente.'
      }),
      buildSpellItem({
        name: 'Toque Vampírico',
        img: safeIcon(S_ICONS.toqueVampirico),
        circulo: 2,
        tipo: 'arc',
        escola: 'nec',
        execucao: 'action',
        custoPM: 5,
        alcance: 'touch',
        alvo: '1 criatura',
        duracao: 'inst',
        formulaDano: '6d6+5',
        tipoDano: 'trevas',
        resistencia: 'Fortitude reduz à metade',
        description: '<p>O hobgoblin faz um ataque com sua espada longa. Se acertar, além do dano da arma ele causa 6d6+5 pontos de dano de trevas e recupera pontos de vida iguais à metade desse dano de trevas.</p>',
        flavorPhrase: 'Sua vitalidade paga meu próximo feitiço.',
        flavorAction: 'A lâmina suga energia vital para recompor o próprio mago de batalha.'
      }),
      npcConsumable('Essência de mana', 'potion', { qtd: 1, esp: 0.5, preco: 50, img: ICONS.essencia, desc: '<p>Frasco alquímico que restaura PM quando consumido.</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Hobgoblin Mago de Batalha',
      citacao: 'Odiamos os elfos, não as armas eficientes que deixaram para trás.',
      observador: 'Após a queda de Lenórienn, o pragmatismo militar superou o preconceito, hoje eles lançam fogo élfico com a frieza de um general.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'nasceu da mudança pragmática ocorrida após a derrota de Lenórienn. Durante a Infinita Guerra, hobgoblins desprezavam magia como coisa de elfo; ao pilharem os tomos arcanos élficos, porém, descobriram o valor destrutivo dessas artes. Combinando esgrima militar, táticas de guerra e conjurações explosivas, atuam como peças devastadoras nas hordas duyshidakk.',
      fonte: `${FONTE_LABEL}, p. 301`
    })
  }));

  // 21. Engenho de Guerra Goblin — ND 6 (pp. 301–303 / PDF 307–309)
  actors.push(buildNpcActor({
    name: 'Engenho de Guerra Goblin',
    img: safeIcon(A_ICONS.engenho),
    tokenTexture: T('2mtt/clockworkgolem3.png'),
    nd: '6',
    papel: 'solo',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'eno',
    deslocamento: '12m (8q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: '',
    atributos: { for: 10, des: 0, con: 7, int: 0, sab: 0, car: -5 },
    attributes: {
      cd: 22,
      pv: { value: 246, max: 246 },
      pm: { value: 0, max: 0 },
      defesa: { value: 25, base: 25 }
    },
    resistencias: { rdGeral: 10 },
    resistenciasTexto: 'redução de dano 10',
    pericias: { inic: 3, perc: 5, fort: 18, refl: 6, vont: 12, luta: 20 },
    ataquescac: 'Lâmina giratória +20 (4d6+10 corte, 19).',
    items: [
      buildWeaponAttack({
        name: 'Lâmina Giratória',
        img: safeIcon(ICONS.machado),
        dano: '4d6+10',
        tipoDano: 'corte',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> O engenho faz um ataque corpo a corpo em cada criatura adjacente (ataque +20, dano 4d6+10 corte, 19).</p>',
        flavorPhrase: 'VRRRRRMMMMM-CLANG!',
        flavorAction: 'Serras e foices giram freneticamente nas laterais da máquina de guerra.'
      }),
      buildSpecialPower({
        name: 'Arsenal de Engenhocas',
        img: safeIcon(W_ICONS.engrenagens),
        execucao: 'action',
        description: '<p>O engenho de guerra possui várias engenhocas operadas por sua frenética tripulação. Sempre que esta habilidade é usada, role 1d6 quatro vezes. O resultado de cada dado indica qual engenhoca é ativada: (1) Canhão elétrico, (2) Balestra ácida, (3) Foles, (4) Lâmina giratória, (5) Poça de óleo, (6) Reparos emergenciais. Resultados repetidos são desperdiçados — isso significa que mais de um goblin tentou usar uma mesma engenhoca, perdendo sua ação.</p>',
        flavorPhrase: 'Puxa a vermelha! Não, a azul! AH, PUXA TODAS!',
        flavorAction: 'Goblins frenéticos acionam alavancas ao mesmo tempo entre nuvens de fumaça.'
      }),
      buildSpecialPower({
        name: 'Canhão Elétrico',
        img: safeIcon(S_ICONS.toqueChocante),
        execucao: 'action',
        cd: 22,
        alcance: 'medium',
        area: 'linha',
        resistencia: 'Reflexos CD 22 reduz à metade',
        rolls: [{ name: 'Dano de Eletricidade', key: 'dano0', type: 'dano', parts: [['8d8', 'eletricidade', '']] }],
        description: '<p>O engenho dispara um raio em uma linha com alcance médio. Criaturas na área sofrem 8d8 pontos de dano de eletricidade (Ref CD 22 reduz à metade).</p>',
        flavorPhrase: 'BZZZZZ-CRAAACK!',
        flavorAction: 'A cúpula de metal acumula faíscas e dispara um relâmpago linear.'
      }),
      buildSpecialPower({
        name: 'Balestra Ácida',
        img: safeIcon(ICONS.bestaPesada),
        execucao: 'action',
        cd: 22,
        alcance: 'medium',
        resistencia: 'Reflexos CD 22 reduz à metade e evita o dano subsequente',
        rolls: [{ name: 'Dano de Ácido', key: 'dano0', type: 'dano', parts: [['8d6', 'acido', '']] }],
        description: '<p>O engenho dispara um virote de ácido em uma criatura em alcance médio. O alvo sofre 8d6 pontos de dano de ácido, mais 4d6 pontos de dano de ácido no início de seu próximo turno (Ref CD 22 reduz à metade e evita o dano subsequente).</p>',
        flavorPhrase: 'THUNK... SSSSSS!',
        flavorAction: 'Um frasco corrosivo se estilhaça no impacto, dissolvendo armadura e pele.'
      }),
      buildSpecialPower({
        name: 'Foles',
        img: safeIcon(P_ICONS.cospeChamas),
        execucao: 'action',
        cd: 23,
        area: 'cone curto',
        resistencia: 'Reflexos CD 23 reduz à metade e evita as chamas',
        rolls: [{ name: 'Dano de Fogo', key: 'dano0', type: 'dano', parts: [['6d6', 'fogo', '']] }],
        description: '<p>O engenho dispara labaredas em um cone de alcance curto. Criaturas na área sofrem 6d6 pontos de dano de fogo e ficam em chamas (Ref CD 23 reduz à metade e evita as chamas).</p>',
        flavorPhrase: 'WHOOOOOOSH!',
        flavorAction: 'Foles superaquecidos sopram uma rajada de fogo e brasas à queima-roupa.'
      }),
      buildSpecialPower({
        name: 'Poça de Óleo',
        img: safeIcon(ICONS.oleo),
        execucao: 'action',
        cd: 22,
        alcance: 'short',
        resistencia: 'Reflexos CD 22 evita as duas condições',
        description: '<p>O engenho vaza óleo escorregadio e inflamável. Todas as criaturas em alcance curto ficam vulneráveis a fogo até se limparem (o que exige uma ação completa) e caídas (Ref CD 22 evita as duas condições).</p>',
        flavorPhrase: 'Glug-glug-SPLASH!',
        flavorAction: 'Cano furado espalha óleo negro escorregadio ao redor das rodas gigantes.'
      }),
      buildSpecialPower({
        name: 'Reparos Emergenciais',
        img: safeIcon(P_ICONS.goblinsConsertadores),
        execucao: 'action',
        rolls: [{ name: 'Reparos', key: 'dano0', type: 'dano', parts: [['20', 'curapv', '']] }],
        description: '<p>O engenho recupera 20 PV.</p>',
        flavorPhrase: 'Põe mais prego e reza pra segurar!',
        flavorAction: 'A tripulação interna remenda tábuas e caldeiras às pressas.'
      }),
      buildSpecialPower({
        name: 'Tripulação',
        img: safeIcon(A_ICONS.goblinSalteador),
        execucao: 'passive',
        description: '<p>Se o engenho for destruído, 1d6 goblins salteadores escapam de seus escombros e surgem no início da rodada seguinte.</p>',
        flavorPhrase: 'ABANDONAR O ENGENHO!',
        flavorAction: 'Goblins chamuscados disparam para fora das placas partidas buscando briga.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Engenho de Guerra Goblin',
      citacao: 'CLANK-WHIRR-BOOM! É rápido, é gigante e ninguém sabe direito onde fica o freio!',
      observador: 'Pode mudar o rumo de uma batalha inteira, ou apenas transformar o campo de batalha em um espetáculo de barulho, óleo e fumaça.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'lembra uma enorme carroça de madeira e ferro sem cavalos, sustentada por três pares de rodas gigantes. Polias, roldanas, engrenagens, fumaça e uma pitada de magia se misturam sob as mãos de engenhoqueiros goblins. Uma cúpula superior abriga o canhão de raios, enquanto armas laterais cuspindo ácido, óleo, chamas e lâminas giratórias são operadas freneticamente pela tripulação.',
      fonte: `${FONTE_LABEL}, p. 301–303`
    })
  }));

  // 22. Devorador de Medos — ND 8 (p. 303 / PDF 309)
  actors.push(buildNpcActor({
    name: 'Devorador de Medos',
    img: safeIcon(A_ICONS.devorador),
    tokenTexture: T('2mtt/bugbearfighter1.png'),
    nd: '8',
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (bugbear)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'faro, visão no escuro',
    tesouro: 'Metade.',
    equipamento: 'Machado de guerra cruel.',
    atributos: { for: 5, des: 3, con: 3, int: 0, sab: 1, car: 0 },
    attributes: {
      pv: { value: 325, max: 325 },
      pm: { value: 0, max: 0 },
      defesa: { value: 31, base: 28 }
    },
    resistencias: { icValue: ['medo'] },
    resistenciasTexto: 'imunidade a medo',
    pericias: { inic: 11, perc: 9, fort: 21, refl: 15, vont: 8, furt: 13, inti: 14, luta: 26 },
    ataquescac: 'Machado de guerra x2 +26 (1d12+20, x3).',
    items: [
      buildWeaponAttack({
        name: 'Machado de Guerra Cruel',
        img: safeIcon(ICONS.machadoGuerra),
        dano: '1d12+20',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        ataques: 2,
        empunhadura: 'duas',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Machado de guerra x2 +26 (1d12+20, x3).</p>',
        flavorPhrase: 'Eu sinto o cheiro doce do seu coração acelerado.',
        flavorAction: 'Dois golpes selvagens caem exatamente quando a coragem da vítima se desfaz.'
      }),
      buildSpecialPower({
        name: 'Apavorar',
        img: safeIcon(P_ICONS.auraAterradora),
        execucao: 'move',
        alcance: 'medium',
        description: '<p>O devorador de medos faz um teste de Intimidação oposto pela Vontade de todas as criaturas a sua escolha em alcance médio. Criaturas que falhem ficam abaladas pela cena; criaturas que falhem por 10 ou mais ficam apavoradas por 1d4 rodadas e abaladas pela cena. O devorador não pode usar esta habilidade mais de uma vez na mesma criatura na mesma cena.</p>',
        flavorPhrase: 'Olhe para trás... agora fuja.',
        flavorAction: 'Um rosnado grave vindo das sombras gela a espinha de todos em alcance.'
      }),
      buildSpecialPower({
        name: 'Artesão do Medo',
        img: safeIcon(P_ICONS.auraAterradora),
        execucao: 'passive',
        description: '<p>Quando faz um teste de Intimidação, o devorador rola dois dados e usa o melhor resultado.</p>',
        flavorPhrase: 'Não morra ainda. Quero saborear seu pânico primeiro.',
        flavorAction: 'Cada ameaça sussurrada é calculada para quebrar a mente antes do corpo.'
      }),
      buildSpecialPower({
        name: 'Medo Inebriante',
        img: safeIcon(P_ICONS.sopro),
        execucao: 'passive',
        alcance: 'medium',
        description: '<p>O devorador sofre metade do dano de ataques e efeitos de criaturas abaladas ou apavoradas. Além disso, enquanto estiver em alcance médio de uma criatura abalada ou apavorada, ele recebe um bônus em testes de perícia e rolagens de dano corpo a corpo igual à penalidade causada pela condição. Quando acerta um ataque corpo a corpo em uma dessas criaturas, o devorador recebe uma quantidade de PV temporários igual a essa penalidade.</p>',
        flavorPhrase: 'Ahhh... respira fundo que eu vou adorar isso.',
        flavorAction: 'O terror alheio embriaga o bugbear, endurecendo sua carne e revigorando seus golpes.'
      })
    ],
    biography: buildCanonicalBiography({
      nome: 'Devorador de Medos',
      citacao: 'Matar sem assustar primeiro é comer carne fria.',
      observador: 'Não há prazer em emboscar um guarda desprevenido, o bugbear prefere fazê-lo ouvir passos no escuro até correr em pânico.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'é o mestre absoluto do pavor entre os cruéis bugbears duyshidakk. Capaz de farejar literalmente o medo como uma bebida intoxicante, acua suas vítimas na escuridão com ameaças rosnadas até abalar sua coragem e levá-las ao desespero. Apenas quando o pânico toma conta ele ataca com seu machado de guerra cruel, absorvendo força da agonia psicológica de seus alvos.',
      fonte: `${FONTE_LABEL}, p. 303`
    })
  }));

  // 23. Sombra de Thwor — ND 9 (p. 303 / PDF 309)
  actors.push(buildNpcActor({
    name: 'Sombra de Thwor',
    img: safeIcon(A_ICONS.sombra),
    tokenTexture: T('2mtt/goblinrogue6.png'),
    nd: '9',
    papel: 'especial',
    tipoMonstro: 'hum',
    raca: 'Humanoide (hobgoblin)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Couro batido ajustado, machadinhas atrozes x4, peçonha potente x1d4.',
    atributos: { for: 5, des: 5, con: 5, int: 2, sab: 2, car: 0 },
    attributes: {
      cd: 26,
      pv: { value: 295, max: 295 },
      pm: { value: 0, max: 0 },
      defesa: { value: 33, base: 28 }
    },
    pericias: {
      inic: 17, perc: 10, fort: 15, refl: 21, vont: 9,
      acro: 15, atle: 13, furt: 18, inti: 9, ladi: 15, arme: 12,
      luta: 27, pont: 27
    },
    ataquescac: 'Duas machadinhas +27 (1d6+12, x3, mais veneno).',
    ataquesad: 'Duas machadinhas +27 (1d6+12, x3, mais veneno).',
    items: [
      buildWeaponAttack({
        name: 'Machadinhas Atrozes (Corpo a Corpo)',
        img: safeIcon(W_ICONS.machadinha),
        dano: '1d6+12',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        ataques: 2,
        qtd: 4,
        empunhadura: 'leve',
        proficiencia: 'marcial',
        skill: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Duas machadinhas +27 (1d6+12, x3, mais veneno).</p>',
        flavorPhrase: 'Você esperava um bruto rosnando. Erro fatal.',
        flavorAction: 'As lâminas envenenadas riscam em silêncio absoluto das sombras.'
      }),
      buildWeaponAttack({
        name: 'Machadinhas Atrozes (Arremesso)',
        img: safeIcon(W_ICONS.machadinha),
        dano: '1d6+12',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        alcance: 'short',
        proposito: 'arremesso',
        ataques: 2,
        qtd: 4,
        empunhadura: 'leve',
        proficiencia: 'marcial',
        skill: 'pont',
        description: '<p><strong>À distância:</strong> Duas machadinhas +27 (1d6+12, x3, mais veneno).</p>',
        flavorPhrase: 'Ninguém foge mais rápido que o aço silencioso.',
        flavorAction: 'Duas machadinhas giram sem ruído em direção aos pontos vitais.'
      }),
      buildSpecialPower({
        name: 'Assassinar',
        img: safeIcon(P_ICONS.ataqueFurtivo),
        execucao: 'move',
        alcance: 'short',
        description: '<p>O sombra de Thwor analisa uma criatura em alcance curto. Em seu primeiro Ataque Furtivo que causar dano a ela até o fim do seu próximo turno, ele dobra os dados de dano do Ataque Furtivo.</p>',
        flavorPhrase: 'Dois segundos para escolher onde a vida termina.',
        flavorAction: 'O olhar calculista marca a vulnerabilidade exata na armadura da presa.'
      }),
      buildSpecialPower({
        name: 'Ataque Furtivo',
        img: safeIcon(P_ICONS.ataqueFurtivo),
        execucao: 'passive',
        rolls: [{ name: 'Dano Furtivo', key: 'dano0', type: 'dano', parts: [['7d6', 'corte', '']] }],
        description: '<p>Uma vez por rodada, o sombra causa +7d6 pontos de dano com ataques corpo a corpo, ou à distância em alcance curto, contra alvos desprevenidos ou que ele esteja flanqueando.</p>',
        flavorPhrase: 'Sem testemunhas, sem alarme.',
        flavorAction: 'Um golpe cirúrgico aproveita o momento de descuido para multiplicar a letalidade.'
      }),
      buildSpecialPower({
        name: 'Evasão Aprimorada',
        img: safeIcon(ICONS.destino),
        execucao: 'passive',
        description: '<p>Quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, o sombra não sofre dano algum se passar e sofre apenas metade do dano se falhar.</p>',
        flavorPhrase: 'Já não estava mais ali quando explodiu.',
        flavorAction: 'O assassino desliza por entre chamas e detritos com fluidez felina.'
      }),
      buildSpecialPower({
        name: 'Um com as Sombras',
        img: safeIcon(ICONS.manto),
        execucao: 'passive',
        description: '<p>O sombra nunca fica surpreendido ou flanqueado e não sofre penalidades por se mover com seu deslocamento normal enquanto usa Furtividade.</p>',
        flavorPhrase: 'A escuridão não me esconde — ela me obedece.',
        flavorAction: 'O hobgoblin se funde perfeitamente às sombras enquanto se move sem emitir som.'
      }),
      buildSpecialPower({
        name: 'Veneno',
        img: safeIcon(P_ICONS.veneno),
        execucao: 'passive',
        cd: 26,
        resistencia: 'Fortitude CD 26 reduz para uma rodada',
        rolls: [{ name: 'Perda de PV (Veneno)', key: 'dano0', type: 'dano', parts: [['2d12', 'perda', '']] }],
        description: '<p>Perde 2d12 pontos de vida por rodada durante 3 rodadas (Fort CD 26 reduz para uma rodada).</p>',
        flavorPhrase: 'A lâmina só precisa arranhar a pele.',
        flavorAction: 'Peçonha potente escorre do corte, paralisando veias e pulmões.'
      }),
      npcEquip('Couro batido ajustado', 'leve', { esp: 1, preco: 35, def: 3, pen: 0, maxAtr: 4, img: W_ICONS.couroBatido }),
      npcConsumable('Peçonha potente', 'alchemy', { qtd: 1, esp: 0.5, preco: 30, img: ICONS.veneno, desc: '<p>Veneno letal (1d4 doses) que provoca perda de 2d12 PV por rodada durante 3 rodadas (Fort reduz para 1 rodada).</p>' })
    ],
    biography: buildCanonicalBiography({
      nome: 'Sombra de Thwor',
      citacao: 'Deixe os humanos procurarem o monstro barulhento. Eu já estou atrás da cadeira do comandante.',
      observador: 'Muitos confundem força bruta com falta de astúcia, um erro que costuma custar o pescoço de generais e nobres do Reinado.',
      observadorAutor: OBS_DUYSHIDAKK.autor,
      observadorCargo: OBS_DUYSHIDAKK.cargo,
      descricao: 'é um dos mais habilidosos espiões e assassinos dentre os hobgoblins duyshidakk. Ágil e silencioso, comanda operações clandestinas ou age sozinho para eliminar figuras de destaque inimigas. Explorando o preconceito humano de que todo goblinoide é um bruto ruidoso, aproxima-se sem ser notado para abater sua vítima com machadinhas atrozes envenenadas e desaparecer nas trevas.',
      fonte: `${FONTE_LABEL}, p. 303`
    })
  }));

  return actors;
}

module.exports = buildActorsPart2;
