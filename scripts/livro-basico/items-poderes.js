#!/usr/bin/env node
/**
 * Poderes Gerais declarativos v3.1.1 — Tormenta 20: Livro Básico (JdA)
 * Capítulo 2: Perícias & Poderes (pp. 124–137; PDF pp. 130–143)
 *
 * Inventário exato (162 poderes, 0 duplicatas):
 *  - Combate:     40 (tipo: 'geral', subtipo: 'combate')
 *  - Destino:     20 (tipo: 'geral', subtipo: 'destino')
 *  - Magia:        8 (tipo: 'geral', subtipo: 'magia')
 *  - Concedidos:  72 (tipo: 'geral', subtipo: 'concedido')
 *  - Tormenta:    22 (tipo: 'geral', subtipo: 'tormenta')
 */

const { makePowerEntry, buildActiveEffect, ICONS } = require('./helpers');

const GOD_ICONS = {
  Aharadak: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp',
  Allihanna: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  Arsenal: 'systems/tormenta20/icons/poderes/concedidos-guerra.webp',
  Azgher: 'systems/tormenta20/icons/poderes/concedidos-deus-sol.webp',
  Hyninn: 'systems/tormenta20/icons/poderes/concedidos-trapaca.webp',
  Kallyadranoch: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  Khalmyr: 'systems/tormenta20/icons/poderes/concedidos-justica.webp',
  Lena: 'systems/tormenta20/icons/poderes/concedidos-vida.webp',
  'Lin-Wu': 'systems/tormenta20/icons/poderes/concedidos-samurai.webp',
  Marah: 'systems/tormenta20/icons/poderes/concedidos-paz.webp',
  Megalokk: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  Nimb: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
  Oceano: 'systems/tormenta20/icons/poderes/concedidos-mares.webp',
  Sszzaas: 'systems/tormenta20/icons/poderes/concedidos-traicao.webp',
  'Tanna-Toh': 'systems/tormenta20/icons/poderes/concedidos.webp',
  Tenebra: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
  Thwor: 'systems/tormenta20/icons/poderes/concedidos-goblinoides.webp',
  Thyatis: 'systems/tormenta20/icons/poderes/concedidos-ressurreicao.webp',
  Valkaria: 'systems/tormenta20/icons/poderes/concedidos-ambicao.webp',
  Wynna: 'systems/tormenta20/icons/poderes/concedidos-magia.webp'
};

function godIcon(gods) {
  if (Array.isArray(gods) && gods.length === 1 && GOD_ICONS[gods[0]]) {
    return GOD_ICONS[gods[0]];
  }
  return ICONS.concedido;
}

function eff(name, img, description, changes) {
  return [buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: false,
    description,
    origin: name,
    changes
  })];
}

function effOff(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: true,
    description,
    origin: name,
    changes
  });
}

function effOn(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: false,
    description,
    origin: name,
    changes
  });
}

function combate(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'combate',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.combate,
    page,
    effects
  });
}

function destino(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'destino',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.destino,
    page,
    effects
  });
}

function magia(name, { page, execucao = 'passive', custo = 0, description, requisitos = 'Lançar magias.', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'magia',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.magiaPoder,
    page,
    effects
  });
}

function concedido(name, { page, deuses, execucao = 'passive', custo = 0, description, extraReq = '', magico = false, effects = [] }) {
  const img = godIcon(deuses);
  const deusLabel = deuses.length === 1
    ? (deuses[0] === 'Oceano' ? 'Devoto do Oceano.' : `Devoto de ${deuses[0]}.`)
    : `Devoto de ${deuses.slice(0, -1).join(', ')} ou ${deuses[deuses.length - 1]}.`;
  const requisitos = extraReq ? `${deusLabel} ${extraReq}` : deusLabel;
  const htmlDesc = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${htmlDesc}<p><em>Efeito mágico.</em></p>` : htmlDesc;
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'concedido',
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img,
    page,
    effects
  });
}

function tormenta(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', magico = false, effects = [] }) {
  const htmlDesc = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${htmlDesc}<p><em>Efeito mágico.</em></p>` : htmlDesc;
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'tormenta',
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img: ICONS.tormenta,
    page,
    effects
  });
}

function buildPoderesGerais() {
  return [
    // =========================================================================
    // PODERES DE COMBATE (40) — pp. 124–129
    // =========================================================================
    combate('Acuidade com Arma', {
      page: 124,
      description: '<p>Quando usa uma arma corpo a corpo leve ou uma arma de arremesso, você pode usar sua Destreza em vez de Força nos testes de ataque e rolagens de dano.</p>',
      requisitos: 'Des 1.',
      effects: [
        effOff('Acuidade com Arma (Des no lugar de For)', ICONS.combate, 'Ative ao atacar com arma corpo a corpo leve ou de arremesso (substitui Força por Destreza no ataque e dano corpo a corpo; desative para armas que já usam Des).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '@des - @for' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '@des - @for' }
        ])
      ]
    }),
    combate('Arma Secundária Grande', {
      page: 124,
      description: '<p>Você pode empunhar duas armas de uma mão com o poder Estilo de Duas Armas.</p>',
      requisitos: 'Estilo de Duas Armas.'
    }),
    combate('Arremesso Potente', {
      page: 124,
      description: '<p>Quando usa uma arma de arremesso, você pode usar sua Força em vez de Destreza nos testes de ataque. Se você possuir o poder Ataque Poderoso, poderá usá-lo com armas de arremesso.</p>',
      requisitos: 'For 1, Estilo de Arremesso.',
      effects: [
        effOff('Arremesso Potente (For no lugar de Des)', ICONS.combate, 'Ative ao usar arma de arremesso (substitui Destreza por Força nos testes de ataque à distância).', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '@for - @des' }
        ])
      ]
    }),
    combate('Arremesso Múltiplo', {
      page: 124,
      execucao: 'free',
      custo: 1,
      description: '<p>Uma vez por rodada, quando faz um ataque com uma arma de arremesso, você pode gastar 1 PM para fazer um ataque adicional contra o mesmo alvo, arremessando outra arma de arremesso.</p>',
      requisitos: 'Des 1, Estilo de Arremesso.'
    }),
    combate('Ataque com Escudo', {
      page: 124,
      execucao: 'free',
      custo: 1,
      description: '<p>Uma vez por rodada, se estiver empunhando um escudo e fizer a ação agredir, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com o escudo. Este ataque não faz você perder o bônus do escudo na Defesa.</p>',
      requisitos: 'Estilo de Arma e Escudo.'
    }),
    combate('Ataque Pesado', {
      page: 124,
      execucao: 'free',
      custo: 1,
      description: '<p>Quando faz um ataque corpo a corpo com uma arma de duas mãos, você pode pagar 1 PM. Se fizer isso e acertar o ataque, além do dano você faz uma manobra derrubar ou empurrar contra o alvo como uma ação livre (use o resultado do ataque como o teste de manobra).</p>',
      requisitos: 'Estilo de Duas Mãos.'
    }),
    combate('Ataque Poderoso', {
      page: 124,
      execucao: 'free',
      custo: 0,
      description: '<p>Sempre que faz um ataque corpo a corpo, você pode sofrer –2 no teste de ataque para receber +5 na rolagem de dano.</p>',
      requisitos: 'For 1.',
      effects: [
        effOff('Ataque Poderoso (-2 Ataque / +5 Dano CaC)', ICONS.combate, 'Ative ao declarar Ataque Poderoso: sofre –2 no teste de ataque corpo a corpo para receber +5 na rolagem de dano corpo a corpo.', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '-2' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '5' }
        ])
      ]
    }),
    combate('Ataque Preciso', {
      page: 124,
      description: '<p>Se estiver empunhando uma arma corpo a corpo em uma das mãos e nada na outra, você recebe +2 na margem de ameaça e +1 no multiplicador de crítico com ela.</p>',
      requisitos: 'Estilo de Uma Arma.'
    }),
    combate('Bloqueio com Escudo', {
      page: 124,
      execucao: 'reaction',
      custo: 1,
      description: '<p>Quando sofre dano, você pode gastar 1 PM para receber redução de dano igual ao bônus na Defesa que seu escudo fornece contra este dano. Você só pode usar este poder se estiver usando um escudo.</p>',
      requisitos: 'Estilo de Arma e Escudo.'
    }),
    combate('Carga de Cavalaria', {
      page: 124,
      description: '<p>Quando faz uma investida montada, você causa +2d8 pontos de dano. Além disso, pode continuar se movendo depois do ataque. Você deve se mover em linha reta e seu movimento máximo ainda é o dobro do seu deslocamento.</p>',
      requisitos: 'Ginete.',
      effects: [
        effOff('Carga de Cavalaria (+2d8 Dano)', ICONS.combate, 'Ative ao realizar uma investida montada (+2d8 pontos de dano).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2d8' }
        ])
      ]
    }),
    combate('Combate Defensivo', {
      page: 125,
      execucao: 'free',
      custo: 0,
      description: '<p>Quando usa a ação agredir, você pode usar este poder. Se fizer isso, até seu próximo turno, sofre –2 em todos os testes de ataque, mas recebe +5 na Defesa.</p>',
      requisitos: 'Int 1.',
      effects: [
        effOff('Combate Defensivo (-2 Ataque / +5 Def)', ICONS.combate, 'Ative até seu próximo turno: sofre –2 em todos os testes de ataque e recebe +5 na Defesa.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    combate('Derrubar Aprimorado', {
      page: 125,
      execucao: 'free',
      custo: 1,
      description: '<p>Você recebe +2 em testes de ataque para derrubar. Quando derruba uma criatura com essa manobra, pode gastar 1 PM para fazer um ataque extra contra ela.</p>',
      requisitos: 'Combate Defensivo.',
      effects: [
        effOff('Derrubar Aprimorado (+2 manobra derrubar)', ICONS.combate, 'Ative ao realizar teste de ataque para a manobra derrubar (+2).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Desarmar Aprimorado', {
      page: 125,
      execucao: 'free',
      custo: 1,
      description: '<p>Você recebe +2 em testes de ataque para desarmar. Quando desarma uma criatura, pode gastar 1 PM para arremessar a arma dela para longe. Para definir onde a arma cai, role 1d8 para a direção (sendo “1” diretamente à sua frente, “2” à frente e à direita e assim por diante) e 1d6 para a distância (medida em quadrados de 1,5m a partir da criatura desarmada).</p>',
      requisitos: 'Combate Defensivo.',
      effects: [
        effOff('Desarmar Aprimorado (+2 manobra desarmar)', ICONS.combate, 'Ative ao realizar teste de ataque para a manobra desarmar (+2).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Disparo Preciso', {
      page: 125,
      description: '<p>Você pode fazer ataques à distância contra oponentes envolvidos em combate corpo a corpo sem sofrer a penalidade de –5 no teste de ataque.</p>',
      requisitos: 'Estilo de Disparo ou Estilo de Arremesso.'
    }),
    combate('Disparo Rápido', {
      page: 125,
      execucao: 'full',
      custo: 0,
      description: '<p>Se estiver empunhando uma arma de disparo que possa recarregar como ação livre e gastar uma ação completa para agredir, pode fazer um ataque adicional com ela. Se fizer isso, sofre –2 em todos os testes de ataque até o seu próximo turno.</p>',
      requisitos: 'Des 1, Estilo de Disparo.',
      effects: [
        effOff('Disparo Rápido (-2 Ataque)', ICONS.combate, 'Ative ao usar Disparo Rápido: sofre –2 em todos os testes de ataque até o próximo turno.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' }
        ])
      ]
    }),
    combate('Empunhadura Poderosa', {
      page: 125,
      description: '<p>Ao usar uma arma feita para uma categoria de tamanho maior que a sua, a penalidade que você sofre nos testes de ataque diminui para –2 (normalmente, usar uma arma de uma categoria de tamanho maior impõe –5 nos testes de ataque).</p>',
      requisitos: 'For 3.',
      effects: [
        effOff('Empunhadura Poderosa (-2 arma maior)', ICONS.combate, 'Ative ao empunhar arma de uma categoria de tamanho maior que a sua (penalidade reduzida para –2 em vez de –5).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '-2' }
        ])
      ]
    }),
    combate('Encouraçado', {
      page: 125,
      description: '<p>Se estiver usando uma armadura pesada, você recebe +2 na Defesa. Esse bônus aumenta em +2 para cada outro poder que você possua que tenha Encouraçado como pré-requisito.</p>',
      requisitos: 'Proficiência com armaduras pesadas.',
      effects: [
        effOff('Encouraçado (+2 Def base, armadura pesada)', ICONS.combate, 'Ative ao usar armadura pesada (+2 na Defesa; aumenta em +2 para cada outro poder que tenha Encouraçado como pré-requisito).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Esquiva', {
      page: 125,
      description: '<p>Você recebe +2 na Defesa e Reflexos.</p>',
      requisitos: 'Des 1.',
      effects: eff('Esquiva (+2 Def / +2 Ref)', ICONS.combate, 'Você recebe +2 na Defesa e Reflexos.', [
        { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
        { key: 'system.pericias.refl.outros', mode: 2, value: '2' }
      ])
    }),
    combate('Estilo de Arma e Escudo', {
      page: 125,
      description: '<p>Se você estiver usando um escudo, o bônus na Defesa que ele fornece aumenta em +2.</p>',
      requisitos: 'Treinado em Luta, proficiência com escudos.',
      effects: [
        effOff('Estilo de Arma e Escudo (+2 Def c/ escudo)', ICONS.combate, 'Ative enquanto estiver usando um escudo (+2 na Defesa).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Estilo de Arma Longa', {
      page: 125,
      description: '<p>Você recebe +2 em testes de ataque com armas alongadas e pode atacar alvos adjacentes com essas armas.</p>',
      requisitos: 'For 1, treinado em Luta.',
      effects: [
        effOff('Estilo de Arma Longa (+2 Ataque)', ICONS.combate, 'Ative ao atacar com armas alongadas (+2 em testes de ataque).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Estilo de Arremesso', {
      page: 125,
      description: '<p>Você pode sacar armas de arremesso como uma ação livre e recebe +2 nas rolagens de dano com elas. Se também possuir o poder Saque Rápido, também recebe +2 nos testes de ataque com essas armas.</p>',
      requisitos: 'Treinado em Pontaria.',
      effects: [
        effOff('Estilo de Arremesso (+2 Dano arremesso)', ICONS.combate, 'Ative ao atacar com armas de arremesso (+2 nas rolagens de dano).', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2' }
        ]),
        effOff('Estilo de Arremesso — c/ Saque Rápido (+2 Ataque)', ICONS.combate, 'Ative se também possuir Saque Rápido (+2 nos testes de ataque com armas de arremesso).', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Estilo de Disparo', {
      page: 125,
      description: '<p>Se estiver usando uma arma de disparo, você soma sua Destreza nas rolagens de dano.</p>',
      requisitos: 'Treinado em Pontaria.',
      effects: [
        effOff('Estilo de Disparo (+Des Dano à distância)', ICONS.combate, 'Ative ao usar arma de disparo (soma sua Destreza nas rolagens de dano à distância).', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '@des' }
        ])
      ]
    }),
    combate('Estilo de Duas Armas', {
      page: 125,
      description: '<p>Se estiver empunhando duas armas (e pelo menos uma delas for leve) e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –2 em todos os testes de ataque até o seu próximo turno. Se possuir Ambidestria, em vez disso não sofre penalidade para usá-lo.</p>',
      requisitos: 'Des 2, treinado em Luta.',
      effects: [
        effOff('Estilo de Duas Armas (-2 Ataque)', ICONS.combate, 'Ative ao atacar com duas armas sem Ambidestria (sofre –2 em todos os testes de ataque até o próximo turno).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' }
        ])
      ]
    }),
    combate('Estilo de Duas Mãos', {
      page: 128,
      description: '<p>Se estiver usando uma arma corpo a corpo com as duas mãos, você recebe +5 nas rolagens de dano. Este poder não pode ser usado com armas leves.</p>',
      requisitos: 'For 2, treinado em Luta.',
      effects: [
        effOff('Estilo de Duas Mãos (+5 Dano CaC)', ICONS.combate, 'Ative ao usar arma corpo a corpo não leve com as duas mãos (+5 nas rolagens de dano).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '5' }
        ])
      ]
    }),
    combate('Estilo de Uma Arma', {
      page: 128,
      description: '<p>Se estiver usando uma arma corpo a corpo em uma das mãos e nada na outra, você recebe +2 na Defesa e nos testes de ataque com essa arma (exceto ataques desarmados).</p>',
      requisitos: 'Treinado em Luta.',
      effects: [
        effOff('Estilo de Uma Arma (+2 Def / +2 Ataque CaC)', ICONS.combate, 'Ative ao empunhar arma corpo a corpo em uma mão e nada na outra (+2 Defesa e +2 ataque corpo a corpo).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Estilo Desarmado', {
      page: 128,
      description: '<p>Seus ataques desarmados causam 1d6 pontos de dano e podem causar dano letal ou não letal (sem penalidades).</p>',
      requisitos: 'Treinado em Luta.'
    }),
    combate('Fanático', {
      page: 128,
      description: '<p>Seu deslocamento não é reduzido por usar armaduras pesadas.</p>',
      requisitos: '12º nível de personagem, Encouraçado.'
    }),
    combate('Finta Aprimorada', {
      page: 128,
      execucao: 'move',
      custo: 0,
      description: '<p>Você recebe +2 em testes de Enganação para fintar e pode fintar como uma ação de movimento.</p>',
      requisitos: 'Treinado em Enganação.',
      effects: [
        effOff('Finta Aprimorada (+2 Enganação para fintar)', ICONS.combate, 'Ative ao realizar teste de Enganação para fintar (+2).', [
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Foco em Arma', {
      page: 128,
      description: '<p>Escolha uma arma. Você recebe +2 em testes de ataque com essa arma. Você pode escolher este poder outras vezes para armas diferentes.</p>',
      requisitos: 'Proficiência com a arma.',
      effects: [
        effOff('Foco em Arma (+2 Ataque)', ICONS.combate, 'Ative ao atacar com a arma escolhida (+2 em testes de ataque).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Ginete', {
      page: 128,
      description: '<p>Você passa automaticamente em testes de Cavalgar para não cair da montaria quando sofre dano. Além disso, não sofre penalidades para atacar à distância ou lançar magias quando montado.</p>',
      requisitos: 'Treinado em Cavalgar.'
    }),
    combate('Inexpugnável', {
      page: 128,
      description: '<p>Se estiver usando uma armadura pesada, você recebe +2 em todos os testes de resistência.</p>',
      requisitos: 'Encouraçado, 6º nível de personagem.',
      effects: [
        effOff('Inexpugnável (+2 Resistências, armadura pesada)', ICONS.combate, 'Ative ao usar armadura pesada (+2 em Fortitude, Reflexos e Vontade).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Mira Apurada', {
      page: 128,
      description: '<p>Quando usa a ação mirar, você recebe +2 em testes de ataque e na margem de ameaça com ataques à distância até o fim do turno.</p>',
      requisitos: 'Sab 1, Disparo Preciso.',
      effects: [
        effOff('Mira Apurada (+2 Ataque à distância)', ICONS.combate, 'Ative após usar a ação mirar (+2 em testes de ataque à distância; aplique +2 na margem de ameaça manualmente na arma).', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Piqueiro', {
      page: 128,
      execucao: 'reaction',
      custo: 1,
      description: '<p>Uma vez por rodada, se estiver empunhando uma arma alongada e um inimigo entrar voluntariamente em seu alcance corpo a corpo, você pode gastar 1 PM para fazer um ataque corpo a corpo contra este oponente com esta arma. Se o oponente tiver se aproximado fazendo uma investida, seu ataque causa dois dados de dano extra do mesmo tipo.</p>',
      requisitos: 'Estilo de Arma Longa.'
    }),
    combate('Presença Aterradora', {
      page: 128,
      execucao: 'action',
      custo: 1,
      description: '<p>Você pode gastar uma ação padrão e 1 PM para assustar todas as criaturas a sua escolha em alcance curto. Veja a perícia Intimidação para as regras de assustar.</p>',
      requisitos: 'Treinado em Intimidação.'
    }),
    combate('Proficiência', {
      page: 129,
      description: '<p>Escolha uma proficiência: armas marciais, armas de fogo, armaduras pesadas ou escudos (se for proficiente em armas marciais, você também pode escolher armas exóticas). Você recebe essa proficiência. Você pode escolher este poder outras vezes para proficiências diferentes.</p>'
    }),
    combate('Quebrar Aprimorado', {
      page: 129,
      execucao: 'free',
      custo: 1,
      description: '<p>Você recebe +2 em testes de ataque para quebrar. Quando reduz os PV de uma arma para 0 ou menos, você pode gastar 1 PM para realizar um ataque extra contra o usuário dela. O ataque adicional usa os mesmos valores de ataque e dano, mas os dados devem ser rolados novamente.</p>',
      requisitos: 'Ataque Poderoso.',
      effects: [
        effOff('Quebrar Aprimorado (+2 manobra quebrar)', ICONS.combate, 'Ative ao realizar teste de ataque para a manobra quebrar (+2).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Reflexos de Combate', {
      page: 129,
      description: '<p>Você ganha uma ação de movimento extra no seu primeiro turno de cada combate.</p>',
      requisitos: 'Des 1.'
    }),
    combate('Saque Rápido', {
      page: 129,
      description: '<p>Você recebe +2 em Iniciativa e pode sacar ou guardar itens como uma ação livre (em vez de ação de movimento). Além disso, a ação que você gasta para recarregar armas de disparo diminui em uma categoria (ação completa para padrão, padrão para movimento, movimento para livre).</p>',
      requisitos: 'Treinado em Iniciativa.',
      effects: eff('Saque Rápido (+2 Iniciativa)', ICONS.combate, 'Você recebe +2 em Iniciativa.', [
        { key: 'system.pericias.inic.outros', mode: 2, value: '2' }
      ])
    }),
    combate('Trespassar', {
      page: 129,
      execucao: 'free',
      custo: 1,
      description: '<p>Quando você faz um ataque corpo a corpo e reduz os pontos de vida do alvo para 0 ou menos, pode gastar 1 PM para fazer um ataque adicional contra outra criatura dentro do seu alcance.</p>',
      requisitos: 'Ataque Poderoso.'
    }),
    combate('Vitalidade', {
      page: 129,
      description: '<p>Você recebe +1 PV por nível de personagem e +2 em Fortitude.</p>',
      requisitos: 'Con 1.',
      effects: eff('Vitalidade (+2 Fortitude)', ICONS.combate, 'Você recebe +2 em Fortitude (+1 PV por nível de personagem aplicado conforme o nível).', [
        { key: 'system.pericias.fort.outros', mode: 2, value: '2' }
      ])
    }),

    // =========================================================================
    // PODERES DE DESTINO (20) — pp. 129–131
    // =========================================================================
    destino('Acrobático', {
      page: 129,
      description: '<p>Você pode usar sua Destreza em vez de Força em testes de Atletismo. Além disso, terreno difícil não reduz seu deslocamento nem o impede de realizar investidas.</p>',
      requisitos: 'Des 2.',
      effects: [
        effOff('Acrobático (Des no lugar de For em Atletismo)', ICONS.destino, 'Ative para substituir Força por Destreza em testes de Atletismo.', [
          { key: 'system.pericias.atle.outros', mode: 2, value: '@des - @for' }
        ])
      ]
    }),
    destino('Ao Sabor do Destino', {
      page: 129,
      description: '<p>Confiando em suas próprias habilidades (ou em sua própria sorte), você abre mão de usar itens mágicos. Sua autoconfiança fornece diversos benefícios, de acordo com seu nível de personagem e a tabela abaixo.</p>'
        + '<table><thead><tr><th>Nível</th><th>Benefício</th></tr></thead><tbody>'
        + '<tr><td>6º</td><td>+2 em uma perícia</td></tr>'
        + '<tr><td>7º</td><td>+1 na Defesa</td></tr>'
        + '<tr><td>8º</td><td>+1 nas rolagens de dano</td></tr>'
        + '<tr><td>9º</td><td>+1 em um atributo</td></tr>'
        + '<tr><td>11º</td><td>+2 em uma perícia</td></tr>'
        + '<tr><td>12º</td><td>+2 na Defesa</td></tr>'
        + '<tr><td>13º</td><td>+2 nas rolagens de dano</td></tr>'
        + '<tr><td>14º</td><td>+1 em um atributo</td></tr>'
        + '<tr><td>16º</td><td>+2 em uma perícia</td></tr>'
        + '<tr><td>17º</td><td>+3 na Defesa</td></tr>'
        + '<tr><td>18º</td><td>+3 nas rolagens de dano</td></tr>'
        + '<tr><td>19º</td><td>+1 em um atributo</td></tr>'
        + '</tbody></table>'
        + '<p>Os bônus não são cumulativos (os bônus em atributos e perícias devem ser aplicados num atributo ou perícia diferente a cada vez). Se você utilizar voluntariamente qualquer item mágico (exceto poções), perde o benefício deste poder até o fim da aventura. Você ainda pode lançar magias, receber magias benéficas ou beneficiar-se de itens usados por outros — por exemplo, pode “ir de carona” em um tapete voador, mas não pode você mesmo conduzi-lo.</p>',
      requisitos: '6º nível de personagem.',
      effects: [
        effOff('Ao Sabor do Destino — 7º (+1 Def)', ICONS.destino, 'Ative no 7º–11º nível sem usar itens mágicos (não cumulativo).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ]),
        effOff('Ao Sabor do Destino — 8º (+1 Dano)', ICONS.destino, 'Ative no 8º–12º nível sem usar itens mágicos (não cumulativo).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ]),
        effOff('Ao Sabor do Destino — 12º (+2 Def)', ICONS.destino, 'Ative no 12º–16º nível sem usar itens mágicos (não cumulativo).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]),
        effOff('Ao Sabor do Destino — 13º (+2 Dano)', ICONS.destino, 'Ative no 13º–17º nível sem usar itens mágicos (não cumulativo).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ]),
        effOff('Ao Sabor do Destino — 17º (+3 Def)', ICONS.destino, 'Ative a partir do 17º nível sem usar itens mágicos (não cumulativo).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '3' }
        ]),
        effOff('Ao Sabor do Destino — 18º (+3 Dano)', ICONS.destino, 'Ative a partir do 18º nível sem usar itens mágicos (não cumulativo).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '3' }
        ])
      ]
    }),
    destino('Aparência Inofensiva', {
      page: 130,
      description: '<p>A primeira criatura inteligente (Int –3 ou maior) que atacar você em uma cena deve fazer um teste de Vontade (CD Car). Se falhar, perderá sua ação. Este poder só funciona uma vez por cena; independentemente de a criatura falhar ou não no teste, poderá atacá-lo nas rodadas seguintes.</p>',
      requisitos: 'Car 1.'
    }),
    destino('Atlético', {
      page: 130,
      description: '<p>Você recebe +2 em Atletismo e +3m em seu deslocamento.</p>',
      requisitos: 'For 2.',
      effects: eff('Atlético (+2 Atletismo / +3m Desl.)', ICONS.destino, 'Você recebe +2 em Atletismo e +3m em seu deslocamento.', [
        { key: 'system.pericias.atle.outros', mode: 2, value: '2' },
        { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
      ])
    }),
    destino('Atraente', {
      page: 130,
      description: '<p>Você recebe +2 em testes de perícias baseadas em Carisma contra criaturas que possam se sentir fisicamente atraídas por você.</p>',
      requisitos: 'Car 1.',
      effects: [
        effOff('Atraente (+2 perícias de Carisma)', ICONS.destino, 'Ative contra criaturas que possam se sentir fisicamente atraídas por você (+2 em perícias baseadas em Carisma).', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
          { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
          { key: 'system.pericias.joga.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    destino('Comandar', {
      page: 130,
      execucao: 'move',
      custo: 1,
      description: '<p>Você pode gastar uma ação de movimento e 1 PM para gritar ordens para seus aliados em alcance médio. Eles recebem +1 em testes de perícia até o fim da cena.</p>',
      requisitos: 'Car 1.',
      effects: [
        effOff('Comandar (+1 em perícias)', ICONS.destino, 'Efeito para aliados em alcance médio até o fim da cena (+1 em testes de perícia).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    destino('Costas Largas', {
      page: 130,
      description: '<p>Seu limite de carga aumenta em 5 espaços e você pode se beneficiar de um item vestido adicional.</p>',
      requisitos: 'Con 1, For 1.',
      effects: eff('Costas Largas (+5 Carga)', ICONS.destino, 'Seu limite de carga aumenta em 5 espaços.', [
        { key: 'system.attributes.carga.bonus', mode: 2, value: '5' }
      ])
    }),
    destino('Foco em Perícia', {
      page: 130,
      execucao: 'free',
      custo: 1,
      description: '<p>Escolha uma perícia. Quando faz um teste dessa perícia, você pode gastar 1 PM para rolar dois dados e usar o melhor resultado. Você pode escolher este poder outras vezes para perícias diferentes. Este poder não pode ser aplicado em Luta e Pontaria (mas veja Foco em Arma).</p>',
      requisitos: 'Treinado na perícia escolhida.'
    }),
    destino('Inventário Organizado', {
      page: 130,
      description: '<p>Você soma sua Inteligência no limite de espaços que pode carregar. Para você, itens muito leves ou pequenos, que normalmente ocupam meio espaço, em vez disso ocupam 1/4 de espaço.</p>',
      requisitos: 'Int 1.',
      effects: [
        effOn('Inventário Organizado (+Int Carga)', ICONS.destino, 'Você soma sua Inteligência no limite de espaços que pode carregar.', [
          { key: 'system.attributes.carga.bonus', mode: 2, value: '@int' }
        ])
      ]
    }),
    destino('Investigador', {
      page: 130,
      description: '<p>Você recebe +2 em Investigação e soma sua Inteligência em Intuição.</p>',
      requisitos: 'Int 1.',
      effects: eff('Investigador (+2 Investigação)', ICONS.destino, 'Você recebe +2 em Investigação (soma Inteligência em Intuição).', [
        { key: 'system.pericias.inve.outros', mode: 2, value: '2' }
      ])
    }),
    destino('Lobo Solitário', {
      page: 130,
      description: '<p>Você recebe +1 em testes de perícia e Defesa se estiver sem nenhum aliado em alcance curto. Você não sofre penalidade por usar Cura em si mesmo.</p>',
      effects: [
        effOff('Lobo Solitário (+1 Perícias / +1 Def)', ICONS.destino, 'Ative quando estiver sem nenhum aliado em alcance curto (+1 em testes de perícia e Defesa).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    destino('Medicina', {
      page: 130,
      execucao: 'full',
      custo: 0,
      description: '<p>Você pode gastar uma ação completa para fazer um teste de Cura (CD 15) em uma criatura. Se você passar, ela recupera 1d6 PV, mais 1d6 para cada 5 pontos pelos quais o resultado do teste exceder a CD (2d6 com um resultado 20, 3d6 com um resultado 25 e assim por diante). Você só pode usar este poder uma vez por dia numa mesma criatura.</p>',
      requisitos: 'Sab 1, treinado em Cura.'
    }),
    destino('Parceiro', {
      page: 130,
      description: '<p>Você possui um parceiro animal ou humanoide que o acompanha em aventuras. Escolha os detalhes dele, como nome, aparência e personalidade. Em termos de jogo, é um parceiro iniciante de um tipo a sua escolha (veja a página 260). O parceiro obedece às suas ordens e se arrisca para ajudá-lo, mas, se for maltratado, pode parar de segui-lo (de acordo com o mestre). Se perder seu parceiro, você recebe outro no início da próxima aventura.</p>',
      requisitos: 'Treinado em Adestramento (parceiro animal) ou Diplomacia (parceiro humanoide), 5º nível de personagem.'
    }),
    destino('Sentidos Aguçados', {
      page: 130,
      description: '<p>Você recebe +2 em Percepção, não fica desprevenido contra inimigos que não possa perceber e, sempre que erra um ataque devido a camuflagem, pode rolar mais uma vez o dado da chance de falha.</p>',
      requisitos: 'Sab 1, treinado em Percepção.',
      effects: eff('Sentidos Aguçados (+2 Percepção)', ICONS.destino, 'Você recebe +2 em Percepção.', [
        { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
      ])
    }),
    destino('Sortudo', {
      page: 131,
      execucao: 'reaction',
      custo: 3,
      description: '<p>Quando faz um teste, você pode gastar 3 PM para rolá-lo novamente.</p>'
    }),
    destino('Surto Heroico', {
      page: 131,
      execucao: 'free',
      custo: 5,
      description: '<p>Uma vez por rodada, você pode gastar 5 PM para realizar uma ação padrão ou de movimento adicional.</p>'
    }),
    destino('Torcida', {
      page: 131,
      description: '<p>Você recebe +2 em testes de perícia e Defesa quando tem a torcida a seu favor. Entenda-se por “torcida” qualquer número de criaturas inteligentes em alcance médio que não esteja realizando nenhuma ação além de torcer por você.</p>',
      requisitos: 'Car 1.',
      effects: [
        effOff('Torcida (+2 Perícias / +2 Def)', ICONS.destino, 'Ative quando tiver uma torcida a seu favor em alcance médio (+2 em testes de perícia e Defesa).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    destino('Treinamento em Perícia', {
      page: 131,
      description: '<p>Você se torna treinado em uma perícia a sua escolha. Você pode escolher este poder outras vezes para perícias diferentes.</p>'
    }),
    destino('Venefício', {
      page: 131,
      description: '<p>Quando usa um veneno, você não corre risco de se envenenar acidentalmente. Além disso, a CD para resistir aos seus venenos aumenta em +2.</p>',
      requisitos: 'Treinado em Ofício (alquimista).',
      effects: [
        effOff('Venefício (+2 CD de venenos)', ICONS.destino, 'Ative apenas ao calcular a CD para resistir aos seus venenos (+2).', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    destino('Vontade de Ferro', {
      page: 131,
      description: '<p>Você recebe +1 PM para cada dois níveis de personagem e +2 em Vontade.</p>',
      requisitos: 'Sab 1.',
      effects: eff('Vontade de Ferro (+2 Vontade)', ICONS.destino, 'Você recebe +2 em Vontade (+1 PM para cada dois níveis de personagem aplicado conforme o nível).', [
        { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
      ])
    }),

    // =========================================================================
    // PODERES DE MAGIA (8) — p. 131
    // =========================================================================
    magia('Celebrar Ritual', {
      page: 131,
      execucao: 'action',
      custo: 0,
      description: '<p>Você pode lançar magias como rituais. Isso dobra seu limite de PM, mas muda a execução para 1 hora (ou o dobro, o que for maior) e exige um gasto de T$ 10 por PM gasto (em incensos, oferendas...). Assim, um arcanista de 8º nível pode lançar uma magia de 16 PM gastando T$ 160. Magias lançadas como rituais não podem ser armazenadas em itens.</p>',
      requisitos: 'Lançar magias, treinado em Misticismo ou Religião, 8º nível de personagem.'
    }),
    magia('Escrever Pergaminho', {
      page: 131,
      description: '<p>Você pode usar a perícia Ofício (escriba) para fabricar pergaminhos com magias que conheça. Veja a página 121 para a regra de fabricar itens e as páginas 333 e 341 para as regras de pergaminhos. De acordo com o mestre, você pode usar objetos similares, como runas, tabuletas de argila etc.</p>',
      requisitos: 'Lançar magias, habilidade de classe Magias, treinado em Ofício (escriba).'
    }),
    magia('Foco em Magia', {
      page: 131,
      description: '<p>Escolha uma magia que possa lançar. Seu custo diminui em –1 PM (cumulativo com outras reduções de custo). Você pode escolher este poder outras vezes para magias diferentes.</p>',
      effects: [
        effOff('Foco em Magia (-1 PM)', ICONS.magiaPoder, 'Ative ao lançar a magia escolhida (reduz o custo em –1 PM).', [
          { key: 'system.modificadores.custoPM', mode: 2, value: '-1' }
        ])
      ]
    }),
    magia('Magia Acelerada', {
      page: 131,
      execucao: 'free',
      custo: 4,
      description: '<p><em>Aprimoramento.</em> Muda a execução da magia para ação livre. Você só pode aplicar este aprimoramento em magias com execução de movimento, padrão ou completa e só pode lançar uma magia como ação livre por rodada. Custo: +4 PM.</p>',
      requisitos: 'Lançar magias de 2º círculo.'
    }),
    magia('Magia Ampliada', {
      page: 131,
      execucao: 'free',
      custo: 2,
      description: '<p><em>Aprimoramento.</em> Aumenta o alcance da magia em um passo (de curto para médio, de médio para longo) ou dobra a área de efeito da magia. Por exemplo, uma Bola de Fogo ampliada tem seu alcance aumentado para longo ou sua área aumentada para 12m de raio. Custo: +2 PM.</p>'
    }),
    magia('Magia Discreta', {
      page: 131,
      execucao: 'free',
      custo: 2,
      description: '<p><em>Aprimoramento.</em> Você lança a magia sem gesticular e falar, usando apenas concentração. Isso permite lançar magias com as mãos presas, amordaçado etc. Também permite lançar magias arcanas usando armadura sem teste de Misticismo. Outros personagens só percebem que você lançou uma magia se passarem num teste de Misticismo (CD 20). Custo: +2 PM.</p>'
    }),
    magia('Magia Ilimitada', {
      page: 131,
      description: '<p>Você soma seu atributo-chave no limite de PM que pode gastar numa magia. Por exemplo, um arcanista de 5º nível com Int 4 e este poder pode gastar até 9 PM em cada magia.</p>'
    }),
    magia('Preparar Poção', {
      page: 131,
      description: '<p>Você pode usar a perícia Ofício (alquimista) para fabricar poções com magias que conheça de 1º e 2º círculos. Veja a página 121 para a regra de fabricar itens e as páginas 333 e 341 para as regras de poções.</p>',
      requisitos: 'Lançar magias, habilidade de classe Magias, treinado em Ofício (alquimista).'
    }),

    // =========================================================================
    // PODERES CONCEDIDOS (72) — pp. 132–136
    // =========================================================================
    concedido('Afinidade com a Tormenta', {
      page: 132,
      deuses: ['Aharadak'],
      description: 'Você recebe +10 em testes de resistência contra efeitos da Tormenta, de suas criaturas e de devotos de Aharadak. Além disso, seu primeiro poder da Tormenta não conta para perda de Carisma.',
      effects: [
        effOff('Afinidade com a Tormenta (+10 Resistências)', godIcon(['Aharadak']), 'Ative contra efeitos da Tormenta, de suas criaturas e de devotos de Aharadak (+10 em testes de resistência).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '10' }
        ])
      ]
    }),
    concedido('Almejar o Impossível', {
      page: 132,
      deuses: ['Thwor', 'Valkaria'],
      description: 'Quando faz um teste de perícia, um resultado de 19 ou mais no dado sempre é um sucesso, não importando o valor a ser alcançado.'
    }),
    concedido('Anfíbio', {
      page: 132,
      deuses: ['Oceano'],
      description: 'Você pode respirar embaixo d’água e adquire deslocamento de natação igual a seu deslocamento terrestre.'
    }),
    concedido('Apostar com o Trapaceiro', {
      page: 132,
      deuses: ['Hyninn'],
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Quando faz um teste de perícia, você pode gastar 1 PM para apostar com Hyninn. Você e o mestre rolam 1d20, mas o mestre mantém o resultado dele em segredo. Você então escolhe entre usar seu próprio resultado ou o resultado oculto do mestre (neste caso, ele revela o resultado).'
    }),
    concedido('Armas da Ambição', {
      page: 132,
      deuses: ['Valkaria'],
      description: 'Você recebe +1 em testes de ataque e na margem de ameaça com armas nas quais é proficiente.',
      effects: [
        effOff('Armas da Ambição (+1 Ataque)', godIcon(['Valkaria']), 'Ative ao atacar com armas nas quais é proficiente (+1 em ataque; aplique +1 na margem de ameaça manualmente na arma).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    concedido('Arsenal das Profundezas', {
      page: 132,
      deuses: ['Oceano'],
      description: 'Você recebe +2 nas rolagens de dano com azagaias, lanças e tridentes e seu multiplicador de crítico com essas armas aumenta em +1.',
      effects: [
        effOff('Arsenal das Profundezas (+2 Dano)', godIcon(['Oceano']), 'Ative ao atacar com azagaias, lanças ou tridentes (+2 de dano; aplique +1 no multiplicador de crítico manualmente na arma).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    concedido('Astúcia da Serpente', {
      page: 132,
      deuses: ['Sszzaas'],
      description: 'Você recebe +2 em Enganação, Furtividade e Intuição.',
      effects: eff('Astúcia da Serpente (+2 Eng / Fur / Int)', godIcon(['Sszzaas']), 'Você recebe +2 em Enganação, Furtividade e Intuição.', [
        { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
        { key: 'system.pericias.furt.outros', mode: 2, value: '2' },
        { key: 'system.pericias.intu.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Ataque Piedoso', {
      page: 132,
      deuses: ['Lena', 'Thyatis'],
      description: 'Você pode usar armas corpo a corpo para causar dano não letal sem sofrer a penalidade de –5 no teste de ataque.'
    }),
    concedido('Aura de Medo', {
      page: 132,
      deuses: ['Kallyadranoch'],
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Você pode gastar 2 PM para gerar uma aura de medo de 9m de raio e duração até o fim da cena. Todos os inimigos que entrem na aura devem fazer um teste de Vontade (CD Car) ou ficam abalados até o fim da cena. Uma criatura que passe no teste de Vontade fica imune a esta habilidade por um dia.'
    }),
    concedido('Aura de Paz', {
      page: 132,
      deuses: ['Marah'],
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Você pode gastar 2 PM para gerar uma aura de paz com 9m de raio e duração de uma cena. Qualquer inimigo dentro da aura que tente fazer uma ação hostil contra você deve fazer um teste de Vontade (CD Car). Se falhar, perderá sua ação. Se passar, fica imune a esta habilidade por um dia.'
    }),
    concedido('Aura Restauradora', {
      page: 132,
      deuses: ['Lena'],
      description: 'Efeitos de cura usados por você e seus aliados em um raio de 9m recuperam +1 PV por dado.'
    }),
    concedido('Bênção do Mana', {
      page: 132,
      deuses: ['Wynna'],
      description: 'Você recebe +1 PM a cada nível ímpar.',
      effects: [
        effOn('Bênção do Mana (+1 PM por nível ímpar)', godIcon(['Wynna']), 'Você recebe +1 PM a cada nível ímpar (ceil(@nivel / 2)).', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: 'ceil(@nivel / 2)' }
        ])
      ]
    }),
    concedido('Carícia Sombria', {
      page: 132,
      deuses: ['Tenebra'],
      execucao: 'action',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM e uma ação padrão para cobrir sua mão com energia negativa e tocar uma criatura em alcance corpo a corpo. A criatura sofre 2d6 pontos de dano de trevas (Fortitude CD Sab reduz à metade) e você recupera PV iguais à metade do dano causado. Você pode aprender Toque Vampírico como uma magia divina. Se fizer isso, o custo dela diminui em –1 PM.'
    }),
    concedido('Centelha Mágica', {
      page: 132,
      deuses: ['Wynna'],
      description: 'Escolha uma magia arcana ou divina de 1º círculo. Você aprende e pode lançar essa magia.'
    }),
    concedido('Compreender os Ermos', {
      page: 132,
      deuses: ['Allihanna'],
      description: 'Você recebe +2 em Sobrevivência e pode usar Sabedoria para Adestramento (em vez de Carisma).',
      effects: eff('Compreender os Ermos (+2 Sobrevivência)', godIcon(['Allihanna']), 'Você recebe +2 em Sobrevivência.', [
        { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Conhecimento Enciclopédico', {
      page: 132,
      deuses: ['Tanna-Toh'],
      description: 'Você se torna treinado em duas perícias baseadas em Inteligência a sua escolha.'
    }),
    concedido('Conjurar Arma', {
      page: 132,
      deuses: ['Arsenal'],
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para invocar uma arma corpo a corpo ou de arremesso com a qual seja proficiente. A arma surge em sua mão, fornece +1 em testes de ataque e rolagens de dano, é considerada mágica e dura pela cena. Você não pode criar armas de disparo, mas pode criar 20 munições.',
      effects: [
        effOff('Conjurar Arma (+1 Ataque / +1 Dano)', godIcon(['Arsenal']), 'Ative enquanto empunhar a arma invocada (+1 em ataque e dano).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    concedido('Coragem Total', {
      page: 133,
      deuses: ['Arsenal', 'Khalmyr', 'Lin-Wu', 'Valkaria'],
      description: 'Você é imune a efeitos de medo, mágicos ou não. Este poder não elimina fobias raciais (como o medo de altura dos minotauros).',
      effects: [
        effOn('Coragem Total (Imune a medo)', godIcon(['Arsenal', 'Khalmyr', 'Lin-Wu', 'Valkaria']), 'Imune a efeitos de medo, mágicos ou não (exceto fobias raciais).', [
          { key: 'system.tracos.ic.value', mode: 2, value: 'abalado' },
          { key: 'system.tracos.ic.value', mode: 2, value: 'apavorado' }
        ])
      ]
    }),
    concedido('Cura Gentil', {
      page: 133,
      deuses: ['Lena'],
      description: 'Você soma seu Carisma aos PV restaurados por seus efeitos mágicos de cura.'
    }),
    concedido('Curandeira Perfeita', {
      page: 133,
      deuses: ['Lena'],
      description: 'Você sempre pode escolher 10 em testes de Cura. Além disso, não sofre penalidade por usar essa perícia sem uma maleta de medicamentos. Se possuir o item, recebe +2 no teste de Cura (ou +5, se ele for aprimorado).',
      effects: [
        effOff('Curandeira Perfeita — Maleta (+2 Cura)', godIcon(['Lena']), 'Ative ao usar Cura possuindo uma maleta de medicamentos (+2).', [
          { key: 'system.pericias.cura.outros', mode: 2, value: '2' }
        ]),
        effOff('Curandeira Perfeita — Maleta Aprimorada (+5 Cura)', godIcon(['Lena']), 'Ative ao usar Cura possuindo uma maleta de medicamentos aprimorada (+5, não cumulativo com +2).', [
          { key: 'system.pericias.cura.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    concedido('Dedo Verde', {
      page: 133,
      deuses: ['Allihanna'],
      magico: true,
      description: 'Você aprende e pode lançar Controlar Plantas. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Descanso Natural', {
      page: 133,
      deuses: ['Allihanna'],
      description: 'Para você, dormir ao relento conta como condição de descanso confortável.'
    }),
    concedido('Dom da Esperança', {
      page: 133,
      deuses: ['Marah'],
      description: 'Você soma sua Sabedoria em seus PV em vez de Constituição, e se torna imune às condições alquebrado, esmorecido e frustrado.',
      effects: [
        effOn('Dom da Esperança (Imunidades)', godIcon(['Marah']), 'Imune às condições alquebrado, esmorecido e frustrado.', [
          { key: 'system.tracos.ic.value', mode: 2, value: 'alquebrado' },
          { key: 'system.tracos.ic.value', mode: 2, value: 'esmorecido' },
          { key: 'system.tracos.ic.value', mode: 2, value: 'frustrado' }
        ]),
        effOff('Dom da Esperança (Sab no lugar de Con nos PV)', godIcon(['Marah']), 'Ative para substituir Constituição por Sabedoria nos PV (ajuste se já aplicado manualmente).', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '@sab - @con' }
        ])
      ]
    }),
    concedido('Dom da Imortalidade', {
      page: 133,
      deuses: ['Thyatis'],
      magico: true,
      description: 'Você é imortal. Sempre que morre, não importando o motivo, volta à vida após 3d6 dias. Apenas paladinos podem escolher este poder. Um personagem pode ter Dom da Imortalidade ou Dom da Ressurreição, mas não ambos.',
      extraReq: 'Paladino.'
    }),
    concedido('Dom da Profecia', {
      page: 133,
      deuses: ['Thyatis'],
      custo: 2,
      magico: true,
      description: 'Você pode lançar Augúrio. Caso aprenda novamente essa magia, seu custo diminui em –1 PM. Você também pode gastar 2 PM para receber +2 em um teste.',
      effects: [
        effOff('Dom da Profecia (+2 em um teste)', godIcon(['Thyatis']), 'Ative ao gastar 2 PM para receber +2 em um teste.', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    concedido('Dom da Ressurreição', {
      page: 133,
      deuses: ['Thyatis'],
      execucao: 'full',
      custo: 1,
      magico: true,
      description: 'Você pode gastar uma ação completa e todos os PM que possui (mínimo 1 PM) para tocar o corpo de uma criatura morta há menos de um ano e ressuscitá-la. A criatura volta à vida com 1 PV e 0 PM, e perde 1 ponto de Constituição permanentemente. Este poder só pode ser usado uma vez em cada criatura. Apenas clérigos podem escolher este poder. Um personagem pode ter Dom da Imortalidade ou Dom da Ressurreição, mas não ambos.',
      extraReq: 'Clérigo.'
    }),
    concedido('Dom da Verdade', {
      page: 133,
      deuses: ['Khalmyr'],
      execucao: 'free',
      custo: 2,
      description: 'Você pode pagar 2 PM para receber +5 em testes de Intuição, e em testes de Percepção contra Enganação e Furtividade, até o fim da cena.',
      effects: [
        effOff('Dom da Verdade (+5 Intuição)', godIcon(['Khalmyr']), 'Ative ao pagar 2 PM (+5 em Intuição até o fim da cena).', [
          { key: 'system.pericias.intu.outros', mode: 2, value: '5' }
        ]),
        effOff('Dom da Verdade (+5 Percepção vs Eng./Furt.)', godIcon(['Khalmyr']), 'Ative em testes de Percepção contra Enganação e Furtividade durante a cena (+5).', [
          { key: 'system.pericias.perc.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    concedido('Escamas Dracônicas', {
      page: 133,
      deuses: ['Kallyadranoch'],
      description: 'Você recebe +2 na Defesa e em Fortitude.',
      effects: eff('Escamas Dracônicas (+2 Def / +2 Fort)', godIcon(['Kallyadranoch']), 'Você recebe +2 na Defesa e em Fortitude.', [
        { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
        { key: 'system.pericias.fort.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Escudo Mágico', {
      page: 133,
      deuses: ['Wynna'],
      magico: true,
      description: 'Quando lança uma magia, você recebe um bônus na Defesa igual ao círculo da magia lançada até o início do seu próximo turno.'
    }),
    concedido('Espada Justiceira', {
      page: 133,
      deuses: ['Khalmyr'],
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para encantar sua espada (ou outra arma corpo a corpo de corte que esteja empunhando). Ela tem seu dano aumentado em um passo até o fim da cena.'
    }),
    concedido('Espada Solar', {
      page: 133,
      deuses: ['Azgher'],
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para fazer uma arma corpo a corpo de corte que esteja empunhando causar +1d6 de dano por fogo até o fim da cena.',
      effects: [
        effOff('Espada Solar (+1d6 fogo CaC)', godIcon(['Azgher']), 'Ative ao gastar 1 PM em arma corpo a corpo de corte (+1d6 de dano por fogo até o fim da cena).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' }
        ])
      ]
    }),
    concedido('Êxtase da Loucura', {
      page: 133,
      deuses: ['Aharadak', 'Nimb'],
      description: 'Toda vez que uma ou mais criaturas falham em um teste de Vontade contra uma de suas habilidades mágicas, você recebe 1 PM temporário cumulativo. Você pode ganhar um máximo de PM temporários por cena desta forma igual a sua Sabedoria.'
    }),
    concedido('Familiar Ofídico', {
      page: 133,
      deuses: ['Sszzaas'],
      description: 'Você recebe um familiar cobra (veja a página 38) que não conta em seu limite de parceiros.'
    }),
    concedido('Farsa do Fingidor', {
      page: 133,
      deuses: ['Hyninn'],
      description: 'Você aprende e pode lançar Criar Ilusão. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Fé Guerreira', {
      page: 133,
      deuses: ['Arsenal'],
      custo: 2,
      description: 'Você pode usar Sabedoria para Guerra (em vez de Inteligência). Além disso, em combate, quando vai fazer um teste de perícia, você pode gastar 2 PM para substituí-lo por um teste de Guerra (exceto para testes de ataque).',
      effects: [
        effOff('Fé Guerreira (Sab no lugar de Int em Guerra)', godIcon(['Arsenal']), 'Ative para substituir Inteligência por Sabedoria em testes de Guerra.', [
          { key: 'system.pericias.guer.outros', mode: 2, value: '@sab - @int' }
        ])
      ]
    }),
    concedido('Forma de Macaco', {
      page: 134,
      deuses: ['Hyninn'],
      execucao: 'full',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação completa e 2 PM para se transformar em um macaco. Você adquire tamanho Minúsculo (o que fornece +5 em Furtividade e –5 em testes de manobra) e recebe deslocamento de escalar 9m. Seu equipamento desaparece (e você perde seus benefícios) até você voltar ao normal, mas suas outras estatísticas não são alteradas. A transformação dura indefinidamente, mas termina caso você faça um ataque, lance uma magia ou sofra dano.',
      effects: [
        effOff('Forma de Macaco (+5 Furt / Escalar 9m)', godIcon(['Hyninn']), 'Ative transformado em macaco (+5 em Furtividade, deslocamento de escalar 9m; –5 em manobras não aplicado automaticamente).', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '5' },
          { key: 'system.attributes.movement.climb.base', mode: 4, value: '9' }
        ])
      ]
    }),
    concedido('Fulgor Solar', {
      page: 134,
      deuses: ['Azgher'],
      execucao: 'reaction',
      custo: 1,
      description: 'Você recebe redução de frio e trevas 5. Além disso, quando é alvo de um ataque você pode gastar 1 PM para emitir um clarão solar que deixa o atacante ofuscado por uma rodada.',
      effects: eff('Fulgor Solar (RD Frio/Trevas 5)', godIcon(['Azgher']), 'Você recebe redução de frio e trevas 5.', [
        { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '5' },
        { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '5' }
      ])
    }),
    concedido('Fúria Divina', {
      page: 134,
      deuses: ['Thwor'],
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Você pode gastar 2 PM para invocar uma fúria selvagem, tornando-se temível em combate. Até o fim da cena, você recebe +2 em testes de ataque e rolagens de dano corpo a corpo, mas não pode executar nenhuma ação que exija paciência ou concentração (como usar a perícia Furtividade ou lançar magias). Se usar este poder em conjunto com a habilidade Fúria, ela também dura uma cena (e não termina se você não atacar ou for alvo de uma ação hostil).',
      effects: [
        effOff('Fúria Divina (+2 Ataque / +2 Dano CaC)', godIcon(['Thwor']), 'Ative até o fim da cena ao gastar 2 PM (+2 em ataque e dano corpo a corpo).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    concedido('Golpista Divino', {
      page: 134,
      deuses: ['Hyninn'],
      description: 'Você recebe +2 em Enganação, Jogatina e Ladinagem.',
      effects: eff('Golpista Divino (+2 Eng / Jog / Lad)', godIcon(['Hyninn']), 'Você recebe +2 em Enganação, Jogatina e Ladinagem.', [
        { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
        { key: 'system.pericias.joga.outros', mode: 2, value: '2' },
        { key: 'system.pericias.ladi.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Habitante do Deserto', {
      page: 134,
      deuses: ['Azgher'],
      custo: 1,
      magico: true,
      description: 'Você recebe redução de fogo 10 e pode pagar 1 PM para criar água pura e potável suficiente para um odre (ou outro recipiente pequeno).',
      effects: eff('Habitante do Deserto (RD Fogo 10)', godIcon(['Azgher']), 'Você recebe redução de fogo 10.', [
        { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '10' }
      ])
    }),
    concedido('Inimigo de Tenebra', {
      page: 134,
      deuses: ['Azgher'],
      description: 'Seus ataques e habilidades causam +1d6 pontos de dano contra mortos-vivos. Quando você usa um efeito que gera luz, o alcance da iluminação dobra.',
      effects: [
        effOff('Inimigo de Tenebra (+1d6 vs mortos-vivos)', godIcon(['Azgher']), 'Ative contra mortos-vivos (+1d6 pontos de dano).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1d6' }
        ])
      ]
    }),
    concedido('Kiai Divino', {
      page: 134,
      deuses: ['Lin-Wu'],
      execucao: 'free',
      custo: 3,
      description: 'Uma vez por rodada, quando faz um ataque corpo a corpo, você pode pagar 3 PM. Se acertar o ataque, causa dano máximo, sem necessidade de rolar dados.'
    }),
    concedido('Liberdade Divina', {
      page: 134,
      deuses: ['Valkaria'],
      execucao: 'reaction',
      custo: 2,
      magico: true,
      description: 'Você pode gastar 2 PM para receber imunidade a efeitos de movimento por uma rodada.'
    }),
    concedido('Manto da Penumbra', {
      page: 134,
      deuses: ['Tenebra'],
      magico: true,
      description: 'Você aprende e pode lançar Escuridão. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Mente Analítica', {
      page: 134,
      deuses: ['Tanna-Toh'],
      description: 'Você recebe +2 em Intuição, Investigação e Vontade.',
      effects: eff('Mente Analítica (+2 Int / Inv / Von)', godIcon(['Tanna-Toh']), 'Você recebe +2 em Intuição, Investigação e Vontade.', [
        { key: 'system.pericias.intu.outros', mode: 2, value: '2' },
        { key: 'system.pericias.inve.outros', mode: 2, value: '2' },
        { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Mente Vazia', {
      page: 134,
      deuses: ['Lin-Wu'],
      description: 'Você recebe +2 em Iniciativa, Percepção e Vontade.',
      effects: eff('Mente Vazia (+2 Ini / Per / Von)', godIcon(['Lin-Wu']), 'Você recebe +2 em Iniciativa, Percepção e Vontade.', [
        { key: 'system.pericias.inic.outros', mode: 2, value: '2' },
        { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
        { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Mestre dos Mares', {
      page: 134,
      deuses: ['Oceano'],
      magico: true,
      description: 'Você pode falar com animais aquáticos (como o efeito da magia Voz Divina) e aprende e pode lançar Acalmar Animal, mas só contra criaturas aquáticas. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Olhar Amedrontador', {
      page: 134,
      deuses: ['Megalokk', 'Thwor'],
      magico: true,
      description: 'Você aprende e pode lançar Amedrontar. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Palavras de Bondade', {
      page: 134,
      deuses: ['Marah'],
      magico: true,
      description: 'Você aprende e pode lançar Enfeitiçar. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Percepção Temporal', {
      page: 134,
      deuses: ['Aharadak'],
      execucao: 'free',
      custo: 3,
      description: 'Você pode gastar 3 PM para somar sua Sabedoria (limitado por seu nível e não cumulativo com efeitos que somam este atributo) a seus ataques, Defesa e testes de Reflexos até o fim da cena.',
      effects: [
        effOff('Percepção Temporal (+Sab Ataque / Def / Ref)', godIcon(['Aharadak']), 'Ative ao gastar 3 PM até o fim da cena (soma Sabedoria — limitado ao nível e não cumulativo — a ataques, Defesa e Reflexos).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '@sab' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '@sab' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '@sab' }
        ])
      ]
    }),
    concedido('Pesquisa Abençoada', {
      page: 134,
      deuses: ['Tanna-Toh'],
      description: 'Se passar uma hora pesquisando seus livros e anotações, você pode rolar novamente um teste de perícia baseada em Inteligência ou Sabedoria que tenha feito desde a última cena. Se tiver acesso a mais livros, você recebe um bônus no teste: +2 para uma coleção particular ou biblioteca pequena e +5 para a biblioteca de um templo ou universidade.',
      effects: [
        effOff('Pesquisa Abençoada — Biblioteca pequena (+2)', godIcon(['Tanna-Toh']), 'Ative ao rerrolar teste de perícia Int/Sab com coleção particular ou biblioteca pequena (+2).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }
        ]),
        effOff('Pesquisa Abençoada — Templo/Universidade (+5)', godIcon(['Tanna-Toh']), 'Ative ao rerrolar teste de perícia Int/Sab com biblioteca de templo ou universidade (+5, não cumulativo com +2).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '5' }
        ])
      ]
    }),
    concedido('Poder Oculto', {
      page: 134,
      deuses: ['Nimb'],
      execucao: 'move',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 2 PM para invocar a força, a rapidez ou o vigor dos loucos. Role 1d6 para receber +2 em Força (1 ou 2), Destreza (3 ou 4) ou Constituição (5 ou 6) até o fim da cena. Você pode usar este poder várias vezes, mas bônus no mesmo atributo não são cumulativos.',
      effects: [
        effOff('Poder Oculto (+2 Força)', godIcon(['Nimb']), 'Ative quando rolar 1 ou 2 no 1d6 (+2 em Força até o fim da cena).', [
          { key: 'system.atributos.for.bonus', mode: 2, value: '2' }
        ]),
        effOff('Poder Oculto (+2 Destreza)', godIcon(['Nimb']), 'Ative quando rolar 3 ou 4 no 1d6 (+2 em Destreza até o fim da cena).', [
          { key: 'system.atributos.des.bonus', mode: 2, value: '2' }
        ]),
        effOff('Poder Oculto (+2 Constituição)', godIcon(['Nimb']), 'Ative quando rolar 5 ou 6 no 1d6 (+2 em Constituição até o fim da cena).', [
          { key: 'system.atributos.con.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    concedido('Presas Primordiais', {
      page: 135,
      deuses: ['Kallyadranoch', 'Megalokk'],
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para transformar seus dentes em presas afiadas até o fim da cena. Você recebe uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida. Se já possuir outro ataque natural de mordida, em vez disso, o dano desse ataque aumenta em dois passos.'
    }),
    concedido('Presas Venenosas', {
      page: 135,
      deuses: ['Sszzaas'],
      execucao: 'move',
      custo: 1,
      description: 'Você pode gastar uma ação de movimento e 1 PM para envenenar uma arma corpo a corpo que esteja empunhando. Em caso de acerto, a arma causa perda de 1d12 pontos de vida. A arma permanece envenenada até atingir uma criatura ou até o fim da cena, o que acontecer primeiro.'
    }),
    concedido('Rejeição Divina', {
      page: 135,
      deuses: ['Aharadak'],
      description: 'Você recebe resistência a magia divina +5.',
      effects: [
        effOff('Rejeição Divina (+5 Resistência vs magia divina)', godIcon(['Aharadak']), 'Ative em testes de resistência contra magias divinas (+5).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    }),
    concedido('Reparar Injustiça', {
      page: 135,
      deuses: ['Khalmyr'],
      execucao: 'reaction',
      custo: 2,
      description: 'Uma vez por rodada, quando um oponente em alcance curto acerta um ataque em você ou em um de seus aliados, você pode gastar 2 PM para fazer este oponente repetir o ataque, escolhendo o pior entre os dois resultados.'
    }),
    concedido('Sangue de Ferro', {
      page: 135,
      deuses: ['Arsenal'],
      execucao: 'free',
      custo: 3,
      magico: true,
      description: 'Você pode pagar 3 PM para receber +2 em rolagens de dano e redução de dano 5 até o fim da cena.',
      effects: [
        effOff('Sangue de Ferro (+2 Dano / RD 5)', godIcon(['Arsenal']), 'Ative ao pagar 3 PM até o fim da cena (+2 nas rolagens de dano e RD 5).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' },
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    concedido('Sangue Ofídico', {
      page: 135,
      deuses: ['Sszzaas'],
      description: 'Você recebe resistência a veneno +5 e a CD para resistir aos seus venenos aumenta em +2.',
      effects: [
        effOff('Sangue Ofídico (+5 Resistência vs veneno)', godIcon(['Sszzaas']), 'Ative em testes de resistência contra venenos (+5).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ]),
        effOff('Sangue Ofídico (+2 CD de venenos)', godIcon(['Sszzaas']), 'Ative apenas ao calcular a CD para resistir aos seus venenos (+2).', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    concedido('Servos do Dragão', {
      page: 135,
      deuses: ['Kallyadranoch'],
      execucao: 'full',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação completa e 2 PM para invocar 2d4+1 kobolds capangas em espaços desocupados em alcance curto. Você pode gastar uma ação de movimento para fazer os kobolds andarem (eles têm deslocamento 9m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (1d6–1 pontos de dano de perfuração cada). Os kobolds têm For –1, Des 1, Defesa 12, 1 PV e falham automaticamente em qualquer teste de resistência ou oposto. Eles desaparecem quando morrem ou no fim da cena. Os kobolds não agem sem receber uma ordem. Usos criativos para capangas fora de combate ficam a critério do mestre.'
    }),
    concedido('Sopro do Mar', {
      page: 135,
      deuses: ['Oceano'],
      execucao: 'action',
      custo: 1,
      magico: true,
      description: 'Você pode gastar uma ação padrão e 1 PM para soprar vento marinho em um cone de 6m. Criaturas na área sofrem 2d6 pontos de dano de frio (Reflexos CD Sab reduz à metade). Você pode aprender Sopro das Uivantes como uma magia divina. Se fizer isso, o custo dela diminui em –1 PM.'
    }),
    concedido('Sorte dos Loucos', {
      page: 135,
      deuses: ['Nimb'],
      execucao: 'reaction',
      custo: 1,
      description: 'Quando faz um teste, você pode pagar 1 PM para rolá-lo novamente (você pode fazer isso mais de uma vez por teste). Se ainda assim falhar, perde 1d6 PM para cada vez que utilizou este poder neste teste.'
    }),
    concedido('Talento Artístico', {
      page: 135,
      deuses: ['Marah'],
      description: 'Você recebe +2 em Acrobacia, Atuação e Diplomacia.',
      effects: eff('Talento Artístico (+2 Acr / Atu / Dip)', godIcon(['Marah']), 'Você recebe +2 em Acrobacia, Atuação e Diplomacia.', [
        { key: 'system.pericias.acro.outros', mode: 2, value: '2' },
        { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
        { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
      ])
    }),
    concedido('Teurgista Místico', {
      page: 135,
      deuses: ['Wynna'],
      description: 'Até uma magia de cada círculo que você aprender poderá ser escolhida entre magias divinas (se você for um conjurador arcano) ou entre magias arcanas (se for um conjurador divino).',
      extraReq: 'Habilidade de classe Magias.'
    }),
    concedido('Tradição de Lin-Wu', {
      page: 135,
      deuses: ['Lin-Wu'],
      description: 'Você considera a katana uma arma simples e, se for proficiente em armas marciais, recebe +1 na margem de ameaça com ela.'
    }),
    concedido('Transmissão da Loucura', {
      page: 135,
      deuses: ['Nimb'],
      magico: true,
      description: 'Você pode lançar Sussurros Insanos (CD Car). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Tropas Duyshidakk', {
      page: 135,
      deuses: ['Thwor'],
      execucao: 'full',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação completa e 2 PM para invocar 1d4+1 goblinoides capangas em espaços desocupados em alcance curto. Você pode gastar uma ação de movimento para fazer os goblinoides andarem (eles têm deslocamento 9m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (1d6+1 pontos de dano de corte cada). Os goblinoides têm For 1, Des 1, Defesa 15, 1 PV e falham automaticamente em qualquer teste de resistência ou oposto. Eles desaparecem quando morrem ou no fim da cena. Os goblinoides não agem sem receber uma ordem. Usos criativos para capangas fora de combate ficam a critério do mestre.'
    }),
    concedido('Urro Divino', {
      page: 136,
      deuses: ['Megalokk'],
      execucao: 'free',
      custo: 1,
      description: 'Quando faz um ataque ou lança uma magia, você pode pagar 1 PM para somar sua Constituição (mínimo +1) à rolagem de dano desse ataque ou magia.',
      effects: [
        effOff('Urro Divino (+Con Dano)', godIcon(['Megalokk']), 'Ative ao pagar 1 PM em um ataque ou magia (soma sua Constituição, mínimo +1, à rolagem de dano).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '@con' }
        ])
      ]
    }),
    concedido('Visão nas Trevas', {
      page: 136,
      deuses: ['Tenebra'],
      description: 'Você enxerga perfeitamente no escuro, incluindo em magias de escuridão.'
    }),
    concedido('Voz da Civilização', {
      page: 136,
      deuses: ['Tanna-Toh'],
      magico: true,
      description: 'Você está sempre sob efeito de Compreensão.'
    }),
    concedido('Voz da Natureza', {
      page: 136,
      deuses: ['Allihanna'],
      magico: true,
      description: 'Você pode falar com animais (como o efeito da magia Voz Divina) e aprende e pode lançar Acalmar Animal, mas só contra animais. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    concedido('Voz dos Monstros', {
      page: 136,
      deuses: ['Megalokk'],
      magico: true,
      description: 'Você conhece os idiomas de todos os monstros inteligentes e pode se comunicar livremente com monstros não inteligentes (Int –4 ou menor), como se estivesse sob efeito da magia Voz Divina.'
    }),
    concedido('Zumbificar', {
      page: 136,
      deuses: ['Tenebra'],
      execucao: 'full',
      custo: 3,
      magico: true,
      description: 'Você pode gastar uma ação completa e 3 PM para reanimar o cadáver de uma criatura Pequena ou Média adjacente por um dia. O cadáver funciona como um parceiro iniciante de um tipo a sua escolha entre combatente, fortão ou guardião. Além disso, quando sofre dano, você pode sacrificar esse parceiro; se fizer isso, você sofre apenas metade do dano, mas o cadáver é destruído.'
    }),

    // =========================================================================
    // PODERES DA TORMENTA (22) — pp. 136–137
    // =========================================================================
    tormenta('Anatomia Insana', {
      page: 136,
      description: 'Você tem 25% de chance (resultado “1” em 1d4) de ignorar o dano adicional de um acerto crítico ou ataque furtivo. A chance aumenta em +25% para cada dois outros poderes da Tormenta que você possui.'
    }),
    tormenta('Antenas', {
      page: 136,
      description: 'Você recebe +1 em Iniciativa, Percepção e Vontade. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: eff('Antenas (+1 Ini / Per / Von base)', ICONS.tormenta, 'Você recebe +1 em Iniciativa, Percepção e Vontade (+1 para cada dois outros poderes da Tormenta).', [
        { key: 'system.pericias.inic.outros', mode: 2, value: '1' },
        { key: 'system.pericias.perc.outros', mode: 2, value: '1' },
        { key: 'system.pericias.vont.outros', mode: 2, value: '1' }
      ])
    }),
    tormenta('Armamento Aberrante', {
      page: 136,
      execucao: 'move',
      custo: 1,
      description: 'Você pode gastar uma ação de movimento e 1 PM para produzir uma versão orgânica de qualquer arma corpo a corpo ou de arremesso com a qual seja proficiente — ela brota do seu braço, ombro ou costas como uma planta grotesca e então se desprende. O dano da arma aumenta em um passo para cada dois outros poderes da Tormenta que você possui. A arma dura pela cena, então se desfaz numa poça de gosma.',
      requisitos: 'Outro poder da Tormenta.'
    }),
    tormenta('Articulações Flexíveis', {
      page: 136,
      description: 'Você recebe +1 em Acrobacia, Furtividade e Reflexos. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: eff('Articulações Flexíveis (+1 Acr / Fur / Ref base)', ICONS.tormenta, 'Você recebe +1 em Acrobacia, Furtividade e Reflexos (+1 para cada dois outros poderes da Tormenta).', [
        { key: 'system.pericias.acro.outros', mode: 2, value: '1' },
        { key: 'system.pericias.furt.outros', mode: 2, value: '1' },
        { key: 'system.pericias.refl.outros', mode: 2, value: '1' }
      ])
    }),
    tormenta('Asas Insetoides', {
      page: 136,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para receber deslocamento de voo 9m até o fim do seu turno. O deslocamento aumenta em +1,5m para cada outro poder da Tormenta que você possui.',
      requisitos: 'Quatro outros poderes da Tormenta.',
      effects: [
        effOff('Asas Insetoides (Voo 9m base)', ICONS.tormenta, 'Ative ao gastar 1 PM até o fim do seu turno (voo 9m base; +1,5m por outro poder da Tormenta).', [
          { key: 'system.attributes.movement.fly.base', mode: 4, value: '9' }
        ])
      ]
    }),
    tormenta('Carapaça', {
      page: 136,
      description: 'Sua pele é recoberta por placas quitinosas. Você recebe +1 na Defesa. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: eff('Carapaça (+1 Defesa base)', ICONS.tormenta, 'Você recebe +1 na Defesa (+1 para cada dois outros poderes da Tormenta).', [
        { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
      ])
    }),
    tormenta('Corpo Aberrante', {
      page: 136,
      description: 'Crostas vermelhas em várias partes de seu corpo tornam seus ataques mais perigosos. Seu dano desarmado aumenta em um passo, mais um passo para cada quatro outros poderes da Tormenta que você possui.',
      requisitos: 'Outro poder da Tormenta.'
    }),
    tormenta('Cuspir Enxame', {
      page: 136,
      execucao: 'full',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação completa e 2 PM para criar um enxame de insetos rubros em um ponto a sua escolha em alcance curto e com duração sustentada. O enxame tem tamanho Médio e pode passar pelo espaço de outras criaturas. Uma vez por rodada, você pode gastar uma ação de movimento para mover o enxame 9m. No final do seu turno, o enxame causa 2d6 pontos de dano de ácido a qualquer criatura no espaço que ele estiver ocupando. Para cada dois outros poderes da Tormenta que possui, você pode gastar +1 PM quando usa este poder para aumentar o dano do enxame em +1d6.'
    }),
    tormenta('Dentes Afiados', {
      page: 137,
      execucao: 'free',
      custo: 1,
      description: 'Você recebe uma arma natural de mordida (dano 1d4, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.'
    }),
    tormenta('Desprezar a Realidade', {
      page: 137,
      execucao: 'free',
      custo: 2,
      description: 'Você pode gastar 2 PM para ficar no limiar da realidade até o início de seu próximo turno. Nesse estado, você ignora terreno difícil e causa 20% de chance de falha em efeitos usados contra você (não apenas ataques). Para cada dois outros poderes de Tormenta que você possuir, essa chance aumenta em 5% (máximo de 50%).',
      requisitos: 'Quatro outros poderes da Tormenta.'
    }),
    tormenta('Empunhadura Rubra', {
      page: 137,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para cobrir suas mãos com uma carapaça rubra. Até o final da cena, você recebe +1 em Luta. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: [
        effOff('Empunhadura Rubra (+1 Luta base)', ICONS.tormenta, 'Ative ao gastar 1 PM até o fim da cena (+1 em Luta; +1 para cada dois outros poderes da Tormenta).', [
          { key: 'system.pericias.luta.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    tormenta('Fome de Mana', {
      page: 137,
      description: 'Quando passa em um teste de resistência para resistir a uma habilidade mágica de um inimigo, você recebe 1 PM temporário cumulativo. Você pode ganhar um máximo de PM temporários por cena desta forma igual ao número de poderes da Tormenta que possui.'
    }),
    tormenta('Larva Explosiva', {
      page: 137,
      magico: true,
      description: 'Se uma criatura que tenha sofrido dano de sua mordida nesta cena for reduzida a 0 ou menos PV, ela explode em chuva cáustica, morrendo e causando 4d4 pontos de dano de ácido em criaturas adjacentes. Para cada dois outros poderes da Tormenta que você possui, o dano aumenta em +2d4. Você é imune a esse dano.',
      requisitos: 'Dentes Afiados.'
    }),
    tormenta('Legião Aberrante', {
      page: 137,
      description: 'Seu corpo se transforma em uma massa de insetos rubros. Você pode atravessar qualquer espaço por onde seja possível passar uma moeda (mas considera esses espaços como terreno difícil) e recebe +1 em testes contra manobras de combate e de resistência contra efeitos que tenham você como alvo (mas não efeitos de área). Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      requisitos: 'Anatomia Insana, três outros poderes da Tormenta.',
      effects: [
        effOff('Legião Aberrante (+1 Resistências vs alvo único)', ICONS.tormenta, 'Ative em testes de resistência contra efeitos de alvo único (+1 base; +1 para cada dois outros poderes da Tormenta; também aplica-se contra manobras de combate).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
        ])
      ]
    }),
    tormenta('Mãos Membranosas', {
      page: 137,
      description: 'Você recebe +1 em Atletismo, Fortitude e testes de agarrar. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: eff('Mãos Membranosas (+1 Atl / Fort base)', ICONS.tormenta, 'Você recebe +1 em Atletismo e Fortitude (+1 para cada dois outros poderes da Tormenta; também aplica-se a testes de agarrar).', [
        { key: 'system.pericias.atle.outros', mode: 2, value: '1' },
        { key: 'system.pericias.fort.outros', mode: 2, value: '1' }
      ])
    }),
    tormenta('Membros Estendidos', {
      page: 137,
      description: 'Seus braços e armas naturais são grotescamente mais longos que o normal, o que aumenta seu alcance natural para ataques corpo a corpo em +1,5m. Para cada quatro outros poderes da Tormenta que você possui, esse alcance aumenta em +1,5m.'
    }),
    tormenta('Membros Extras', {
      page: 137,
      execucao: 'free',
      custo: 2,
      description: 'Você possui duas armas naturais de patas insetoides que saem de suas costas, ombros ou flancos. Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 2 PM para fazer um ataque corpo a corpo extra com cada uma (dano 1d4, crítico x2, corte). Se possuir Ambidestria ou Estilo de Duas Armas, pode empunhar armas leves em suas patas insetoides (mas ainda precisa pagar 2 PM para atacar com elas e sofre a penalidade de –2 em todos os ataques).',
      requisitos: 'Quatro outros poderes da Tormenta.'
    }),
    tormenta('Mente Aberrante', {
      page: 137,
      magico: true,
      description: 'Você recebe resistência a efeitos mentais +1. Além disso, sempre que precisa fazer um teste de Vontade para resistir a uma habilidade, a criatura que usou essa habilidade sofre 1d6 pontos de dano psíquico. Para cada dois outros poderes da Tormenta que você possui o bônus em testes de resistência aumenta em +1 e o dano aumenta em +1d6.',
      effects: [
        effOff('Mente Aberrante (+1 Resistência vs efeitos mentais)', ICONS.tormenta, 'Ative em testes de resistência contra efeitos mentais (+1 base; +1 para cada dois outros poderes da Tormenta).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
        ])
      ]
    }),
    tormenta('Olhos Vermelhos', {
      page: 137,
      description: 'Você recebe visão no escuro e +1 em Intimidação. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: eff('Olhos Vermelhos (+1 Intimidação base)', ICONS.tormenta, 'Você recebe +1 em Intimidação (+1 para cada dois outros poderes da Tormenta).', [
        { key: 'system.pericias.inti.outros', mode: 2, value: '1' }
      ])
    }),
    tormenta('Pele Corrompida', {
      page: 137,
      description: 'Sua carne foi mesclada à matéria vermelha. Você recebe redução de ácido, eletricidade, fogo, frio, luz e trevas 2. Esta RD aumenta em +2 para cada dois outros poderes da Tormenta que você possui.',
      effects: eff('Pele Corrompida (RD Elemental 2 base)', ICONS.tormenta, 'Você recebe RD ácido, eletricidade, fogo, frio, luz e trevas 2 (+2 para cada dois outros poderes da Tormenta).', [
        { key: 'system.tracos.resistencias.acido.bonus', mode: 2, value: '2' },
        { key: 'system.tracos.resistencias.eletricidade.bonus', mode: 2, value: '2' },
        { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '2' },
        { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '2' },
        { key: 'system.tracos.resistencias.luz.bonus', mode: 2, value: '2' },
        { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '2' }
      ])
    }),
    tormenta('Sangue Ácido', {
      page: 137,
      description: 'Quando você sofre dano por um ataque corpo a corpo, o atacante sofre 1 ponto de dano de ácido por poder da Tormenta que você possui.'
    }),
    tormenta('Visco Rubro', {
      page: 137,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para expelir um líquido grosso e corrosivo. Até o final da cena, você recebe +1 nas rolagens de dano corpo a corpo. Este bônus aumenta em +1 para cada dois outros poderes da Tormenta que você possui.',
      effects: [
        effOff('Visco Rubro (+1 Dano CaC base)', ICONS.tormenta, 'Ative ao gastar 1 PM até o fim da cena (+1 nas rolagens de dano corpo a corpo; +1 para cada dois outros poderes da Tormenta).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1' }
        ])
      ]
    })
  ];
}

module.exports = buildPoderesGerais;
