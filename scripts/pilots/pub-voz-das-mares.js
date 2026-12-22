#!/usr/bin/env node
/**
 * Piloto v3.0.0 — A Voz das Marés (PUB-VOZ-DAS-MARES)
 * Fonte: Tormenta_20_JdA_A_Voz_das_Mares.pdf (Kit Introdutório T20, Jun/2023)
 *
 * Autorado integralmente a partir da leitura direta do PDF:
 *  - 9 Atores (8 NPCs + 1 Perigo Complexo ND 1) com 100% dos ataques, equipamentos,
 *    poderes atômicos e ActiveEffects canônicos em subdocumentos (`!actors.items!`, `!actors.items.effects!`).
 *  - 19 Itens standalone (armas, armaduras, melhorias com ActiveEffects, consumíveis e tesouros).
 *  - 3 Tabelas de Rolagem (Tabela 1-1, Tabela 1-2, Tabela 2-1).
 *  - 1 Diário estruturado com as cenas e regras da aventura.
 *  - 1 Macro rastreadora do Mestre com wrapper `async try/catch`.
 */

const {
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildWeaponItem,
  buildArmorItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
} = require('../create-entry');
const { buildAndWriteMaterial } = require('../lib/v3-pack-writer');
const { buildVozDasMaresJournal } = require('./journals/pub-voz-das-mares-journal');

const ICONS = {
  tridente: 'systems/tormenta20/icons/itens/equipamentos/tridente.webp',
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  funda: 'systems/tormenta20/icons/itens/equipamentos/funda.webp',
  balas: 'systems/tormenta20/icons/itens/equipamentos/balas.webp',
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  couro: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  acolchoada: 'systems/tormenta20/icons/itens/equipamentos/armadura-acolchoada.webp',
  gibao: 'systems/tormenta20/icons/itens/equipamentos/gibao-peles.webp',
  cota: 'systems/tormenta20/icons/itens/equipamentos/brunea.webp',
  couraca: 'systems/tormenta20/icons/itens/equipamentos/couraca.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  oleo: 'systems/tormenta20/icons/itens/gerais/oleo.webp',
  balsamo: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
  essencia: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  pocao: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  perola: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  joia: 'systems/tormenta20/icons/itens/gerais/joia-familia.webp',
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  agua: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
  sopro: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  ataque: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  furtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  resist: 'systems/tormenta20/icons/poderes/classes/combatentes/resistencia-dano.webp',
  tormenta: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp',
  livro: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp'
};

const T = (rel) => `modules/compendios-para-t20/assets/tokens/${rel}`;

const effCriaDasAguas = (name) => buildActiveEffect({
  name: 'Cria das Águas (Dentro d’água)',
  img: ICONS.agua,
  transfer: true,
  disabled: true,
  description: 'Dentro d’água, recebe percepção às cegas 18m e +2 na Defesa e em Furtividade e Sobrevivência.',
  origin: name,
  changes: [
    { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
    { key: 'system.pericias.furt.outros', mode: 2, value: '2' },
    { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
  ]
});

const effDependenciaAgua = (name) => buildActiveEffect({
  name: 'Dependência de Água (Fatigado)',
  img: ICONS.agua,
  transfer: true,
  disabled: true,
  description: 'Se ficar um dia sem contato com água, fica fatigado e não pode recuperar PV.',
  origin: name,
  changes: [
    { key: 'system.atributos.for.bonus', mode: 2, value: '-1' },
    { key: 'system.atributos.des.bonus', mode: 2, value: '-1' }
  ]
});

function npcEquip(name, tipo, { qtd = 1, esp = 1, preco = 0, def = 0, pen = 0, maxAtr = 0, img, desc = '', slotType = 'body' } = {}) {
  return buildItem({
    name,
    type: 'equipamento',
    img: img || ICONS.couro,
    description: desc || `<p>${name}.</p>`,
    system: {
      tipo,
      qtd,
      espacos: esp,
      preco,
      equipado: false,
      equipado2: { slot: 0, type: slotType },
      armadura: { value: def, penalidade: pen, maxAtr }
    }
  });
}

function buildSpec() {
  const actors = [
    // 1. Nerites (ND 2)
    buildNpcActor({
      name: 'Nerites',
      nd: '2',
      cd: 14,
      papel: 'solo',
      tipoMonstro: 'hum',
      raca: 'Elfo-do-mar',
      tamanho: 'med',
      deslocamento: '9m (6q), natação 9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Duas pérolas negras no valor de T$ 140 cada uma (T$ 280).',
      equipamento: 'Gibão de escamas, símbolo sagrado de Oceano, tridente.',
      tokenTexture: T('nerites.png'),
      img: T('nerites.png'),
      atributos: { for: 2, des: 3, con: 3, int: -1, sab: 1, car: 2 },
      attributes: { pv: { value: 65, max: 65 }, pm: { value: 0, max: 0 }, defesa: { value: 20 } },
      pericias: { luta: 9, inic: 5, perc: 3, fort: 5, refl: 11, vont: 4, dipl: 5, sobr: 4, reli: 6 },
      biography: buildCanonicalBiography({
        nome: 'Nerites',
        citacao: 'Vocês chegaram longe demais, invasores do mundo seco. Partam agora ou sofrerão a ira do próprio Oceano, através de sua fiel serva, Nerites!',
        citacaoAutor: 'Nerites',
        observador: 'Quando o deus dos mares sumiu, mesmo que seus milagres ainda existissem, muitos questionaram a própria fé. Mas não Nerites.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: '— desde pequena, esta elfa-do-mar sentia um chamado profundo das correntes. Embora não tenha se dedicado ao serviço sacerdotal tradicional, sua devoção a Oceano sempre foi exemplar, inspirando reverência entre os seus. Tornou-se uma guerreira exímia na defesa das comunidades submersas, tanto contra saqueadores dos mares quanto contra invasores do mundo seco.\n\nQuando o Deus dos Mares desapareceu, muitos questionaram a própria fé mesmo com os milagres persistindo — mas não Nerites. Convencida de que seu patrono ainda aguarda em algum recanto do oceano, seguiu o menor sinal que encontrou até as ruínas submersas da Velha Malpetrim. Ali descobriu o colar conhecido como A Voz das Marés e ergueu um templo improvisado, reunindo uma pequena congregação fiel disposta a proteger a relíquia a qualquer custo.',
        fonte: 'A Voz das Marés, p. 17'
      }),
      items: [
        buildWeaponAttack({
          name: 'Tridente',
          img: ICONS.tridente,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 9,
          skill: 'luta',
          dano: '1d8',
          bonusDano: 6,
          tipoDano: 'perfuracao',
          ataques: 2,
          criticoM: 20,
          criticoX: 2,
          flavorPhrase: 'Pela maré e pela memória de Oceano — recuem, invasores do mundo seco!',
          flavorAction: 'Nerites gira o tridente com precisão de correnteza, desferindo duas estocadas rápidas em defesa de seu templo.',
          description: '<p><strong>Corpo a Corpo:</strong> Tridente x2 +9 (1d8+6, perfuração).</p>'
        }),
        buildSpecialPower({
          name: 'Ataque Pesado',
          img: ICONS.derrubar,
          execucao: 'free',
          flavorPhrase: 'Ajoelhem-se diante da vontade das águas!',
          flavorAction: 'Aproveitando o embalo do golpe, Nerites varre as pernas do oponente para derrubá-lo na água salgada.',
          description: '<p>Uma vez por rodada, se Nerites acertar um ataque corpo a corpo, pode fazer a manobra derrubar (teste +11).</p>',
          rolls: [{ name: 'Manobra Derrubar', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['2', '', '']] }]
        }),
        buildSpecialPower({
          name: 'Cria das Águas',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'O mar não me oculta — ele luta ao meu lado.',
          flavorAction: 'Envolvida pelas águas escuras da Velha Malpetrim, Nerites percebe cada vibração ao seu redor e move-se com fluidez sobrenatural.',
          description: '<p>Dentro d’água, Nerites recebe percepção às cegas 18m e +2 na Defesa e em Furtividade e Sobrevivência.</p>',
          effects: [effCriaDasAguas('Cria das Águas')]
        }),
        buildSpecialPower({
          name: 'Sopro do Mar',
          img: ICONS.sopro,
          execucao: 'action',
          alcance: 'short',
          area: 'Cone de 6m',
          cd: 14,
          resistencia: 'Reflexos reduz à metade',
          flavorPhrase: 'Fwooooosh — sintam o abraço gelado do abismo!',
          flavorAction: 'Nerites inspira fundo e expele uma rajada cortante de vento marinho salgado e congelante sobre os invasores.',
          description: '<p>Nerites sopra vento marinho em um cone de 6m. Criaturas nessa área sofrem 4d6 pontos de dano de frio (Reflexos CD 14 reduz à metade). Uma vez que tenha usado este poder, ela precisa gastar uma ação de movimento para usá-lo novamente.</p>',
          rolls: [{ name: 'Dano de Frio', type: 'dano', parts: [['4d6', 'frio', '']] }]
        }),
        buildSpecialPower({
          name: 'Dependência de Água',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'Ar seco… meus pulmões ardem como sal em ferida.',
          flavorAction: 'Longe demais do abraço do Mar Negro, a elfa-do-mar começa a sentir o peso da exaustão.',
          description: '<p>Se ficar um dia sem contato com água, Nerites fica fatigada e não pode recuperar PV.</p>',
          effects: [effDependenciaAgua('Dependência de Água')]
        }),
        npcEquip('Gibão de Escamas', 'leve', { def: 4, pen: -3, maxAtr: 4, esp: 2, preco: 25, img: ICONS.gibao, desc: '<p>Gibão feito de escamas de peixe (Defesa +4, Penalidade -3). Equipamento listado na ficha da ameaça.</p>' }),
        npcEquip('Símbolo Sagrado de Oceano', 'acessorio', { esp: 0.5, preco: 5, img: ICONS.simbolo, desc: '<p>Símbolo sagrado de Oceano, o Deus dos Mares.</p>' })
      ]
    }),

    // 2. Capanga de Deenar (ND 1/2)
    buildNpcActor({
      name: 'Capanga de Deenar',
      nd: '1/2',
      papel: 'lacaio',
      tipoMonstro: 'hum',
      raca: 'Elfo-do-mar',
      tamanho: 'med',
      deslocamento: '9m (6q), natação 9m (6q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Metade.',
      equipamento: 'Lança.',
      tokenTexture: T('capanga-de-deenar.png'),
      img: T('capanga-de-deenar.png'),
      atributos: { for: 1, des: 2, con: 1, int: 0, sab: -1, car: 0 },
      attributes: { pv: { value: 6, max: 6 }, pm: { value: 0, max: 0 }, defesa: { value: 13 } },
      pericias: { luta: 7, inic: 4, perc: 1, fort: 1, refl: 4, vont: 3, furt: 6 },
      biography: buildCanonicalBiography({
        nome: 'Capanga de Deenar',
        citacao: 'Respiradores de Ar! Não são bem-vindos aqui. Voltem antes que se arrependam de pisar no território do chefe Deenar!',
        citacaoAutor: 'Capanga de Deenar',
        observador: 'Este elfo-do-mar se veste com roupas típicas da superfície, e possui os trejeitos e linguajar dos estivadores de Nova Malpetrim.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é um dos elfos-do-mar renegados que abandonaram as comunidades pacíficas sob o Mar Negro para servir a Deenar Dhanariatis, um senhor dos saqueadores que domina parte da Velha Malpetrim submersa. Acostumados aos becos portuários de Nova Malpetrim, falam e agem como estivadores brutamontes — mais interessados em cobrar pedágios e arrancar joias de incautos do que em honrar o Deus dos Mares.',
        fonte: 'A Voz das Marés, p. 16'
      }),
      items: [
        buildWeaponAttack({
          name: 'Lança',
          img: ICONS.lanca,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 7,
          skill: 'luta',
          dano: '1d6',
          bonusDano: 3,
          tipoDano: 'perfuracao',
          flavorPhrase: 'Ou pagam a taxa do chefe Deenar, ou viram comida de peixe!',
          flavorAction: 'O bandido avança com um sorriso torto, estocando com sua lança na altura do estômago.',
          description: '<p><strong>Corpo a Corpo:</strong> Lança +7 (1d6+3, perfuração).</p>'
        }),
        buildSpecialPower({
          name: 'Cria das Águas',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'Aqui embaixo, respirador de ar, quem manda somos nós!',
          flavorAction: 'Submerso nas ruínas alagadas, o capanga desliza em silêncio entre escombros e algas.',
          description: '<p>Dentro d’água, recebe percepção às cegas 18m e +2 na Defesa e em Furtividade e Sobrevivência.</p>',
          effects: [effCriaDasAguas('Cria das Águas')]
        }),
        buildSpecialPower({
          name: 'Valentão Marinho',
          img: ICONS.ataque,
          execucao: 'passive',
          flavorPhrase: 'Olha só, não sabe nem bater perna! Vai ser fácil demais!',
          flavorAction: 'Zombando da lentidão terrestre do oponente, o capanga pressiona com golpes sujos e certeiros.',
          description: '<p>Recebe +2 em testes de ataque e rolagens de dano contra criaturas que não possuem deslocamento de natação.</p>',
          effects: [buildActiveEffect({
            name: 'Valentão Marinho (vs sem natação)',
            img: ICONS.ataque,
            transfer: true,
            disabled: true,
            description: '+2 em testes de ataque e rolagens de dano contra criaturas sem deslocamento de natação.',
            origin: 'Valentão Marinho',
            changes: [
              { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
              { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
            ]
          })]
        }),
        buildSpecialPower({
          name: 'Dependência de Água',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'Gah… preciso de maré fresca logo, tô rachando que nem madeira velha.',
          flavorAction: 'Fora d’água por tempo demais, as guelras do elfo-do-mar ressecam e sua energia se esvai.',
          description: '<p>Se ficar um dia sem contato com água, fica fatigado e não pode recuperar PV.</p>',
          effects: [effDependenciaAgua('Dependência de Água')]
        })
      ]
    }),

    // 3. Seguidor de Nerites (ND 1/2)
    buildNpcActor({
      name: 'Seguidor de Nerites',
      nd: '1/2',
      papel: 'lacaio',
      tipoMonstro: 'hum',
      raca: 'Elfo-do-mar',
      tamanho: 'med',
      deslocamento: '9m (6q), natação 9m (6q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Nenhum.',
      equipamento: 'Armadura acolchoada, lança x2.',
      tokenTexture: T('seguidor-de-nerites.png'),
      img: T('seguidor-de-nerites.png'),
      atributos: { for: 1, des: 2, con: 1, int: 0, sab: -1, car: 0 },
      attributes: { pv: { value: 8, max: 8 }, pm: { value: 0, max: 0 }, defesa: { value: 13 } },
      pericias: { luta: 9, inic: 2, perc: 4, fort: 3, refl: 5, vont: 0, sobr: 4 },
      biography: buildCanonicalBiography({
        nome: 'Seguidor de Nerites',
        citacao: 'Intrusos! Avise a Nerites! Vou segurar os saqueadores o máximo que puder!',
        citacaoAutor: 'Seguidor de Nerites',
        observador: 'Este elfo-do-mar se veste com as roupas simples e práticas do povo aquático, adornadas com símbolos que evocam a devoção a Oceano, o Deus dos Mares.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'faz parte da pequena congregação reunida por Nerites nas ruínas submersas da Velha Malpetrim. Diferente dos bandidos de Deenar, esses elfos-do-mar são devotos humildes e leais que acreditam ter recebido um sinal verdadeiro de Oceano ao encontrarem A Voz das Marés. Montam guarda nos acessos da mansão azul, preferindo manter intrusos à distância enquanto alertam sua líder.',
        fonte: 'A Voz das Marés, pp. 16–17'
      }),
      items: [
        buildWeaponAttack({
          name: 'Lança',
          img: ICONS.lanca,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 9,
          skill: 'luta',
          dano: '1d6',
          bonusDano: 3,
          tipoDano: 'perfuracao',
          qtd: 2,
          flavorPhrase: 'Não passarão deste santuário! Por Oceano!',
          flavorAction: 'O devoto firma os pés nos escombros molhados e dispara uma estocada firme para segurar os invasores.',
          description: '<p><strong>Corpo a Corpo:</strong> Lança +9 (1d6+3, perfuração). Carrega 2 lanças.</p>'
        }),
        buildSpecialPower({
          name: 'Caçador Submarino',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'Nenhuma marola passa despercebida por quem conhece o fundo do mar.',
          flavorAction: 'Movendo-se com instinto apurado entre as águas turvas, o seguidor tira vantagem máxima do terreno submerso.',
          description: '<p>Quando faz um teste de perícia (exceto testes de ataque) em um terreno aquático, rola dois dados e usa o melhor resultado.</p>'
        }),
        buildSpecialPower({
          name: 'Cria das Águas',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'As correntes sussurram onde cada invasor pisa.',
          flavorAction: 'Completamente à vontade sob a água, o elfo-do-mar usa o ambiente alagado a seu favor.',
          description: '<p>Dentro d’água, recebe percepção às cegas 18m e +2 na Defesa e em Furtividade e Sobrevivência.</p>',
          effects: [effCriaDasAguas('Cria das Águas')]
        }),
        buildSpecialPower({
          name: 'Dependência de Água',
          img: ICONS.agua,
          execucao: 'passive',
          flavorPhrase: 'Que Oceano me dê forças… este ar seco pesa demais.',
          flavorAction: 'Afastado das ondas do Mar Negro, o devoto sente o corpo definhar aos poucos.',
          description: '<p>Se ficar um dia sem contato com água, fica fatigado e não pode recuperar PV.</p>',
          effects: [effDependenciaAgua('Dependência de Água')]
        }),
        npcEquip('Armadura Acolchoada', 'leve', { def: 1, pen: 0, maxAtr: 4, esp: 1, preco: 5, img: ICONS.acolchoada, desc: '<p>Armadura acolchoada leve (Defesa +1). Equipamento da ficha da ameaça.</p>' })
      ]
    }),

    // 4. Canceronte Filhote (ND 2, Grande 2x2)
    buildNpcActor({
      name: 'Canceronte Filhote',
      nd: '2',
      papel: 'padrao',
      tipoMonstro: 'ani',
      tamanho: 'gra',
      deslocamento: '6m (4q), natação 12m (8q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Nenhum.',
      tokenTexture: T('canceronte-filhote.png'),
      img: T('canceronte-filhote.png'),
      atributos: { for: 3, des: 1, con: 4, int: -4, sab: 0, car: -2 },
      attributes: { pv: { value: 80, max: 80 }, pm: { value: 0, max: 0 }, defesa: { value: 20 } },
      pericias: { luta: 10, inic: 7, perc: 2, fort: 13, refl: 7, vont: 2 },
      biography: buildCanonicalBiography({
        nome: 'Canceronte Filhote',
        citacao: 'Clac-clac!',
        citacaoAutor: 'Canceronte Filhote',
        observador: 'Este canceronte jovem tem a aparência de um grande caranguejo, com um casco que se assemelha a uma armadura azulada brilhante.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é um crustáceo monstruoso ainda jovem — do tamanho de um bote invertido — que rastejou das fendas profundas do Mar Negro para fazer toca na cozinha alagada da velha mansão. Apesar da carapaça azulada reluzente e das pinças capazes de partir madeira como gravetos, não é uma fera cruel por natureza: prefere devorar restos em paz e só ergue suas garras em defesa se for acossado ou ferido, fugindo pelo buraco da parede se a luta ficar perigosa.',
        fonte: 'A Voz das Marés, p. 16'
      }),
      items: [
        buildWeaponAttack({
          name: 'Garras',
          img: ICONS.garra,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 10,
          skill: 'luta',
          dano: '1d8',
          bonusDano: 4,
          tipoDano: 'corte',
          ataques: 2,
          flavorPhrase: 'CLAC-CLAC! *CRACK!*',
          flavorAction: 'As enormes pinças azuladas se fecham como tesouras de aço, estalando violentamente na água rasa.',
          description: '<p><strong>Corpo a Corpo:</strong> Duas garras +10 (1d8+4, corte).</p>'
        }),
        buildSpecialPower({
          name: 'Autotomia',
          img: ICONS.resist,
          execucao: 'free',
          flavorPhrase: 'SKRIIIK! *PLOC!*',
          flavorAction: 'Encurralado, o canceronte se desprende bruscamente de uma das próprias garras, deixando o membro para trás enquanto recua.',
          description: '<p>O canceronte filhote pode sacrificar uma de suas garras para se livrar de um perigo maior. Automaticamente passa em um teste para evitar uma condição de movimento (como se libertar de agarramento), mas perde um ataque de garra. Regenera em 1 mês.</p>'
        }),
        buildSpecialPower({
          name: 'Quebrar Tudo!',
          img: ICONS.combate,
          execucao: 'passive',
          flavorPhrase: 'CRUNCH! *RACK!*',
          flavorAction: 'A pressão descomunal da carapaça e das pinças tritura tábuas, portas e escudos como se fossem cascas secas.',
          description: '<p>Recebe +2 em testes de ataque para quebrar (teste total +14) e causa +1d8 pontos de dano contra objetos.</p>',
          rolls: [{ name: 'Dano Extra vs Objetos', type: 'dano', parts: [['1d8', 'impacto', '']] }],
          effects: [buildActiveEffect({
            name: 'Quebrar Tudo! (vs Objetos)',
            img: ICONS.combate,
            transfer: true,
            disabled: true,
            description: '+2 em testes de ataque para quebrar e +1d8 de dano contra objetos.',
            origin: 'Quebrar Tudo!',
            changes: [{ key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }]
          })]
        })
      ]
    }),

    // 5. Gali-gali (ND 1/4, Minúsculo)
    buildNpcActor({
      name: 'Gali-gali',
      nd: '1/4',
      papel: 'lacaio',
      tipoMonstro: 'ani',
      tamanho: 'min',
      deslocamento: '9m (6q), escalar 6m (4q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: 'Nenhum.',
      tokenTexture: T('gali-gali.png'),
      img: T('gali-gali.png'),
      atributos: { for: 0, des: 1, con: 0, int: -4, sab: 1, car: -2 },
      attributes: { pv: { value: 4, max: 4 }, pm: { value: 0, max: 0 }, defesa: { value: 11 } },
      pericias: { luta: 7, inic: 3, perc: 3, fort: 0, refl: 2, vont: -1 },
      biography: buildCanonicalBiography({
        nome: 'Gali-gali',
        citacao: 'Piu-grr!',
        citacaoAutor: 'Gali-gali',
        observador: 'O pequeno animal tem o tamanho de um ganso, com patas traseiras, minúsculos membros dianteiros e uma cauda longa, fina.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é um pequeno dinossauro nativo das selvas indômitas de Galrasia, frequentemente trazido por expedições exóticas para ser negociado no porto movimentado de Nova Malpetrim. Quando escapam das gaiolas, bandos famintos desses lagartos ágeis e curiosos vagueiam pelas ruínas alagadas da Velha Malpetrim em busca de qualquer alimento — avançando sem medo sobre mochilas e viajantes desatentos, mas disparando em fuga assim que se veem realmente feridos.',
        fonte: 'A Voz das Marés, p. 17'
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: ICONS.mordida,
          proposito: 'corpo-a-corpo',
          empunhadura: 'leve',
          ataque: 7,
          skill: 'luta',
          dano: '1d4',
          bonusDano: 4,
          tipoDano: 'perfuracao',
          flavorPhrase: 'PIU-GRR! *NHAC!*',
          flavorAction: 'O pequeno dinossauro salta com agilidade surpreendente, cravando dentes finos e afiados na primeira parte exposta.',
          description: '<p><strong>Corpo a Corpo:</strong> Mordida +7 (1d4+4, perfuração).</p>'
        })
      ]
    }),

    // 6. Kobold Patrulheiro (ND 1/2, Pequeno)
    buildNpcActor({
      name: 'Kobold Patrulheiro',
      nd: '1/2',
      papel: 'lacaio',
      tipoMonstro: 'hum',
      raca: 'Kobold',
      tamanho: 'peq',
      deslocamento: '9m (6q)',
      sentidos: 'sensibilidade à luz, visão no escuro',
      tesouro: 'Metade.',
      equipamento: 'Armadura de couro, balas x10, funda, lança.',
      tokenTexture: T('kobold-patrulheiro.png'),
      img: T('kobold-patrulheiro.png'),
      atributos: { for: 1, des: 2, con: 0, int: -1, sab: 0, car: -1 },
      attributes: { pv: { value: 6, max: 6 }, pm: { value: 0, max: 0 }, defesa: { value: 14 } },
      pericias: { luta: 9, pont: 9, inic: 4, perc: 0, fort: 3, refl: 5, vont: 0 },
      biography: buildCanonicalBiography({
        nome: 'Kobold Patrulheiro',
        citacao: 'Yap! Yap!',
        citacaoAutor: 'Kobold Patrulheiro',
        observador: 'Esta criaturinha tem menos de meio metro. Cabeça alongada, focinho proeminente, meio lagarto, meio cão. Pele escamada, variando entre o verde e vermelho.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'pertence a uma grande tribo escamada instalada em um planalto oculto nos Bosques de Allihanna, nos arredores de Malpetrim. Aproveitadores, barulhentos e covardes quando sozinhos, esses batedores descem até as ruínas para emboscar viajantes distraídos e arrastar os mais frágeis vivos de volta ao covil — fugindo em pânico ao primeiro sinal de que a caça resolveu reagir.',
        fonte: 'A Voz das Marés, p. 18'
      }),
      items: [
        buildWeaponAttack({
          name: 'Lança',
          img: ICONS.lanca,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 9,
          skill: 'luta',
          dano: '1d6',
          bonusDano: 1,
          tipoDano: 'perfuracao',
          flavorPhrase: 'YAP-YAP! Pega ele, pega vivo!',
          flavorAction: 'Gritando em frenesi, o kobold dá um bote rápido e desajeitado com sua lança fina.',
          description: '<p><strong>Corpo a Corpo:</strong> Lança +9 (1d6+1, perfuração).</p>'
        }),
        buildWeaponAttack({
          name: 'Funda',
          img: ICONS.funda,
          proposito: 'disparo',
          empunhadura: 'uma',
          alcance: 'short',
          ataque: 9,
          skill: 'pont',
          dano: '1d4',
          bonusDano: 6,
          tipoDano: 'impacto',
          flavorPhrase: 'FIU-ZUM! *POC!* Toma pedrada, grandalhão!',
          flavorAction: 'Escondido atrás dos escombros, o kobold gira a tira de couro e arremessa uma bala de chumbo zumbindo pelo ar.',
          description: '<p><strong>À Distância:</strong> Funda +9 (1d4+6, impacto, alcance curto).</p>'
        }),
        buildSpecialPower({
          name: 'Peste Oportunista',
          img: ICONS.furtivo,
          execucao: 'passive',
          flavorPhrase: 'Hihihi! Ele já sangra — agora é nossa vez!',
          flavorAction: 'Vendo a guarda do inimigo aberta por um golpe anterior, o kobold aproveita para acertar onde dói mais.',
          description: '<p>Os ataques do kobold patrulheiro causam +1d4 pontos de dano contra inimigos que já sofreram dano na rodada.</p>',
          rolls: [{ name: 'Dano Extra', type: 'dano', parts: [['1d4', 'perfuracao', '']] }]
        }),
        npcEquip('Armadura de Couro', 'leve', { def: 2, pen: 0, maxAtr: 4, esp: 1, preco: 20, img: ICONS.couro, desc: '<p>Armadura de couro leve (Defesa +2). Equipamento da ficha da ameaça.</p>' }),
        buildItem({
          name: 'Balas',
          type: 'consumivel',
          img: ICONS.balas,
          description: '<p>Munição para funda (x10).</p>',
          system: { tipo: 'ammo', qtd: 10, espacos: 0.5, preco: 0.5, equipado: false }
        })
      ]
    }),

    // 7. Lacedon Lacerado (ND 1/2, Morto-vivo)
    buildNpcActor({
      name: 'Lacedon Lacerado',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'mor',
      tamanho: 'med',
      deslocamento: '1,5m (1q), natação 3m (2q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Nenhum.',
      tokenTexture: T('lacedon-lacerado.png'),
      img: T('lacedon-lacerado.png'),
      atributos: { for: 1, des: 2, con: 0, int: -5, sab: 1, car: 0 },
      attributes: { pv: { value: 15, max: 15 }, pm: { value: 0, max: 0 }, defesa: { value: 14 } },
      pericias: { luta: 7, inic: 1, perc: -1, fort: 6, refl: -1, vont: 3, furt: 4 },
      biography: buildCanonicalBiography({
        nome: 'Lacedon Lacerado',
        citacao: 'Grrr… clack…',
        citacaoAutor: 'Lacedon Lacerado',
        observador: 'Este humanoide parcialmente devorado é apenas um tronco com um braço e uma cabeça. Sua pele pútrida e inchada da água do mar é marcada por cracas e algas.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é o que restou de um desafortunado devorado pela metade e aprisionado na fossa alagada da antiga casa de banho da Velha Malpetrim. Inchado pela água salgada, coberto de cracas e movido apenas por uma fome necrótica insaciável, o morto-vivo arrasta o próprio tronco com o único braço restante para fora da latrina ao menor som de passos ou brilho de metal — um horror grotesco e patético ao mesmo tempo.',
        fonte: 'A Voz das Marés, p. 18'
      }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: ICONS.mordida,
          proposito: 'corpo-a-corpo',
          empunhadura: 'leve',
          ataque: 7,
          skill: 'luta',
          dano: '1d6',
          bonusDano: 2,
          tipoDano: 'perfuracao',
          flavorPhrase: 'GRRRR… *CRUNCH!*',
          flavorAction: 'As mandíbulas apodrecidas estalam com violência súbita, tentando cravar dentes imundos na carne quente.',
          description: '<p><strong>Corpo a Corpo:</strong> Mordida +7 (1d6+2, mais Paralisia CD 13).</p>'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: ICONS.garra,
          proposito: 'corpo-a-corpo',
          empunhadura: 'leve',
          ataque: 7,
          skill: 'luta',
          dano: '1d4',
          bonusDano: 2,
          tipoDano: 'corte',
          flavorPhrase: 'Hssss… *RASGA!*',
          flavorAction: 'O único braço inchado e coberto de cracas golpeia às cegas a partir do chão encharcado.',
          description: '<p><strong>Corpo a Corpo:</strong> Garra +7 (1d4+2, corte).</p>'
        }),
        buildSpecialPower({
          name: 'Paralisia',
          img: ICONS.veneno,
          execucao: 'passive',
          cd: 13,
          resistencia: 'Fortitude evita',
          flavorPhrase: '*Gasp…* Um frio pútrido sobe pelas veias!',
          flavorAction: 'A peçonha necrótica da mordida tenta travar os músculos da vítima por alguns instantes.',
          description: '<p>Uma criatura atingida pela mordida do laceron lacerado fica paralisada por 1d4 rodadas (Fortitude CD 13 evita e a criatura não pode mais ser paralisada por esta habilidade até o fim da cena).</p>',
          rolls: [{ name: 'Duração (rodadas)', type: 'formula', parts: [['1d4', '', '']] }]
        }),
        buildSpecialPower({
          name: 'Lacerado',
          img: ICONS.tormenta,
          execucao: 'passive',
          flavorPhrase: 'Rrrr… clack…',
          flavorAction: 'Sem pernas e com apenas um braço inteiro, a criatura luta arrastando o tronco pelo lodo.',
          description: '<p>O laceron só tem um dos braços e não possui os membros inferiores, por isso está sempre sob efeito da condição caído (já contabilizado em suas estatísticas).</p>'
        })
      ]
    }),

    // 8. Minotauro Agiota (ND 1/4)
    buildNpcActor({
      name: 'Minotauro Agiota',
      nd: '1/4',
      papel: 'lacaio',
      tipoMonstro: 'hum',
      raca: 'Minotauro',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'faro',
      tesouro: 'Nenhum.',
      tokenTexture: T('minotauro-agiota.png'),
      img: T('minotauro-agiota.png'),
      atributos: { for: 2, des: 1, con: 3, int: -1, sab: -1, car: 1 },
      attributes: { pv: { value: 9, max: 9 }, pm: { value: 0, max: 0 }, defesa: { value: 12 } },
      pericias: { luta: 7, inic: 6, perc: -1, fort: 1, refl: 4, vont: -2, inti: 3 },
      biography: buildCanonicalBiography({
        nome: 'Minotauro Agiota',
        citacao: 'A gente se acerta com ele depois. Mas vocês… vocês têm algo que é nosso!',
        citacaoAutor: 'Minotauro Agiota',
        observador: 'Trajando as roupas simples dos moradores de Malpetrim, este minotauro faz questão de exibir seus músculos, usando seu tamanho e força para intimidar qualquer um em seu caminho.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'ganha a vida cobrando dívidas atrasadas nos becos e tavernas do porto de Nova Malpetrim — inclusive no Polvo Canhoto durante o agitado concurso de pimentas. Sem grandes ambições ou treinamento militar, confia nos músculos largos, nos chifres e na fama intimidatória de sua gente para resolver qualquer impasse no braço. Embora barulhentos e truculentos, não passam de capangas de rua fáceis de provocar e igualmente rápidos em recuar quando a guarda apita.',
        fonte: 'A Voz das Marés, pp. 6, 18'
      }),
      items: [
        buildWeaponAttack({
          name: 'Socão',
          img: ICONS.combate,
          proposito: 'corpo-a-corpo',
          empunhadura: 'leve',
          ataque: 7,
          skill: 'luta',
          dano: '1d4',
          bonusDano: 2,
          tipoDano: 'impacto',
          flavorPhrase: 'Devolve o ouro ou engole os dentes, otário!',
          flavorAction: 'Estalando os nós dos dedos, o minotauro gira o ombro e desfere um cruzado pesado de briga de taverna.',
          description: '<p><strong>Corpo a Corpo:</strong> Socão +7 (1d4+2, impacto).</p>'
        }),
        buildWeaponAttack({
          name: 'Chifres',
          img: ICONS.derrubar,
          proposito: 'corpo-a-corpo',
          empunhadura: 'leve',
          ataque: 7,
          skill: 'luta',
          dano: '1d6',
          bonusDano: 2,
          tipoDano: 'perfuracao',
          flavorPhrase: 'MUUUU! Abre caminho!',
          flavorAction: 'O touro abaixa a cabeça num bufo furioso e investe entre mesas e cadeiras com os chifres em riste.',
          description: '<p><strong>Corpo a Corpo:</strong> Chifres +7 (1d6+2, perfuração).</p>'
        }),
        buildSpecialPower({
          name: 'Valentão',
          img: ICONS.ataque,
          execucao: 'passive',
          flavorPhrase: 'Haha! Gostou do chão? Agora fica aí!',
          flavorAction: 'Covarde quando pode, o agiota bate mais forte justamente contra quem perdeu o equilíbrio ou ficou de costas.',
          description: '<p>O minotauro agiota recebe +2 em testes de ataque e rolagens de dano contra inimigos caídos, desprevenidos, flanqueados ou indefesos.</p>',
          effects: [buildActiveEffect({
            name: 'Valentão (vs alvo vulnerável)',
            img: ICONS.ataque,
            transfer: true,
            disabled: true,
            description: '+2 em testes de ataque e rolagens de dano contra inimigos caídos, desprevenidos, flanqueados ou indefesos.',
            origin: 'Valentão',
            changes: [
              { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
              { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
            ]
          })]
        })
      ]
    }),

    // 9. Sala de Mangue (Perigo Complexo ND 1)
    buildHazardActor({
      name: 'Sala de Mangue (Perigo Complexo ND 1)',
      nd: '1',
      img: T('2mtt/swamptrapper1.png'),
      tokenTexture: T('2mtt/swamptrapper1.png'),
      goal: 'Atravessar a sala enlameada (acumular 3 sucessos). Fonte: A Voz das Marés, pp. 11–12.',
      effects: 'Para cada falha, o personagem afunda no lamaçal; com 3 falhas faz teste de Vontade (CD 14) para não ficar abalado. Após a 4ª falha, não afunda mais, mas não consegue se mover sozinho e precisa de ajuda de um aliado.',
      actions: '<ul><li><strong>Correr (Atletismo CD 15):</strong> sucesso por 10+ (ou 20 natural) conta como dois.</li><li><strong>Equilibrar-se (Acrobacia CD 13):</strong> usa escombros; sucesso por 10+ (ou 20 natural) conta como dois.</li><li><strong>Procurar Rota (Percepção CD 15):</strong> +5 em testes de correr e equilibrar-se durante o perigo; falha faz afundar.</li><li><strong>Puxar Outro (Atletismo CD 20):</strong> carrega aliado próximo (1 sucesso para ambos; +5 com corda ou vara de 3m); falha afunda ambos.</li></ul>'
    })
  ];

  // 19 Itens standalone completos com ActiveEffects canônicos
  const items = [
    {
      item: buildWeaponItem({
        name: 'Lança Certeira',
        img: ICONS.lanca,
        proposito: 'corpo-a-corpo',
        empunhadura: 'uma',
        dano: '1d6',
        tipoDano: 'perfuracao',
        preco: 302,
        espacos: 1,
        melhorias: ['certeira'],
        description: '<p>Uma lança aprimorada (<strong>Certeira</strong>) que fornece +1 em testes de ataque. Encontrada com os capangas de Deenar. <em>Fonte: A Voz das Marés, p. 9.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Melhoria: Certeira',
        img: ICONS.lanca,
        transfer: true,
        description: '+1 em testes de ataque.',
        origin: 'Lança Certeira',
        changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }]
      })]
    },
    {
      item: buildWeaponItem({
        name: 'Espada Longa Certeira',
        img: ICONS.espadaLonga,
        proposito: 'corpo-a-corpo',
        empunhadura: 'uma',
        dano: '1d8',
        tipoDano: 'corte',
        criticoM: 19,
        criticoX: 2,
        preco: 315,
        espacos: 1,
        melhorias: ['certeira'],
        description: '<p>Espada longa aprimorada (<strong>Certeira</strong>): fornece +1 em testes de ataque. <em>Fonte: A Voz das Marés, p. 12 (Tabela 2-1).</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Melhoria: Certeira',
        img: ICONS.espadaLonga,
        transfer: true,
        description: '+1 em testes de ataque.',
        origin: 'Espada Longa Certeira',
        changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }]
      })]
    },
    {
      item: buildWeaponItem({
        name: 'Espada Longa',
        img: ICONS.espadaLonga,
        proposito: 'corpo-a-corpo',
        empunhadura: 'uma',
        dano: '1d8',
        tipoDano: 'corte',
        criticoM: 19,
        criticoX: 2,
        preco: 15,
        espacos: 1,
        description: '<p>Espada longa comum encontrada nos tesouros da casa inundada. <em>Fonte: A Voz das Marés, p. 12.</em></p>'
      }),
      effects: []
    },
    {
      item: buildWeaponItem({
        name: 'Tridente',
        img: ICONS.tridente,
        proposito: 'corpo-a-corpo-arremesso',
        empunhadura: 'uma',
        dano: '1d8',
        tipoDano: 'perfuracao',
        preco: 15,
        espacos: 1,
        description: '<p>Arma marcial de três pontas predileta dos devotos de Oceano. <em>Fonte: A Voz das Marés, p. 17.</em></p>'
      }),
      effects: []
    },
    {
      item: buildWeaponItem({
        name: 'Lança',
        img: ICONS.lanca,
        proposito: 'corpo-a-corpo-arremesso',
        empunhadura: 'uma',
        dano: '1d6',
        tipoDano: 'perfuracao',
        preco: 2,
        espacos: 1,
        description: '<p>Lança simples utilizada por elfos-do-mar e kobolds. <em>Fonte: A Voz das Marés, pp. 16–18.</em></p>'
      }),
      effects: []
    },
    {
      item: buildWeaponItem({
        name: 'Funda',
        img: ICONS.funda,
        proposito: 'disparo',
        empunhadura: 'uma',
        alcance: 'short',
        dano: '1d4',
        tipoDano: 'impacto',
        preco: 0,
        espacos: 1,
        description: '<p>Arma de disparo simples usada por kobolds patrulheiros. <em>Fonte: A Voz das Marés, p. 18.</em></p>'
      }),
      effects: []
    },
    {
      item: buildArmorItem({
        name: 'Couraça Reforçada',
        img: ICONS.couraca,
        tipo: 'pesada',
        defesa: 6,
        penalidade: -5,
        maxAtr: 2,
        preco: 800,
        espacos: 2,
        description: '<p>Couraça aprimorada (<strong>Reforçada</strong>): fornece +1 na Defesa (total +6), mas penalidade de armadura aumentada em –1 (total –5). <em>Fonte: A Voz das Marés, p. 12 (Tabela 2-1).</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Couraça Reforçada (+6 Def / -5 PDA)',
        img: ICONS.couraca,
        transfer: true,
        description: 'Aplica bônus de Defesa +6 e penalidade de armadura -5 em Acrobacia, Furtividade e Ladinagem.',
        origin: 'Couraça Reforçada',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '6' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-5' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-5' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-5' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Cota de Malha',
        img: ICONS.cota,
        tipo: 'pesada',
        defesa: 6,
        penalidade: -2,
        maxAtr: 2,
        preco: 150,
        espacos: 4,
        description: '<p>Armadura pesada de anéis metálicos entrelaçados (+6 Defesa, –2 penalidade). <em>Fonte: A Voz das Marés, p. 12.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Cota de Malha (+6 Def / -2 PDA)',
        img: ICONS.cota,
        transfer: true,
        description: 'Defesa +6 e penalidade de armadura -2.',
        origin: 'Cota de Malha',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '6' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Gibão de Escamas',
        img: ICONS.gibao,
        tipo: 'leve',
        defesa: 4,
        penalidade: -3,
        maxAtr: 4,
        preco: 25,
        espacos: 2,
        description: '<p>Gibão confeccionado com escamas de peixe (+4 Defesa, –3 penalidade). <em>Fonte: A Voz das Marés, p. 17.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Gibão de Escamas (+4 Def / -3 PDA)',
        img: ICONS.gibao,
        transfer: true,
        description: 'Defesa +4 e penalidade de armadura -3.',
        origin: 'Gibão de Escamas',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '4' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-3' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-3' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-3' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Armadura de Couro',
        img: ICONS.couro,
        tipo: 'leve',
        defesa: 2,
        penalidade: 0,
        maxAtr: 4,
        preco: 20,
        espacos: 1,
        description: '<p>Armadura leve de couro (+2 Defesa). <em>Fonte: A Voz das Marés, p. 18.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Couro (+2 Def)',
        img: ICONS.couro,
        transfer: true,
        description: 'Defesa +2.',
        origin: 'Armadura de Couro',
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Armadura Acolchoada',
        img: ICONS.acolchoada,
        tipo: 'leve',
        defesa: 1,
        penalidade: 0,
        maxAtr: 4,
        preco: 5,
        espacos: 1,
        description: '<p>Armadura leve acolchoada (+1 Defesa). <em>Fonte: A Voz das Marés, p. 17.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Acolchoada (+1 Def)',
        img: ICONS.acolchoada,
        transfer: true,
        description: 'Defesa +1.',
        origin: 'Armadura Acolchoada',
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }]
      })]
    },
    {
      item: buildItem({
        name: 'Dado de Nimb (Seis Faces)',
        type: 'consumivel',
        img: ICONS.amuleto,
        description: '<p>Um amuleto relacionado a Nimb, o Deus do Caos. O personagem pode usar o dado para receber <strong>+2 em um único teste</strong>; uma vez usado, o dado desaparece. Devotos de Khalmyr e paladinos sofrem o efeito contrário (<strong>–2</strong>) se tentarem usá-lo! <em>Fonte: A Voz das Marés, p. 9 (Tabela 1-2).</em></p>',
        system: { tipo: 'alchemy', qtd: 1, espacos: 0.5, preco: 0, ativacao: { execucao: 'free', custo: 0 } }
      }),
      effects: [
        buildActiveEffect({
          name: 'Bênção de Nimb (+2 em 1 teste)',
          img: ICONS.amuleto,
          transfer: false,
          description: '+2 em um único teste (consumível).',
          origin: 'Dado de Nimb',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }]
        }),
        buildActiveEffect({
          name: 'Maldição de Khalmyr / Paladino (-2)',
          img: ICONS.amuleto,
          transfer: false,
          disabled: true,
          description: '-2 em um único teste para devotos de Khalmyr ou paladinos.',
          origin: 'Dado de Nimb',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '-2' }]
        })
      ]
    },
    {
      item: buildItem({
        name: 'Óleo de Baleia',
        type: 'consumivel',
        img: ICONS.oleo,
        description: '<p>Pote de vidro selado com líquido esbranquiçado e transparente entregue por Takifugo. Ungido sobre armas, permite ignorar parte das penalidades de combate submerso. <em>Fonte: A Voz das Marés, p. 7.</em></p>',
        system: { tipo: 'alchemy', qtd: 1, espacos: 0.5, preco: 0, ativacao: { execucao: 'action', custo: 0 } }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Bálsamo Restaurador',
        type: 'consumivel',
        img: ICONS.balsamo,
        description: '<p>Pasta verde e aromática que recupera <strong>2d4 PV</strong> ao ser aplicada. <em>Fonte: A Voz das Marés, pp. 9, 12.</em></p>',
        system: {
          tipo: 'alchemy',
          qtd: 1,
          espacos: 0.5,
          preco: 10,
          ativacao: { execucao: 'action', custo: 0 },
          rolls: [{ name: 'Cura', type: 'cura', parts: [['2d4', 'curapv', '']] }]
        }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Essência de Mana',
        type: 'consumivel',
        img: ICONS.essencia,
        description: '<p>Líquido translúcido que recupera <strong>1d4 PM</strong> ao ser ingerido. <em>Fonte: A Voz das Marés, pp. 9, 12–13.</em></p>',
        system: {
          tipo: 'alchemy',
          qtd: 1,
          espacos: 0.5,
          preco: 50,
          ativacao: { execucao: 'action', custo: 0 },
          rolls: [{ name: 'Recuperar PM', type: 'formula', parts: [['1d4', '', '']] }]
        }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Poção de Curar Ferimentos (2d8+2 PV)',
        type: 'consumivel',
        img: ICONS.pocao,
        description: '<p>Poção mágica que recupera <strong>2d8+2 PV</strong>. <em>Fonte: A Voz das Marés, pp. 9, 13.</em></p>',
        system: {
          tipo: 'potion',
          qtd: 1,
          espacos: 0.5,
          preco: 30,
          ativacao: { execucao: 'action', custo: 0 },
          rolls: [{ name: 'Cura', type: 'cura', parts: [['2d8+2', 'curapv', '']] }]
        }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Balas de Funda',
        type: 'consumivel',
        img: ICONS.balas,
        description: '<p>Conjunto de munição para funda. <em>Fonte: A Voz das Marés, p. 18.</em></p>',
        system: { tipo: 'ammo', qtd: 10, espacos: 0.5, preco: 0.5 }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'A Voz das Marés (Colar de Pérolas)',
        type: 'tesouro',
        img: ICONS.amuleto,
        description: '<p>Um cordão de pérolas com uma concha enfeitada de pingente que emana energia divina. Símbolo sagrado roubado de um templo de Oceano e objetivo principal da aventura. <em>Fonte: A Voz das Marés, pp. 7, 14.</em></p>',
        system: { qtd: 1, espacos: 0.5, preco: 400 }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Pérola Negra',
        type: 'tesouro',
        img: ICONS.perola,
        description: '<p>Pérola negra oferecida por Nerites ou encontrada como tesouro (T$ 140 cada). <em>Fonte: A Voz das Marés, pp. 15, 17.</em></p>',
        system: { qtd: 1, espacos: 0, preco: 140 }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Braceletes de Ouro',
        type: 'tesouro',
        img: ICONS.joia,
        description: '<p>Par de braceletes de ouro encontrados com os capangas de Deenar (T$ 25). <em>Fonte: A Voz das Marés, p. 9.</em></p>',
        system: { qtd: 1, espacos: 0.5, preco: 25 }
      }),
      effects: []
    }
  ];

  const tables = [
    {
      name: 'Tabela 1-1: Encontros no Caminho (A Voz das Marés)',
      formula: '1d6',
      img: ICONS.livro,
      description: 'Encontros aleatórios nos caminhos da Velha Malpetrim (p. 9).',
      results: [
        { range: [1, 1], text: 'Dinossauros foragidos' },
        { range: [2, 2], text: 'Patrulha kobold (x2 Kobold Patrulheiro)' },
        { range: [3, 3], text: 'Capangas de Deenar (x4 Capanga de Deenar)' },
        { range: [4, 4], text: 'O fantasma do Macaco Caolho (role Tabela 1-2)' },
        { range: [5, 5], text: 'Desabamentos (Percepção CD 15 / Reflexos CD 18, 2d6 impacto)' },
        { range: [6, 6], text: 'Nada? Nada (onda súbita, Reflexos CD 20)' }
      ]
    },
    {
      name: 'Tabela 1-2: Eventos Estranhos (A Voz das Marés)',
      formula: '1d6',
      img: ICONS.amuleto,
      description: 'Eventos do Fantasma do Macaco Caolho Empalhado (p. 9).',
      results: [
        { range: [1, 2], text: 'T$ 1d6+1 desaparecem da bolsa do personagem.' },
        { range: [3, 4], text: 'Nada acontece.' },
        { range: [5, 5], text: 'Encontra 1d4 essências de mana e 1d6 bálsamos restauradores.' },
        { range: [6, 6], text: 'Encontra um Dado de Nimb (+2 em 1 teste; -2 para devotos de Khalmyr/paladinos).' }
      ]
    },
    {
      name: 'Tabela 2-1: Recompensas da Casa (A Voz das Marés)',
      formula: '1d10',
      img: ICONS.joia,
      description: 'Tesouros encontrados na casa alagada da Velha Malpetrim (p. 12).',
      results: [
        { range: [1, 1], text: 'T$ 10' },
        { range: [2, 2], text: '1d4-1 bálsamos restauradores' },
        { range: [3, 3], text: '1d10 x 10 T$' },
        { range: [4, 4], text: '1 essência de mana' },
        { range: [5, 5], text: 'Uma espada longa' },
        { range: [6, 6], text: 'Uma cota de malha' },
        { range: [7, 7], text: '1d4+1 bálsamos restauradores' },
        { range: [8, 8], text: '1d4 essências de mana' },
        { range: [9, 9], text: 'Uma espada longa certeira (+1 em testes de ataque)' },
        { range: [10, 10], text: 'Uma couraça reforçada (+6 Defesa, -5 penalidade)' }
      ]
    }
  ];

  const journals = buildVozDasMaresJournal();

  const macros = [
    {
      name: 'Rastreador: Teste Estendido, Sala de Mangue & Ar Molhado (A Voz das Marés)',
      type: 'script',
      img: ICONS.agua,
      command: `(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const FLAG = "vozDasMaresTracker";
    const state = foundry.utils.mergeObject(
      { sucessos: 0, falhas: 0, submerso: false },
      game.user.getFlag("world", FLAG) || {}
    );
    const save = async (next, msg) => {
      await game.user.setFlag("world", FLAG, next);
      if (msg) await ChatMessage.create({ content: msg });
    };
    const packTab = game.packs.get("compendios-para-t20.pub-voz-mares-tabelas");
    const tables = packTab ? await packTab.getIndex() : [];
    new Dialog({
      title: "A Voz das Marés — Rastreador do Mestre",
      content: \`<form style="display:flex;flex-direction:column;gap:6px;">
        <p><b>Sala de Mangue (ND 1):</b> Sucessos: <b>\${state.sucessos}/3</b> | Falhas: <b>\${state.falhas}/4</b></p>
        <p><b>Combate Submerso:</b> \${state.submerso ? "Ativo (corte/impacto metade, camuflagem/cobertura leve)" : "Inativo"}</p>
      </form>\`,
      buttons: {
        suc: { label: "+1 Sucesso", callback: () => save({ ...state, sucessos: state.sucessos + 1 }, "<p><strong>Sala de Mangue:</strong> +1 sucesso!</p>") },
        fal: { label: "+1 Falha", callback: () => save({ ...state, falhas: state.falhas + 1 }, "<p><strong>Sala de Mangue:</strong> +1 falha (afundando)!</p>") },
        tab: {
          label: "Rolar Tabela 2-1",
          callback: async () => {
            if (!tables.size) return ui.notifications.warn("Pack pub-voz-mares-tabelas vazio.");
            const entry = tables.contents.find((t) => t.name.includes("2-1")) || tables.contents[0];
            const doc = await packTab.getDocument(entry._id);
            await doc?.draw({ displayChat: true });
          }
        },
        reset: { label: "Zerar", callback: () => save({ sucessos: 0, falhas: 0, submerso: false }) }
      },
      default: "suc"
    }).render(true);
  } catch (err) {
    console.error("[compendios-para-t20] Erro macro A Voz das Marés:", err);
    ui.notifications?.error("Erro na macro A Voz das Marés: " + (err?.message || err));
  }
})();
`
    }
  ];

  return {
    id: 'PUB-VOZ-DAS-MARES',
    titulo: 'A Voz das Marés',
    tituloCurto: 'A Voz das Marés',
    packPrefix: 'pub-voz-mares',
    basePath: 'packs/publicacoes/a-voz-das-mares',
    folderRaiz: 'Tormenta 20 — Livros & Aventuras',
    folderNome: 'A Voz das Marés',
    actors,
    items,
    tables,
    journals,
    macros,
    requireFullJournalLinks: true,
    requireImmersiveFlavor: true
  };
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  buildAndWriteMaterial(buildSpec(), { apply })
    .then((res) => console.log(JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error('❌', err.message);
      process.exit(1);
    });
}

module.exports = { buildSpec };
