#!/usr/bin/env node
/**
 * Doenças declarativas v3.1.1 — Tormenta 20: Livro Básico (JdA)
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

function stageEffect(doencaName, estagioNum, label, img, description, changes = []) {
  const fullName = `Doença: ${doencaName} — Estágio ${estagioNum}: ${label}`;
  return buildActiveEffect({
    name: fullName,
    img,
    transfer: true,
    disabled: true,
    description,
    origin: `Doença: ${doencaName}`,
    changes
  });
}

function doencaEntry(nome, { transmissao, cd, cura = 'dois testes de Fortitude seguidos', img, lore, stages }) {
  const fullName = `Doença: ${nome}`;
  const chosenImg = safeIcon(img, COND_ICONS.doenca);
  const stageListHtml = stages
    .map((s, idx) => `<li><strong>Estágio ${idx + 1} (${s.label}):</strong> ${s.text}</li>`)
    .join('');
  const description = [
    `<p>${lore}</p>`,
    `<p><strong>Transmissão:</strong> ${transmissao} | <strong>CD:</strong> ${cd} | <strong>Cura:</strong> ${cura}.</p>`,
    `<p><strong>Efeitos progressivos:</strong></p><ol>${stageListHtml}</ol>`,
    '<p><em>Nota:</em> Um personagem contaminado repete o teste de Fortitude no início de cada dia. Se falhar, sofre o efeito do estágio seguinte; se passar, regride um estágio (ou não sofre efeito no primeiro). Os efeitos de estágio começam desativados para controle do mestre.</p>'
  ].join('');

  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    img: chosenImg,
    page: 318,
    description,
    effects: stages.map((s, idx) =>
      stageEffect(nome, idx + 1, s.label, chosenImg, s.effectDesc || s.text, s.changes || [])
    )
  });
}

function buildDoencas() {
  return [
    doencaEntry('Calafrio Diabólico', {
      transmissao: 'Contato',
      cd: 25,
      img: COND_ICONS.morte,
      lore: 'Causa fraqueza e, em casos graves, coma e morte.',
      stages: [
        { label: 'Fraca', text: 'Vítima fica fraca (–2 em testes de For, Des, Con e perícias baseadas nesses atributos).', changes: FISICOS_CHANGES(-2) },
        { label: 'Debilitada', text: 'Vítima fica debilitada (–5 em testes de For, Des, Con e perícias baseadas nesses atributos).', changes: FISICOS_CHANGES(-5) },
        { label: 'Inconsciente', text: 'Vítima fica inconsciente (indefesa: –10 Defesa, falha automática em Reflexos, sem ações).', changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-10' }] },
        { label: 'Morte', text: 'A vítima morre.', changes: [] }
      ]
    }),
    doencaEntry('Febre do Riso', {
      transmissao: 'Inalação',
      cd: 20,
      img: COND_ICONS.confuso,
      lore: 'Causa surtos de agitação e, em casos graves, loucura.',
      stages: [
        { label: 'Frustrada', text: 'Vítima fica frustrada (–2 em testes de Int, Sab, Car e perícias baseadas nesses atributos).', changes: MENTAIS_CHANGES(-2) },
        { label: 'Esmorecida', text: 'Vítima fica esmorecida (–5 em testes de Int, Sab, Car e perícias baseadas nesses atributos).', changes: MENTAIS_CHANGES(-5) },
        { label: 'Confusa', text: 'Vítima fica confusa (a condição se ativa no início de cada cena).', changes: [] }
      ]
    }),
    doencaEntry('Febre Mental', {
      transmissao: 'Inalação',
      cd: 20,
      img: COND_ICONS.desespero,
      lore: 'Causa enxaquecas e torpor.',
      stages: [
        { label: 'Frustrada', text: 'Vítima fica frustrada (–2 em testes de Int, Sab, Car e perícias baseadas nesses atributos).', changes: MENTAIS_CHANGES(-2) },
        { label: 'Esmorecida', text: 'Vítima fica esmorecida (–5 em testes de Int, Sab, Car e perícias baseadas nesses atributos).', changes: MENTAIS_CHANGES(-5) },
        { label: 'Alquebrada', text: 'Vítima fica alquebrada (+1 no custo em PM de habilidades).', changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '1' }] }
      ]
    }),
    doencaEntry('Infecção do Esgoto', {
      transmissao: 'Contato',
      cd: 15,
      img: COND_ICONS.pestes,
      lore: 'Transmitida por criaturas como ratos gigantes e otyughs. Uma pessoa ferida que passe por lugares imundos também pode contrair esta doença.',
      stages: [
        { label: 'Fraca', text: 'Vítima fica fraca (–2 em testes de For, Des, Con e perícias baseadas nesses atributos).', changes: FISICOS_CHANGES(-2) },
        { label: 'Debilitada', text: 'Vítima fica debilitada (–5 em testes de For, Des, Con e perícias baseadas nesses atributos).', changes: FISICOS_CHANGES(-5) }
      ]
    }),
    doencaEntry('Maldição Pegajosa', {
      transmissao: 'Contato',
      cd: 20,
      cura: 'três testes de Fortitude seguidos',
      img: COND_ICONS.maldicao,
      lore: 'Transforma os órgãos internos em uma massa disforme. A vítima deve passar em três testes de Fortitude seguidos para se curar.',
      stages: [
        { label: 'Perde 1d12 PV', text: 'Vítima perde 1d12 pontos de vida no dia.', changes: [] },
        { label: 'Perde 2d12 PV', text: 'Vítima perde 2d12 pontos de vida no dia.', changes: [] },
        { label: 'Perde 4d12 PV', text: 'Vítima perde 4d12 pontos de vida no dia.', changes: [] }
      ]
    }),
    doencaEntry('Moléstia Demoníaca', {
      transmissao: 'Contato',
      cd: 20,
      img: COND_ICONS.morte,
      lore: 'Causa danos internos e, em casos graves, sequelas permanentes e morte.',
      stages: [
        { label: 'Perde 1d12 PV', text: 'Vítima perde 1d12 pontos de vida no dia.', changes: [] },
        { label: 'Perde 2d12 PV', text: 'Vítima perde 2d12 pontos de vida no dia.', changes: [] },
        { label: 'Perde 1 de Constituição*', text: 'Vítima perde 1 de Constituição (perda permanente; máximo de 1 ponto pela mesma doença).', changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: '-1' }] },
        { label: 'Morte', text: 'A vítima morre.', changes: [] }
      ]
    }),
    doencaEntry('Tremores', {
      transmissao: 'Contato',
      cd: 15,
      img: COND_ICONS.doenca,
      lore: 'Causa tremedeira e convulsões.',
      stages: [
        { label: 'Vulnerável', text: 'Vítima fica vulnerável (–2 na Defesa).', changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-2' }] }
      ]
    }),
    doencaEntry('Varíola', {
      transmissao: 'Inalação',
      cd: 20,
      img: COND_ICONS.doenca,
      lore: 'Esta doença causa febre e vômitos. Em casos graves, forma úlceras e erupções na pele, que deixam cicatrizes, e pode levar à morte.',
      stages: [
        { label: 'Enjoada', text: 'Vítima fica enjoada (apenas uma ação padrão ou de movimento por rodada).', changes: [] },
        { label: 'Debilitada', text: 'Vítima fica debilitada (–5 em testes de For, Des, Con e perícias baseadas nesses atributos).', changes: FISICOS_CHANGES(-5) },
        { label: 'Perde 1 de Carisma*', text: 'Vítima perde 1 de Carisma (perda permanente; máximo de 1 ponto pela mesma doença).', changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: '-1' }] },
        { label: 'Morte', text: 'A vítima morre.', changes: [] }
      ]
    })
  ];
}

module.exports = buildDoencas;
module.exports.buildDoencas = buildDoencas;
