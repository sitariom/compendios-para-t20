#!/usr/bin/env node
/**
 * Novas Magias Divinas e Universais — PUB-DEUSES-DE-ARTON (Tormenta 20 — Deuses de Arton JdA)
 * Fonte: PDF pp. 62–67 (páginas impressas 60–65).
 *
 * Total: 29 magias (26 Divinas, 3 Universais) e 100% dos 96 aprimoramentos
 * convertidos em ActiveEffects `onuse: true` no array `entry.effects` (Gate D7 / D9 / D17).
 *
 * Uso direto para verificação:
 *   node scripts/deuses-de-arton/items-magias.js
 */

const {
  makeSpellEntry,
  buildActiveEffect,
  escapeHtml,
  safeIcon,
  ICONS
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
  // Nome único por magia (v3-pack-writer deriva o ID determinístico de `${spellName}:eff:${ef.name}`)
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

const SPELL_DEFS = [
  // =========================================================================
  // PDF p. 62 (livro p. 60)
  // =========================================================================
  {
    name: 'Arma de Jade',
    circulo: 1,
    tipo: 'div',
    escola: 'tra',
    execucao: 'action',
    alcance: 'touch',
    alvo: '1 arma',
    duracao: 'scene',
    page: 60,
    img: 'systems/tormenta20/icons/magias/arma-magica.webp',
    paragraphs: [
      'Esta magia ofertada por Lin-Wu transfere temporariamente para uma arma as qualidades místicas do jade, um raro material de Tamu-ra. A arma é considerada mágica, pode ser sacada e guardada como ação livre e fornece +1 nos testes de ataque e rolagens de dano (isso conta como um bônus de encanto). Contra espíritos, os bônus fornecidos pela magia são dobrados.'
    ],
    rolls: [
      { name: 'Dano de eletricidade (+1 PM)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d4', 'eletricidade', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'a arma causa +1d4 de dano de eletricidade.',
        changes: [
          { key: 'dano', mode: 0, value: '1d4', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o bônus de ataque e dano em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 },
          { key: 'dano', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Lin-Wu)',
        descricao: 'muda o bônus de dano do aprimoramento acima para +2d4.',
        changes: []
      }
    ]
  },
  {
    name: 'Arsenal de Allihanna',
    circulo: 1,
    tipo: 'div',
    escola: 'tra',
    execucao: 'action',
    alcance: 'self',
    efeito: 'arma criada em sua mão',
    duracao: 'scene',
    page: 60,
    img: 'systems/tormenta20/icons/magias/armamento-da-natureza.webp',
    paragraphs: [
      'Outrora chamada Armamento de Allihanna, esta magia recentemente recebeu um novo nome — com implicações curiosas. Utilizada pela primeira vez por Lisandra de Galrasia, diz-se que a verdadeira origem da magia estaria relacionada a seu pai, Arsenal, então mortal.',
      'Você invoca uma arma a sua escolha, em uma versão de madeira mágica que fornece +1 nos testes de ataque e rolagens de dano (isso conta como um bônus de encanto) e conta como uma arma primitiva para efeitos como a magia Armamento da Natureza. Se for uma arma de disparo, ela produz sua própria munição (mas você pode usar munição normal, se quiser). Arsenal de Allihanna não cria armas complexas (como bestas ou armas de fogo) e seus efeitos só funcionam em suas mãos.'
    ],
    rolls: [
      { name: 'Dano de espinhos (+2 PM)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'perfuracao', '']] }
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o bônus em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 },
          { key: 'dano', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'a arma, ou sua munição, é recoberta de espinhos. Ela causa +1d6 pontos de dano e o alvo do ataque fica sangrando.',
        changes: [
          { key: 'dano', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Devotos de Allihanna ou Dahllan)',
        descricao: 'muda o alvo para uma planta e o alcance para toque. A planta manifesta uma arma corpo a corpo simples de madeira Tollon e uma armadura de couro batido reforçada. Se você tiver o suplemento Ameaças de Arton, ela pode manifestar uma espada espinhenta ou um fruto da espada-mãe (p. 245). Se estiver apto, você empunha/veste os itens como ação livre e eles desaparecem quando a magia acaba. Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 planta', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Bofetada de Nimb',
    circulo: 1,
    tipo: 'div',
    escola: 'evo',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 humanoide',
    duracao: 'inst',
    resistencia: 'Vontade parcial',
    page: 60,
    img: 'systems/tormenta20/icons/magias/soco-do-mestre.webp',
    paragraphs: [
      'Uma mão mágica surge diante do alvo e o esbofeteia na face, ou em outra parte vulnerável, desaparecendo em seguida. O golpe não causa dano, mas é bastante humilhante. Se o alvo falhar na resistência, fica desprevenido por 1 rodada e vulnerável; se passar, fica apenas vulnerável por 1 rodada.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'alvos que falhem na resistência ficam vulneráveis pela cena.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alvo para 1 criatura.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'em vez do normal, a mão dá leves tapinhas que acalmam os alvos e anulam uma condição entre abalado, alquebrado, apavorado e frustrado. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'alvos que falhem na resistência ficam desprevenidos por 1d4+1 rodadas, em vez de apenas 1.',
        changes: []
      },
      {
        custo: 5,
        rotulo: '+5 PM (Apenas Devotos de Nimb)',
        descricao: 'afeta todos os alvos válidos a sua escolha dentro do alcance.',
        changes: [
          { key: 'alvo', mode: 5, value: 'alvos válidos escolhidos no alcance', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Couraça de Allihanna',
    circulo: 2,
    tipo: 'div',
    escola: 'abj',
    execucao: 'action',
    alcance: 'touch',
    alvo: '1 armadura ou vestuário',
    duracao: 'scene',
    page: 60,
    img: 'systems/tormenta20/icons/magias/pele-de-pedra.webp',
    paragraphs: [
      'Lisandra de Galrasia foi a primeira a manifestar uma armadura fibrosa, mas hoje outros podem fazer o mesmo. Esta magia transforma o alvo em uma couraça arbórea. Se for uma armadura, seu bônus na Defesa aumenta em +2 e se for um vestuário, passa a fornecer +2 na Defesa (não cumulativo com armadura). Os efeitos desta magia contam como um bônus de encanto e ela só pode ser lançada em terrenos naturais. Dahllan recebem 1 PM para usar em aprimoramentos ao lançá-la.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        aumenta: true,
        descricao: 'aumenta a Defesa em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, suas magias de evocação e transmutação custam –1 PM.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'o alvo é recoberto por folhas e galhos. Você recebe +5 em testes de Furtividade e pode se esconder mesmo sem camuflagem ou cobertura disponível.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, o alvo fornece o mesmo bônus em testes de resistência. Requer 3º círculo.',
        changes: []
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'além do normal, o alvo é recoberto por esporos de cogumelo. Quando uma criatura faz um ataque corpo a corpo contra você, ela deve fazer um teste de Fortitude (CD da magia). Se falhar, fica paralisada por 1 rodada (apenas uma vez por cena) e lenta. Se passar, fica lenta por 1 rodada. Requer 3º círculo.',
        changes: []
      }
    ]
  },

  // =========================================================================
  // PDF p. 63 (livro p. 61)
  // =========================================================================
  {
    name: 'Escapatória de Hyninn',
    circulo: 1,
    tipo: 'div',
    escola: 'abj',
    execucao: 'reaction',
    alcance: 'self',
    alvo: 'você',
    duracao: 'inst',
    page: 61,
    img: 'systems/tormenta20/icons/magias/queda-suave.webp',
    paragraphs: [
      'Por um breve instante, você adquire uma agilidade espantosa para se esquivar de algum perigo súbito. Você recebe +5 em um teste de Ladinagem para desarmar armadilhas ou de Reflexos.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para curto e o alvo para 1 criatura. Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda a execução para padrão e a duração para cena. Em vez do normal, o bônus se aplica a todos os testes destas perícias pela duração. Requer 3º círculo.',
        changes: [
          { key: 'execucao', mode: 5, value: 'padrão', priority: 20 },
          { key: 'duracao', mode: 5, value: 'cena', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Devotos de Hyninn)',
        descricao: 'além do normal, o alvo pode usar Evasão (Tormenta20, p. 73).',
        changes: []
      },
      {
        custo: 7,
        rotulo: '+7 PM (Apenas Devotos de Hyninn)',
        descricao: 'além do normal, o alvo pode usar Evasão Aprimorada (Tormenta20, p. 75). Requer 4º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Euforia de Valkaria',
    circulo: 1,
    tipo: 'div',
    escola: 'enc',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 61,
    img: 'systems/tormenta20/icons/magias/heroismo.webp',
    paragraphs: [
      'Esta magia enche o alvo de disposição, apagando o medo (e bom senso) em seu coração e impedindo-o de ser intimidado por desafios árduos.',
      'O alvo se torna imune a medo e recebe +1 em testes de ataque quando luta em desvantagem (um encontro contra o dobro de inimigos que seu grupo, ou com ND maior que o do grupo).'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o bônus em testes de ataque em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda a execução para reação e a duração para 1 rodada. Em vez do normal, o alvo recebe imunidade a medo e +5 em Vontade. Requer 2º círculo.',
        changes: [
          { key: 'execucao', mode: 5, value: 'reação', priority: 20 },
          { key: 'duracao', mode: 5, value: '1 rodada', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alvo para área de esfera com 3m de raio. Você e todos os aliados na área são afetados pela magia. Requer 2º círculo.',
        changes: [
          { key: 'area', mode: 5, value: 'esfera com 3m de raio', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Devotos de Valkaria)',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Execução de Thwor',
    circulo: 1,
    tipo: 'div',
    escola: 'nec',
    execucao: 'move',
    alcance: 'short',
    alvo: '1 humanoide sob efeito de uma condição de medo',
    duracao: 'round',
    resistencia: 'Vontade anula',
    page: 61,
    img: 'systems/tormenta20/icons/magias/arma-espiritual.webp',
    paragraphs: [
      'Se acertar seu próximo ataque no alvo, ele se torna um acerto crítico. Se for um crítico naturalmente, em vez disso seu multiplicador aumenta em +1.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alvo para 1 criatura. Requer 2º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'em vez do normal, a magia afeta 1 alvo sob efeito de uma condição mental. Requer 3º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura sob efeito de condição mental', priority: 20 }
        ]
      },
      {
        custo: 7,
        rotulo: '+7 PM (Apenas Devotos de Thwor)',
        descricao: 'se o ataque for um acerto crítico naturalmente, em vez do normal ele causa o efeito de um golpe de misericórdia (Tormenta20, p. 235). Requer 5º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Flecha de Luz',
    circulo: 1,
    tipo: 'uni',
    escola: 'evo',
    execucao: 'action',
    alcance: 'medium',
    alvo: '1 criatura',
    duracao: 'inst',
    resistencia: 'Reflexos parcial',
    page: 61,
    img: 'systems/tormenta20/icons/magias/raio-solar.webp',
    paragraphs: [
      'Esta magia lança uma flecha luminosa contra o alvo, que sofre 2d8+2 pontos de dano de luz e fica ofuscado por 1 rodada. Passar no teste de resistência reduz o dano à metade e evita a condição.'
    ],
    rolls: [
      { name: 'Dano de luz', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d8+2', 'luz', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alvo para uma criatura que tenha causado dano a você ou a seus aliados na última rodada e os dados de dano da magia para d10.',
        changes: [
          { key: 'dano', mode: 0, value: 'd10', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o dano em +1d8+1.',
        changes: [
          { key: 'dano', mode: 0, value: '1d8+1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o número de alvos em +1 (número de alvos adicionais limitado pelo círculo máximo de magia que você pode lançar).',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Arcanos)',
        descricao: 'alvos que falhem na resistência ficam cegos por 1 rodada e então ofuscados. Requer 2º círculo.',
        changes: [
          { key: 'condicao', mode: 0, value: 'cego', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Arqueiros de Lenórienn)',
        descricao: 'muda o alcance para pessoal, o alvo para seu arco arcano, a duração para sustentada e a resistência para nenhuma. Em vez do normal, o alvo emite luz como uma tocha e causa +2d8+2 pontos de dano de luz. Criaturas que sofram dano do arco ficam ofuscadas (veja Arqueiro de Lenórienn em Heróis de Arton).',
        changes: [
          { key: 'alcance', mode: 5, value: 'pessoal', priority: 20 },
          { key: 'alvo', mode: 5, value: 'seu arco arcano', priority: 20 },
          { key: 'duracao', mode: 5, value: 'sustentada', priority: 20 },
          { key: 'resistencia', mode: 5, value: 'nenhuma', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Elfos)',
        descricao: 'muda o alvo para 1 duyshidakk ou 1 devoto de Aharadak, Tauron ou Thwor. Muda os dados de dano para d10.',
        changes: [
          { key: 'dano', mode: 0, value: 'd10', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Divinos)',
        descricao: 'além do normal, para cada alvo que falhar na resistência, o próximo aliado que causar dano a ele recebe uma quantidade de PV temporários igual à metade do dano causado pela magia. Requer 2º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Frescor de Lena',
    circulo: 1,
    tipo: 'div',
    escola: 'abj',
    execucao: 'action',
    alcance: 'self',
    area: 'raio de 9m',
    duracao: 'inst',
    page: 61,
    img: 'systems/tormenta20/icons/magias/purificacao.webp',
    paragraphs: [
      'Você emana uma aura refrescante, que envolve você e aliados na área. A aura purifica o ar ao redor, eliminando todo tipo de fumaça, poeira, gás nocivo, nuvem ácida ou veneno de inalação, exceto se forem gerados por magias de 2º círculo ou maior.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta em 1 o círculo de magia afetado (limitado pelo círculo máximo de magia que você pode lançar).',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para toque, a área para alvo (1 criatura) e a duração para 1 dia. Em vez do normal, suprime uma doença do alvo. Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 },
          { key: 'duracao', mode: 5, value: '1 dia', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Devotos de Lena)',
        descricao: 'como acima, mas quando faz o teste da doença nesse dia, o alvo recebe um bônus de +5. Requer 3º círculo.',
        changes: []
      },
      {
        custo: 9,
        rotulo: '+9 PM (Apenas Devotos de Lena)',
        descricao: 'muda o alcance para toque, a área para alvo (1 criatura) e adiciona componente material (ervas no valor de T$ 1.000). O alvo recupera 1 ponto de atributo perdido por uma doença. Requer 4º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 64 (livro p. 62)
  // =========================================================================
  {
    name: 'Fúria dos Antepassados',
    circulo: 1,
    tipo: 'div',
    escola: 'evo',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 humanoide',
    duracao: 'inst',
    resistencia: 'Vontade parcial',
    page: 62,
    img: 'systems/tormenta20/icons/magias/furia-do-panteao.webp',
    paragraphs: [
      'Para aqueles devotados a Lin-Wu, respeito aos ancestrais é algo levado muito a sério — pois no além-vida, eles podem julgar suas ações e trazer fortuna ou desgraça. Esta magia invoca a alma de um antepassado da vítima para acusá-la de erros passados e trazer punição. O alvo sofre 1d6 pontos de dano psíquico e 1d6 pontos de dano de luz e fica pasmo por 1 rodada (apenas na primeira vez que é alvo desta magia na cena). Se passar no teste de resistência, sofre apenas metade do dano e evita a condição.'
    ],
    rolls: [
      { name: 'Dano psíquico e de luz', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'psiquico', ''], ['1d6', 'luz', '']] }
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o número de alvos em +1. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 4,
        rotulo: '+4 PM',
        aumenta: true,
        descricao: 'aumenta o dano psíquico e de luz em +1d6 cada.',
        changes: [
          { key: 'dano', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 0,
        rotulo: '+0 PM (Apenas Devotos de Lin-Wu)',
        descricao: 'muda o alvo para 1 criatura inteligente (Int –3 ou maior).',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura inteligente (Int –3 ou maior)', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Futuro Melhor',
    circulo: 1,
    tipo: 'div',
    escola: 'adv',
    execucao: 'reaction',
    alcance: 'self',
    alvo: 'você',
    duracao: 'inst',
    page: 62,
    img: 'systems/tormenta20/icons/magias/alterar-destino.webp',
    paragraphs: [
      'Esta magia permite enxergar todas as possibilidades e consequências de um evento muito recente, ainda a tempo de escolher o melhor caminho. O alvo recebe +2 em um teste cujo dado já rolou, mas cujo resultado o mestre ainda não tenha declarado.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para curto e o alvo para 1 criatura. Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Thyatis)',
        descricao: 'muda o bônus para 1d4+2.',
        changes: []
      }
    ]
  },
  {
    name: 'Infortúnio de Sszzaas',
    circulo: 1,
    tipo: 'div',
    escola: 'nec',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 criatura',
    duracao: 'scene',
    resistencia: 'Vontade anula',
    page: 62,
    img: 'systems/tormenta20/icons/magias/perdicao.webp',
    paragraphs: [
      'Esta maldição menor reduz a resiliência da vítima, tornando-a mais suscetível a efeitos nocivos. O alvo sofre –2 em testes de sua resistência originalmente mais baixa.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'além do normal, a vítima perde imunidade a venenos até o fim da próxima rodada. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta a penalidade em –1 (penalidade máxima limitada pelo círculo máximo de magia que você pode lançar).',
        changes: []
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Devotos de Sszzaas)',
        descricao: 'além do normal, quando o alvo morre, deixa para trás um pequeno cristal com memórias e segredos. Ao resolver uma busca (Tormenta20, p. 278), um personagem pode quebrar um desses cristais para receber +2 em um teste de perícia. Requer 3º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Instante Estoico',
    circulo: 1,
    tipo: 'div',
    escola: 'abj',
    execucao: 'reaction',
    alcance: 'self',
    alvo: 'você',
    duracao: 'inst',
    page: 62,
    img: 'systems/tormenta20/icons/magias/escudo-da-fe.webp',
    paragraphs: [
      'Invocando a proteção de Khalmyr, você resiste a agressões potencialmente perigosas. Quando sofre dano não mágico, você recebe RD 10 contra esse dano.'
    ],
    rolls: [
      { name: 'Dano de essência (+2 PM)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'essencia', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda a RD para 20. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, para cada 10 pontos de dano que a magia reduzir em um turno, sua próxima rolagem de dano feita até a próxima rodada causa +1d6 pontos de dano de essência.',
        changes: [
          { key: 'dano', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Devotos de Khalmyr)',
        descricao: 'muda a execução para padrão e a duração para cena, até ser descarregada. Em vez do normal, quando sofre dano não mágico, você pode receber RD 10 contra esse dano. A magia é descarregada após você usar este efeito pela terceira vez. Requer 3º círculo.',
        changes: [
          { key: 'execucao', mode: 5, value: 'padrão', priority: 20 },
          { key: 'duracao', mode: 5, value: 'cena, até ser descarregada', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Khalmyr)',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Magia Dadivosa',
    circulo: 1,
    tipo: 'div',
    escola: 'tra',
    execucao: 'move',
    alcance: 'self',
    alvo: 'você',
    duracao: { value: 0, units: 'special', special: 'cena, até ser descarregada' },
    page: 62,
    img: 'systems/tormenta20/icons/magias/engenho-de-mana.webp',
    paragraphs: [
      'Não é comum descrever uma divindade maior do Panteão como “maluquinha”. Contudo, há ocasiões em que Wynna faz por merecer — como quando oferece estas dádivas caóticas. No início de seu turno, role 1d4. Em um resultado 4, você recebe 1 PM temporário que só pode ser gasto em aprimoramentos de magias. A magia é descarregada quando você recebe um total de 4 PM temporários. Você só pode lançar esta magia uma vez por cena.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alcance para curto e o alvo para 1 criatura. Requer 3º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 0,
        rotulo: '+0 PM (Apenas Devotos de Wynna)',
        descricao: 'muda a execução para padrão, o ganho para +2 PM temporários e o limite para descarregar para +8 PM.',
        changes: [
          { key: 'execucao', mode: 5, value: 'padrão', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Orbe do Oceano',
    circulo: 1,
    tipo: 'div',
    escola: 'abj',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'sust',
    page: 62,
    img: 'systems/tormenta20/icons/magias/controlar-agua.webp',
    paragraphs: [
      'O suposto desaparecimento do Oceano se mostra particularmente misterioso pelo fato de que seus devotos ainda podem lançar magias. Você cria um globo protetor de água salgada que ocupa 1 quadrado e o acompanha, fornecendo a você camuflagem leve e cobertura leve.'
    ],
    aprimoramentos: [
      {
        custo: 4,
        rotulo: '+4 PM',
        descricao: 'muda a duração para cena. Requer 3º círculo.',
        changes: [
          { key: 'duracao', mode: 5, value: 'cena', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Oceano)',
        descricao: 'além do normal, você é considerado submerso. Isso exige que você prenda a respiração (a menos que possa respirar debaixo d’água), mas faz com que sofra apenas a metade do dano de armas de corte e impacto que não sejam armas naturais e é considerado submerso para benefícios de suas habilidades que dependam dessa situação.',
        changes: []
      }
    ]
  },
  {
    name: 'Paixão de Marah',
    circulo: 1,
    tipo: 'div',
    escola: 'enc',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 62,
    img: 'systems/tormenta20/icons/magias/enfeiticar.webp',
    paragraphs: [
      'Você é cercado por uma aura de magnetismo pessoal que o torna mais interessante e atraente aos olhos dos demais. Você recebe +2 em perícias originalmente baseadas em Carisma (exceto Intimidação).'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para curto e o alvo para 1 criatura.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Devotos de Marah)',
        descricao: 'além do normal, o alvo recebe +1 em Carisma. Esse aumento não oferece PV ou PM adicionais.',
        changes: [
          { key: 'system.atributos.car.bonus', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Devotos de Marah)',
        descricao: 'muda a duração para 1 dia. Requer 2º círculo.',
        changes: [
          { key: 'duracao', mode: 5, value: '1 dia', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 65 (livro p. 63)
  // =========================================================================
  {
    name: 'Percepção Rubra',
    circulo: 1,
    tipo: 'uni',
    escola: 'adv',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 63,
    img: 'systems/tormenta20/icons/magias/premonicao.webp',
    paragraphs: [
      'Esta magia faz o conjurador adquirir, por algum tempo, a estranha percepção de tempo dos lefeu — que permite ver alguns momentos no futuro. O alvo recebe +1 em testes de ataque, em Reflexos e na Defesa.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alcance para curto e o alvo para 1 criatura.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Aharadak)',
        aumenta: true,
        descricao: 'aumenta o bônus em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Perturbação Sombria',
    circulo: 1,
    tipo: 'div',
    escola: 'ilu',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 63,
    img: 'systems/tormenta20/icons/magias/escuridao.webp',
    paragraphs: [
      'Com a proteção de Tenebra, você emana uma aura de sombras com 6m de raio. As sombras se movem de formas estranhas, com rangidos e gemidos sem explicação, vultos fugidios nas janelas e faces macabras urrando para sumir no instante seguinte. As demais criaturas na área sofrem –5 em testes de Percepção. Medo.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o efeito para aura de 9m.',
        changes: [
          { key: 'area', mode: 5, value: 'aura de 9m de raio', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura ou objeto. O alvo emana a aura.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura ou objeto', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'você pode escolher quais criaturas são afetadas pela aura. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 9,
        rotulo: '+9 PM',
        descricao: 'muda o alcance para curto, o alvo para área (esfera de 6m de raio), a execução para 1 hora, a duração para permanente e adiciona componente material (incenso e óleos no valor de T$ 1.000). Requer 5º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'area', mode: 5, value: 'esfera com 6m de raio', priority: 20 },
          { key: 'execucao', mode: 5, value: '1 hora', priority: 20 },
          { key: 'duracao', mode: 5, value: 'permanente', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Tenebra)',
        descricao: 'adiciona resistência (Vontade parcial). Além do normal, criaturas que comecem seu turno dentro da área ficam abaladas. Passar no teste de resistência evita a condição e impede que a criatura seja abalada por esta magia até o fim da cena. Requer 2º círculo.',
        changes: [
          { key: 'resistencia', mode: 5, value: 'Vontade parcial', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Poder de Kallyadranoch',
    circulo: 1,
    tipo: 'div',
    escola: 'evo',
    execucao: 'move',
    alcance: 'self',
    alvo: 'você',
    duracao: 'turn',
    page: 63,
    img: 'systems/tormenta20/icons/magias/colera-do-deus-sol.webp',
    paragraphs: [
      'Por um breve momento, você manifesta uma pequena parte da força e majestade das grandes feras dracônicas: a capacidade de criar elementos em sua forma mais pura. Até o fim do seu turno, a CD para resistir às suas habilidades mágicas que causam dano de ácido, eletricidade, fogo ou frio aumenta em +2.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta a CD em +1 (bônus máximo limitado pelo círculo máximo de magias que você pode lançar). Requer 3º círculo.',
        changes: [
          { key: 'cd', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Devotos de Kallyadranoch)',
        descricao: 'além do normal, criaturas que falhem nos testes de resistência contra suas habilidades mágicas sofrem uma condição baseada no tipo de dano. Ácido: vulnerável até o fim da cena. Eletricidade: atordoado por 1 rodada (apenas uma vez por cena). Fogo: em chamas e vulnerável enquanto estiver em chamas. Frio: lento até o fim da cena. Requer 2º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Posse de Arsenal',
    circulo: 1,
    tipo: 'div',
    escola: 'con',
    execucao: 'action',
    alcance: 'self',
    alvo: '1 item empunhado',
    duracao: 'day',
    page: 63,
    img: 'systems/tormenta20/icons/magias/convocacao-instantanea.webp',
    paragraphs: [
      'Esta magia cria um vínculo poderoso entre você e seus pertences, dificultando sua perda ou roubo. Você recebe +5 em testes contra as manobras desarmar e quebrar, e de Percepção contra punga (veja Ladinagem) para roubá-lo. Além disso, se tiver o item tirado de você involuntariamente e ele estiver em alcance curto, você pode invocá-lo às suas mãos com uma ação livre.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Arsenal)',
        descricao: 'além do normal, você também pode convocar uma arma à sua mão mesmo se ela tiver sido arremessada voluntariamente.',
        changes: []
      }
    ]
  },
  {
    name: 'Proteção de Tauron',
    circulo: 1,
    tipo: 'div',
    escola: 'abj',
    execucao: 'move',
    alcance: 'short',
    alvo: '1 criatura que não você',
    duracao: 'scene',
    page: 63,
    img: 'systems/tormenta20/icons/magias/protecao-divina.webp',
    paragraphs: [
      'Esta antiga magia ofertada pelo Deus da Força ainda pode ser lançada mesmo após sua morte, preservada por divindades simpatizantes em honra a seu aspecto como protetor dos fracos. Quando a magia é lançada, luz sagrada envolve o alvo, que se torna um “protegido”; ele recebe +2 na Defesa e, quando se move em sua direção, o deslocamento dele é dobrado. Além disso, você sabe a direção e distância do alvo, e também se ele está ferido ou afetado por qualquer condição, independentemente da distância. Você não pode lançar esta magia enquanto for o “protegido” de outra criatura.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, você pode usar habilidades mágicas com alcance de toque no alvo como se elas tivessem alcance curto.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o bônus na Defesa em +2 (bônus máximo limitado ao dobro do círculo máximo de magia que você pode lançar). Requer 2º círculo.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Minotauros)',
        descricao: 'além do normal, uma vez por rodada, quando uma criatura faz uma ação hostil contra o protegido, você pode gastar 1 PM para fazer um ataque corpo a corpo contra ela, desde que ela esteja em seu alcance pessoal.',
        changes: []
      }
    ]
  },
  {
    name: 'Punição do Profano',
    circulo: 2,
    tipo: 'div',
    escola: 'evo',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 humanoide',
    duracao: 'inst',
    resistencia: 'Vontade reduz à metade',
    page: 63,
    img: 'systems/tormenta20/icons/magias/manto-do-cruzado.webp',
    paragraphs: [
      'Por meio de um brado poderoso, entoando um dogma de sua religião, você inflige dano a devotos de divindades adversárias.',
      'Esta magia causa 6d8 pontos de dano de impacto a devotos de deuses que canalizam energia oposta a seu deus. Assim, se sua divindade canaliza energia positiva, a magia afeta devotos de deuses que canalizem energia negativa, e vice-versa. Devotos de deuses que canalizam qualquer energia ou criaturas que não sejam devotas sofrem apenas metade do dano.',
      'A magia afeta celestiais e abissais como se fossem devotos, respectivamente, de deuses de energia positiva e negativa, enquanto suraggel são afetados conforme sua herança. Nesses casos, a natureza planar se sobrepõe à devoção (um aggelus devoto de Tenebra ainda é considerado de energia positiva).'
    ],
    rolls: [
      { name: 'Dano de impacto', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['6d8', 'impacto', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alvo para 1 espírito ou morto-vivo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 espírito ou morto-vivo', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o dano em +2d8.',
        changes: [
          { key: 'dano', mode: 0, value: '2d8', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alvo para 1 criatura.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'muda o alvo para criaturas escolhidas. Requer 3º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: 'criaturas escolhidas', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 66 (livro p. 64)
  // =========================================================================
  {
    name: 'Sigilo de Sszzaas',
    circulo: 1,
    tipo: 'div',
    escola: 'abj',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'day',
    page: 64,
    img: 'systems/tormenta20/icons/magias/dificultar-deteccao.webp',
    paragraphs: [
      'Ofertada pelo Deus dos Segredos, esta magia é utilizada por todos que buscam preservar a própria privacidade. Pela duração da magia, quaisquer criaturas que fizerem testes de perícia para obter alguma informação a seu respeito sofrem –5 nesses testes. Isso inclui testes de Percepção para notá-lo, Conhecimento e Investigação para descobrir algo sobre você, Intuição para discernir suas mentiras e disfarces, e assim por diante.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura. Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'adiciona resistência (Vontade evita). Além do normal, criaturas que usem habilidades mágicas de detecção, como a magia Vidência, devem fazer um teste de Vontade. Se falharem, a habilidade não funciona e, pela duração da magia, novas tentativas de usar a mesma habilidade feitas pela mesma criatura falham automaticamente. Requer 2º círculo.',
        changes: [
          { key: 'resistencia', mode: 5, value: 'Vontade evita', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Sszzaas)',
        descricao: 'muda a penalidade para –10.',
        changes: []
      }
    ]
  },
  {
    name: 'Siroco de Azgher',
    circulo: 1,
    tipo: 'div',
    escola: 'evo',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 criatura',
    duracao: 'inst',
    resistencia: 'Reflexos reduz à metade',
    page: 64,
    img: 'systems/tormenta20/icons/magias/tempestade-divina.webp',
    paragraphs: [
      'Invocando a fúria do Deus-Sol, você cria uma breve e focada tempestade de areia, capaz de esfolar a carne dos ossos! Criaturas afetadas sofrem dano de corte conforme seu grau de proteção: 3d6 se estiverem sem armadura, 2d6 se estiverem com armadura leve e 1d6 se estiverem com armadura pesada.'
    ],
    rolls: [
      { name: 'Sem armadura', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['3d6', 'corte', '']] },
      { name: 'Armadura leve', key: 'dano1', type: 'dano', adaptavel: '', versatil: '', parts: [['2d6', 'corte', '']] },
      { name: 'Armadura pesada', key: 'dano2', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'corte', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        aumenta: true,
        descricao: 'aumenta o dano em +1d6.',
        changes: [
          { key: 'dano', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o tipo de dano para luz.',
        changes: []
      },
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alcance para pessoal e o alvo para área (cone de 9m). Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'pessoal', priority: 20 },
          { key: 'area', mode: 5, value: 'cone de 9m', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Devotos de Azgher)',
        descricao: 'além do normal, criaturas que falhem na resistência ficam em chamas e sangrando.',
        changes: []
      }
    ]
  },
  {
    name: 'Sorriso da Fortuna',
    circulo: 1,
    tipo: 'div',
    escola: 'evo',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: { value: 0, units: 'special', special: '1 dia, até ser descarregada' },
    page: 64,
    img: 'systems/tormenta20/icons/magias/augurio.webp',
    paragraphs: [
      'Variantes desta magia, com diferentes nomes, são concedidas por Nimb, Hyninn, Sszzaas, Valkaria e até Thyatis. O objetivo, contudo, é sempre o mesmo: trapacear em jogos. Sorriso da Fortuna permite manipular os resultados de um jogo de azar. Quando fizer um teste de Jogatina (ou relacionado a algum jogo, a critério do mestre) você pode rolar dois dados e usar o melhor resultado. A magia é descarregada após você usar esse efeito três vezes.',
      'Esta magia afeta apenas jogos e itens mundanos, não mágicos. Além disso, embora funcione bem em pequenas tavernas, grandes cassinos empregam vigilantes atentos ao uso desta magia e suas variações.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta em +1 o total de usos antes de a magia ser descarregada.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda a execução para reação, o alcance para curto e o alvo para 1 criatura. Além disso, você lança a magia usando apenas concentração (Tormenta20, p. 170). Em vez do normal, a magia confunde um dos jogadores presentes, que rola seu teste de Jogatina com dois dados e usa o pior resultado.',
        changes: [
          { key: 'execucao', mode: 5, value: 'reação', priority: 20 },
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'além do normal, você pode escolher um “número da sorte”. Se o número da sorte for rolado em qualquer um dos dados, o resultado conta como um 20 natural. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Devotos de Hyninn)',
        descricao: 'muda a execução para reação e a duração para instantânea. Em vez do normal, quando faz seu primeiro teste de uma perícia em uma cena, você pode rolar dois dados e usar o melhor resultado.',
        changes: [
          { key: 'execucao', mode: 5, value: 'reação', priority: 20 },
          { key: 'duracao', mode: 5, value: 'instantânea', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 67 (livro p. 65)
  // =========================================================================
  {
    name: 'Toque de Megalokk',
    circulo: 1,
    tipo: 'div',
    escola: 'tra',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 65,
    img: 'systems/tormenta20/icons/magias/metamorfose.webp',
    paragraphs: [
      'Criaturas de Allihanna seguem leis naturais. Monstros existem para violar essas leis. Após deformações horrendas, você se transforma em uma criatura do tipo monstro. Nessa forma, você recebe +5 em Intimidação, mas sofre –5 nas demais perícias baseadas em Carisma. Além disso, recebe uma arma natural de um tipo a sua escolha entre chifre, ferrão e mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com essa arma natural.'
    ],
    rolls: [
      { name: 'Arma natural', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'perfuracao', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        aumenta: true,
        descricao: 'a margem de ameaça de suas armas naturais aumenta em +1.',
        changes: [
          { key: 'criticoM', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'o dano de suas armas naturais aumenta em um passo. Requer 3º círculo.',
        changes: []
      },
      {
        custo: 5,
        rotulo: '+5 PM (Apenas Devotos de Megalokk)',
        descricao: 'além do normal, você recebe redução de dano 5. Requer 2º círculo.',
        changes: [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Traição da Lâmina',
    circulo: 2,
    tipo: 'div',
    escola: 'abj',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 arma em posse de uma criatura',
    duracao: { value: 0, units: 'special', special: 'cena, até ser descarregada' },
    resistencia: 'Vontade (veja texto)',
    page: 65,
    img: 'systems/tormenta20/icons/magias/selo-de-mana.webp',
    paragraphs: [
      'Provavelmente ofertada por Sszzaas, esta magia amaldiçoa uma arma contra seu usuário. Quando faz um ataque com a arma, o usuário deve passar em um teste de Vontade. Se falhar, a arma se retorce como uma serpente, ou muda sua trajetória em pleno voo; o agressor se torna o alvo do próprio ataque! Após esse ataque, bem-sucedido ou não, a magia descarrega e a arma volta ao normal.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'em vez do usuário, a arma se volta para outra criatura em alcance curto que você possa perceber, a sua escolha.',
        changes: []
      },
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alvo para 1 arma e a duração para 1 dia, até ser descarregada. Requer 3º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 arma', priority: 20 },
          { key: 'duracao', mode: 5, value: '1 dia, até ser descarregada', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o número de alvos em +1.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'adiciona componente material (uma dose de veneno). Além do normal, o ataque envenena o usuário com o veneno utilizado como componente (a CD desse veneno é a CD da própria magia).',
        changes: []
      }
    ]
  },
  {
    name: 'Traição Mágica',
    circulo: 2,
    tipo: 'uni',
    escola: 'abj',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 criatura',
    duracao: 'inst',
    resistencia: 'Vontade reduz à metade',
    page: 65,
    img: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
    paragraphs: [
      'Esta magia desestabiliza outras magias ativas no alvo, fazendo com que elas causem uma súbita descarga de energia mística. Para cada círculo das magias afetando o alvo, ele sofre 1d8 pontos de dano de essência. Um alvo sob efeito de Velocidade e Voo (2º e 3º círculos) sofre 5d8 pontos de dano.'
    ],
    rolls: [
      { name: 'Dano por círculo ativo', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d8', 'essencia', '']] }
    ],
    aprimoramentos: [
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'muda o alvo para criaturas escolhidas. Requer 3º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: 'criaturas escolhidas', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'muda a resistência para nenhuma. Requer 3º círculo.',
        changes: [
          { key: 'resistencia', mode: 5, value: 'nenhuma', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Voz da Razão',
    circulo: 1,
    tipo: 'div',
    escola: 'enc',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 65,
    img: 'systems/tormenta20/icons/magias/voz-divina.webp',
    paragraphs: [
      'Iluminada por Tanna-Toh, sua mente transborda de argumentos e informações. Você recebe +5 em Conhecimento, Diplomacia e Intimidação.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o bônus para +10. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM (Apenas Devotos de Tanna-Toh)',
        descricao: 'além do normal, você recebe +5 em Intuição e em testes de Investigação para interrogar.',
        changes: []
      }
    ]
  }
];

function buildMagias() {
  return SPELL_DEFS.map(createSpell);
}

module.exports = buildMagias;
