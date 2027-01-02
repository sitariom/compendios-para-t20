#!/usr/bin/env node
/**
 * Novas magias de PUB-BESTIARIO-DE-ARTON (com Errata p. 190 aplicada):
 *   1. Megalon (Universal 3, Transmutação — Errata corrige de Encantamento!)
 *   2. Conjurar Noggs (Arcana 2, Convocação)
 */

const { ICONS, safeIcon, sourceLabel, buildSpellItem, buildActiveEffect } = require('./helpers');

function onUse(name, img, custo, description, { changes = [], flags = {} } = {}) {
  const aumenta = Boolean(flags.aumenta);
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.magiaTrans),
    disabled: true,
    transfer: false,
    origin: name,
    description,
    changes,
    flags: {
      tormenta20: {
        onuse: true,
        self: true,
        custo: String(custo),
        aumenta,
        attack: false,
        skill: false,
        ability: false,
        power: false,
        spell: false,
        consumable: false,
        items: '',
        durationScene: false,
        ...flags
      }
    }
  });
}

function buildMagias() {
  const megalonImg = safeIcon(ICONS.magiaTrans);
  const megalonAprs = [
    { custo: 2, rotulo: '+2 PM', descricao: 'muda o bônus de dano fornecido pelo parceiro para +2d8.' },
    { custo: 2, rotulo: '+2 PM', descricao: 'muda o bônus na Defesa fornecido pelo parceiro para +5.' },
    { custo: 4, rotulo: '+4 PM', descricao: 'além do normal, o parceiro fornece redução de dano 5.' },
    { custo: 4, rotulo: '+4 PM', descricao: 'muda o aumento de tamanho para duas categorias e o bônus em Força para +6. Requer 4º círculo.' }
  ];
  const megalon = buildSpellItem({
    name: 'Megalon',
    img: megalonImg,
    circulo: 3,
    tipo: 'uni',
    escola: 'tra', // Errata p. 190/194: Transmutação (antes Encantamento)
    execucao: 'action',
    alcance: 'touch',
    alvo: '1 animal ou monstro',
    duracao: 'scene',
    resistencia: { txt: 'Vontade evita', pericia: '', atributo: 'int', bonus: 0 },
    aprimoramentos: megalonAprs,
    description:
      '<p>Esta magia afeta apenas criaturas irracionais (Int –5 ou –4). Ela aumenta o tamanho do alvo em uma categoria e fornece <strong>Força +4</strong> e <strong>redução de dano 5</strong>. Se o alvo for um parceiro, ele passa a fornecer <strong>+2 na Defesa</strong> e, uma vez por rodada, <strong>+1d12 em uma rolagem de dano corpo a corpo</strong>. Estes benefícios se acumulam com quaisquer outros fornecidos pelo parceiro.</p>' +
      '<p><strong>+2 PM:</strong> muda o bônus de dano fornecido pelo parceiro para +2d8.</p>' +
      '<p><strong>+2 PM:</strong> muda o bônus na Defesa fornecido pelo parceiro para +5.</p>' +
      '<p><strong>+4 PM:</strong> além do normal, o parceiro fornece redução de dano 5.</p>' +
      '<p><strong>+4 PM:</strong> muda o aumento de tamanho para duas categorias e o bônus em Força para +6. Requer 4º círculo.</p>' +
      '<p><em>Errata oficial aplicada: escola alterada de Encantamento para Transmutação (p. 190).</em></p>'
  });
  megalon.system.source = sourceLabel(117);
  megalon.system.tags = ['Bestiário de Arton', 'JdA', 'Megalonte', 'Errata'];
  megalon.system.rolls = [
    {
      name: 'Dano extra do parceiro (base)',
      key: 'dano0',
      type: 'dano',
      parts: [['1d12', 'dano', '']],
      adaptavel: '',
      versatil: ''
    }
  ];
  megalon.effects = [];
  const megalonEffects = [
    buildActiveEffect({
      name: 'Megalon (Alvo: For +4 e RD 5)',
      img: megalonImg,
      disabled: true,
      transfer: false,
      origin: 'Megalon',
      description: 'Aumenta o tamanho do alvo em uma categoria e fornece Força +4 e redução de dano 5.',
      changes: [
        { key: 'system.atributos.for.bonus', mode: 2, value: '4', priority: 20 },
        { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }
      ],
      flags: { tormenta20: { onuse: false, durationScene: true } }
    }),
    buildActiveEffect({
      name: 'Megalon (Parceiro: +2 na Defesa)',
      img: megalonImg,
      disabled: true,
      transfer: false,
      origin: 'Megalon',
      description: 'Se o alvo for um parceiro, ele passa a fornecer +2 na Defesa e, uma vez por rodada, +1d12 em uma rolagem de dano corpo a corpo.',
      changes: [
        { key: 'system.attributes.defesa.bonus', mode: 2, value: '2', priority: 20 }
      ],
      flags: { tormenta20: { onuse: false, durationScene: true } }
    }),
    onUse('+2 PM: muda o bônus de dano fornecido pelo parceiro para +2d8.', megalonImg, 2, 'muda o bônus de dano fornecido pelo parceiro para +2d8.'),
    onUse('+2 PM: muda o bônus na Defesa fornecido pelo parceiro para +5.', megalonImg, 2, 'muda o bônus na Defesa fornecido pelo parceiro para +5.', {
      changes: [{ key: 'system.attributes.defesa.bonus', mode: 5, value: '5', priority: 25 }]
    }),
    onUse('+4 PM: além do normal, o parceiro fornece redução de dano 5.', megalonImg, 4, 'além do normal, o parceiro fornece redução de dano 5.', {
      changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 25 }]
    }),
    onUse('+4 PM: muda o aumento de tamanho para duas categorias e o bônus em Força para +6. Requer 4º círculo.', megalonImg, 4, 'muda o aumento de tamanho para duas categorias e o bônus em Força para +6. Requer 4º círculo.', {
      changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: '2', priority: 25 }]
    })
  ];

  const noggsImg = safeIcon(ICONS.magiaConv);
  const noggsAprs = [
    { custo: 2, rotulo: '+2 PM', descricao: 'aumenta o número de noggs conjurados em +1.' },
    { custo: 2, rotulo: '+2 PM', descricao: 'os noggs ganham a capacidade de atacar em equipe. Quando mais de um nogg ataca a mesma criatura no mesmo turno, seu dano total é somado e aplicado ao alvo como se fosse uma única fonte de dano. Requer 3º círculo.' }
  ];
  const noggs = buildSpellItem({
    name: 'Conjurar Noggs',
    img: noggsImg,
    circulo: 2,
    tipo: 'arc',
    escola: 'con',
    execucao: 'full',
    alcance: 'short',
    efeito: '4 noggs conjurados',
    duracao: 'sust',
    aprimoramentos: noggsAprs,
    description:
      '<p>Você conjura quatro noggs capangas de tamanho Médio em espaços desocupados dentro do alcance. Você pode gastar uma ação de movimento para fazer os noggs andarem (eles têm deslocamento 9m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (<strong>2d6 pontos de dano de corte</strong> cada). Os noggs são construtos com For 3, Des 1, Def 15 e todos os outros atributos nulos; eles têm 11 PV e falham automaticamente em qualquer teste de resistência ou oposto, mas são imunes a ácido e têm redução de corte e perfuração 5. Eles desaparecem quando são reduzidos a 0 PV ou no fim da cena. Os noggs não agem sem receber uma ordem. Usos criativos para capangas fora de combate ficam a critério do mestre.</p>' +
      '<p><strong>+2 PM:</strong> aumenta o número de noggs conjurados em +1.</p>' +
      '<p><strong>+2 PM:</strong> os noggs ganham a capacidade de atacar em equipe. Quando mais de um nogg ataca a mesma criatura no mesmo turno, seu dano total é somado e aplicado ao alvo como se fosse uma única fonte de dano. Requer 3º círculo.</p>'
  });
  noggs.system.source = sourceLabel(126);
  noggs.system.tags = ['Bestiário de Arton', 'JdA', 'Convocação', 'Construto'];
  noggs.system.rolls = [
    {
      name: 'Dano de cada Nogg',
      key: 'dano0',
      type: 'dano',
      parts: [['2d6', 'corte', '']],
      adaptavel: '',
      versatil: ''
    }
  ];
  noggs.effects = [];
  const noggsEffects = [
    onUse('+2 PM: aumenta o número de noggs conjurados em +1.', noggsImg, 2, 'aumenta o número de noggs conjurados em +1.', {
      flags: { aumenta: true }
    }),
    onUse('+2 PM: os noggs ganham a capacidade de atacar em equipe. Quando mais de um nogg ataca a mesma criatura no mesmo turno, seu dano total é somado e aplicado ao alvo como se fosse uma única fonte de dano. Requer 3º círculo.', noggsImg, 2, 'os noggs ganham a capacidade de atacar em equipe. Quando mais de um nogg ataca a mesma criatura no mesmo turno, seu dano total é somado e aplicado ao alvo como se fosse uma única fonte de dano. Requer 3º círculo.')
  ];

  return [
    { item: megalon, effects: megalonEffects, folderPath: ['3º Círculo', 'Transmutação'] },
    { item: noggs, effects: noggsEffects, folderPath: ['2º Círculo', 'Convocação'] }
  ];
}

module.exports = buildMagias;
