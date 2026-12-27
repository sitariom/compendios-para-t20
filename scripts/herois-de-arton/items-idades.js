#!/usr/bin/env node
/**
 * Idades Variadas declarativas v3.2.1 — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA), Capítulo 4 (livro pp. 288–290; PDF pp. 290–292).
 *
 * Inventário exato (16 entradas Item:poder, tipo 'geral', subtipo 'geral', tag 'Idades Variadas'):
 *  - 7 Faixas Etárias (resumo): Criança, Adolescente, Jovem, Adulto, Maduro, Velho, Ancião
 *    Pasta: ['Geral', 'Geral', 'Idades Variadas']
 *  - 9 Características/Traços individuais (prefixo 'Idade: <Nome>'):
 *    • Criança:     Tamanho Menor, Sem Origem, Protegido dos Deuses
 *    • Adolescente: Ímpeto Juvenil, Origem em Construção
 *    • Adulto:      Já Vi Coisas
 *    • Maduro:      Veterano Calejado
 *    • Velho:       Ai Minhas Costas
 *    • Ancião:      O Inverno da Vida
 *    Pasta: ['Geral', 'Geral', 'Idades Variadas', '<Faixa>']
 *
 * Nota: as 19 Complicações de Idade ("O Peso da Idade", pp. 290–291) já estão
 * registradas em items-opcionais.js.
 */

const {
  makePowerEntry,
  buildActiveEffect,
  safeIcon,
  ICONS
} = require('./helpers');

function mkEff({ name, img, description, changes = [], disabled = false, transfer = true }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.svgSkills),
    transfer,
    disabled,
    description: description || name,
    origin: name,
    changes
  });
}

function addCh(key, value) {
  return { key, mode: 2, value: String(value) };
}

function faixaEntry(nome, { page, idade, racasHtml, loreHtml, resumoHtml, img, effName = null, effDesc = null, changes = [], disabled = false }) {
  const fullName = `Faixa Etária: ${nome}`;
  const icon = safeIcon(img, ICONS.destino);
  const effects = (changes.length || effName)
    ? [mkEff({ name: effName || fullName, img: icon, description: effDesc || fullName, changes, disabled })]
    : [];
  const description = [
    `<p><strong>Tipo:</strong> Faixa Etária (Regra Opcional: Personagens de Idades Variadas) — <strong>${idade}</strong></p>`,
    loreHtml,
    resumoHtml,
    racasHtml ? `<p><strong>Idades das Raças:</strong> ${racasHtml}</p>` : ''
  ].filter(Boolean).join('');

  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Idades Variadas', 'Faixa Etária'],
    folderPath: ['Geral', 'Geral', 'Idades Variadas'],
    page,
    img: icon,
    description,
    effects
  });
}

function tracoEntry(faixa, nome, { page, description, img, effName = null, effDesc = null, changes = [], disabled = false }) {
  const fullName = `Idade: ${nome}`;
  const icon = safeIcon(img, ICONS.destino);
  const effects = (changes.length || effName)
    ? [mkEff({ name: effName || fullName, img: icon, description: effDesc || fullName, changes, disabled })]
    : [];
  const fullDesc = `<p><strong>Faixa Etária:</strong> ${faixa} (Idades Variadas)</p><p>${description}</p>`;

  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Idades Variadas', faixa],
    folderPath: ['Geral', 'Geral', 'Idades Variadas', faixa],
    page,
    img: icon,
    description: fullDesc,
    effects
  });
}

const FAIXAS = [
  faixaEntry('Criança (9–12 anos)', {
    page: 288,
    idade: '9 a 12 anos (humano)',
    img: 'systems/tormenta20/icons/itens/gerais/ovo.webp',
    loreHtml: [
      '<p>A menor faixa etária possível para personagens jogadores. Obviamente existem pessoas mais novas no mundo, mas não recomendamos jogar com personagens com menos de 9 anos.</p>',
      '<p>Crianças nasceram durante a Guerra Artoniana, ou logo antes, mas eram muito pequenas para terem participado do conflito — provavelmente nem lembram dele. Embora não tenham se envolvido diretamente, podem ter sofrido suas consequências. Por exemplo, podem ser órfãos da guerra ou filhos de refugiados. Ou, se tiverem sorte, filhos de soldados que enriqueceram com espólios, ou mesmo de nobres que ganharam terras com as mudanças políticas.</p>'
    ].join(''),
    resumoHtml: [
      '<p><strong>Modificadores:</strong> For –2, Con –1, Sab –1. Crianças são fisicamente mais fracas e frágeis que adultos, além de menos capazes de entender as sutilezas do mundo.</p>',
      '<ul>',
      '<li><strong>Tamanho Menor:</strong> uma categoria de tamanho menor que o padrão da raça (exceto se já for Minúscula).</li>',
      '<li><strong>Sem Origem:</strong> não recebe benefícios de origem.</li>',
      '<li><strong>Protegido dos Deuses:</strong> +2 na Defesa e +5 em todos os testes de resistência.</li>',
      '</ul>',
      '<p><em>Nota:</em> este item já aplica os modificadores fixos de Criança; não acumule com o traço individual <em>Idade: Protegido dos Deuses</em>.</p>'
    ].join(''),
    racasHtml: 'raças mais longevas amadurecem no mesmo ritmo de humanos (9–12 anos); goblins e trogs multiplicam por 0,7 (6 a 8 anos).',
    effName: 'Faixa Etária: Criança (For –2, Con –1, Sab –1, +2 Def, +5 Res)',
    effDesc: 'For –2, Con –1, Sab –1 e Protegido dos Deuses (+2 na Defesa e +5 em todos os testes de resistência).',
    changes: [
      addCh('system.atributos.for.bonus', -2),
      addCh('system.atributos.con.bonus', -1),
      addCh('system.atributos.sab.bonus', -1),
      addCh('system.attributes.defesa.outros', 2),
      addCh('system.modificadores.pericias.resistencia', 5)
    ]
  }),
  faixaEntry('Adolescente (13–17 anos)', {
    page: 289,
    idade: '13 a 17 anos (humano)',
    img: 'systems/tormenta20/icons/poderes/classes/especialistas/audacia.webp',
    loreHtml: '<p>Muitos aventureiros começam suas carreiras nesta idade. Adolescentes viram a Guerra Artoniana, mas dificilmente terão participado dela. Esta é a categoria de idade mais velha para um personagem que nasceu em Tamu-ra após a libertação da ilha.</p>',
    resumoHtml: [
      '<p><strong>Modificadores:</strong> Sab –1. Adolescentes são conhecidos por sua impetuosidade.</p>',
      '<ul>',
      '<li><strong>Ímpeto Juvenil:</strong> +3 pontos de mana.</li>',
      '<li><strong>Origem em Construção:</strong> apenas um benefício de origem, em vez de dois (ou uma perícia treinada a menos por sua classe, se a origem tiver apenas um benefício).</li>',
      '</ul>',
      '<p><em>Nota:</em> este item já aplica os modificadores fixos de Adolescente; não acumule com o traço individual <em>Idade: Ímpeto Juvenil</em>.</p>'
    ].join(''),
    racasHtml: 'raças mais longevas amadurecem no mesmo ritmo de humanos (13–17 anos); goblins e trogs multiplicam por 0,7 (9 a 12 anos).',
    effName: 'Faixa Etária: Adolescente (Sab –1, +3 PM)',
    effDesc: 'Sab –1 e Ímpeto Juvenil (+3 pontos de mana).',
    changes: [
      addCh('system.atributos.sab.bonus', -1),
      addCh('system.attributes.pm.bonus.total', 3)
    ]
  }),
  faixaEntry('Jovem (18–24 anos)', {
    page: 289,
    idade: '18 a 24 anos (humano)',
    img: 'systems/tormenta20/icons/itens/gerais/traje-de-viajante.webp',
    loreHtml: [
      '<p>A idade padrão. Heróis jovens usam as regras básicas de construção de personagem, sem modificadores.</p>',
      '<p>Jovens podem ter participado da Guerra Artoniana, mas provavelmente em postos iniciais. Eles podem se lembrar de fatos históricos como as Guerras Táuricas, a Marcha de Arsenal, a batalha dos deuses em Tamu-ra, a Libertação de Valkaria e a coroação de Shivara como Rainha-Imperatriz, mas serão muito novos para terem efetivamente participado desses eventos.</p>'
    ].join(''),
    resumoHtml: '<p><strong>Modificadores:</strong> Nenhum (faixa etária padrão).</p>',
    racasHtml: 'raças mais longevas tornam-se jovens aos 18 anos; goblins e trogs multiplicam por 0,7 (13 a 17 anos).'
  }),
  faixaEntry('Adulto (25–39 anos)', {
    page: 289,
    idade: '25 a 39 anos (humano)',
    img: 'systems/tormenta20/icons/poderes/classes/combatentes/resoluto.webp',
    loreHtml: [
      '<p>Uma idade comum para aventureiros — pelo menos para aqueles que não morreram em sua primeira caverna infestada de glops! Um personagem adulto pode ter participado dos últimos grandes acontecimentos do mundo, como a Guerra Artoniana, a queda da Flecha de Fogo ou a rebelião de escravos no Império de Tauron. Mesmo que não tenha se envolvido diretamente, pode ter sofrido as consequências deles.</p>',
      '<p>Um personagem desta faixa etária também terá visto acontecimentos mais antigos, como a queda do Paladino de Arton, a primeira batalha contra a Tormenta em Trebuck e a Libertação de Valkaria, mas dificilmente terá participado deles.</p>'
    ].join(''),
    resumoHtml: [
      '<p><strong>Modificadores:</strong> Um poder geral extra e uma complicação de idade (opcional).</p>',
      '<ul><li><strong>Já Vi Coisas:</strong> você pode receber um poder geral; nesse caso, também recebe uma complicação de idade.</li></ul>'
    ].join(''),
    racasHtml: 'anões, meios-elfos e qareen ×2 (50–78 anos); dahllan, duendes, eiradaan, elfos, golens, osteon, sátiros e sílfides ×5 (125–195 anos); goblins e trogs ×0,7 (18–27 anos).',
    effName: 'Faixa Etária: Adulto (Opcional: +1 Poder Geral / +1 Complicação de Idade)',
    effDesc: 'Opcional (Já Vi Coisas): receba 1 poder geral extra e 1 complicação de idade.',
    disabled: true
  }),
  faixaEntry('Maduro (40–59 anos)', {
    page: 289,
    idade: '40 a 59 anos (humano)',
    img: 'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
    loreHtml: [
      '<p>Muitas figuras de autoridade, como burgomestres e capitães da guarda, são desta faixa etária. Elas talvez não tenham o vigor de pessoas mais novas, mas compensam isso com experiência.</p>',
      '<p>Um personagem maduro já terá visto muitas coisas. Além de tudo descrito em “Adulto”, ele poderá se lembrar de eventos como a chegada de Mestre Arsenal ao mundo de Arton, a guerra civil de Bielefeld e o surgimento da Tormenta no Império de Jade. Será muito novo para ter participado desses eventos, mas poderá ter lutado contra Arsenal ou nas Guerras Táuricas, e novamente na Guerra Artoniana, sendo um veterano de diversos grandes conflitos.</p>'
    ].join(''),
    resumoHtml: [
      '<p><strong>Modificadores:</strong> Um nível extra e duas complicações de idade.</p>',
      '<ul><li><strong>Veterano Calejado:</strong> você começa o jogo com um nível adicional em relação aos personagens mais novos do grupo e recebe duas complicações de idade.</li></ul>'
    ].join(''),
    racasHtml: 'anões, meios-elfos e qareen ×2 (80–118 anos); dahllan, duendes, eiradaan, elfos, golens, osteon, sátiros e sílfides ×5 (200–295 anos); goblins e trogs ×0,7 (28–41 anos).',
    effName: 'Faixa Etária: Maduro (+1 Nível / +2 Complicações de Idade)',
    effDesc: 'Veterano Calejado: comece com +1 nível adicional em relação aos mais novos do grupo e receba 2 complicações de idade.',
    disabled: true
  }),
  faixaEntry('Velho (60–79 anos)', {
    page: 290,
    idade: '60 a 79 anos (humano)',
    img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
    loreHtml: [
      '<p>Num mundo de problemas como Arton, nem todos chegam a esta idade respeitável. Aqueles que a alcançam muitas vezes assumem posições de respeito, como mestres de guildas, alto sacerdotes ou conselheiros reais. Claro, nem todos atingem tamanha eminência. Alguns, ao chegar a esta idade, serão fazendeiros, artesãos ou estarão descansando em suas casas.</p>',
      '<p>Um artoniano velho terá muitas histórias para contar! Ele poderá se lembrar de eventos considerados lendários na era atual, como o eclipse solar no qual Thwor nasceu e a coroação do Rei-Imperador Thormy. Um personagem desta idade poderia até mesmo ter lutado no Dia dos Gigantes, em Valkaria, uma batalha hoje envolta em lendas e mistérios!</p>'
    ].join(''),
    resumoHtml: [
      '<p><strong>Modificadores:</strong> For –1, Des –1, Con –1, dois níveis extras, três complicações de idade e Aumento de Atributo bloqueado para atributos físicos.</p>',
      '<ul><li><strong>Ai Minhas Costas:</strong> você começa com dois níveis adicionais, perde 1 ponto em todos os atributos físicos (For, Des e Con), recebe três complicações de idade e não pode escolher Aumento de Atributo para nenhum atributo físico.</li></ul>',
      '<p><em>Nota:</em> este item já aplica os modificadores fixos de Velho; não acumule com o traço individual <em>Idade: Ai Minhas Costas</em>.</p>'
    ].join(''),
    racasHtml: 'anões, meios-elfos e qareen ×2 (120–158 anos); dahllan, duendes, eiradaan, elfos, golens, osteon, sátiros e sílfides ×5 (300–395 anos); goblins e trogs ×0,7 (42–55 anos).',
    effName: 'Faixa Etária: Velho (For –1, Des –1, Con –1)',
    effDesc: 'Perde 1 ponto em todos os atributos físicos (Força, Destreza e Constituição).',
    changes: [
      addCh('system.atributos.for.bonus', -1),
      addCh('system.atributos.des.bonus', -1),
      addCh('system.atributos.con.bonus', -1)
    ]
  }),
  faixaEntry('Ancião (80+ anos)', {
    page: 290,
    idade: '80+ anos (humano)',
    img: 'systems/tormenta20/icons/magias/controlar-tempo.webp',
    loreHtml: [
      '<p>A última faixa etária. Em Arton, poucas pessoas chegam até aqui — mesmo aqueles que não encontram um fim violento normalmente acabam morrendo de simples velhice antes de se tornarem anciões. Contudo, entre aqueles ricos o bastante para adquirir poções e magias milagrosas (ou tratamento médico de Salistick), atingir este patamar é mais comum.</p>',
      '<p>Um ancião é tão velho quanto o antigo Rei-Imperador Thormy. Ele terá visto diversas mudanças no mundo, como os primeiros contatos formais entre o Reinado e Tamu-ra e a chegada de Lorde Niebling a Arton. As histórias que um ancião escutava quando criança já foram praticamente esquecidas hoje, e falavam sobre o primeiro encontro de Talude e Vectorius, a fundação da Ordem da Luz e a luta contra um antigo deus chamado Sartan.</p>'
    ].join(''),
    resumoHtml: [
      '<p><strong>Modificadores:</strong> For –2, Des –2, Con –2, três níveis extras, quatro complicações de idade e Aumento de Atributo bloqueado para atributos físicos.</p>',
      '<ul><li><strong>O Inverno da Vida:</strong> você começa com três níveis adicionais, perde 2 pontos em todos os atributos físicos (For, Des e Con), recebe quatro complicações de idade e não pode escolher Aumento de Atributo para atributos físicos.</li></ul>',
      '<p><em>Nota:</em> este item já aplica os modificadores fixos de Ancião; não acumule com o traço individual <em>Idade: O Inverno da Vida</em>.</p>'
    ].join(''),
    racasHtml: 'anões, meios-elfos e qareen ×2 (160+ anos); dahllan, duendes, eiradaan, elfos, golens, osteon, sátiros e sílfides ×5 (400+ anos); goblins e trogs ×0,7 (56+ anos).',
    effName: 'Faixa Etária: Ancião (For –2, Des –2, Con –2)',
    effDesc: 'Perde 2 pontos em todos os atributos físicos (Força, Destreza e Constituição).',
    changes: [
      addCh('system.atributos.for.bonus', -2),
      addCh('system.atributos.des.bonus', -2),
      addCh('system.atributos.con.bonus', -2)
    ]
  })
];

const TRACOS = [
  // Criança (pp. 288–289)
  tracoEntry('Criança', 'Tamanho Menor', {
    page: 288,
    img: 'systems/tormenta20/icons/magias/alterar-tamanho.webp',
    description: 'Você é uma categoria de tamanho menor que o padrão de sua raça (exceto se sua raça já for Minúscula; nesse caso, a mudança é apenas estética).',
    effName: 'Tamanho Menor (1 categoria menor)',
    effDesc: 'Reduza manualmente o tamanho do personagem em 1 categoria (Médio → Pequeno, etc.; mín. Minúsculo).',
    disabled: true
  }),
  tracoEntry('Criança', 'Sem Origem', {
    page: 288,
    img: 'systems/tormenta20/icons/poderes/origem.webp',
    description: 'Você não recebe benefícios de origem. Você está apenas começando a viver os anos que definirão quem você será!'
  }),
  tracoEntry('Criança', 'Protegido dos Deuses', {
    page: 289,
    img: 'systems/tormenta20/icons/magias/protecao-divina.webp',
    description: 'Você recebe +2 na Defesa e +5 em todos os testes de resistência. Isso é uma mistura de sorte sobrenatural com o fato de que inimigos normalmente ignoram crianças, justamente por serem menos perigosas.',
    effName: 'Protegido dos Deuses (+2 Defesa, +5 Resistências)',
    effDesc: '+2 na Defesa e +5 em todos os testes de resistência.',
    changes: [
      addCh('system.attributes.defesa.outros', 2),
      addCh('system.modificadores.pericias.resistencia', 5)
    ]
  }),
  // Adolescente (p. 289)
  tracoEntry('Adolescente', 'Ímpeto Juvenil', {
    page: 289,
    img: 'systems/tormenta20/icons/magias/heroismo.webp',
    description: 'Você recebe +3 pontos de mana. Adolescentes acham que podem fazer qualquer coisa, e essa confiança os torna mais heroicos.',
    effName: 'Ímpeto Juvenil (+3 PM)',
    effDesc: '+3 pontos de mana.',
    changes: [
      addCh('system.attributes.pm.bonus.total', 3)
    ]
  }),
  tracoEntry('Adolescente', 'Origem em Construção', {
    page: 289,
    img: 'systems/tormenta20/icons/itens/gerais/mochila-de-aventureiro.webp',
    description: 'Você recebe apenas um benefício de origem, em vez de dois (se sua origem possuir um único benefício, comece com uma perícia treinada a menos por sua classe).'
  }),
  // Adulto (p. 289)
  tracoEntry('Adulto', 'Já Vi Coisas', {
    page: 289,
    img: 'systems/tormenta20/icons/magias/visao-da-verdade.webp',
    description: 'Você pode receber um poder geral. Nesse caso, também recebe uma complicação de idade (veja “O Peso da Idade”, pp. 290–291).',
    effName: 'Já Vi Coisas (+1 Poder Geral / +1 Complicação)',
    effDesc: 'Opcional: adicione 1 poder geral e 1 complicação de idade.',
    disabled: true
  }),
  // Maduro (p. 289)
  tracoEntry('Maduro', 'Veterano Calejado', {
    page: 289,
    img: 'systems/tormenta20/icons/itens/gerais/insignia-do-exercito.webp',
    description: 'Você começa o jogo com um nível adicional em relação aos personagens mais novos do grupo. Por exemplo, se o grupo vai começar no 1º nível, você começa no 2º. Contudo, essa experiência tem seu preço — você recebe duas complicações de idade.',
    effName: 'Veterano Calejado (+1 Nível / +2 Complicações)',
    effDesc: 'Comece com +1 nível adicional e adicione 2 complicações de idade.',
    disabled: true
  }),
  // Velho (p. 290)
  tracoEntry('Velho', 'Ai Minhas Costas', {
    page: 290,
    img: 'systems/tormenta20/icons/magias/raio-do-enfraquecimento.webp',
    description: 'Você começa o jogo com dois níveis adicionais. Contudo, perde 1 ponto em todos os atributos físicos (Força, Destreza e Constituição) e recebe três complicações de idade. Além disso, não pode escolher o poder Aumento de Atributo para nenhum atributo físico — infelizmente, os tempos de vigor ficaram para trás. A partir deste ponto, mesmo o mais saudável dos aventureiros começa a sentir que a idade é um caminho sem volta…',
    effName: 'Ai Minhas Costas (For –1, Des –1, Con –1)',
    effDesc: 'Perde 1 ponto em todos os atributos físicos (Força, Destreza e Constituição).',
    changes: [
      addCh('system.atributos.for.bonus', -1),
      addCh('system.atributos.des.bonus', -1),
      addCh('system.atributos.con.bonus', -1)
    ]
  }),
  // Ancião (p. 290)
  tracoEntry('Ancião', 'O Inverno da Vida', {
    page: 290,
    img: 'systems/tormenta20/icons/itens/gerais/gelo-eterno.webp',
    description: 'Você começa o jogo com três níveis adicionais. Porém, perde 2 pontos em todos os atributos físicos (Força, Destreza e Constituição) e recebe quatro complicações de idade. Assim como velhos, você não pode escolher o poder Aumento de Atributo para atributos físicos.',
    effName: 'O Inverno da Vida (For –2, Des –2, Con –2)',
    effDesc: 'Perde 2 pontos em todos os atributos físicos (Força, Destreza e Constituição).',
    changes: [
      addCh('system.atributos.for.bonus', -2),
      addCh('system.atributos.des.bonus', -2),
      addCh('system.atributos.con.bonus', -2)
    ]
  })
];

module.exports = () => [...FAIXAS, ...TRACOS];
