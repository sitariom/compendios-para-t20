#!/usr/bin/env node
/**
 * Raças jogáveis e poderes raciais de `PUB-AMEACAS-DE-ARTON`
 * (Tormenta 20 — Ameaças de Arton, JdA).
 *
 * Contém TODAS as 29 raças listadas na Tabela A-1 (livro p. 416 / PDF p. 418)
 * e TODOS os seus poderes raciais standalone (incluindo as 12 heranças Moreau,
 * 6 Bênçãos de Kallyadranoch, 8 chassis / 4 fontes / 3 tamanhos de Golem,
 * 10 Maravilhas Mecânicas de Mashin e 10 Talentos do Bando de Kobolds).
 *
 * Nota sobre contagem: A Tabela A-1 (p. 416) lista exatamente 29 raças jogáveis
 * (não 30). Nagah possui variação macho/fêmea modelada em uma única `Item:race`
 * com dois poderes selecionáveis (`Herança Nagah: Macho` / `Herança Nagah: Fêmea`).
 *
 * Regras estritas (tormenta20 1.5.015 / v3-pack-writer):
 *  - ZERO ícones `icons/svg/*` (apenas `.webp` verificados).
 *  - Atributos em ActiveEffects: `system.atributos.<atr>.bonus` (NUNCA `.value`).
 *  - Pools PV/PM em ActiveEffects: `system.attributes.(pv|pm).bonus.total`.
 *  - Perícias em ActiveEffects: `system.pericias.<sk>.outros`.
 *  - Defesa em ActiveEffects: `system.attributes.defesa.outros`.
 *  - Deslocamento em ActiveEffects: `system.attributes.movement.<tipo>.base`.
 *  - Profundidade máxima de pastas: <= 3 (`['Raças']` e `['Racial', '<Raça>']`).
 *  - Nomes 100% únicos em todo o módulo (desambiguados com `(<Raça>)` quando necessário).
 */

const {
  makeRaceEntry,
  makePowerEntry,
  buildActiveEffect,
  safeIcon,
  ICONS
} = require('./helpers');

const TAGS_BASE = ['Ameaças de Arton', 'JdA'];

const R_ICON = {
  anao: 'systems/tormenta20/icons/racas/anao.webp',
  dahllan: 'systems/tormenta20/icons/racas/dahllan.webp',
  elfo: 'systems/tormenta20/icons/racas/elfo.webp',
  goblin: 'systems/tormenta20/icons/racas/goblin.webp',
  golem: 'systems/tormenta20/icons/racas/golem.webp',
  humano: 'systems/tormenta20/icons/racas/humano.webp',
  hynne: 'systems/tormenta20/icons/racas/hynne.webp',
  kliren: 'systems/tormenta20/icons/racas/kliren.webp',
  lefou: 'systems/tormenta20/icons/racas/lefou.webp',
  medusa: 'systems/tormenta20/icons/racas/medusa.webp',
  minotauro: 'systems/tormenta20/icons/racas/minotauro.webp',
  osteon: 'systems/tormenta20/icons/racas/osteon.webp',
  qareen: 'systems/tormenta20/icons/racas/qareen.webp',
  sereia: 'systems/tormenta20/icons/racas/sereia.webp',
  silfide: 'systems/tormenta20/icons/racas/silfide.webp',
  suraggel: 'systems/tormenta20/icons/racas/suraggel.webp',
  trog: 'systems/tormenta20/icons/racas/trog.webp'
};

const P_ICON = {
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garras: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  cascos: 'systems/tormenta20/icons/poderes/ameacas/cascos.webp',
  cauda: 'systems/tormenta20/icons/poderes/ameacas/cauda.webp',
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  marrada: 'systems/tormenta20/icons/poderes/ameacas/marrada.webp',
  medoAltura: 'systems/tormenta20/icons/poderes/ameacas/medo-de-altura.webp',
  sensibilidadeLuz: 'systems/tormenta20/icons/poderes/ameacas/sensibilidade-luz.webp',
  sopro: 'systems/tormenta20/icons/poderes/ameacas/sopro.webp',
  soproGas: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
  visaoAmpla: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
  taticasAlcateia: 'systems/tormenta20/icons/poderes/ameacas/taticas-alcateia.webp',
  urroSelvagem: 'systems/tormenta20/icons/poderes/ameacas/urro-selvagem.webp',
  agarrar: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  investida: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
  gritador: 'systems/tormenta20/icons/poderes/ameacas/gritador.webp',
  fumosToxicos: 'systems/tormenta20/icons/poderes/ameacas/fumos-toxicos.webp',
  imunidadeDraconica: 'systems/tormenta20/icons/poderes/ameacas/imunidade-draconica.webp',
  resistenciaMagia: 'systems/tormenta20/icons/poderes/ameacas/resistencia-magia.webp',
  vozNatureza: 'systems/tormenta20/icons/poderes/ameacas/voz-da-natureza.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  forma: 'systems/tormenta20/icons/poderes/ameacas/forma.webp',
  ataquePerf: 'systems/tormenta20/icons/poderes/ameacas/ataque-perfuracao.webp',
  ataqueTrevas: 'systems/tormenta20/icons/poderes/ameacas/ataque-trevas.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  vulnerabilidade: 'systems/tormenta20/icons/poderes/ameacas/vulnerabilidade.webp',
  doenca: 'systems/tormenta20/icons/poderes/ameacas/doenca.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  terceiroBraco: 'systems/tormenta20/icons/poderes/ameacas/terceiro-braco.webp',
  quebrarTudo: 'systems/tormenta20/icons/poderes/ameacas/quebrar-tudo.webp',
  varrer: 'systems/tormenta20/icons/poderes/ameacas/varrer.webp',
  bote: 'systems/tormenta20/icons/poderes/ameacas/bote.webp',
  dilacerar: 'systems/tormenta20/icons/poderes/ameacas/dilacerar.webp',
  imunidadeAberrante: 'systems/tormenta20/icons/poderes/ameacas/imunidade-aberrante.webp',
  insanidadeTormenta: 'systems/tormenta20/icons/poderes/ameacas/insanidade-tormenta.webp',
  sombraRubra: 'systems/tormenta20/icons/poderes/ameacas/sombra-rubra.webp',
  magiaDraconica: 'systems/tormenta20/icons/poderes/ameacas/magia-draconica.webp',
  magias: 'systems/tormenta20/icons/poderes/ameacas/magias.webp',
  goblinsConsertadores: 'systems/tormenta20/icons/poderes/ameacas/goblins-consertadores.webp',
  pincas: 'systems/tormenta20/icons/poderes/ameacas/pincas.webp',
  pancada: 'systems/tormenta20/icons/poderes/ameacas/pancada.webp',
  odioPuro: 'systems/tormenta20/icons/poderes/ameacas/odio-puro.webp'
};

/**
 * Helper para criar ActiveEffect de poder racial seguindo tormenta20 1.5.015.
 * Use `disabled: true` em opções selecionáveis (chassis, heranças, bênçãos, etc.)
 * para evitar acúmulo automático indevido ao arrastar a raça para a ficha.
 */
function racialEffect({ name, img, changes = [], statuses = [], disabled = false, description = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    disabled,
    transfer: true,
    type: 'base',
    changes,
    statuses,
    description
  });
}

function rp({
  race,
  name,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  img = ICONS.monstros,
  page,
  tags = [],
  effects = []
}) {
  return makePowerEntry({
    name,
    tipo: 'racial',
    subtipo: 'racial',
    execucao,
    custo,
    description,
    requisitos,
    img,
    page,
    tags: [...TAGS_BASE, 'Racial', race, ...tags],
    effects,
    folderPath: ['Racial', race]
  });
}

// ===========================================================================
// 1. BUGBEAR (p. 79)
// ===========================================================================
const bugbearPowers = [
  rp({
    race: 'Bugbear',
    name: 'Empunhadura Poderosa (Bugbear)',
    page: 79,
    img: ICONS.combate,
    description:
      '<p>Ao usar uma arma feita para uma categoria de tamanho maior que a sua (por exemplo, uma arma aumentada para uma criatura Pequena ou Média), a penalidade que você sofre nos testes de ataque diminui para −2. Caso receba esta habilidade novamente, a penalidade diminui para 0 e você pode também usar armas de até duas categorias de tamanho maiores que a sua com uma penalidade de −5 nos testes de ataque.</p>'
  }),
  rp({
    race: 'Bugbear',
    name: 'Saborear Pavor',
    page: 79,
    img: P_ICON.auraAterradora,
    description:
      '<p>Você pode usar Força como atributo-chave de Intimidação (em vez de Carisma). Além disso, se estiver em alcance curto de outra criatura <em>abalada</em> ou <em>apavorada</em>, você recebe um bônus em testes de ataque igual à penalidade causada pela condição.</p>'
  }),
  rp({
    race: 'Bugbear',
    name: 'Sentidos de Predador',
    page: 79,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você recebe faro (contra inimigos em alcance curto que não possa ver, não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha) e visão no escuro.</p>'
  })
];

// ===========================================================================
// 2. CENTAURO (p. 105)
// ===========================================================================
const centauroPowers = [
  rp({
    race: 'Centauro',
    name: 'Avantajado',
    page: 105,
    img: P_ICON.forma,
    description: '<p>Seu tamanho é Grande e seu deslocamento é 12m.</p>',
    effects: [
      racialEffect({
        name: 'Avantajado (Deslocamento 12m)',
        img: P_ICON.forma,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 4, value: 12 }],
        description: 'Define o deslocamento terrestre mínimo em 12m.'
      })
    ]
  }),
  rp({
    race: 'Centauro',
    name: 'Cascos',
    execucao: 'free',
    custo: 1,
    page: 105,
    img: P_ICON.cascos,
    description:
      '<p>Você possui uma arma natural de cascos (dano 1d8, crítico x2, impacto). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os cascos.</p>'
  }),
  rp({
    race: 'Centauro',
    name: 'Ginete Natural',
    page: 105,
    img: P_ICON.investida,
    description:
      '<p>Você é considerado montado para efeito de fazer investidas e para benefícios das armas que empunha, e pode escolher o poder <em>Carga de Cavalaria</em> mesmo sem cumprir seus pré-requisitos. Entretanto, não pode se beneficiar de uma montaria e, se estiver carregando um cavaleiro, sofre −2 em testes (além das penalidades de sobrecarga, se houver) e é considerado em condição ruim para lançar magias.</p>'
  }),
  rp({
    race: 'Centauro',
    name: 'Medo de Altura (Centauro)',
    page: 105,
    img: P_ICON.medoAltura,
    description:
      '<p>Se estiver adjacente a uma queda de 3m ou mais (como um buraco ou penhasco), você fica <em>abalado</em>.</p>'
  })
];

// ===========================================================================
// 3. CERATOPS (p. 265)
// ===========================================================================
const ceratopsPowers = [
  rp({
    race: 'Ceratops',
    name: 'Chifres (Ceratops)',
    execucao: 'free',
    custo: 1,
    page: 265,
    img: P_ICON.chifres,
    description:
      '<p>Você possui uma arma natural de chifres (dano 1d8, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os chifres.</p>'
  }),
  rp({
    race: 'Ceratops',
    name: 'Papel Tribal',
    page: 265,
    img: ICONS.destino,
    description:
      '<p>Você é treinado em uma perícia a sua escolha entre Cura, Intimidação, Ofício ou Sobrevivência.</p>'
  }),
  rp({
    race: 'Ceratops',
    name: 'Paquidérmico',
    page: 265,
    img: P_ICON.forma,
    description:
      '<p>Seu tamanho é Grande. Você recebe +1 na Defesa e pode usar Força como atributo-chave de Intimidação (em vez de Carisma).</p>',
    effects: [
      racialEffect({
        name: 'Paquidérmico (+1 Defesa)',
        img: P_ICON.forma,
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: 1 }],
        description: 'Recebe +1 na Defesa.'
      })
    ]
  }),
  rp({
    race: 'Ceratops',
    name: 'Medo de Altura (Ceratops)',
    page: 265,
    img: P_ICON.medoAltura,
    description:
      '<p>Se estiver adjacente a uma queda de 3m ou mais (como um buraco ou penhasco), você fica <em>abalado</em>.</p>'
  })
];

// ===========================================================================
// 4. ELFO-DO-MAR (p. 316)
// ===========================================================================
const elfoDoMarPowers = [
  rp({
    race: 'Elfo-do-mar',
    name: 'Arsenal do Oceano',
    page: 316,
    img: ICONS.tridente,
    description:
      '<p>Você recebe proficiência em arpão, rede e tridente e +2 em testes de ataque com essas armas. Se receber proficiência em uma dessas armas novamente, pode considerá-la uma arma leve.</p>',
    effects: [
      racialEffect({
        name: 'Arsenal do Oceano (+2 ataque: arpão/rede/tridente)',
        img: ICONS.tridente,
        disabled: true,
        changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: 2 }],
        description: 'Ative ao atacar com arpão, rede ou tridente.'
      })
    ]
  }),
  rp({
    race: 'Elfo-do-mar',
    name: 'Cria das Águas',
    page: 316,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você possui deslocamento de natação igual a seu deslocamento em terra e visão na penumbra. Quando dentro d’água, você recebe percepção às cegas e +2 na Defesa, em Furtividade e em Sobrevivência.</p>',
    effects: [
      racialEffect({
        name: 'Cria das Águas (Natação 9m)',
        img: P_ICON.visaoAmpla,
        changes: [{ key: 'system.attributes.movement.swim.base', mode: 4, value: 9 }],
        description: 'Deslocamento de natação igual ao deslocamento terrestre (9m padrão).'
      }),
      racialEffect({
        name: 'Cria das Águas (Dentro d’água: +2 Def/Furt/Sobr)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: 2 },
          { key: 'system.pericias.furt.outros', mode: 2, value: 2 },
          { key: 'system.pericias.sobr.outros', mode: 2, value: 2 }
        ],
        description: 'Ative quando estiver dentro d’água: +2 na Defesa, Furtividade e Sobrevivência.'
      })
    ]
  }),
  rp({
    race: 'Elfo-do-mar',
    name: 'Dependência de Água',
    page: 316,
    img: P_ICON.vulnerabilidade,
    description:
      '<p>Se permanecer mais de um dia sem contato com água, você não recupera PM com descanso até voltar para a água (ou, pelo menos, tomar um bom banho!).</p>'
  })
];

// ===========================================================================
// 5. FINNTROLL (p. 339)
// ===========================================================================
const finntrollPowers = [
  rp({
    race: 'Finntroll',
    name: 'Corpo Vegetal',
    page: 339,
    img: P_ICON.vozNatureza,
    description:
      '<p>Você é uma criatura do tipo monstro e recebe natureza vegetal e visão no escuro.</p>'
  }),
  rp({
    race: 'Finntroll',
    name: 'Presença Arcana',
    page: 339,
    img: P_ICON.resistenciaMagia,
    description:
      '<p>Você recebe +2 em Misticismo e resistência a magia +2.</p>',
    effects: [
      racialEffect({
        name: 'Presença Arcana (+2 Misticismo)',
        img: P_ICON.resistenciaMagia,
        changes: [{ key: 'system.pericias.mist.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Misticismo (e resistência a magia +2).'
      })
    ]
  }),
  rp({
    race: 'Finntroll',
    name: 'Regeneração Vegetal',
    execucao: 'free',
    custo: 1,
    page: 339,
    img: ICONS.natureza,
    description:
      '<p>Uma vez por rodada, você pode gastar 1 PM para recuperar 5 PV. Esta habilidade não cura dano de ácido ou fogo.</p>'
  }),
  rp({
    race: 'Finntroll',
    name: 'Intolerância a Luz',
    page: 339,
    img: P_ICON.sensibilidadeLuz,
    description:
      '<p>Você recebe sensibilidade a luz e, quando exposto à luz do sol ou similar, não consegue ativar sua <em>Regeneração Vegetal</em>.</p>'
  })
];

// ===========================================================================
// 6. GNOLL (p. 115)
// ===========================================================================
const gnollPowers = [
  rp({
    race: 'Gnoll',
    name: 'Faro (Gnoll)',
    page: 115,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  rp({
    race: 'Gnoll',
    name: 'Mordida (Gnoll)',
    execucao: 'free',
    custo: 1,
    page: 115,
    img: P_ICON.mordida,
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</p>'
  }),
  rp({
    race: 'Gnoll',
    name: 'Oportunista',
    page: 115,
    img: P_ICON.taticasAlcateia,
    description:
      '<p>Você recebe +2 nas rolagens de dano contra criaturas que tenham sofrido dano de outras criaturas desde seu último turno.</p>'
  }),
  rp({
    race: 'Gnoll',
    name: 'Rendição',
    page: 115,
    img: ICONS.destino,
    description:
      '<p>Quando um inimigo se rende, você recebe 1d4 PM temporários cumulativos. Da mesma forma, quando é reduzido a um quarto de seus PV ou menos, seu instinto é se render. Caso continue lutando, fica <em>alquebrado</em>.</p>'
  })
];

// ===========================================================================
// 7. GOLEM / GOLENS DESPERTOS (pp. 134–135)
// ===========================================================================
const golemPowers = [
  rp({
    race: 'Golem',
    name: 'Chassi',
    page: 134,
    img: P_ICON.forma,
    description:
      '<p>Você leva um dia para vestir ou remover uma armadura (pois precisa acoplar as peças dela a seu chassi). Entretanto, por ser acoplada, sua armadura não conta no limite de itens que você pode usar (mas você só pode usar uma armadura). Escolha um material para seu chassi: Barro, Bronze, Carne, Espelhos, Ferro, Gelo Eterno, Pedra ou Sucata (ou Mashin, p. 160).</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Criatura Artificial',
    page: 134,
    img: R_ICON.golem,
    description:
      '<p>Você é uma criatura do tipo construto. Recebe visão no escuro e imunidade a cansaço, efeitos metabólicos e veneno. Não precisa respirar, alimentar-se ou dormir, mas não se beneficia de cura mundana e de itens da categoria alimentação. Precisa ficar inerte por 8 horas por dia para recarregar sua fonte de energia (não afetado por condições boas ou ruins de descanso). A perícia Cura não funciona em você, mas Ofício (artesão) pode ser usada no lugar dela.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Fonte de Energia',
    page: 135,
    img: ICONS.essencia,
    description:
      '<p>Escolha sua fonte de energia entre Alquímica, Elemental, Sagrada ou Vapor.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Propósito de Criação',
    page: 135,
    img: ICONS.destino,
    description:
      '<p>Você foi construído “pronto” para um propósito específico e não teve uma infância. Você não tem direito a escolher uma origem, mas recebe um poder geral a sua escolha.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Tamanho (Golem)',
    page: 135,
    img: P_ICON.forma,
    description:
      '<p>Escolha seu tamanho entre Pequeno (Des +1), Médio (sem ajustes) ou Grande (Des −1).</p>'
  }),
  // 8 Chassis (ActiveEffects disabled: true — jogador ativa apenas o escolhido)
  rp({
    race: 'Golem',
    name: 'Chassi: Barro',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>Constituição +2. Seu deslocamento não é afetado por terreno difícil e você passa automaticamente em testes de Acrobacia para passar por espaços apertados. Se permanecer mais de um dia sem contato com água, você não recupera PM com descanso até voltar para a água.</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Barro (+2 Con)',
        img: R_ICON.golem,
        disabled: true,
        changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: 2 }],
        description: 'Ative se escolheu Chassi: Barro.'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Bronze',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>+1 em dois atributos. Seu deslocamento não é reduzido por armaduras pesadas ou excesso de carga. Sua armadura não é acoplada ao seu corpo; você pode removê-la e colocá-la no tempo normal, mas ela conta em seu limite de itens vestidos.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Carne',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>Constituição +2, Força +1, Carisma −1. Seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Você recebe imunidade a metamorfose e trevas, mas não pode escolher elemental (água ou fogo) ou vapor como sua fonte de energia, e dano mágico de fogo e frio o deixa <em>lento</em> por 1d4 rodadas.</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Carne (+2 Con, +1 For, −1 Car, Desl. 6m)',
        img: R_ICON.golem,
        disabled: true,
        changes: [
          { key: 'system.atributos.con.bonus', mode: 2, value: 2 },
          { key: 'system.atributos.for.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.car.bonus', mode: 2, value: -1 },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: 6 }
        ],
        description: 'Ative se escolheu Chassi: Carne.'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Espelhos',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    execucao: 'reaction',
    custo: 1,
    description:
      '<p>Carisma +2, Sabedoria +1, Constituição −1. Quando uma criatura em alcance curto usa uma habilidade de classe que você possa ver, você pode gastar 1 PM para copiar essa habilidade. Até o fim do seu próximo turno, você pode usá-la como uma habilidade de raça (se ela usar um atributo para algo, use seu Carisma). Se copiar outra habilidade, você perde a anterior.</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Espelhos (+2 Car, +1 Sab, −1 Con)',
        img: R_ICON.golem,
        disabled: true,
        changes: [
          { key: 'system.atributos.car.bonus', mode: 2, value: 2 },
          { key: 'system.atributos.sab.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.con.bonus', mode: 2, value: -1 }
        ],
        description: 'Ative se escolheu Chassi: Espelhos.'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Ferro',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>Força +1 e Constituição +1. Seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Você recebe +2 na Defesa, mas possui penalidade de armadura −2.</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Ferro (+1 For, +1 Con, +2 Defesa, Desl. 6m)',
        img: R_ICON.golem,
        disabled: true,
        changes: [
          { key: 'system.atributos.for.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.con.bonus', mode: 2, value: 1 },
          { key: 'system.attributes.defesa.outros', mode: 2, value: 2 },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: 6 }
        ],
        description: 'Ative se escolheu Chassi: Ferro (aplique penalidade de armadura −2 manualmente se necessário).'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Gelo Eterno',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>Constituição +2. Seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Você recebe imunidade a frio e redução de fogo 10, mas não pode escolher elemental (fogo) ou vapor como sua fonte de energia.</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Gelo Eterno (+2 Con, RD Fogo 10, Desl. 6m)',
        img: R_ICON.golem,
        disabled: true,
        changes: [
          { key: 'system.atributos.con.bonus', mode: 2, value: 2 },
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: 10 },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: 6 }
        ],
        description: 'Ative se escolheu Chassi: Gelo Eterno.'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Pedra',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>Constituição +2. Você não pode correr e seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Você recebe redução de corte, fogo e perfuração 5.</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Pedra (+2 Con, RD Corte/Fogo/Perf 5, Desl. 6m)',
        img: R_ICON.golem,
        disabled: true,
        changes: [
          { key: 'system.atributos.con.bonus', mode: 2, value: 2 },
          { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: 5 },
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: 5 },
          { key: 'system.tracos.resistencias.perfuracao.bonus', mode: 2, value: 5 },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: 6 }
        ],
        description: 'Ative se escolheu Chassi: Pedra.'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Chassi: Sucata',
    page: 134,
    img: R_ICON.golem,
    tags: ['Chassi'],
    description:
      '<p>Força +1 e Constituição +1. Seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Quando recebe cuidados prolongados com a perícia Ofício (artesão), sua recuperação de PV aumenta em +2 por nível nesse dia (em vez de +1).</p>',
    effects: [
      racialEffect({
        name: 'Chassi: Sucata (+1 For, +1 Con, Desl. 6m)',
        img: R_ICON.golem,
        disabled: true,
        changes: [
          { key: 'system.atributos.for.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.con.bonus', mode: 2, value: 1 },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: 6 }
        ],
        description: 'Ative se escolheu Chassi: Sucata.'
      })
    ]
  }),
  // 4 Fontes de Energia
  rp({
    race: 'Golem',
    name: 'Fonte de Energia: Alquímica',
    page: 135,
    img: ICONS.pocao,
    tags: ['Fonte de Energia'],
    execucao: 'action',
    description:
      '<p>Uma mistura alquímica gera a energia necessária à sua vida. Você pode gastar uma ação padrão para ingerir um item alquímico qualquer; se fizer isso, recupera 1 PM.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Fonte de Energia: Elemental',
    page: 135,
    img: ICONS.essencia,
    tags: ['Fonte de Energia'],
    description:
      '<p>Você possui um espírito elemental preso em seu corpo. Escolha entre água (frio), ar (eletricidade), fogo (fogo) e terra (ácido). Você é imune a dano desse tipo. Se fosse sofrer dano mágico deste tipo, em vez disso cura PV em quantidade igual à metade do dano.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Fonte de Energia: Sagrada',
    page: 135,
    img: ICONS.simbolo,
    tags: ['Fonte de Energia'],
    description:
      '<p>Você foi animado por um texto ou símbolo sagrado depositado em seu corpo. Você pode lançar uma magia divina de 1º círculo a sua escolha (atributo-chave Sabedoria). Caso aprenda novamente essa magia, seu custo diminui em −1 PM. Alguém treinado em Religião pode trocar essa magia com um ritual de um dia e o gasto de um pergaminho mágico com outra magia de 1º círculo.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Fonte de Energia: Vapor',
    page: 135,
    img: P_ICON.soproGas,
    tags: ['Fonte de Energia'],
    execucao: 'action',
    description:
      '<p>Seu corpo é movido por vapor e engrenagens. Você é imune a dano de fogo; se fosse sofrer dano desse tipo, em vez disso seu deslocamento aumenta em 4,5m por 1 rodada. Entretanto, dano de frio deixa-o <em>lento</em> por 1 rodada. Você pode gastar uma ação padrão e PM para soprar um jato de vapor escaldante em um cone de 4,5m: criaturas na área sofrem 1d6 pontos de dano de fogo por PM gasto e ficam <em>em chamas</em> (Ref CD Con reduz à metade e evita a condição).</p>'
  }),
  // 3 Tamanhos
  rp({
    race: 'Golem',
    name: 'Tamanho: Pequeno (Golem)',
    page: 135,
    img: P_ICON.forma,
    tags: ['Tamanho'],
    description: '<p>Seu tamanho é Pequeno e você recebe Destreza +1.</p>',
    effects: [
      racialEffect({
        name: 'Tamanho: Pequeno (+1 Des)',
        img: P_ICON.forma,
        disabled: true,
        changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Tamanho: Pequeno.'
      })
    ]
  }),
  rp({
    race: 'Golem',
    name: 'Tamanho: Médio (Golem)',
    page: 135,
    img: P_ICON.forma,
    tags: ['Tamanho'],
    description: '<p>Seu tamanho é Médio, sem ajustes adicionais de atributo.</p>'
  }),
  rp({
    race: 'Golem',
    name: 'Tamanho: Grande (Golem)',
    page: 135,
    img: P_ICON.forma,
    tags: ['Tamanho'],
    description: '<p>Seu tamanho é Grande e você sofre Destreza −1.</p>',
    effects: [
      racialEffect({
        name: 'Tamanho: Grande (−1 Des)',
        img: P_ICON.forma,
        disabled: true,
        changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: -1 }],
        description: 'Ative se escolheu Tamanho: Grande.'
      })
    ]
  })
];

// ===========================================================================
// 8. HARPIA (p. 201)
// ===========================================================================
const harpiaPowers = [
  rp({
    race: 'Harpia',
    name: 'Asas de Abutre',
    execucao: 'free',
    custo: 1,
    page: 201,
    img: P_ICON.asas,
    description:
      '<p>Você possui asas no lugar dos braços e das mãos. Você pode pairar a 1,5m do chão com deslocamento 12m, ignorando terreno difícil e sendo imune a dano por queda (a menos que esteja inconsciente). Se não estiver usando armadura pesada, pode gastar 1 PM por rodada para voar com deslocamento de 12m.</p>'
  }),
  rp({
    race: 'Harpia',
    name: 'Cria de Masmorra',
    page: 201,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você é uma criatura do tipo monstro e recebe visão no escuro e +2 em Intimidação e Sobrevivência.</p>',
    effects: [
      racialEffect({
        name: 'Cria de Masmorra (+2 Intimidação e Sobrevivência)',
        img: P_ICON.visaoAmpla,
        changes: [
          { key: 'system.pericias.inti.outros', mode: 2, value: 2 },
          { key: 'system.pericias.sobr.outros', mode: 2, value: 2 }
        ],
        description: 'Recebe +2 em Intimidação e Sobrevivência.'
      })
    ]
  }),
  rp({
    race: 'Harpia',
    name: 'Grito Aterrorizante',
    execucao: 'action',
    custo: 1,
    page: 201,
    img: P_ICON.gritador,
    description:
      '<p>Você pode gastar uma ação padrão e 1 PM para emitir um grito estridente. Criaturas em alcance curto ficam <em>abaladas</em> (Von CD Car evita).</p>'
  }),
  rp({
    race: 'Harpia',
    name: 'Pés Rapinantes (Harpia)',
    execucao: 'free',
    custo: 1,
    page: 201,
    img: P_ICON.garras,
    description:
      '<p>Seus pés podem ser usados como mãos ou como duas armas naturais de garras (dano 1d6 cada, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com uma arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com uma das garras, desde que esteja livre e não tenha sido usada para atacar neste turno. Alternativamente, pode usá-las com habilidades que exijam uma arma secundária (como <em>Estilo de Duas Armas</em>).</p>'
  })
];

// ===========================================================================
// 9. HOBGOBLIN (p. 84)
// ===========================================================================
const hobgoblinPowers = [
  rp({
    race: 'Hobgoblin',
    name: 'Arte da Guerra',
    page: 84,
    img: ICONS.combate,
    description:
      '<p>Você é treinado em Guerra e recebe proficiência em armas marciais. Se receber essa proficiência novamente, recebe +2 em rolagens de dano com essas armas.</p>'
  }),
  rp({
    race: 'Hobgoblin',
    name: 'Metalurgia Hobgoblin',
    page: 84,
    img: ICONS.ferramenta,
    description:
      '<p>Você recebe +2 em Ofício (armeiro) e, se for treinado nesta perícia, pode fabricar armas e armaduras superiores com uma melhoria. Se aprender a fabricar itens superiores desses tipos por outra habilidade, gasta apenas ¼ do preço das melhorias que aplica nesses itens (em vez de ⅓).</p>',
    effects: [
      racialEffect({
        name: 'Metalurgia Hobgoblin (+2 Ofício Armeiro)',
        img: ICONS.ferramenta,
        changes: [{ key: 'system.pericias.arme.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Ofício (armeiro).'
      })
    ]
  }),
  rp({
    race: 'Hobgoblin',
    name: 'Táticas de Guerrilha',
    page: 84,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você recebe visão no escuro e +2 em Furtividade.</p>',
    effects: [
      racialEffect({
        name: 'Táticas de Guerrilha (+2 Furtividade)',
        img: P_ICON.visaoAmpla,
        changes: [{ key: 'system.pericias.furt.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Furtividade.'
      })
    ]
  })
];

// ===========================================================================
// 10. KALLYANACH (p. 151)
// ===========================================================================
const kallyanachPowers = [
  rp({
    race: 'Kallyanach',
    name: 'Herança Dracônica',
    page: 151,
    img: P_ICON.imunidadeDraconica,
    description:
      '<p>Você é uma criatura do tipo monstro e recebe redução 5 contra um tipo de dano a sua escolha entre ácido, eletricidade, fogo, frio, luz ou trevas.</p>'
  }),
  rp({
    race: 'Kallyanach',
    name: 'Bênção de Kallyadranoch',
    page: 151,
    img: ICONS.dragoes,
    description:
      '<p>Escolha dois poderes entre Armamento Kallyanach, Asas Dracônicas, Escamas Elementais, Prática Arcana, Sentidos Dracônicos e Sopro de Dragão. Uma vez por patamar, você pode escolher uma bênção no lugar de um poder de classe.</p><p><strong>Feiticeiros Dracônicos:</strong> Um kallyanach feiticeiro da linhagem dracônica pode escolher Carisma como atributo-chave de seu Sopro de Dragão e das magias recebidas por Prática Arcana; seu Sopro conta como magia de feiticeiro.</p>'
  }),
  rp({
    race: 'Kallyanach',
    name: 'Armamento Kallyanach',
    execucao: 'free',
    custo: 1,
    page: 151,
    img: P_ICON.chifres,
    tags: ['Bênção de Kallyadranoch'],
    description:
      '<p>Você possui uma arma natural (dano 1d6, crítico x2) escolhida entre cauda (impacto), chifres (perfuração) ou mordida (perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com essa arma.</p>'
  }),
  rp({
    race: 'Kallyanach',
    name: 'Asas Dracônicas',
    execucao: 'free',
    custo: 1,
    page: 151,
    img: P_ICON.asas,
    tags: ['Bênção de Kallyadranoch'],
    description:
      '<p>Você pode gastar 1 PM por rodada para voar com deslocamento de 9m. Enquanto estiver voando desta forma, você fica <em>vulnerável</em>.</p>'
  }),
  rp({
    race: 'Kallyanach',
    name: 'Escamas Elementais',
    page: 151,
    img: P_ICON.imunidadeDraconica,
    tags: ['Bênção de Kallyadranoch'],
    description:
      '<p>Sua pele é recoberta de escamas resistentes e brilhantes, que fornecem +2 na Defesa e aumentam a RD de sua <em>Herança Dracônica</em> para 10.</p>',
    effects: [
      racialEffect({
        name: 'Escamas Elementais (+2 Defesa)',
        img: P_ICON.imunidadeDraconica,
        disabled: true,
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: 2 }],
        description: 'Ative se escolheu a bênção Escamas Elementais (+2 na Defesa e RD elemental da Herança sobe para 10).'
      })
    ]
  }),
  rp({
    race: 'Kallyanach',
    name: 'Prática Arcana',
    page: 151,
    img: P_ICON.magiaDraconica,
    tags: ['Bênção de Kallyadranoch'],
    description:
      '<p>Escolha uma magia arcana de 1º círculo que cause dano do mesmo tipo de sua <em>Herança Dracônica</em>. Você pode lançar essa magia (atributo-chave Inteligência; ou Carisma se for feiticeiro dracônico). Caso aprenda novamente essa magia, seu custo diminui em −1 PM. Pode ser escolhida mais de uma vez para outras magias.</p>'
  }),
  rp({
    race: 'Kallyanach',
    name: 'Sentidos Dracônicos',
    page: 151,
    img: P_ICON.visaoAmpla,
    tags: ['Bênção de Kallyadranoch'],
    description:
      '<p>Seus sentidos são impregnados com poder dracônico. Você recebe faro e visão no escuro.</p>'
  }),
  rp({
    race: 'Kallyanach',
    name: 'Sopro de Dragão',
    execucao: 'action',
    custo: 1,
    page: 151,
    img: P_ICON.sopro,
    tags: ['Bênção de Kallyadranoch'],
    description:
      '<p>Você pode gastar uma ação padrão e 1 PM para soprar um cone de 6m que causa 1d12 pontos de dano do tipo de sua <em>Herança Dracônica</em> (Ref CD Constituição reduz à metade; feiticeiros dracônicos podem usar Carisma). A cada quatro níveis após o 1º, você pode gastar +1 PM para aumentar o dano do sopro em +1d12.</p>'
  })
];

// ===========================================================================
// 11. KAIJIN (p. 157)
// ===========================================================================
const kaijinPowers = [
  rp({
    race: 'Kaijin',
    name: 'Couraça Rubra',
    page: 157,
    img: ICONS.carapacaDemoniaca,
    description:
      '<p>Você recebe redução de dano 2. Sua couraça conta como um poder da Tormenta, exceto para perda de Carisma.</p>',
    effects: [
      racialEffect({
        name: 'Couraça Rubra (RD 2)',
        img: ICONS.carapacaDemoniaca,
        changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: 2 }],
        description: 'Recebe redução de dano 2.'
      })
    ]
  }),
  rp({
    race: 'Kaijin',
    name: 'Cria da Tormenta',
    page: 157,
    img: P_ICON.imunidadeAberrante,
    description:
      '<p>Você é uma criatura do tipo monstro e recebe +5 em testes de resistência contra efeitos causados por lefeu e pela Tormenta. Além disso, efeitos da Tormenta que não afetem lefou também não afetam você.</p>'
  }),
  rp({
    race: 'Kaijin',
    name: 'Disforme',
    page: 157,
    img: P_ICON.insanidadeTormenta,
    description:
      '<p>Por sua anatomia anômala, você não pode empunhar nem vestir itens, a menos que sejam mágicos ou especialmente adaptados para você (o que demora um dia e custa 50% do preço do item, sem contar melhorias). Seus itens iniciais, e aqueles recebidos por sua origem ou habilidades, são adaptados para você. Esta habilidade conta como um poder da Tormenta, exceto para perda de Carisma.</p>'
  }),
  rp({
    race: 'Kaijin',
    name: 'Terror Vivo',
    page: 157,
    img: ICONS.tormenta,
    description:
      '<p>Você pode usar Força como atributo-chave de Intimidação (em vez de Carisma) e recebe um poder da Tormenta a sua escolha, que não conta para perda de Carisma.</p>'
  })
];

// ===========================================================================
// 12. KAPPA (p. 158)
// ===========================================================================
const kappaPowers = [
  rp({
    race: 'Kappa',
    name: 'Alma da Água',
    page: 158,
    img: R_ICON.sereia,
    description:
      '<p>Você é uma criatura do tipo espírito e tem deslocamento de natação igual ao seu deslocamento terrestre.</p>',
    effects: [
      racialEffect({
        name: 'Alma da Água (Natação 9m)',
        img: R_ICON.sereia,
        changes: [{ key: 'system.attributes.movement.swim.base', mode: 4, value: 9 }],
        description: 'Deslocamento de natação igual ao deslocamento terrestre (9m padrão).'
      })
    ]
  }),
  rp({
    race: 'Kappa',
    name: 'Carapaça Kappa',
    page: 158,
    img: ICONS.escudoPesado,
    description:
      '<p>Você não pode ser flanqueado e recebe cobertura leve se estiver submerso ou caído. Você soma sua Constituição na Defesa, limitado pelo seu nível, mas apenas se não estiver usando armaduras pesadas (se já faz isso, como pela habilidade <em>Casca Grossa</em>, em vez disso você recebe +2 na Defesa).</p>'
  }),
  rp({
    race: 'Kappa',
    name: 'Cura das Águas',
    execucao: 'action',
    page: 158,
    img: ICONS.balsamo,
    description:
      '<p>Você pode lançar a magia <em>Curar Ferimentos</em> (atributo-chave Sabedoria). Caso aprenda novamente essa magia, seu custo diminui em −1 PM. Você não pode usar esta habilidade se a água de sua cabeça estiver derramada.</p>'
  }),
  rp({
    race: 'Kappa',
    name: 'Tigela D’água',
    page: 158,
    img: P_ICON.vulnerabilidade,
    description:
      '<p>Sempre que falhar por 5 ou mais em um teste para evitar ser agarrado, derrubado ou empurrado, você derrama a água de sua cabeça. Você fica <em>enjoado</em> até encher a tigela novamente (o que exige uma fonte de água e uma ação padrão).</p>'
  })
];

// ===========================================================================
// 13. KOBOLDS (pp. 182–183)
// ===========================================================================
const koboldsPowers = [
  rp({
    race: 'Kobolds',
    name: 'Ajuntamento Escamoso',
    page: 183,
    img: P_ICON.forma,
    description:
      '<p>Embora sejam um grupo de kobolds, para todos os efeitos vocês são uma única criatura Média com dois braços. Entretanto, contam como Pequenos para efeitos dos espaços por onde podem passar e, quando fazem um teste de resistência contra um efeito que afeta apenas uma criatura e não causa dano, rolam dois dados e usam o melhor resultado. Por fim, têm vulnerabilidade a dano de área.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Praga Monstruosa',
    page: 183,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Vocês são criaturas do tipo monstro e recebem visão no escuro e +2 em Sobrevivência.</p>',
    effects: [
      racialEffect({
        name: 'Praga Monstruosa (+2 Sobrevivência)',
        img: P_ICON.visaoAmpla,
        changes: [{ key: 'system.pericias.sobr.outros', mode: 2, value: 2 }],
        description: 'Recebem +2 em Sobrevivência.'
      })
    ]
  }),
  rp({
    race: 'Kobolds',
    name: 'Sensibilidade a Luz (Kobolds)',
    page: 183,
    img: P_ICON.sensibilidadeLuz,
    description:
      '<p>Quando expostos à luz do sol ou similar, vocês ficam <em>ofuscados</em>.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Talentos do Bando',
    page: 183,
    img: P_ICON.goblinsConsertadores,
    description:
      '<p>Escolham dois dos dez Talentos do Bando (Amontoados, Armadilha Terrível, Diferentão, Ex-Familiar, O Ousado, Os do Fundo, Organizadinhos, Pestes Oportunistas, Somos Explosivos ou Tática de Enxame). Uma vez por patamar, podem escolher outro desses poderes no lugar de um poder de classe.</p>'
  }),
  // 10 Talentos do Bando
  rp({
    race: 'Kobolds',
    name: 'Amontoados',
    page: 183,
    img: P_ICON.forma,
    tags: ['Talentos do Bando'],
    description:
      '<p>Vocês são considerados uma criatura Grande para efeitos de espaço ocupado e modificadores de manobras de combate. Além disso, podem se organizar em qualquer forma equivalente a quatro cubos de 1,5m, desde que cada um tenha pelo menos um lado adjacente a outro. Efeitos que aumentem seu tamanho se acumulam (9 cubos de 1,5m para Enorme e 9 cubos de 3m para Colossal). Podem mudar de configuração sempre que fizerem uma ação de movimento para se deslocar.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Armadilha Terrível',
    page: 183,
    img: ICONS.bomba,
    tags: ['Talentos do Bando'],
    description:
      '<p>Escolham uma magia de 1º círculo que tenha como alvo uma criatura ou efeito em área e que cause dano ou um efeito negativo (como uma condição ou penalidade). Vocês possuem uma armadilha portátil com essa magia, usando as regras de engenhocas (<em>Tormenta20</em>, p. 70), mas acionada com Sobrevivência e tendo Sabedoria como atributo-chave. Pode ser escolhida mais de uma vez para magias diferentes.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Diferentão',
    page: 183,
    img: ICONS.destino,
    tags: ['Talentos do Bando'],
    description:
      '<p>Escolham um poder de outra classe cujos requisitos vocês cumpram. Vocês recebem o poder escolhido; para efeitos de nível na classe desse poder, considerem seu nível de personagem −4.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Ex-Familiar',
    page: 183,
    img: ICONS.magiaPoder,
    tags: ['Talentos do Bando'],
    description:
      '<p>Vocês recebem +2 PM e os benefícios de um tipo de familiar, escolhidos entre os familiares básicos de arcanista (<em>Tormenta20</em>, p. 38). Se não tiverem um atributo-chave para conjuração, usam Carisma para esta habilidade.</p>',
    effects: [
      racialEffect({
        name: 'Ex-Familiar (+2 PM)',
        img: ICONS.magiaPoder,
        disabled: true,
        changes: [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: 2 }],
        description: 'Ative se escolheu o talento Ex-Familiar (+2 PM).'
      })
    ]
  }),
  rp({
    race: 'Kobolds',
    name: 'O Ousado',
    execucao: 'move',
    custo: 1,
    page: 183,
    img: ICONS.combate,
    tags: ['Talentos do Bando'],
    description:
      '<p>Uma vez por cena, vocês podem gastar 1 PM e uma ação de movimento para que um membro do bando se afaste e aja sozinho. Ele age a partir da sua próxima rodada, tem deslocamento 9m e pode gastar uma ação padrão para causar 2d4 pontos de dano de corte em uma criatura adjacente (+1 passo em cada dado por patamar além de iniciante). Ele é Pequeno, tem 1 PV e retorna ao bando quando “morto” ou ao fim da cena.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Os do Fundo',
    execucao: 'free',
    custo: 1,
    page: 183,
    img: P_ICON.terceiroBraco,
    requisitos: 'Organizadinhos.',
    tags: ['Talentos do Bando'],
    description:
      '<p>Vocês conseguem formar o equivalente a um terceiro braço, que pode empunhar um objeto (mas não concede ações extras). Se usarem-no para empunhar uma arma leve, uma vez por rodada, quando usam a ação agredir para atacar com outra arma, podem gastar 1 PM para fazer um ataque corpo a corpo extra com essa arma.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Organizadinhos',
    page: 183,
    img: ICONS.mochila,
    tags: ['Talentos do Bando'],
    description:
      '<p>Vocês podem usar Destreza para estabelecer seu limite de carga (em vez de Força) e podem se beneficiar de um item vestido adicional.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Pestes Oportunistas',
    page: 183,
    img: P_ICON.dilacerar,
    tags: ['Talentos do Bando'],
    description:
      '<p>Uma vez por rodada, quando causam dano em uma criatura que já sofreu dano nessa rodada, vocês causam +1d6 pontos de dano do mesmo tipo. A cada patamar além de iniciante, esse dano extra aumenta em um passo.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Somos Explosivos',
    execucao: 'full',
    custo: 1,
    page: 183,
    img: ICONS.bomba,
    tags: ['Talentos do Bando'],
    description:
      '<p>Vocês podem gastar uma ação completa, 1 PM e uma quantidade de PV (limitado pelo seu nível) para arremessar um kobold explosivo em um ponto em alcance curto. Criaturas a até 3m desse ponto sofrem 1d6 pontos de dano de impacto por PV gasto (Ref CD Des reduz à metade). Sempre que rolar o valor máximo em um dos dados de dano, o dano aumenta em +1d6.</p>'
  }),
  rp({
    race: 'Kobolds',
    name: 'Tática de Enxame',
    execucao: 'free',
    custo: 2,
    page: 183,
    img: P_ICON.taticasAlcateia,
    requisitos: 'Amontoados.',
    tags: ['Talentos do Bando'],
    description:
      '<p>Vocês podem gastar 2 PM para assumir uma forma de enxame com duração sustentada. Podem ocupar o espaço de inimigos, são imunes a manobras de combate e sofrem metade do dano de armas, mas não podem realizar ações que exijam coordenação e concentração (como Furtividade ou lançar magias). Criaturas em seu espaço estão em condição ruim para lançar magias.</p>'
  })
];

// ===========================================================================
// 14. MASHIN (pp. 160–161) — Chassi especial de Golem + 10 Maravilhas Mecânicas
// ===========================================================================
const mashinPowers = [
  rp({
    race: 'Mashin',
    name: 'Mashin (Chassi)',
    page: 160,
    img: R_ICON.golem,
    description:
      '<p>Mashins são golens especiais criados com técnicas tamuranianas. Como chassi para personagem golem (p. 134): +1 em dois atributos a sua escolha, você se torna treinado em duas perícias a sua escolha e pode substituir uma dessas perícias por uma <em>Maravilha Mecânica</em>. Entretanto, você é sempre Médio.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Maravilha Mecânica',
    page: 160,
    img: ICONS.ferramenta,
    description:
      '<p>Se escolher uma maravilha mecânica, você recebe um dos dez poderes mecânicos (Adaptação Elemental, Arma Acoplada, Arma Elemental, Auxílio de Mira, Caminho da Perfeição, Canalizar Reparos, Canhão Energético, Dínamo de Mana, Pernas Aprimoradas ou Reservatório Alquímico). Uma vez por patamar, você pode escolher uma maravilha mecânica no lugar de um poder de classe.</p>'
  }),
  // 10 Maravilhas Mecânicas
  rp({
    race: 'Mashin',
    name: 'Adaptação Elemental',
    execucao: 'reaction',
    custo: 2,
    page: 160,
    img: P_ICON.imunidadeDraconica,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Quando sofre dano de ácido, eletricidade, fogo, frio, luz ou trevas, você pode gastar 2 PM para receber redução 10 contra esse tipo de dano até o fim da cena.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Arma Acoplada',
    page: 160,
    img: ICONS.espadaLonga,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Você possui uma arma acoplada ao seu corpo. Ela fica recolhida em um compartimento e não pode ser desarmada, e você conta como se tivesse <em>Saque Rápido</em> para usá-la. Um personagem treinado em Ofício (artesão) pode substituir essa arma com uma hora de trabalho e o gasto de T$ 100.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Arma Elemental',
    execucao: 'move',
    custo: 2,
    page: 160,
    img: ICONS.magiaFogo,
    requisitos: 'Fonte de Energia (elemental).',
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Você pode gastar uma ação de movimento e 2 PM para fazer uma arma que esteja empunhando causar +1d6 pontos de dano do tipo de sua fonte elemental até o fim da cena.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Auxílio de Mira',
    execucao: 'free',
    custo: 1,
    page: 160,
    img: P_ICON.visaoAmpla,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Quando faz um ataque à distância, você pode pagar 1 PM para aumentar em +2 a margem de ameaça desse ataque.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Caminho da Perfeição',
    page: 160,
    img: ICONS.destino,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Escolha uma de suas perícias treinadas. Você recebe +2 nessa perícia.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Canalizar Reparos',
    execucao: 'full',
    page: 160,
    img: ICONS.essencia,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Como uma ação completa, você pode gastar pontos de mana para recuperar pontos de vida, à taxa de 5 PV por PM.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Canhão Energético',
    execucao: 'move',
    custo: 1,
    page: 160,
    img: ICONS.pistola,
    requisitos: 'Arma Acoplada.',
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Se sua arma acoplada for uma arma de fogo, você pode gastar uma ação de movimento e 1 PM para energizá-la. Até o fim da cena, seu próximo ataque com ela causa +1 dado de dano do mesmo tipo. Múltiplos usos deste poder são cumulativos (limitado por sua Constituição).</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Dínamo de Mana',
    execucao: 'move',
    page: 161,
    img: ICONS.essencia,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Escolha uma de suas habilidades com um custo em PM. Você pode gastar uma ação de movimento para canalizar seu mana; até o fim do seu turno, o custo do próximo uso da habilidade escolhida é reduzido em −1 PM. Um personagem treinado em Ofício (artesão) pode substituir essa habilidade com uma hora de trabalho e o gasto de T$ 100.</p>'
  }),
  rp({
    race: 'Mashin',
    name: 'Pernas Aprimoradas',
    execucao: 'free',
    custo: 2,
    page: 161,
    img: P_ICON.investida,
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Você pode gastar 2 PM para receber +6m em seu deslocamento e +5 em Atletismo até o fim da cena.</p>',
    effects: [
      racialEffect({
        name: 'Pernas Aprimoradas (+6m Desl., +5 Atletismo)',
        img: P_ICON.investida,
        disabled: true,
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 2, value: 6 },
          { key: 'system.pericias.atle.outros', mode: 2, value: 5 }
        ],
        description: 'Ative quando gastar 2 PM: +6m no deslocamento e +5 em Atletismo até o fim da cena.'
      })
    ]
  }),
  rp({
    race: 'Mashin',
    name: 'Reservatório Alquímico',
    page: 161,
    img: ICONS.pocao,
    requisitos: 'Fonte de Energia (alquímica).',
    tags: ['Maravilha Mecânica'],
    description:
      '<p>Você possui um reservatório em seu corpo que pode armazenar até duas doses de preparados alquímicos. Uma vez por rodada, você pode usar um desses preparados ou consumi-lo para sua fonte de energia. Carregar seu reservatório exige uma ação completa e o gasto dos itens desejados.</p>'
  })
];

// ===========================================================================
// 15. MEIO-ORC (p. 31)
// ===========================================================================
const meioOrcPowers = [
  rp({
    race: 'Meio-orc',
    name: 'Adaptável',
    page: 31,
    img: ICONS.destino,
    description:
      '<p>Você recebe +2 em Intimidação e se torna treinado em uma perícia a sua escolha.</p>',
    effects: [
      racialEffect({
        name: 'Adaptável (+2 Intimidação)',
        img: ICONS.destino,
        changes: [{ key: 'system.pericias.inti.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Intimidação.'
      })
    ]
  }),
  rp({
    race: 'Meio-orc',
    name: 'Criatura das Profundezas',
    page: 31,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você recebe visão no escuro e +2 em testes de Percepção e Sobrevivência realizados no subterrâneo.</p>'
  }),
  rp({
    race: 'Meio-orc',
    name: 'Sangue Orc',
    page: 31,
    img: ICONS.combate,
    description:
      '<p>Você recebe +1 em rolagens de dano com armas corpo a corpo e de arremesso e é considerado um orc para efeitos relacionados a raça.</p>',
    effects: [
      racialEffect({
        name: 'Sangue Orc (+1 dano corpo a corpo)',
        img: ICONS.combate,
        disabled: false,
        changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: 1 }],
        description: '+1 em rolagens de dano com armas corpo a corpo e de arremesso.'
      })
    ]
  })
];

// ===========================================================================
// 16. MINAURO (p. 175)
// ===========================================================================
const minauroPowers = [
  rp({
    race: 'Minauro',
    name: 'Faro (Minauro)',
    page: 175,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  rp({
    race: 'Minauro',
    name: 'Mente Aberta',
    page: 175,
    img: ICONS.destino,
    description:
      '<p>Você recebe +2 em Diplomacia e Investigação.</p>',
    effects: [
      racialEffect({
        name: 'Mente Aberta (+2 Diplomacia e Investigação)',
        img: ICONS.destino,
        changes: [
          { key: 'system.pericias.dipl.outros', mode: 2, value: 2 },
          { key: 'system.pericias.inve.outros', mode: 2, value: 2 }
        ],
        description: 'Recebe +2 em Diplomacia e Investigação.'
      })
    ]
  }),
  rp({
    race: 'Minauro',
    name: 'Plurivalente',
    page: 175,
    img: ICONS.humano || ICONS.destino,
    description:
      '<p>Você recebe um poder geral a sua escolha.</p>'
  })
];

// ===========================================================================
// 17. MOREAU (pp. 303–305) — Base + Todas as 12 Heranças e seus poderes
// ===========================================================================
const moreauPowers = [
  rp({
    race: 'Moreau',
    name: 'Herança (Moreau)',
    page: 303,
    img: ICONS.natureza,
    description:
      '<p>Escolha uma das 12 heranças de Moreau (Coruja, Hiena, Raposa, Serpente, Búfalo, Coelho, Crocodilo, Gato, Leão, Lobo, Morcego ou Urso). Ela representa sua ascendência, concede +1 no atributo da herança (+1 em dois outros atributos a sua escolha) e determina suas demais habilidades de raça. Além disso, você é considerado também um humano para quaisquer fins.</p>'
  }),
  // --- 1. Coruja (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança da Coruja',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Coruja'],
    description:
      '<p>Sabedoria +1, +1 em dois atributos. Concede <em>Espreitador</em>, <em>Garras (Moreau — Coruja)</em> e <em>Sapiência</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança da Coruja (+1 Sab)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança da Coruja.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Espreitador',
    page: 304,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Coruja'],
    description: '<p>Você recebe visão no escuro e +2 em Percepção e Vontade.</p>',
    effects: [
      racialEffect({
        name: 'Espreitador (+2 Percepção e Vontade)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: 2 },
          { key: 'system.pericias.vont.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança da Coruja.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Garras (Moreau — Coruja)',
    execucao: 'free',
    custo: 1,
    page: 304,
    img: P_ICON.garras,
    tags: ['Herança Moreau', 'Coruja'],
    description:
      '<p>Você tem duas armas naturais de garra (dano 1d6, crítico x2, corte), uma em cada mão. Uma vez por rodada, quando usa a ação agredir para atacar com uma arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com uma das garras, desde que esteja livre e não tenha sido usada neste turno. Alternativamente, pode usá-las com habilidades que exijam uma arma secundária.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Sapiência',
    page: 304,
    img: ICONS.magiaPoder,
    tags: ['Herança Moreau', 'Coruja'],
    description:
      '<p>Você pode lançar uma magia de 1º círculo de adivinhação a sua escolha (atributo-chave Sabedoria). Caso aprenda novamente essa magia, seu custo diminui em −1 PM.</p>'
  }),
  // --- 2. Hiena (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança da Hiena',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Hiena'],
    description:
      '<p>Sabedoria +1, +1 em dois atributos. Concede <em>Destemor</em>, <em>Faro (Moreau — Hiena)</em> e <em>Mordida (Moreau — Hiena)</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança da Hiena (+1 Sab)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança da Hiena.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Destemor',
    page: 304,
    img: P_ICON.odioPuro,
    tags: ['Herança Moreau', 'Hiena'],
    description:
      '<p>Você recebe +2 em rolagens de dano e em testes de resistência contra criaturas maiores que você.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Faro (Moreau — Hiena)',
    page: 304,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Hiena'],
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Mordida (Moreau — Hiena)',
    execucao: 'free',
    custo: 1,
    page: 304,
    img: P_ICON.mordida,
    tags: ['Herança Moreau', 'Hiena'],
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</p>'
  }),
  // --- 3. Raposa (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança da Raposa',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Raposa'],
    description:
      '<p>Inteligência +1, +1 em dois atributos. Concede <em>Agarra-me Se Puderes</em>, <em>Esperteza Vulpina</em> e <em>Faro (Moreau — Raposa)</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança da Raposa (+1 Int)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.int.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança da Raposa.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Agarra-me Se Puderes',
    page: 304,
    img: P_ICON.investida,
    tags: ['Herança Moreau', 'Raposa'],
    description:
      '<p>Seu deslocamento é 12m (em vez de 9m) e você tem visão na penumbra.</p>',
    effects: [
      racialEffect({
        name: 'Agarra-me Se Puderes (Deslocamento 12m)',
        img: P_ICON.investida,
        disabled: true,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 4, value: 12 }],
        description: 'Ative se escolheu Herança da Raposa.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Esperteza Vulpina',
    page: 304,
    img: ICONS.destino,
    tags: ['Herança Moreau', 'Raposa'],
    description:
      '<p>Você recebe +2 em duas perícias originalmente baseadas em Inteligência ou Carisma, a sua escolha.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Faro (Moreau — Raposa)',
    page: 304,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Raposa'],
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  // --- 4. Serpente (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança da Serpente',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Serpente'],
    description:
      '<p>Inteligência +1, +1 em dois atributos. Concede <em>Arborícola</em>, <em>Constritor</em> e <em>Instintos Traiçoeiros</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança da Serpente (+1 Int)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.int.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança da Serpente.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Arborícola',
    page: 304,
    img: P_ICON.forma,
    tags: ['Herança Moreau', 'Serpente'],
    description:
      '<p>Você recebe deslocamento de escalada 6m e +2 em Furtividade.</p>',
    effects: [
      racialEffect({
        name: 'Arborícola (Escalada 6m, +2 Furtividade)',
        img: P_ICON.forma,
        disabled: true,
        changes: [
          { key: 'system.attributes.movement.climb.base', mode: 4, value: 6 },
          { key: 'system.pericias.furt.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança da Serpente.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Constritor',
    page: 304,
    img: P_ICON.agarrar,
    tags: ['Herança Moreau', 'Serpente'],
    description:
      '<p>Você recebe +2 em testes para agarrar e em rolagens de dano contra criaturas que estiver agarrando.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Instintos Traiçoeiros',
    page: 304,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Serpente'],
    description:
      '<p>Você recebe visão no escuro e +2 em Diplomacia e na CD de seus efeitos mentais.</p>',
    effects: [
      racialEffect({
        name: 'Instintos Traiçoeiros (+2 Diplomacia)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: 2 }],
        description: 'Ative se escolheu Herança da Serpente.'
      })
    ]
  }),
  // --- 5. Búfalo (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Búfalo',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Búfalo'],
    description:
      '<p>Força +1, +1 em dois atributos. Concede <em>Chifres (Moreau — Búfalo)</em>, <em>Faro (Moreau — Búfalo)</em> e <em>Marrada Impressionante</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Búfalo (+1 For)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Búfalo.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Chifres (Moreau — Búfalo)',
    execucao: 'free',
    custo: 1,
    page: 304,
    img: P_ICON.chifres,
    tags: ['Herança Moreau', 'Búfalo'],
    description:
      '<p>Você possui uma arma natural de chifres (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os chifres.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Faro (Moreau — Búfalo)',
    page: 304,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Búfalo'],
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Marrada Impressionante',
    page: 304,
    img: P_ICON.marrada,
    tags: ['Herança Moreau', 'Búfalo'],
    description:
      '<p>Você recebe +2 em ataques em investida e em testes para empurrar, e pode usar Força como atributo-chave de Intimidação (em vez de Carisma).</p>'
  }),
  // --- 6. Coelho (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Coelho',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Coelho'],
    description:
      '<p>Destreza +1, +1 em dois atributos. Concede <em>Patas Ligeiras</em>, <em>Pé de Coelho</em> e <em>Senso de Preservação</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Coelho (+1 Des)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Coelho.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Patas Ligeiras',
    page: 304,
    img: P_ICON.investida,
    tags: ['Herança Moreau', 'Coelho'],
    description:
      '<p>Seu deslocamento é 12m e, quando faz uma investida ou um teste de Atletismo para correr, você não precisa percorrer uma linha reta.</p>',
    effects: [
      racialEffect({
        name: 'Patas Ligeiras (Deslocamento 12m)',
        img: P_ICON.investida,
        disabled: true,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 4, value: 12 }],
        description: 'Ative se escolheu Herança do Coelho.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Pé de Coelho',
    execucao: 'free',
    custo: 1,
    page: 304,
    img: ICONS.destino,
    tags: ['Herança Moreau', 'Coelho'],
    description:
      '<p>Quando faz um teste de uma perícia baseada em Destreza (exceto testes de ataque), você pode gastar 1 PM para rolar dois dados e usar o melhor resultado.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Senso de Preservação',
    page: 304,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Coelho'],
    description:
      '<p>Você recebe visão na penumbra e +2 em Percepção e Reflexos.</p>',
    effects: [
      racialEffect({
        name: 'Senso de Preservação (+2 Percepção e Reflexos)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: 2 },
          { key: 'system.pericias.refl.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança do Coelho.'
      })
    ]
  }),
  // --- 7. Crocodilo (p. 304) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Crocodilo',
    page: 304,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Crocodilo'],
    description:
      '<p>Constituição +1, +1 em dois atributos. Concede <em>Mordida Poderosa</em>, <em>Predador Aquático</em> e <em>Surto Reptiliano</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Crocodilo (+1 Con)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Crocodilo.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Mordida Poderosa',
    execucao: 'free',
    custo: 1,
    page: 304,
    img: P_ICON.mordida,
    tags: ['Herança Moreau', 'Crocodilo'],
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d6, crítico x2, perfuração), com a qual recebe +2 em testes de agarrar. Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Predador Aquático',
    page: 304,
    img: R_ICON.sereia,
    tags: ['Herança Moreau', 'Crocodilo'],
    description:
      '<p>Você tem deslocamento de natação 6m e recebe +1 na Defesa e +2 em Furtividade.</p>',
    effects: [
      racialEffect({
        name: 'Predador Aquático (Natação 6m, +1 Defesa, +2 Furtividade)',
        img: R_ICON.sereia,
        disabled: true,
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 4, value: 6 },
          { key: 'system.attributes.defesa.outros', mode: 2, value: 1 },
          { key: 'system.pericias.furt.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança do Crocodilo.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Surto Reptiliano',
    execucao: 'free',
    custo: 1,
    page: 304,
    img: P_ICON.bote,
    tags: ['Herança Moreau', 'Crocodilo'],
    description:
      '<p>Uma vez por cena, você pode gastar 1 PM para realizar uma ação de movimento adicional em seu turno.</p>'
  }),
  // --- 8. Gato (p. 305) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Gato',
    page: 305,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Gato'],
    description:
      '<p>Carisma +1, +1 em dois atributos. Concede <em>As Muitas Vidas de um Gato</em>, <em>Garras (Moreau — Gato)</em> e <em>Sentidos Felinos</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Gato (+1 Car)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Gato.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'As Muitas Vidas de um Gato',
    page: 305,
    img: ICONS.destino,
    tags: ['Herança Moreau', 'Gato'],
    description:
      '<p>Você soma seu Carisma em testes de Constituição para estabilizar sangramento e em Acrobacia e, se estiver consciente em uma queda, reduz o dano dela em 3d6.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Garras (Moreau — Gato)',
    execucao: 'free',
    custo: 1,
    page: 305,
    img: P_ICON.garras,
    tags: ['Herança Moreau', 'Gato'],
    description:
      '<p>Você tem duas armas naturais de garra (dano 1d6, crítico x2, corte), uma em cada mão. Uma vez por rodada, quando usa a ação agredir para atacar com uma arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com uma das garras, desde que esteja livre e não tenha sido usada neste turno. Alternativamente, pode usá-las com habilidades que exijam uma arma secundária.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Sentidos Felinos',
    page: 305,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Gato'],
    description:
      '<p>Você recebe visão na penumbra e +2 em Furtividade e Percepção.</p>',
    effects: [
      racialEffect({
        name: 'Sentidos Felinos (+2 Furtividade e Percepção)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [
          { key: 'system.pericias.furt.outros', mode: 2, value: 2 },
          { key: 'system.pericias.perc.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança do Gato.'
      })
    ]
  }),
  // --- 9. Leão (p. 305) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Leão',
    page: 305,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Leão'],
    description:
      '<p>Força +1, +1 em dois atributos. Concede <em>Mordida (Moreau — Leão)</em>, <em>Rugido Imponente</em> e <em>Sentidos da Realeza</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Leão (+1 For)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Leão.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Mordida (Moreau — Leão)',
    execucao: 'free',
    custo: 1,
    page: 305,
    img: P_ICON.mordida,
    tags: ['Herança Moreau', 'Leão'],
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d8, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Rugido Imponente',
    execucao: 'move',
    custo: 1,
    page: 305,
    img: P_ICON.urroSelvagem,
    tags: ['Herança Moreau', 'Leão', 'Medo'],
    description:
      '<p>Você pode gastar uma ação de movimento e 1 PM para emitir um rugido assustador. Todos os inimigos em alcance curto sofrem −2 em rolagens de dano por 1 rodada. <em>Medo.</em></p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Sentidos da Realeza',
    page: 305,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Leão'],
    description:
      '<p>Você recebe visão na penumbra e +2 em Intimidação e Percepção.</p>',
    effects: [
      racialEffect({
        name: 'Sentidos da Realeza (+2 Intimidação e Percepção)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [
          { key: 'system.pericias.inti.outros', mode: 2, value: 2 },
          { key: 'system.pericias.perc.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança do Leão.'
      })
    ]
  }),
  // --- 10. Lobo (p. 305) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Lobo',
    page: 305,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Lobo'],
    description:
      '<p>Carisma +1, +1 em dois atributos. Concede <em>Faro (Moreau — Lobo)</em>, <em>Mordida (Moreau — Lobo)</em> e <em>Táticas de Matilha</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Lobo (+1 Car)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Lobo.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Faro (Moreau — Lobo)',
    page: 305,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Lobo'],
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Mordida (Moreau — Lobo)',
    execucao: 'free',
    custo: 1,
    page: 305,
    img: P_ICON.mordida,
    tags: ['Herança Moreau', 'Lobo'],
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Táticas de Matilha',
    page: 305,
    img: P_ICON.taticasAlcateia,
    tags: ['Herança Moreau', 'Lobo'],
    description:
      '<p>Você recebe +2 nas rolagens de dano e na margem de ameaça em ataques contra oponentes que esteja flanqueando.</p>'
  }),
  // --- 11. Morcego (p. 305) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Morcego',
    page: 305,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Morcego'],
    description:
      '<p>Destreza +1, +1 em dois atributos. Concede <em>Asas (Moreau — Morcego)</em>, <em>Criatura da Noite</em> e <em>Ecolocalização</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Morcego (+1 Des)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Morcego.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Asas (Moreau — Morcego)',
    execucao: 'free',
    custo: 1,
    page: 305,
    img: P_ICON.asas,
    tags: ['Herança Moreau', 'Morcego'],
    description:
      '<p>Você pode pairar a 1,5m do chão com deslocamento 9m, ignorando terreno difícil e sendo imune a dano por queda (a menos que esteja inconsciente). Se não estiver usando armadura pesada, pode gastar 1 PM por rodada para voar com deslocamento de 12m. Quando paira ou voa, ocupa o espaço de uma criatura de uma categoria de tamanho maior que a sua.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Criatura da Noite',
    page: 305,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Morcego'],
    description:
      '<p>Você recebe visão no escuro e +2 em Furtividade e Percepção.</p>',
    effects: [
      racialEffect({
        name: 'Criatura da Noite (+2 Furtividade e Percepção)',
        img: P_ICON.visaoAmpla,
        disabled: true,
        changes: [
          { key: 'system.pericias.furt.outros', mode: 2, value: 2 },
          { key: 'system.pericias.perc.outros', mode: 2, value: 2 }
        ],
        description: 'Ative se escolheu Herança do Morcego.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Ecolocalização',
    execucao: 'free',
    custo: 1,
    page: 305,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Morcego'],
    description:
      '<p>Você pode gastar 1 PM para receber percepção às cegas em alcance médio por 1 rodada.</p>'
  }),
  // --- 12. Urso (p. 305) ---
  rp({
    race: 'Moreau',
    name: 'Herança do Urso',
    page: 305,
    img: ICONS.natureza,
    tags: ['Herança Moreau', 'Urso'],
    description:
      '<p>Constituição +1, +1 em dois atributos. Concede <em>Abraço de Urso</em>, <em>Faro (Moreau — Urso)</em> e <em>Mordida (Moreau — Urso)</em>.</p>',
    effects: [
      racialEffect({
        name: 'Herança do Urso (+1 Con)',
        img: ICONS.natureza,
        disabled: true,
        changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: 1 }],
        description: 'Ative se escolheu Herança do Urso.'
      })
    ]
  }),
  rp({
    race: 'Moreau',
    name: 'Abraço de Urso',
    page: 305,
    img: P_ICON.agarrar,
    tags: ['Herança Moreau', 'Urso'],
    description:
      '<p>Você é Grande e pode usar Constituição como atributo-chave de Intimidação (em vez de Carisma).</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Faro (Moreau — Urso)',
    page: 305,
    img: P_ICON.visaoAmpla,
    tags: ['Herança Moreau', 'Urso'],
    description:
      '<p>Você tem olfato apurado. Contra inimigos em alcance curto que não possa ver, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</p>'
  }),
  rp({
    race: 'Moreau',
    name: 'Mordida (Moreau — Urso)',
    execucao: 'free',
    custo: 1,
    page: 305,
    img: P_ICON.mordida,
    tags: ['Herança Moreau', 'Urso'],
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d8, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</p>'
  })
];

// ===========================================================================
// 18. NAGAH (p. 333)
// ===========================================================================
const nagahPowers = [
  rp({
    race: 'Nagah',
    name: 'Herança Nagah: Macho',
    page: 333,
    img: R_ICON.medusa,
    description: '<p>Modificadores de atributo para nagah macho: Força +1, Destreza +1, Constituição +1.</p>',
    effects: [
      racialEffect({
        name: 'Nagah Macho (+1 For, Des, Con)',
        img: R_ICON.medusa,
        disabled: true,
        changes: [
          { key: 'system.atributos.for.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.des.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.con.bonus', mode: 2, value: 1 }
        ],
        description: 'Ative para personagem nagah macho.'
      })
    ]
  }),
  rp({
    race: 'Nagah',
    name: 'Herança Nagah: Fêmea',
    page: 333,
    img: R_ICON.medusa,
    description: '<p>Modificadores de atributo para nagah fêmea: Inteligência +1, Sabedoria +1, Carisma +1.</p>',
    effects: [
      racialEffect({
        name: 'Nagah Fêmea (+1 Int, Sab, Car)',
        img: R_ICON.medusa,
        disabled: true,
        changes: [
          { key: 'system.atributos.int.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.sab.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.car.bonus', mode: 2, value: 1 }
        ],
        description: 'Ative para personagem nagah fêmea.'
      })
    ]
  }),
  rp({
    race: 'Nagah',
    name: 'Cauda (Nagah)',
    execucao: 'free',
    custo: 1,
    page: 333,
    img: P_ICON.cauda,
    description:
      '<p>Você possui uma arma natural de cauda (dano 1d6, crítico x2, impacto). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a cauda.</p>'
  }),
  rp({
    race: 'Nagah',
    name: 'Inocência Dissimulada',
    execucao: 'free',
    custo: 2,
    page: 333,
    img: ICONS.destino,
    description:
      '<p>Você recebe +2 em Enganação e pode gastar 2 PM para substituir um teste de perícia originalmente baseada em Inteligência, Sabedoria ou Carisma por Enganação.</p>',
    effects: [
      racialEffect({
        name: 'Inocência Dissimulada (+2 Enganação)',
        img: ICONS.destino,
        changes: [{ key: 'system.pericias.enga.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Enganação.'
      })
    ]
  }),
  rp({
    race: 'Nagah',
    name: 'Presentes de Sszzaas',
    page: 333,
    img: P_ICON.veneno,
    description:
      '<p>Você recebe visão na penumbra, +1 na Defesa e resistência a veneno +5.</p>',
    effects: [
      racialEffect({
        name: 'Presentes de Sszzaas (+1 Defesa)',
        img: P_ICON.veneno,
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: 1 }],
        description: 'Recebe +1 na Defesa (e resistência a veneno +5).'
      })
    ]
  }),
  rp({
    race: 'Nagah',
    name: 'Fraquezas Ofídicas',
    page: 333,
    img: P_ICON.vulnerabilidade,
    description:
      '<p>Você sofre 1 ponto de dano adicional para cada dado de dano de frio e −5 em testes de resistência contra Músicas de bardo.</p>'
  })
];

// ===========================================================================
// 19. NEZUMI (p. 162)
// ===========================================================================
const nezumiPowers = [
  rp({
    race: 'Nezumi',
    name: 'Empunhadura Poderosa (Nezumi)',
    page: 162,
    img: ICONS.combate,
    description:
      '<p>Ao usar uma arma feita para uma categoria de tamanho maior que a sua (por exemplo, uma arma aumentada para uma criatura Pequena ou Média), a penalidade que você sofre nos testes de ataque diminui para −2. Caso receba esta habilidade novamente, a penalidade diminui para 0.</p>'
  }),
  rp({
    race: 'Nezumi',
    name: 'Pequeno, Mas Não Metade',
    page: 162,
    img: P_ICON.odioPuro,
    description:
      '<p>Seu tamanho é Pequeno, mas seu deslocamento se mantém 9m e você recebe resistência a medo +5 contra criaturas maiores que você e +2 em Intimidação.</p>',
    effects: [
      racialEffect({
        name: 'Pequeno, Mas Não Metade (+2 Intimidação)',
        img: P_ICON.odioPuro,
        changes: [{ key: 'system.pericias.inti.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Intimidação (e resistência a medo +5 vs maiores).'
      })
    ]
  }),
  rp({
    race: 'Nezumi',
    name: 'Roedor',
    execucao: 'free',
    custo: 1,
    page: 162,
    img: P_ICON.mordida,
    description:
      '<p>Você possui uma arma natural de mordida (dano 1d6, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida. Além disso, quando faz um acerto crítico com sua mordida, deixa a armadura da vítima avariada ou, se ela estiver sem armadura, aumenta em +1 o multiplicador desse crítico.</p>'
  }),
  rp({
    race: 'Nezumi',
    name: 'Sentidos Murídeos',
    page: 162,
    img: P_ICON.visaoAmpla,
    description: '<p>Você recebe faro e visão na penumbra.</p>'
  })
];

// ===========================================================================
// 20. OGRO (p. 40)
// ===========================================================================
const ogroPowers = [
  rp({
    race: 'Ogro',
    name: 'Quanto Maior o Tamanho…',
    page: 40,
    img: P_ICON.forma,
    description:
      '<p>Você é um humanoide do subtipo gigante; seu tamanho é Grande e você recebe visão na penumbra.</p>'
  }),
  rp({
    race: 'Ogro',
    name: '…Maior a Porrada!',
    execucao: 'free',
    custo: 1,
    page: 40,
    img: P_ICON.pancada,
    description:
      '<p>Quando acerta um ataque corpo a corpo, você pode gastar 1 PM para causar +1d8 pontos de dano do mesmo tipo.</p>'
  }),
  rp({
    race: 'Ogro',
    name: 'Camada de Ingenuidade',
    page: 40,
    img: P_ICON.vulnerabilidade,
    description: '<p>Você sofre −5 em Intuição e Vontade.</p>',
    effects: [
      racialEffect({
        name: 'Camada de Ingenuidade (−5 Intuição e Vontade)',
        img: P_ICON.vulnerabilidade,
        changes: [
          { key: 'system.pericias.intu.outros', mode: 2, value: -5 },
          { key: 'system.pericias.vont.outros', mode: 2, value: -5 }
        ],
        description: 'Sofre −5 em Intuição e Vontade.'
      })
    ]
  })
];

// ===========================================================================
// 21. ORC (p. 33)
// ===========================================================================
const orcPowers = [
  rp({
    race: 'Orc',
    name: 'Feroz',
    page: 33,
    img: P_ICON.odioPuro,
    description:
      '<p>Você recebe +2 em rolagens de dano com armas corpo a corpo e de arremesso. Quando sofre dano de um inimigo, esse bônus se torna +4 até o fim de seu próximo turno.</p>',
    effects: [
      racialEffect({
        name: 'Feroz (+2 dano corpo a corpo)',
        img: P_ICON.odioPuro,
        disabled: false,
        changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: 2 }],
        description: '+2 em rolagens de dano com armas corpo a corpo e de arremesso.'
      }),
      racialEffect({
        name: 'Feroz (Ferido: +2 adicional, total +4)',
        img: P_ICON.odioPuro,
        disabled: true,
        changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: 2 }],
        description: 'Ative até o fim do seu próximo turno após sofrer dano de um inimigo.'
      })
    ]
  }),
  rp({
    race: 'Orc',
    name: 'Habitante das Cavernas',
    page: 33,
    img: P_ICON.sensibilidadeLuz,
    description:
      '<p>Você recebe visão no escuro e +2 em testes de Percepção e Sobrevivência realizados no subterrâneo. Entretanto, recebe sensibilidade a luz.</p>'
  }),
  rp({
    race: 'Orc',
    name: 'Vigor Brutal',
    page: 33,
    img: ICONS.combate,
    description:
      '<p>Você recebe +2 em Fortitude e soma sua Força em seu total de pontos de vida.</p>',
    effects: [
      racialEffect({
        name: 'Vigor Brutal (+2 Fortitude)',
        img: ICONS.combate,
        changes: [{ key: 'system.pericias.fort.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Fortitude (soma também Força ao total de PV).'
      })
    ]
  })
];

// ===========================================================================
// 22. PTEROS (p. 267)
// ===========================================================================
const pterosPowers = [
  rp({
    race: 'Pteros',
    name: 'Ligação Natural',
    page: 267,
    img: ICONS.natureza,
    description:
      '<p>Você possui uma ligação mental com uma criatura inteligente (Int −3 ou mais). Vocês podem se comunicar mentalmente em alcance longo e sempre sabem em que direção e distância podem encontrar o outro. Você pode trocar a criatura com a qual mantém o vínculo no início de cada aventura.</p>'
  }),
  rp({
    race: 'Pteros',
    name: 'Mãos Rudimentares',
    page: 267,
    img: P_ICON.vulnerabilidade,
    description:
      '<p>Suas mãos não permitem que você empunhe itens, a menos que sejam mágicos ou especialmente adaptados para você (o que demora um dia e custa 50% do preço do item, sem contar melhorias). Seus itens iniciais, e aqueles recebidos por sua origem ou habilidades, são adaptados para você.</p>'
  }),
  rp({
    race: 'Pteros',
    name: 'Pés Rapinantes (Pteros)',
    execucao: 'free',
    custo: 1,
    page: 267,
    img: P_ICON.garras,
    description:
      '<p>Seus pés são duas armas naturais de garras (dano 1d6 cada, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com uma arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com uma das garras, desde que esteja livre e não tenha sido usada neste turno. Alternativamente, pode usá-las com habilidades que exijam uma arma secundária.</p>'
  }),
  rp({
    race: 'Pteros',
    name: 'Senhor dos Céus',
    execucao: 'free',
    custo: 1,
    page: 267,
    img: P_ICON.asas,
    description:
      '<p>Você pode pairar a 1,5m do chão com deslocamento 9m, ignorando terreno difícil e sendo imune a dano por queda (a menos que esteja inconsciente). Se não estiver usando armadura pesada, pode gastar 1 PM por rodada para voar com deslocamento de 12m. Quando abre suas asas para pairar ou voar, ocupa o espaço de uma criatura de uma categoria de tamanho maior que a sua.</p>'
  }),
  rp({
    race: 'Pteros',
    name: 'Sentidos Rapinantes',
    page: 267,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você recebe visão na penumbra e +2 em Percepção e Sobrevivência.</p>',
    effects: [
      racialEffect({
        name: 'Sentidos Rapinantes (+2 Percepção e Sobrevivência)',
        img: P_ICON.visaoAmpla,
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: 2 },
          { key: 'system.pericias.sobr.outros', mode: 2, value: 2 }
        ],
        description: 'Recebe +2 em Percepção e Sobrevivência.'
      })
    ]
  })
];

// ===========================================================================
// 23. SOTERRADO (p. 354) — Raça variante de Osteon
// ===========================================================================
const soterradoPowers = [
  rp({
    race: 'Soterrado',
    name: 'Abraço Gélido',
    page: 354,
    img: P_ICON.agarrar,
    description:
      '<p>Você recebe +2 em testes para agarrar. Além disso, seus ataques desarmados e com armas naturais causam 2 pontos de dano de frio extras.</p>'
  }),
  rp({
    race: 'Soterrado',
    name: 'Esquife de Gelo',
    page: 354,
    img: P_ICON.imunidadeDraconica,
    description:
      '<p>Você recebe redução de corte e perfuração 5 e redução de frio 10. Entretanto, sofre 1 ponto de dano adicional por dado de dano de fogo.</p>',
    effects: [
      racialEffect({
        name: 'Esquife de Gelo (RD Corte/Perf 5, RD Frio 10)',
        img: P_ICON.imunidadeDraconica,
        changes: [
          { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: 5 },
          { key: 'system.tracos.resistencias.perfuracao.bonus', mode: 2, value: 5 },
          { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: 10 }
        ],
        description: 'RD corte e perfuração 5, RD frio 10.'
      })
    ]
  })
];

// ===========================================================================
// 24. TABRACHI (p. 37)
// ===========================================================================
const tabrachiPowers = [
  rp({
    race: 'Tabrachi',
    name: 'Batráquio',
    page: 37,
    img: R_ICON.sereia,
    description:
      '<p>Você recebe visão na penumbra e deslocamento de natação igual ao seu deslocamento terrestre.</p>',
    effects: [
      racialEffect({
        name: 'Batráquio (Natação 9m)',
        img: R_ICON.sereia,
        changes: [{ key: 'system.attributes.movement.swim.base', mode: 4, value: 9 }],
        description: 'Deslocamento de natação igual ao deslocamento terrestre (9m padrão).'
      })
    ]
  }),
  rp({
    race: 'Tabrachi',
    name: 'Linguarudo',
    execucao: 'free',
    custo: 1,
    page: 37,
    img: P_ICON.agarrar,
    description:
      '<p>Sua língua é uma arma natural que pode atacar inimigos a até 3m (dano 1d4, crítico x2, impacto). É uma arma versátil, fornecendo +2 em testes para desarmar e derrubar. Uma vez por rodada, quando usa a ação agredir com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com a língua.</p>'
  }),
  rp({
    race: 'Tabrachi',
    name: 'Saltador',
    page: 37,
    img: P_ICON.investida,
    description: '<p>Você recebe +10 em testes de Atletismo para saltar.</p>'
  })
];

// ===========================================================================
// 25. TENGU (p. 164)
// ===========================================================================
const tenguPowers = [
  rp({
    race: 'Tengu',
    name: 'Asas Desorientadoras',
    page: 164,
    img: P_ICON.asas,
    description:
      '<p>Quando estão livres, suas asas podem ser usadas para distrair seus oponentes. Se não estiver usando-as para voar, você recebe os benefícios de <em>Finta Aprimorada</em>. Se tiver esse poder, em vez disso o bônus em Enganação para fintar aumenta para +5.</p>'
  }),
  rp({
    race: 'Tengu',
    name: 'Caminhante do Céu',
    execucao: 'free',
    custo: 1,
    page: 164,
    img: P_ICON.asas,
    description:
      '<p>Você pode pairar a 1,5m do chão com deslocamento 9m, ignorando terreno difícil e sendo imune a dano por queda (a menos que esteja inconsciente). Pode gastar 1 PM por rodada para voar com deslocamento de 12m. Quando paira ou voa, ocupa o espaço de uma criatura de uma categoria de tamanho maior que a sua.</p>'
  }),
  rp({
    race: 'Tengu',
    name: 'Espírito Corvino',
    page: 164,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você é uma criatura do tipo espírito e recebe visão no escuro e +2 em Percepção.</p>',
    effects: [
      racialEffect({
        name: 'Espírito Corvino (+2 Percepção)',
        img: P_ICON.visaoAmpla,
        changes: [{ key: 'system.pericias.perc.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Percepção.'
      })
    ]
  })
];

// ===========================================================================
// 26. TROG ANÃO (p. 39) — Raça variante de Trog
// ===========================================================================
const trogAnaoPowers = [
  rp({
    race: 'Trog anão',
    name: 'Mau Cheiro',
    execucao: 'action',
    page: 39,
    img: P_ICON.fumosToxicos,
    tags: ['Veneno'],
    description:
      '<p>O trog expele um gás fétido. Todas as criaturas (exceto trogs) em alcance curto ficam <em>enjoadas</em> por 1d6 rodadas (Fortitude evita). Uma criatura que passe no teste fica imune a esta habilidade por um dia. <em>Veneno.</em></p>'
  }),
  rp({
    race: 'Trog anão',
    name: 'Sangue Frio',
    page: 39,
    img: P_ICON.vulnerabilidade,
    description:
      '<p>O trog sofre 1 ponto de dano adicional por dado de dano de frio.</p>'
  }),
  rp({
    race: 'Trog anão',
    name: 'Quase Anão',
    page: 39,
    img: R_ICON.anao,
    description:
      '<p>Você é uma criatura do tipo monstro e recebe visão no escuro e +1 PV por nível. Além disso, seu deslocamento é 6m (em vez de 9m), mas não é reduzido por uso de armadura ou excesso de carga.</p>'
  })
];

// ===========================================================================
// 27. VELOCIS (p. 268)
// ===========================================================================
const velocisPowers = [
  rp({
    race: 'Velocis',
    name: 'Através de Espinheiros',
    page: 268,
    img: ICONS.natureza,
    description:
      '<p>Você recebe redução de corte e perfuração 2 e não sofre redução em seu deslocamento por terreno difícil natural.</p>',
    effects: [
      racialEffect({
        name: 'Através de Espinheiros (RD Corte/Perf 2)',
        img: ICONS.natureza,
        changes: [
          { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: 2 },
          { key: 'system.tracos.resistencias.perfuracao.bonus', mode: 2, value: 2 }
        ],
        description: 'RD corte e perfuração 2.'
      })
    ]
  }),
  rp({
    race: 'Velocis',
    name: 'Sentidos Selvagens (Velocis)',
    page: 268,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você recebe +2 em Sobrevivência, visão na penumbra e faro (contra inimigos em alcance curto que não possa ver, não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha).</p>',
    effects: [
      racialEffect({
        name: 'Sentidos Selvagens (+2 Sobrevivência)',
        img: P_ICON.visaoAmpla,
        changes: [{ key: 'system.pericias.sobr.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Sobrevivência.'
      })
    ]
  }),
  rp({
    race: 'Velocis',
    name: 'Velocista da Planície',
    page: 268,
    img: P_ICON.investida,
    description:
      '<p>Seu deslocamento é 12m. Você pode usar Destreza como atributo-chave de Atletismo (em vez de Força) e, quando faz testes de Atletismo para correr ou saltar, pode rolar dois dados e usar o melhor resultado.</p>',
    effects: [
      racialEffect({
        name: 'Velocista da Planície (Deslocamento 12m)',
        img: P_ICON.investida,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 4, value: 12 }],
        description: 'Define o deslocamento terrestre mínimo em 12m.'
      })
    ]
  })
];

// ===========================================================================
// 28. VORACIS (p. 270)
// ===========================================================================
const voracisPowers = [
  rp({
    race: 'Voracis',
    name: 'Garras (Voracis)',
    execucao: 'free',
    custo: 1,
    page: 270,
    img: P_ICON.garras,
    description:
      '<p>Suas mãos são duas armas naturais de garras (dano 1d6 cada, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com uma arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com uma das garras, desde que esteja livre e não tenha sido usada para atacar neste turno. Alternativamente, pode usá-las com habilidades que exijam uma arma secundária.</p>'
  }),
  rp({
    race: 'Voracis',
    name: 'Rainha da Selva',
    page: 270,
    img: ICONS.natureza,
    description:
      '<p>Você recebe deslocamento de escalada 9m, +2 em Atletismo e recupera +1 PV por nível quando descansa.</p>',
    effects: [
      racialEffect({
        name: 'Rainha da Selva (Escalada 9m, +2 Atletismo)',
        img: ICONS.natureza,
        changes: [
          { key: 'system.attributes.movement.climb.base', mode: 4, value: 9 },
          { key: 'system.pericias.atle.outros', mode: 2, value: 2 }
        ],
        description: 'Escalada 9m e +2 em Atletismo.'
      })
    ]
  }),
  rp({
    race: 'Voracis',
    name: 'Sentidos Selvagens (Voracis)',
    page: 270,
    img: P_ICON.visaoAmpla,
    description:
      '<p>Você recebe +2 em Sobrevivência, visão na penumbra e faro (contra inimigos em alcance curto que não possa ver, não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha).</p>',
    effects: [
      racialEffect({
        name: 'Sentidos Selvagens (+2 Sobrevivência)',
        img: P_ICON.visaoAmpla,
        changes: [{ key: 'system.pericias.sobr.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 em Sobrevivência.'
      })
    ]
  })
];

// ===========================================================================
// 29. YIDISHAN (p. 300)
// ===========================================================================
const yidishanPowers = [
  rp({
    race: 'Yidishan',
    name: 'Híbrido Mecânico',
    page: 300,
    img: R_ICON.golem,
    description:
      '<p>Você é uma criatura do tipo construto. Recebe visão no escuro e imunidade a cansaço, efeitos metabólicos e veneno. Não precisa respirar, alimentar-se ou dormir, mas não se beneficia de itens da categoria alimentação e efeitos de cura mundana são reduzidos pela metade em você. Precisa ficar inerte por 8 horas por dia para recarregar suas forças (não afetado por condições boas ou ruins de descanso).</p>'
  }),
  rp({
    race: 'Yidishan',
    name: 'Natureza Orgânica',
    page: 300,
    img: ICONS.destino,
    description:
      '<p>Você se torna treinado em uma perícia (que não precisa ser da sua classe) ou recebe um poder geral a sua escolha. Como alternativa, pode ser um yidishan de outra raça humanoide além de humano, ganhando uma habilidade dessa raça a sua escolha (e sua categoria de tamanho, se diferente de Médio).</p>'
  }),
  rp({
    race: 'Yidishan',
    name: 'Peças Metálicas',
    page: 300,
    img: ICONS.brunea,
    description:
      '<p>As partes mecânicas que complementam seu corpo fornecem +2 na Defesa, mas impõem uma penalidade de armadura de −2.</p>',
    effects: [
      racialEffect({
        name: 'Peças Metálicas (+2 Defesa)',
        img: ICONS.brunea,
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: 2 }],
        description: 'Recebe +2 na Defesa (lembre-se de aplicar penalidade de armadura −2).'
      })
    ]
  })
];

// ===========================================================================
// 29 RAÇAS JOGÁVEIS (Tabela A-1, livro p. 416 / PDF p. 418)
// ===========================================================================
const namesOf = (list) => list.map((e) => e.item.name);

const races = [
  makeRaceEntry({
    name: 'Bugbear',
    page: 79,
    img: R_ICON.goblin,
    atributos: { for: 2, des: 1, car: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(bugbearPowers),
    description:
      '<p>Duyshidakk brutais e assassinos temíveis, os bugbears aliam força descomunal à furtividade predatória e ao prazer em semear o pavor entre seus inimigos.</p>' +
      '<p><strong>Atributos:</strong> For +2, Des +1, Car −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Arsenal, Megalokk, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Centauro',
    page: 105,
    img: R_ICON.minotauro,
    atributos: { sab: 2, for: 1, int: -1 },
    size: 'gra',
    displacement: 12,
    powerNames: namesOf(centauroPowers),
    description:
      '<p>Orgulhosos senhores quadrúpedes das planícies e ermos, os centauros combinam torso humanoide e corpo equino em investidas avassaladoras.</p>' +
      '<p><strong>Atributos:</strong> Sab +2, For +1, Int −1. <strong>Tamanho:</strong> Grande. <strong>Deslocamento:</strong> 12m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Hippion, Megalokk.</p>'
  }),
  makeRaceEntry({
    name: 'Ceratops',
    page: 265,
    img: R_ICON.trog,
    atributos: { con: 2, for: 1, des: -1, int: -1 },
    size: 'gra',
    displacement: 9,
    powerNames: namesOf(ceratopsPowers),
    description:
      '<p>Membros maciços e chifrudos dos povos-trovão, os ceratops são protetores tribais de pele espessa que encaram predadores de frente para defender seus semelhantes.</p>' +
      '<p><strong>Atributos:</strong> Con +2, For +1, Des −1, Int −1. <strong>Tamanho:</strong> Grande. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Arsenal, Azgher, Lena, Megalokk.</p>'
  }),
  makeRaceEntry({
    name: 'Elfo-do-mar',
    page: 316,
    img: R_ICON.elfo,
    atributos: { des: 2, con: 1, int: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(elfoDoMarPowers),
    description:
      '<p>Habitantes das profundezas oceânicas e comunidades submersas, os elfos-do-mar são ágeis caçadores aquáticos que negociam tesouros do mar com os povos da superfície.</p>' +
      '<p><strong>Atributos:</strong> Des +2, Con +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (natação 9m). <strong>Longevidade:</strong> x2. <strong>Devotos:</strong> Allihanna, Arsenal, Hyninn, Megalokk, Oceano.</p>'
  }),
  makeRaceEntry({
    name: 'Finntroll',
    page: 339,
    img: R_ICON.trog,
    atributos: { int: 2, con: 1, for: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(finntrollPowers),
    description:
      '<p>Trolls nobres de natureza vegetal e mente arcana brilhante; aventureiros finntroll são sempre aqueles que abandonaram o Império Trollkyrka e rejeitam suas práticas escravistas.</p>' +
      '<p><strong>Atributos:</strong> Int +2, Con +1, For −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Kallyadranoch, Megalokk, Sszzaas, Tenebra (ou qualquer divindade se rejeitar o Império Trollkyrka).</p>'
  }),
  makeRaceEntry({
    name: 'Gnoll',
    page: 115,
    img: R_ICON.goblin,
    atributos: { con: 2, sab: 1, int: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(gnollPowers),
    description:
      '<p>Humanoides de aspecto hienoide movidos pelo instinto de matilha, faro apurado e pragmática rendição quando em desvantagem.</p>' +
      '<p><strong>Atributos:</strong> Con +2, Sab +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Hyninn, Marah, Megalokk, Nimb, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Golem',
    page: 134,
    img: R_ICON.golem,
    atributos: { for: 1, car: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(golemPowers),
    description:
      '<p>Regras expandidas de Golens Despertos: escolha um chassi (Barro, Bronze, Carne, Espelhos, Ferro, Gelo Eterno, Pedra ou Sucata — ou Mashin, p. 160), uma fonte de energia (Alquímica, Elemental, Sagrada ou Vapor) e um tamanho (Pequeno, Médio ou Grande).</p>' +
      '<p><strong>Atributos:</strong> For +1, Car −1 (cumulativo com Chassi e Tamanho). <strong>Longevidade:</strong> Indefinida. <strong>Devotos:</strong> Qualquer.</p>'
  }),
  makeRaceEntry({
    name: 'Harpia',
    page: 201,
    img: R_ICON.silfide,
    atributos: { des: 2, car: 1, int: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(harpiaPowers),
    description:
      '<p>Monstros alados de masmorras e penhascos, dotados de asas no lugar dos braços, garras rapinantes nos pés e um grito estridente que abala corações valentes.</p>' +
      '<p><strong>Atributos:</strong> Des +2, Car +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (pairar/voo 12m). <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Hyninn, Megalokk, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Hobgoblin',
    page: 84,
    img: R_ICON.goblin,
    atributos: { con: 2, des: 1, car: -1 },
    skills: ['guer'],
    size: 'med',
    displacement: 9,
    powerNames: namesOf(hobgoblinPowers),
    description:
      '<p>Os mais disciplinados e marciais entre os duyshidakk, mestres da metalurgia bélica, táticas de guerrilha e organização militar.</p>' +
      '<p><strong>Atributos:</strong> Con +2, Des +1, Car −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Arsenal, Megalokk, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Kallyanach',
    page: 151,
    img: R_ICON.trog,
    atributosDinamicos: { qtd: 2, valor: 1, excluidos: [] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(kallyanachPowers),
    description:
      '<p>Humanoides abençoados pelo sangue e poder de Kallyadranoch, exibindo traços dracônicos variados — de escamas brilhantes a sopro elemental e asas.</p>' +
      '<p><strong>Atributos:</strong> +2 em um atributo a sua escolha ou +1 em dois atributos a sua escolha. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> x2. <strong>Devotos:</strong> Arsenal, Kallyadranoch, Megalokk, Wynna.</p>'
  }),
  makeRaceEntry({
    name: 'Kaijin',
    page: 157,
    img: R_ICON.lefou,
    atributos: { for: 2, con: 1, car: -2 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(kaijinPowers),
    description:
      '<p>Crias tamuranianas tocadas pela Tormenta, detentoras de couraças rubras, anatomia disforme e força brutal que aterroriza até os mais corajosos.</p>' +
      '<p><strong>Atributos:</strong> For +2, Con +1, Car −2. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Arsenal, Lin-Wu.</p>'
  }),
  makeRaceEntry({
    name: 'Kappa',
    page: 158,
    img: R_ICON.sereia,
    atributos: { des: 2, con: 1, car: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(kappaPowers),
    description:
      '<p>Espíritos aquáticos tamuranianos semelhantes a tartarugas bípedes, ágeis artistas marciais que guardam água mágica na depressão no alto da cabeça.</p>' +
      '<p><strong>Atributos:</strong> Des +2, Con +1, Car −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (natação 9m). <strong>Longevidade:</strong> x2. <strong>Devotos:</strong> Hyninn, Lena, Lin-Wu, Oceano.</p>'
  }),
  makeRaceEntry({
    name: 'Kobolds',
    page: 182,
    img: R_ICON.goblin,
    atributos: { des: 2, for: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(koboldsPowers),
    description:
      '<p>Um personagem kobolds representa um pequeno bando dessas criaturinhas escamosas agindo em conjunto — tratado em regras como uma única criatura Média.</p>' +
      '<p><strong>Atributos:</strong> Des +2, For −1. <strong>Tamanho:</strong> Médio (passam por espaços Pequenos). <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Kallyadranoch, Khalmyr, Lena, Megalokk, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Mashin',
    page: 160,
    img: R_ICON.golem,
    atributos: { for: 1, car: -1 },
    atributosDinamicos: { qtd: 2, valor: 1, excluidos: [] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(mashinPowers),
    description:
      '<p>Golens especiais criados com técnicas refinadas de Tamu-ra. Funcionam como um chassi para personagens golens (p. 134), mantendo Criatura Artificial, Fonte de Energia e Propósito de Criação, e dando acesso às <em>Maravilhas Mecânicas</em>.</p>' +
      '<p><strong>Atributos:</strong> For +1, Car −1 (base Golem) mais +1 em dois atributos a sua escolha (chassi Mashin). <strong>Tamanho:</strong> sempre Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Indefinida. <strong>Devotos:</strong> Qualquer.</p>'
  }),
  makeRaceEntry({
    name: 'Meio-orc',
    page: 31,
    img: R_ICON.humano,
    atributos: { for: 2 },
    atributosDinamicos: { qtd: 1, valor: 1, excluidos: ['for', 'car'] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(meioOrcPowers),
    description:
      '<p>Herdeiros de sangue humano e orc, combinam adaptabilidade e vigor das cavernas com ferocidade em combate corpo a corpo.</p>' +
      '<p><strong>Atributos:</strong> For +2, +1 em outro atributo (exceto Carisma). <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Qualquer.</p>'
  }),
  makeRaceEntry({
    name: 'Minauro',
    page: 175,
    img: R_ICON.minotauro,
    atributos: { for: 1 },
    atributosDinamicos: { qtd: 2, valor: 1, excluidos: [] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(minauroPowers),
    description:
      '<p>Descendentes de minotauros e humanos, menosprezados por seus parentes táuricos mas dotados de mente aberta, faro apurado e versatilidade extraordinária.</p>' +
      '<p><strong>Atributos:</strong> For +1, +1 em dois atributos. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Qualquer.</p>'
  }),
  makeRaceEntry({
    name: 'Moreau',
    page: 303,
    img: R_ICON.humano,
    atributosDinamicos: { qtd: 3, valor: 1, excluidos: [] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(moreauPowers),
    description:
      '<p>As crianças da Dama Altiva oriundas de Moreania: humanos que carregam o legado místico de uma das 12 heranças animais (Coruja, Hiena, Raposa, Serpente, Búfalo, Coelho, Crocodilo, Gato, Leão, Lobo, Morcego ou Urso).</p>' +
      '<p><strong>Atributos:</strong> +1 no atributo da herança escolhida e +1 em dois outros atributos. <strong>Tamanho:</strong> Médio (Urso é Grande). <strong>Deslocamento:</strong> 9m (Raposa e Coelho têm 12m). <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Qualquer.</p>'
  }),
  makeRaceEntry({
    name: 'Nagah',
    page: 333,
    img: R_ICON.medusa,
    atributos: {},
    size: 'med',
    displacement: 9,
    powerNames: namesOf(nagahPowers),
    description:
      '<p>Humanoides ofídicos de cauda poderosa, beleza hipnótica e astúcia lendária, marcados tanto por presentes quanto por fraquezas ligadas a Sszzaas.</p>' +
      '<p><strong>Atributos:</strong> For +1, Des +1, Con +1 (macho); Int +1, Sab +1, Car +1 (fêmea) — ative o poder correspondente na ficha. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Hyninn, Kally, Megalokk, Sszzaas, Tenebra, Wynna.</p>'
  }),
  makeRaceEntry({
    name: 'Nezumi',
    page: 162,
    img: R_ICON.hynne,
    atributos: { con: 2, des: 1, int: -1 },
    size: 'peq',
    displacement: 9,
    powerNames: namesOf(nezumiPowers),
    description:
      '<p>O feroz povo-rato de Tamu-ra: pequenos em estatura, mas destemidos, armados com dentes cortantes e capazes de empunhar armas maiores que si mesmos.</p>' +
      '<p><strong>Atributos:</strong> Con +2, Des +1, Int −1. <strong>Tamanho:</strong> Pequeno. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Arsenal, Megalokk, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Ogro',
    page: 40,
    img: R_ICON.minotauro,
    atributos: { for: 3, con: 2, int: -1, car: -1 },
    size: 'gra',
    displacement: 9,
    powerNames: namesOf(ogroPowers),
    description:
      '<p>Gigantes brutamontes tão fortes quanto ingênuos, capazes de esmagar inimigos com golpes devastadores.</p>' +
      '<p><strong>Atributos:</strong> For +3, Con +2, Int −1, Car −1. <strong>Tamanho:</strong> Grande. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Arsenal, Megalokk, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Orc',
    page: 33,
    img: R_ICON.goblin,
    atributos: { for: 2, con: 1, int: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(orcPowers),
    description:
      '<p>Guerreiros selvagens das cavernas e ermos que respondem a qualquer desafio com fúria e força bruta inabaláveis.</p>' +
      '<p><strong>Atributos:</strong> For +2, Con +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Arsenal, Megalokk, Nimb, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Pteros',
    page: 267,
    img: R_ICON.silfide,
    atributos: { sab: 2, des: 1, int: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(pterosPowers),
    description:
      '<p>Membros alados dos povos-trovão, esguios e vigilantes, que cruzam os céus com asas membranosas e mantêm vínculo mental com aliados.</p>' +
      '<p><strong>Atributos:</strong> Sab +2, Des +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (pairar 9m, voo 12m). <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Lena, Marah, Wynna.</p>'
  }),
  makeRaceEntry({
    name: 'Soterrado',
    page: 354,
    img: R_ICON.osteon,
    atributos: { con: -1 },
    atributosDinamicos: { qtd: 3, valor: 1, excluidos: ['con'] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(soterradoPowers),
    description:
      '<p>Raça variante de osteon formada por mortos-vivos revestidos de gelo das Uivantes. Mantenha as habilidades base de osteon, substituindo <em>Armadura Óssea</em> e <em>Memória Póstuma</em> por <em>Abraço Gélido</em> e <em>Esquife de Gelo</em>.</p>' +
      '<p><strong>Atributos:</strong> +1 em três atributos diferentes (exceto Con), Con −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m.</p>'
  }),
  makeRaceEntry({
    name: 'Tabrachi',
    page: 37,
    img: R_ICON.trog,
    atributos: { con: 2, for: 1, car: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(tabrachiPowers),
    description:
      '<p>Humanoides batráquios ágeis em terra e na água, famosos por seus saltos prodigiosos e pela língua retrátil usada em combate.</p>' +
      '<p><strong>Atributos:</strong> Con +2, For +1, Car −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (natação 9m). <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Megalokk, Nimb, Sszzaas, Tenebra.</p>'
  }),
  makeRaceEntry({
    name: 'Tengu',
    page: 164,
    img: R_ICON.silfide,
    atributos: { des: 2, int: 1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(tenguPowers),
    description:
      '<p>Espíritos corvinos tamuranianos de asas escuras, imprevisíveis espadachins e mestres em usar as próprias asas para distrair e vencer oponentes.</p>' +
      '<p><strong>Atributos:</strong> Des +2, Int +1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (pairar 9m, voo 12m). <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Arsenal, Khalmyr, Lin-Wu, Tanna-Toh, Valkaria, Wynna.</p>'
  }),
  makeRaceEntry({
    name: 'Trog anão',
    page: 39,
    img: R_ICON.trog,
    atributos: { con: 2, for: 1, des: -1, int: -1 },
    size: 'med',
    displacement: 6,
    powerNames: namesOf(trogAnaoPowers),
    description:
      '<p>Raça variante de trog com estatura atarracada e rabugice dobrada; usa as habilidades de trog (<em>Mau Cheiro</em> e <em>Sangue Frio</em>), reduz Destreza em −1 e substitui <em>Reptiliano</em> por <em>Quase Anão</em>.</p>' +
      '<p><strong>Atributos:</strong> Con +2, For +1, Des −1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 6m (não reduzido por armadura ou carga).</p>'
  }),
  makeRaceEntry({
    name: 'Velocis',
    page: 268,
    img: R_ICON.dahllan,
    atributos: { des: 2, sab: 1, int: -1 },
    size: 'med',
    displacement: 12,
    powerNames: namesOf(velocisPowers),
    description:
      '<p>Os mais velozes dos povos-trovão, nômades semelhantes a antílopes da Grande Savana que confiam em corrida, faro e cautela para sobreviver.</p>' +
      '<p><strong>Atributos:</strong> Des +2, Sab +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 12m. <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Lena, Marah.</p>'
  }),
  makeRaceEntry({
    name: 'Voracis',
    page: 270,
    img: R_ICON.dahllan,
    atributos: { des: 2, con: 1, int: -1 },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(voracisPowers),
    description:
      '<p>Predadoras ferozes dos povos-trovão, mestras das florestas e selvas, armadas com garras afiadas e sentidos apuradíssimos.</p>' +
      '<p><strong>Atributos:</strong> Des +2, Con +1, Int −1. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m (escalada 9m). <strong>Longevidade:</strong> Normal. <strong>Devotos:</strong> Allihanna, Arsenal, Megalokk.</p>'
  }),
  makeRaceEntry({
    name: 'Yidishan',
    page: 300,
    img: R_ICON.golem,
    atributos: { car: -2 },
    atributosDinamicos: { qtd: 3, valor: 1, excluidos: ['car'] },
    size: 'med',
    displacement: 9,
    powerNames: namesOf(yidishanPowers),
    description:
      '<p>Meios-golens oriundos de Moreania cujos órgãos naturais foram substituídos por engrenagens e placas metálicas presas à carne viva.</p>' +
      '<p><strong>Atributos:</strong> +1 em três atributos diferentes (exceto Carisma), Car −2. <strong>Tamanho:</strong> Médio. <strong>Deslocamento:</strong> 9m. <strong>Longevidade:</strong> x5. <strong>Devotos:</strong> Arsenal, Megalokk, Nimb.</p>'
  })
];

const allPowers = [
  ...bugbearPowers,
  ...centauroPowers,
  ...ceratopsPowers,
  ...elfoDoMarPowers,
  ...finntrollPowers,
  ...gnollPowers,
  ...golemPowers,
  ...harpiaPowers,
  ...hobgoblinPowers,
  ...kallyanachPowers,
  ...kaijinPowers,
  ...kappaPowers,
  ...koboldsPowers,
  ...mashinPowers,
  ...meioOrcPowers,
  ...minauroPowers,
  ...moreauPowers,
  ...nagahPowers,
  ...nezumiPowers,
  ...ogroPowers,
  ...orcPowers,
  ...pterosPowers,
  ...soterradoPowers,
  ...tabrachiPowers,
  ...tenguPowers,
  ...trogAnaoPowers,
  ...velocisPowers,
  ...voracisPowers,
  ...yidishanPowers
];

module.exports = [...races, ...allPowers];
