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
    // CONJURAR MONSTRO (AMEAÇAS DE ARTON) — Base JdA + Aprimoramentos Kobold (p. 181)
    // =========================================================================
    createSpell({
      name: 'Conjurar Monstro (Ameaças de Arton)',
      circulo: 1,
      tipo: 'arc',
      escola: 'con',
      execucao: 'full',
      alcance: 'short',
      efeito: '1 criatura conjurada',
      duracao: 'sust',
      page: 181,
      img: 'systems/tormenta20/icons/magias/conjurar-monstro.webp',
      paragraphs: [
        'Você conjura um monstro Pequeno que ataca seus inimigos. Você escolhe a aparência do monstro e o tipo de dano que ele pode causar, entre corte, impacto e perfuração. No entanto, ele não é uma criatura real, e sim uma criatura feita de energia. Se for destruído, ou quando a magia acaba, desaparece com um brilho, sem deixar nada para trás. Você só pode ter um monstro conjurado por esta magia por vez. O monstro surge em um espaço desocupado a sua escolha dentro do alcance e age no início de cada um de seus turnos, a partir da próxima rodada. O monstro tem deslocamento 9m e pode fazer uma ação de movimento por rodada. Você pode gastar uma ação padrão para dar uma das seguintes ordens a ele. Mover: o monstro se movimenta o dobro do deslocamento nessa rodada. Atacar: o monstro causa 2d4+2 pontos de dano de corte, impacto ou perfuração a uma criatura adjacente. Lançar Magia: o monstro pode servir como ponto de origem para uma magia lançada por você com execução de uma ação padrão ou menor. Ele pode descarregar um Toque Chocante em um inimigo distante, ou mesmo “cuspir” uma Bola de Fogo! Você gasta PM normalmente para lançar a magia. Outros usos criativos para o monstro conjurado ficam a critério do mestre. Ele não age sem receber uma ordem. Para efeitos de jogo, o monstro conjurado tem For 2, Des 3 e todos os outros atributos nulos. Ele tem Defesa igual a sua, 20 PV, usa o seu valor em Reflexos e é imune a efeitos que pedem um teste de Fortitude ou Vontade.',
        'Versão expandida combinando o texto integral e todos os 12 aprimoramentos do Livro Básico (JdA, p. 185) com os 2 novos aprimoramentos de kobolds de Ameaças de Arton (p. 181).'
      ],
      rolls: [
        { name: 'Ataque do monstro', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d4+2', 'corte', '']] }
      ],
      aprimoramentos: [
        {
          custo: 1,
          rotulo: '+1 PM',
          descricao: 'o monstro ganha deslocamento de escalada ou natação igual ao seu deslocamento terrestre.',
          changes: []
        },
        {
          custo: 1,
          rotulo: '+1 PM',
          descricao: 'aumenta o deslocamento do monstro em +3m.',
          changes: []
        },
        {
          custo: 1,
          rotulo: '+1 PM',
          descricao: 'muda o tipo de dano do ataque do monstro para ácido, fogo, frio ou eletricidade.',
          changes: []
        },
        {
          custo: 2,
          rotulo: '+2 PM',
          descricao: 'aumenta os PV do monstro em +10 para cada categoria de tamanho a partir de Pequeno (+10 PV para Pequeno, +20 PV para Médio etc.).',
          changes: []
        },
        {
          custo: 2,
          rotulo: '+2 PM',
          descricao: 'aumenta o tamanho do monstro para Médio. Ele tem For 4, Des 3, 45 PV, deslocamento 12m e seu ataque causa 2d6+6 pontos de dano.',
          changes: []
        },
        {
          custo: 2,
          rotulo: '+2 PM',
          descricao: 'o monstro ganha redução 5 contra dois tipos de dano (por exemplo, corte e frio).',
          changes: []
        },
        {
          custo: 4,
          rotulo: '+4 PM',
          descricao: 'o monstro ganha uma nova ordem: Arma de Sopro. Para dar essa ordem você gasta 1 PM, e faz o monstro causar o dobro de seu dano de ataque em um cone de 6m a partir de si (Reflexos reduz à metade).',
          changes: []
        },
        {
          custo: 5,
          rotulo: '+5 PM',
          descricao: 'aumenta o tamanho do monstro para Grande. Ele tem For 7, Des 2, 75 PV, deslocamento 12m e seu ataque causa 4d6+10 pontos de dano com 3m de alcance. Requer 2º círculo.',
          changes: []
        },
        {
          custo: 9,
          rotulo: '+9 PM',
          descricao: 'o monstro ganha deslocamento de voo igual ao dobro do deslocamento.',
          changes: []
        },
        {
          custo: 9,
          rotulo: '+9 PM',
          descricao: 'o monstro ganha imunidade contra dois tipos de dano.',
          changes: []
        },
        {
          custo: 9,
          rotulo: '+9 PM',
          aumenta: true,
          descricao: 'aumenta o tamanho do monstro para Enorme. Ele tem For 11, Des 1, 110 PV, deslocamento 15m e seu ataque causa 4d8+15 pontos de dano com 4,5m de alcance. Requer 4º círculo.',
          changes: [{ key: 'dano', mode: 0, value: '4d6', priority: 20 }]
        },
        {
          custo: 14,
          rotulo: '+14 PM',
          aumenta: true,
          descricao: 'aumenta o tamanho do monstro para Colossal. Ele tem For 15, Des 0, 180 PV, deslocamento 15m e seu ataque causa 4d12+20 pontos de dano com 9m de alcance. Requer 5º círculo.',
          changes: [{ key: 'dano', mode: 0, value: '6d6', priority: 20 }]
        },
        {
          custo: 1,
          rotulo: '+1 PM (Ameaças de Arton — Kobolds)',
          aumenta: true,
          descricao: 'em vez de um monstro, você invoca 4 kobolds Pequenos, que têm For 1, Des 1, Def 12, 1 PV cada e causam, cada um, 1d6-1 pontos de dano com uma ordem atacar. Você pode comandar todos os kobolds com a mesma ação padrão, mas eles devem receber o mesmo tipo de ordem e não podem seguir a ordem lançar magia. Você pode usar este aprimoramento mais vezes para aumentar o número de kobolds em +1, mas não pode usá-lo em conjunto com outros aprimoramentos.',
          changes: []
        },
        {
          custo: 3,
          rotulo: '+3 PM (Ameaças de Arton — Kobolds)',
          descricao: 'como acima, mas cada kobold tem For 4, Des 1, Def 19, 15 PV e causa 2d6+1 pontos de dano de corte com uma ordem atacar. Requer 2º círculo.',
          changes: [{ key: 'dano', mode: 5, value: '2d6+1', priority: 20 }]
        }
      ]
    }),

    // =========================================================================
    // CONJURAR MORTOS-VIVOS (AMEAÇAS DE ARTON) — Base JdA + Novos Aprimoramentos (p. 405)
    // =========================================================================
    createSpell({
      name: 'Conjurar Mortos-vivos (Ameaças de Arton)',
      circulo: 2,
      tipo: 'uni',
      escola: 'nec',
      execucao: 'full',
      alcance: 'short',
      efeito: '6 mortos-vivos',
      duracao: 'sust',
      page: 405,
      img: 'systems/tormenta20/icons/magias/conjurar-mortos-vivos.webp',
      paragraphs: [
        'Você conjura seis esqueletos capangas de tamanho Médio feitos de energia negativa em espaços desocupados dentro do alcance. Você pode gastar uma ação de movimento para fazer os mortos-vivos andarem (eles têm deslocamento 9m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (1d6+2 pontos de dano de trevas cada). Os esqueletos têm For 2, Des 2, Defesa 18 e todos os outros atributos nulos; eles têm 1 PV e falham automaticamente em qualquer teste de resistência ou oposto, mas são imunes a atordoamento, cansaço, dano não letal, doença, encantamento, frio, ilusão, paralisia, sono e veneno. Eles desaparecem quando são reduzidos a 0 PV ou no fim da cena. Os mortos-vivos não agem sem receber uma ordem. Usos criativos para capangas fora de combate ficam a critério do mestre.',
        'Versão expandida combinando o texto integral e todos os 3 aprimoramentos do Livro Básico (JdA, p. 186) com os 4 novos aprimoramentos de Ameaças de Arton (p. 405).'
      ],
      rolls: [
        { name: 'Dano', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6+2', 'trevas', '']] }
      ],
      aprimoramentos: [
        {
          custo: 2,
          rotulo: '+2 PM',
          aumenta: true,
          descricao: 'aumenta o número de mortos-vivos conjurados em +1.',
          changes: []
        },
        {
          custo: 3,
          rotulo: '+3 PM',
          descricao: 'em vez de esqueletos, conjura carniçais. Requer 3º círculo. Carniçal: como esqueletos, mas têm For 3, Des 3, Defesa 27 e causam 1d8+3 pontos de dano de trevas mais perda de 1d8 PV por veneno. Além disso, criaturas atingidas por um carniçal devem passar num teste de Fortitude ou ficam paralisadas por 1 rodada. Uma criatura que passe no teste de resistência fica imune à paralisia dos carniçais por um dia.',
          changes: [{ key: 'dano', mode: 5, value: '1d8+3', priority: 20 }]
        },
        {
          custo: 7,
          rotulo: '+7 PM',
          descricao: 'em vez de esqueletos, conjura sombras. Requer 4º círculo. Sombra: como esqueletos, mas têm Des 4, Defesa 35, são incorpóreas e causam 2d10 pontos de dano de trevas. Além disso, criaturas vivas atingidas por uma sombra devem passar num teste de Fortitude ou perdem 1d4 PM. Sombras perdem a habilidade incorpóreo quando expostas à luz do sol.',
          changes: [{ key: 'dano', mode: 5, value: '2d10', priority: 20 }]
        },
        {
          custo: 2,
          rotulo: '+2 PM (Apenas Arcanos — Soterrados)',
          descricao: 'em vez de esqueletos, conjura soterrados. Requer 3º círculo. Soterrado: como esqueletos, mas causam dano de frio. Além disso, criaturas atingidas por um soterrado devem passar num teste de Fortitude ou ficam enredadas por 1 rodada.',
          changes: []
        },
        {
          custo: 3,
          rotulo: '+3 PM (Fúrias de Tauron)',
          descricao: 'em vez de esqueletos, conjura fúrias de Tauron. Requer 3º círculo. Fúria de Tauron: como esqueletos, mas têm tamanho Pequeno, deslocamento de voo 12m, a habilidade incorpóreo, Des 5, Defesa 18 e causam 1d6 pontos de dano de trevas mais 1d6 pontos de dano de fogo. Além disso, criaturas vivas atingidas ficam desprevenidas por 1 rodada e em chamas (Fort CD igual à da magia evita).',
          changes: [{ key: 'dano', mode: 5, value: '1d6', priority: 20 }]
        },
        {
          custo: 3,
          rotulo: '+3 PM (Apenas Devotos de Arsenal — Guerreiros Perpétuos)',
          descricao: 'em vez de esqueletos, conjura guerreiros perpétuos. Requer 3º círculo. Guerreiro Perpétuo: como esqueletos, mas têm For 5, Des 4, Defesa 33, a habilidade incorpóreo e causam 3d6 pontos de dano de impacto duas vezes por ação.',
          changes: [{ key: 'dano', mode: 5, value: '3d6', priority: 20 }]
        },
        {
          custo: 3,
          rotulo: '+3 PM (Apenas Devotos de Sszzaas — Zumbis Peçonha)',
          descricao: 'em vez de esqueletos, conjura zumbis peçonha. Requer 3º círculo. Zumbi Peçonha: como esqueletos, mas têm For 3, Des 1, Defesa 25 e causam 1d8+1 pontos de dano de trevas mais perda de 2d6 PV por veneno. Além disso, criaturas atingidas por um zumbi peçonha ficam atordoadas por 1 rodada (apenas uma vez por cena) e depois fracas (Fort reduz para fracas por 1 rodada).',
          changes: [{ key: 'dano', mode: 5, value: '1d8+1', priority: 20 }]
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
