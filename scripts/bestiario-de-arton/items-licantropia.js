#!/usr/bin/env node
/**
 * Poderes e regras de Personagens Licantropos (Lobisomem, pp. 109–111 / PDF pp. 113–115):
 *   - Controlar Licantropia (Poder de Destino)
 *   - 5 Habilidades de Lobisomem (Aversão a Mitral, Empatia com Lobos, Maldição da Licantropia, Sentidos Aguçados, Transformação Incontrolável)
 *   - 2 Formas de Lobisomem (Forma Híbrida, Forma de Lobo)
 */

const { ICONS, makePowerEntry } = require('./helpers');

function buildLicantropia() {
  const out = [];

  out.push(makePowerEntry({
    name: 'Controlar Licantropia',
    tipo: 'geral',
    subtipo: 'destino',
    page: 111,
    img: ICONS.destino,
    custo: 3,
    execucao: 'full',
    tags: ['Licantropia', 'Lobisomem', 'Poder de Destino'],
    folderPath: ['Licantropia (Lobisomem)'],
    description: '<p>Você aprendeu uma forma de controlar sua licantropia. Você ainda é afetado quando presencia violência, mas, ao fazer um teste de Vontade para impedir a transformação, <strong>rola dois dados e usa o melhor resultado</strong>.</p><p>Se não estiver transformado pela maldição, pode gastar uma <strong>ação completa e 3 PM</strong> para assumir sua <em>forma híbrida</em> ou de <em>animal</em>, mantendo controle sobre suas ações (dura quanto quiser; reverte se ficar inconsciente ou morrer). Habilidades e efeitos que afetam a <em>Forma Selvagem</em> de um druida aplicam-se às suas formas de licantropo.</p><p><strong>Pré-requisito:</strong> saber que contraiu licantropia.</p>'
  }));

  const habilidades = [
    [
      'Aversão a Mitral (Lobisomem)',
      '<p>Você sofre <strong>1 ponto de dano adicional por dado de dano</strong> de ataques com armas de mitral e perde <strong>1d6 pontos de vida por rodada</strong> se estiver empunhando ou vestindo um item de mitral.</p>',
      []
    ],
    [
      'Empatia com Lobos (Lobisomem)',
      '<p>Você recebe <strong>+5 em testes de Adestramento com lobos e lobos-das-cavernas</strong> e pode usar esta perícia para mudar atitude e persuasão com estas criaturas.</p>',
      [{
        name: 'Empatia com Lobos (+5 Adestramento — condicional)',
        disabled: true,
        changes: [{ key: 'system.pericias.ades.outros', mode: 2, value: '5', priority: 20 }]
      }]
    ],
    [
      'Maldição da Licantropia (Lobisomem)',
      '<p>Um humanoide que sofra dano da sua mordida contrai <strong>licantropia</strong> (<strong>Fortitude CD Con evita</strong>).</p>',
      []
    ],
    [
      'Sentidos Aguçados (Lobisomem)',
      '<p>Você recebe <strong>faro</strong> e <strong>visão na penumbra</strong>.</p>',
      []
    ],
    [
      'Transformação Incontrolável (Lobisomem)',
      '<p>Você sofre os efeitos de <strong>licantropia</strong> (p. 109): após presenciar violência física letal, na próxima noite transforma-se na forma híbrida até o amanhecer (sem memórias). Ciente da condição, pode tentar <strong>Vontade CD 25 (+5 por teste anterior; –5 se participou ativamente)</strong> para evitar a transformação. Durante uma transformação involuntária, você fica sob controle do mestre. Pode ser curada por <em>Purificação</em> (com aprimoramento de maldição) ou efeitos equivalentes.</p>',
      []
    ],
    [
      'Forma Híbrida (Lobisomem)',
      '<p>Você se transforma em um lobo humanoide (equipamento vestido desaparece, mantendo efeitos). Recebe <strong>+2 em Força</strong>, uma arma natural de <strong>mordida (1d6)</strong> e duas armas naturais de <strong>garra (1d6 cada)</strong>. 1×/rodada, ao usar <em>agredir</em> com outra arma, pode gastar 1 PM para um ataque extra com mordida e 1 PM para um ataque extra com uma garra livre. Pode usar habilidades que exigem arma secundária com as garras.</p>',
      [{
        name: 'Forma Híbrida (+2 Força)',
        disabled: true,
        changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: '2', priority: 20 }]
      }]
    ],
    [
      'Forma de Lobo (Lobisomem)',
      '<p>Assume a forma de um lobo comum (não pode falar, empunhar itens ou lançar magias; mantém itens vestidos). Seu tamanho torna-se <strong>Médio</strong>, deslocamento <strong>15m</strong>, recebe <strong>+2 em Força</strong> e mordida (1d6; +1 ataque extra por 1 PM ao agredir; ao acertar, 1 PM permite manobra <em>derrubar</em>). Outras criaturas precisam passar em Percepção oposto por Enganação (+10) para notar que você não é um animal comum.</p>',
      [{
        name: 'Forma de Lobo (+2 Força / 15m)',
        disabled: true,
        changes: [
          { key: 'system.atributos.for.bonus', mode: 2, value: '2', priority: 20 },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15', priority: 20 }
        ]
      }]
    ]
  ];

  for (const [nm, desc, effects] of habilidades) {
    out.push(makePowerEntry({
      name: nm,
      tipo: 'geral',
      subtipo: 'geral',
      page: 111,
      img: nm.includes('Forma') ? ICONS.garra : ICONS.monstros,
      tags: ['Licantropia', 'Lobisomem'],
      folderPath: ['Licantropia (Lobisomem)'],
      description: desc,
      effects
    }));
  }

  return out;
}

module.exports = buildLicantropia;
