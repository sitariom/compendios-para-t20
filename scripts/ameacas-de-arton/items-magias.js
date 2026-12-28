#!/usr/bin/env node
/**
 * Capítulo 3 (Bazar Monstruoso) — Novas Magias e Aprimoramentos de Conjurar Mortos-vivos
 * Fonte: Tormenta 20 — Ameaças de Arton (JdA), pp. 404–405 (PDF pp. 406–407).
 *
 * Total: 8 entradas:
 *  - 7 Novas Magias (com aprimoramentos onuse: true e system.rolls[])
 *  - 1 Poder: Aprimoramentos: Conjurar Mortos-vivos (4 novos aprimoramentos)
 */

const {
  ICONS,
  safeIcon,
  escapeHtml,
  makeSpellEntry,
  makePowerEntry,
  buildActiveEffect
} = require('./helpers');

function sanitizeText(text) {
  return String(text || '')
    .replace(/\bCD\s*\d+\b/gi, 'CD da magia')
    .replace(/\.{3}/g, '…')
    .trim();
}

function makeOnUseEffect({ spellName, img, custo, rotulo, descricao, aumenta = false, changes = [] }) {
  const cleanDesc = sanitizeText(descricao);
  const cleanLabel = sanitizeText(rotulo || `+${custo} PM`);
  const costStr = String(custo ?? '0');
  const uniqueName = `${cleanLabel}: ${cleanDesc.length > 110 ? `${cleanDesc.slice(0, 107).trim()}…` : cleanDesc}`;

  return buildActiveEffect({
    name: uniqueName,
    img: safeIcon(img, ICONS.magiaDefault),
    disabled: true,
    type: 'base',
    transfer: false,
    description: cleanDesc,
    origin: spellName,
    changes,
    flags: {
      tormenta20: {
        onuse: true,
        self: true,
        custo: costStr,
        aumenta: Boolean(aumenta),
        aumentado: false,
        attack: false,
        skill: false,
        ability: false,
        power: false,
        spell: false,
        consumable: false,
        durationScene: false,
        equipment: false,
        items: ''
      }
    }
  });
}

function formatSpellDescription(paragraphs, aprimoramentos, componenteMaterial = '') {
  const parts = paragraphs
    .map((p) => sanitizeText(p))
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`);

  if (componenteMaterial) {
    parts.push(`<p><strong>Componente Material:</strong> ${escapeHtml(sanitizeText(componenteMaterial))}</p>`);
  }

  for (const ap of aprimoramentos) {
    const cleanDesc = sanitizeText(ap.descricao);
    const cleanRot = sanitizeText(ap.rotulo || `+${ap.custo} PM`);
    parts.push(`<p><strong>${escapeHtml(cleanRot)}:</strong> ${escapeHtml(cleanDesc)}</p>`);
  }

  return parts.join('');
}

function createSpell({
  name,
  circulo,
  tipo,
  escola,
  execucao = 'action',
  alcance = 'self',
  alvo = '',
  area = '',
  efeito = '',
  duracao = 'scene',
  resistencia = '',
  page,
  img,
  paragraphs = [],
  componenteMaterial = '',
  rolls = [],
  aprimoramentos = []
}) {
  const chosenImg = safeIcon(img, ICONS.magiaDefault);
  const structuredApr = aprimoramentos.map((ap) => ({
    custo: ap.custo,
    rotulo: sanitizeText(ap.rotulo || (ap.custo === 0 ? '+0 PM' : `+${ap.custo} PM`)),
    descricao: sanitizeText(ap.descricao)
  }));

  const description = formatSpellDescription(paragraphs, structuredApr, componenteMaterial);
  const safeRes = sanitizeText(resistencia);

  const entry = makeSpellEntry({
    name,
    circulo,
    tipo,
    escola,
    execucao,
    alcance,
    alvo,
    area,
    efeito,
    duracao,
    resistencia: safeRes,
    description,
    aprimoramentos: structuredApr,
    rolls,
    page,
    img: chosenImg
  });

  if (Array.isArray(rolls) && rolls.length > 0) {
    entry.item.system.rolls = rolls;
  }

  entry.item.system.chatFlavor = '';
  entry.item.effects = [];
  entry.effects = aprimoramentos.map((ap) =>
    makeOnUseEffect({
      spellName: name,
      img: chosenImg,
      custo: ap.custo,
      rotulo: ap.rotulo || (ap.custo === 0 ? '+0 PM' : `+${ap.custo} PM`),
      descricao: ap.descricao,
      aumenta: Boolean(ap.aumenta),
      changes: ap.changes || []
    })
  );

  return entry;
}

function buildMagias() {
  return [
    createSpell({
      name: 'Açoite Flamejante',
      circulo: 1,
      tipo: 'arc',
      escola: 'con',
      execucao: 'action',
      alcance: 'self',
      efeito: 'açoite de chamas criado em sua mão (veja texto)',
      duracao: 'sust',
      resistencia: 'Reflexos reduz parcial',
      page: 404,
      img: ICONS.magiaFogo,
      paragraphs: [
        'Um açoite de fogo surge em uma de suas mãos com a qual possa empunhar uma arma (essa mão fica ocupada pela duração da magia). Você pode usar uma ação padrão para causar 2d6 pontos de dano de fogo com o açoite em uma criatura em alcance curto e deixá-la em chamas e enredada enquanto estiver em chamas dessa forma. Passar na resistência reduz o dano à metade e evita as chamas.'
      ],
      rolls: [
        { name: 'Dano de fogo', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d6', 'fogo', '']] }
      ],
      aprimoramentos: [
        {
          custo: 2,
          rotulo: '+2 PM',
          descricao: 'muda a execução para movimento.',
          changes: [{ key: 'execucao', mode: 5, value: 'move', priority: 20 }]
        },
        {
          custo: 2,
          rotulo: '+2 PM',
          descricao: 'muda o dano para 4d6. Requer 2º círculo.',
          changes: [{ key: 'dano', mode: 5, value: '4d6', priority: 20 }]
        },
        {
          custo: 5,
          rotulo: '+5 PM',
          descricao: 'muda o dano para 6d6. Requer 3º círculo.',
          changes: [{ key: 'dano', mode: 5, value: '6d6', priority: 20 }]
        }
      ]
    }),

    createSpell({
      name: 'Dardo Gélido',
      circulo: 1,
      tipo: 'arc',
      escola: 'evo',
      execucao: 'action',
      alcance: 'short',
      alvo: '1 criatura',
      duracao: 'instant',
      resistencia: 'Fortitude parcial',
      page: 404,
      img: ICONS.magiaGelo,
      paragraphs: [
        'Você dispara um dardo de gelo contra o alvo, que sofre 2d6 pontos de dano de frio e fica lento por 1 rodada. Passar no teste de resistência reduz o dano à metade e evita a condição.'
      ],
      rolls: [
        { name: 'Dano de frio', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d6', 'frio', '']] }
      ],
      aprimoramentos: [
        {
          custo: 1,
          rotulo: '+1 PM',
          aumenta: true,
          descricao: 'aumenta o dano em +1d6.',
          changes: [{ key: 'dano', mode: 0, value: '1d6', priority: 20 }]
        },
        {
          custo: 1,
          rotulo: '+1 PM',
          aumenta: true,
          descricao: 'aumenta o número de alvos em +1 (total de alvos limitado pelo círculo máximo de magia que você pode lançar).',
          changes: []
        }
      ]
    }),

    createSpell({
      name: 'Invocar Fagulha Elemental',
      circulo: 2,
      tipo: 'arc',
      escola: 'con',
      execucao: 'full',
      alcance: 'short',
      efeito: 'familiar elemental',
      duracao: 'sust',
      page: 404,
      img: ICONS.magiaDefault,
      paragraphs: [
        'Você transforma uma porção de um elemento inerte em uma criatura elemental Pequena do tipo do elemento alvo. Por exemplo, lançar esta magia em um copo de água cria um elemental da água. Você pode criar elementais do ar, da água, do fogo e da terra com esta magia. O elemental obedece a todos os seus comandos e funciona como um familiar comum (Tormenta20, p. 38) ou elemental. O elemental auxilia apenas você e não conta em seu limite de parceiros.'
      ],
      rolls: [],
      aprimoramentos: [
        {
          custo: 1,
          rotulo: '+1 PM',
          descricao: 'além do normal, o elemental fornece redução 10 contra o dano correspondente a seu tipo.',
          changes: []
        },
        {
          custo: 2,
          rotulo: '+2 PM',
          descricao: 'em vez do normal, o elemental recebe a habilidade de dois familiares, um comum e um elemental.',
          changes: []
        }
      ]
    }),

    createSpell({
      name: 'Jato Corrosivo',
      circulo: 1,
      tipo: 'arc',
      escola: 'evo',
      execucao: 'action',
      alcance: 'self',
      area: 'linha de 9m',
      duracao: 'instant',
      resistencia: 'Reflexos reduz à metade',
      page: 404,
      img: ICONS.magiaAcido,
      paragraphs: [
        'Você dispara um jato, que causa 2d6 pontos de dano de ácido às criaturas na área. Contra construtos e objetos soltos, a magia causa +1 ponto de dano por dado.'
      ],
      rolls: [
        { name: 'Dano de ácido', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d6', 'acido', '']] }
      ],
      aprimoramentos: [
        {
          custo: 1,
          rotulo: '+1 PM',
          aumenta: true,
          descricao: 'aumenta o dano em +1d6.',
          changes: [{ key: 'dano', mode: 0, value: '1d6', priority: 20 }]
        },
        {
          custo: 1,
          rotulo: '+1 PM',
          descricao: 'muda a resistência para Reflexos parcial. Se passar, a criatura reduz o dano à metade; se falhar, fica vulnerável.',
          changes: []
        }
      ]
    }),

    createSpell({
      name: 'Katana Celestial',
      circulo: 5,
      tipo: 'div',
      escola: 'evo',
      execucao: 'action',
      alcance: 'self',
      area: 'linha de 60m ou duas linhas de 30m',
      duracao: 'instant',
      resistencia: 'Reflexos parcial',
      page: 404,
      img: ICONS.magiaLuz,
      paragraphs: [
        'Um golpe vindo dos céus risca o campo de batalha. Se escolher duas linhas, cada uma deve seguir em uma direção diferente, criando um corte em “V”. Criaturas na área sofrem 12d8 pontos de dano de luz (ou 12d12, se forem mortos-vivos) e ficam cegas e surdas até o fim da cena (Reflexos reduz à metade e evita as condições).'
      ],
      rolls: [
        { name: 'Dano de luz', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['12d8', 'luz', '']] },
        { name: 'Dano de luz (mortos-vivos)', key: 'dano1', type: 'dano', adaptavel: '', versatil: '', parts: [['12d12', 'luz', '']] }
      ],
      aprimoramentos: [
        {
          custo: 3,
          rotulo: '+3 PM',
          aumenta: true,
          descricao: 'aumenta o dano em +2d8 (ou +2d12 contra mortos-vivos).',
          changes: [{ key: 'dano', mode: 0, value: '2d8', priority: 20 }]
        },
        {
          custo: 6,
          rotulo: '+6 PM',
          descricao: 'muda a área para uma linha de 120m ou quatro linhas de 30m em direções opostas, formando um “X”.',
          changes: []
        }
      ]
    }),

    createSpell({
      name: 'Momento de Tormenta',
      circulo: 2,
      tipo: 'uni',
      escola: 'con',
      execucao: 'full',
      alcance: 'self',
      area: 'cubo de 30m',
      duracao: 'sust',
      resistencia: 'veja texto',
      page: 404,
      img: ICONS.magiaTrevas,
      paragraphs: [
        'Uma nuvem rubra surge acima do conjurador. Uma vez por turno, você pode gastar uma ação de movimento para fazer a nuvem manifestar um dos fenômenos a seguir.',
        'Chuva ácida. Gotas corrosivas causam 6d4 pontos de dano de ácido em todas as criaturas na área.',
        'Neblina venenosa. Uma neblina faz com que todas as criaturas na área percam 2d12 PV por veneno (Fortitude evita).',
        'Raios escarlates. Até 6 inimigos aleatórios na área sofrem 6d8 pontos de dano de eletricidade (Reflexos reduz à metade).',
        'Pesadelos reais. Cada criatura na área sofre 4d6 pontos de dano psíquico e perde 1d4 PM (Vontade reduz o dano à metade e evita a perda de PM).',
        'Esta magia só pode ser aprendida e lançada por conjuradores que tenham observado uma área de Tormenta pelo menos uma vez. Sua divulgação é proibida e seu uso é permitido apenas em áreas controladas na Academia Arcana e outros lugares restritos, para estudar o fenômeno da Tormenta. Usar esta magia em qualquer outro ponto do Reinado é um crime enquadrado na décima-primeira infração do Vigintílogo.'
      ],
      rolls: [
        { name: 'Chuva ácida', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['6d4', 'acido', '']] },
        { name: 'Neblina venenosa (perda)', key: 'dano1', type: 'dano', adaptavel: '', versatil: '', parts: [['2d12', 'perda', '']] },
        { name: 'Raios escarlates', key: 'dano2', type: 'dano', adaptavel: '', versatil: '', parts: [['6d8', 'eletricidade', '']] },
        { name: 'Pesadelos reais (dano)', key: 'dano3', type: 'dano', adaptavel: '', versatil: '', parts: [['4d6', 'psiquico', '']] },
        { name: 'Pesadelos reais (perda de PM)', key: 'dano4', type: 'formula', adaptavel: '', versatil: '', parts: [['1d4', '', '']] }
      ],
      aprimoramentos: [
        {
          custo: 3,
          rotulo: '+3 PM',
          aumenta: true,
          descricao: 'aumenta o dano em +1 dado do mesmo tipo.',
          changes: []
        },
        {
          custo: 5,
          rotulo: '+5 PM',
          descricao: 'além do normal, criaturas na área ficam alquebradas enquanto permanecerem na área.',
          changes: []
        },
        {
          custo: 5,
          rotulo: '+5 PM (Apenas Devotos de Aharadak)',
          descricao: 'muda a área para círculo de 1km de raio.',
          changes: []
        }
      ]
    }),

    createSpell({
      name: 'Transformação em Dragão',
      circulo: 4,
      tipo: 'arc',
      escola: 'tra',
      execucao: 'full',
      alcance: 'self',
      alvo: 'você',
      duracao: 'sust',
      page: 405,
      img: ICONS.magiaDragao,
      paragraphs: [
        'Esta magia invoca o poder de um dragão, causando mutações no conjurador que o tornam semelhante a uma criatura dracônica. Você recebe +2 em Força, Constituição, Inteligência e Carisma (esse aumento não oferece PV, PM ou perícias adicionais), +5 na Defesa e redução 30 contra o elemento do sopro do dragão cujo componente material você usou. Uma vez por rodada, você pode gastar uma ação padrão para exalar um sopro que causa 8d6+8 pontos de dano do elemento correspondente em um cone de 9m (Reflexos reduz à metade).'
      ],
      componenteMaterial: 'uma peça de couro de dragão ou uma escama de dragão no valor de T$ 1.000.',
      rolls: [
        { name: 'Sopro de dragão', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['8d6+8', 'fogo', '']] },
        { name: 'Mordida (+3 PM)', key: 'dano1', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'corte', '']] }
      ],
      aprimoramentos: [
        {
          custo: 2,
          rotulo: '+2 PM',
          aumenta: true,
          descricao: 'aumenta o dano do sopro em +1d6+1.',
          changes: [{ key: 'dano', mode: 0, value: '1d6+1', priority: 20 }]
        },
        {
          custo: 2,
          rotulo: '+2 PM',
          aumenta: true,
          descricao: 'aumenta o bônus na Defesa em +1.',
          changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '1', priority: 20 }]
        },
        {
          custo: 6,
          rotulo: '+6 PM',
          descricao: 'além do normal, asas de couro brotam de suas costas. Você recebe deslocamento de voo 18m.',
          changes: [{ key: 'system.attributes.movement.fly', mode: 5, value: '18', priority: 20 }]
        },
        {
          custo: 3,
          rotulo: '+3 PM',
          descricao: 'você recebe uma arma natural de mordida (1d6, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida. Se já possuir uma mordida, em vez disso seu dano aumenta em dois passos.',
          changes: []
        },
        {
          custo: 3,
          rotulo: '+3 PM',
          descricao: 'o bônus em atributos se torna +4.',
          changes: [
            { key: 'system.atributos.for.bonus', mode: 2, value: '4', priority: 20 },
            { key: 'system.atributos.con.bonus', mode: 2, value: '4', priority: 20 },
            { key: 'system.atributos.int.bonus', mode: 2, value: '4', priority: 20 },
            { key: 'system.atributos.car.bonus', mode: 2, value: '4', priority: 20 }
          ]
        }
      ]
    }),

    // =========================================================================
    // CONJURAR MORTOS-VIVOS: NOVOS APRIMORAMENTOS (p. 405)
    // =========================================================================
    makePowerEntry({
      name: 'Aprimoramentos: Conjurar Mortos-vivos',
      tipo: 'geral',
      subtipo: 'magia',
      page: 405,
      img: ICONS.magiaTrevas,
      tags: ['Ameaças de Arton', 'JdA', 'Magia', 'Conjurar Mortos-vivos'],
      folderPath: ['Geral', 'Magia'],
      description:
        '<p>A critério do mestre, a magia <em>Conjurar Mortos-vivos</em> pode ser usada para invocar outros tipos de mortos-vivos, usando os aprimoramentos descritos a seguir:</p>' +
        '<ul>' +
        '<li><strong>+2 PM (Apenas Arcanos):</strong> em vez de esqueletos, conjura <strong>soterrados</strong>. Requer 3º círculo. <em>Soterrado:</em> como esqueletos, mas causam dano de frio. Além disso, criaturas atingidas por um soterrado devem passar num teste de Fortitude ou ficam enredadas por 1 rodada.</li>' +
        '<li><strong>+3 PM:</strong> em vez de esqueletos, conjura <strong>fúrias de Tauron</strong>. Requer 3º círculo. <em>Fúria de Tauron:</em> como esqueletos, mas têm tamanho Pequeno, deslocamento de voo 12m, a habilidade incorpóreo, Des 5, Defesa 18 e causam 1d6 pontos de dano de trevas mais 1d6 pontos de dano de fogo. Além disso, criaturas vivas atingidas ficam desprevenidas por 1 rodada e em chamas (Fort CD igual à da magia evita).</li>' +
        '<li><strong>+3 PM (Apenas Devotos de Arsenal):</strong> em vez de esqueletos, conjura <strong>guerreiros perpétuos</strong>. Requer 3º círculo. <em>Guerreiro Perpétuo:</em> como esqueletos, mas têm For 5, Des 4, Defesa 33, a habilidade incorpóreo e causam 3d6 pontos de dano de impacto duas vezes por ação.</li>' +
        '<li><strong>+3 PM (Apenas Devotos de Sszzaas):</strong> em vez de esqueletos, conjura <strong>zumbis peçonha</strong>. Requer 3º círculo. <em>Zumbi Peçonha:</em> como esqueletos, mas têm For 3, Des 1, Defesa 25 e causam 1d8+1 pontos de dano de trevas mais perda de 2d6 PV por veneno. Além disso, criaturas atingidas por um zumbi peçonha ficam atordoadas por 1 rodada (apenas uma vez por cena) e depois fracas (Fort reduz para fracas por 1 rodada).</li>' +
        '</ul>'
    })
  ];
}

module.exports = buildMagias();
