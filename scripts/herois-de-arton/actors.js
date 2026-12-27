#!/usr/bin/env node
/**
 * Atores de PUB-HEROIS-DE-ARTON (Tormenta 20 — Heróis de Arton JdA)
 *
 * Contém 17 atores canônicos:
 *  - 5 NPCs iniciais "O Melhor Amigo" (1º nível, ND 1/2 — PDF pp. 22–23 / livro pp. 20–21):
 *      Animal, Construto, Espírito, Monstro, Morto-Vivo
 *  - 12 Templates de Base (`type: 'bases'` — PDF pp. 246–248 / livro pp. 244–246):
 *      6 Portes (Tabela 3-6): Mínima, Modesta, Básica, Formidável, Grandiosa, Suprema
 *      6 Tipos (p. 245): Centro de Poder, Empreendimento, Esconderijo, Fortificação, Móvel, Residência
 */

const {
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  buildNpcActor,
  buildBaseActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildCanonicalBiography
} = require('./helpers');

const OBSERVADOR_AUTOR = 'Grunk Ferroforja';
const OBSERVADOR_CARGO = 'Goblin Escriba';
const fonte = (p) => `${FONTE_LABEL}, p. ${p}`;

const PA = (file, fallback = ICONS.combate) =>
  safeIcon(`systems/tormenta20/icons/poderes/ameacas/${file}`, fallback);

const GE = (file, fallback = ICONS.svgSkills) =>
  safeIcon(`systems/tormenta20/icons/itens/gerais/${file}`, fallback);

const SVG = (file) =>
  safeIcon(`systems/tormenta20/icons/svg/${file}`, ICONS.svgSkills);

function makeBio(nome, citacao, observador, descricao, page) {
  return buildCanonicalBiography({
    nome,
    citacao,
    citacaoAutor: nome,
    observador: String(observador || '').replace(/\s*[—–]\s*/g, ', '),
    observadorAutor: OBSERVADOR_AUTOR,
    observadorCargo: OBSERVADOR_CARGO,
    descricao,
    fonte: fonte(page)
  });
}

function makeBaseEntry({
  name,
  tipo,
  porte,
  rooms,
  seguranca = 0,
  segurancaBonus = 0,
  biography,
  page,
  img,
  token,
  folderPath,
  movement = null
}) {
  const entry = buildBaseActor({
    name,
    tipo,
    porte,
    rooms,
    seguranca,
    segurancaBonus,
    biography: biography.startsWith('<') ? biography : `<p>${biography}</p>`,
    source: fonte(page),
    img: safeIcon(img, ICONS.svgChair)
  });
  entry.actorDoc.prototypeToken.texture.src = T(token);
  entry.actorDoc.prototypeToken.width = 2;
  entry.actorDoc.prototypeToken.height = 2;
  if (movement) {
    for (const [k, v] of Object.entries(movement)) {
      if (entry.actorDoc.system.attributes.movement[k]) {
        entry.actorDoc.system.attributes.movement[k].base = Number(v);
      }
    }
  }
  entry.folderPath = folderPath;
  return entry;
}

function buildMelhorAmigoActors() {
  // Base do Melhor Amigo (PDF p. 22 / livro p. 20):
  //   Atributos base: For 1, Des 1, Con 1, Int -4, Sab 1, Car 0
  //   PV (1º nível): 16 + Con + (4 + Con) = 20 + 2*Con
  //   PM: 0 (usa os PM do treinador)
  //   Defesa base: 10 + Des (+ Carisma do treinador + metade do nível do treinador, a somar em mesa)
  //   Deslocamento: 12m (8q)
  //   Arma natural: 1d8, crítico x2 (corte, impacto ou perfuração)
  //   ND 1/2 -> meionivel = 0, treino = 2 (equivalente ao 1º nível do treinador)
  const folderNpc = ['Atores', 'ND 1/2'];

  const animal = buildNpcActor({
    name: 'Melhor Amigo (Animal)',
    nd: '1/2',
    papel: 'padrao',
    tipoMonstro: 'ani',
    raca: 'Animal (Melhor Amigo)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'faro, visão na penumbra',
    tesouro: 'Nenhum',
    disposition: 1,
    img: PA('mordida.webp', ICONS.animal),
    tokenTexture: T('2mtt/wolf.png'),
    atributos: { for: 2, des: 2, con: 1, int: -4, sab: 2, car: 0 },
    attributes: {
      pv: { value: 22, max: 22 },
      pm: { value: 0, max: 0 },
      defesa: { value: 12 }
    },
    resistencias: {
      idiomas: []
    },
    // 3 perícias escolhidas (Atletismo, Luta, Reflexos) + Percepção e Sobrevivência (bônus do tipo Animal)
    pericias: {
      atle: 4,
      luta: 4,
      refl: 4,
      perc: 4,
      sobr: 4,
      inic: 4
    },
    ataquescac: 'Mordida +4 (1d8, 19/x2)',
    biography: makeBio(
      'Melhor Amigo (Animal)',
      'Grrr... auu! Senti o cheiro de problema antes mesmo da porta ranger.',
      'Um bicho criado desde filhote junto de um treinador vale mais do que dez guardas de taverna. Ele dorme com uma orelha erguida, fareja emboscada no vento e não hesita antes de saltar na frente de uma lâmina.',
      'é um companheiro animal de 1º nível ligado por afinidade singular ao seu treinador, moldado pela convivência diária em estradas, acampamentos e masmorras. Diferente de criaturas selvagens da mesma espécie, segue a ficha base de O Melhor Amigo com porte Médio, vigor elevado e treinamento dedicado, atuando como parceiro iniciante em alcance curto enquanto recebe os bônus raciais de +1 em Força, Destreza e Sabedoria, faro, visão na penumbra, perícias de caça e instinto predatório em suas armas naturais.',
      20
    ),
    items: [
      buildWeaponAttack({
        name: 'Mordida',
        img: PA('mordida.webp'),
        dano: '1d8',
        tipoDano: 'perfuracao',
        criticoMargem: 19,
        criticoMultiplicador: 2,
        periciaAtaque: 'luta',
        proficiencia: 'natural',
        description: '<p>Arma natural inicial do melhor amigo animal (dano 1d8, perfuração, crítico 19/x2 graças ao bônus de +1 na margem de ameaça do tipo Animal).</p>',
        flavorPhrase: 'Nhac! Presas afiadas travam com força brutal.',
        flavorAction: 'O animal dispara em salto baixo e fecha as mandíbulas sobre o alvo.'
      }),
      buildSpecialPower({
        name: 'Instinto Animal',
        img: PA('taticas-alcateia.webp', ICONS.animal),
        execucao: 'passive',
        description: '<p>Benefícios do tipo Animal: +1 em Força, Destreza e Sabedoria (já aplicados), faro, visão na penumbra, treinamento em Percepção e Sobrevivência (já aplicados) e +1 na margem de ameaça com armas naturais (já aplicado em Mordida).</p>',
        flavorPhrase: 'Narinas vibram e pupilas dilatam no crepúsculo.',
        flavorAction: 'Os sentidos aguçados do companheiro antecipam emboscadas e direcionam mordidas precisas.'
      })
    ]
  });
  animal.folderPath = folderNpc;

  const construto = buildNpcActor({
    name: 'Melhor Amigo (Construto)',
    nd: '1/2',
    papel: 'padrao',
    tipoMonstro: 'con',
    raca: 'Construto (Melhor Amigo)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum',
    disposition: 1,
    img: PA('pancada.webp', ICONS.combate),
    tokenTexture: T('2mtt/clockworkgolem3.png'),
    atributos: { for: 1, des: 1, con: 3, int: -4, sab: 1, car: 0 },
    attributes: {
      pv: { value: 26, max: 26 },
      pm: { value: 0, max: 0 },
      defesa: { value: 11 }
    },
    resistencias: {
      icValue: ['cansaco', 'metabolico', 'veneno'],
      icCustom: 'imunidade a efeitos de cansaço, metabólicos e de veneno; não respira, alimenta-se ou dorme',
      idiomas: []
    },
    // 3 perícias escolhidas: Atletismo, Fortitude, Luta
    pericias: {
      atle: 3,
      fort: 5,
      luta: 3,
      inic: 3,
      perc: 3
    },
    ataquescac: 'Pancada +3 (1d8, x2)',
    biography: makeBio(
      'Melhor Amigo (Construto)',
      'Clank... zumbido de engrenagens... ordem registrada, mestre.',
      'A melhor parte de um companheiro de latão e madeira é que ele nunca reclama da ração de viagem nem pega febre no pântano. Só lembre de levar chave inglesa e óleo na mochila, porque curandeiro nenhum entende uma junta enferrujada.',
      'é um autômato artesanal de 1º nível forjado e calibrado pelo próprio treinador para acompanhá-lo em aventuras perigosas. Embora siga a estrutura unificada de O Melhor Amigo em porte Médio, destaca-se pela resistência mecânica superior concedida pelo bônus de +2 em Constituição, dispensando sono, ar ou alimento. Como construto, ignora venenos e fadiga, exigindo reparos feitos com Ofício (artesão) no lugar de cuidados médicos convencionais.',
      20
    ),
    items: [
      buildWeaponAttack({
        name: 'Pancada',
        img: PA('pancada.webp'),
        dano: '1d8',
        tipoDano: 'impacto',
        criticoMargem: 20,
        criticoMultiplicador: 2,
        periciaAtaque: 'luta',
        proficiencia: 'natural',
        description: '<p>Arma natural inicial do melhor amigo construto (dano 1d8, impacto, crítico x2).</p>',
        flavorPhrase: 'Bum! Metal maciço esmaga ar e armadura.',
        flavorAction: 'As juntas do construto giram sob pressão e desferem um golpe frontal pesado.'
      }),
      buildSpecialPower({
        name: 'Chassi de Construto',
        img: PA('forma.webp', ICONS.resist),
        execucao: 'passive',
        description: '<p>Benefícios do tipo Construto: +2 em Constituição (já aplicado), visão no escuro e imunidade a efeitos de cansaço, metabólicos e de veneno. Não respira, alimenta-se ou dorme; não é afetado por condições de descanso, não se beneficia de cura mundana e itens de alimentação e a perícia Cura não funciona com ele, mas Ofício (artesão) pode ser usada com os mesmos efeitos.</p>',
        flavorPhrase: 'Molas tensas e placas rebitadas rangem sem sinal de fadiga.',
        flavorAction: 'O organismo artificial ignora toxinas, fome e exaustão, exigindo manutenção de artesão.'
      })
    ]
  });
  construto.folderPath = folderNpc;

  const espirito = buildNpcActor({
    name: 'Melhor Amigo (Espírito)',
    nd: '1/2',
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (Melhor Amigo)',
    tamanho: 'med',
    deslocamento: '12m (8q), voo 9m (forma incorpórea)',
    sentidos: 'visão normal',
    tesouro: 'Nenhum',
    disposition: 1,
    img: PA('forma.webp', ICONS.magiaPoder),
    tokenTexture: T('2mtt/elementalmascot.png'),
    atributos: { for: 1, des: 1, con: 1, int: -4, sab: 2, car: 1 },
    attributes: {
      pv: { value: 22, max: 22 },
      pm: { value: 0, max: 0 },
      defesa: { value: 11 }
    },
    resistencias: {
      idiomas: []
    },
    // 3 perícias escolhidas: Acrobacia, Luta, Vontade
    pericias: {
      acro: 3,
      luta: 3,
      vont: 4,
      inic: 3,
      perc: 4
    },
    ataquescac: 'Toque Espectral +3 (1d8, x2)',
    biography: makeBio(
      'Melhor Amigo (Espírito)',
      'Ssshh... sempre ao seu lado, mesmo quando as velas se apagam.',
      'No começo dá um arrepio ver uma centelha flutuando atrás da orelha do treinador, mas logo você percebe a vantagem. Um espírito leal não deixa pegadas na lama, atravessa frestas minúsculas e ainda murmura avisos úteis nas horas apertadas.',
      'é uma entidade espiritual de 1º nível — como o eco de um antepassado, um elemental diminuto ou uma centelha ligada ao destino do treinador — que escolheu protegê-lo de perto. Seguindo as regras de O Melhor Amigo em sua manifestação normal de porte Médio, recebe +1 em Sabedoria e Carisma e é capaz de condensar-se em uma forma incorpórea Minúscula de energia positiva ou negativa, pairando com voo 9m para orientar e ampliar as perícias mentais de seu aliado.',
      20
    ),
    items: [
      buildWeaponAttack({
        name: 'Toque Espectral',
        img: PA('forma.webp', ICONS.magiaPoder),
        dano: '1d8',
        tipoDano: 'impacto',
        criticoMargem: 20,
        criticoMultiplicador: 2,
        periciaAtaque: 'luta',
        proficiencia: 'natural',
        description: '<p>Arma natural inicial do melhor amigo espírito (dano 1d8, impacto, crítico x2; só pode ser usada na forma normal, não na forma incorpórea).</p>',
        flavorPhrase: 'Zuuumm... uma onda de éter gelado vibra no ar.',
        flavorAction: 'O espírito concentra sua essência translúcida e golpeia o inimigo com um impacto etéreo.'
      }),
      buildSpecialPower({
        name: 'Forma Incorpórea',
        img: PA('asas.webp', ICONS.magiaPoder),
        execucao: 'move',
        description: '<p>Benefício do tipo Espírito: pode assumir uma forma incorpórea Minúscula de energia positiva ou negativa (escolhida ao ser criado) com deslocamento de voo 9m, que não pode atacar ou usar habilidades. Nessa forma, fornece +2 em perícias baseadas em Sabedoria (energia positiva) ou +2 em perícias baseadas em Carisma (energia negativa). O treinador pode gastar uma ação de movimento para fazê-lo alternar entre sua forma normal e sua forma incorpórea.</p>',
        flavorPhrase: 'Vuuush! A silhueta se desfaz em centelhas serenas e ergue voo.',
        flavorAction: 'O espírito reduz-se a uma faísca intangível para sobrevoar obstáculos e inspirar o treinador.'
      })
    ]
  });
  espirito.folderPath = folderNpc;

  const monstro = buildNpcActor({
    name: 'Melhor Amigo (Monstro)',
    nd: '1/2',
    papel: 'padrao',
    tipoMonstro: 'mon',
    raca: 'Monstro (Melhor Amigo)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum',
    disposition: 1,
    img: PA('garras.webp', ICONS.garra),
    tokenTexture: T('2mtt/griffon.png'),
    atributos: { for: 2, des: 2, con: 1, int: -4, sab: 1, car: 0 },
    attributes: {
      pv: { value: 22, max: 22 },
      pm: { value: 0, max: 0 },
      defesa: { value: 12 }
    },
    resistencias: {
      idiomas: []
    },
    // 3 perícias escolhidas: Atletismo, Furtividade, Luta
    pericias: {
      atle: 4,
      furt: 4,
      luta: 4,
      inic: 4,
      perc: 3
    },
    ataquescac: 'Mordida +4 (1d8, x2) e Garra +4 (1d8, x2; extra por 1 PM do treinador)',
    biography: makeBio(
      'Melhor Amigo (Monstro)',
      'Kreeeeah! Duas presas, duas garras e fome de aventura!',
      'Já vi treinador tentando convencer guarda de cidade que aquele bicho com penas, bico e garras é apenas um cachorro exótico. Nunca cola de primeira, mas quando o monstro rasga dois bandidos num único piscar de olhos, ninguém discute mais.',
      'é uma criatura monstruosa de 1º nível — como um jovem grifo, wyvern ou fera híbrida criada em cativeiro afetuoso — que adotou o treinador como líder de matilha. Governado pelas estatísticas de O Melhor Amigo em porte Médio, combina os bônus de +1 em Força e Destreza e visão no escuro com uma fisiologia agressiva dotada de duas armas naturais distintas, permitindo investidas em sequência sempre que o treinador canalizar 1 PM na coordenação do combate.',
      20
    ),
    items: [
      buildWeaponAttack({
        name: 'Mordida',
        img: PA('mordida.webp'),
        dano: '1d8',
        tipoDano: 'perfuracao',
        criticoMargem: 20,
        criticoMultiplicador: 2,
        periciaAtaque: 'luta',
        proficiencia: 'natural',
        description: '<p>Primeira arma natural do melhor amigo monstro (dano 1d8, perfuração, crítico x2).</p>',
        flavorPhrase: 'Crack! O bico e as presas partem direto para a garganta.',
        flavorAction: 'O monstro avança com ferocidade selvagem para dilacerar o oponente.'
      }),
      buildWeaponAttack({
        name: 'Garra',
        img: PA('garras.webp'),
        dano: '1d8',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 2,
        periciaAtaque: 'luta',
        proficiencia: 'natural',
        description: '<p>Segunda arma natural do tipo Monstro (dano 1d8, corte, crítico x2). Quando o melhor amigo faz a ação agredir com outra arma, o treinador pode gastar 1 PM para que ele faça um ataque corpo a corpo extra com esta arma.</p>',
        flavorPhrase: 'Shrrriiik! Garras curvas rasgam o ar logo após o bote.',
        flavorAction: 'Com um giro veloz, o monstro completa a ofensiva varrendo o alvo com as garras.'
      }),
      buildSpecialPower({
        name: 'Segunda Arma Natural',
        img: PA('dilacerar.webp', ICONS.garra),
        execucao: 'free',
        custo: 1,
        description: '<p>Benefício do tipo Monstro: possui +1 em Força e Destreza (já aplicados), visão no escuro e uma segunda arma natural. Quando o melhor amigo faz a ação agredir com outra arma, o treinador pode gastar 1 PM (de seus próprios PM) para que ele faça um ataque corpo a corpo extra com sua segunda arma natural.</p>',
        flavorPhrase: 'Raaawr! Nem deu tempo de respirar e o segundo golpe já vem.',
        flavorAction: 'O treinador gasta 1 PM para coordenar um ataque extra imediato com a garra.'
      })
    ]
  });
  monstro.folderPath = folderNpc;

  const mortoVivo = buildNpcActor({
    name: 'Melhor Amigo (Morto-Vivo)',
    nd: '1/2',
    papel: 'padrao',
    tipoMonstro: 'mor',
    raca: 'Morto-Vivo (Melhor Amigo)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum',
    disposition: 1,
    img: PA('ataque-trevas.webp', ICONS.garra),
    tokenTexture: T('2mtt/ghoul4.png'),
    atributos: { for: 1, des: 1, con: 3, int: -4, sab: 1, car: 0 },
    attributes: {
      pv: { value: 26, max: 26 },
      pm: { value: 0, max: 0 },
      defesa: { value: 11 }
    },
    resistencias: {
      imunidadesDano: ['trevas'],
      icValue: ['cansaco', 'metabolico', 'veneno'],
      icCustom: 'imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno; não respira, alimenta-se ou dorme',
      idiomas: []
    },
    // 3 perícias escolhidas: Fortitude, Furtividade, Luta
    pericias: {
      fort: 5,
      furt: 3,
      luta: 3,
      inic: 3,
      perc: 3
    },
    ataquescac: 'Garra Cadavérica +3 (1d8, x2)',
    biography: makeBio(
      'Melhor Amigo (Morto-Vivo)',
      'Sss... frio... leal até depois do túmulo.',
      'Olha, eu não julgo a amizade de ninguém, mas o cheiro de terra de cemitério no acampamento me faz dormir de botas. Pelo menos ele nunca reclama do frio, segura a vigília inteira sem piscar e ainda ri da cara de quem joga veneno.',
      'é um servo morto-vivo de 1º nível reerguido por devoção sombria, pacto necromântico ou teimosia sobrenatural para permanecer junto ao treinador mesmo após a morte. Aplicando as regras de O Melhor Amigo em porte Médio, adquire +2 em Constituição e visão no escuro, além das imunidades inerentes à não-vida. Embora imune a trevas, veneno e cansaço, precisa evitar magias de cura de luz e se revigora sob energia negativa.',
      20
    ),
    items: [
      buildWeaponAttack({
        name: 'Garra Cadavérica',
        img: PA('ataque-trevas.webp', ICONS.garra),
        dano: '1d8',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 2,
        periciaAtaque: 'luta',
        proficiencia: 'natural',
        description: '<p>Arma natural inicial do melhor amigo morto-vivo (dano 1d8, corte, crítico x2).</p>',
        flavorPhrase: 'Rrrk... unhas pálidas e geladas riscam o aço.',
        flavorAction: 'O morto-vivo ergue os dedos descarnados e desfere um golpe seco contra o alvo.'
      }),
      buildSpecialPower({
        name: 'Natureza Morta-Viva',
        img: PA('fraqueza-zumbi.webp', ICONS.resist),
        execucao: 'passive',
        description: '<p>Benefícios do tipo Morto-Vivo: +2 em Constituição (já aplicado), visão no escuro e imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno. Não respira, alimenta-se ou dorme; não é afetado por condições de descanso, sofre dano por efeitos mágicos de cura de luz e recupera PV com dano de trevas.</p>',
        flavorPhrase: 'Nenhuma batida de coração, apenas obediência silenciosa na penumbra.',
        flavorAction: 'O corpo reanimado resiste a toxinas e trevas, mas teme a claridade sagrada da cura de luz.'
      })
    ]
  });
  mortoVivo.folderPath = folderNpc;

  return [animal, construto, espirito, monstro, mortoVivo];
}

function buildBasesTemplates() {
  // Tabela 3-6: Características de Bases (PDF p. 246 / livro p. 244)
  // Tipos de Bases (PDF p. 247 / livro p. 245) — 6 tipos exatos do livro:
  //   Centro de Poder, Empreendimento, Esconderijo, Fortificação, Móvel, Residência
  const portes = [
    {
      name: 'Base Mínima',
      porte: 'min',
      folderLabel: 'Mínima',
      rooms: 0,
      custo: 'T$ 1.000',
      manutencao: 'T$ 100',
      exemplos: 'Quarto em uma estalagem, tenda reforçada, carroça coberta.',
      img: GE('saco-de-dormir.webp', ICONS.svgChair),
      token: '2mtt/woodgolem1.png'
    },
    {
      name: 'Base Modesta',
      porte: 'mod',
      folderLabel: 'Modesta',
      rooms: 3,
      custo: 'T$ 3.000',
      manutencao: 'T$ 300',
      exemplos: 'Casebre, gruta, barcaça.',
      img: GE('lampiao.webp', ICONS.svgChair),
      token: '2mtt/brickgolem1.png'
    },
    {
      name: 'Base Básica',
      porte: 'bas',
      folderLabel: 'Básica',
      rooms: 6,
      custo: 'T$ 6.000',
      manutencao: 'T$ 600',
      exemplos: 'Casa, torre pequena, caverna, veleiro.',
      img: SVG('door.svg'),
      token: '2mtt/stonegolem.png'
    },
    {
      name: 'Base Formidável',
      porte: 'for',
      folderLabel: 'Formidável',
      rooms: 9,
      custo: 'T$ 10.000',
      manutencao: 'T$ 1.000',
      exemplos: 'Casarão, torre média, complexo de cavernas, nau.',
      img: ICONS.escudoPesado,
      token: '2mtt/heavycrownsguard1.png'
    },
    {
      name: 'Base Grandiosa',
      porte: 'gra',
      folderLabel: 'Grandiosa',
      rooms: 12,
      custo: 'T$ 15.000',
      manutencao: 'T$ 1.500',
      exemplos: 'Forte, torre grande, galeão.',
      img: ICONS.coroa,
      token: '2mtt/clocktowergolem11.png'
    },
    {
      name: 'Base Suprema',
      porte: 'sup',
      folderLabel: 'Suprema',
      rooms: 15,
      custo: 'T$ 21.000',
      manutencao: 'T$ 2.100',
      exemplos: 'Castelo, cidadela.',
      img: ICONS.coroa,
      token: '2mtt/admantinegolem1.png'
    }
  ];

  const porteEntries = portes.map((p) => makeBaseEntry({
    name: p.name,
    tipo: 'Base',
    porte: p.porte,
    rooms: p.rooms,
    seguranca: 0,
    segurancaBonus: 0,
    img: p.img,
    token: p.token,
    folderPath: ['Bases', p.folderLabel],
    page: 244,
    biography: `<div style="font-family: Arial, sans-serif; line-height: 1.6;"><p><strong>Modelo de Base — Porte ${p.folderLabel}</strong> (Tabela 3-6: Características de Bases).</p><ul><li><strong>Custo de construção/expansão:</strong> ${p.custo} (comprar pronta custa o triplo).</li><li><strong>Manutenção por aventura:</strong> ${p.manutencao}.</li><li><strong>Capacidade de cômodos:</strong> ${p.rooms}.</li><li><strong>Segurança inicial:</strong> 0 (escala de 0 a 20; pode ser ampliada com tipo e cômodos).</li><li><strong>Exemplos:</strong> ${p.exemplos}</li></ul><p>Escolha um <em>Tipo de Base</em> ao criar a estrutura (p. 245) e expanda o porte gastando a diferença de preço e uma ação entre aventuras com teste de Nobreza (ou perícia aprovada pelo mestre) CD 20 + cômodos do novo porte.</p></div>`
  }));

  const tipos = [
    {
      name: 'Base — Centro de Poder',
      tipo: 'Centro de Poder',
      seguranca: 0,
      img: ICONS.esoterico,
      token: '2mtt/crystalgolem1.png',
      beneficio: 'Os residentes recebem +1 PM.',
      descricao: 'A base foi construída sobre um centro de energias mágicas, como um bosque feérico, um pedaço de solo sagrado ou uma intersecção de linhas energéticas.'
    },
    {
      name: 'Base — Empreendimento',
      tipo: 'Empreendimento',
      seguranca: 0,
      img: ICONS.gema,
      token: '2mtt/femalehumanmerchant.png',
      beneficio: 'Uma vez a cada intervalo entre aventuras, um residente pode fazer um teste de Inteligência, com um bônus igual ao número de cômodos que a base pode ter. A base rende um número de tibares de ouro igual ao resultado do teste (o dobro se gastar sua ação entre aventuras administrando o negócio). Em Fim dos Tempos Arco 2: Valkaria, conta como um negócio de nível 1.',
      descricao: 'A base é parte de um negócio ativo do grupo, como estalagem, oficina comercial ou guilda mercante.'
    },
    {
      name: 'Base — Esconderijo',
      tipo: 'Esconderijo',
      seguranca: 0,
      img: ICONS.manto,
      token: '2mtt/dwarfrogue.png',
      beneficio: 'Os residentes recebem +1 em testes de resistência.',
      descricao: 'A base está em um local oculto ou disfarçado, longe de olhos indiscretos e patrulhas inimigas.'
    },
    {
      name: 'Base — Fortificação',
      tipo: 'Fortificação',
      seguranca: 5,
      img: ICONS.escudoPesado,
      token: '2mtt/irongolem.png',
      beneficio: 'Recebe +5 em segurança (já aplicado em seguranca.base) e seus residentes recebem +1 na Defesa.',
      descricao: 'A base é uma estrutura fortificada, como uma torre ou um forte, ou está localizada em um ponto de difícil acesso.'
    },
    {
      name: 'Base — Móvel',
      tipo: 'Móvel',
      seguranca: 0,
      img: GE('carroca.webp', ICONS.svgChair),
      token: '2mtt/femalepiratecaptain.png',
      movement: { walk: 12, swim: 12 },
      beneficio: 'É um veículo terrestre (deslocamento 12m) ou aquático (deslocamento de natação 12m). Se for aquático, não pode submergir (a menos que tenha o cômodo Domo Protetor). Por estarem acostumados à estrada, os residentes recebem +1,5m em seu deslocamento.',
      descricao: 'A base é um veículo como carroça reforçada, barco, veleiro ou galeão capaz de acompanhar o grupo em viagem.'
    },
    {
      name: 'Base — Residência',
      tipo: 'Residência',
      seguranca: 0,
      img: ICONS.svgChair,
      token: '2mtt/humannoble1.png',
      beneficio: 'Cada residente recebe +3 PV e, uma vez por aventura, pode receber os benefícios de um prato especial descrito em Tormenta20 (p. 162).',
      descricao: 'A base é um local confortável e aconchegante, onde os aventureiros podem descansar e relaxar entre expedições.'
    }
  ];

  const tipoEntries = tipos.map((t) => makeBaseEntry({
    name: t.name,
    tipo: t.tipo,
    porte: 'min',
    rooms: 0,
    seguranca: t.seguranca,
    segurancaBonus: 0,
    img: t.img,
    token: t.token,
    movement: t.movement || null,
    folderPath: ['Bases', 'Tipos'],
    page: 245,
    biography: `<div style="font-family: Arial, sans-serif; line-height: 1.6;"><p><strong>Modelo de Base — Tipo: ${t.tipo}</strong> (inicia no porte <em>Mínima</em>, 0 cômodos, custo T$ 1.000, manutenção T$ 100).</p><p>${t.descricao}</p><p><strong>Benefício de Estrutura:</strong> ${t.beneficio}</p><p>Benefícios de tipo, cômodos e mobílias acumulam-se entre si, mas não com benefícios de outras estruturas (dádivas, domínios e negócios).</p></div>`
  }));

  return [...porteEntries, ...tipoEntries];
}

function buildActors() {
  return [
    ...buildMelhorAmigoActors(),
    ...buildBasesTemplates()
  ];
}

module.exports = buildActors;
