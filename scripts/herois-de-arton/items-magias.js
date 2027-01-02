#!/usr/bin/env node
/**
 * Novas Magias Arcanas e Universais — PUB-HEROIS-DE-ARTON (Tormenta 20 — Heróis de Arton JdA)
 * Fonte: PDF pp. 254–257 (páginas impressas 252–255).
 *
 * Total: 22 magias (18 Arcanas, 4 Universais) e 100% dos 58 aprimoramentos
 * convertidos em ActiveEffects `onuse: true` no array `entry.effects` (Gate D7 / Regra 15).
 *
 * Uso direto para verificação:
 *   node scripts/herois-de-arton/items-magias.js
 */

const {
  makeSpellEntry,
  buildActiveEffect,
  escapeHtml,
  safeIcon,
  ICONS
} = require('./helpers');

function makeOnUseEffect({ spellName, img, custo, rotulo, descricao, aumenta = false, changes = [] }) {
  const cleanDesc = String(descricao || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia').trim();
  const cleanLabel = String(rotulo || `+${custo} PM`).replace(/\bCD\s*\d+\b/gi, 'CD da magia').trim();
  const costStr = String(custo ?? '0');
  // Nome único por magia (v3-pack-writer deriva o ID determinístico de `${spellName}:eff:${ef.name}`)
  const uniqueName = `${cleanLabel}: ${cleanDesc.length > 110 ? `${cleanDesc.slice(0, 107).trim()}...` : cleanDesc}`;

  return buildActiveEffect({
    name: uniqueName,
    img: safeIcon(img, ICONS.svgPotion),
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
    .map((p) => String(p || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia').trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`);

  if (componenteMaterial) {
    parts.push(`<p><strong>Componente Material:</strong> ${escapeHtml(componenteMaterial)}</p>`);
  }

  for (const ap of aprimoramentos) {
    const cleanDesc = String(ap.descricao || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia').trim();
    const cleanRot = String(ap.rotulo || `+${ap.custo} PM`).replace(/\bCD\s*\d+\b/gi, 'CD da magia').trim();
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
  const chosenImg = safeIcon(img, ICONS.svgPotion);
  const structuredApr = aprimoramentos.map((ap) => ({
    custo: ap.custo,
    rotulo: ap.rotulo || (ap.custo === 0 ? 'Truque' : `+${ap.custo} PM`),
    descricao: String(ap.descricao || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia').trim()
  }));

  const description = formatSpellDescription(paragraphs, structuredApr, componenteMaterial);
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
    resistencia,
    description,
    aprimoramentos: structuredApr,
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
      rotulo: ap.rotulo || (ap.custo === 0 ? 'Truque' : `+${ap.custo} PM`),
      descricao: ap.descricao,
      aumenta: Boolean(ap.aumenta),
      changes: ap.changes || []
    })
  );

  return entry;
}

const SPELL_DEFS = [
  // =========================================================================
  // PDF p. 254 (livro p. 252)
  // =========================================================================
  {
    name: 'Armadura Elemental',
    circulo: 1,
    tipo: 'arc',
    escola: 'evo',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 252,
    img: 'systems/tormenta20/icons/magias/armadura-arcana.webp',
    paragraphs: [
      'Escolha um tipo de energia entre ácido, eletricidade, fogo ou frio. Uma aura faiscante dessa energia emana de seu corpo — sempre que uma criatura adjacente acertar um ataque corpo a corpo em você, ela sofre 2d6 pontos de dano do tipo escolhido.'
    ],
    rolls: [
      { name: 'Dano elemental (retaliação)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d6', 'fogo', '']] }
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
        aumenta: true,
        descricao: 'aumenta o dano em +1d6 (total de dados limitado pelo círculo máximo de magia que você pode lançar). Requer 3º círculo.',
        changes: [
          { key: 'dano', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'muda a energia para essência. Requer 2º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Assobio Perigoso',
    circulo: 1,
    tipo: 'arc',
    escola: 'con',
    execucao: 'action',
    alcance: 'self',
    efeito: 'grupo de criaturas conjuradas',
    duracao: { value: 0, units: 'special', special: 'especial' },
    page: 252,
    img: 'systems/tormenta20/icons/magias/conjurar-monstro.webp',
    paragraphs: [
      'Esta estranha magia conjura um grupo de criaturas agressivas que imediatamente atacam quem está por perto… Inclusive o conjurador e seus aliados!',
      'As criaturas são feitas de energia e representam um encontro, preparado pelo mestre, de ND igual ao nível do conjurador. Elas surgem em alcance curto e agem imediatamente após o turno do conjurador, atacando quem estiver por perto (decida aleatoriamente). As criaturas lutam até a morte ou até 1 minuto, quando então desaparecem, e não deixam corpos nem tesouro.',
      'A função original da magia é incerta. Estudiosos acreditam ser fruto de um experimento falho, ou uma tentativa de conjurar alguma criatura específica. De qualquer forma, hoje é utilizada para treinar aventureiros ou causar distrações em situações específicas.'
    ],
    componenteMaterial: 'miniaturas em metal de criaturas (T$ 25 por nível do conjurador).',
    aprimoramentos: []
  },
  {
    name: 'Aura de Morte',
    circulo: 2,
    tipo: 'arc',
    escola: 'nec',
    execucao: 'action',
    alcance: 'self',
    area: 'esfera com 6m de raio',
    duracao: 'scene',
    page: 252,
    img: 'systems/tormenta20/icons/magias/toque-da-morte.webp',
    paragraphs: [
      'Uma aura de frio necrótico emana a partir do seu corpo, alimentando-se de sua própria força vital. Quando você lança a magia, e no início de cada um dos seus turnos, você perde 1d6 pontos de vida e cada outra criatura na área perde 2d8 pontos de vida.'
    ],
    rolls: [
      { name: 'Perda de vida (outras criaturas)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d8', 'perda', '']] },
      { name: 'Perda de vida (conjurador)', key: 'dano1', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6', 'perda', '']] }
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        aumenta: true,
        descricao: 'aumenta a perda de vida para outras criaturas em +1d8 (número de dados de perda de vida máximos limitados pelo círculo máximo de magia que você pode lançar). Requer 3º círculo.',
        changes: [
          { key: 'dano', mode: 0, value: '1d8', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'adiciona resistência (Fortitude parcial). Além do normal, outras criaturas que percam pontos de vida pela magia devem fazer um teste de Fortitude. Se falharem, não podem recuperar PV por 1 rodada. Requer 3º círculo.',
        changes: [
          { key: 'resistencia', mode: 5, value: 'Fortitude parcial', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Conjurar Armadilha',
    circulo: 2,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'full',
    alcance: 'short',
    efeito: '1 armadilha conjurada',
    duracao: 'perm',
    page: 252,
    img: 'systems/tormenta20/icons/magias/area-escorregadia.webp',
    paragraphs: [
      'Esta magia modifica o terreno e/ou a arquitetura de um ponto no alcance, transformando-o em uma armadilha de caçador (Tormenta20, p. 50) a sua escolha. A armadilha criada segue as mesmas regras de armadilhas, mas a CD dos testes para encontrá-la e resistir a ela é a da magia.',
      'Embora seja produzida por magia, a armadilha ainda pode ser superada por meios mundanos normais. Depois de ativada, seja bem-sucedida ou não, a armadilha não volta a se reativar: fica inerte e inofensiva, devendo ser conjurada outra vez.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'seus poderes que afetam armadilhas também afetam a armadilha criada pela magia.',
        changes: []
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'quando lança a magia, você pode escolher qualquer número de criaturas no alcance para não serem afetadas pela armadilha. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda a execução para padrão. A armadilha pode ser conjurada diretamente em uma área ocupada por uma criatura, o que a aciona imediatamente. Requer 3º círculo.',
        changes: [
          { key: 'execucao', mode: 5, value: 'padrão', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM (Apenas Armadilheiros Mestres e Caçadores)',
        descricao: 'reduz o tempo de execução para movimento.',
        changes: [
          { key: 'execucao', mode: 5, value: 'movimento', priority: 20 }
        ]
      },
      {
        custo: 4,
        rotulo: '+4 PM (Apenas Armadilheiros Mestres)',
        descricao: 'em vez do normal, você pode conjurar uma das suas armadilhas de armadilheiro mestre.',
        changes: []
      }
    ]
  },
  {
    name: 'Coração Imortal',
    circulo: 3,
    tipo: 'uni',
    escola: 'nec',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 252,
    img: 'systems/tormenta20/icons/magias/vitalidade-fantasma.webp',
    paragraphs: [
      'Manipulando energias necromânticas, você concentra sua força vital em uma parte específica do seu corpo. Você recebe fortificação 100% e imunidade a sangramento.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda a duração para 1 dia.',
        changes: [
          { key: 'duracao', mode: 5, value: '1 dia', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta a cura do aprimoramento abaixo para +10 PV.',
        changes: []
      },
      {
        custo: 4,
        rotulo: '+4 PM',
        descricao: 'adiciona componente material (um coração de pedra no valor de T$ 100). Além do normal, quando seus pontos de vida são reduzidos a 0 ou menos, você cura 30 PV e a magia se encerra. Você só pode ser curado por este aprimoramento uma vez por dia.',
        changes: []
      }
    ]
  },
  {
    name: 'Desafio Corajoso',
    circulo: 2,
    tipo: 'arc',
    escola: 'enc',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 criatura voluntária',
    duracao: 'sust',
    resistencia: 'Vontade anula',
    page: 252,
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    paragraphs: [
      'Esta magia cria uma aura de influência de 9m ao redor do alvo. Outras criaturas que iniciarem seus turnos dentro da aura devem fazer um teste de Vontade. Se falharem, quaisquer ações hostis nesse turno devem ser feitas contra o alvo.'
    ],
    aprimoramentos: [
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'muda o alvo para 1 criatura ou objeto. Requer 4º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura ou objeto', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 255 (livro p. 253)
  // =========================================================================
  {
    name: 'Descobrir Fraqueza',
    circulo: 1,
    tipo: 'arc',
    escola: 'adv',
    execucao: 'move',
    alcance: 'short',
    alvo: '1 criatura',
    duracao: 'inst',
    resistencia: 'Vontade evita',
    page: 253,
    img: 'systems/tormenta20/icons/magias/visao-mistica.webp',
    paragraphs: [
      'Você analisa uma criatura em busca de pontos fracos e outras características. Para isso, como parte do efeito da magia, você faz um teste de Misticismo para identificar criatura contra o alvo (independente do tipo dele) com um bônus de +10.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        aumenta: true,
        descricao: 'aumenta o bônus no teste em +5.',
        changes: [
          { key: 'system.pericias.mist.bonus', mode: 2, value: '5', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'além do normal, sua próxima rolagem de dano contra a criatura nessa cena ignora 10 pontos da redução de dano dela. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, você recebe +2 em testes contra a criatura até o fim da cena. Requer 2º círculo.',
        changes: [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Desfazer Engenhoca',
    circulo: 2,
    tipo: 'uni',
    escola: 'abj',
    execucao: 'action',
    alcance: 'medium',
    alvo: 'esfera com 3m de raio ou 1 criatura ou engenhoca',
    duracao: 'inst',
    page: 253,
    img: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
    paragraphs: [
      'Você desfaz os efeitos ativos de engenhocas, como se sua duração tivesse acabado (efeitos instantâneos não podem ser dissipados). Se lançar esta magia em uma criatura ou área, faça um teste de Misticismo; você dissipa os efeitos ativos de engenhocas com CD igual ou menor que o resultado do teste. Lançada diretamente contra uma engenhoca, aumenta a CD para ativá-la em +10 até o fim da cena. Lançada contra um construto, o teste é oposto à Vontade do alvo. Se você vencer, além do normal, o construto fica fraco e vulnerável (mesmo que seja imune a essas condições). A critério do mestre, esta magia pode afetar outras habilidades e itens similares a engenhocas.',
      'Dizem que Desfazer Engenhoca foi ofertada aos mortais pela própria Wynna, ressentida em relação a inventos mundanos que imitam seus milagres mágicos. Por outro lado, alguns isentam a deusa, atribuindo sua criação a algum arcanista extremamente incomodado com esses inventores do diacho!'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, você recebe +5 no seu teste de Misticismo para dissipar uma engenhoca para cada vez que a viu ser usada na cena.',
        changes: [
          { key: 'system.pericias.mist.bonus', mode: 2, value: '5', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'além do normal, a magia ignora qualquer efeito ativo gerado por engenhocas (por exemplo, um Campo Antimagia).',
        changes: []
      },
      {
        custo: 12,
        rotulo: '+12 PM',
        descricao: 'muda a área para esfera com 9m de raio. Em vez do normal, cria um efeito de disjunção. Todos os efeitos de engenhocas na área são automaticamente dissipados e todas as engenhocas na área, exceto aquelas que você estiver carregando, enguiçam por uma cena (o usuário de engenhocas carregadas tem direito a um teste de Vontade para evitar isso; engenhocas soltas são itens mundanos e por isso não têm direito a testes, como normal). Requer 5º círculo.',
        changes: [
          { key: 'area', mode: 5, value: 'esfera com 9m de raio', priority: 20 },
          { key: 'resistencia', mode: 5, value: 'Vontade anula (engenhocas carregadas)', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Discrição',
    circulo: 1,
    tipo: 'uni',
    escola: 'enc',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você ou 1 objeto',
    duracao: 'scene',
    resistencia: 'Vontade anula',
    page: 253,
    img: 'systems/tormenta20/icons/magias/disfarce-ilusorio.webp',
    paragraphs: [
      'Esta magia torna a aparência do alvo desinteressante, como se ele fosse parte da paisagem, algo perdido na bagunça ou mais um na multidão. O alvo não se torna invisível, ainda é percebido como uma criatura ou objeto; o encantamento apenas desvia a atenção dos observadores para outras pessoas ou elementos ao redor. Testes de Investigação e Percepção contra o alvo sofrem uma penalidade de –10.',
      'Em combate, enquanto Discrição estiver ativa, todos os inimigos que iniciarem seus turnos a até 9m do alvo devem fazer um teste de Vontade. Se falharem, qualquer ação hostil que realizarem ignora a criatura. Esta magia se dissipa se você causar dano a qualquer criatura.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alvo para 1 criatura. Requer 2º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'aumenta a penalidade em testes para –15. Requer 2º círculo.',
        changes: []
      },
      {
        custo: 3,
        rotulo: '+3 PM',
        descricao: 'além do normal, o alvo não pode ser detectado por magias de adivinhação. Requer 4º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Distração Fugaz',
    circulo: 1,
    tipo: 'arc',
    escola: 'ilu',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 humanoide',
    duracao: 'inst',
    resistencia: 'Vontade anula',
    page: 253,
    img: 'systems/tormenta20/icons/magias/hipnotismo.webp',
    paragraphs: [
      'Esta magia busca algo de grande interesse pessoal (uma pessoa, um item, uma lembrança...) na memória do alvo e produz uma breve ilusão disso, visível a todos os presentes. Não é necessário que você conheça o interesse do alvo, a própria magia faz essa revelação. A magia, entretanto, não é capaz de revelar detalhes minuciosos (como o nome de uma pessoa ou item desejado), produzindo uma versão “genérica” do objeto de interesse.',
      'Não importando a natureza da distração, se falhar em seu teste de Vontade, o alvo fica desprevenido durante 1 rodada.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'além do normal, se falhar no teste de Vontade o alvo também sofre –5 em testes de Diplomacia e Intimidação até o fim da cena.',
        changes: [
          { key: 'system.pericias.dipl.bonus', mode: 2, value: '-5', priority: 20 },
          { key: 'system.pericias.inti.bonus', mode: 2, value: '-5', priority: 20 }
        ]
      },
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alvo para 1 criatura. Requer 2º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 criatura', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'em vez de desprevenido, o alvo fica atordoado (apenas uma vez por cena).',
        changes: [
          { key: 'condicao', mode: 0, value: 'atordoado', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'afeta todos os alvos válidos a sua escolha dentro do alcance. Requer 2º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: 'alvos escolhidos no alcance', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Emular Magia',
    circulo: 2,
    tipo: 'uni',
    escola: 'evo',
    execucao: 'move',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 253,
    img: 'systems/tormenta20/icons/magias/arma-magica.webp',
    paragraphs: [
      'Pela duração de Emular Magia, você pode lançar uma única magia que tenha visto ser lançada em alcance curto desde sua última rodada. A magia deve ser de um tipo (arcana ou divina) e de um círculo a que você tenha acesso.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'a magia emulada pode ser de qualquer tipo, arcana ou divina.',
        changes: []
      }
    ]
  },
  {
    name: 'Espírito Balístico',
    circulo: 1,
    tipo: 'arc',
    escola: 'con',
    execucao: 'action',
    alcance: 'short',
    efeito: '1 criatura conjurada',
    duracao: 'sust',
    page: 253,
    img: 'systems/tormenta20/icons/magias/seta-infalivel.webp',
    paragraphs: [
      'Esta magia invoca um pequeno espírito feito de energia com aparência a sua escolha em um espaço desocupado. O espírito é fixo, permanecendo no lugar onde foi invocado. No começo dos seus turnos, o espírito dispara um projétil mágico contra o inimigo mais próximo em alcance médio, causando 1d6+1 pontos de dano de perfuração. O espírito não realiza outras ações e dispara projéteis a cada rodada, até que a magia termine, não existam mais inimigos no alcance ou o espírito seja destruído.',
      'O espírito tem Defesa igual à sua e 20 pontos de vida. Ele é imune a efeitos que pedem um teste de Fortitude ou Vontade e falha automaticamente em testes de Reflexos.'
    ],
    rolls: [
      { name: 'Projétil mágico', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d6+1', 'perfuracao', '']] }
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o dano em um dado do mesmo tipo (total de dados limitado pelo círculo máximo de magia que você pode lançar).',
        changes: [
          { key: 'dano', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o número de espíritos para dois. Requer 2º círculo.',
        changes: [
          { key: 'efeito', mode: 5, value: '2 criaturas conjuradas', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda o número de espíritos para três. Requer 3º círculo.',
        changes: [
          { key: 'efeito', mode: 5, value: '3 criaturas conjuradas', priority: 20 }
        ]
      },
      {
        custo: 3,
        rotulo: '+3 PM (Apenas Golem [energia elemental], Qareen ou Kallyanach)',
        descricao: 'muda o dado de dano para d8 e o tipo de dano para o tipo escolhido para sua habilidade racial elemental.',
        changes: [
          { key: 'dano', mode: 0, value: 'd8', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 256 (livro p. 254)
  // =========================================================================
  {
    name: 'Farejar Fortuna',
    circulo: 1,
    tipo: 'arc',
    escola: 'adv',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 254,
    img: 'systems/tormenta20/icons/magias/localizacao.webp',
    paragraphs: [
      'Ao lançar esta magia, você descobre se existe algum tesouro em alcance longo. Para este efeito, “tesouro” é qualquer acúmulo de itens valiosos (acima do dinheiro inicial de um personagem do seu nível) que não estejam sendo carregados ou vestidos por uma criatura inteligente.',
      'Você sabe se há tesouros na área, mas não recebe nenhuma outra informação a respeito, como a direção ou localização do tesouro, seu valor exato, obstáculos no caminho... nada disso é informado pela magia.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'muda o alcance para toque, o alvo para um item recém-encontrado e a duração para instantânea. Em vez do normal, você recebe +5 em testes de perícia para identificar o item.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 item recém-encontrado', priority: 20 },
          { key: 'duracao', mode: 5, value: 'instantânea', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, você recebe +5 em testes de perícia para localizar o tesouro.',
        changes: []
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'em vez do normal, quando você rola qualquer dado para definir um tesouro, pode rolar dois dados e escolher qual resultado usar.',
        changes: []
      }
    ]
  },
  {
    name: 'Maaais Klunc',
    circulo: 1,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 254,
    img: 'systems/tormenta20/icons/magias/alterar-tamanho.webp',
    paragraphs: [
      'Esta magia surgiu com o objetivo de invocar a força estupenda e estapafúrdia de certo bárbaro lendário, capaz de alcançar dimensões colossais. Infelizmente (ou talvez felizmente) seus efeitos reais são muito mais brandos, pouco se aproximando do poder descomunal e descabido do bruto em questão. Melhor assim.',
      'Ao lançar a magia, você adquire uma fantástica Força +10. Um relevante efeito colateral, contudo, é que sua Inteligência cai para acachapantes –3. Não, não uma penalidade de –3; um valor –3! Penalidades no atributo são aplicadas após isso.',
      'Pela duração de Maaais Klunc, você não pode lançar magias, nem é capaz de interromper esta magia de forma voluntária — nem mesmo soletrar essa palavra. O mestre pode (vai) exigir testes de Inteligência mesmo para as tarefas mentais mais simplórias, como achar a saída de um aposento vazio, diferenciar aliados de inimigos ou determinar qual extremidade da arma vai na direção do adversário.',
      'Espera, o quê!?'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura voluntária (por que alguém seria voluntário?). Requer 2º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura voluntária', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda o alcance para curto e o alvo para 1 criatura involuntária (Vontade evita). Requer 3º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'curto', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura involuntária', priority: 20 },
          { key: 'resistencia', mode: 5, value: 'Vontade anula', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Máquina de Combate',
    circulo: 2,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'touch',
    alvo: '1 construto',
    duracao: 'scene',
    page: 254,
    img: 'systems/tormenta20/icons/magias/transformacao-de-guerra.webp',
    paragraphs: [
      'Esta magia energiza a fonte de energia de um golem ou outro construto, sobrecarregando-a temporariamente. O alvo recebe +5 em Atletismo e Luta, mas perde 1d4 pontos de vida no fim de cada turno em que executar uma ação padrão.'
    ],
    rolls: [
      { name: 'Sobrecarga (perda de PV)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['1d4', 'perda', '']] }
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, os ataques corpo a corpo do alvo causam +1d6 pontos de dano.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 0, value: '1d6', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'além do normal, o alvo recebe +2 na Defesa.',
        changes: [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '2', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o bônus na Defesa em +1.',
        changes: [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Ossos de Adamante',
    circulo: 1,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 254,
    img: 'systems/tormenta20/icons/magias/pele-de-pedra.webp',
    rolls: [
      {
        name: 'Perda de PV (Metamorfose)',
        key: 'dano0',
        type: 'dano',
        parts: [['1d6', 'perda', '']],
        adaptavel: '',
        versatil: ''
      }
    ],
    paragraphs: [
      'Esta magia confere resistência extraordinária ao esqueleto, evitando ataques que causam fraturas graves. O alvo recebe redução de impacto 5 e fortificação 25%.',
      'Devido à rigidez do esqueleto, o corpo do alvo se torna incapaz de mudar de forma (como usar ou encerrar a habilidade Forma Selvagem). Se sofrer um efeito de metamorfose, em vez de mudar de forma o alvo perde 1d6 PV por PM gasto no efeito e fica lento. Essa condição não pode ser removida enquanto Ossos de Adamante estiver em efeito. Esta magia não afeta construtos.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda a redução de impacto para RD 5 e a fortificação para 50%. Requer 2º círculo.',
        changes: [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura viva.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura viva', priority: 20 }
        ]
      }
    ]
  },

  // =========================================================================
  // PDF p. 257 (livro p. 255)
  // =========================================================================
  {
    name: 'Poção Explosiva',
    circulo: 2,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'short',
    alvo: '1 poção',
    duracao: 'scene',
    page: 255,
    img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
    paragraphs: [
      'Esta magia transforma o conteúdo de uma poção em uma substância volátil e explosiva. Quando é usada, em vez de ter seu efeito normal, a poção causa 2d6 pontos de dano de essência por círculo da magia que ela continha (outras características da magia, como alvos, área e testes de resistência, se mantêm). Se a poção for ingerida, ela causa dano máximo à criatura que a ingeriu, sem direito a teste de resistência.',
      'Se esta magia for lançada sobre uma poção carregada por uma criatura, a criatura tem direito a um teste de Reflexos para evitar esse efeito. Reconhecer uma poção adulterada dessa forma exige um teste de Misticismo ou Ofício (alquimista) com CD da magia.'
    ],
    rolls: [
      { name: 'Explosão da poção (por círculo)', key: 'dano0', type: 'dano', adaptavel: '', versatil: '', parts: [['2d6', 'essencia', '']] }
    ],
    aprimoramentos: [
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'você pode determinar uma palavra-chave que, pronunciada por qualquer pessoa em alcance curto, faz a poção explodir. Requer 3º círculo.',
        changes: []
      },
      {
        custo: 7,
        rotulo: '+7 PM',
        descricao: 'muda o alcance para pessoal e o alvo para área (esfera com 9m de raio). A magia afeta mesmo poções na área que estejam sendo carregadas. Requer 4º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'pessoal', priority: 20 },
          { key: 'area', mode: 5, value: 'esfera com 9m de raio', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Piscar',
    circulo: 2,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 255,
    img: 'systems/tormenta20/icons/magias/forma-eterea.webp',
    paragraphs: [
      'Pela duração da magia, você fica “piscando” entre o Plano material e o etéreo. Para quem o observa, é como se você ficasse visível e invisível várias vezes por segundo.',
      'Quaisquer ataques e habilidades (incluindo efeitos benéficos) de outras criaturas têm 50% de chance de não afetá-lo. Você recebe +2 em testes de ataque, pois é difícil ver de onde você está atacando. Contudo, seus próprios ataques e habilidades têm 25% de chance de não afetar outras criaturas, pois você não tem controle total sobre quando está em qual Plano. Você pode interagir com criaturas etéreas, com as mesmas chances de falha.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o alcance para toque e o alvo para 1 criatura voluntária. Requer 3º círculo.',
        changes: [
          { key: 'alcance', mode: 5, value: 'toque', priority: 20 },
          { key: 'alvo', mode: 5, value: '1 criatura voluntária', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Punho de Mitral',
    circulo: 1,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 255,
    img: 'systems/tormenta20/icons/magias/primor-atletico.webp',
    paragraphs: [
      'Esta magia transforma uma de suas mãos em mitral, tornando-a prateada como esse metal. A mão continua capaz de realizar movimentos normais e segurar objetos — mas também pode golpear ou esmagar. Se não estiver segurando nada com essa mão, você recebe +1 em testes de ataque e na margem de ameaça com ataques desarmados, e pode causar dano letal ou não letal com eles. Por fim, você pode manipular venenos com essa mão sem chance de se envenenar acidentalmente.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'muda o bônus em testes de ataque e na margem de ameaça para +2.',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 },
          { key: 'criticoM', mode: 2, value: '1', priority: 20 }
        ]
      },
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
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'além do normal, se você estiver empunhando uma arma ou um item esotérico com essa mão, ele recebe os benefícios do material especial mitral (mesmo que já possua outro material especial). Requer 2º círculo.',
        changes: []
      }
    ]
  },
  {
    name: 'Toque do Horizonte',
    circulo: 1,
    tipo: 'arc',
    escola: 'tra',
    execucao: 'action',
    alcance: 'touch',
    alvo: '1 arma de ataque à distância',
    duracao: 'scene',
    page: 255,
    img: 'systems/tormenta20/icons/magias/concentracao-de-combate.webp',
    paragraphs: [
      'A magia melhora a precisão da arma, aumentando seu alcance em um passo (de curto para médio e de médio para longo). Se o alcance da arma já é longo, ele é dobrado. Os efeitos desta magia contam como um bônus de encanto.'
    ],
    aprimoramentos: [
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'a arma ignora camuflagem leve e penalidades por cobertura leve.',
        changes: []
      },
      {
        custo: 1,
        rotulo: '+1 PM',
        descricao: 'além do normal, a arma fornece +1 em testes de ataque e rolagens de dano feitos dentro do seu alcance original.',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 },
          { key: 'dano', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o bônus do aprimoramento acima em +1 (bônus máximo limitado pelo círculo máximo de magia que você pode lançar).',
        changes: [
          { key: 'ataque', mode: 2, value: '1', priority: 20 },
          { key: 'dano', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'a margem de ameaça da arma aumenta em +1. Requer 2º círculo.',
        changes: [
          { key: 'criticoM', mode: 2, value: '1', priority: 20 }
        ]
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda o alvo para uma arma de arremesso e a duração para sustentada. Em vez do normal, a arma recebe o benefício do encanto dançarina. Requer 3º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '1 arma de arremesso', priority: 20 },
          { key: 'duracao', mode: 5, value: 'sustentada', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Transposição',
    circulo: 2,
    tipo: 'arc',
    escola: 'con',
    execucao: 'action',
    alcance: 'short',
    alvo: '2 criaturas voluntárias',
    duracao: 'inst',
    page: 255,
    img: 'systems/tormenta20/icons/magias/salto-dimensional.webp',
    paragraphs: [
      'Esta magia teletransporta duas criaturas, incluindo seu equipamento, fazendo com que troquem de lugar imediatamente.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        aumenta: true,
        descricao: 'aumenta o número de alvos em +2. Você determina com quais criaturas cada alvo troca de lugar.',
        changes: []
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'a troca não exige linha de efeito, mas os alvos ainda devem estar dentro do alcance. Requer 3º círculo.',
        changes: []
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'muda o alvo para 2 criaturas do tipo lacaio e adiciona resistência (Vontade anula). Requer 4º círculo.',
        changes: [
          { key: 'alvo', mode: 5, value: '2 criaturas do tipo lacaio', priority: 20 },
          { key: 'resistencia', mode: 5, value: 'Vontade anula', priority: 20 }
        ]
      }
    ]
  },
  {
    name: 'Viagem Onírica',
    circulo: 2,
    tipo: 'arc',
    escola: 'adv',
    execucao: 'action',
    alcance: 'self',
    alvo: 'você',
    duracao: 'scene',
    page: 255,
    img: 'systems/tormenta20/icons/magias/viagem-planar.webp',
    paragraphs: [
      'Lançar esta magia faz você adormecer e abandonar seu corpo físico. Você se torna um espírito incorpóreo com deslocamento de voo 18m. Você pode ver e ouvir, mas não falar ou emitir qualquer som — nem realizar ataques, lançar magias ou interagir de qualquer forma com criaturas e objetos materiais. Você ainda pode ser visto, em forma translúcida, e pode ser afetado por qualquer efeito que afete criaturas incorpóreas.',
      'Quando a magia acaba, você retorna imediatamente para seu corpo e desperta. A magia também é cancelada caso seu corpo físico seja perturbado de qualquer forma. Você sofre uma penalidade de –10 em testes de Percepção para notar ruídos próximos de seu corpo adormecido.'
    ],
    aprimoramentos: [
      {
        custo: 2,
        rotulo: '+2 PM',
        descricao: 'você pode falar em sua forma incorpórea. Requer 3º círculo.',
        changes: []
      },
      {
        custo: 5,
        rotulo: '+5 PM',
        descricao: 'você pode lançar magias em sua forma incorpórea. Requer 4º círculo.',
        changes: []
      }
    ]
  }
];

function buildMagias() {
  return SPELL_DEFS.map(createSpell);
}

module.exports = buildMagias;
