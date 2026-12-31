#!/usr/bin/env node
/**
 * Novas magias de PUB-BESTIARIO-DE-ARTON (com Errata p. 190 aplicada):
 *   1. Megalon (Universal 3, Transmutação — Errata corrige de Encantamento!)
 *   2. Conjurar Noggs (Arcana 2, Convocação)
 */

const { ICONS, safeIcon, sourceLabel, buildSpellItem, buildActiveEffect } = require('./helpers');

function onUse(name, img, custo, description, { changes = [], flags = {} } = {}) {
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
        aumenta: false,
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
  const megalon = buildSpellItem({
    name: 'Megalon',
    img: megalonImg,
    circulo: 3,
    tipo: 'uni',
    escola: 'tra', // Errata p. 190: Transmutação (antes Encantamento)
    execucao: 'action',
    alcance: 'touch',
    alvo: '1 animal ou monstro irracional (Int –5 ou –4)',
    duracao: 'scene',
    resistencia: { txt: 'Vontade evita', pericia: '', atributo: 'int', bonus: 0 },
    description: '<p>Esta magia afeta apenas criaturas irracionais (Int –5 ou –4). Ela aumenta o tamanho do alvo em uma categoria e fornece <strong>Força +4</strong> e <strong>redução de dano 5</strong>. Se o alvo for um parceiro, ele passa a fornecer <strong>+2 na Defesa</strong> e, uma vez por rodada, <strong>+1d12 em uma rolagem de dano corpo a corpo</strong>. Estes benefícios se acumulam com quaisquer outros fornecidos pelo parceiro.</p><p><em>Errata oficial aplicada: escola alterada de Encantamento para Transmutação (p. 190).</em></p>'
  });
  megalon.system.source = sourceLabel(117);
  megalon.system.tags = ['Bestiário de Arton', 'JdA', 'Megalonte', 'Errata'];
  megalon.effects = [];
  const megalonEffects = [
    onUse('+2 PM: dano do parceiro +2d8', megalonImg, 2, 'Muda o bônus de dano fornecido pelo parceiro para +2d8.'),
    onUse('+2 PM: Defesa do parceiro +5', megalonImg, 2, 'Muda o bônus na Defesa fornecido pelo parceiro para +5.'),
    onUse('+4 PM: parceiro fornece RD 5', megalonImg, 4, 'Além do normal, o parceiro fornece redução de dano 5.'),
    onUse('+4 PM: duas categorias de tamanho e For +6 (4º círculo)', megalonImg, 4, 'Muda o aumento de tamanho para duas categorias e o bônus em Força para +6. Requer 4º círculo.')
  ];

  const noggsImg = safeIcon(ICONS.magiaConv);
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
    description: '<p>Você conjura quatro noggs capangas de tamanho Médio em espaços desocupados dentro do alcance. Você pode gastar uma ação de movimento para fazer os noggs andarem (deslocamento 9m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (<strong>2d6 pontos de dano de corte</strong> cada). Os noggs são construtos com For 3, Des 1, Def 15 e todos os outros atributos nulos; têm 11 PV, falham automaticamente em testes de resistência ou opostos, mas são imunes a ácido e têm redução de corte e perfuração 5. Desaparecem ao chegar a 0 PV ou no fim da cena.</p>'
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
    onUse('+2 PM: +1 nogg conjurado', noggsImg, 2, 'Aumenta o número de noggs conjurados em +1.'),
    onUse('+2 PM: atacar em equipe (3º círculo)', noggsImg, 2, 'Quando mais de um nogg ataca a mesma criatura no mesmo turno, seu dano total é somado e aplicado como uma única fonte de dano. Requer 3º círculo.')
  ];

  return [
    { item: megalon, effects: megalonEffects, folderPath: ['3º Círculo', 'Transmutação'] },
    { item: noggs, effects: noggsEffects, folderPath: ['2º Círculo', 'Convocação'] }
  ];
}

module.exports = buildMagias;
