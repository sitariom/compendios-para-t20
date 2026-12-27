#!/usr/bin/env node
/**
 * Capítulo 3: Equipamento — PUB-LIVRO-BASICO (Tormenta 20 — Jogo do Ano)
 * Fonte: PDF pp. 148–174 (páginas impressas 142–168).
 *
 * Inventário exato (177 itens, 0 duplicatas por (type, name)):
 *  - Tabela 3-3: Armas (`arma`): 40 (Simples 13, Marciais 18, Exóticas 7, Fogo 2)
 *  - Tabela 3-4: Munições (`consumivel`/`ammo`, qtd 20): 4
 *  - Tabela 3-5: Armaduras & Escudos (`equipamento`): 12 (Leves 5, Pesadas 5, Escudos 2)
 *  - Tabela 3-6: Itens Gerais: 121
 *      Aventura 17, Ferramentas 12, Vestuário 21, Esotéricos 10,
 *      Alquímicos (Preparados 8, Catalisadores 12, Venenos 10),
 *      Alimentação 7, Animais 8, Veículos 5, Serviços 11
 */

const {
  makeWeaponEntry,
  makeArmorEntry,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const EQ_ICON = (file) => `systems/tormenta20/icons/itens/equipamentos/${file}`;
const GE_ICON = (file) => `systems/tormenta20/icons/itens/gerais/${file}`;
const SVG_ICON = (file) => `systems/tormenta20/icons/svg/${file}`;

function weapon(cfg) {
  const {
    name,
    empunhadura = 'uma',
    dano = '1d6',
    tipoDano = 'corte',
    criticoMargem = 20,
    criticoMultiplicador = 2,
    alcance = '',
    proposito = 'corpo-a-corpo',
    proficiencia = 'simples',
    preco = 0,
    espacos = 1,
    img,
    description,
    page,
    props = {},
    adaptavel = '',
    versatil = '',
    noDamage = false,
    tags = []
  } = cfg;

  const entry = makeWeaponEntry({
    name,
    empunhadura,
    dano,
    tipoDano,
    criticoMargem,
    criticoMultiplicador,
    alcance,
    proposito,
    proficiencia,
    preco,
    espacos,
    img: EQ_ICON(img),
    description: `<p>${description}</p>`,
    page
  });

  const skillKey = (proposito === 'disparo' || proposito === 'arremesso') ? 'pont' : 'luta';
  const rolls = [
    {
      name: 'Ataque',
      key: 'ataque0',
      type: 'ataque',
      parts: [
        ['1d20', '', ''],
        [skillKey, '', ''],
        ['', '', '']
      ],
      adaptavel: '',
      versatil: ''
    }
  ];

  if (!noDamage && dano) {
    rolls.push({
      name: 'Dano',
      key: 'dano1',
      type: 'dano',
      parts: [
        [dano, tipoDano, ''],
        ['padrao', '', '']
      ],
      adaptavel,
      versatil
    });
  }

  entry.item.system.rolls = rolls;
  entry.item.system.propriedades = {
    ada: Boolean(props.ada),
    agi: Boolean(props.agi),
    alo: Boolean(props.alo),
    des: Boolean(props.des),
    dup: Boolean(props.dup),
    ver: Boolean(props.ver),
    hib: Boolean(props.hib)
  };
  entry.item.system.chatFlavor = '';
  entry.item.system.tags = ['Livro Básico', 'JdA', 'Arma', ...tags];
  return entry;
}

function ammo({ name, preco, espacos = 1, img, description, page }) {
  const entry = makeGearEntry({
    name,
    type: 'consumivel',
    tipo: 'ammo',
    preco,
    espacos,
    qtd: 20,
    img: EQ_ICON(img),
    description: `<p>${description}</p>`,
    page,
    systemExtra: {
      tags: ['Livro Básico', 'JdA', 'Munição']
    }
  });
  entry.item.system.chatFlavor = '';
  return entry;
}

function armor({ name, isShield = false, tipo, defesa, penalidade, espacos, preco, img, description, page, extraEffects = [] }) {
  const entry = makeArmorEntry({
    name,
    isShield,
    tipo,
    defesa,
    penalidade,
    espacos,
    preco,
    img: EQ_ICON(img),
    description: `<p>${description}</p>`,
    page
  });
  entry.item.system.armadura.maxAtr = isShield ? 0 : (tipo === 'pesada' ? 0 : 4);
  entry.item.system.chatFlavor = '';
  entry.item.system.tags = ['Livro Básico', 'JdA', isShield ? 'Escudo' : `Armadura ${tipo === 'pesada' ? 'Pesada' : 'Leve'}`];
  if (extraEffects.length) {
    entry.effects.push(...extraEffects);
  }
  return entry;
}

function gear({ name, type = 'equipamento', tipo, subtipo = '', preco = 0, espacos = 1, qtd = 1, img, description, page, tags = [], systemExtra = {}, effects = [] }) {
  const entry = makeGearEntry({
    name,
    type,
    tipo,
    subtipo,
    preco,
    espacos,
    qtd,
    img,
    description: `<p>${description}</p>`,
    page,
    systemExtra: {
      tags: ['Livro Básico', 'JdA', ...tags],
      ...systemExtra
    },
    effects
  });
  entry.item.system.chatFlavor = '';
  return entry;
}

function gearFx(name, img, description, changes = [], { disabled = false, statuses = [], duration = null } = {}) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled,
    description,
    origin: name,
    changes,
    statuses,
    ...(duration ? { duration } : {})
  });
}

function buildArmas() {
  return [
    // ── Armas Simples (13) ───────────────────────────────────────────
    // Corpo a Corpo — Leves (3)
    weapon({
      name: 'Adaga',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 2,
      espacos: 1,
      img: 'adaga.webp',
      page: 146,
      tags: ['Simples', 'Leve'],
      description: 'Esta faca afiada é usada por muitos habitantes adultos do Reinado, embora seja favorita de ladrões e assassinos, por ser facilmente escondida (fornece +5 em testes de Ladinagem para ocultá-la). Quando ataca com uma adaga, você pode usar sua Destreza em vez de Força nos testes de ataque. Uma adaga pode ser arremessada.'
    }),
    weapon({
      name: 'Espada curta',
      empunhadura: 'leve',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 10,
      espacos: 1,
      img: 'espada-curta.webp',
      page: 148,
      tags: ['Simples', 'Leve'],
      description: 'O tipo mais comum de espada, usada por guardas ou como arma secundária de guerreiros mais capazes. Mede entre 40 e 50cm.'
    }),
    weapon({
      name: 'Foice',
      empunhadura: 'leve',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 4,
      espacos: 1,
      img: 'foice.webp',
      page: 148,
      tags: ['Simples', 'Leve'],
      description: 'Originalmente um instrumento agrícola, consiste de uma lâmina curva presa a um cabo de madeira. Uma arma tradicional de druidas.'
    }),

    // Corpo a Corpo — Uma Mão (3)
    weapon({
      name: 'Clava',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 1,
      img: 'clava.webp',
      page: 147,
      tags: ['Simples', 'Uma Mão'],
      description: 'Um pedaço de madeira empunhado como arma, geralmente usado por bárbaros ou criaturas brutais — ou como arma improvisada, como um galho de árvore ou pedaço de mobília. Sendo fácil de conseguir, seu preço é zero.'
    }),
    weapon({
      name: 'Lança',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 2,
      espacos: 1,
      img: 'lanca.webp',
      page: 148,
      tags: ['Simples', 'Uma Mão'],
      description: 'Qualquer arma feita com uma haste de madeira e uma ponta afiada, natural ou metálica. Por sua facilidade de fabricação, é muito comum entre orcs, kobolds, trogloditas e outras raças menos civilizadas. Uma lança pode ser arremessada.'
    }),
    weapon({
      name: 'Maça',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 12,
      espacos: 1,
      img: 'maca.webp',
      page: 149,
      tags: ['Simples', 'Uma Mão'],
      description: 'Bastão com um peso cheio de protuberâncias na ponta, a maça é usada por clérigos que fazem votos de não derramar sangue. De fato, um golpe de maça nem sempre derrama sangue, mas esmaga ossos.'
    }),

    // Corpo a Corpo — Duas Mãos (3)
    weapon({
      name: 'Bordão',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 2,
      img: 'bordao.webp',
      page: 147,
      props: { dup: true },
      tags: ['Simples', 'Duas Mãos', 'Dupla'],
      description: 'Um cajado apreciado por viajantes e camponeses por sua praticidade e fácil acesso (seu preço é zero). O bordão é uma arma <em>dupla</em> (1d6/1d6).'
    }),
    weapon({
      name: 'Pique',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 2,
      espacos: 2,
      img: 'pique.webp',
      page: 150,
      props: { alo: true },
      tags: ['Simples', 'Duas Mãos', 'Alongada'],
      description: 'Essencialmente uma lança muito longa. O pique é uma arma <em>alongada</em>.'
    }),
    weapon({
      name: 'Tacape',
      empunhadura: 'duas',
      dano: '1d10',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 2,
      img: 'tacape.webp',
      page: 150,
      tags: ['Simples', 'Duas Mãos'],
      description: 'Versão maior e/ou com pregos de uma clava. Usado por bárbaros e humanoides bestiais, não é uma arma elegante, mas faz o serviço.'
    }),

    // Ataque à Distância — Uma Mão (3)
    weapon({
      name: 'Azagaia',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'arremesso',
      proficiencia: 'simples',
      preco: 1,
      espacos: 1,
      img: 'azagaia.webp',
      page: 146,
      tags: ['Simples', 'Arremesso'],
      description: 'Uma lança leve e flexível, própria para arremesso. Pode ser usada como arma corpo a corpo, mas você sofre uma penalidade de –5 no teste de ataque.'
    }),
    weapon({
      name: 'Besta leve',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'simples',
      preco: 35,
      espacos: 1,
      img: 'besta-leve.webp',
      page: 146,
      tags: ['Simples', 'Disparo'],
      description: 'Um arco montado sobre uma coronha de madeira com um gatilho, a besta leve é uma arma que dispara virotes com grande potência. Recarregar uma besta leve é uma ação de movimento.'
    }),
    weapon({
      name: 'Funda',
      empunhadura: 'uma',
      dano: '1d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 1,
      img: 'funda.webp',
      page: 148,
      tags: ['Simples', 'Disparo'],
      description: 'Uma simples tira de couro usada para arremessar pedras polidas. Na falta de munição adequada, pode disparar pedras comuns, mas o dano é reduzido em um passo. Recarregar uma funda é uma ação de movimento. Ao contrário de outras armas de disparo, você aplica sua Força a rolagens de dano com uma funda.'
    }),

    // Ataque à Distância — Duas Mãos (1)
    weapon({
      name: 'Arco curto',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'simples',
      preco: 30,
      espacos: 2,
      img: 'arco-curto.webp',
      page: 146,
      tags: ['Simples', 'Disparo'],
      description: 'Uma arma antiga e comum, este arco é usado primariamente como ferramenta de caça, embora seja usado como arma de guerra por milícias, bandidos e exércitos menos equipados. Pode ser usado montado.'
    }),

    // ── Armas Marciais (18) ──────────────────────────────────────────
    // Corpo a Corpo — Leves (1)
    weapon({
      name: 'Machadinha',
      empunhadura: 'leve',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 6,
      espacos: 1,
      img: 'machadinha.webp',
      page: 149,
      tags: ['Marcial', 'Leve'],
      description: 'Ferramenta útil para cortar madeira e também inimigos. Uma machadinha pode ser arremessada.'
    }),

    // Corpo a Corpo — Uma Mão (8)
    weapon({
      name: 'Cimitarra',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 15,
      espacos: 1,
      img: 'cimitarra.webp',
      page: 147,
      props: { agi: true },
      tags: ['Marcial', 'Uma Mão', 'Ágil'],
      description: 'Espada com a lâmina curva e muito afiada. A cimitarra é uma arma <em>ágil</em>.'
    }),
    weapon({
      name: 'Espada longa',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 15,
      espacos: 1,
      img: 'espada-longa.webp',
      page: 148,
      tags: ['Marcial', 'Uma Mão'],
      description: 'Arma típica de soldados e guerreiros, esta espada de dois gumes tem lâmina reta medindo entre 80cm e 1m.'
    }),
    weapon({
      name: 'Florete',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 20,
      espacos: 1,
      img: 'florete.webp',
      page: 148,
      props: { agi: true },
      tags: ['Marcial', 'Uma Mão', 'Ágil'],
      description: 'A lâmina leve e fina desta espada torna a arma muito precisa. O florete é uma arma <em>ágil</em>.'
    }),
    weapon({
      name: 'Machado de batalha',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 10,
      espacos: 1,
      img: 'machado-de-batalha.webp',
      page: 149,
      tags: ['Marcial', 'Uma Mão'],
      description: 'Adaptado do machado de lenhador, este não é um instrumento para corte de árvores, mas sim uma arma capaz de causar ferimentos terríveis.'
    }),
    weapon({
      name: 'Mangual',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 8,
      espacos: 1,
      img: 'mangual.webp',
      page: 149,
      props: { ver: true },
      versatil: 'desarmar',
      tags: ['Marcial', 'Uma Mão', 'Versátil'],
      description: 'Uma haste metálica ligada a uma corrente com uma esfera de aço na ponta, que pode se enroscar na arma do adversário. O mangual é uma arma <em>versátil</em>, fornecendo +2 em testes para desarmar.'
    }),
    weapon({
      name: 'Martelo de guerra',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 12,
      espacos: 1,
      img: 'martelo-de-guerra.webp',
      page: 149,
      tags: ['Marcial', 'Uma Mão'],
      description: 'Outra ferramenta adaptada para combate, esta é a arma favorita de quase todos os anões que não usam machados.'
    }),
    weapon({
      name: 'Picareta',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 4,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 8,
      espacos: 1,
      img: 'picareta.webp',
      page: 150,
      tags: ['Marcial', 'Uma Mão'],
      description: 'Usada por mineradores, esta ferramenta quebra pedras com facilidade. Imagine o que pode fazer com carne e osso!'
    }),
    weapon({
      name: 'Tridente',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 15,
      espacos: 1,
      img: 'tridente.webp',
      page: 150,
      props: { ver: true },
      versatil: 'derrubar',
      tags: ['Marcial', 'Uma Mão', 'Versátil'],
      description: 'Uma lança com três pontas, favorita de povos marinhos e gladiadores e própria para prender as pernas do oponente. O tridente é uma arma <em>versátil</em>, fornecendo +2 em testes para derrubar. Um tridente pode ser arremessado.'
    }),

    // Corpo a Corpo — Duas Mãos (7)
    weapon({
      name: 'Alabarda',
      empunhadura: 'duas',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 10,
      espacos: 2,
      img: 'alabarda.webp',
      page: 146,
      props: { alo: true },
      tags: ['Marcial', 'Duas Mãos', 'Alongada'],
      description: 'Uma haste de madeira com 2m de comprimento e uma lâmina de machado na ponta. Causa dano de corte ou perfuração. A alabarda é uma arma <em>alongada</em>.'
    }),
    weapon({
      name: 'Alfange',
      empunhadura: 'duas',
      dano: '2d4',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 75,
      espacos: 2,
      img: 'alfange.webp',
      page: 146,
      tags: ['Marcial', 'Duas Mãos'],
      description: 'Uma versão maior da cimitarra, esta espada de lâmina larga e curva é bastante usada por guerreiros do Deserto da Perdição.'
    }),
    weapon({
      name: 'Gadanho',
      empunhadura: 'duas',
      dano: '2d4',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 4,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 18,
      espacos: 2,
      img: 'gadanho.webp',
      page: 148,
      tags: ['Marcial', 'Duas Mãos'],
      description: 'Outra ferramenta agrícola, o gadanho é uma versão maior da foice, para uso com as duas mãos. Foi criada para ceifar cereais, mas também pode ceifar vidas.'
    }),
    weapon({
      name: 'Lança montada',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 10,
      espacos: 2,
      img: 'lanca-montada.webp',
      page: 148,
      props: { alo: true },
      tags: ['Marcial', 'Duas Mãos', 'Alongada'],
      description: 'A lança montada é uma arma <em>alongada</em>. Se você estiver montado, pode usá-la com apenas uma mão. Além disso, quando usada numa investida montada, causa +2d8 pontos de dano (note que dados extras não são multiplicados em caso de acerto crítico).'
    }),
    weapon({
      name: 'Machado de guerra',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 20,
      espacos: 2,
      img: 'machado-de-guerra.webp',
      page: 149,
      tags: ['Marcial', 'Duas Mãos'],
      description: 'Este imenso machado de lâmina dupla é uma arma extremamente perigosa.'
    }),
    weapon({
      name: 'Marreta',
      empunhadura: 'duas',
      dano: '3d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 20,
      espacos: 2,
      img: 'marreta.webp',
      page: 149,
      tags: ['Marcial', 'Duas Mãos'],
      description: 'Uma haste de madeira resistente com uma pesada cabeça de metal ou pedra.'
    }),
    weapon({
      name: 'Montante',
      empunhadura: 'duas',
      dano: '2d6',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 50,
      espacos: 2,
      img: 'montante.webp',
      page: 150,
      tags: ['Marcial', 'Duas Mãos'],
      description: 'Enorme e pesada, esta espada de 1,5m de comprimento é uma arma poderosa.'
    }),

    // Ataque à Distância — Duas Mãos (2)
    weapon({
      name: 'Arco longo',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'marcial',
      preco: 100,
      espacos: 2,
      img: 'arco-longo.webp',
      page: 146,
      tags: ['Marcial', 'Disparo'],
      description: 'Este arco reforçado tem a altura de uma pessoa. Ao contrário da versão curta, é primariamente uma arma de guerra. Por ter uma puxada pesada, permite que você aplique sua Força às rolagens de dano (ao contrário de outras armas de disparo). Porém, um arco longo não pode ser usado se você estiver montado.'
    }),
    weapon({
      name: 'Besta pesada',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'marcial',
      preco: 50,
      espacos: 2,
      img: 'besta-pesada.webp',
      page: 146,
      tags: ['Marcial', 'Disparo'],
      description: 'Versão maior e mais potente da besta leve. Recarregar uma besta pesada é uma ação padrão.'
    }),

    // ── Armas Exóticas (7) ───────────────────────────────────────────
    // Corpo a Corpo — Uma Mão (4)
    weapon({
      name: 'Chicote',
      empunhadura: 'uma',
      dano: '1d3',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 2,
      espacos: 1,
      img: 'chicote.webp',
      page: 147,
      props: { agi: true, ver: true },
      versatil: 'derrubar, desarmar',
      tags: ['Exótica', 'Uma Mão', 'Ágil', 'Versátil'],
      description: 'Esta arma pode ser usada para atacar inimigos a até 4,5m e pode se enroscar nas mãos, pernas ou armas de seus adversários. O chicote é uma arma <em>ágil</em> e <em>versátil</em>, fornecendo +2 em testes para derrubar ou desarmar.'
    }),
    weapon({
      name: 'Espada bastarda',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 35,
      espacos: 1,
      img: 'espada-bastarda.webp',
      page: 147,
      props: { ada: true },
      adaptavel: '1d12',
      tags: ['Exótica', 'Uma Mão', 'Adaptável'],
      description: 'Maior e mais pesada que a espada longa, esta arma é tradicionalmente usada pelos cavaleiros de Bielefeld. A espada bastarda é uma arma <em>adaptável</em> (1d10/1d12). É muito grande para ser usada com uma só mão sem treinamento especial; por isso é uma arma exótica. Ela pode ser usada como uma arma marcial de duas mãos.'
    }),
    weapon({
      name: 'Katana',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 100,
      espacos: 1,
      img: 'katana.webp',
      page: 148,
      props: { ada: true, agi: true },
      adaptavel: '1d10',
      tags: ['Exótica', 'Uma Mão', 'Adaptável', 'Ágil'],
      description: 'A espada tradicional do samurai tem lâmina levemente curva e apenas um gume. A katana é uma arma <em>adaptável</em> (1d8/1d10) e <em>ágil</em>. É muito grande para ser empunhada com uma só mão sem treinamento especial; por isso, é uma arma exótica. Ela pode ser usada como uma arma marcial de duas mãos.'
    }),
    weapon({
      name: 'Machado anão',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 30,
      espacos: 1,
      img: 'machado-anao.webp',
      page: 149,
      tags: ['Exótica', 'Uma Mão'],
      description: 'A arma preferida de onze entre dez guerreiros anões. Um machado anão é muito grande para ser usado com uma só mão sem treinamento especial; por isso é uma arma exótica. Ele pode ser usado como uma arma marcial de duas mãos.'
    }),

    // Corpo a Corpo — Duas Mãos (2)
    weapon({
      name: 'Corrente de espinhos',
      empunhadura: 'duas',
      dano: '2d4',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 25,
      espacos: 2,
      img: 'corrente-de-espinhos.webp',
      page: 147,
      props: { agi: true, dup: true, ver: true },
      versatil: 'derrubar, desarmar',
      tags: ['Exótica', 'Duas Mãos', 'Ágil', 'Dupla', 'Versátil'],
      description: 'Esta arma pode ser usada para atacar inimigos a até 4,5m e pode se enroscar nas mãos, pernas ou armas de seus adversários. A corrente de espinhos é uma arma <em>ágil</em>, <em>dupla</em> (2d4/2d4) e <em>versátil</em>, fornecendo +2 em testes para derrubar ou desarmar.'
    }),
    weapon({
      name: 'Machado táurico',
      empunhadura: 'duas',
      dano: '2d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 50,
      espacos: 2,
      img: 'machado-taurico.webp',
      page: 149,
      props: { des: true },
      tags: ['Exótica', 'Duas Mãos', 'Desbalanceada'],
      description: 'Uma haste comprida com uma lâmina extremamente grossa na ponta, esta é uma arma ancestral dos minotauros. Um machado táurico é uma arma <em>desbalanceada</em>. Além disso, é muito grande para ser usado sem treinamento especial; por isso, é uma arma exótica.'
    }),

    // Ataque à Distância — Uma Mão (1)
    weapon({
      name: 'Rede',
      empunhadura: 'uma',
      dano: '',
      tipoDano: '',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'arremesso',
      proficiencia: 'exotica',
      preco: 20,
      espacos: 1,
      img: 'rede.webp',
      page: 150,
      noDamage: true,
      tags: ['Exótica', 'Arremesso'],
      description: 'A rede tem pequenos dentes em sua trama e uma corda para controlar os inimigos presos. Se você acertar um ataque com a rede, não causa dano. Em vez disso, a vítima fica enredada (deslocamento reduzido à metade, não pode correr nem fazer investidas e sofre –2 na Defesa e em testes de ataque). Enquanto você estiver segurando a corda, sempre que a vítima se mover você pode fazer um teste de Força oposto contra ela como uma reação. Se você vencer, a vítima só pode se mover até o limite da corda (alcance curto). A vítima pode se soltar com uma ação completa e um teste de Força ou Acrobacia (CD 20). A rede tem 5 pontos de vida e, se rasgar, qualquer criatura enredada se solta automaticamente. A rede só pode ser usada contra criaturas no máximo uma categoria de tamanho maior que você.'
    }),

    // ── Armas de Fogo (2) ────────────────────────────────────────────
    // Ataque à Distância — Leve (1)
    weapon({
      name: 'Pistola',
      empunhadura: 'leve',
      dano: '2d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'disparo',
      proficiencia: 'fogo',
      preco: 250,
      espacos: 1,
      img: 'pistola.webp',
      page: 150,
      tags: ['Arma de Fogo', 'Leve', 'Disparo'],
      description: 'A arma de fogo mais comum. Recarregar uma pistola é uma ação padrão.'
    }),

    // Ataque à Distância — Duas Mãos (1)
    weapon({
      name: 'Mosquete',
      empunhadura: 'duas',
      dano: '2d8',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'fogo',
      preco: 500,
      espacos: 2,
      img: 'mosquete.webp',
      page: 150,
      tags: ['Arma de Fogo', 'Duas Mãos', 'Disparo'],
      description: 'Uma arma de fogo de uso difícil, mas com poder devastador. Recarregar um mosquete é uma ação padrão.'
    })
  ];
}

function buildMunicoes() {
  return [
    ammo({
      name: 'Balas',
      preco: 20,
      espacos: 1,
      img: 'balas.webp',
      page: 151,
      description: 'Uma bolsa com 20 balas (pequenas esferas de chumbo) e pólvora. Recarregar uma pistola ou um mosquete é uma ação padrão.'
    }),
    ammo({
      name: 'Flechas',
      preco: 1,
      espacos: 1,
      img: 'flechas.webp',
      page: 151,
      description: 'Uma aljava com 20 flechas, hastes de madeira com ponta metálica e penas para estabilizar o voo. Recarregar um arco com uma flecha é uma ação livre.'
    }),
    ammo({
      name: 'Pedras',
      preco: 0.5,
      espacos: 1,
      img: 'pedras.webp',
      page: 151,
      description: 'Um saco de couro com 20 pedras polidas. Recarregar uma funda com uma pedra de qualquer tipo é uma ação de movimento.'
    }),
    ammo({
      name: 'Virotes',
      preco: 2,
      espacos: 1,
      img: 'virotes.webp',
      page: 151,
      description: 'Uma aljava com 20 setas de madeira. Recarregar uma besta leve é uma ação de movimento; já recarregar uma besta pesada é uma ação padrão.'
    })
  ];
}

function buildArmadurasEEscudos() {
  return [
    // ── Armaduras Leves (5) ──────────────────────────────────────────
    armor({
      name: 'Armadura acolchoada',
      tipo: 'leve',
      defesa: 1,
      penalidade: 0,
      espacos: 2,
      preco: 5,
      img: 'armadura-acolchoada.webp',
      page: 154,
      description: 'Uma túnica almofadada feita em linho ou lã. É a armadura mais leve, mas protege todo o corpo, fornecendo +2 em Fortitude.',
      extraEffects: [
        buildActiveEffect({
          name: 'Armadura acolchoada (+2 Fortitude)',
          img: EQ_ICON('armadura-acolchoada.webp'),
          transfer: true,
          disabled: false,
          description: 'Concede +2 em testes de Fortitude.',
          origin: 'Armadura acolchoada',
          changes: [{ key: 'system.pericias.fort.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    armor({
      name: 'Armadura de couro',
      tipo: 'leve',
      defesa: 2,
      penalidade: 0,
      espacos: 2,
      preco: 20,
      img: 'armadura-couro.webp',
      page: 154,
      description: 'O peitoral desta armadura é feito de couro curtido em óleo fervente, para ficar mais rígido, enquanto as demais partes são feitas de couro flexível.'
    }),
    armor({
      name: 'Couro batido',
      tipo: 'leve',
      defesa: 3,
      penalidade: -1,
      espacos: 2,
      preco: 35,
      img: 'couro-batido.webp',
      page: 154,
      description: 'Versão mais pesada da armadura de couro, reforçada com rebites de metal.'
    }),
    armor({
      name: 'Gibão de peles',
      tipo: 'leve',
      defesa: 4,
      penalidade: -3,
      espacos: 2,
      preco: 25,
      img: 'gibao-peles.webp',
      page: 154,
      description: 'Usada principalmente por bárbaros e selvagens, esta armadura é formada por várias camadas de peles e couro de animais.'
    }),
    armor({
      name: 'Couraça',
      tipo: 'leve',
      defesa: 5,
      penalidade: -4,
      espacos: 2,
      preco: 500,
      img: 'couraca.webp',
      page: 154,
      description: 'A mais robusta das armaduras leves, formada por uma placa metálica que protege o peito e as costas, presa sobre um casaco de couro.'
    }),

    // ── Armaduras Pesadas (5) ────────────────────────────────────────
    armor({
      name: 'Brunea',
      tipo: 'pesada',
      defesa: 5,
      penalidade: -2,
      espacos: 5,
      preco: 50,
      img: 'brunea.webp',
      page: 154,
      description: 'Colete de couro coberto com plaquetas de metal sobrepostas, como escamas de um peixe. Por ser barata de produzir, é a armadura mais utilizada no Reinado por soldados de infantaria e guardas de castelo.'
    }),
    armor({
      name: 'Cota de malha',
      tipo: 'pesada',
      defesa: 6,
      penalidade: -2,
      espacos: 5,
      preco: 150,
      img: 'cota-malha.webp',
      page: 154,
      description: 'Longa veste de anéis metálicos interligados, formando uma malha flexível e resistente, que vai até os joelhos.'
    }),
    armor({
      name: 'Loriga segmentada',
      tipo: 'pesada',
      defesa: 7,
      penalidade: -3,
      espacos: 5,
      preco: 250,
      img: 'loriga-segmentada.webp',
      page: 154,
      description: 'Composta por tiras horizontais de metal, esta armadura pesada é muito utilizada por legionários do Império de Tauron.'
    }),
    armor({
      name: 'Meia armadura',
      tipo: 'pesada',
      defesa: 8,
      penalidade: -4,
      espacos: 5,
      preco: 600,
      img: 'meia-armadura.webp',
      page: 154,
      description: 'Uma cota de malha reforçada com placas de metal.'
    }),
    armor({
      name: 'Armadura completa',
      tipo: 'pesada',
      defesa: 10,
      penalidade: -5,
      espacos: 5,
      preco: 3000,
      img: 'armadura-completa.webp',
      page: 154,
      description: 'A mais forte e pesada das armaduras, formada por placas de metal forjadas e encaixadas de modo a cobrir o corpo inteiro. Inclui uma túnica acolchoada para ser usada sob as placas. Correias e fivelas distribuem o peso da armadura pelo corpo inteiro. Esta armadura precisa ser feita sob medida para cada usuário; um ferreiro cobra T$ 200 para adaptar uma armadura completa a um novo usuário.'
    }),

    // ── Escudos (2) ──────────────────────────────────────────────────
    armor({
      name: 'Escudo leve',
      isShield: true,
      tipo: 'escudo',
      defesa: 1,
      penalidade: -1,
      espacos: 1,
      preco: 5,
      img: 'escudo-leve.webp',
      page: 154,
      description: 'Tipicamente feito de madeira, este escudo é amarrado no antebraço, deixando a mão livre. Você pode carregar um objeto na mão que empunha o escudo, mas não manusear uma arma.'
    }),
    armor({
      name: 'Escudo pesado',
      isShield: true,
      tipo: 'escudo',
      defesa: 2,
      penalidade: -2,
      espacos: 2,
      preco: 15,
      img: 'escudo-pesado.webp',
      page: 154,
      description: 'Normalmente feito de aço, este escudo é preso ao antebraço e também deve ser empunhado com firmeza, impedindo o usuário de usar aquela mão.'
    })
  ];
}

function buildItensGerais() {
  return [
    // ── Equipamento de Aventura (17) ─────────────────────────────────
    gear({
      name: 'Água benta',
      type: 'consumivel',
      tipo: 'alchemy',
      preco: 10,
      espacos: 0.5,
      img: GE_ICON('agua-benta.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Produzida com a magia Abençoar Alimentos, esta água sagrada é um poderoso recurso na luta contra o mal. Para usar a água benta, você gasta uma ação padrão e escolhe um morto-vivo ou abissal em alcance curto (a água benta é inofensiva contra outras criaturas). O alvo sofre 2d10 pontos de dano de luz (Reflexos CD Sab reduz à metade). CD para fabricar: 15.'
    }),
    gear({
      name: 'Algemas',
      tipo: 'aventura',
      preco: 15,
      espacos: 1,
      img: GE_ICON('algemas.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um par de algemas para criaturas Médias. Prender uma criatura que não esteja indefesa exige empunhar a algema, agarrar o alvo e vencer um novo teste de agarrar contra ela. Você pode prender os dois pulsos da pessoa (–5 em testes que exijam o uso das mãos, impede conjuração) ou um dos pulsos dela em um objeto imóvel adjacente, caso haja, para impedir que ela se mova. Escapar das algemas exige uma ação completa e um teste de Acrobacia contra CD 30 ou de Força contra CD 25 — ou ter as chaves. CD para fabricar: 15.'
    }),
    gear({
      name: 'Arpéu',
      tipo: 'aventura',
      preco: 5,
      espacos: 1,
      img: GE_ICON('arpeu.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um gancho de aço amarrado na ponta de uma corda para se fixar em muros, janelas, parapeitos de prédios... Prender um arpéu exige um teste de Pontaria (CD 15). Subir um muro com a ajuda de uma corda fornece +5 no teste de Atletismo. CD para fabricar: 15.'
    }),
    gear({
      name: 'Bandoleira de poções',
      tipo: 'aventura',
      preco: 20,
      espacos: 1,
      img: GE_ICON('bandoleira-de-pocoes.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um cinto de couro com bolsos que comportam pequenos frascos. Se você estiver vestindo uma bandoleira, pode sacar itens alquímicos e poções como uma ação livre. CD para fabricar: 15.'
    }),
    gear({
      name: 'Barraca',
      tipo: 'aventura',
      preco: 10,
      espacos: 1,
      img: GE_ICON('barraca.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Esta barraca de lona conta como um saco de dormir para duas pessoas e fornece +2 em testes de Sobrevivência para acampar. CD para fabricar: 15.'
    }),
    gear({
      name: 'Corda',
      tipo: 'aventura',
      preco: 1,
      espacos: 1,
      img: GE_ICON('corda.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um rolo com 10 metros de corda de cânhamo, o mesmo tipo usado em navios. Possui diversas utilidades: pode ajudar a descer um buraco ou muro (+5 em testes de Atletismo nessas situações), amarrar pessoas etc. Dar um nó firme ou especial exige um teste de Destreza (CD 15). Arrebentar a corda exige 2 pontos de dano de corte ou uma ação padrão e um teste de Força (CD 20). CD para fabricar: 15.'
    }),
    gear({
      name: 'Espelho',
      tipo: 'aventura',
      preco: 10,
      espacos: 1,
      img: GE_ICON('espelho.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Este pequeno espelho possui diversas utilidades: observar cantos, fazer sinais de luz e, claro, garantir que você esteja apresentável. CD para fabricar: 15.'
    }),
    gear({
      name: 'Lampião',
      tipo: 'aventura',
      preco: 7,
      espacos: 1,
      img: GE_ICON('lampiao.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um cilindro com uma alça e duas portinholas. Uma chama alimentada por óleo é acesa dentro do cilindro e uma das portinholas aberta deixa a luz sair. Acender um lampião é uma ação padrão e sua luz ilumina um raio com 15m. Carregar um lampião com óleo é uma ação padrão e ele dura uma cena. CD para fabricar: 15.'
    }),
    gear({
      name: 'Mochila',
      tipo: 'aventura',
      preco: 2,
      espacos: 0,
      img: GE_ICON('mochila.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Uma bolsa de lona com tiras para ser carregada nas costas. Não conta como item vestido. CD para fabricar: 15.'
    }),
    gear({
      name: 'Mochila de aventureiro',
      tipo: 'aventura',
      preco: 50,
      espacos: 0,
      img: GE_ICON('mochila-de-aventureiro.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Feita de couro resistente, esta mochila é repleta de bolsos para prender equipamento. Vestir uma mochila de aventureiro aumenta sua capacidade de carga em 2 espaços (ela própria não gasta um espaço). CD para fabricar: 15.'
    }),
    gear({
      name: 'Óleo',
      type: 'consumivel',
      tipo: 'alchemy',
      preco: 0.1,
      espacos: 0.5,
      img: GE_ICON('oleo.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um frasco com óleo inflamável para lampião. Você pode atirar o frasco em uma criatura em alcance curto com uma ação padrão. Se ela sofrer dano de fogo até o fim do seu próximo turno, sofre 1d6 pontos de dano extra e fica em chamas. CD para fabricar: 15.'
    }),
    gear({
      name: 'Organizador de pergaminhos',
      tipo: 'aventura',
      preco: 25,
      espacos: 1,
      img: GE_ICON('organizador-de-pergaminhos.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um estojo de madeira ou couro rígido. Se você estiver vestindo um organizador de pergaminhos, pode sacar pergaminhos como uma ação livre. CD para fabricar: 15.'
    }),
    gear({
      name: 'Pé de cabra',
      tipo: 'aventura',
      preco: 2,
      espacos: 1,
      img: GE_ICON('pe-de-cabra.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Esta barra de ferro fornece +5 em testes de Força para abrir portas, janelas e baús fechados. Um pé de cabra pode ser usado como arma, com as estatísticas de uma clava. CD para fabricar: 15.'
    }),
    gear({
      name: 'Saco de dormir',
      tipo: 'aventura',
      preco: 1,
      espacos: 1,
      img: GE_ICON('saco-de-dormir.webp'),
      page: 155,
      tags: ['Aventura'],
      description: 'Um colchão com uma coberta fina o bastante para ser enrolada e amarrada, é especialmente útil para aventureiros, que nunca sabem onde vão passar a noite. Dormir ao relento sem um acampamento e um saco de dormir diminui sua recuperação de PV e PM. CD para fabricar: 15.'
    }),
    gear({
      name: 'Símbolo sagrado',
      tipo: 'aventura',
      preco: 5,
      espacos: 1,
      img: GE_ICON('simbolo-sagrado.webp'),
      page: 157,
      tags: ['Aventura'],
      description: 'Um medalhão de madeira ou metal com o símbolo de uma divindade. Se você estiver vestindo (normalmente com uma corrente ao redor do pescoço) ou empunhando o símbolo sagrado de um deus do qual é devoto, recebe +1 em testes de resistência. CD para fabricar: 15.'
    }),
    gear({
      name: 'Tocha',
      tipo: 'aventura',
      preco: 0.1,
      espacos: 1,
      img: GE_ICON('tocha.webp'),
      page: 157,
      tags: ['Aventura'],
      description: 'Um bastão de madeira com algum combustível na ponta (geralmente trapos embebidos em parafina). Acender uma tocha é uma ação padrão. Ela ilumina um raio de 9m e dura uma cena. Pode ser usada como uma arma simples leve (dano 1d4 de impacto mais 1 de fogo, crítico x2). CD para fabricar: 15.'
    }),
    gear({
      name: 'Vara de madeira (3m)',
      tipo: 'aventura',
      preco: 0.2,
      espacos: 1,
      img: GE_ICON('vara-madeira.webp'),
      page: 157,
      tags: ['Aventura'],
      description: 'Uma haste com 3m de comprimento. Útil para alcançar pontos distantes, mas frágil demais para servir como arma. CD para fabricar: 15.'
    }),

    // ── Ferramentas (12) ─────────────────────────────────────────────
    gear({
      name: 'Alaúde élfico',
      tipo: 'ferramenta',
      preco: 300,
      espacos: 1,
      img: GE_ICON('alaude-elfico.webp'),
      page: 158,
      tags: ['Ferramenta', 'Instrumento Musical'],
      description: 'Feito com madeira de alta qualidade e manufatura delicada, este alaúde gera notas vívidas e emocionantes. Enquanto empunha este item, você pode usar a habilidade Inspiração como uma ação de movimento. Conta como um instrumento musical. CD para fabricar: 20.'
    }),
    gear({
      name: 'Coleção de livros',
      tipo: 'ferramenta',
      preco: 75,
      espacos: 1,
      img: GE_ICON('colecao-de-livros.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Uma pequena coleção de tomos e tratados sobre um assunto. Fornece +1 em Conhecimento, Guerra, Misticismo, Nobreza ou Religião (definido quando o item é comprado ou fabricado). CD para fabricar: 20.'
    }),
    gear({
      name: 'Equipamento de viagem',
      tipo: 'ferramenta',
      preco: 10,
      espacos: 1,
      img: GE_ICON('equipamento-de-viagem.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Um saco de lona contendo instrumentos úteis para sobreviver nos ermos, como pederneira, panelas e talheres para cozinhar, anzol e linha para pescar e uma pequena pá. Um personagem sem este item sofre –5 em testes de Sobrevivência para fazer um acampamento. Não inclui saco de dormir ou barraca. CD para fabricar: 20.'
    }),
    gear({
      name: 'Estojo de disfarces',
      tipo: 'ferramenta',
      preco: 50,
      espacos: 1,
      img: GE_ICON('estojo-de-disfarces.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Um conjunto de cosméticos, tintas para cabelo e algumas próteses simples (como bigodes e narizes falsos). Um personagem sem este item sofre –5 em testes de Enganação para disfarce. CD para fabricar: 20.'
    }),
    gear({
      name: 'Flauta mística',
      tipo: 'ferramenta',
      preco: 150,
      espacos: 1,
      img: GE_ICON('flauta-mistica.webp'),
      page: 158,
      tags: ['Ferramenta', 'Instrumento Musical'],
      description: 'Um instrumento delicado, repleto de runas e pequenas gemas místicas. Um bardo que empunhe este item aumenta a CD para resistir às magias lançadas por ele em +1. Conta como um instrumento musical. CD para fabricar: 20.'
    }),
    gear({
      name: 'Gazua',
      tipo: 'ferramenta',
      preco: 5,
      espacos: 1,
      img: GE_ICON('gazua.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Uma barra fina de ferro, com a ponta torta ou em forma de gancho. Um personagem sem este item sofre –5 em testes de Ladinagem para abrir fechaduras. CD para fabricar: 20.'
    }),
    gear({
      name: 'Instrumentos de <ofício>',
      tipo: 'ferramenta',
      preco: 30,
      espacos: 1,
      img: GE_ICON('instrumentos-de-oficio.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Existe uma versão deste item para cada perícia de Ofício. Por exemplo, martelo, pregos e serrote para Ofício (carpinteiro), pergaminhos em branco, tinta e pena para Ofício (escriba) e assim por diante. Um personagem sem os instrumentos de seu Ofício sofre –5 nessa perícia. CD para fabricar: 20.'
    }),
    gear({
      name: 'Instrumento musical',
      tipo: 'ferramenta',
      preco: 35,
      espacos: 1,
      img: GE_ICON('instrumento-musical.webp'),
      page: 158,
      tags: ['Ferramenta', 'Instrumento Musical'],
      description: 'Um instrumento típico, como um bandolim, flauta ou lira. Precisa ser empunhado com as duas mãos para fornecer benefícios e usar Músicas de Bardo. Pode ser usado como esotérico por bardos e receber melhorias de ferramentas (Atuação) e de esotéricos (apenas para magias de bardo). CD para fabricar: 20.'
    }),
    gear({
      name: 'Luneta',
      tipo: 'ferramenta',
      preco: 100,
      espacos: 1,
      img: GE_ICON('luneta.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Este instrumento valioso consiste de um cilindro metálico com duas lentes. Fornece +5 em testes de Percepção para observar coisas em alcance longo ou além. CD para fabricar: 20.'
    }),
    gear({
      name: 'Maleta de medicamentos',
      tipo: 'ferramenta',
      preco: 50,
      espacos: 1,
      img: GE_ICON('maleta-de-medicamentos.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Caixa de madeira com ervas, unguentos, bandagens e outros materiais úteis. Um personagem sem este item sofre –5 em Cura. CD para fabricar: 20.'
    }),
    gear({
      name: 'Sela',
      tipo: 'ferramenta',
      preco: 20,
      espacos: 1,
      img: GE_ICON('sela.webp'),
      page: 158,
      tags: ['Ferramenta'],
      description: 'Uma peça de couro e pelego colocada sobre o lombo da montaria, sobre a qual o cavaleiro se senta. Inclui arreios para conduzir o animal. Um personagem montado em uma montaria sem sela sofre –5 em testes de Cavalgar. Usada no animal, a sela não ocupa espaço de carga do personagem. CD para fabricar: 20.'
    }),
    gear({
      name: 'Tambor das profundezas',
      tipo: 'ferramenta',
      preco: 80,
      espacos: 1,
      img: GE_ICON('tambor-das-profundezas.webp'),
      page: 158,
      tags: ['Ferramenta', 'Instrumento Musical'],
      description: 'Um instrumento típico de anões de Doherimm, capaz de sons graves e retumbantes. Enquanto empunha este item, o alcance da habilidade Inspiração e de qualquer Música de Bardo é dobrado. Conta como um instrumento musical. CD para fabricar: 20.'
    }),

    // ── Vestuário (21) ───────────────────────────────────────────────
    gear({
      name: 'Andrajos de aldeão',
      tipo: 'vestuario',
      preco: 1,
      espacos: 1,
      img: GE_ICON('andrajos-de-aldeao.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Roupas típicas de camponês. Consiste de camisa larga e calças soltas ou blusa e saia e não inclui botas. Fornece +2 em testes de Investigação para interrogar e, se você possuir o poder Aparência Inofensiva, a CD para resistir a ele aumenta em +2. Porém, impõe –2 em perícias baseadas em Carisma contra pessoas que se importam com classe social. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Andrajos de aldeão (+2 Inv. interrogar)',
          GE_ICON('andrajos-de-aldeao.webp'),
          'Ative ao fazer testes de Investigação para interrogar (+2). Também aumenta em +2 a CD de Aparência Inofensiva, se possuir o poder.',
          [{ key: 'system.pericias.inve.outros', mode: 2, value: '2' }],
          { disabled: true }
        ),
        gearFx(
          'Andrajos de aldeão (–2 Car. classe social)',
          GE_ICON('andrajos-de-aldeao.webp'),
          'Ative contra pessoas que se importam com classe social (–2 em perícias baseadas em Carisma).',
          [
            { key: 'system.pericias.ades.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '-2' }
          ],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Bandana',
      tipo: 'vestuario',
      preco: 5,
      espacos: 1,
      img: GE_ICON('bandana.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Um lenço tipicamente usado por bandidos e piratas. Fornece +1 em Intimidação. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Bandana (+1 Intimidação)',
          GE_ICON('bandana.webp'),
          'Concede +1 em testes de Intimidação.',
          [{ key: 'system.pericias.inti.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Botas reforçadas',
      tipo: 'vestuario',
      preco: 20,
      espacos: 1,
      img: GE_ICON('botas-reforcadas.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Grossas e resistentes, estas botas de cano alto protegem contra perigos do terreno. Aumentam seu deslocamento em +1,5m se ele for reduzido por terreno difícil (após a redução). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Botas reforçadas (+1,5m terreno difícil)',
          GE_ICON('botas-reforcadas.webp'),
          'Ative quando o deslocamento for reduzido por terreno difícil (+1,5m após a redução).',
          [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '1.5' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Camisa bufante',
      tipo: 'vestuario',
      preco: 25,
      espacos: 1,
      img: GE_ICON('camisa-bufante.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Blusa colorida, com mangas e golas longas e encrespadas. Fornece +1 em Atuação. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Camisa bufante (+1 Atuação)',
          GE_ICON('camisa-bufante.webp'),
          'Concede +1 em testes de Atuação.',
          [{ key: 'system.pericias.atua.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Capa esvoaçante',
      tipo: 'vestuario',
      preco: 25,
      espacos: 1,
      img: GE_ICON('capa-esvoacante.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Favorita entre heróis ousados, esta capa de seda produz movimentos amplos e chamativos, que fornecem +1 em Enganação. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Capa esvoaçante (+1 Enganação)',
          GE_ICON('capa-esvoacante.webp'),
          'Concede +1 em testes de Enganação.',
          [{ key: 'system.pericias.enga.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Capa pesada',
      tipo: 'vestuario',
      preco: 15,
      espacos: 1,
      img: GE_ICON('capa-pesada.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Uma capa de couro grossa e resistente. Protege e aquece o corpo, fornecendo +1 em Fortitude. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Capa pesada (+1 Fortitude)',
          GE_ICON('capa-pesada.webp'),
          'Concede +1 em testes de Fortitude.',
          [{ key: 'system.pericias.fort.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Casaco longo',
      tipo: 'vestuario',
      preco: 20,
      espacos: 1,
      img: GE_ICON('casaco-longo.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Feito de peles ou couro grosso forrado com lã, e impermeabilizado com óleo, este casaco é quente e pesado. Fornece +5 em testes de Fortitude para resistir a efeitos de frio, mas impõe penalidade de armadura de –2. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Casaco longo (–2 PDA)',
          GE_ICON('casaco-longo.webp'),
          'Impõe penalidade de armadura –2 em Acrobacia, Furtividade e Ladinagem.',
          [
            { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
          ],
          { disabled: false }
        ),
        gearFx(
          'Casaco longo (+5 Fort. contra frio)',
          GE_ICON('casaco-longo.webp'),
          'Ative ao fazer testes de Fortitude para resistir a efeitos de frio (+5).',
          [{ key: 'system.pericias.fort.outros', mode: 2, value: '5' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Chapéu arcano',
      tipo: 'vestuario',
      preco: 50,
      espacos: 1,
      img: GE_ICON('chapeu-arcano.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Com pinturas e bordados de símbolos místicos, este chapéu pontudo ajuda a canalizar energias mágicas. Ele fornece +1 ponto de mana, mas apenas se você possuir a habilidade de classe Caminho do Arcanista. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Chapéu arcano (+1 PM — Arcanista)',
          GE_ICON('chapeu-arcano.webp'),
          'Ative apenas se possuir a habilidade de classe Caminho do Arcanista (+1 PM).',
          [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Enfeite de elmo',
      tipo: 'vestuario',
      preco: 15,
      espacos: 1,
      img: GE_ICON('enfeite-de-elmo.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Um adorno chamativo, como crina de cavalo, plumas, asas ou um totem de animal. Fornece resistência a medo +2. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Enfeite de elmo (+2 resist. medo)',
          GE_ICON('enfeite-de-elmo.webp'),
          'Ative em testes de resistência contra efeitos de medo (+2).',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Farrapos de ermitão',
      tipo: 'vestuario',
      preco: 1,
      espacos: 1,
      img: GE_ICON('farrapos-de-ermitao.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Trapos “adornados” com plantas e raízes. Uma pessoa vestindo farrapos de ermitão não parece muito civilizada, e sofre –2 em Diplomacia e em testes de Investigação para interrogar. Entretanto, recebe +2 em Adestramento. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Farrapos de ermitão (+2 Ades / –2 Dipl)',
          GE_ICON('farrapos-de-ermitao.webp'),
          'Concede +2 em Adestramento e impõe –2 em Diplomacia.',
          [
            { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' }
          ],
          { disabled: false }
        ),
        gearFx(
          'Farrapos de ermitão (–2 Inv. interrogar)',
          GE_ICON('farrapos-de-ermitao.webp'),
          'Ative em testes de Investigação para interrogar (–2).',
          [{ key: 'system.pericias.inve.outros', mode: 2, value: '-2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Gorro de ervas',
      tipo: 'vestuario',
      preco: 75,
      espacos: 1,
      img: GE_ICON('gorro-de-ervas.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Formado por duas camadas de tecido, este chapéu é preenchido com ervas preparadas para auxiliar a concentração do usuário. Fornece +1 em Vontade. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Gorro de ervas (+1 Vontade)',
          GE_ICON('gorro-de-ervas.webp'),
          'Concede +1 em testes de Vontade.',
          [{ key: 'system.pericias.vont.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Luva de pelica',
      tipo: 'vestuario',
      preco: 5,
      espacos: 1,
      img: GE_ICON('luva-de-pelica.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Estas luvas delicadas preservam o tato e impedem que o suor deixe os dedos escorregadios. Fornecem +1 em Ladinagem. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Luva de pelica (+1 Ladinagem)',
          GE_ICON('luva-de-pelica.webp'),
          'Concede +1 em testes de Ladinagem.',
          [{ key: 'system.pericias.ladi.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Manopla',
      tipo: 'vestuario',
      preco: 10,
      espacos: 1,
      img: GE_ICON('manopla.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Luva metálica que permite socos mais perigosos — o dano de seus ataques desarmados torna-se letal. Uma manopla conta como uma arma para receber melhorias e encantos para usá-los em seus ataques desarmados. CD para fabricar: 20.'
    }),
    gear({
      name: 'Manto camuflado',
      tipo: 'vestuario',
      preco: 12,
      espacos: 1,
      img: GE_ICON('manto-camuflado.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Um manto camuflado é feito para um tipo de terreno específico (conforme a habilidade Explorador). Usar um manto camuflado no terreno correto fornece +2 em Furtividade. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Manto camuflado (+2 Furtividade)',
          GE_ICON('manto-camuflado.webp'),
          'Ative quando estiver no terreno para o qual o manto foi fabricado (+2 em Furtividade).',
          [{ key: 'system.pericias.furt.outros', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Manto eclesiástico',
      tipo: 'vestuario',
      preco: 20,
      espacos: 1,
      img: GE_ICON('manto-eclesiastico.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Um manto típico de igrejas e templos. Fornece +1 em Religião. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Manto eclesiástico (+1 Religião)',
          GE_ICON('manto-eclesiastico.webp'),
          'Concede +1 em testes de Religião.',
          [{ key: 'system.pericias.reli.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Robe místico',
      tipo: 'vestuario',
      preco: 50,
      espacos: 1,
      img: GE_ICON('robe-mistico.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Um manto longo, adornado com temas arcanos. Fornece +1 em Misticismo. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Robe místico (+1 Misticismo)',
          GE_ICON('robe-mistico.webp'),
          'Concede +1 em testes de Misticismo.',
          [{ key: 'system.pericias.mist.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Sapatos de camurça',
      tipo: 'vestuario',
      preco: 8,
      espacos: 1,
      img: GE_ICON('sapatos-de-camurca.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Leves e resistentes, aprimoram o equilíbrio e a firmeza dos pés, fornecendo +1 em Acrobacia. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Sapatos de camurça (+1 Acrobacia)',
          GE_ICON('sapatos-de-camurca.webp'),
          'Concede +1 em testes de Acrobacia.',
          [{ key: 'system.pericias.acro.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Tabardo',
      tipo: 'vestuario',
      preco: 10,
      espacos: 1,
      img: GE_ICON('tabardo.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Uma peça de tecido usada como um colete, cobrindo o peito e as costas. Geralmente ostenta a heráldica de um reino, igreja, casa nobre ou ordem de cavaleiros. Fornece +1 em Diplomacia. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Tabardo (+1 Diplomacia)',
          GE_ICON('tabardo.webp'),
          'Concede +1 em testes de Diplomacia.',
          [{ key: 'system.pericias.dipl.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),
    gear({
      name: 'Traje da corte',
      tipo: 'vestuario',
      preco: 100,
      espacos: 1,
      img: GE_ICON('traje-da-corte.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Roupas de luxo, feitas sob medida e adequadas à nobreza e realeza. Inclui algumas joias, como anéis e colares. Em certos ambientes (um baile, um salão de palácio), um personagem que não esteja vestindo este item sofre –5 em perícias baseadas em Carisma. CD para fabricar: 20.'
    }),
    gear({
      name: 'Traje de viajante',
      tipo: 'vestuario',
      preco: 10,
      espacos: 0,
      img: GE_ICON('traje-de-viajante.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Inclui botas, calças ou saias, cinto, camisa de linho e capa com capuz. A roupa padrão de aventureiros. CD para fabricar: 20.'
    }),
    gear({
      name: 'Veste de seda',
      tipo: 'vestuario',
      preco: 25,
      espacos: 1,
      img: GE_ICON('veste-de-seda.webp'),
      page: 159,
      tags: ['Vestuário'],
      description: 'Esta roupa leve e elegante deixa seus movimentos os mais livres possíveis. Fornece +1 em Reflexos. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Veste de seda (+1 Reflexos)',
          GE_ICON('veste-de-seda.webp'),
          'Concede +1 em testes de Reflexos.',
          [{ key: 'system.pericias.refl.outros', mode: 2, value: '1' }],
          { disabled: false }
        )
      ]
    }),

    // ── Esotéricos (10) ──────────────────────────────────────────────
    gear({
      name: 'Bolsa de pó',
      tipo: 'esoterico',
      preco: 300,
      espacos: 1,
      img: GE_ICON('bolsa-de-po.webp'),
      page: 159,
      tags: ['Esotérico'],
      description: 'Uma bolsa com pó multicolorido, fabricado a partir das pétalas trituradas de flores que nascem apenas na Pondsmânia. Quando lança uma magia de encantamento ou ilusão, você recebe +2 PM para gastar em aprimoramentos. CD para fabricar: 20 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Cajado arcano',
      tipo: 'esoterico',
      preco: 1000,
      espacos: 2,
      img: GE_ICON('cajado-arcano.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Um cajado típico, feito de madeira de boa qualidade e entalhado com runas. O limite de PM que você pode gastar em magias arcanas e a CD para resistir a elas aumentam em +1. Para fornecer seus benefícios, um cajado precisa ser empunhado com as duas mãos. Ele pode ser usado como arma, com as estatísticas de um bordão. CD para fabricar: 20 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Cajado arcano (+1 CD magias arcanas)',
          GE_ICON('cajado-arcano.webp'),
          'Ative enquanto empunha o cajado com as duas mãos ao lançar magias arcanas (+1 na CD e +1 no limite de PM).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Cetro elemental',
      tipo: 'esoterico',
      preco: 750,
      espacos: 1,
      img: GE_ICON('cetro-elemental.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Este cetro possui uma pedra preciosa em sua ponta: esmeralda (ácido), topázio (eletricidade), rubi (fogo) ou safira (frio). Quando lança uma magia que causa dano do tipo da pedra, o dano aumenta em um dado do mesmo tipo. CD para fabricar: 20 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Costela de lich',
      tipo: 'esoterico',
      preco: 300,
      espacos: 1,
      img: GE_ICON('costela-de-lich.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Esta varinha é feita a partir do osso de um morto-vivo. Quando lança uma magia, ela causa +1d6 pontos de dano de trevas. Se estiver empunhando esta varinha você não recupera PV por efeitos mágicos de cura. CD para fabricar: 20 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Dedo de ente',
      tipo: 'esoterico',
      preco: 200,
      espacos: 1,
      img: GE_ICON('dedo-de-ente.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Uma varinha feita da madeira de uma árvore senciente. Sempre que gastar pelo menos 1 PM para lançar uma magia, role 1d4. Com um resultado 4, você recupera 1 PM. CD para fabricar: 20 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Luva de ferro',
      tipo: 'esoterico',
      preco: 150,
      espacos: 1,
      img: GE_ICON('luva-de-ferro.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Um conjunto de dedais interligados por correntes. Suas magias arcanas pessoais que concedem bônus na Defesa ou em testes de resistências têm esse bônus aumentado em +1. CD para fabricar: 20 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Luva de ferro (+1 Def / Resist. magia pessoal)',
          GE_ICON('luva-de-ferro.webp'),
          'Ative quando sob efeito de magia arcana pessoal que conceda bônus na Defesa ou em testes de resistência (+1 adicional).',
          [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '1' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
          ],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Medalhão de prata',
      tipo: 'esoterico',
      preco: 750,
      espacos: 1,
      img: GE_ICON('medalhao-de-prata.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Gravado com uma runa pessoal do conjurador, este medalhão de prata diminui em –1 PM o custo de magias de alcance pessoal. CD para fabricar: 20 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Orbe cristalino',
      tipo: 'esoterico',
      preco: 750,
      espacos: 1,
      img: GE_ICON('orbe-cristalina.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Esta esfera perfeita concentra seu poder mágico. O limite de PM que você pode gastar em magias arcanas aumenta em +1. CD para fabricar: 20 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Tomo hermético',
      tipo: 'esoterico',
      preco: 1500,
      espacos: 1,
      img: GE_ICON('tomo-hermetico.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Um livro de tratados que aumentam a sua compreensão sobre uma escola de magia específica. A CD para resistir a suas magias arcanas dessa escola aumenta em +2. CD para fabricar: 20 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Tomo hermético (+2 CD escola escolhida)',
          GE_ICON('tomo-hermetico.webp'),
          'Ative ao lançar magias arcanas da escola específica do tomo (+2 na CD).',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Varinha arcana',
      tipo: 'esoterico',
      preco: 100,
      espacos: 1,
      img: GE_ICON('varinha-arcana.webp'),
      page: 160,
      tags: ['Esotérico'],
      description: 'Uma varinha típica, feita de madeira de boa qualidade e entalhada com runas. A CD para resistir a suas magias arcanas aumenta em +1. CD para fabricar: 20 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Varinha arcana (+1 CD magias arcanas)',
          GE_ICON('varinha-arcana.webp'),
          'Ative ao lançar magias arcanas empunhando esta varinha (+1 na CD).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }],
          { disabled: true }
        )
      ]
    }),

    // ── Alquímicos — Preparados (8) ──────────────────────────────────
    gear({
      name: 'Ácido',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 10,
      espacos: 0.5,
      img: GE_ICON('acido.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Frasco de vidro contendo um ácido alquímico altamente corrosivo. Para usar o ácido, você gasta uma ação padrão e escolhe uma criatura em alcance curto. Essa criatura sofre 2d4 pontos de dano de ácido (Reflexos CD Des reduz à metade). CD para fabricar: 15.'
    }),
    gear({
      name: 'Bálsamo restaurador',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 10,
      espacos: 0.5,
      img: GE_ICON('balsamo-restaurador.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Uma pasta verde e fedorenta, feita de ervas medicinais. Usá-la é uma ação completa e recupera 2d4 pontos de vida. CD para fabricar: 15.'
    }),
    gear({
      name: 'Bomba',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 50,
      espacos: 0.5,
      img: GE_ICON('bomba.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Uma granada rudimentar. Para usar a bomba, você precisa empunhá-la, gastar uma ação de movimento para acender seu pavio e uma ação padrão para arremessá-la em um ponto em alcance curto. Criaturas a até 3m desse ponto sofrem 6d6 pontos de dano de impacto (Reflexos CD Des reduz à metade). CD para fabricar: 15.'
    }),
    gear({
      name: 'Cosmético',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('cosmetico.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Perfume ou maquiagem. Usá-lo é uma ação completa e fornece +2 em testes de perícias baseadas em Carisma até o fim da cena. CD para fabricar: 15.',
      effects: [
        gearFx(
          'Cosmético (+2 perícias de Carisma)',
          GE_ICON('cosmetico.webp'),
          'Uso (ação completa): fornece +2 em testes de perícias baseadas em Carisma até o fim da cena.',
          [
            { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '2' }
          ],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Elixir do amor',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 100,
      espacos: 0.5,
      img: GE_ICON('elixir-do-amor.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Um humanoide que beba este líquido adocicado fica apaixonado pela primeira criatura que enxergar (condição enfeitiçado; Vontade CD Car anula). O efeito dura 1d3 dias. CD para fabricar: 15.',
      effects: [
        gearFx(
          'Elixir do amor (Enfeitiçado, 1d3 dias)',
          GE_ICON('elixir-do-amor.webp'),
          'Condição enfeitiçado por 1d3 dias (Vontade CD Car anula). A vítima torna-se prestativa à primeira criatura que enxergar (+10 em Diplomacia da fonte contra ela).',
          [],
          { disabled: true, statuses: ['enfeiticado'] }
        )
      ]
    }),
    gear({
      name: 'Essência de mana',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 50,
      espacos: 0.5,
      img: GE_ICON('essencia-mana.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Esta poção feita de ervas raras e compostos alquímicos recupera energia pessoal. Beber a essência de mana é uma ação padrão e recupera 1d4 pontos de mana. CD para fabricar: 15.'
    }),
    gear({
      name: 'Fogo alquímico',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 10,
      espacos: 0.5,
      img: GE_ICON('fogo-alquimico.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Frasco de cerâmica contendo uma substância que entra em combustão em contato com o ar. Para usar o fogo alquímico, você gasta uma ação padrão e escolhe uma criatura em alcance curto. Essa criatura sofre 1d6 pontos de dano de fogo e fica em chamas. Um teste de Reflexos (CD Des) reduz o dano à metade e evita as chamas. CD para fabricar: 15.'
    }),
    gear({
      name: 'Pó do desaparecimento',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'preparado',
      preco: 100,
      espacos: 0.5,
      img: GE_ICON('po-do-desaparecimento.webp'),
      page: 160,
      tags: ['Alquímico', 'Preparado'],
      description: 'Uma criatura ou objeto coberto por este pó torna-se invisível (como em Invisibilidade) por 2d6 rodadas. O usuário não sabe quando a invisibilidade vai terminar. CD para fabricar: 15.',
      effects: [
        gearFx(
          'Pó do desaparecimento (Invisível, 2d6 rodadas)',
          GE_ICON('po-do-desaparecimento.webp'),
          'Torna a criatura ou objeto invisível (como em Invisibilidade) por 2d6 rodadas.',
          [],
          { disabled: true, statuses: ['invisivel'] }
        )
      ]
    }),

    // ── Alquímicos — Catalisadores (12) ──────────────────────────────
    gear({
      name: 'Baga-de-fogo',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('baga-de-fogo.webp'),
      page: 160,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Pequeno fruto vermelho, apreciado por seu sabor picante. Usado como catalisador, adiciona +1d6 de dano de fogo a magias. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Dente-de-dragão',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 45,
      espacos: 0.5,
      img: GE_ICON('dente-de-dragao.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Uma flor comum em regiões montanhosas, especialmente nas Sanguinárias, possui formato parecido com uma presa de monstro. Suas propriedades místicas aumentam o dano de magias em um dado do mesmo tipo. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Essência abissal',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 150,
      espacos: 0.5,
      img: GE_ICON('essencia-abissal.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Um líquido espesso, produzido através do sangue de criaturas demoníacas. Aumenta os dados de dano de magias de fogo em uma categoria — d4 para d6, d6 para d8, d8 para d10 e d10 para d12 (o máximo). CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Líquen lilás',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('liquen-lilas.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Esta estranha planta tem aspecto cristalino e cresce em abundância na região das Uivantes. Adiciona +1d6 de dano de frio a magias. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Musgo púrpura',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 45,
      espacos: 0.5,
      img: GE_ICON('musgo-purpura.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Encontrado em florestas fechadas, esse fungo cintilante possui propriedades que fornecem +2 na CD de magias de ilusão. CD para fabricar: 15 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Musgo púrpura (+2 CD Ilusão)',
          GE_ICON('musgo-purpura.webp'),
          'Ative ao lançar magia de ilusão (+2 na CD). Uso único.',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Ossos de monstro',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 45,
      espacos: 0.5,
      img: GE_ICON('ossos-de-monstro.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Pequenas falanges de criaturas monstruosas, tratadas com óleos alquímicos. Fornece +2 na CD de magias de necromancia. CD para fabricar: 15 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Ossos de monstro (+2 CD Necromancia)',
          GE_ICON('ossos-de-monstro.webp'),
          'Ative ao lançar magia de necromancia (+2 na CD). Uso único.',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Pó de cristal',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('po-de-cristal.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Uma pitada de pó de um mineral cristalino puro, como quartzo ou topázio. Diminui o custo de magias de encantamento em –1 PM. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Pó de giz',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('po-de-giz.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Calcário esmagado em pó, uma substância comum que, usada como catalisador, diminui o custo de magias de convocação em –1 PM. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Ramo verdejante',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 45,
      espacos: 0.5,
      img: GE_ICON('ramo-verdejante.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Esta combinação de ervas potencializa magias de cura, aumentando sua cura em +1 PV por dado. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Saco de sal',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 45,
      espacos: 0.5,
      img: GE_ICON('saco-de-sal.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Um pequeno saco de couro com sal marinho. Fornece +2 na CD de magias de abjuração. CD para fabricar: 15 (exige treino em Misticismo).',
      effects: [
        gearFx(
          'Saco de sal (+2 CD Abjuração)',
          GE_ICON('saco-de-sal.webp'),
          'Ative ao lançar magia de abjuração (+2 na CD). Uso único.',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Seixo de âmbar',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('seixo-de-ambar.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Essa “gema” feita de seiva de árvore fossilizada diminui o custo de magias de transmutação em –1 PM. CD para fabricar: 15 (exige treino em Misticismo).'
    }),
    gear({
      name: 'Terra de cemitério',
      type: 'consumivel',
      tipo: 'material',
      subtipo: 'catalisador',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('terra-de-cemiterio.webp'),
      page: 161,
      tags: ['Alquímico', 'Catalisador'],
      description: 'Um punhado de terra cinzenta, colhida à noite de um cemitério. Adiciona +1d6 de dano de trevas a magias. CD para fabricar: 15 (exige treino em Misticismo).'
    }),

    // ── Alquímicos — Venenos (10) ────────────────────────────────────
    gear({
      name: 'Beladona',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 1500,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 161,
      tags: ['Alquímico', 'Veneno'],
      description: 'Planta extremamente tóxica que afeta o sistema nervoso da vítima. <em>Ingestão</em>, vítima fica paralisada (lenta) por 3 rodadas. A CD para fabricar e para resistir a este veneno aumenta em +5 (CD base de fabricação: 20; total CD 25).',
      effects: [
        gearFx(
          'Beladona (Paralisada, 3 rodadas)',
          GE_ICON('veneno.webp'),
          'Ingestão (Fortitude CD Int+5; CD fabricar 25). Falha: paralisada por 3 rodadas (imóvel e indefesa: –10 na Defesa, falha automática em Reflexos, só ações puramente mentais). Sucesso: lenta por 3 rodadas. Condição envenenada.',
          [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-10' }],
          { disabled: true, statuses: ['envenenado', 'paralisado'], duration: { rounds: 3 } }
        )
      ]
    }),
    gear({
      name: 'Bruma sonolenta',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 150,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 161,
      tags: ['Alquímico', 'Veneno'],
      description: 'Um gás sonífero. <em>Inalação</em>, vítima fica inconsciente (enjoada por 1 rodada). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Bruma sonolenta (Inconsciente)',
          GE_ICON('veneno.webp'),
          'Inalação (Fortitude CD Int; CD fabricar 20). Falha: inconsciente (indefesa: –10 na Defesa, falha automática em Reflexos, sem ações/reações). Sucesso: enjoada por 1 rodada. Condição envenenada.',
          [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-10' }],
          { disabled: true, statuses: ['envenenado', 'inconsciente'] }
        )
      ]
    }),
    gear({
      name: 'Cicuta',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 60,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 161,
      tags: ['Alquímico', 'Veneno'],
      description: 'Planta cuja ingestão pode causar náusea, dores e até morte. <em>Ingestão</em>, perde 1d12 PV por rodada durante 3 rodadas (perde 1d12 PV). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Cicuta (1d12 PV/rod., 3 rodadas)',
          GE_ICON('veneno.webp'),
          'Ingestão (Fortitude CD Int; CD fabricar 20). Falha: perde 1d12 PV por rodada durante 3 rodadas. Sucesso: perde 1d12 PV. Condição envenenada (efeito recorrente).',
          [],
          { disabled: true, statuses: ['envenenado'], duration: { rounds: 3 } }
        )
      ]
    }),
    gear({
      name: 'Essência de sombra',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 100,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 161,
      tags: ['Alquímico', 'Veneno'],
      description: 'Produzido a partir de compostos alquímicos que canalizam energia de trevas. <em>Contato</em>, vítima fica debilitada (fraca). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Essência de sombra (Debilitada: –5 For/Des/Con)',
          GE_ICON('veneno.webp'),
          'Contato (Fortitude CD Int; CD fabricar 20). Falha: debilitada (–5 em testes de Força, Destreza e Constituição e perícias baseadas nesses atributos). Sucesso: fraca (–2). Condição envenenada.',
          [
            { key: 'system.modificadores.atributos.for', mode: 2, value: '-5' },
            { key: 'system.modificadores.atributos.des', mode: 2, value: '-5' },
            { key: 'system.modificadores.atributos.con', mode: 2, value: '-5' },
            ...['acro', 'atle', 'cava', 'furt', 'inic', 'ladi', 'luta', 'pilo', 'pont', 'refl', 'fort', 'ofic'].map((sk) => ({
              key: `system.pericias.${sk}.condi`,
              mode: 3,
              value: '-5'
            }))
          ],
          { disabled: true, statuses: ['envenenado', 'debilitado'] }
        )
      ]
    }),
    gear({
      name: 'Névoa tóxica',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 30,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 161,
      tags: ['Alquímico', 'Veneno'],
      description: 'Este gás verde queima e corrói a pele e os pulmões. <em>Inalação</em>, perde 1d12 PV por rodada durante 3 rodadas (perde 1d12 PV). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Névoa tóxica (1d12 PV/rod., 3 rodadas)',
          GE_ICON('veneno.webp'),
          'Inalação (Fortitude CD Int; CD fabricar 20). Falha: perde 1d12 PV por rodada durante 3 rodadas. Sucesso: perde 1d12 PV. Condição envenenada (efeito recorrente).',
          [],
          { disabled: true, statuses: ['envenenado'], duration: { rounds: 3 } }
        )
      ]
    }),
    gear({
      name: 'Peçonha comum',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 15,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 161,
      tags: ['Alquímico', 'Veneno'],
      description: 'Veneno típico, extraído de animais ou plantas tóxicas. <em>Contato</em>, perde 1d12 PV. CD para fabricar: 20.',
      effects: [
        gearFx(
          'Peçonha comum (1d12 PV)',
          GE_ICON('veneno.webp'),
          'Contato (Fortitude CD Int; CD fabricar 20). Falha: perde 1d12 PV (efeito instantâneo; não aplica condição envenenada persistente).',
          [],
          { disabled: true, statuses: ['envenenado'] }
        )
      ]
    }),
    gear({
      name: 'Peçonha concentrada',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 90,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 162,
      tags: ['Alquímico', 'Veneno'],
      description: 'Dose concentrada da peçonha comum. <em>Contato</em>, perde 1d12 PV por rodada durante 3 rodadas (perde 1d12 PV). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Peçonha concentrada (1d12 PV/rod., 3 rodadas)',
          GE_ICON('veneno.webp'),
          'Contato (Fortitude CD Int; CD fabricar 20). Falha: perde 1d12 PV por rodada durante 3 rodadas. Sucesso: perde 1d12 PV. Condição envenenada (efeito recorrente).',
          [],
          { disabled: true, statuses: ['envenenado'], duration: { rounds: 3 } }
        )
      ]
    }),
    gear({
      name: 'Peçonha potente',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 600,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 162,
      tags: ['Alquímico', 'Veneno'],
      description: 'Veneno poderoso, extraído de animais ou plantas perigosos. <em>Contato</em>, perde 2d12 PV por rodada durante 3 rodadas (perde 2d12 PV). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Peçonha potente (2d12 PV/rod., 3 rodadas)',
          GE_ICON('veneno.webp'),
          'Contato (Fortitude CD Int; CD fabricar 20). Falha: perde 2d12 PV por rodada durante 3 rodadas. Sucesso: perde 2d12 PV. Condição envenenada (efeito recorrente).',
          [],
          { disabled: true, statuses: ['envenenado'], duration: { rounds: 3 } }
        )
      ]
    }),
    gear({
      name: 'Pó de lich',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 3000,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 162,
      tags: ['Alquímico', 'Veneno'],
      description: 'Veneno letal, usado para assassinar alvos poderosos. <em>Ingestão</em>, perde 4d12 PV por rodada durante 5 rodadas (perde 4d12 PV). A CD para fabricar e para resistir a este veneno aumenta em +5 (CD base de fabricação: 20; total CD 25).',
      effects: [
        gearFx(
          'Pó de lich (4d12 PV/rod., 5 rodadas)',
          GE_ICON('veneno.webp'),
          'Ingestão (Fortitude CD Int+5; CD fabricar 25). Falha: perde 4d12 PV por rodada durante 5 rodadas. Sucesso: perde 4d12 PV. Condição envenenada (efeito recorrente).',
          [],
          { disabled: true, statuses: ['envenenado'], duration: { rounds: 5 } }
        )
      ]
    }),
    gear({
      name: 'Riso de Nimb',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'veneno',
      preco: 150,
      espacos: 0.5,
      img: GE_ICON('veneno.webp'),
      page: 162,
      tags: ['Alquímico', 'Veneno'],
      description: 'Este gás púrpura faz a vítima rir descontroladamente e agir de forma caótica. <em>Inalação</em>, vítima fica confusa (lenta por 1 rodada). CD para fabricar: 20.',
      effects: [
        gearFx(
          'Riso de Nimb (Confusa)',
          GE_ICON('veneno.webp'),
          'Inalação (Fortitude CD Int; CD fabricar 20). Falha: confusa (efeito aleatório 1d6 no início do turno). Sucesso: lenta por 1 rodada. Condição envenenada.',
          [],
          { disabled: true, statuses: ['envenenado', 'confuso'] }
        )
      ]
    }),

    // ── Alimentação (7) ──────────────────────────────────────────────
    gear({
      name: 'Batata valkariana',
      type: 'consumivel',
      tipo: 'food',
      preco: 2,
      espacos: 0.5,
      img: GE_ICON('batata-ambiciosa.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Batatas cortadas em tiras e mergulhadas em óleo fervente. Gordurentas e pouco nutritivas, são o tipo de prato que só é servido numa metrópole como Valkaria. Apesar disso, são gostosas e deixam qualquer um empolgado. Você recebe +1d6 em um teste a sua escolha realizado até o fim do dia.'
    }),
    gear({
      name: 'Gorad quente',
      type: 'consumivel',
      tipo: 'food',
      preco: 18,
      espacos: 0.5,
      img: GE_ICON('gorad-quente.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Gorad e leite, servidos quentes. Não tem erro. O gorad ativa o cérebro, fornecendo +2 PM temporários.',
      effects: [
        gearFx(
          'Gorad quente (+2 PM temporários)',
          GE_ICON('gorad-quente.webp'),
          'Prato especial (dura 1 dia; apenas um bônus de alimentação por dia): fornece +2 PM temporários.',
          [{ key: 'system.attributes.pm.temp', mode: 2, value: '2' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Macarrão de Yuvalin',
      type: 'consumivel',
      tipo: 'food',
      preco: 6,
      espacos: 0.5,
      img: GE_ICON('macarrao-de-mineiro.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Criado pelos mineradores de Yuvalin (macarrão, bacon e creme de leite) para encarar suas árduas jornadas de trabalho nas minas. Você recebe +5 PV temporários.',
      effects: [
        gearFx(
          'Macarrão de Yuvalin (+5 PV temporários)',
          GE_ICON('macarrao-de-mineiro.webp'),
          'Prato especial (dura 1 dia; apenas um bônus de alimentação por dia): fornece +5 PV temporários.',
          [{ key: 'system.attributes.pv.temp', mode: 2, value: '5' }],
          { disabled: true }
        )
      ]
    }),
    gear({
      name: 'Prato do aventureiro',
      type: 'consumivel',
      tipo: 'food',
      preco: 1,
      espacos: 0.5,
      img: GE_ICON('prato-aventureiro.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Um cozido de galinha com legumes, esta é uma refeição simples, mas nutritiva. Em sua próxima noite de sono, você aumenta a sua recuperação de pontos de vida em +1 por nível.'
    }),
    gear({
      name: 'Ração de viagem (por dia)',
      type: 'consumivel',
      tipo: 'food',
      preco: 0.5,
      espacos: 0.5,
      img: GE_ICON('racao-viagem.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Própria para viagens, uma porção desta ração alimenta uma pessoa por um dia. É feita de alimentos conservados, como carne defumada, frutas secas, pão, queijo e biscoitos. Se mantida seca dura bastante, mas quando molhada se estraga em 24 horas.'
    }),
    gear({
      name: 'Refeição comum',
      type: 'consumivel',
      tipo: 'food',
      preco: 0.3,
      espacos: 0.5,
      img: GE_ICON('refeicao-comum.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Uma refeição típica inclui pão, queijo, cozido de carne ou galinha com legumes e uma caneca de bebida, geralmente cidra, vinho ou cerveja.'
    }),
    gear({
      name: 'Sopa de peixe',
      type: 'consumivel',
      tipo: 'food',
      preco: 1,
      espacos: 0.5,
      img: GE_ICON('sopa-peixe.webp'),
      page: 162,
      tags: ['Alimentação'],
      description: 'Um cozido de peixe com verduras. É um prato humilde, mas garante um descanso relaxante. Em sua próxima noite de sono, você aumenta a sua recuperação de pontos de mana em +1 por nível.'
    }),

    // ── Animais (8) ──────────────────────────────────────────────────
    gear({
      name: 'Alforje',
      tipo: 'animal',
      preco: 30,
      espacos: 0,
      img: GE_ICON('alforge.webp'),
      page: 162,
      tags: ['Animal'],
      description: 'Sacos de couro feitos para serem presos em uma sela. Permitem que um parceiro montaria carregue até 10 espaços de item para você.'
    }),
    gear({
      name: 'Cão de caça',
      tipo: 'animal',
      preco: 150,
      espacos: 0,
      img: GE_ICON('cao.webp'),
      page: 162,
      tags: ['Animal', 'Parceiro'],
      description: 'Este cachorro valente e leal pode ser usado como parceiro perseguidor iniciante por personagens treinados em Adestramento ou montaria por personagens Pequenos e Minúsculos.'
    }),
    gear({
      name: 'Cavalo',
      tipo: 'animal',
      preco: 75,
      espacos: 0,
      img: GE_ICON('cavalo.webp'),
      page: 162,
      tags: ['Animal', 'Montaria', 'Parceiro'],
      description: 'A montaria mais comum no Reinado. Pode ser usado como parceiro montaria iniciante. Cavalos sem treinamento se assustam facilmente, sendo necessário um teste de Cavalgar (CD 20) por rodada para permanecer montado durante um combate.'
    }),
    gear({
      name: 'Cavalo de guerra',
      tipo: 'animal',
      preco: 400,
      espacos: 0,
      img: GE_ICON('cavalo.webp'),
      page: 162,
      tags: ['Animal', 'Montaria', 'Parceiro'],
      description: 'Cavalo treinado para combate. Pode ser usado como parceiro montaria iniciante e dispensa o teste de Cavalgar (CD 20) por rodada para permanecer montado durante um combate.'
    }),
    gear({
      name: 'Estábulo (por dia)',
      tipo: 'animal',
      preco: 0.1,
      espacos: 0,
      img: GE_ICON('animal-comum.webp'),
      page: 162,
      tags: ['Animal', 'Serviço'],
      description: 'Acomodação diária em estábulo para uma montaria ou animal. Inclui alimentação para o animal.'
    }),
    gear({
      name: 'Pônei',
      tipo: 'animal',
      preco: 5,
      espacos: 0,
      img: GE_ICON('cavalo.webp'),
      page: 162,
      tags: ['Animal', 'Montaria', 'Parceiro'],
      description: 'A montaria mais comum entre raças Pequenas. Pode ser usado como parceiro montaria iniciante. Pôneis sem treinamento se assustam facilmente, sendo necessário um teste de Cavalgar (CD 20) por rodada para permanecer montado durante um combate.'
    }),
    gear({
      name: 'Pônei de guerra',
      tipo: 'animal',
      preco: 30,
      espacos: 0,
      img: GE_ICON('cavalo.webp'),
      page: 163,
      tags: ['Animal', 'Montaria', 'Parceiro'],
      description: 'Pônei treinado para combate, comum entre montadores de raças Pequenas. Pode ser usado como parceiro montaria iniciante e dispensa o teste de Cavalgar (CD 20) por rodada para permanecer montado durante um combate.'
    }),
    gear({
      name: 'Trobo',
      tipo: 'animal',
      preco: 60,
      espacos: 0,
      img: GE_ICON('trobo.webp'),
      page: 163,
      tags: ['Animal', 'Montaria', 'Parceiro'],
      description: 'Estas enormes aves, também chamadas de pássaros-touros, são parecidas com avestruzes com chifres, couro e cascos. Não têm asas e possuem poucas penas. Muito dóceis, são usadas em áreas rurais como animais de carga e tração, mas também podem ser usadas como parceiro montaria iniciante.'
    }),

    // ── Veículos (5) ─────────────────────────────────────────────────
    gear({
      name: 'Balão goblin',
      tipo: 'veiculo',
      preco: 200,
      espacos: 0,
      img: GE_ICON('balao-goblin.webp'),
      page: 163,
      tags: ['Veículo'],
      description: 'Feito de imensas bolsas de couro e outros tecidos remendados, com uma gôndola parecida com um grande cesto. Tamanho Enorme, deslocamento voo 12m, Defesa 5 (+ Des do baloeiro), 100 PV, carrega até 8 criaturas Médias ou 160 espaços. Quando perde mais da metade de seus PV, começa a perder ar e flutua lentamente ao solo (cada ocupante sofre 4d6 de impacto, Ref CD 15 reduz à metade); se perder todos os PV, cai de forma perigosa. Remendar em voo exige ação completa e Ofício (artesão) CD 15 para recuperar 1d8 PV.'
    }),
    gear({
      name: 'Carroça',
      tipo: 'veiculo',
      preco: 150,
      espacos: 0,
      img: GE_ICON('carroca.webp'),
      page: 163,
      tags: ['Veículo'],
      description: 'Veículo de duas ou quatro rodas, aberto, normalmente usado para transportar cargas pesadas. É puxada por dois cavalos ou um trobo e inclui os arreios necessários. Tamanho Grande, deslocamento 9m, Defesa 8 (+ Des do condutor), 50 PV, carrega até 4 criaturas Médias ou 80 espaços.'
    }),
    gear({
      name: 'Carruagem',
      tipo: 'veiculo',
      preco: 500,
      espacos: 0,
      img: GE_ICON('carruagem.webp'),
      page: 163,
      tags: ['Veículo'],
      description: 'Veículo de quatro rodas, capaz de transportar até quatro pessoas em uma cabine fechada, mais dois condutores do lado de fora. É puxada por dois cavalos ou um trobo e inclui os arreios necessários. Tem as mesmas estatísticas de uma carroça, mas fornece cobertura leve a seus passageiros.'
    }),
    gear({
      name: 'Canoa',
      tipo: 'veiculo',
      preco: 70,
      espacos: 0,
      img: GE_ICON('canoa.webp'),
      page: 163,
      tags: ['Veículo'],
      description: 'Construída a partir de um único tronco de árvore, é a mais simples das embarcações. Tem as mesmas estatísticas de uma carroça, mas com deslocamento de natação.'
    }),
    gear({
      name: 'Veleiro',
      tipo: 'veiculo',
      preco: 10000,
      espacos: 0,
      img: GE_ICON('veleiro.webp'),
      page: 163,
      tags: ['Veículo'],
      description: 'Com três mastros, é o típico navio de viagem, muito popular entre mercadores.'
    }),

    // ── Serviços (11) ────────────────────────────────────────────────
    gear({
      name: 'Estadia comum (por noite)',
      tipo: 'servico',
      preco: 0.5,
      espacos: 0,
      img: 'systems/tormenta20/icons/itens/gerais/saco-de-dormir.webp',
      page: 163,
      tags: ['Serviço', 'Hospedagem'],
      description: 'Um espaço no salão comunal. Se tiver sorte, o taverneiro deixará a lareira acesa para que você não passe frio. Inclui refeição simples (pão, sopa e água). Recupera 1 PV e 1 PM por nível.'
    }),
    gear({
      name: 'Estadia confortável (por noite)',
      tipo: 'servico',
      preco: 4,
      espacos: 0,
      img: 'systems/tormenta20/icons/itens/gerais/barraca.webp',
      page: 163,
      tags: ['Serviço', 'Hospedagem'],
      description: 'Um quarto pequeno, mas privativo, com uma cama com colchão de palha e um baú para guardar seus pertences. Inclui pão, queijo, cozido de galinha com legumes e cerveja ou vinho (aguado). Recupera 2 PV e 2 PM por nível.'
    }),
    gear({
      name: 'Estadia luxuosa (por noite)',
      tipo: 'servico',
      preco: 20,
      espacos: 0,
      img: 'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
      page: 163,
      tags: ['Serviço', 'Hospedagem'],
      description: 'Um quarto grande, com colchão de algodão ou penas, cortinas nas janelas, bacia de água quente para banho e outros luxos. Inclui carne, frutas, doces e vinho de boa safra. Disponível apenas nas melhores estalagens, normalmente em cidades e metrópoles. Recupera 3 PV e 3 PM por nível.'
    }),
    gear({
      name: 'Condução terrestre (por km)',
      tipo: 'servico',
      preco: 0.5,
      espacos: 0,
      img: GE_ICON('carroca.webp'),
      page: 163,
      tags: ['Serviço', 'Condução'],
      description: 'Viagem terrestre em carroça ou diligência. Preço cobrado por quilômetro percorrido (T$ 0,5 por km).'
    }),
    gear({
      name: 'Condução marítima (por km)',
      tipo: 'servico',
      preco: 0.1,
      espacos: 0,
      img: GE_ICON('veleiro.webp'),
      page: 163,
      tags: ['Serviço', 'Condução'],
      description: 'Viagem marítima em navio ou embarcação comercial. Preço cobrado por quilômetro percorrido (T$ 0,1 por km).'
    }),
    gear({
      name: 'Condução aérea (por km)',
      tipo: 'servico',
      preco: 10,
      espacos: 0,
      img: GE_ICON('balao-goblin.webp'),
      page: 163,
      tags: ['Serviço', 'Condução'],
      description: 'Viagem aérea em balão goblin. Preço cobrado por quilômetro percorrido (T$ 10 por km). Viajar em balões goblins é arriscado: a cada 100 km há 1 chance em 20 de queda (não fatal).'
    }),
    gear({
      name: 'Curandeiro',
      tipo: 'servico',
      preco: 5,
      espacos: 0,
      img: GE_ICON('maleta-de-medicamentos.webp'),
      page: 163,
      tags: ['Serviço'],
      description: 'Preço para receber cuidados prolongados ou tratamento contra uma doença ou veneno. Considera que você vai até a casa do curandeiro — curandeiros não aceitam acompanhar aventureiros em suas jornadas.'
    }),
    gear({
      name: 'Magia de 1º círculo',
      tipo: 'servico',
      preco: 10,
      espacos: 0,
      img: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
      page: 163,
      tags: ['Serviço', 'Magia'],
      description: 'Preço para um conjurador lançar uma magia de 1º círculo em uma situação comum (você vai até o conjurador e o lançamento não oferece risco para ele).'
    }),
    gear({
      name: 'Magia de 2º círculo',
      tipo: 'servico',
      preco: 90,
      espacos: 0,
      img: 'systems/tormenta20/icons/itens/gerais/livro-formulas.webp',
      page: 163,
      tags: ['Serviço', 'Magia'],
      description: 'Preço para um conjurador lançar uma magia de 2º círculo em uma situação comum (você vai até o conjurador e o lançamento não oferece risco para ele).'
    }),
    gear({
      name: 'Magia de 3º círculo',
      tipo: 'servico',
      preco: 360,
      espacos: 0,
      img: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
      page: 163,
      tags: ['Serviço', 'Magia'],
      description: 'Preço para um conjurador lançar uma magia de 3º círculo em uma situação comum (você vai até o conjurador e o lançamento não oferece risco para ele).'
    }),
    gear({
      name: 'Mensageiro (por km)',
      tipo: 'servico',
      preco: 0.5,
      espacos: 0,
      img: GE_ICON('sela.webp'),
      page: 163,
      tags: ['Serviço'],
      description: 'Inclui mensagens entregues a pé, por cavaleiros ou navios. Preço cobrado por quilômetro percorrido (T$ 0,5 por km).'
    })
  ];
}

function buildEquipamento() {
  return [
    ...buildArmas(),
    ...buildMunicoes(),
    ...buildArmadurasEEscudos(),
    ...buildItensGerais()
  ];
}

module.exports = buildEquipamento;
