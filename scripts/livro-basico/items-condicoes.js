#!/usr/bin/env node
/**
 * Condições declarativas v3.1.1 — Tormenta 20: Livro Básico (JdA)
 *
 * Inventário exato (43 itens, 0 duplicatas, 59 BaseEffects):
 *  - Condições: 35 (Apêndice, pp. 394–395; PDF pp. 400–401) — prefixo "Condição: "
 *  - Doenças:    8 (Cap. 7, p. 318; PDF p. 324)            — prefixo "Doença: "
 *
 * Todos os itens usam type: 'poder', system.tipo: 'geral', system.subtipo: ''
 * e chatFlavor: '' para evitar qualquer colisão com magias ou poderes homônimos.
 * Condições trazem BaseEffects ativos (disabled: false, transfer: true).
 * Doenças trazem BaseEffects progressivos por estágio (disabled: true, transfer: true)
 * para que o mestre ative o estágio atual no ator infectado.
 */

const { makePowerEntry, buildActiveEffect, safeIcon } = require('./helpers');

const COND_ICONS = {
  condicao: 'systems/tormenta20/icons/magias/condicao.webp',
  amedrontar: 'systems/tormenta20/icons/magias/amedrontar.webp',
  agarrar: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  bolaDeFogo: 'systems/tormenta20/icons/magias/bola-de-fogo.webp',
  confuso: 'systems/tormenta20/icons/conditions/confuso.svg',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  desespero: 'systems/tormenta20/icons/magias/desespero-esmagador.webp',
  dilacerar: 'systems/tormenta20/icons/poderes/ameacas/dilacerar.webp',
  doenca: 'systems/tormenta20/icons/poderes/ameacas/doenca.webp',
  enfeiticar: 'systems/tormenta20/icons/magias/enfeiticar.webp',
  enfraquecimento: 'systems/tormenta20/icons/magias/raio-do-enfraquecimento.webp',
  escuridao: 'systems/tormenta20/icons/magias/escuridao.webp',
  fraqueza: 'systems/tormenta20/icons/poderes/ameacas/fraqueza-zumbi.webp',
  fumos: 'systems/tormenta20/icons/poderes/ameacas/fumos-toxicos.webp',
  furtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  imobilizar: 'systems/tormenta20/icons/magias/imobilizar.webp',
  insanidade: 'systems/tormenta20/icons/poderes/ameacas/insanidade-tormenta.webp',
  maldicao: 'systems/tormenta20/icons/magias/rogar-maldicao.webp',
  mochila: 'systems/tormenta20/icons/itens/gerais/mochila.webp',
  morte: 'systems/tormenta20/icons/magias/toque-da-morte.webp',
  petrificante: 'systems/tormenta20/icons/poderes/ameacas/olhar-petrificante.webp',
  pestes: 'systems/tormenta20/icons/magias/enxame-de-pestes.webp',
  sensibLuz: 'systems/tormenta20/icons/poderes/ameacas/sensibilidade-luz.webp',
  silencio: 'systems/tormenta20/icons/magias/silencio.webp',
  sono: 'systems/tormenta20/icons/magias/sono.webp',
  teia: 'systems/tormenta20/icons/poderes/ameacas/teia.webp',
  temporal: 'systems/tormenta20/icons/poderes/ameacas/percepcao-temporal.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  vulnerabilidade: 'systems/tormenta20/icons/poderes/ameacas/vulnerabilidade.webp'
};

const ALL_MOVES = ['walk', 'burrow', 'climb', 'fly', 'swim'];

const MOVE_ZERO_CHANGES = ALL_MOVES.map((m) => ({
  key: `system.attributes.movement.${m}.base`,
  mode: 5, // OVERRIDE
  value: '0'
}));

const MOVE_HALF_CHANGES = ALL_MOVES.map((m) => ({
  key: `system.attributes.movement.${m}.base`,
  mode: 1, // MULTIPLY
  value: '0.5'
}));

const MENTAL_SKILLS = [
  'ades', 'atua', 'conh', 'cura', 'dipl', 'enga', 'guer', 'inti',
  'intu', 'inve', 'joga', 'mist', 'nobr', 'perc', 'reli', 'sobr', 'vont'
];

const PHYSICAL_SKILLS = [
  'acro', 'atle', 'cava', 'furt', 'inic', 'ladi', 'luta', 'pilo', 'pont', 'refl', 'fort', 'ofic'
];

const FISICOS_CHANGES = (val) => [
  { key: 'system.modificadores.atributos.for', mode: 2, value: String(val) },
  { key: 'system.modificadores.atributos.des', mode: 2, value: String(val) },
  { key: 'system.modificadores.atributos.con', mode: 2, value: String(val) },
  ...PHYSICAL_SKILLS.map((sk) => ({ key: `system.pericias.${sk}.condi`, mode: 3, value: String(val) }))
];

const MENTAIS_CHANGES = (val) => [
  { key: 'system.modificadores.atributos.int', mode: 2, value: String(val) },
  { key: 'system.modificadores.atributos.sab', mode: 2, value: String(val) },
  { key: 'system.modificadores.atributos.car', mode: 2, value: String(val) },
  ...MENTAL_SKILLS.map((sk) => ({ key: `system.pericias.${sk}.condi`, mode: 3, value: String(val) }))
];

const DESPREVENIDO_CHANGES = [
  { key: 'system.attributes.defesa.outros', mode: 2, value: '-5' },
  { key: 'system.pericias.refl.outros', mode: 2, value: '-5' }
];

function condEntry(nome, { page, tipoEfeito = '', img, description, effectDescription = '', changes = [] }) {
  const fullName = `Condição: ${nome}`;
  const chosenImg = safeIcon(img, COND_ICONS.condicao);
  const typeTag = tipoEfeito ? `<p><strong>Tipo de efeito:</strong> <em>${tipoEfeito}</em></p>` : '';
  const bodyHtml = `<p>${description}</p>${typeTag}`;
  const effDesc = effectDescription || description;

  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    img: chosenImg,
    page,
    description: bodyHtml,
    effects: [
      buildActiveEffect({
        name: fullName,
        img: chosenImg,
        transfer: true,
        disabled: false,
        description: effDesc,
        origin: fullName,
        changes
      })
    ]
  });
}

function buildCondicoes() {
  return [
    // =========================================================================
    // PÁGINA 394 (PDF p. 400) — Abalado a Fascinado (19 condições)
    // =========================================================================
    condEntry('Abalado', {
      page: 394,
      tipoEfeito: 'Medo',
      img: COND_ICONS.amedrontar,
      description: 'O personagem sofre –2 em testes de perícia. Se ficar abalado novamente, em vez disso fica apavorado.',
      effectDescription: '–2 em testes de perícia. Acumular novamente aplica Apavorado. (Medo)',
      changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '-2' }]
    }),
    condEntry('Agarrado', {
      page: 394,
      tipoEfeito: 'Movimento',
      img: COND_ICONS.agarrar,
      description: 'O personagem fica desprevenido e imóvel, sofre –2 em testes de ataque e só pode atacar com armas leves. Ataques à distância contra um alvo envolvido em uma manobra agarrar têm 50% de chance de acertar o alvo errado.',
      effectDescription: 'Desprevenido (–5 Def e Reflexos), Imóvel (deslocamento 0m) e –2 em testes de ataque; só pode atacar com armas leves. (Movimento)',
      changes: [
        ...DESPREVENIDO_CHANGES,
        { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' },
        ...MOVE_ZERO_CHANGES
      ]
    }),
    condEntry('Alquebrado', {
      page: 394,
      tipoEfeito: 'Mental',
      img: COND_ICONS.desespero,
      description: 'O custo em pontos de mana das habilidades do personagem aumenta em +1.',
      effectDescription: 'Custo em PM das habilidades aumenta em +1. (Mental)',
      changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '1' }]
    }),
    condEntry('Apavorado', {
      page: 394,
      tipoEfeito: 'Medo',
      img: COND_ICONS.auraAterradora,
      description: 'O personagem sofre –5 em testes de perícia e não pode se aproximar voluntariamente da fonte do medo.',
      effectDescription: '–5 em testes de perícia; não pode se aproximar voluntariamente da fonte do medo. (Medo)',
      changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '-5' }]
    }),
    condEntry('Atordoado', {
      page: 394,
      tipoEfeito: 'Mental',
      img: COND_ICONS.insanidade,
      description: 'O personagem fica desprevenido e não pode fazer ações.',
      effectDescription: 'Desprevenido (–5 Def e Reflexos) e não pode fazer ações. (Mental)',
      changes: [...DESPREVENIDO_CHANGES]
    }),
    condEntry('Caído', {
      page: 394,
      img: COND_ICONS.derrubar,
      description: 'O personagem sofre –5 na Defesa contra ataques corpo a corpo e recebe +5 na Defesa contra ataques à distância (cumulativos com outras condições). Além disso, sofre –5 em ataques corpo a corpo e seu deslocamento é reduzido a 1,5m.',
      effectDescription: '–5 em ataques corpo a corpo e deslocamento 1,5m. Aplique manualmente –5 na Defesa contra corpo a corpo e +5 contra à distância.',
      changes: [
        { key: 'system.modificadores.ataque.cac', mode: 2, value: '-5' },
        { key: 'system.attributes.movement.walk.base', mode: 5, value: '1.5' }
      ]
    }),
    condEntry('Cego', {
      page: 394,
      tipoEfeito: 'Sentidos',
      img: COND_ICONS.escuridao,
      description: 'O personagem fica desprevenido e lento, não pode fazer testes de Percepção para observar e sofre –5 em testes de perícias baseadas em Força ou Destreza. Todos os alvos de seus ataques recebem camuflagem total. Você é considerado cego enquanto estiver em uma área de escuridão total, a menos que algo lhe permita perceber no escuro.',
      effectDescription: 'Desprevenido (–5 Def e Reflexos), Lento (deslocamento ½), –5 em perícias de For/Des; não faz Percepção para observar e alvos têm camuflagem total. (Sentidos)',
      changes: [
        ...DESPREVENIDO_CHANGES,
        ...['acro', 'atle', 'cava', 'furt', 'inic', 'ladi', 'luta', 'pilo', 'pont', 'refl'].map((sk) => ({
          key: `system.pericias.${sk}.condi`,
          mode: 3,
          value: '-5'
        })),
        ...MOVE_HALF_CHANGES
      ]
    }),
    condEntry('Confuso', {
      page: 394,
      tipoEfeito: 'Mental',
      img: COND_ICONS.confuso,
      description: 'O personagem comporta-se de modo aleatório. Role 1d6 no início de seus turnos: 1) Movimenta-se em uma direção escolhida por uma rolagem de 1d8; 2–3) Não pode fazer ações, e fica balbuciando incoerentemente; 4–5) Usa a arma que estiver empunhando para atacar a criatura mais próxima, ou a si mesmo se estiver sozinho (nesse caso, apenas role o dano); 6) A condição termina e pode agir normalmente.',
      effectDescription: 'Comportamento aleatório: role 1d6 no início de cada turno (1: move 1d8; 2–3: sem ações; 4–5: ataca criatura mais próxima; 6: encerra). (Mental)',
      changes: []
    }),
    condEntry('Debilitado', {
      page: 394,
      img: COND_ICONS.enfraquecimento,
      description: 'O personagem sofre –5 em testes de Força, Destreza e Constituição e de perícias baseadas nesses atributos. Se o personagem ficar debilitado novamente, em vez disso fica inconsciente.',
      effectDescription: '–5 em testes de For, Des, Con e perícias baseadas nesses atributos. Acumular novamente aplica Inconsciente.',
      changes: FISICOS_CHANGES(-5)
    }),
    condEntry('Desprevenido', {
      page: 394,
      img: COND_ICONS.furtivo,
      description: 'O personagem sofre –5 na Defesa e em Reflexos. Você fica desprevenido contra inimigos que não possa perceber.',
      effectDescription: '–5 na Defesa e em Reflexos.',
      changes: [...DESPREVENIDO_CHANGES]
    }),
    condEntry('Doente', {
      page: 394,
      tipoEfeito: 'Metabolismo',
      img: COND_ICONS.doenca,
      description: 'Sob efeito de uma doença. Consulte a doença específica (Livro Básico, p. 318) para transmissão, CD e estágios progressivos.',
      effectDescription: 'Sob efeito de uma doença. Ative o item e o estágio correspondente da doença. (Metabolismo)',
      changes: []
    }),
    condEntry('Em Chamas', {
      page: 394,
      img: COND_ICONS.bolaDeFogo,
      description: 'O personagem está pegando fogo. No início de seus turnos, sofre 1d6 pontos de dano de fogo. O personagem pode gastar uma ação padrão para apagar o fogo com as mãos. Imersão em água também apaga as chamas.',
      effectDescription: 'Sofre 1d6 de dano de fogo no início de cada turno. Ação padrão ou imersão em água apaga.',
      changes: []
    }),
    condEntry('Enfeitiçado', {
      page: 394,
      tipoEfeito: 'Mental',
      img: COND_ICONS.enfeiticar,
      description: 'O personagem se torna prestativo em relação à fonte da condição. Ele não fica sob controle da fonte, mas percebe suas palavras e ações da maneira mais favorável possível. A fonte da condição recebe +10 em testes de Diplomacia com o personagem.',
      effectDescription: 'Prestativo em relação à fonte; a fonte recebe +10 em Diplomacia contra este personagem. (Mental)',
      changes: []
    }),
    condEntry('Enjoado', {
      page: 394,
      tipoEfeito: 'Metabolismo',
      img: COND_ICONS.fumos,
      description: 'O personagem só pode realizar uma ação padrão ou de movimento (não ambas) por rodada. Ele pode gastar uma ação padrão para fazer uma investida, mas pode avançar no máximo seu deslocamento (e não o dobro).',
      effectDescription: 'Apenas uma ação padrão OU de movimento por rodada; investida limitada ao deslocamento normal. (Metabolismo)',
      changes: []
    }),
    condEntry('Enredado', {
      page: 394,
      tipoEfeito: 'Movimento',
      img: COND_ICONS.teia,
      description: 'O personagem fica lento, vulnerável e sofre –2 em testes de ataque.',
      effectDescription: 'Lento (deslocamento ½), Vulnerável (–2 Def) e –2 em testes de ataque. (Movimento)',
      changes: [
        { key: 'system.attributes.defesa.outros', mode: 2, value: '-2' },
        { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' },
        ...MOVE_HALF_CHANGES
      ]
    }),
    condEntry('Envenenado', {
      page: 394,
      tipoEfeito: 'Veneno',
      img: COND_ICONS.veneno,
      description: 'O efeito desta condição varia de acordo com o veneno. Pode ser perda de vida recorrente ou outra condição (como fraco ou enjoado). Perda de vida recorrente por venenos é cumulativa.',
      effectDescription: 'Sob efeito de veneno (perda de vida recorrente cumulativa ou outra condição conforme o veneno). (Veneno)',
      changes: []
    }),
    condEntry('Esmorecido', {
      page: 394,
      tipoEfeito: 'Mental',
      img: COND_ICONS.desespero,
      description: 'O personagem sofre –5 em testes de Inteligência, Sabedoria e Carisma e de perícias baseadas nesses atributos.',
      effectDescription: '–5 em testes de Int, Sab, Car e perícias baseadas nesses atributos. (Mental)',
      changes: MENTAIS_CHANGES(-5)
    }),
    condEntry('Exausto', {
      page: 394,
      tipoEfeito: 'Cansaço',
      img: COND_ICONS.fraqueza,
      description: 'O personagem fica debilitado, lento e vulnerável. Se ficar exausto novamente, em vez disso fica inconsciente.',
      effectDescription: 'Debilitado (–5 For/Des/Con e perícias), Lento (deslocamento ½) e Vulnerável (–2 Def). Acumular novamente aplica Inconsciente. (Cansaço)',
      changes: [
        ...FISICOS_CHANGES(-5),
        { key: 'system.attributes.defesa.outros', mode: 2, value: '-2' },
        ...MOVE_HALF_CHANGES
      ]
    }),
    condEntry('Fascinado', {
      page: 394,
      tipoEfeito: 'Mental',
      img: COND_ICONS.enfeiticar,
      description: 'Com a atenção presa em alguma coisa. O personagem sofre –5 em Percepção e não pode fazer ações, exceto observar aquilo que o fascinou. Esta condição é anulada por ações hostis contra o personagem ou se o que o fascinou não estiver mais visível. Balançar uma criatura fascinada para tirá-la desse estado gasta uma ação padrão.',
      effectDescription: '–5 em Percepção; não pode fazer ações exceto observar o foco. Anulada por ações hostis ou ação padrão de aliado. (Mental)',
      changes: [{ key: 'system.pericias.perc.outros', mode: 2, value: '-5' }]
    }),

    // =========================================================================
    // PÁGINA 395 (PDF p. 401) — Fatigado a Vulnerável (16 condições)
    // =========================================================================
    condEntry('Fatigado', {
      page: 395,
      tipoEfeito: 'Cansaço',
      img: COND_ICONS.fraqueza,
      description: 'O personagem fica fraco e vulnerável. Se ficar fatigado novamente, em vez disso fica exausto.',
      effectDescription: 'Fraco (–2 For/Des/Con e perícias) e Vulnerável (–2 Def). Acumular novamente aplica Exausto. (Cansaço)',
      changes: [
        ...FISICOS_CHANGES(-2),
        { key: 'system.attributes.defesa.outros', mode: 2, value: '-2' }
      ]
    }),
    condEntry('Fraco', {
      page: 395,
      img: COND_ICONS.enfraquecimento,
      description: 'O personagem sofre –2 em testes de Força, Destreza e Constituição e de perícias baseadas nesses atributos. Se ficar fraco novamente, em vez disso fica debilitado.',
      effectDescription: '–2 em testes de For, Des, Con e perícias baseadas nesses atributos. Acumular novamente aplica Debilitado.',
      changes: FISICOS_CHANGES(-2)
    }),
    condEntry('Frustrado', {
      page: 395,
      tipoEfeito: 'Mental',
      img: COND_ICONS.desespero,
      description: 'O personagem sofre –2 em testes de Inteligência, Sabedoria e Carisma e de perícias baseadas nesses atributos. Se ficar frustrado novamente, em vez disso fica esmorecido.',
      effectDescription: '–2 em testes de Int, Sab, Car e perícias baseadas nesses atributos. Acumular novamente aplica Esmorecido. (Mental)',
      changes: MENTAIS_CHANGES(-2)
    }),
    condEntry('Imóvel', {
      page: 395,
      tipoEfeito: 'Movimento',
      img: COND_ICONS.imobilizar,
      description: 'Todas as formas de deslocamento do personagem são reduzidas a 0m.',
      effectDescription: 'Todas as formas de deslocamento reduzidas a 0m. (Movimento)',
      changes: [...MOVE_ZERO_CHANGES]
    }),
    condEntry('Inconsciente', {
      page: 395,
      img: COND_ICONS.sono,
      description: 'O personagem fica indefeso e não pode fazer ações, incluindo reações (mas ainda pode fazer testes que sejam naturalmente feitos quando se está inconsciente, como testes de Constituição para estabilizar sangramento). Balançar uma criatura para acordá-la gasta uma ação padrão.',
      effectDescription: 'Indefeso (–10 Def, falha automática em Reflexos, golpe de misericórdia) e sem ações ou reações.',
      changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-10' }]
    }),
    condEntry('Indefeso', {
      page: 395,
      img: COND_ICONS.vulnerabilidade,
      description: 'O personagem fica desprevenido, mas sofre –10 na Defesa, falha automaticamente em testes de Reflexos e pode sofrer golpes de misericórdia.',
      effectDescription: '–10 na Defesa (substitui o –5 de Desprevenido), falha automática em Reflexos e sujeito a golpe de misericórdia.',
      changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-10' }]
    }),
    condEntry('Lento', {
      page: 395,
      tipoEfeito: 'Movimento',
      img: COND_ICONS.temporal,
      description: 'Todas as formas de deslocamento do personagem são reduzidas à metade (arredonde para baixo para o primeiro incremento de 1,5m) e ele não pode correr ou fazer investidas.',
      effectDescription: 'Todas as formas de deslocamento reduzidas à metade; não pode correr ou fazer investidas. (Movimento)',
      changes: [...MOVE_HALF_CHANGES]
    }),
    condEntry('Ofuscado', {
      page: 395,
      tipoEfeito: 'Sentidos',
      img: COND_ICONS.sensibLuz,
      description: 'O personagem sofre –2 em testes de ataque e de Percepção.',
      effectDescription: '–2 em testes de ataque e de Percepção. (Sentidos)',
      changes: [
        { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' },
        { key: 'system.pericias.perc.outros', mode: 2, value: '-2' }
      ]
    }),
    condEntry('Paralisado', {
      page: 395,
      tipoEfeito: 'Movimento',
      img: COND_ICONS.imobilizar,
      description: 'Fica imóvel e indefeso e só pode realizar ações puramente mentais.',
      effectDescription: 'Imóvel (deslocamento 0m) e Indefeso (–10 Def, falha automática em Reflexos, golpe de misericórdia); apenas ações mentais. (Movimento)',
      changes: [
        { key: 'system.attributes.defesa.outros', mode: 2, value: '-10' },
        ...MOVE_ZERO_CHANGES
      ]
    }),
    condEntry('Pasmo', {
      page: 395,
      tipoEfeito: 'Mental',
      img: COND_ICONS.insanidade,
      description: 'Não pode fazer ações.',
      effectDescription: 'Não pode fazer ações. (Mental)',
      changes: []
    }),
    condEntry('Petrificado', {
      page: 395,
      tipoEfeito: 'Metamorfose',
      img: COND_ICONS.petrificante,
      description: 'O personagem fica inconsciente e recebe redução de dano 8.',
      effectDescription: 'Inconsciente (–10 Def, falha automática em Reflexos, sem ações/reações) e RD 8. (Metamorfose)',
      changes: [
        { key: 'system.attributes.defesa.outros', mode: 2, value: '-10' },
        { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '8' }
      ]
    }),
    condEntry('Sangrando', {
      page: 395,
      tipoEfeito: 'Metabolismo',
      img: COND_ICONS.dilacerar,
      description: 'No início de seu turno, o personagem deve fazer um teste de Constituição (CD 15). Se falhar, perde 1d6 pontos de vida e continua sangrando. Se passar, remove essa condição.',
      effectDescription: 'No início do turno, teste de Constituição (CD 15): falha perde 1d6 PV; sucesso encerra a condição. (Metabolismo)',
      changes: []
    }),
    condEntry('Sobrecarregado', {
      page: 395,
      tipoEfeito: 'Movimento',
      img: COND_ICONS.mochila,
      description: 'O personagem sofre penalidade de armadura –5 e seu deslocamento é reduzido em –3m.',
      effectDescription: 'Penalidade de armadura –5 (Acrobacia, Furtividade, Ladinagem) e –3m no deslocamento. (Movimento)',
      changes: [
        { key: 'system.pericias.acro.outros', mode: 2, value: '-5' },
        { key: 'system.pericias.furt.outros', mode: 2, value: '-5' },
        { key: 'system.pericias.ladi.outros', mode: 2, value: '-5' },
        { key: 'system.attributes.movement.walk.base', mode: 2, value: '-3' }
      ]
    }),
    condEntry('Surdo', {
      page: 395,
      tipoEfeito: 'Sentidos',
      img: COND_ICONS.silencio,
      description: 'O personagem não pode fazer testes de Percepção para ouvir e sofre –5 em testes de Iniciativa. Além disso, é considerado em condição ruim para lançar magias.',
      effectDescription: '–5 em Iniciativa, não faz Percepção para ouvir e condição ruim para lançar magias. (Sentidos)',
      changes: [{ key: 'system.pericias.inic.outros', mode: 2, value: '-5' }]
    }),
    condEntry('Surpreendido', {
      page: 395,
      img: COND_ICONS.furtivo,
      description: 'O personagem fica desprevenido e não pode fazer ações.',
      effectDescription: 'Desprevenido (–5 Def e Reflexos) e não pode fazer ações.',
      changes: [...DESPREVENIDO_CHANGES]
    }),
    condEntry('Vulnerável', {
      page: 395,
      img: COND_ICONS.vulnerabilidade,
      description: 'O personagem sofre –2 na Defesa.',
      effectDescription: '–2 na Defesa.',
      changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-2' }]
    })
  ];
}

module.exports = buildCondicoes;
module.exports.buildCondicoes = buildCondicoes;
