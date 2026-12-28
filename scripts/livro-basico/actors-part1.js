#!/usr/bin/env node
/**
 * Ameaças de PUB-LIVRO-BASICO — Parte 1
 * Capítulo 7: Masmorras + Ermos (PDF pp. 292–299 | Livro impresso pp. 286–293)
 *
 * Contém todos os 29 blocos de estatísticas do trecho:
 *   Masmorras (pp. 286–288): Glop, Rato Gigante, Orc Combatente, Orc Chefe,
 *     Orc Mutante, Aranha Gigante, Gárgula, Guerreiro de Chifres, Mantícora,
 *     Centopeia-dragão, Golem de Ferro.
 *   Ermos (pp. 289–293): Bandido, Chefe Bandido, Guarda de Cidade, Sargento da
 *     Guarda, Lobo, Centauro Combatente, Centauro Xamã, Gnoll Saqueador, Gnoll
 *     Filibusteiro, Gorlogg, Trog, Lobo-das-Cavernas, Cão do Inferno, Grifo,
 *     Basilisco, Ogro, Urso-Coruja, Serpe.
 */

const {
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  npcEquip,
  buildNpcActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildCanonicalBiography
} = require('./helpers');

const AMEACA_ICON = (slug, fallback = ICONS.combate) =>
  safeIcon(`systems/tormenta20/icons/ameacas/${slug}.png`, fallback);

const PODER_AMEACA_ICON = (slug, fallback = ICONS.combate) =>
  safeIcon(`systems/tormenta20/icons/poderes/ameacas/${slug}.webp`, fallback);

const MAGIA_ICON = (slug, fallback = ICONS.magiaPoder) =>
  safeIcon(`systems/tormenta20/icons/magias/${slug}.webp`, fallback);

const bio = ({ nome, citacao, citacaoAutor, observador, descricao, pagina }) =>
  buildCanonicalBiography({
    nome,
    citacao,
    citacaoAutor: citacaoAutor || nome,
    observador: String(observador || '').replace(/\s*—\s*/g, ', '),
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao,
    fonte: `${FONTE_LABEL}, p. ${pagina}`
  });

function buildActorsPart1() {
  return [
    // ═══════════════════════════════════════════════════════════════════════
    // MASMORRAS (PDF pp. 292–294 | impresso pp. 286–288)
    // ═══════════════════════════════════════════════════════════════════════

    // 1. Glop (PDF p. 292 | p. 286)
    buildNpcActor({
      name: 'Glop',
      img: AMEACA_ICON('glop'),
      tokenTexture: T('2mtt/squishyslime.png'),
      nd: '1/4',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'peq',
      deslocamento: '9m (6q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum',
      atributos: { for: 0, des: 0, con: 0, int: -5, sab: -5, car: -5 },
      attributes: { pv: { value: 10, max: 10 }, pm: { value: 0, max: 0 }, defesa: { value: 10 } },
      resistencias: {
        imunidadesDano: ['acido'],
        idiomas: [],
        texto: 'Imunidade a ácido'
      },
      pericias: { inic: 0, perc: 0, fort: 0, refl: 2, vont: -5, luta: 7 },
      biography: bio({
        nome: 'Glop',
        citacao: 'Glop... shhhlllrrp... chiado ácido!',
        observador: 'Nunca subestime uma poça verde que se mexe no corredor. Ela já comeu as botas de três calouros nossos.',
        observadorAutor: 'Grunk Ferroforja',
        observadorCargo: 'Veterano de Masmorras',
        descricao: 'são pequenas gosmas esverdeadas com formato de gota que perambulam silenciosamente pelos corredores úmidos de masmorras e ruínas antigas. Completamente irracionais, não possuem instinto de autopreservação nem território fixo: seu único propósito parece ser alimentar-se, saltando sobre qualquer matéria orgânica disponível e dissolvendo-a lentamente com seus corpos ácidos e corrosivos.',
        pagina: 286
      }),
      items: [
        buildWeaponAttack({
          name: 'Pancada',
          img: PODER_AMEACA_ICON('pancada'),
          dano: '1d4',
          tipoDano: 'impacto',
          danoExtra: '1d4',
          tipoDanoExtra: 'acido',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>A gosma salta sobre a vítima e a envolve em sua massa corrosiva.</p>',
          flavorPhrase: 'Shlurp... sssssss!',
          flavorAction: 'A gota esverdeada arremessa seu corpo gelatinoso e ácido contra o alvo.'
        })
      ]
    }),

    // 2. Rato Gigante (PDF p. 292 | p. 286)
    buildNpcActor({
      name: 'Rato Gigante',
      img: AMEACA_ICON('rato-gigante'),
      tokenTexture: T('2mtt/caverat.png'),
      nd: '1/4',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'peq',
      deslocamento: '12m (8q), escalar 6m (4q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: 'Nenhum',
      atributos: { for: 0, des: 2, con: 1, int: -4, sab: 1, car: -3 },
      attributes: { pv: { value: 3, max: 3 }, pm: { value: 0, max: 0 }, defesa: { value: 12 } },
      resistencias: { idiomas: [] },
      pericias: { inic: 5, perc: 4, fort: 0, refl: 3, vont: -2, luta: 7 },
      biography: bio({
        nome: 'Rato Gigante',
        citacao: 'Squeeek! Krrr-krrr!',
        observador: 'Se você vir um desses no porão da taverna, peça a conta e vá dormir na rua. Onde há um, há dezenas.',
        observadorAutor: 'Milo Pedraverde',
        observadorCargo: 'Batedor Urbano',
        descricao: 'é um roedor de pelagem grossa, olhos vermelhos faiscantes e presas amareladas que pode atingir até um metro de comprimento. Vivendo em bandos vorazes, esses animais adaptam-se a quase qualquer ambiente sombrio e sujo de Arton — pântanos ermos, túneis de esgoto de grandes metrópoles e porões abandonados ou tavernas não muito recomendadas.',
        pagina: 286
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d4+3',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida imunda que transmite doença (veja a habilidade Doença).</p>',
          flavorPhrase: 'Chic-screeech!',
          flavorAction: 'As presas amareladas rasgam a carne em busca de sangue fresco.'
        }),
        buildSpecialPower({
          name: 'Doença',
          img: PODER_AMEACA_ICON('doenca'),
          execucao: 'passive',
          description: '<p>Uma criatura mordida por um rato gigante é exposta à doença infecção do esgoto (veja a página 318 do Livro Básico).</p>',
          flavorPhrase: 'Puah... que podridão é essa nas presas?',
          flavorAction: 'A ferida arde de imediato com a sujeira acumulada nos esgotos.'
        })
      ]
    }),

    // 3. Orc Combatente (PDF p. 292 | p. 286)
    buildNpcActor({
      name: 'Orc Combatente',
      img: AMEACA_ICON('orc'),
      tokenTexture: T('2mtt/orccleric2.png'),
      nd: '1/2',
      tipoMonstro: 'hum',
      raca: 'Humanoide (orc)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Metade',
      equipamento: 'Couro batido, maça.',
      atributos: { for: 4, des: 1, con: 2, int: -1, sab: -1, car: -1 },
      attributes: { pv: { value: 8, max: 8 }, pm: { value: 0, max: 0 }, defesa: { value: 14 } },
      resistencias: { idiomas: ['comum', 'orc'] },
      pericias: { inic: 4, perc: 1, fort: 5, refl: 3, vont: 0, luta: 9 },
      biography: bio({
        nome: 'Orc Combatente',
        citacao: 'Esmaga carne fraca! Tudo meu!',
        observador: 'Eles não conhecem estratégia, mas não precisam disso quando avançam rugindo em bando no escuro.',
        observadorAutor: 'Sargento Varek',
        observadorCargo: 'Milícia de Fronteira',
        descricao: 'é um humanoide monstruoso encontrado em muitos pontos de Arton, em pequenos bandos ou vastas tribos subterrâneas. Selvagens e violentos, lutam com brutalidade e sem qualquer estratégia elaborada, obedecendo aos líderes apenas pela lei da força. Sua maior fraqueza é a sensibilidade à luz, o que os leva a infestar masmorras e cavernas, de onde lançam ataques noturnos contra povoados civilizados.',
        pagina: 286
      }),
      items: [
        buildWeaponAttack({
          name: 'Maça',
          img: ICONS.maca,
          dano: '1d8+7',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Maça de ferro grosseira brandida com brutalidade.</p>',
          flavorPhrase: 'URGH! Quebra osso!',
          flavorAction: 'O orc descarrega um golpe pesado e sem cerimônia com sua maça.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PODER_AMEACA_ICON('sensibilidade-luz'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o orc fica ofuscado.</p>',
          flavorPhrase: 'Argh! Apaga essa tocha maldita!',
          flavorAction: 'A claridade intensa faz o orc semicerrar os olhos em desconforto.'
        }),
        npcEquip('Couro batido', 'leve', {
          def: 3, pen: -1, maxAtr: 4, esp: 1, preco: 35,
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/couro-batido.webp', ICONS.couro),
          desc: '<p>Armadura leve de couro reforçado com rebites metálicos.</p>'
        })
      ]
    }),

    // 4. Orc Chefe (PDF p. 292 | p. 286)
    buildNpcActor({
      name: 'Orc Chefe',
      img: AMEACA_ICON('orc-chefe'),
      tokenTexture: T('2mtt/trollbarbarian1.png'),
      nd: '2',
      tipoMonstro: 'hum',
      raca: 'Humanoide (orc)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      equipamento: 'Gibão de peles, machado de batalha.',
      atributos: { for: 5, des: 2, con: 4, int: 0, sab: 0, car: 0 },
      attributes: { pv: { value: 66, max: 66 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      resistencias: { idiomas: ['comum', 'orc'] },
      pericias: {
        inic: 5, perc: 3, fort: 13, refl: 7, vont: 2, luta: 11, inti: 4, sobr: 5,
        sobr_subt: { label: 'Sobrevivência (subterrâneos)', atributo: 'sab', value: 7, treinado: true }
      },
      biography: bio({
        nome: 'Orc Chefe',
        citacao: 'Quem desafia chefe vira jantar do bando!',
        observador: 'Derrube o grandalhão primeiro. Sem ele berrando ordens, os outros viram covardes em segundos.',
        observadorAutor: 'Grunk Ferroforja',
        observadorCargo: 'Veterano de Masmorras',
        descricao: 'conquista sua posição pela força bruta e mantém a tribo unida por meio do terror. Mais resistente, experiente e feroz que os combatentes comuns, conhece bem os labirintos subterrâneos que habita e lidera saques noturnos com um machado pesado. Em combate, ergue a voz num urro bestial que inflama sua própria selvageria até o último suspiro.',
        pagina: 286
      }),
      items: [
        buildWeaponAttack({
          name: 'Machado de batalha',
          img: ICONS.machado,
          dano: '1d8+12',
          tipoDano: 'corte',
          criticoX: 3,
          skill: 'luta',
          proficiencia: 'marcial',
          description: '<p>Machado de batalha robusto, coberto de cicatrizes de guerra e sangue seco.</p>',
          flavorPhrase: 'RAAARGH! Parte em dois!',
          flavorAction: 'O chefe gira o machado com fúria esmagadora na direção do peito do alvo.'
        }),
        buildSpecialPower({
          name: 'Urro Selvagem',
          img: PODER_AMEACA_ICON('urro-selvagem'),
          execucao: 'move',
          duracao: 'scene',
          description: '<p>O orc chefe recebe +2 em testes de ataque e rolagens de dano corpo a corpo até o final da cena, mas não pode fazer nenhuma ação que exija calma e concentração.</p>',
          flavorPhrase: 'GRAAAAAUUUGHHHH!',
          flavorAction: 'O chefe bate no peito e ruge, entrando em frenesi sanguinário.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PODER_AMEACA_ICON('sensibilidade-luz'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o orc fica ofuscado.</p>',
          flavorPhrase: 'Tsssk! Luz da superfície queima olho!',
          flavorAction: 'O líder orc protege o rosto contra a luminosidade forte.'
        }),
        npcEquip('Gibão de peles', 'leve', {
          def: 4, pen: -3, maxAtr: 4, esp: 2, preco: 25,
          img: ICONS.gibao,
          desc: '<p>Armadura feita de peles grossas e ossos costurados sobre couro.</p>'
        })
      ]
    }),

    // 5. Orc Mutante (PDF p. 292 | p. 286)
    buildNpcActor({
      name: 'Orc Mutante',
      img: AMEACA_ICON('orc-chefe'),
      tokenTexture: T('2mtt/trollbarbarian2.png'),
      nd: '5',
      tipoMonstro: 'hum',
      raca: 'Humanoide (orc)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      equipamento: 'Machado de guerra.',
      atributos: { for: 6, des: 2, con: 4, int: -2, sab: -2, car: -2 },
      attributes: { pv: { value: 55, max: 55 }, pm: { value: 0, max: 0 }, defesa: { value: 22 } },
      resistencias: { idiomas: ['orc'] },
      pericias: { inic: 8, perc: 5, fort: 15, refl: 11, vont: 7, luta: 20 },
      biography: bio({
        nome: 'Orc Mutante',
        citacao: 'Dói... sangra... MATA TUDO!',
        observador: 'Três braços, mandíbula deformada e força de dois bois. O que quer que tenha criado essa coisa merece a fogueira.',
        observadorAutor: 'Irmã Clara de Khalmyr',
        observadorCargo: 'Inquisidora da Ordem',
        descricao: 'é uma aberração brutal nascida de maldições arcanas, experimentos alquímicos ou exposição prolongada a energias corruptoras no fundo das masmorras. Dotado de força prodigiosa e de um terceiro braço degenerado e ganchudo que brota de seu tronco, avança rugindo sem qualquer instinto tático, tentando dilacerar tudo o que se aproxima com o machado e as presas.',
        pagina: 286
      }),
      items: [
        buildWeaponAttack({
          name: 'Machado de guerra',
          img: ICONS.machadoGuerra,
          dano: '1d12+18',
          tipoDano: 'corte',
          criticoX: 3,
          empunhadura: 'duas',
          skill: 'luta',
          proficiencia: 'marcial',
          description: '<p>Grande machado de guerra erguido por braços deformados de força sobre-humana.</p>',
          flavorPhrase: 'KRAAASH! Rasga carne!',
          flavorAction: 'A lâmina pesada desce em arco furioso para partir o inimigo.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d6+18',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida selvagem com mandíbula alargada e presas retorcidas.</p>',
          flavorPhrase: 'CRUNCH-GRRR!',
          flavorAction: 'O mutante projeta a cabeça para cravar as presas na garganta do alvo.'
        }),
        buildSpecialPower({
          name: 'Terceiro Braço',
          img: PODER_AMEACA_ICON('terceiro-braco'),
          execucao: 'free',
          rolls: [{ name: 'Dano Extra', key: 'dano0', type: 'dano', parts: [['1d6+9', 'corte', '']] }],
          description: '<p>Se o orc mutante acerta o ataque de machado de guerra e o ataque de mordida em uma mesma criatura na mesma rodada, ele rasga a vítima com seu terceiro braço degenerado, causando mais 1d6+9 pontos de dano de corte.</p>',
          flavorPhrase: 'Shrrriiip! Mais garras!',
          flavorAction: 'O membro degenerado irrompe pelo flanco para lacerar a vítima imobilizada.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PODER_AMEACA_ICON('sensibilidade-luz'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o orc fica ofuscado.</p>',
          flavorPhrase: 'Grrr! Brilho maldito!',
          flavorAction: 'A luz fere os olhos inchados e deformados do mutante.'
        })
      ]
    }),

    // 6. Aranha Gigante (PDF p. 293 | p. 287)
    buildNpcActor({
      name: 'Aranha Gigante',
      img: AMEACA_ICON('aranha-gigante'),
      tokenTexture: T('2mtt/spiderdemon.png'),
      nd: '2',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'gra',
      deslocamento: '12m (8q), escalar 12m (8q)',
      sentidos: 'visão no escuro',
      tesouro: '1d4 doses de veneno de aranha gigante (CD 17 para extrair, T$ 45 cada dose).',
      atributos: { for: 5, des: 4, con: 1, int: -5, sab: 0, car: -4 },
      attributes: { pv: { value: 77, max: 77 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      resistencias: { idiomas: [] },
      pericias: { inic: 7, perc: 3, fort: 8, refl: 11, vont: 3, luta: 12, furt: 9 },
      biography: bio({
        nome: 'Aranha Gigante',
        citacao: 'Clack-clack-clack... shhh...',
        observador: 'Olhe sempre para o teto antes de entrar numa câmara com fios de seda. Tochas ajudam, mas queimam a vítima junto.',
        observadorAutor: 'Talin, o Rastreador',
        observadorCargo: 'Guia da Guilda',
        descricao: 'é um predador monstruoso do tamanho de um cavalo de guerra, com oito patas articuladas e quelíceras gotejantes de peçonha. Essas criaturas espreitam nas sombras de corredores e tetos altos, tecendo teias quase invisíveis em passagens estreitas ou disparando fios pegajosos contra a presa para imobilizá-la antes de desferir sua picada paralisante e venenosa.',
        pagina: 287
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d6+8',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Picada profunda com quelíceras venenosas (veja a habilidade Veneno).</p>',
          flavorPhrase: 'Chck-ssskkk!',
          flavorAction: 'As quelíceras gigantes mergulham na carne injetando peçonha.'
        }),
        buildSpecialPower({
          name: 'Teia de Aranha',
          img: PODER_AMEACA_ICON('teia'),
          execucao: 'action',
          cd: 18,
          alcance: 'curto',
          area: 'quadrado de 3m de lado (ou armadilha de 6m de lado)',
          resistencia: 'Reflexos CD 18 evita',
          description: '<p>A aranha gigante dispara teia em um quadrado de 3m de lado em alcance curto. Criaturas na área ficam enredadas (Ref CD 18 evita). Uma criatura enredada pode se soltar com uma ação completa e um teste de Força ou Acrobacia (CD 20) ou cortando a teia (cada espaço de 1,5m de teia tem 5 PV e RD 5). Fogo queima a teia em duas rodadas (e liberta as criaturas), mas causa 1d6 pontos de dano de fogo por rodada a todas as criaturas nela. A aranha gigante também pode usar a teia para cobrir uma área quadrada com 6m de lado. Por sua semitransparência, a teia é difícil de ver (Percepção CD 20) até ser tarde demais. Uma criatura que entre na área fica enredada. A aranha pode andar na própria teia sem se enredar e percebe automaticamente (como se tivesse percepção às cegas) qualquer criatura nela.</p>',
          flavorPhrase: 'Fwiiiip-shhh!',
          flavorAction: 'Um leque pegajoso de fios grossos se espalha pelo chão prendendo as presas.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PODER_AMEACA_ICON('veneno'),
          execucao: 'passive',
          cd: 18,
          resistencia: 'Fortitude CD 18 evita',
          description: '<p>Uma criatura atingida pela mordida sofre a condição fraco (Fort CD 18 evita).</p>',
          flavorPhrase: 'Goteja... arde nas veias...',
          flavorAction: 'A peçonha aracnídea entorpece os músculos do ferido.'
        })
      ]
    }),

    // 7. Gárgula (PDF p. 293 | p. 287)
    buildNpcActor({
      name: 'Gárgula',
      img: AMEACA_ICON('gargula'),
      tokenTexture: T('2mtt/gargoyle2.png'),
      nd: '2',
      tipoMonstro: 'con',
      raca: 'Construto',
      tamanho: 'med',
      deslocamento: '12m (8q), voo 18m (12q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      atributos: { for: 6, des: 2, con: 4, int: -2, sab: 1, car: -2 },
      attributes: { pv: { value: 65, max: 65 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      resistencias: {
        ic: ['petrificado'],
        rdGeral: 5,
        idiomas: [],
        texto: 'Imunidade a condição petrificado, redução de dano 5'
      },
      pericias: { inic: 3, perc: 3, fort: 13, refl: 7, vont: 2, luta: 12 },
      biography: bio({
        nome: 'Gárgula',
        citacao: 'Crac... pedra que sangra!',
        observador: 'Em ruínas antigas, desconfie das estátuas feias demais para serem obra de arte. Ainda mais quando mudam de lugar.',
        observadorAutor: 'Corina, Cronista de Valkaria',
        observadorCargo: 'Estudiosa de Arquitetura',
        descricao: 'são predadores furtivos esculpidos em rocha viva que se mantêm completamente imóveis no alto de ruínas, castelos, catedrais e outros prédios abandonados, fingindo ser meras estátuas ornamentais. Pacientes e implacáveis, observam em silêncio até que surja a oportunidade perfeita para abrir as asas de pedra e mergulhar de surpresa com suas garras afiadas sobre os intrusos.',
        pagina: 287
      }),
      items: [
        buildWeaponAttack({
          name: 'Garras',
          img: PODER_AMEACA_ICON('garras'),
          dano: '1d6+6',
          tipoDano: 'corte',
          ataques: 2,
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Dois ataques com garras pesadas de pedra talhada.</p>',
          flavorPhrase: 'Shhhrrk-crac!',
          flavorAction: 'As garras pétreas despencam em rasante dilacerando carne e armadura.'
        }),
        buildSpecialPower({
          name: 'Imobilidade',
          img: PODER_AMEACA_ICON('forma'),
          execucao: 'passive',
          description: '<p>Uma gárgula pode permanecer completamente imóvel. Se ela estiver assim, um personagem deve passar num teste de Percepção (CD 35) para perceber que ela é uma criatura e não uma estátua.</p>',
          flavorPhrase: '...',
          flavorAction: 'O construto petrifica a postura, confundindo-se por completo com a cantaria.'
        })
      ]
    }),

    // 8. Guerreiro de Chifres (PDF p. 293 | p. 287)
    buildNpcActor({
      name: 'Guerreiro de Chifres',
      img: AMEACA_ICON('guerreiro-de-chifres'),
      tokenTexture: T('2mtt/horneddevil.png'),
      nd: '3',
      tipoMonstro: 'esp',
      raca: 'Espírito (abissal)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Padrão',
      equipamento: 'Machado de guerra cruel.',
      atributos: { for: 5, des: 3, con: 4, int: -2, sab: 1, car: -1 },
      attributes: { pv: { value: 100, max: 100 }, pm: { value: 0, max: 0 }, defesa: { value: 21 } },
      resistencias: {
        imunidadesDano: ['acido'],
        icCustom: 'venenos',
        rdGeral: 5,
        danos: { fogo: 10, frio: 10 },
        idiomas: ['abissal'],
        texto: 'Imunidade a ácido e venenos, redução de dano 5, redução de fogo e frio 10'
      },
      pericias: { inic: 6, perc: 3, fort: 13, refl: 11, vont: 9, luta: 14, atle: 8, inti: 4 },
      biography: bio({
        nome: 'Guerreiro de Chifres',
        citacao: 'Seu crânio vai enfeitar minha galhada, mortal!',
        observador: 'Pode até estar entre os demônios mais fracos, mas isso só significa que não vai rir enquanto racha seu escudo no meio.',
        observadorAutor: 'Irmão Mateus de Azgher',
        observadorCargo: 'Paladino Errante',
        descricao: 'é uma entidade maligna de corpo humanoide musculoso e cabeça de bode que invade Arton para corromper, torturar e destruir os mortais. Embora estejam entre os demônios mais fracos dos planos inferiores, ainda são inimigos formidáveis. Podem ser encontrados vagando por masmorras, sozinhos ou em pequenos bandos — às vezes sob o comando de um arcanista sombrio que os convocou a este mundo.',
        pagina: 287
      }),
      items: [
        buildWeaponAttack({
          name: 'Machado de guerra',
          img: ICONS.machadoGuerra,
          dano: '1d12+16',
          tipoDano: 'corte',
          criticoX: 3,
          empunhadura: 'duas',
          skill: 'luta',
          proficiencia: 'marcial',
          description: '<p>Machado de guerra cruel forjado em metal escuro dos planos abissais.</p>',
          flavorPhrase: 'Baaargh! Sente o aço do Abismo!',
          flavorAction: 'O demônio desfere um corte brutal e profano com seu machado cruel.'
        }),
        buildWeaponAttack({
          name: 'Chifres',
          img: PODER_AMEACA_ICON('chifres'),
          dano: '2d6+10',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Chifres curvados de bode utilizados para esmagar oponentes em investida.</p>',
          flavorPhrase: 'CRACK!',
          flavorAction: 'A cabeça de bode baixa de súbito para golpear com os chifres maciços.'
        }),
        buildSpecialPower({
          name: 'Marrada',
          img: PODER_AMEACA_ICON('marrada'),
          execucao: 'full',
          description: '<p>O guerreiro de chifres faz uma investida e ataca com seu machado de guerra e seus chifres. Os dois ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo alvo.</p>',
          flavorPhrase: 'Sai da frente ou morre empalado!',
          flavorAction: 'O demônio dispara em corrida trovejante unindo lâmina e chifres.'
        })
      ]
    }),

    // 9. Mantícora (PDF p. 293 | p. 287)
    buildNpcActor({
      name: 'Mantícora',
      img: AMEACA_ICON('manticora'),
      tokenTexture: T('2mtt/wastelanddragonnel1.png'),
      nd: '6',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'gra',
      deslocamento: '9m (6q), voo 15m (10q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Padrão mais espinhos (CD 21 para extrair; T$ 150 em matéria-prima para flechas superiores).',
      atributos: { for: 7, des: 2, con: 5, int: -2, sab: 1, car: -1 },
      attributes: { pv: { value: 240, max: 240 }, pm: { value: 0, max: 0 }, defesa: { value: 26 } },
      resistencias: { idiomas: ['comum'] },
      pericias: { inic: 7, perc: 8, fort: 18, refl: 7, vont: 12, luta: 18 },
      biography: bio({
        nome: 'Mantícora',
        citacao: 'Corram, pequenos! Meus espinhos adoram alvos em movimento!',
        observador: 'Aquele rosto humano envelhecido sorrindo lá do alto é a coisa mais desconfortável que você vai ver antes da chuva de dardos.',
        observadorAutor: 'Kaelen, o Arqueiro',
        observadorCargo: 'Mercenário do Reinado',
        descricao: 'combina o corpo poderoso de um leão, grandes asas coriáceas de dragão e um rosto humano envelhecido e cruel. Figura entre os monstros mais temíveis que podem ser encontrados dentro de uma masmorra — muitas vezes adotando tais câmaras subterrâneas como seu covil particular, ou sendo encarregada de proteger tesouros e segredos por um mestre ainda mais poderoso.',
        pagina: 287
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d10+12',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida feroz com múltiplas fileiras de presas.</p>',
          flavorPhrase: 'Raaawr-snap!',
          flavorAction: 'As mandíbulas horrendas avançam rasgando carne com fúria leonina.'
        }),
        buildWeaponAttack({
          name: 'Garras',
          img: PODER_AMEACA_ICON('garras'),
          dano: '1d8+12',
          tipoDano: 'corte',
          ataques: 2,
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Dois ataques devastadores com as garras dianteiras.</p>',
          flavorPhrase: 'Shhhrip-shhhrip!',
          flavorAction: 'As patas leoninas golpeiam em sequência veloz e brutal.'
        }),
        buildSpecialPower({
          name: 'Espinhos',
          img: PODER_AMEACA_ICON('espinhos'),
          execucao: 'move',
          cd: 22,
          alcance: 'medio',
          resistencia: 'Reflexos CD 22 reduz à metade',
          rolls: [{ name: 'Dano por Espinho', key: 'dano0', type: 'dano', parts: [['1d8+7', 'perfuracao', '']] }],
          description: '<p>A mantícora dispara 1d4 espinhos de sua cauda. Cada espinho atinge uma criatura em alcance médio, causando 1d8+7 pontos de dano de perfuração (Ref CD 22 reduz à metade). Recarga (movimento).</p>',
          flavorPhrase: 'Thwip-thwip-thwip!',
          flavorAction: 'A cauda chicoteia no ar disparando uma saraivada mortal de espinhos ósseos.'
        })
      ]
    }),

    // 10. Centopeia-dragão (PDF pp. 293–294 | pp. 287–288)
    buildNpcActor({
      name: 'Centopeia-dragão',
      img: AMEACA_ICON('centopeia-dragao'),
      tokenTexture: T('2mtt/chainworm1.png'),
      nd: '7',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'eno',
      deslocamento: '15m (10q), escavar 6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: '2d4 doses de essência abissal (CD 22 para extrair).',
      atributos: { for: 11, des: 3, con: 9, int: -4, sab: 1, car: 0 },
      attributes: { pv: { value: 275, max: 275 }, pm: { value: 0, max: 0 }, defesa: { value: 27 } },
      resistencias: {
        ic: ['caido'],
        danos: { fogo: 10 },
        idiomas: [],
        texto: 'Imunidade a condição caído, redução de fogo 10'
      },
      pericias: { inic: 10, perc: 8, fort: 20, refl: 14, vont: 9, luta: 24 },
      biography: bio({
        nome: 'Centopeia-dragão',
        citacao: 'KRAAAK-FWOOSH! Túnel inteiro queima!',
        observador: 'Quando o chão começar a tremer e o ar ficar com cheiro de forja acesa, corra para a saída — se ainda houver uma.',
        observadorAutor: 'Borin Martelofirme',
        observadorCargo: 'Mestre Minerador de Doherimm',
        descricao: 'é um monstro colossal e incandescente com dez metros de comprimento que avança devorando tudo o que cruza seu caminho. Embora também possa ser encontrada em áreas abertas, revela-se ainda mais mortal dentro de masmorras e túneis subterrâneos estreitos, onde sua bocarra flamejante e seu corpo escaldante preenchem quase toda a passagem sem deixar rota de fuga.',
        pagina: 288
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d8+18',
          tipoDano: 'perfuracao',
          danoExtra: '2d6',
          tipoDanoExtra: 'fogo',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Bocarra imensa e incandescente que perfura e incinera a presa.</p>',
          flavorPhrase: 'CHOMP-SSSS!',
          flavorAction: 'A mandíbula colossal se fecha em chamas sobre o alvo.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PODER_AMEACA_ICON('agarrar'),
          execucao: 'free',
          description: '<p>Quando a centopeia-dragão acerta um ataque de mordida, pode usar a manobra agarrar (teste +29).</p>',
          flavorPhrase: 'Krrrk... presa na fornalha!',
          flavorAction: 'As quelíceras incandescentes travam o inimigo sem deixá-lo recuar.'
        }),
        buildSpecialPower({
          name: 'Aura de Calor',
          img: PODER_AMEACA_ICON('aura-de-calor'),
          execucao: 'passive',
          area: 'raio de 9m',
          rolls: [{ name: 'Dano de Fogo', key: 'dano0', type: 'dano', parts: [['4d6+9', 'fogo', '']] }],
          description: '<p>Quando enfurecida, esta criatura emana um calor intenso. No início de cada turno da centopeia-dragão, todas as criaturas em um raio de 9m sofrem 4d6+9 pontos de dano de fogo.</p>',
          flavorPhrase: 'Fwoooosh... ar em brasa!',
          flavorAction: 'A carapaça incandescente irradia ondas escaldantes pelo corredor inteiro.'
        }),
        buildSpecialPower({
          name: 'Engolir',
          img: PODER_AMEACA_ICON('engolir'),
          execucao: 'action',
          rolls: [
            { name: 'Impacto', key: 'dano0', type: 'dano', parts: [['2d6+18', 'impacto', '']] },
            { name: 'Fogo', key: 'dano1', type: 'dano', parts: [['4d6+9', 'fogo', '']] }
          ],
          description: '<p>Se a centopeia-dragão começar seu turno agarrando uma criatura Média ou menor, poderá fazer um teste de agarrar contra ela. Se vencer, engole a criatura. Uma criatura engolida continua agarrada e sofre 2d6+18 pontos de dano de impacto, mais 4d6+9 pontos de dano de fogo, no início de cada turno da centopeia-dragão. A centopeia-dragão só pode manter uma criatura engolida por vez. Uma criatura engolida pode escapar causando 20 pontos de dano ao estômago da centopeia-dragão (Defesa 10). Isso faz com que a criatura seja regurgitada e fique caída na frente do monstro.</p>',
          flavorPhrase: 'GLUP-CRUNCH!',
          flavorAction: 'A criatura traga a presa inteira para o interior de seu ventre flamejante.'
        })
      ]
    }),

    // 11. Golem de Ferro (PDF p. 294 | p. 288)
    buildNpcActor({
      name: 'Golem de Ferro',
      img: AMEACA_ICON('golem-de-ferro'),
      tokenTexture: T('2mtt/irongolem.png'),
      nd: '10',
      tipoMonstro: 'con',
      raca: 'Construto',
      tamanho: 'gra',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum',
      atributos: { for: 12, des: -1, con: 10, int: -5, sab: 0, car: -5 },
      attributes: { pv: { value: 400, max: 400 }, pm: { value: 0, max: 0 }, defesa: { value: 36 } },
      resistencias: {
        rdGeral: 10,
        idiomas: [],
        texto: 'Redução de dano 10, imunidade a magia (exceto eletricidade e fogo)'
      },
      pericias: { inic: 4, perc: 9, fort: 24, refl: 14, vont: 11, luta: 30 },
      biography: bio({
        nome: 'Golem de Ferro',
        citacao: 'CLANK... CLANK... CLANK...',
        observador: 'Não gaste fogo nessa lata ambulante, a menos que queira curá-lo. Se tiver relâmpagos, use todos e reze.',
        observadorAutor: 'Arquimago Selim',
        observadorCargo: 'Estudioso da Academia Arcana',
        descricao: 'é um construto antigo e sem inteligência real, deixado em ruínas ancestrais e cofres selados para proteger as propriedades de mestres talvez há muito falecidos. Imenso, pesado e quase invulnerável à maioria das armas e magias, representa um dos oponentes mais letais que um grupo de aventureiros pode despertar ao perseguir tesouros esquecidos nas profundezas de uma masmorra.',
        pagina: 288
      }),
      items: [
        buildWeaponAttack({
          name: 'Pancadas',
          img: PODER_AMEACA_ICON('pancada'),
          dano: '2d10+25',
          tipoDano: 'impacto',
          ataques: 2,
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Dois golpes devastadores com punhos maciços de ferro sólido.</p>',
          flavorPhrase: 'BOOOOM-THUD!',
          flavorAction: 'Os punhos de ferro maciço descem como martelos de cerco.'
        }),
        buildSpecialPower({
          name: 'Imunidade a Magia',
          img: PODER_AMEACA_ICON('imunidade-magia'),
          execucao: 'passive',
          description: '<p>O golem de ferro é imune a efeitos mágicos, com as seguintes exceções. Efeitos mágicos de eletricidade deixam o golem de ferro lento por 1d6 rodadas. Efeitos mágicos de fogo removem a condição lento e curam 1 PV para cada 3 pontos de dano que causariam.</p>',
          flavorPhrase: 'Zzzzt... metal inabalável.',
          flavorAction: 'As runas arcanas na armadura absorvem e dissipam a magia comum.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PODER_AMEACA_ICON('sopro-gas'),
          execucao: 'move',
          cd: 30,
          area: 'cubo de 3m de lado',
          resistencia: 'Fortitude CD 30 reduz à metade e evita enjoado',
          rolls: [{ name: 'Perda de PV (Veneno)', key: 'dano0', type: 'dano', parts: [['6d12', 'perda', '']] }],
          description: '<p>O golem de ferro expele uma nuvem de gás venenoso que preenche um cubo de 3m de lado. Criaturas dentro da área perdem 6d12 pontos de vida e ficam enjoadas (Fort CD 30 reduz à metade e evita a condição enjoado). Recarga (movimento), veneno.</p>',
          flavorPhrase: 'HISSSSSSS!',
          flavorAction: 'A grelha no peito do colosso se abre cuspindo uma nuvem tóxica esverdeada.'
        })
      ]
    }),

    // ═══════════════════════════════════════════════════════════════════════
    // ERMOS (PDF pp. 295–299 | impresso pp. 289–293)
    // ═══════════════════════════════════════════════════════════════════════

    // 12. Bandido (PDF p. 295 | p. 289)
    buildNpcActor({
      name: 'Bandido',
      img: AMEACA_ICON('bandido'),
      tokenTexture: T('2mtt/bandit2.png'),
      nd: '1/4',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: '',
      tesouro: 'Metade',
      equipamento: 'Clava.',
      atributos: { for: 1, des: 2, con: 1, int: 0, sab: -1, car: 0 },
      attributes: { pv: { value: 6, max: 6 }, pm: { value: 0, max: 0 }, defesa: { value: 13 } },
      resistencias: { idiomas: ['comum'] },
      pericias: { inic: 4, perc: 1, fort: 1, refl: 3, vont: -1, luta: 7, furt: 5 },
      biography: bio({
        nome: 'Bandido',
        citacao: 'Passa a bolsa e ninguém sai com a cabeça aberta!',
        observador: 'Um sozinho foge com um grito alto. Dez deles atrás dos arbustos já mudam a conversa.',
        observadorAutor: 'Darius, Mercador de Deheon',
        observadorCargo: 'Condutor de Caravanas',
        descricao: 'opera em estradas desertas e atalhos pouco vigiados além das muralhas das cidades do Reinado, emboscando viajantes e carroças lentas. Individualmente, não representam ameaça séria para heróis aventureiros experientes, mas quando se reúnem em grande número e aproveitam o fator surpresa, podem se tornar um perigo real para qualquer comitiva.',
        pagina: 289
      }),
      items: [
        buildWeaponAttack({
          name: 'Clava',
          img: ICONS.clava,
          dano: '1d6+3',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Porrete tosco de madeira pesada usado para derrubar viajantes desprevenidos.</p>',
          flavorPhrase: 'A bolsa ou o pescoço!',
          flavorAction: 'O salteador salta do mato desferindo uma paulada traiçoeira.'
        })
      ]
    }),

    // 13. Chefe Bandido (PDF p. 295 | p. 289)
    buildNpcActor({
      name: 'Chefe Bandido',
      img: AMEACA_ICON('chefe-bandido'),
      tokenTexture: T('2mtt/banditleader1.png'),
      nd: '1',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: '',
      tesouro: 'Padrão',
      equipamento: 'Adaga, espada curta.',
      atributos: { for: 3, des: 2, con: 2, int: 0, sab: 0, car: 1 },
      attributes: { pv: { value: 30, max: 30 }, pm: { value: 0, max: 0 }, defesa: { value: 16 } },
      resistencias: { idiomas: ['comum'] },
      pericias: { inic: 4, perc: 2, fort: 5, refl: 8, vont: 3, luta: 9, pont: 7, furt: 7, inti: 6 },
      biography: bio({
        nome: 'Chefe Bandido',
        citacao: 'Bonita armadura, viajante. Vai ficar ótima nos meus ombros.',
        observador: 'Cuidado com o sorriso educado do líder: enquanto ele conversa pela frente, a adaga já procura suas costelas.',
        observadorAutor: 'Sargento Varek',
        observadorCargo: 'Milícia de Fronteira',
        descricao: 'comanda quadrilhas de salteadores nas rotas comerciais do Reinado, organizando emboscadas bem planejadas e cobrando pedágios ilegais de viajantes solitários. Mais astuto, ágil e perigoso que seus capangas comuns, prefere lutar sujo — cercando a vítima para desferir golpes precisos pelas costas antes de fugir caso a luta vire contra o bando.',
        pagina: 289
      }),
      items: [
        buildWeaponAttack({
          name: 'Espada curta',
          img: ICONS.espadaCurta,
          dano: '1d6+5',
          tipoDano: 'perfuracao',
          criticoM: 19,
          skill: 'luta',
          proficiencia: 'marcial',
          description: '<p>Lâmina ágil e bem cuidada, ideal para estocadas traiçoeiras.</p>',
          flavorPhrase: 'Nada pessoal, só negócios!',
          flavorAction: 'O chefe avança numa finta rápida buscando uma brecha fatal.'
        }),
        buildWeaponAttack({
          name: 'Adaga',
          img: ICONS.adaga,
          dano: '1d4+3',
          tipoDano: 'perfuracao',
          criticoM: 19,
          alcance: 'curto',
          proposito: 'arremesso',
          skill: 'pont',
          proficiencia: 'simples',
          description: '<p>Adaga equilibrada para arremessos rápidos em curta distância.</p>',
          flavorPhrase: 'Shhhink!',
          flavorAction: 'Uma lâmina oculta gira pelo ar direto na direção do alvo.'
        }),
        buildSpecialPower({
          name: 'Ataque Furtivo',
          img: PODER_AMEACA_ICON('ataque-furtivo'),
          execucao: 'passive',
          rolls: [{ name: 'Dano Furtivo', key: 'dano0', type: 'dano', parts: [['2d6', 'perfuracao', '']] }],
          description: '<p>Uma vez por rodada, o chefe bandido causa +2d6 pontos de dano com ataques corpo a corpo, ou à distância em alcance curto, contra alvos desprevenidos ou que esteja flanqueando.</p>',
          flavorPhrase: 'Olha pro outro lado!',
          flavorAction: 'O bandido aproveita a distração para atingir um ponto vital desprotegido.'
        })
      ]
    }),

    // 14. Guarda de Cidade (PDF p. 295 | p. 289)
    buildNpcActor({
      name: 'Guarda de Cidade',
      img: AMEACA_ICON('guarda-de-cidade'),
      tokenTexture: T('2mtt/townguard.png'),
      nd: '1/2',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: '',
      tesouro: 'Nenhum',
      equipamento: 'Apito, couro batido, maça.',
      atributos: { for: 2, des: 1, con: 2, int: 0, sab: 0, car: 0 },
      attributes: { pv: { value: 8, max: 8 }, pm: { value: 0, max: 0 }, defesa: { value: 15 } },
      resistencias: { idiomas: ['comum'] },
      pericias: { inic: 4, perc: 3, fort: 5, refl: 2, vont: 1, luta: 7, atle: 5 },
      biography: bio({
        nome: 'Guarda de Cidade',
        citacao: 'Alto lá! Mãos onde eu possa ver, em nome da lei!',
        observador: 'Por favor, não espanquem os guardas. Eles só ganham alguns tibares por semana e têm um apito muito chato.',
        observadorAutor: 'Corina, Cronista de Valkaria',
        observadorCargo: 'Escrivã Cívica',
        descricao: 'mantém a ordem e a civilização nas ruas de cidades e vilas, patrulhando estradas movimentadas ou guarnecendo pequenos postos de fronteira. Treinado para conter arruaceiros e chamar reforços rapidamente com seu apito metálico, costuma enfrentar bandidos e encrenqueiros — embora aventureiros que operem à margem da lei também acabem cruzando seu caminho.',
        pagina: 289
      }),
      items: [
        buildWeaponAttack({
          name: 'Maça',
          img: ICONS.maca,
          dano: '1d8+5',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Maça regulamentar usada para imobilizar infratores.</p>',
          flavorPhrase: 'Largue essa arma agora!',
          flavorAction: 'O guarda ergue a maça firme, cumprindo seu dever na patrulha.'
        }),
        npcEquip('Apito', 'geral', {
          esp: 0.5, preco: 0.1,
          img: safeIcon('systems/tormenta20/icons/itens/gerais/apito.webp', ICONS.ferramenta),
          desc: '<p>Apito metálico de patrulha utilizado para alertar outros guardas nas proximidades.</p>',
          slotType: 'hand'
        }),
        npcEquip('Couro batido', 'leve', {
          def: 3, pen: -1, maxAtr: 4, esp: 1, preco: 35,
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/couro-batido.webp', ICONS.couro),
          desc: '<p>Armadura leve regulamentar de couro reforçado.</p>'
        })
      ]
    }),

    // 15. Sargento da Guarda (PDF p. 295 | p. 289)
    buildNpcActor({
      name: 'Sargento da Guarda',
      img: AMEACA_ICON('sargento-da-guarda'),
      tokenTexture: T('2mtt/guardofficer.png'),
      nd: '1',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: '',
      tesouro: 'Metade',
      equipamento: 'Apito, besta leve, cota de malha, maça, virotes x20.',
      atributos: { for: 3, des: 1, con: 2, int: 0, sab: 0, car: 1 },
      attributes: { pv: { value: 28, max: 28 }, pm: { value: 0, max: 0 }, defesa: { value: 17 } },
      resistencias: { idiomas: ['comum'] },
      pericias: { inic: 5, perc: 4, fort: 9, refl: 4, vont: 3, luta: 10, pont: 9, atle: 7, intu: 4 },
      biography: bio({
        nome: 'Sargento da Guarda',
        citacao: 'Formação! Cerquem os suspeitos e não deixem ninguém passar!',
        observador: 'Um guarda assusta pela lei; um sargento assusta porque já sobreviveu a vinte anos dessa mesma lei nas ruas.',
        observadorAutor: 'Milo Pedraverde',
        observadorCargo: 'Batedor Urbano',
        descricao: 'é um oficial veterano responsável por liderar esquadrões de milícia em cidades, estradas vigiadas e fortes de fronteira. Vestindo cota de malha pesada e carregando tanto maça quanto besta leve, coordena seus subordinados sob pressão por meio de ordens firmes e diretas, transformando patrulheiros comuns em uma força disciplinada.',
        pagina: 289
      }),
      items: [
        buildWeaponAttack({
          name: 'Maça',
          img: ICONS.maca,
          dano: '1d8+10',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Maça pesada de serviço empunhada com técnica veterana.</p>',
          flavorPhrase: 'Renda-se pela autoridade do Reinado!',
          flavorAction: 'O sargento avança com golpe preciso para desarmar ou derrubar o alvo.'
        }),
        buildWeaponAttack({
          name: 'Besta leve',
          img: ICONS.bestaLeve,
          dano: '1d8+5',
          tipoDano: 'perfuracao',
          criticoM: 19,
          alcance: 'medio',
          proposito: 'disparo',
          skill: 'pont',
          proficiencia: 'simples',
          description: '<p>Besta leve regulamentar carregada com virotes de aço.</p>',
          flavorPhrase: 'Twang! Fogo à vontade!',
          flavorAction: 'O virote parte certeiro da mira firme do oficial.'
        }),
        buildSpecialPower({
          name: 'Ordens',
          img: PODER_AMEACA_ICON('comandar'),
          execucao: 'move',
          alcance: 'medio',
          duracao: 'scene',
          description: '<p>O sargento grita ordens para seus aliados em alcance médio. Eles recebem +2 em testes de perícia até o fim da cena.</p>',
          flavorPhrase: 'Segurem a linha! Avancem juntos!',
          flavorAction: 'O comando firme reacende a disciplina e o foco de toda a patrulha.'
        }),
        npcEquip('Apito', 'geral', {
          esp: 0.5, preco: 0.1,
          img: safeIcon('systems/tormenta20/icons/itens/gerais/apito.webp', ICONS.ferramenta),
          desc: '<p>Apito metálico de comando para convocar reforços.</p>',
          slotType: 'hand'
        }),
        npcEquip('Cota de malha', 'pesada', {
          def: 6, pen: -2, maxAtr: 2, esp: 4, preco: 150,
          img: ICONS.cota,
          desc: '<p>Armadura pesada de anéis metálicos entrelaçados.</p>'
        }),
        npcEquip('Virotes', 'geral', {
          qtd: 20, esp: 1, preco: 2,
          img: ICONS.virotes,
          desc: '<p>Conjunto com 20 virotes para besta leve.</p>',
          slotType: 'hand'
        })
      ]
    }),

    // 16. Lobo (PDF p. 296 | p. 290)
    buildNpcActor({
      name: 'Lobo',
      img: AMEACA_ICON('lobo'),
      tokenTexture: T('2mtt/wolf.png'),
      nd: '1/2',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'med',
      deslocamento: '15m (10q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: 'Nenhum',
      atributos: { for: 3, des: 3, con: 3, int: -4, sab: 2, car: -2 },
      attributes: { pv: { value: 14, max: 14 }, pm: { value: 0, max: 0 }, defesa: { value: 14 } },
      resistencias: { idiomas: [] },
      pericias: { inic: 5, perc: 6, fort: 6, refl: 3, vont: 1, luta: 7, sobr: 6 },
      biography: bio({
        nome: 'Lobo',
        citacao: 'Auuuuuu!',
        observador: 'Quando ouvir uivos próximos da fogueira, fique de costas para a árvore mais grossa e mantenha um tição aceso.',
        observadorAutor: 'Talin, o Rastreador',
        observadorCargo: 'Guia da Guilda',
        descricao: 'é um predador primordial que vive em alcateias lideradas pelo macho mais forte — o alfa, que conduz o bando nas caçadas por planícies, florestas e montanhas. Atacam mordendo as pernas da vítima para derrubá-la no chão: sua tática favorita consiste em enviar alguns indivíduos para distrair pela frente enquanto os demais circulam e investem pelas costas.',
        pagina: 290
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d6+5',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida veloz dirigida aos tendões e pernas da presa.</p>',
          flavorPhrase: 'Grrr-snap!',
          flavorAction: 'O lobo salta rente ao chão tentando cravar as presas na perna do alvo.'
        }),
        buildSpecialPower({
          name: 'Derrubar',
          img: PODER_AMEACA_ICON('derrubar'),
          execucao: 'free',
          description: '<p>Se o lobo acerta um ataque de mordida, pode fazer a manobra derrubar (teste +7).</p>',
          flavorPhrase: 'Arf-tranco!',
          flavorAction: 'A fera puxa com força para levar a vítima ao chão.'
        }),
        buildSpecialPower({
          name: 'Táticas de Alcateia',
          img: PODER_AMEACA_ICON('taticas-alcateia'),
          execucao: 'passive',
          description: '<p>Quando flanqueia um inimigo, o lobo recebe +2 no teste de ataque e na rolagem de dano (além do bônus normal por flanquear, para um total de +4 no ataque e +2 no dano).</p>',
          flavorPhrase: 'Snarl!',
          flavorAction: 'A coordenação do bando transforma cada abertura em bote mortal.'
        }),
        buildSpecialPower({
          name: 'Montaria (Lobo)',
          img: ICONS.animal,
          execucao: 'passive',
          description: '<p>Um lobo adestrado (tamanho Médio) pode ser usado como parceiro montaria seguindo as estatísticas de <em>Montaria: Lobo-das-Cavernas</em> (p. 262): Iniciante (deslocamento 12m + ação de movimento extra), Veterano (deslocamento 15m + ação de movimento extra + 1d8 dano corpo a corpo 1×/rodada), Mestre (como Veterano + derrubar livre 1×/rodada ao acertar).</p>',
          flavorPhrase: 'O lobo abaixa os ombros para aceitar a sela.',
          flavorAction: 'Domesticado desde filhote, o predador acompanha o passo do cavaleiro como montaria veloz.'
        })
      ]
    }),

    // 17. Centauro Combatente (PDF p. 296 | p. 290)
    buildNpcActor({
      name: 'Centauro Combatente',
      img: AMEACA_ICON('centauro-combatente'),
      tokenTexture: T('2mtt/centaurranger2.png'),
      nd: '1',
      tipoMonstro: 'hum',
      raca: 'Humanoide (centauro)',
      tamanho: 'gra',
      deslocamento: '12m (8q)',
      sentidos: '',
      tesouro: 'Metade',
      equipamento: 'Arco longo aumentado, flechas x20, tacape aumentado.',
      atributos: { for: 5, des: 2, con: 3, int: -2, sab: 1, car: -2 },
      attributes: { pv: { value: 35, max: 35 }, pm: { value: 0, max: 0 }, defesa: { value: 16 } },
      resistencias: { idiomas: ['comum', 'silvestre'] },
      pericias: { inic: 3, perc: 3, fort: 9, refl: 2, vont: 5, luta: 9, pont: 7, sobr: 5 },
      biography: bio({
        nome: 'Centauro Combatente',
        citacao: 'Estas planícies pertencem aos filhos de Allihanna. Dê meia-volta!',
        observador: 'Fique longe do galope em campo aberto — e se a situação apertar, procure uma ladeira bem íngreme.',
        observadorAutor: 'Kaelen, o Arqueiro',
        observadorCargo: 'Mercenário do Reinado',
        descricao: 'pertence ao povo equino recluso, desconfiado e fortemente territorial que percorre as planícies de Arton em pequenos bandos, prestando reverência a Allihanna. Diante de viajantes, seu comportamento é imprevisível: podem afastar-se com cautela, questioná-los com animosidade aberta ou mesmo disparar flechas e avançar a galope sem qualquer provocação.',
        pagina: 290
      }),
      items: [
        buildWeaponAttack({
          name: 'Tacape',
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/tacape.webp', ICONS.clava),
          dano: '1d12+5',
          tipoDano: 'impacto',
          size: 'aumentado',
          empunhadura: 'duas',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Tacape aumentado brandido com todo o impulso do galope equino.</p>',
          flavorPhrase: 'Fora das nossas terras!',
          flavorAction: 'O centauro ergue o tacape pesado aproveitando o embalo das patas.'
        }),
        buildWeaponAttack({
          name: 'Cascos',
          img: PODER_AMEACA_ICON('cascos'),
          dano: '1d8+5',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Coice ou pisão brutal com os cascos dianteiros.</p>',
          flavorPhrase: 'Clop-CRACK!',
          flavorAction: 'Os cascos golpeiam o solo e atingem quem ousa aproximar-se.'
        }),
        buildWeaponAttack({
          name: 'Arco longo',
          img: ICONS.arcoLongo,
          dano: '1d10+5',
          tipoDano: 'perfuracao',
          criticoX: 3,
          alcance: 'medio',
          proposito: 'disparo',
          size: 'aumentado',
          skill: 'pont',
          proficiencia: 'marcial',
          description: '<p>Arco longo aumentado de madeira curva, disparado em movimento.</p>',
          flavorPhrase: 'Twang! Flecha no alvo!',
          flavorAction: 'Uma flecha pesada assobia pelo campo aberto.'
        }),
        buildSpecialPower({
          name: 'Investida Poderosa',
          img: PODER_AMEACA_ICON('investida'),
          execucao: 'passive',
          rolls: [{ name: 'Dano Extra', key: 'dano0', type: 'dano', parts: [['1d12', 'impacto', '']] }],
          description: '<p>Quando faz uma investida com seu tacape, o centauro causa +1d12 pontos de dano.</p>',
          flavorPhrase: 'Trovejam os cascos!',
          flavorAction: 'A carga a galope multiplica o impacto do tacape.'
        }),
        buildSpecialPower({
          name: 'Medo de Altura',
          img: PODER_AMEACA_ICON('medo-de-altura'),
          execucao: 'passive',
          description: '<p>Se estiver adjacente a uma queda de 3m ou mais de altura, o centauro fica abalado.</p>',
          flavorPhrase: 'Afastem-se da borda... agora!',
          flavorAction: 'O abismo faz o povo equino recuar instintivamente.'
        }),
        npcEquip('Flechas', 'geral', {
          qtd: 20, esp: 1, preco: 1,
          img: ICONS.flechas,
          desc: '<p>Aljava com 20 flechas aumentadas.</p>',
          slotType: 'hand'
        })
      ]
    }),

    // 18. Centauro Xamã (PDF p. 296 | p. 290)
    buildNpcActor({
      name: 'Centauro Xamã',
      img: AMEACA_ICON('centauro-xama'),
      tokenTexture: T('2mtt/centaurcleric1.png'),
      nd: '3',
      cd: 17,
      tipoMonstro: 'hum',
      raca: 'Humanoide (centauro)',
      tamanho: 'gra',
      deslocamento: '12m (8q)',
      sentidos: '',
      tesouro: 'Metade',
      equipamento: 'Bordão aumentado, símbolo sagrado de Allihanna.',
      atributos: { for: 4, des: 1, con: 3, int: -1, sab: 4, car: 0 },
      attributes: { pv: { value: 35, max: 35 }, pm: { value: 20, max: 20 }, defesa: { value: 21 } },
      resistencias: { idiomas: ['comum', 'silvestre'] },
      pericias: { inic: 4, perc: 8, fort: 9, refl: 4, vont: 15, luta: 11, reli: 8, sobr: 10 },
      biography: bio({
        nome: 'Centauro Xamã',
        citacao: 'As raízes e os ventos nos avisaram de sua chegada, forasteiro.',
        observador: 'Respeite os velhos sábios da pradaria. Se irritar um deles, até o capim sob suas botas vai tentar segurar você.',
        observadorAutor: 'Irmã Clara de Khalmyr',
        observadorCargo: 'Cronista de Cultos',
        descricao: 'atua como guia espiritual e líder respeitado de seu bando de centauros. Devotado a Allihanna, conversa constantemente com os animais das planícies e canaliza a fúria e a graça da natureza como um clérigo, reforçando seu bordão em combate, enredando invasores com vegetação viva e curando os ferimentos de seus aliados.',
        pagina: 290
      }),
      items: [
        buildWeaponAttack({
          name: 'Bordão',
          img: ICONS.bordao,
          dano: '1d8+4',
          tipoDano: 'impacto',
          empunhadura: 'duas',
          size: 'aumentado',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Bordão aumentado entalhado com símbolos druídicos de Allihanna.</p>',
          flavorPhrase: 'A madeira da mãe mata!',
          flavorAction: 'O xamã gira o bordão sagrado num arco amplo e preciso.'
        }),
        buildWeaponAttack({
          name: 'Cascos',
          img: PODER_AMEACA_ICON('cascos'),
          dano: '1d8+4',
          tipoDano: 'impacto',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Golpe contundente com os cascos dianteiros.</p>',
          flavorPhrase: 'Clop-BUM!',
          flavorAction: 'O centauro empina e desfere um golpe firme com os cascos.'
        }),
        buildSpecialPower({
          name: 'Magias',
          img: PODER_AMEACA_ICON('magias'),
          execucao: 'passive',
          cd: 17,
          description: '<p>O centauro xamã lança magias como um clérigo de Allihanna de 3º nível (CD 17).</p>',
          flavorPhrase: 'Que Allihanna responda ao meu chamado!',
          flavorAction: 'O xamã ergue seu símbolo sagrado enquanto entoa preces antigas.'
        }),
        buildSpellItem({
          name: 'Armamento da Natureza',
          img: MAGIA_ICON('armamento-da-natureza'),
          circulo: 1,
          tipo: 'div',
          escola: 'tra',
          execucao: 'move',
          custoPM: 3,
          alcance: 'pessoal',
          alvo: '1 arma',
          duracao: 'scene',
          description: '<p>Uma das armas do xamã se torna mágica e seu dano aumenta em um passo (de 1d8 para 1d10).</p>',
          flavorPhrase: 'Folhas e espinhos fortalecem a madeira!',
          flavorAction: 'O bordão ganha brilho esverdeado e peso descomunal.'
        }),
        buildSpellItem({
          name: 'Controlar Plantas',
          img: MAGIA_ICON('controlar-plantas'),
          circulo: 1,
          tipo: 'div',
          escola: 'tra',
          execucao: 'action',
          custoPM: 2,
          alcance: 'curto',
          area: 'quadrado de 9m de lado',
          duracao: 'scene',
          resistencia: 'Reflexos anula',
          description: '<p>Uma área quadrada de 9m de lado de vegetação em alcance curto se torna terreno difícil. Criaturas na área quando a magia é lançada ou no início de seus próprios turnos ficam enredadas e imóveis (Fortitude evita). Uma vítima pode se libertar com uma ação padrão e um teste de Acrobacia ou Atletismo.</p>',
          flavorPhrase: 'Desperte, mata! Prenda os invasores!',
          flavorAction: 'Cipós e ervas crescem abruptamente agarrando os pés de todos na área.'
        }),
        buildSpellItem({
          name: 'Curar Ferimentos',
          img: MAGIA_ICON('curar-ferimentos'),
          circulo: 1,
          tipo: 'div',
          escola: 'evo',
          execucao: 'action',
          custoPM: 3,
          alcance: 'toque',
          alvo: '1 criatura',
          duracao: 'inst',
          formulaCura: '4d8+4',
          description: '<p>Uma criatura adjacente cura 4d8+4 PV.</p>',
          flavorPhrase: 'Que a seiva da terra feche esta chaga!',
          flavorAction: 'Uma luz verde suave envolve as feridas do aliado.'
        }),
        buildSpecialPower({
          name: 'Medo de Altura',
          img: PODER_AMEACA_ICON('medo-de-altura'),
          execucao: 'passive',
          description: '<p>Se estiver adjacente a uma queda de 3m ou mais de altura, o centauro fica abalado.</p>',
          flavorPhrase: 'Este lugar é alto demais...',
          flavorAction: 'O xamã mantém distância cautelosa do precipício.'
        }),
        buildSpecialPower({
          name: 'Voz da Natureza',
          img: PODER_AMEACA_ICON('voz-da-natureza'),
          execucao: 'passive',
          description: '<p>O centauro está sempre sob efeito da magia Voz Divina, apenas para falar com animais.</p>',
          flavorPhrase: 'Ouçam as aves... elas tudo veem.',
          flavorAction: 'O xamã compreende naturalmente chamados e murmúrios das feras.'
        }),
        npcEquip('Símbolo sagrado de Allihanna', 'esoterico', {
          esp: 0.5, preco: 5,
          img: ICONS.simbolo,
          desc: '<p>Amuleto natural entalhado com o símbolo da Deusa da Natureza.</p>',
          slotType: 'hand'
        })
      ]
    }),

    // 19. Gnoll Saqueador (PDF p. 296 | p. 290)
    buildNpcActor({
      name: 'Gnoll Saqueador',
      img: AMEACA_ICON('gnoll'),
      tokenTexture: T('2mtt/thornjackal1.png'),
      nd: '1',
      tipoMonstro: 'hum',
      raca: 'Humanoide (gnoll)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'faro',
      tesouro: 'Metade',
      equipamento: 'Arco curto, flechas x20, lança.',
      atributos: { for: 3, des: 2, con: 3, int: -2, sab: 1, car: -1 },
      attributes: { pv: { value: 15, max: 15 }, pm: { value: 0, max: 0 }, defesa: { value: 15 } },
      resistencias: { idiomas: ['comum', 'gnoll'] },
      pericias: { inic: 5, perc: 4, fort: 7, refl: 7, vont: 1, luta: 10, pont: 9 },
      biography: bio({
        nome: 'Gnoll Saqueador',
        citacao: 'He-he-he! Se render logo, ninguém perde o braço!',
        observador: 'Não se assuste com a risada irritante. Em desvantagem, é o povo mais educado na hora de levantar as mãos.',
        observadorAutor: 'Darius, Mercador de Deheon',
        observadorCargo: 'Condutor de Caravanas',
        descricao: 'integra o estridente povo-hiena, célebre por preparar emboscadas em beira de estrada. Preguiçosos e covardes, lutam apenas quando estão em vantagem numérica, fugindo ou rendendo-se assim que a situação muda. Sua cultura encara a rendição como ato de honra e bravura: sempre aceitam a rendição de um inimigo e esperam receber o mesmo tratamento em retorno.',
        pagina: 290
      }),
      items: [
        buildWeaponAttack({
          name: 'Lança',
          img: ICONS.lanca,
          dano: '1d6+4',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Lança rústica usada em emboscadas e ataques oportunistas.</p>',
          flavorPhrase: 'He-he! Passa a carga!',
          flavorAction: 'O gnoll avança rindo e estoca com a ponta de ferro.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d6+4',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida potente típica do povo-hiena.</p>',
          flavorPhrase: 'Snap-hihihi!',
          flavorAction: 'As mandíbulas fortes buscam o braço ou a garganta do alvo.'
        }),
        buildWeaponAttack({
          name: 'Arco curto',
          img: ICONS.arcoCurto,
          dano: '1d6+3',
          tipoDano: 'perfuracao',
          criticoX: 3,
          alcance: 'curto',
          proposito: 'disparo',
          skill: 'pont',
          proficiencia: 'simples',
          description: '<p>Arco curto rústico para disparos de emboscada.</p>',
          flavorPhrase: 'Fiiu! Acertei?',
          flavorAction: 'Uma flecha parte do matagal acompanhada de risadas estridentes.'
        }),
        npcEquip('Flechas', 'geral', {
          qtd: 20, esp: 1, preco: 1,
          img: ICONS.flechas,
          desc: '<p>Aljava com 20 flechas.</p>',
          slotType: 'hand'
        })
      ]
    }),

    // 20. Gnoll Filibusteiro (PDF p. 297 | p. 291)
    buildNpcActor({
      name: 'Gnoll Filibusteiro',
      img: AMEACA_ICON('gnoll-filibusteiro'),
      tokenTexture: T('2mtt/wolfshifter.png'),
      nd: '2',
      tipoMonstro: 'hum',
      raca: 'Humanoide (gnoll)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'faro',
      tesouro: 'Padrão',
      equipamento: 'Balas x20, espada curta, mosquete.',
      atributos: { for: 3, des: 4, con: 3, int: -1, sab: 2, car: -1 },
      attributes: { pv: { value: 60, max: 60 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      resistencias: { idiomas: ['comum', 'gnoll'] },
      pericias: { inic: 9, perc: 4, fort: 7, refl: 11, vont: 4, luta: 11, pont: 12 },
      biography: bio({
        nome: 'Gnoll Filibusteiro',
        citacao: 'BOOM! Hahaha! Adoro cheiro de pólvora!',
        observador: 'Quando um gnoll aprende a mexer com pólvora e chumbo, fica o dobro mais perigoso — e dez vezes mais barulhento.',
        observadorAutor: 'Capitão Balthazar',
        observadorCargo: 'Corsário do Mar Negro',
        descricao: 'é um membro mais civilizado e ousado do povo-hiena, que desenvolveu verdadeiro fascínio por armas de fogo. Combinando a astúcia oportunista de sua espécie com um mosquete recarregado em velocidade impressionante e uma espada curta à mão, lidera bandos de salteadores e tripulações de pilhagem que adoram abrir vantagem com um estrondo ensurdecedor.',
        pagina: 291
      }),
      items: [
        buildWeaponAttack({
          name: 'Espada curta',
          img: ICONS.espadaCurta,
          dano: '1d6+4',
          tipoDano: 'perfuracao',
          criticoM: 19,
          skill: 'luta',
          proficiencia: 'marcial',
          description: '<p>Lâmina ágil mantida na cintura para quando o inimigo sobrevive ao tiro.</p>',
          flavorPhrase: 'He-he! Chegou perto demais!',
          flavorAction: 'O gnoll saca a lâmina com um giro rápido e estoca.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d6+4',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida traiçoeira no corpo a corpo.</p>',
          flavorPhrase: 'Grrr-snap!',
          flavorAction: 'A mandíbula arreganhada fecha-se num bote rápido.'
        }),
        buildWeaponAttack({
          name: 'Mosquete',
          img: ICONS.mosquete,
          dano: '2d8+9',
          tipoDano: 'perfuracao',
          criticoM: 19,
          criticoX: 3,
          alcance: 'medio',
          proposito: 'disparo',
          skill: 'pont',
          proficiencia: 'exotica',
          description: '<p>Mosquete barulhento e devastador mantido com zelo pelo filibusteiro.</p>',
          flavorPhrase: 'KABOOM! Toma chumbo!',
          flavorAction: 'O clarão de pólvora rasga a fumaça com um disparo ensurdecedor.'
        }),
        buildSpecialPower({
          name: 'Recarga Rápida',
          img: ICONS.combate,
          execucao: 'passive',
          description: '<p>O gnoll filibusteiro pode recarregar seu mosquete como uma ação de movimento.</p>',
          flavorPhrase: 'Clack-soc-pronto!',
          flavorAction: 'Dedos ágeis medem a pólvora e preparam o próximo disparo em segundos.'
        }),
        npcEquip('Balas', 'geral', {
          qtd: 20, esp: 1, preco: 20,
          img: ICONS.balas,
          desc: '<p>Bolsa com 20 balas de chumbo e pólvora para mosquete.</p>',
          slotType: 'hand'
        })
      ]
    }),

    // 21. Gorlogg (PDF p. 297 | p. 291)
    buildNpcActor({
      name: 'Gorlogg',
      img: AMEACA_ICON('lobo-crocodilo'),
      tokenTexture: T('2mtt/moorbounder.png'),
      nd: '1',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'gra',
      deslocamento: '12m (8q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Nenhum',
      atributos: { for: 5, des: 2, con: 5, int: -4, sab: 1, car: -2 },
      attributes: { pv: { value: 36, max: 36 }, pm: { value: 0, max: 0 }, defesa: { value: 16 } },
      resistencias: { idiomas: [] },
      pericias: { inic: 4, perc: 3, fort: 8, refl: 5, vont: 3, luta: 9, atle: 9 },
      biography: bio({
        nome: 'Gorlogg',
        citacao: 'KRRROOOAGH!',
        observador: 'Montar num desses é como tentar cavalgar um machado com fome. Mas eu ainda queria um.',
        observadorAutor: 'Grunk Ferroforja',
        observadorCargo: 'Veterano de Masmorras',
        descricao: 'é uma fera primitiva que lembra uma combinação temível de lobo e crocodilo, dotada de mandíbulas capazes de destroçar ossos facilmente. Originalmente nativos do mundo perdido de Galrasia, começaram a ser capturados e trazidos ao Reinado como bestas de guerra; muitos fugiram e retornaram à vida selvagem, formando bandos ameaçadores, embora ainda sejam cobiçados como montarias por aventureiros valorosos ou imprudentes.',
        pagina: 291
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d6+8',
          tipoDano: 'perfuracao',
          criticoX: 3,
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mandíbulas crocodilianas capazes de estraçalhar armaduras e ossos.</p>',
          flavorPhrase: 'CHOMP-CRACK!',
          flavorAction: 'A bocarra colossal se fecha com pressão esmagadora.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PODER_AMEACA_ICON('agarrar'),
          execucao: 'free',
          description: '<p>Se o gorlogg acerta um ataque de mordida, pode usar a manobra agarrar (teste +13).</p>',
          flavorPhrase: 'Grrr... não solta!',
          flavorAction: 'Os dentes cravados impedem a presa de escapar da fera.'
        }),
        buildSpecialPower({
          name: 'Montaria (Gorlogg)',
          img: ICONS.animal,
          execucao: 'passive',
          description: '<p>Esta besta primitiva (tamanho Grande) é usada como parceiro montaria pelos mais selvagens (veja poder independente <em>Montaria: Gorlogg</em>, p. 262): Iniciante (12m, +1d6 dano corpo a corpo 1×/rodada), Veterano (12m, +1d10), Mestre (15m, +2d8).</p>',
          flavorPhrase: 'O rugido gutural vibra sob a sela reforçada.',
          flavorAction: 'A fera pré-histórica investe carregando seu cavaleiro contra as linhas inimigas.'
        })
      ]
    }),

    // 22. Trog (PDF pp. 297–298 | pp. 291–292)
    buildNpcActor({
      name: 'Trog',
      img: AMEACA_ICON('trog'),
      tokenTexture: T('2mtt/lizardfolkbarbarian.png'),
      nd: '1',
      tipoMonstro: 'hum',
      raca: 'Humanoide (trog)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Metade',
      equipamento: 'Azagaias x2, lança.',
      atributos: { for: 3, des: 1, con: 3, int: -2, sab: 0, car: -1 },
      attributes: { pv: { value: 11, max: 11 }, pm: { value: 0, max: 0 }, defesa: { value: 16 } },
      resistencias: { idiomas: ['comum', 'trog'] },
      pericias: { inic: 3, perc: 0, fort: 10, refl: 5, vont: 1, luta: 11, pont: 9, furt: 7 },
      biography: bio({
        nome: 'Trog',
        citacao: 'Ssshh! Ferro brilhante é nosso!',
        observador: 'Você sempre vai sentir o cheiro antes de ver o lagarto. O problema é quando o cheiro vem de todos os lados.',
        observadorAutor: 'Borin Martelofirme',
        observadorCargo: 'Mestre Minerador de Doherimm',
        descricao: 'é um homem-lagarto predador e cruel, movido por profundo ódio por todos os demais seres — especialmente os anões. Prefere atacar em bandos na escuridão, escondendo-se com seu poder camaleônico para arremessar azagaias antes de partir para o corpo a corpo, enfraquecendo os adversários com seu gás fétido. Cobiça armas e objetos de metal, que sua espécie não sabe forjar.',
        pagina: 292
      }),
      items: [
        buildWeaponAttack({
          name: 'Lança',
          img: ICONS.lanca,
          dano: '1d6+5',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Lança saqueada ou improvisada com ponta afiada.</p>',
          flavorPhrase: 'Sssss-toma!',
          flavorAction: 'O trog salta das sombras estocando a lança com fúria reptiliana.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d6+5',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida rápida e feroz típica dos homens-lagarto.</p>',
          flavorPhrase: 'Hiss-snap!',
          flavorAction: 'O focinho escamoso ataca buscando arrancar um pedaço da presa.'
        }),
        buildWeaponAttack({
          name: 'Azagaia',
          img: ICONS.azagaia,
          dano: '1d6+5',
          tipoDano: 'perfuracao',
          alcance: 'curto',
          proposito: 'arremesso',
          qtd: 2,
          skill: 'pont',
          proficiencia: 'simples',
          description: '<p>Azagaia leve de arremesso lançada logo ao romper a camuflagem.</p>',
          flavorPhrase: 'Fwoosh-sssh!',
          flavorAction: 'A haste fina corta o escuro direto em direção ao alvo.'
        }),
        buildSpecialPower({
          name: 'Mau Cheiro',
          img: PODER_AMEACA_ICON('fumos-toxicos'),
          execucao: 'action',
          cd: 15,
          alcance: 'curto',
          resistencia: 'Fortitude CD 15 evita',
          description: '<p>O trog expele um gás fétido. Todas as criaturas (exceto trogs) em alcance curto ficam enjoadas por 1d6 rodadas (Fort CD 15 evita). Uma criatura que passe no teste de resistência fica imune a esta habilidade por um dia. Veneno.</p>',
          flavorPhrase: 'Pfffsss... argh, meus olhos!',
          flavorAction: 'Um vapor repulsivo e sufocante irradia das escamas do lagarto.'
        }),
        buildSpecialPower({
          name: 'Sangue Frio',
          img: PODER_AMEACA_ICON('vulnerabilidade'),
          execucao: 'passive',
          description: '<p>O trog sofre 1 ponto de dano adicional por dado de dano de frio.</p>',
          flavorPhrase: 'Sss... frio paralisa...',
          flavorAction: 'A temperatura baixa deixa os músculos do réptil rígidos e vulneráveis.'
        })
      ]
    }),

    // 23. Lobo-das-Cavernas (PDF p. 298 | p. 292)
    buildNpcActor({
      name: 'Lobo-das-Cavernas',
      img: AMEACA_ICON('lobo-das-cavernas'),
      tokenTexture: T('2mtt/direwolf.png'),
      nd: '2',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'gra',
      deslocamento: '15m (10q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: 'Nenhum',
      atributos: { for: 6, des: 2, con: 5, int: -4, sab: 2, car: -2 },
      attributes: { pv: { value: 73, max: 73 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      resistencias: { idiomas: [] },
      pericias: { inic: 5, perc: 7, fort: 11, refl: 7, vont: 6, luta: 13, sobr: 11 },
      biography: bio({
        nome: 'Lobo-das-Cavernas',
        citacao: 'GROOOOOOUUULLL!',
        observador: 'Se um lobo comum já derruba um soldado, imagine um do tamanho de um pônei coberto de placas ósseas.',
        observadorAutor: 'Talin, o Rastreador',
        observadorCargo: 'Guia da Guilda',
        descricao: 'é um ancestral pré-histórico do lobo comum, muito maior e ostentando uma coluna de placas ósseas ao longo do dorso. Encontrado em vários pontos de Arton — sobretudo em Lamnor, onde goblinoides o utilizam como besta de guarda e montaria —, caça exatamente como seus parentes menores: parte do bando avança pela frente enquanto os demais cercam e atacam por trás.',
        pagina: 292
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d6+10',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida brutal de um predador pré-histórico de grande porte.</p>',
          flavorPhrase: 'CHOMP-GRRR!',
          flavorAction: 'As presas maciças se fecham com força suficiente para partir escudos.'
        }),
        buildSpecialPower({
          name: 'Derrubar',
          img: PODER_AMEACA_ICON('derrubar'),
          execucao: 'free',
          description: '<p>Se o lobo-das-cavernas acerta um ataque de mordida, pode fazer a manobra derrubar (teste +15).</p>',
          flavorPhrase: 'Thud-arrasta!',
          flavorAction: 'O peso imenso do predador derruba até guerreiros em armadura pesada.'
        }),
        buildSpecialPower({
          name: 'Táticas de Alcateia',
          img: PODER_AMEACA_ICON('taticas-alcateia'),
          execucao: 'passive',
          description: '<p>Quando flanqueia um inimigo, o lobo-das-cavernas recebe +2 no teste de ataque e na rolagem de dano (além do bônus normal por flanquear, para um total de +4 no ataque e +2 no dano).</p>',
          flavorPhrase: 'Rrrr-cercam!',
          flavorAction: 'A fera sincroniza o bote com o restante da alcateia.'
        }),
        buildSpecialPower({
          name: 'Montaria (Lobo-das-Cavernas)',
          img: ICONS.animal,
          execucao: 'passive',
          description: '<p>Parceiro montaria (Grande) muito usado por goblinoides e aventureiros selvagens (veja poder independente <em>Montaria: Lobo-das-Cavernas</em>, p. 262): Iniciante (12m + ação de movimento extra), Veterano (15m + ação de movimento extra + 1d8 dano corpo a corpo 1×/rodada), Mestre (como Veterano + derrubar livre 1×/rodada ao acertar).</p>',
          flavorPhrase: 'A fera gigante rosna baixo sob o arreio de couro.',
          flavorAction: 'O lobo-das-cavernas avança a grandes passadas obedecendo ao cavaleiro.'
        })
      ]
    }),

    // 24. Cão do Inferno (PDF p. 298 | p. 292)
    buildNpcActor({
      name: 'Cão do Inferno',
      img: AMEACA_ICON('cao-do-inferno'),
      tokenTexture: T('2mtt/mawdemon.png'),
      nd: '3',
      tipoMonstro: 'esp',
      raca: 'Espírito',
      tamanho: 'gra',
      deslocamento: '12m (8q)',
      sentidos: 'faro, visão no escuro',
      tesouro: '1d4 doses de essência abissal (CD 18 para extrair).',
      atributos: { for: 6, des: 3, con: 4, int: -2, sab: 1, car: -2 },
      attributes: { pv: { value: 95, max: 95 }, pm: { value: 0, max: 0 }, defesa: { value: 21 } },
      resistencias: {
        imunidadesDano: ['fogo'],
        vulnerabilidadesDano: ['frio'],
        rdGeral: 10,
        idiomas: ['infernal'],
        texto: 'Imunidade a fogo, redução de dano 10/mágico, vulnerabilidade a frio'
      },
      pericias: { inic: 6, perc: 4, fort: 11, refl: 9, vont: 7, luta: 14, atle: 9 },
      biography: bio({
        nome: 'Cão do Inferno',
        citacao: 'Grrr... cheiro de enxofre e carne assada!',
        observador: 'Traga lâminas mágicas e magias de gelo. Uma espada comum só faz cócegas nesse cachorro de fornalha.',
        observadorAutor: 'Irmão Mateus de Azgher',
        observadorCargo: 'Paladino Errante',
        descricao: 'é uma fera agressiva, enorme e musculosa, com pelagem castanho-avermelhada como ferrugem, presas, garras e língua negras como carvão, e olhos de um vermelho ameaçador. Oriundos de planos divinos sombrios, esses cães infernais são trazidos com frequência para Arton por conjuradores malignos para caçar inimigos e proteger santuários profanos.',
        pagina: 292
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d6+6',
          tipoDano: 'perfuracao',
          danoExtra: '2d6',
          tipoDanoExtra: 'fogo',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida com presas negras como carvão e chamas infernais.</p>',
          flavorPhrase: 'SNAP-FWOOSH!',
          flavorAction: 'As mandíbulas em brasa queimam a carne no instante do impacto.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PODER_AMEACA_ICON('cospe-chamas'),
          execucao: 'action',
          cd: 17,
          area: 'cone de 6m',
          resistencia: 'Reflexos CD 17 reduz à metade',
          rolls: [{ name: 'Dano de Fogo', key: 'dano0', type: 'dano', parts: [['4d6+4', 'fogo', '']] }],
          description: '<p>O cão do inferno cospe fogo em um cone de 6m. Criaturas na área sofrem 4d6+4 pontos de dano de fogo (Ref CD 17 reduz à metade). Recarga (movimento).</p>',
          flavorPhrase: 'ROOOOAAAR-FWOOSH!',
          flavorAction: 'A fera expele uma labareda alaranjada que consome tudo à frente.'
        })
      ]
    }),

    // 25. Grifo (PDF p. 298 | p. 292)
    buildNpcActor({
      name: 'Grifo',
      img: AMEACA_ICON('grifo'),
      tokenTexture: T('2mtt/griffon.png'),
      nd: '3',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'gra',
      deslocamento: '12m (8q), voo 24m (16q)',
      sentidos: 'visão no escuro',
      tesouro: 'Um ninho de grifo tem 25% de chance de conter 1d4 ovos no valor de T$ 2.500 cada.',
      atributos: { for: 5, des: 4, con: 3, int: -4, sab: 2, car: -1 },
      attributes: { pv: { value: 110, max: 110 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      resistencias: {
        ic: ['medo'],
        idiomas: [],
        texto: 'Imunidade a medo'
      },
      pericias: { inic: 9, perc: 7, fort: 9, refl: 15, vont: 4, luta: 14 },
      biography: bio({
        nome: 'Grifo',
        citacao: 'SKREEEEEECH!',
        observador: 'Fidelidade eterna ao tratador, voo mais rápido que o vento e um apetite terrível por carne de cavalo. Pense bem antes de pousar no estábulo.',
        observadorAutor: 'Corina, Cronista de Valkaria',
        observadorCargo: 'Estudiosa de Fauna',
        descricao: 'possui corpo e patas traseiras de leão, mas patas dianteiras, asas e cabeça de águia, atingindo 2,5m de comprimento e 7,5m de envergadura. Entre os voadores mais rápidos de Arton — superando até alguns dragões —, habita picos altos de onde mergulha guinchando sobre suas presas. Criados desde filhotes, podem ser domesticados como montarias fiéis, como fazem tribos bárbaras das Montanhas Sanguinárias.',
        pagina: 292
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d6+5',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Bicada afiada e poderosa capaz de rasgar couro e osso.</p>',
          flavorPhrase: 'SKREEE-CRACK!',
          flavorAction: 'O bico curvo de águia mergulha direto sobre o alvo.'
        }),
        buildWeaponAttack({
          name: 'Garras',
          img: PODER_AMEACA_ICON('garras'),
          dano: '1d6+5',
          tipoDano: 'corte',
          ataques: 2,
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Dois ataques cortantes com as garras dianteiras rapinantes.</p>',
          flavorPhrase: 'SHRRRIP!',
          flavorAction: 'As garras gigantes golpeiam em sequência veloz no rasante.'
        }),
        buildSpecialPower({
          name: 'Bote',
          img: PODER_AMEACA_ICON('bote'),
          execucao: 'full',
          description: '<p>O grifo faz uma investida e ataca com sua mordida e suas duas garras. Os três ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo alvo.</p>',
          flavorPhrase: 'Asas fecham... mergulho mortal!',
          flavorAction: 'O grifo despenca dos céus desferindo bico e garras de uma só vez.'
        }),
        buildSpecialPower({
          name: 'Montaria (Grifo)',
          img: ICONS.animal,
          execucao: 'passive',
          description: '<p>Esta fera majestosa (tamanho Grande) é cobiçada por heróis como parceiro montaria (veja poder independente <em>Montaria: Grifo</em>, p. 262): Iniciante (+1d8 dano corpo a corpo 1×/rodada; filhote, não pode ser montado), Veterano (voo 18m + 1d8 dano corpo a corpo 1×/rodada), Mestre (como Veterano + ação de movimento extra).</p>',
          flavorPhrase: 'As asas abrem largas para alçar voo com o cavaleiro.',
          flavorAction: 'Criado desde filhote, o grifo obedece ao comando e leva seu mestre aos céus.'
        })
      ]
    }),

    // 26. Basilisco (PDF p. 299 | p. 293)
    buildNpcActor({
      name: 'Basilisco',
      img: AMEACA_ICON('basilisco'),
      tokenTexture: T('2mtt/snakelizard1.png'),
      nd: '4',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'med',
      deslocamento: '9m (6q), natação 9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: '1d4 doses de peçonha concentrada (CD 19 para extrair), couro de basilisco (CD 19 para extrair, T$ 1.000 em matéria-prima para armadura superior).',
      atributos: { for: 4, des: 2, con: 4, int: -4, sab: 1, car: 0 },
      attributes: { pv: { value: 145, max: 145 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
      resistencias: {
        rdGeral: 5,
        idiomas: [],
        texto: 'Redução de dano 5'
      },
      pericias: { inic: 6, perc: 5, fort: 10, refl: 9, vont: 9, luta: 16 },
      biography: bio({
        nome: 'Basilisco',
        citacao: 'Hssss... olhe bem para minhas pupilas...',
        observador: 'Se encontrar estátuas assustadas demais na beira de um lago, dê meia-volta imediatamente e feche os olhos.',
        observadorAutor: 'Talin, o Rastreador',
        observadorCargo: 'Guia da Guilda',
        descricao: 'é um lagarto venenoso de dois metros de comprimento, dotado do terrível poder de transformar seres vivos em pedra com um simples olhar. Criatura solitária e territorial, adapta-se tanto à terra firme quanto à água, aguardando pacientemente que viajantes desavisados cruzem seu caminho — momento em que usa sua visão petrificante e sua peçonha concentrada.',
        pagina: 293
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d8+12',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida venenosa de um predador reptiliano pesado (veja Veneno).</p>',
          flavorPhrase: 'HISSS-SNAP!',
          flavorAction: 'As presas gotejantes avançam sobre a presa enrijecida.'
        }),
        buildSpecialPower({
          name: 'Olhar Petrificante',
          img: PODER_AMEACA_ICON('olhar-petrificante'),
          execucao: 'passive',
          cd: 18,
          alcance: 'curto',
          resistencia: 'Reflexos CD 18 evita',
          description: '<p>No início de seu turno, cada personagem em alcance curto do basilisco deve fazer um teste de Reflexos (CD 18). Se passar, desvia o olhar. Se falhar, fica lento. Se já estiver lento, fica petrificado permanentemente. Um personagem pode fechar os olhos como uma reação para ficar imune a esta habilidade, mas sofrerá os efeitos de estar cego por uma rodada. Efeitos que removem paralisia revertem a petrificação. Metamorfose.</p>',
          flavorPhrase: 'Pedra... fria e eterna.',
          flavorAction: 'Os olhos amarelados brilham transformando músculos vivos em rocha.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PODER_AMEACA_ICON('veneno'),
          execucao: 'passive',
          cd: 18,
          resistencia: 'Fortitude CD 18 reduz duração para uma rodada',
          rolls: [{ name: 'Perda de PV (Veneno)', key: 'dano0', type: 'dano', parts: [['1d12', 'perda', '']] }],
          description: '<p>Peçonha concentrada (perde 1d12 pontos de vida por rodada durante 3 rodadas, Fort CD 18 reduz a duração para uma rodada).</p>',
          flavorPhrase: 'Ssss... sangue ferve e para!',
          flavorAction: 'A peçonha potente corrói rapidamente as forças da vítima.'
        })
      ]
    }),

    // 27. Ogro (PDF p. 299 | p. 293)
    buildNpcActor({
      name: 'Ogro',
      img: AMEACA_ICON('ogro'),
      tokenTexture: T('2mtt/ogre.png'),
      nd: '4',
      tipoMonstro: 'hum',
      raca: 'Humanoide (gigante)',
      tamanho: 'gra',
      deslocamento: '9m (6q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Padrão',
      equipamento: 'Tacape aumentado.',
      atributos: { for: 7, des: 0, con: 4, int: -3, sab: -2, car: -2 },
      attributes: { pv: { value: 130, max: 130 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
      resistencias: { idiomas: ['comum', 'gigante'] },
      pericias: { inic: 3, perc: 1, fort: 16, refl: 10, vont: 0, luta: 16, atle: 12, intu: -5 },
      biography: bio({
        nome: 'Ogro',
        citacao: 'He-he! Gostei do seu capacete brilhante. Agora é meu chapéu!',
        observador: 'Nunca tente vencer um ogro no braço. Ofereça uma torta, diga que ela está escondida atrás do precipício e dê um passo para o lado.',
        observadorAutor: 'Milo Pedraverde',
        observadorCargo: 'Batedor Urbano',
        descricao: 'é um gigante primitivo, solitário e mal-humorado, raramente encontrado em bandos. Ainda assim, por sua imensa estupidez, acaba frequentemente convencido a acompanhar bandidos, gnolls, bruxos ou cultistas em troca de diversão ou guloseimas. Enganá-lo costuma ser muito mais seguro do que tentar vencê-lo pela força bruta, pois mesmo enfurecido ele cai em provocações simples.',
        pagina: 293
      }),
      items: [
        buildWeaponAttack({
          name: 'Tacape',
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/tacape.webp', ICONS.clava),
          dano: '1d12+18',
          tipoDano: 'impacto',
          size: 'aumentado',
          empunhadura: 'duas',
          skill: 'luta',
          proficiencia: 'simples',
          description: '<p>Tronco gigante cravejado de pregos e ferros enferrujados.</p>',
          flavorPhrase: 'SMAASH! Fica achatado!',
          flavorAction: 'O gigante balança o tacape descomunal fazendo o chão tremer.'
        }),
        buildSpecialPower({
          name: 'Burro Demais...',
          img: PODER_AMEACA_ICON('odio-puro'),
          execucao: 'passive',
          description: '<p>O ogro sofre –5 em testes de Intuição e Vontade (já contabilizados na ficha).</p>',
          flavorPhrase: 'Hein? Quem disse isso?',
          flavorAction: 'A mente obtusa mal acompanha provocações e ilusões simples.'
        }),
        buildSpecialPower({
          name: '...Para Morrer!',
          img: ICONS.resist,
          execucao: 'passive',
          description: '<p>Todo o dano de corte, impacto e perfuração que o ogro sofre é reduzido à metade.</p>',
          flavorPhrase: 'Ha! Isso nem coçou!',
          flavorAction: 'Os músculos densos e a pele grossa absorvem golpes letais como nada.'
        })
      ]
    }),

    // 28. Urso-Coruja (PDF p. 299 | p. 293)
    buildNpcActor({
      name: 'Urso-Coruja',
      img: AMEACA_ICON('urso-coruja'),
      tokenTexture: T('2mtt/owlbearwyvern.png'),
      nd: '4',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'gra',
      deslocamento: '12m (8q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Nenhum',
      atributos: { for: 7, des: 3, con: 5, int: -4, sab: 1, car: -2 },
      attributes: { pv: { value: 145, max: 145 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
      resistencias: { idiomas: [] },
      pericias: { inic: 7, perc: 5, fort: 16, refl: 10, vont: 5, luta: 16 },
      biography: bio({
        nome: 'Urso-Coruja',
        citacao: 'HUUU-ROOOOAAAR!',
        observador: 'Os estudiosos culpam um mago insano. Eu culpo os deuses por permitirem que um urso tenha bico e olhos vermelhos.',
        observadorAutor: 'Grunk Ferroforja',
        observadorCargo: 'Veterano de Masmorras',
        descricao: 'lembra um grande urso coberto de penas castanhas ou marrons, encimado pela cabeça de uma enorme coruja com bico de marfim fosco. A teoria mais aceita no Reinado afirma que foi criado por um mago insano — e, após matar seu criador, espalhou-se pelos ermos de Arton. Extremamente agressivo em florestas e cavernas, ataca qualquer ser em movimento, rasgando e bicando sem piedade.',
        pagina: 293
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '1d8+5',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Bicada feroz com o bico curvo em tom marfim fosco.</p>',
          flavorPhrase: 'HOOT-CRACK!',
          flavorAction: 'O bico descomunal desce rasgando a presa presa nos braços da fera.'
        }),
        buildWeaponAttack({
          name: 'Garras',
          img: PODER_AMEACA_ICON('garras'),
          dano: '1d6+5',
          tipoDano: 'corte',
          ataques: 2,
          skill: 'luta',
          ataqueBonusDiff: -1,
          proficiencia: 'natural',
          description: '<p>Dois ataques poderosos de garras que tentam agarrar a vítima.</p>',
          flavorPhrase: 'RAAAAWR-RIP!',
          flavorAction: 'As patas plumadas golpeiam abertas para imobilizar e estraçalhar.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PODER_AMEACA_ICON('agarrar'),
          execucao: 'free',
          description: '<p>Se o urso-coruja acerta um ataque de garra, pode fazer a manobra agarrar (teste +18).</p>',
          flavorPhrase: 'Huuut... abraço mortal!',
          flavorAction: 'Os braços musculosos esmagam a presa contra as penas ensanguentadas.'
        })
      ]
    }),

    // 29. Serpe (PDF p. 299 | p. 293)
    buildNpcActor({
      name: 'Serpe',
      img: AMEACA_ICON('serpe'),
      tokenTexture: T('2mtt/wyvern.png'),
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'gra',
      deslocamento: '9m (6q), voo 18m (12q)',
      sentidos: 'faro, visão no escuro',
      tesouro: '1d4 doses de peçonha concentrada (CD 20 para extrair).',
      atributos: { for: 6, des: 1, con: 6, int: -2, sab: 1, car: -1 },
      attributes: { pv: { value: 200, max: 200 }, pm: { value: 0, max: 0 }, defesa: { value: 24 } },
      resistencias: {
        ic: ['paralisia'],
        idiomas: [],
        texto: 'Imunidade a paralisia'
      },
      pericias: { inic: 5, perc: 7, fort: 10, refl: 16, vont: 5, luta: 17 },
      biography: bio({
        nome: 'Serpe',
        citacao: 'SHRIEEEEEKK!',
        observador: 'Não se deixe enganar pela falta de sopro de fogo: o ferrão da cauda mata muito mais rápido do que um dragão jovem.',
        observadorAutor: 'Kaelen, o Arqueiro',
        observadorCargo: 'Mercenário do Reinado',
        descricao: 'é um monstro reptiliano alado frequentemente confundido com dragões, embora não possua braços dianteiros, inteligência elevada ou poderes mágicos. Ainda assim, figura entre os predadores mais perigosos e agressivos dos ermos do Reinado, mergulhando dos céus sobre viajantes desprevenidos e escondendo na ponta da longa cauda um ferrão com uma das peçonhas mais letais conhecidas em Arton.',
        pagina: 293
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PODER_AMEACA_ICON('mordida'),
          dano: '2d6+12',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Mordida potente usada para erguer e agarrar presas.</p>',
          flavorPhrase: 'CHOMP-SKREE!',
          flavorAction: 'As mandíbulas reptilianas fecham-se para arrastar a vítima pelo ar.'
        }),
        buildWeaponAttack({
          name: 'Ferrão',
          img: PODER_AMEACA_ICON('ferrao'),
          dano: '1d8+12',
          tipoDano: 'perfuracao',
          skill: 'luta',
          proficiencia: 'natural',
          description: '<p>Estocada veloz da cauda venenosa (veja Veneno).</p>',
          flavorPhrase: 'SHIIIK-PING!',
          flavorAction: 'A cauda serpenteia por cima do dorso injetando peçonha mortal.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PODER_AMEACA_ICON('agarrar'),
          execucao: 'free',
          description: '<p>Se a serpe acerta um ataque de mordida, pode fazer a manobra agarrar (teste +19).</p>',
          flavorPhrase: 'Preso nas garras e presas!',
          flavorAction: 'O predador ergue o alvo enquanto prepara o ferrão.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PODER_AMEACA_ICON('veneno'),
          execucao: 'passive',
          cd: 20,
          resistencia: 'Fortitude CD 20 reduz duração para uma rodada',
          rolls: [{ name: 'Perda de PV (Veneno)', key: 'dano0', type: 'dano', parts: [['1d12', 'perda', '']] }],
          description: '<p>Peçonha concentrada (perde 1d12 pontos de vida por rodada durante 3 rodadas, Fort CD 20 reduz a duração para uma rodada).</p>',
          flavorPhrase: 'Queima até a medula!',
          flavorAction: 'O veneno letal do ferrão se espalha em segundos pelas veias.'
        })
      ]
    })
  ];
}

module.exports = buildActorsPart1;
