#!/usr/bin/env node
/**
 * Construtor canônico dos 436 NPCs de PUB-AMEACAS-DE-ARTON (Tormenta 20 — Ameaças de Arton, JdA):
 *  - 427 NPCs legados deduplicados (Brawar duplicado e Enxame Estirge duplicado removidos;
 *    Goblin de Sombrero / Líder Goblin de Sombrero renomeados para "Sombreiro")
 *    e integralmente sanitizados para os Gates D1–D22.
 *  - 9 NPCs ausentes do Apêndice C construídos diretamente das páginas oficiais do PDF:
 *      Slark (p. 206), Cavaleiro Finntroll (p. 345), Coletor de Arsenal (p. 137),
 *      Coruja Druida (p. 302), Finntroll Senhor de Estábulo (p. 342),
 *      Enxame de Estirges (p. 108), Górgona Matriarca (p. 330),
 *      Oxxdon (p. 308) e Avatar de Kallyadranoch (p. 153).
 */

const {
  DUPLICATE_DROP_IDS,
  loadLegacyActors,
  normalizeLegacyNpcActor,
  buildPdfNpcEntry
} = require('./actors-shared');

function buildMissingAppendixCNpcs() {
  return [
    buildPdfNpcEntry({
      name: 'Slark',
      nd: '1',
      page: 206,
      tipo: 'humanoide',
      tamanho: 'med',
      raca: 'Slark',
      pv: 15,
      pm: 0,
      def: 12,
      cd: 14,
      atributos: { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 },
      movement: { walk: 6, climb: 6 },
      sentidos: 'Sensibilidade a luz, visão no escuro',
      imunidades: 'Redução de ácido 5',
      skills: { inic: 7, perc: 4, fort: 8, refl: 1, vont: 4, luta: 10, furt: 8 },
      citacao: 'Silvo baixo vindo do teto úmido da caverna, seguido pelo respingo de saliva espessa sobre a tocha.',
      observador: 'As tochas apagaram num instante e três daqueles lagartos caíram direto sobre a bagagem. Recomendo olhar para cima antes de entrar em qualquer túnel escuro.',
      descricao: 'Terrores das masmorras por toda Arton, slarks são humanoides truculentos de face reptiliana e três dedos em cada mão que habitam ruínas e cavernas longe da luz do sol. Costumam rondar em bandos de dez a trinta indivíduos, usando sua escalada para esperar de tocaia no teto de corredores. Quando intrusos passam, cospem jatos de saliva grossa para cegar ou apagar fontes de luz antes de despencar sobre as presas.',
      weapons: [
        {
          name: 'Garras',
          dano: '1d6+9',
          tipoDano: 'corte',
          criticoMargem: 19,
          criticoMultiplicador: 3,
          bonus: 10,
          description: 'Ataque corpo a corpo com garras afiadas (+10, 1d6+9 corte, 19/x3).'
        }
      ],
      powers: [
        {
          name: 'Queda Livre',
          execucao: 'full',
          description: 'Se estiver em terreno elevado, o slark cai sobre uma criatura e faz um ataque de garras. Ele recebe o bônus por terreno elevado (+2 no teste de ataque) e, se a criatura estiver surpreendida, causa +2d6 pontos de dano.'
        },
        {
          name: 'Saliva',
          execucao: 'action',
          description: 'O slark cospe em uma criatura em alcance curto. A criatura fica cega por 1 rodada e qualquer fonte de iluminação mundana que esteja empunhando se apaga (Ref CD 14 evita ambos os efeitos).'
        }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Cavaleiro Finntroll',
      nd: '7',
      page: 345,
      tipo: 'monstro',
      tamanho: 'med',
      raca: 'Finntroll',
      pv: 252,
      pm: 39,
      def: 30,
      cd: 26,
      atributos: { for: 1, des: 2, con: 3, int: 4, sab: 0, car: 2 },
      movement: { walk: 9 },
      sentidos: 'Visão no escuro',
      imunidades: 'Cura acelerada 5/ácido ou fogo, natureza vegetal, RM +2',
      skills: { inic: 9, perc: 7, fort: 14, refl: 7, vont: 20, luta: 22, cava: 12, inti: 11, mist: 13 },
      citacao: 'Um troll é besta demais para compreender a dor. Sob o meu açoite, ao menos compreende a direção.',
      observador: 'Ver um finntroll montado num troll treinado muda completamente o ritmo da patrulha subterrânea. Ele conjura magias lá de cima enquanto a montaria rasga a linha de frente.',
      descricao: 'Elite militar das cidades subterrâneas, cavaleiros finntroll unem arrogância arcana e controle brutal sobre trolls treinados como montarias de guerra Grandes. Enquanto cavalgam, lançam magias sem precisar de testes de concentração e conduzem investidas devastadoras que combinam golpes de açoite finntroll com as mandíbulas e garras dilacerantes do corcel.',
      weapons: [
        {
          name: 'Açoite Finntroll',
          dano: '4d4+12',
          tipoDano: 'corte',
          criticoMargem: 19,
          criticoMultiplicador: 2,
          bonus: 22,
          description: 'Açoite finntroll cruel (+22, 4d4+12 corte, 19).'
        },
        {
          name: 'Mordida (Corcel Troll)',
          dano: '1d8+12',
          tipoDano: 'perfuracao',
          bonus: 22,
          description: 'Ataque natural do troll treinado enquanto o cavaleiro estiver montado.'
        },
        {
          name: 'Garras (Corcel Troll)',
          dano: '2d6+12',
          tipoDano: 'corte',
          bonus: 22,
          description: 'Duas garras do troll treinado enquanto o cavaleiro estiver montado.'
        }
      ],
      powers: [
        {
          name: 'Corcel Troll',
          description: 'O cavaleiro finntroll cavalga um troll treinado, um parceiro montaria Grande. Enquanto estiver montado, seu deslocamento se torna 12m, ele recebe uma ação de movimento extra (apenas para se deslocar), os ataques mordida e duas garras e a habilidade Dilacerar.'
        },
        {
          name: 'Dilacerar',
          description: 'Se o cavaleiro acerta os dois ataques de garra em uma mesma criatura no mesmo turno, causa mais 4d6+12 pontos de dano.'
        },
        {
          name: 'Investida Atroz',
          execucao: 'full',
          description: 'O cavaleiro faz uma investida e ataca com seu açoite e todos os ataques de sua montaria. Todos os ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo personagem.'
        },
        {
          name: 'Corpo Vegetal',
          description: 'Visão no escuro, cura acelerada 5/ácido ou fogo e natureza vegetal.'
        },
        {
          name: 'Presença Arcana',
          description: 'Recebe +2 em Misticismo (já contabilizado) e resistência a magia +2.'
        },
        {
          name: 'Intolerância a Luz',
          description: 'Possui sensibilidade a luz e, quando exposto à luz do sol ou similar, não consegue usar sua cura acelerada.'
        }
      ],
      spells: [
        { name: 'Amedrontar', circulo: 1, tipo: 'arc', escola: 'nec', execucao: 'action', alcance: 'short', duracao: 'scene', resistencia: 'Vontade reduz para abalado por 1d4 rodadas', resAtr: 'int', description: 'Um animal ou humanoide em alcance curto fica apavorado por 1d4+1 rodadas e depois abalado.' },
        { name: 'Concentração de Combate', circulo: 1, tipo: 'arc', escola: 'adv', execucao: 'action', alcance: 'self', duracao: 'scene', resistencia: '', resAtr: 'int', description: 'Até o fim da cena, sempre que faz um ataque, o cavaleiro rola dois dados e usa o melhor resultado.' },
        { name: 'Desespero Esmagador', circulo: 2, tipo: 'arc', escola: 'enc', execucao: 'action', alcance: 'self', area: 'Cone de 6m', duracao: 'scene', resistencia: 'Vontade reduz para 1 rodada', resAtr: 'int', description: 'Criaturas num cone de 6m ficam fracas e frustradas.' },
        { name: 'Primor Atlético', circulo: 1, tipo: 'arc', escola: 'tra', execucao: 'move', alcance: 'self', duracao: 'instant', resistencia: '', resAtr: 'int', description: 'O cavaleiro salta e pousa em alcance corpo a corpo de uma criatura em alcance curto, recebendo benefícios e penalidades de investida e um dado extra de dano se atacar no mesmo turno.' }
      ],
      gear: [
        { name: 'Couraça', isArmor: true, defesa: 5, penalidade: -4, espacos: 2, preco: 500 },
        { name: 'Essência de Mana', type: 'consumivel', tipo: 'alquimico', qtd: 2, espacos: 0.5, preco: 50 },
        { name: 'Sela Aprimorada', type: 'equipamento', tipo: 'geral', espacos: 1, preco: 150 }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Coletor de Arsenal',
      nd: '10',
      page: 137,
      tipo: 'humanoide',
      tamanho: 'med',
      raca: 'Humano',
      pv: 280,
      pm: 54,
      def: 32,
      cd: 32,
      atributos: { for: 5, des: 1, con: 3, int: 2, sab: 4, car: 0 },
      movement: { walk: 6 },
      imunidades: 'Imunidade a medo, RM +5',
      skills: { inic: 15, perc: 13, fort: 22, refl: 10, vont: 18, luta: 27, guer: 15, mist: 16, reli: 18 },
      citacao: 'Armas poderosas pertencem a quem sabe vencê-las. Entregue esse aço agora ou prove que merece sangrar por ele.',
      observador: 'Mesmo de elmo fechado, dá para sentir o olhar de cobiça deles na direção de qualquer lâmina mágica do grupo. Se caírem, todo o equipamento some em clarão direto para algum templo.',
      descricao: 'Clérigos fanáticos do novo Deus da Guerra que patrulham o Reinado atrás de artefatos e armas encantadas em mãos consideradas indignas. Vestem armaduras completas abascantas inspiradas em Mestre Arsenal e lutam com martelo de guerra formidável e um chicote de aço preso à couraça para desarmar adversários antes de recolher o espólio sagrado.',
      weapons: [
        {
          name: 'Martelo de Guerra Formidável',
          dano: '2d8+30',
          tipoDano: 'impacto',
          criticoMargem: 20,
          criticoMultiplicador: 3,
          bonus: 27,
          description: 'Martelo de guerra formidável (+27, 2d8+30 impacto, x3).'
        },
        {
          name: 'Chicote',
          dano: '1d4+25',
          tipoDano: 'corte',
          alcance: '4,5m',
          bonus: 27,
          description: 'Chicote de aço fixado à armadura (+27, 1d4+25 corte, alcance 4,5m).'
        }
      ],
      powers: [
        {
          name: 'Chicote de Aço',
          description: 'Especialmente fixado a sua armadura, o chicote do coletor deixa a mão livre e não pode ser desarmado.'
        },
        {
          name: 'Desarmar Superior',
          execucao: 'reaction',
          description: 'Quando desarma um oponente usando seu chicote, o coletor puxa a arma para sua mão livre.'
        },
        {
          name: 'Marca da Oferenda',
          description: 'Quando o coletor é derrotado, todo seu equipamento, incluindo armas que ele esteja empunhando, é teletransportado para um templo de Arsenal.'
        }
      ],
      spells: [
        { name: 'Arma Espiritual', circulo: 2, tipo: 'div', escola: 'con', execucao: 'action', alcance: 'self', duracao: 'scene', resistencia: '', resAtr: 'sab', description: 'Até o fim da cena, uma vez por rodada, quando sofre um ataque corpo a corpo, o coletor pode usar uma reação para causar 4d6 pontos de dano de impacto no atacante.' },
        { name: 'Físico Divino', circulo: 2, tipo: 'div', escola: 'tra', execucao: 'action', alcance: 'touch', duracao: 'scene', resistencia: '', resAtr: 'sab', description: 'O coletor recebe +2 em Força, Destreza ou Constituição, a sua escolha. Esse aumento não oferece PV ou PM adicionais.' },
        { name: 'Lendas e Histórias', circulo: 3, tipo: 'div', escola: 'adv', execucao: 'action', alcance: 'touch', duracao: 'sust', resistencia: '', resAtr: 'sab', description: 'O coletor descobre informações sobre uma criatura, objeto ou local que esteja tocando a cada rodada mantida.' },
        { name: 'Soco de Arsenal', circulo: 3, tipo: 'div', escola: 'con', execucao: 'action', alcance: 'medium', duracao: 'instant', resistencia: 'Fortitude reduz à metade e evita o empurrão', resAtr: 'sab', description: 'O coletor causa 7d6+5 pontos de dano de impacto em uma criatura em alcance médio, que é empurrada 3m na direção oposta.' },
        { name: 'Visão Mística', circulo: 1, tipo: 'div', escola: 'adv', execucao: 'action', alcance: 'self', duracao: '1d', resistencia: '', resAtr: 'sab', description: 'Durante 1 dia, o coletor detecta todas as auras mágicas em alcance médio e recebe informações sobre elas sem gastar ações.' }
      ],
      gear: [
        { name: 'Armadura Completa Abascanta', isArmor: true, defesa: 10, penalidade: -5, espacos: 5, preco: 3000 },
        { name: 'Símbolo Sagrado de Arsenal', type: 'equipamento', tipo: 'geral', espacos: 1, preco: 5 }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Coruja Druida',
      nd: '10',
      page: 302,
      tipo: 'humanoide',
      tamanho: 'med',
      raca: 'Moreau',
      pv: 284,
      pm: 55,
      def: 33,
      cd: 32,
      atributos: { for: 1, des: 3, con: 3, int: 2, sab: 5, car: 1 },
      movement: { walk: 9 },
      sentidos: 'Visão no escuro',
      skills: { inic: 12, perc: 16, fort: 12, refl: 14, vont: 24, luta: 25, ades: 12, mist: 11, reli: 14, sobr: 16 },
      citacao: 'Os olhos da noite nunca piscam para quem pisa sem respeito no chão da Dama Altiva.',
      observador: 'Antes que eu percebesse que era um moreau, metade da mata já estava cercando o acampamento com garras pequenas e olhares sábios demais. Silêncio absoluto na clareira.',
      descricao: 'Sábios e serenos herdeiros da coruja devotos de Allihanna, estes druidas combinam observação aguçada, magia ilusória e evocação de animais selvagens para defender bosques antigos. Em combate, erguem zonas de silêncio e ilusões lacerantes enquanto convocam pequenas feras para perturbar e flanquear invasores.',
      weapons: [
        {
          name: 'Bordão',
          dano: '1d8+16',
          tipoDano: 'impacto',
          bonus: 25,
          description: 'Bordão (x2 ataques, +25, 1d8+16 impacto).'
        }
      ],
      powers: [
        {
          name: 'Chamado da Dama Altiva',
          execucao: 'action',
          description: 'Uma vez por cena, o moreau da coruja druida invoca 2d4 animais em espaços desocupados em alcance curto, que agem a partir da próxima rodada do druida. Eles têm deslocamento 9m (normal e de escalada) e causam 2d4 pontos de dano de perfuração em uma criatura adjacente. For -1, Des 2, Defesa 13, 1 PV.'
        }
      ],
      spells: [
        { name: 'Comunhão com a Natureza', circulo: 3, tipo: 'div', escola: 'adv', execucao: 'full', alcance: 'self', duracao: '1d', resistencia: '', resAtr: 'sab', description: 'O druida recebe 6d4 dados de auxílio que duram pelo dia ou até serem gastos em testes de perícia na natureza.' },
        { name: 'Concentração de Combate', circulo: 1, tipo: 'div', escola: 'adv', execucao: 'action', alcance: 'self', duracao: 'scene', resistencia: '', resAtr: 'sab', description: 'Até o fim da cena, quando faz um ataque rola dois dados e usa o melhor resultado, e quando atacado o oponente rola dois dados e usa o pior resultado.' },
        { name: 'Ilusão Lacerante', circulo: 3, tipo: 'div', escola: 'ilu', execucao: 'action', alcance: 'medium', area: 'Cubo de 9m', duracao: 'sust', resistencia: 'Vontade anula', resAtr: 'sab', description: 'Uma ilusão de perigo mortal surge em um cubo de 9m. Criaturas na área ou que iniciem seus turnos dentro dela sofrem 5d6 pontos de dano psíquico não letal.' },
        { name: 'Silêncio', circulo: 2, tipo: 'div', escola: 'ilu', execucao: 'action', alcance: 'medium', area: 'Esfera de 6m', duracao: 'sust', resistencia: '', resAtr: 'sab', description: 'Cria uma esfera de 6m de silêncio. Criaturas nessa área ficam surdas e não podem lançar magias.' },
        { name: 'Vidência', circulo: 3, tipo: 'div', escola: 'adv', execucao: 'full', alcance: 'unlimited', duracao: 'sust', resistencia: 'Vontade evita', resAtr: 'sab', description: 'Permite ver e ouvir uma criatura a sua escolha e seus arredores em alcance ilimitado.' }
      ],
      gear: [
        { name: 'Bandoleira de Poções', type: 'equipamento', tipo: 'geral', espacos: 1, preco: 30 },
        { name: 'Essência de Mana', type: 'consumivel', tipo: 'alquimico', qtd: 3, espacos: 0.5, preco: 50 },
        { name: 'Farrapos de Ermitão', type: 'equipamento', tipo: 'vestuario', espacos: 1, preco: 1 },
        { name: 'Símbolo Sagrado de Allihanna', type: 'equipamento', tipo: 'geral', espacos: 1, preco: 5 }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Finntroll Senhor de Estábulo',
      nd: '12',
      page: 342,
      tipo: 'monstro',
      tamanho: 'med',
      raca: 'Finntroll',
      pv: 380,
      pm: 68,
      def: 39,
      cd: 35,
      atributos: { for: 0, des: 2, con: 3, int: 5, sab: 0, car: 4 },
      movement: { walk: 9 },
      sentidos: 'Visão no escuro',
      imunidades: 'Cura acelerada 5/ácido ou fogo, natureza vegetal, RM +2',
      skills: { inic: 12, perc: 10, fort: 20, refl: 14, vont: 24, luta: 33, inti: 18, intu: 12, mist: 17 },
      citacao: 'Soltem os viveiros. Deixem que essas larvas da superfície aprendam quanto vale uma corrente limpa.',
      observador: 'Quando esse sujeito abriu o portão de ferro, quatro trolls famintos despencaram do corredor enquanto a própria voz dele fazia o soldado mais duro do grupo tremer.',
      descricao: 'Versão superior e ainda mais perigosa do feitor finntroll, o senhor de estábulo é um mestre do terror e da intimidação nos complexos subterrâneos. Além de abrir os viveiros para conjurar trolls sob seu comando direto, usa açoite macabro, humilhações psíquicas e magia arcana avançada para quebrar a vontade de aventureiros invasores.',
      weapons: [
        {
          name: 'Açoite Finntroll Macabro',
          dano: '1d8+12',
          tipoDano: 'corte',
          criticoMargem: 19,
          criticoMultiplicador: 2,
          bonus: 33,
          description: 'Açoite finntroll macabro (+33, 1d8+12 corte, 19).'
        }
      ],
      powers: [
        {
          name: 'Abrir os Viveiros',
          execucao: 'full',
          description: 'O finntroll senhor de estábulo convoca 1d3+1 trolls, que surgem em espaços desocupados em alcance curto. Os trolls estão sob controle do finntroll, agem no turno dele a partir da rodada seguinte e não rendem recompensas se forem derrotados.'
        },
        {
          name: 'Aura de Superioridade',
          execucao: 'reaction',
          description: 'Sempre que uma criatura inteligente tentar uma ação hostil contra o finntroll, deve fazer um teste de Vontade (CD 35). Caso falhe, perde a ação. Só pode usar uma vez por cena contra cada criatura.'
        },
        {
          name: 'Palavras de Humilhação',
          execucao: 'move',
          description: 'O finntroll faz um teste de Intimidação oposto ao teste de Vontade de uma criatura que ele tenha atingido com seu açoite neste turno. Se vencer, causa 8d6 pontos de dano psíquico não letal à criatura.'
        },
        {
          name: 'Corpo Vegetal',
          description: 'Visão no escuro, cura acelerada 5/ácido ou fogo e natureza vegetal.'
        },
        {
          name: 'Presença Arcana',
          description: 'Recebe +2 em Misticismo (já contabilizado) e resistência a magia +2.'
        },
        {
          name: 'Intolerância a Luz',
          description: 'Possui sensibilidade a luz e, quando exposto à luz do sol ou similar, não consegue usar sua cura acelerada.'
        }
      ],
      spells: [
        { name: 'Concentração de Combate', circulo: 1, tipo: 'arc', escola: 'adv', execucao: 'action', alcance: 'self', duracao: 'scene', resistencia: '', resAtr: 'int', description: 'Até o fim da cena, sempre que faz um ataque, o finntroll rola dois dados e usa o melhor resultado.' },
        { name: 'Dissipar Magia', circulo: 2, tipo: 'arc', escola: 'abj', execucao: 'action', alcance: 'medium', duracao: 'instant', resistencia: '', resAtr: 'int', description: 'O finntroll escolhe uma criatura, objeto ou esfera de 3m em alcance médio e faz um teste de Misticismo para dissipar magias ativas.' },
        { name: 'Enfeitiçar', circulo: 1, tipo: 'arc', escola: 'enc', execucao: 'action', alcance: 'short', duracao: 'scene', resistencia: 'Vontade anula', resAtr: 'int', description: 'Cada humanoide em alcance curto fica enfeitiçado pelo finntroll até o fim da cena ou até sofrer uma ação hostil.' },
        { name: 'Pele de Pedra', circulo: 3, tipo: 'arc', escola: 'tra', execucao: 'action', alcance: 'self', duracao: 'scene', resistencia: '', resAtr: 'int', description: 'O finntroll recebe redução de dano 5 até o fim da cena.' },
        { name: 'Toque Chocante', circulo: 1, tipo: 'arc', escola: 'evo', execucao: 'action', alcance: 'touch', duracao: 'instant', resistencia: '', resAtr: 'int', description: 'O finntroll faz um ataque corpo a corpo. Se acertar, além do dano normal, causa 8d8+8 pontos de dano de eletricidade.' },
        { name: 'Velocidade', circulo: 2, tipo: 'arc', escola: 'tra', execucao: 'action', alcance: 'self', duracao: 'sust', resistencia: '', resAtr: 'int', description: 'O finntroll pode executar uma ação padrão adicional por turno, que não pode ser usada para lançar magias.' }
      ],
      gear: [
        { name: 'Manto Pesado', type: 'equipamento', tipo: 'vestuario', espacos: 1, preco: 150 }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Enxame de Estirges',
      nd: '5',
      page: 108,
      tipo: 'monstro',
      tamanho: 'med',
      raca: 'Estirge',
      pv: 40,
      pm: 0,
      def: 23,
      cd: 20,
      atributos: { for: -3, des: 5, con: -1, int: -5, sab: 0, car: -2 },
      movement: { walk: 3, fly: 12 },
      sentidos: 'Faro, visão no escuro',
      skills: { inic: 9, perc: 4, fort: 6, refl: 16, vont: 11 },
      citacao: 'O ar inteiro parece vibrar com asas de couro e centenas de bicos sedentos de sangue quente.',
      observador: 'Quando o enxame desceu sobre o acampamento, não adiantava balançar espada larga. Só tocha acesa e corrida desesperada até a água.',
      descricao: 'Uma revoada compacta de estirges famintas que cerca e drena suas presas simultaneamente em voo incessante. Cada ponto de dano causado pelo enxame resulta em perda equivalente de sangue, alimentando temporariamente a resistência do bando enquanto deixa as vítimas sangrando.',
      powers: [
        {
          name: 'Enxame',
          execucao: 'passive',
          description: '1d6 pontos de dano de perfuração automático em criaturas no espaço do enxame. Para cada ponto de dano sofrido dessa forma, a criatura perde 1d6 PV como efeito metabólico.',
          rolls: [{ name: 'Dano de Enxame', key: 'dano0', type: 'dano', parts: [['1d6', 'perfuracao', '']], versatil: '' }]
        },
        {
          name: 'Chupar Sangue',
          execucao: 'passive',
          description: 'Para cada ponto de vida que o enxame fizer uma criatura perder, ele ganha 1 PV temporário.'
        },
        {
          name: 'Sangrar',
          execucao: 'passive',
          description: 'Uma criatura que perca pontos de vida para o enxame de estirges fica sangrando (Fort CD 20 evita).'
        }
      ],
      gear: [
        { name: 'Ova de Estirge', type: 'tesouro', tipo: 'tesouro', espacos: 0.5, preco: 50 }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Górgona Matriarca',
      nd: '14',
      page: 330,
      tipo: 'monstro',
      tamanho: 'med',
      raca: 'Medusa',
      pv: 498,
      pm: 89,
      def: 43,
      cd: 38,
      atributos: { for: 0, des: 4, con: 3, int: 2, sab: 6, car: 4 },
      movement: { walk: 9 },
      sentidos: 'Visão no escuro',
      imunidades: 'Imunidade a atordoada e enfeitiçada, RM +2, resistência a veneno +5',
      skills: { inic: 22, perc: 19, fort: 14, refl: 25, vont: 25, luta: 36, enga: 20, furt: 20, intu: 19, mist: 15, reli: 19 },
      citacao: 'Olhe nos meus olhos, pequeno devoto. Seu último pensamento será eternizado em pedra.',
      observador: 'As serpentes na cabeça dela sibilavam em uníssono enquanto os feitiços desciam como nuvens ácidas. Ninguém no grupo ousou levantar o rosto por mais de meio segundo.',
      descricao: 'Líder ancestral entre as górgonas devotas de Sszzaas, esta matriarca alia um olhar petrificante temível à conjuração divina acelerada e ao veneno mortal beladona. Comanda templos inteiros de serpentes e elimina invasores combinando paralisia, maldições permanentes e toque vampírico.',
      weapons: [
        {
          name: 'Espada Curta Certeira',
          dano: '1d6+20',
          tipoDano: 'perfuracao',
          criticoMargem: 19,
          criticoMultiplicador: 2,
          bonus: 36,
          description: 'Espada curta certeira (+36, 1d6+20, 19, mais veneno beladona).'
        }
      ],
      powers: [
        {
          name: 'Magia Acelerada',
          execucao: 'free',
          custo: 4,
          description: 'Uma vez por rodada, quando lança uma magia com execução de ação completa ou menor, a górgona matriarca muda a execução dela para livre.'
        },
        {
          name: 'Olhar Petrificante',
          execucao: 'passive',
          description: 'Como a górgona comum, mas com CD 38 para resistir à petrificação.'
        },
        {
          name: 'Veneno (Beladona)',
          execucao: 'passive',
          description: 'Alvos atingidos ficam paralisados por 3 rodadas (Fort CD 43 reduz para lento por 3 rodadas).'
        }
      ],
      spells: [
        { name: 'Miasma Mefítico', circulo: 2, tipo: 'div', escola: 'nec', execucao: 'action', alcance: 'medium', area: 'Esfera de 6m', duracao: 'instant', resistencia: 'Fortitude parcial', resAtr: 'sab', description: 'Criaturas em um raio de 6m sofrem 8d6 pontos de dano de ácido e ficam enjoadas por 1 rodada.' },
        { name: 'Rogar Maldição', circulo: 3, tipo: 'div', escola: 'nec', execucao: 'action', alcance: 'short', duracao: 'perm', resistencia: 'Fortitude reduz para 1 rodada', resAtr: 'sab', description: 'O alvo fica esmorecido e não pode se comunicar ou lançar magias permanentemente.' },
        { name: 'Toque Vampírico', circulo: 2, tipo: 'div', escola: 'nec', execucao: 'action', alcance: 'touch', duracao: 'instant', resistencia: 'Fortitude reduz à metade', resAtr: 'sab', description: 'Ataque corpo a corpo que causa 14d6 pontos de dano de trevas adicionais e recupera PV iguais à metade do dano.' },
        { name: 'Visão da Verdade', circulo: 2, tipo: 'div', escola: 'adv', execucao: 'action', alcance: 'self', duracao: 'scene', resistencia: '', resAtr: 'sab', description: 'Vê através de camuflagem, escuridão, ilusões e transmutação, recebendo +10 em Intuição e Percepção.' }
      ],
      gear: [
        { name: 'Beladona', type: 'consumivel', tipo: 'veneno', qtd: 2, espacos: 0.5, preco: 500 }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Oxxdon',
      nd: '2',
      page: 308,
      tipo: 'monstro',
      tamanho: 'med',
      raca: 'Oxxdon',
      pv: 72,
      pm: 0,
      def: 20,
      cd: 17,
      atributos: { for: 0, des: 4, con: 2, int: -4, sab: 1, car: -1 },
      movement: { walk: 12 },
      sentidos: 'Faro, visão no escuro',
      skills: { inic: 7, perc: 4, fort: 7, refl: 9, vont: 4, luta: 12 },
      citacao: 'Não creio! Boulderann era o mais forte de nós. Aquele monstro o fez virar PÓ!',
      observador: 'Bastou a antena escura roçar na espada larga do mercenário para o aço inteiro virar ferrugem fina no chão. Recomendo porretes de madeira e distância segura.',
      descricao: 'Também chamado monstro da ferrugem, o oxxdon lembra uma cruza macabra entre gafanhoto e lagarto gigante, com longas antenas e cauda bipartida percorridas por filetes de energia corrosiva. Criatura antinatural ligada ao ódio de Megalokk contra os instrumentos da civilização, destrói metais ao simples toque enquanto ronda masmorras e as encostas das Montanhas Sanguinárias.',
      weapons: [
        {
          name: 'Antena',
          dano: '0',
          tipoDano: 'essencia',
          criticoMargem: 20,
          criticoMultiplicador: 2,
          bonus: 12,
          description: 'Antena corrosiva (+12, aplica o efeito Ferrugem; não causa dano direto).'
        },
        {
          name: 'Mordida',
          dano: '1d8+4',
          tipoDano: 'perfuracao',
          criticoMargem: 20,
          criticoMultiplicador: 2,
          bonus: 12,
          description: 'Ataque corpo a corpo com mandíbulas (+12, 1d8+4 perfuração).'
        }
      ],
      powers: [
        {
          name: 'Ferrugem',
          execucao: 'passive',
          description: 'A antena do oxxdon destrói automaticamente qualquer objeto de metal atingido. Uma arma de metal que cause dano a um oxxdon também é destruída imediatamente (itens mágicos têm direito a um teste de Fortitude contra CD 17 para evitar). Contra criaturas de metal (como golens), a antena deixa o alvo fatigado, então exausto, então paralisado (mesmo que seja imune a essas condições; Fort CD 17 evita). Remover cada uma destas condições da criatura exige uma hora de trabalho, o gasto de T$ 50 em materiais e passar em um teste de Ofício (artesão) contra CD 20.'
        }
      ]
    }),

    buildPdfNpcEntry({
      name: 'Avatar de Kallyadranoch',
      nd: 'S',
      page: 153,
      tipo: 'monstro',
      tamanho: 'col',
      raca: 'Dragão',
      pv: 2500,
      pm: 0,
      def: 65,
      cd: 51,
      atributos: { for: 19, des: 0, con: 15, int: 9, sab: 9, car: 9 },
      movement: { walk: 18, fly: 42 },
      sentidos: 'Percepção às cegas, visão no escuro',
      imunidades: 'Imunidade a ácido, dano de luz, eletricidade, essência, fogo, frio, trevas e veneno, redução de dano 50, resistência a magia +5',
      skills: { inic: 25, perc: 32, fort: 36, refl: 22, vont: 30, luta: 58, enga: 30, inti: 30, intu: 30, mist: 30, reli: 35 },
      citacao: 'VOCÊ É UM AVATAR. SIMPLES FRAGMENTO. DE VOCÊ, NÃO TENHO NADA A TEMER.',
      observador: 'As seis cores das escamas escorriam como metal líquido sobre o horizonte inteiro. Quando as asas se abriram, até os dragões mais antigos recuaram em silêncio.',
      descricao: 'Manifestação direta da essência de Kallyadranoch, Deus dos Dragões, este colosso dracônico supera em tamanho qualquer Dragão-Real conhecido em Arton. Suas escamas alternam todas as seis cores do panteão dracônico e seu poder combina conjuração divina plena, seis dragões campeões invocados e um sopro supremo de seis energias simultâneas capaz de devastar exércitos inteiros.',
      weapons: [
        {
          name: 'Garras',
          dano: '5d20+70',
          tipoDano: 'corte',
          criticoMargem: 16,
          criticoMultiplicador: 2,
          bonus: 58,
          description: 'Duas garras colossais (+58, 5d20+70 corte, 16).'
        },
        {
          name: 'Mordida',
          dano: '5d20+70',
          tipoDano: 'perfuracao',
          criticoMargem: 16,
          criticoMultiplicador: 2,
          bonus: 58,
          description: 'Mordida divina (+58, 5d20+70 perfuração, 16).'
        }
      ],
      powers: [
        {
          name: 'Aura Aterradora',
          execucao: 'passive',
          description: 'Criaturas que possam ver o Avatar de Kallyadranoch devem passar em um teste de Vontade (CD 51) ou ficam abaladas.'
        },
        {
          name: 'Centelha Divina',
          execucao: 'passive',
          description: 'O Avatar de Kallyadranoch lança qualquer magia divina como um clérigo de 20º nível sem gastar PM (CD 51, limite 20 PM). Uma vez por cena, ele pode lançar uma dessas magias como uma ação livre.'
        },
        {
          name: 'Dilacerar',
          execucao: 'passive',
          description: 'Se o Avatar acerta os dois ataques de garra em uma mesma criatura no mesmo turno, causa mais 10d6+55 pontos de dano.'
        },
        {
          name: 'Mergulho Mortal',
          execucao: 'full',
          description: 'Se estiver voando, o Avatar faz uma investida contra uma criatura no solo e ataca com suas duas garras e mordida. Os três ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo personagem. Após os ataques, o avatar pousa adjacente ao alvo.'
        },
        {
          name: 'Servos de Kally',
          execucao: 'free',
          description: 'Uma vez por cena, o Avatar invoca 6 dragões campeões (um de cada tipo entre ácido, eletricidade, fogo, frio, luz e trevas) em espaços desocupados em alcance longo. Eles agem no início da próxima rodada do Avatar, têm voo 18m e sopro em cone de 9m causando 6d12 de seu tipo de energia. Grandes, For 5, Des 1, 110 PV, Defesa 32, usam os valores do Avatar com -5 para testes opostos ou de resistência.'
        },
        {
          name: 'Sopro Supremo',
          execucao: 'action',
          description: 'O Avatar exala uma combinação de energias em um cone de 30m. Criaturas nessa área sofrem 8d12 pontos de dano de cada tipo entre ácido, eletricidade, fogo, frio, luz e trevas (48d12 no total; Ref CD 51 reduz à metade). Cada resultado 12 rola +1d12 do mesmo tipo. Ignora RD e imunidade reduz apenas à metade. Recarga (movimento).'
        },
        {
          name: 'Varredura',
          execucao: 'reaction',
          description: 'Quando é flanqueado, o Avatar move sua cauda varrendo um cone de 9m. Criaturas nessa área sofrem 16d6+30 pontos de dano e ficam caídas (Ref CD 51 reduz à metade e evita a condição).'
        },
        {
          name: 'Vendaval',
          execucao: 'move',
          description: 'O Avatar causa um vendaval com suas asas. Criaturas em alcance curto são arremessadas 3m para cada categoria de tamanho abaixo do Avatar na direção oposta a ele e ficam lentas por 1 rodada (Fort CD 51 evita o arremesso).'
        }
      ]
    })
  ];
}

async function buildNpcActors() {
  const legacy = await loadLegacyActors();
  const npcs = [];
  const seenNames = new Set();

  for (const rec of legacy) {
    if (rec.actor.type !== 'npc') continue;
    if (DUPLICATE_DROP_IDS.has(rec.legacyId)) continue;
    if (String(rec.actor.name || '').trim().toLowerCase() === 'vagalhão kobold') continue; // Perigo Complexo (p. 189) -> actors-hazards.js
    const entry = normalizeLegacyNpcActor(rec);
    const key = entry.actorDoc.name.trim().toLowerCase();
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    npcs.push(entry);
  }

  for (const extra of buildMissingAppendixCNpcs()) {
    const key = extra.actorDoc.name.trim().toLowerCase();
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    npcs.push(extra);
  }

  return npcs;
}

module.exports = buildNpcActors;
