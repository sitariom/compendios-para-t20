#!/usr/bin/env node
/**
 * Habilidades/Poderes/Truques da Nova Classe Treinador (PDF pp. 18–23, livro pp. 16–21)
 * e Habilidades Exclusivas das 14 Classes Variantes (PDF pp. 24–47, livro pp. 22–45).
 * PUB-HEROIS-DE-ARTON — Tormenta 20 — Heróis de Arton (JdA).
 */

const { makePowerEntry, buildActiveEffect } = require('./helpers');

const VARIANT_ICONS = {
  treinador: 'systems/tormenta20/icons/poderes/classes/conjuradores/empatia-selvagem.webp',
  alquimista: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
  atleta: 'systems/tormenta20/icons/poderes/classes/combatentes/casca-grossa.webp',
  burgues: 'systems/tormenta20/icons/poderes/classes/especialistas/riqueza.webp',
  duelista: 'systems/tormenta20/icons/poderes/classes/combatentes/duelo.webp',
  ermitao: 'systems/tormenta20/icons/poderes/classes/conjuradores/caminhos-ermos.webp',
  inovador: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-extra.webp',
  'machado-de-pedra': 'systems/tormenta20/icons/poderes/classes/combatentes/furia-titanica.webp',
  magimarcialista: 'systems/tormenta20/icons/poderes/classes/especialistas/magias-b.webp',
  necromante: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-c.webp',
  santo: 'systems/tormenta20/icons/poderes/classes/combatentes/aura-sagrada.webp',
  seteiro: 'systems/tormenta20/icons/poderes/classes/especialistas/olho-do-dragao.webp',
  usurpador: 'systems/tormenta20/icons/poderes/classes/conjuradores/mao-divindade.webp',
  vassalo: 'systems/tormenta20/icons/poderes/classes/combatentes/baluarte.webp',
  ventanista: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sagaz.webp'
};

function eff({ name, img, changes, description = '', origin = '', disabled = false, transfer = true }) {
  return buildActiveEffect({
    name,
    img,
    disabled,
    transfer,
    description,
    origin,
    changes: changes.map((c) => ({ key: c.key, mode: c.mode ?? 2, value: String(c.value) }))
  });
}

function vp(subtipo, folderLabel, spec) {
  const img = spec.img || VARIANT_ICONS[subtipo];
  const effects = (spec.effects || []).map((e) => eff({ ...e, img: e.img || img, origin: spec.name }));
  return makePowerEntry({
    name: spec.name,
    tipo: 'classe',
    subtipo,
    execucao: spec.execucao || 'passive',
    custo: spec.custo ?? 0,
    requisitos: spec.requisitos || '',
    page: spec.page,
    img,
    tags: spec.tags || [folderLabel],
    folderPath: spec.folderPath || ['Classe', folderLabel],
    description: spec.description,
    effects
  });
}

/* ============================================================================
 * NOVA CLASSE: TREINADOR (livro pp. 16–21)
 * ============================================================================ */

const TREINADOR = [
  // Habilidades de Classe (7)
  {
    name: 'Direcionar',
    page: 17,
    custo: 2,
    tags: ['Treinador', 'Habilidade de Classe'],
    description: '<p>Se o seu melhor amigo estiver em alcance curto e fizer um teste de perícia, você pode gastar 2 PM para somar seu Carisma no teste dele.</p>'
  },
  {
    name: 'Melhor Amigo',
    page: 17,
    tags: ['Treinador', 'Habilidade de Classe'],
    description: '<p>Você recebe um melhor amigo, um parceiro especial que o acompanha em suas aventuras (regras completas na p. 20). Ele começa com dois truques a sua escolha e recebe um novo truque a cada três níveis seguintes (4º, 7º, 10º, 13º, 16º e 19º). Caso seu melhor amigo morra, você fica atordoado por 1d4 rodadas. Você pode treinar um novo melhor amigo com um mês de trabalho.</p><p><strong>Ficha Base:</strong> Pequeno/Médio/Grande; For 1, Des 1, Con 1, Int –4, Sab 1, Car 0; PV 16 + Con (+4 + Con por nível); sem PM (usa os do treinador); 3 perícias treinadas; Defesa 10 + Des + Car do treinador + metade do nível; Desl. 12m; 1 arma natural (1d8, x2). Tipos: <em>Animal</em>, <em>Construto</em>, <em>Espírito</em>, <em>Monstro</em> ou <em>Morto-Vivo</em>.</p>'
  },
  {
    name: 'Domar Criatura',
    page: 17,
    execucao: 'move',
    custo: 1,
    tags: ['Treinador', 'Habilidade de Classe'],
    description: '<p>A partir do 2º nível, você pode gastar uma ação de movimento e 1 PM para fazer um teste de Adestramento oposto ao teste de Vontade de uma criatura não inteligente em alcance curto. Se vencer, causa 2d8 pontos de dano psíquico não letal; se perder, causa metade. Se a criatura for reduzida a 0 ou menos PV, ela se rende. A cada quatro níveis (6º, 10º, 14º, 18º), pode gastar +1 PM para aumentar o dano em +2d8.</p><p>A partir do 5º nível, ao render uma criatura com ND igual ou menor que seu nível, pode gastar PM igual ao ND dela para curar todos os PV perdidos por esta habilidade e controlá-la até o fim da cena. A partir do 8º nível, se o ND for igual ou menor que seu nível –3, ela fica com você até o fim do dia (conta no limite de parceiros).</p>'
  },
  {
    name: 'Treino Especializado: Conquistar pelos Números',
    page: 19,
    tags: ['Treinador', 'Habilidade de Classe', 'Treino Especializado'],
    requisitos: '5º nível de treinador.',
    description: '<p>Você recebe um segundo melhor amigo. Uma vez por rodada, quando faz uma ação padrão com um de seus melhores amigos, você pode gastar 3 PM para fazer uma ação padrão com o outro.</p>'
  },
  {
    name: 'Treino Especializado: Treino Intensivo',
    page: 19,
    tags: ['Treinador', 'Habilidade de Classe', 'Treino Especializado'],
    requisitos: '5º nível de treinador.',
    description: '<p>Seu melhor amigo recebe +4 PV por nível, redução de dano 5 e um truque. No 11º nível, a RD aumenta para 10 e ele recebe outro truque. No 17º nível, a RD aumenta para 15.</p>'
  },
  {
    name: 'Sincronia de Combate',
    page: 19,
    execucao: 'reaction',
    custo: 2,
    tags: ['Treinador', 'Habilidade de Classe'],
    requisitos: '6º nível de treinador.',
    description: '<p>A partir do 6º nível, uma vez por rodada, quando seu melhor amigo acerta um ataque usando a ação agredir, você pode gastar 2 PM para fazer um ataque contra o mesmo alvo.</p>'
  },
  {
    name: 'Sincronia Perfeita',
    page: 19,
    execucao: 'move',
    custo: 6,
    tags: ['Treinador', 'Habilidade de Classe'],
    requisitos: '20º nível de treinador.',
    description: '<p>No 20º nível, você pode gastar uma ação de movimento e 6 PM para entrar em um estado de sincronia perfeita com um dos seus melhores amigos. Até o fim da cena, o tamanho dele aumenta em uma categoria. Além disso, uma vez por rodada, quando usa uma ação padrão consigo mesmo, você recebe uma ação padrão extra para usar com ele.</p>'
  },

  // Poderes de Treinador (21)
  {
    name: 'Amigo Divino',
    page: 18,
    execucao: 'move',
    custo: 2,
    description: '<p>Seu melhor amigo vive em um mundo divino, mas você pode gastar uma ação de movimento e 2 PM para invocá-lo a Arton. Ele surge em um espaço desocupado em alcance curto e permanece até o fim da cena ou até você enviá-lo de volta (uma ação livre). Enquanto estiver no mundo divino e com menos da metade de seus PV, o melhor amigo tem Cura Acelerada 10.</p>'
  },
  {
    name: 'Asas Aliadas',
    page: 18,
    execucao: 'free',
    custo: 1,
    description: '<p>Uma vez por rodada, se você estiver em alcance curto de seu melhor amigo e ele usar deslocamento de voo, você pode pagar 1 PM para ser alçado aos céus. Você se desloca para um quadrado desocupado no trajeto do amigo e seu próximo ataque nesse turno conta como uma investida.</p>'
  },
  {
    name: 'Aumento de Atributo (Treinador)',
    page: 18,
    description: '<p>Você recebe +1 em um atributo. Você pode escolher este poder várias vezes, mas apenas uma vez por patamar para um mesmo atributo.</p>'
  },
  {
    name: 'Bom Garoto',
    page: 18,
    requisitos: '11º nível de treinador.',
    description: '<p>Uma vez por rodada, quando seu melhor amigo faz um acerto crítico em combate ou reduz um inimigo a 0 PV em seu turno, você recebe uma ação padrão que só pode usar consigo mesmo.</p>'
  },
  {
    name: 'Comando Defensivo',
    page: 18,
    execucao: 'reaction',
    custo: 2,
    description: '<p>Quando seu melhor amigo sofre dano, você pode gastar 2 PM para fazer um teste de Adestramento e reduzir o resultado do teste desse dano. Você pode usar esta habilidade uma vez por rodada para cada melhor amigo.</p>'
  },
  {
    name: 'Comandos Distantes',
    page: 18,
    description: '<p>O alcance de suas habilidades de treinador aumenta em uma categoria (de curto para médio, de médio para longo).</p>'
  },
  {
    name: 'Convocar Enxame',
    page: 18,
    requisitos: '5º nível de treinador.',
    description: '<p>Você aprende e pode lançar <em>Enxame de Pestes</em> (atributo-chave Carisma) e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível. Esta não é uma habilidade mágica e provém de sua capacidade de atrair criaturas (veja “Magias Simuladas”, p. 44).</p>'
  },
  {
    name: 'Coração Grande',
    page: 18,
    description: '<p>Seu limite de parceiros aumenta em +1. No 11º nível, esse limite aumenta em +1.</p>'
  },
  {
    name: 'Direcionamento Marcial',
    page: 18,
    description: '<p>Quando usa Direcionar em um teste de ataque, você também soma seu Carisma na rolagem de dano desse ataque.</p>'
  },
  {
    name: 'Domador Cativante',
    page: 18,
    description: '<p>Você soma seu Carisma no dano de Domar Criatura, e os dados de dano dessa habilidade aumentam para d10.</p>'
  },
  {
    name: 'Domador Lendário',
    page: 18,
    custo: 2,
    requisitos: 'Domador Cativante, 17º nível de treinador.',
    description: '<p>Quando usa Domar Criatura, você pode gastar +2 PM para mudar os dados de dano para d12 e atingir todos os alvos dentro do alcance.</p>'
  },
  {
    name: 'Ensinar Truque',
    page: 18,
    description: '<p>Um de seus melhores amigos aprende um truque adicional. Você pode escolher este poder uma vez por patamar por amigo.</p>'
  },
  {
    name: 'Investida Conjunta',
    page: 18,
    execucao: 'reaction',
    custo: 2,
    requisitos: 'melhor amigo montaria.',
    description: '<p>Uma vez por rodada, quando um melhor amigo no qual você está montado faz uma investida, você pode gastar 2 PM para fazer um ataque corpo a corpo (que também conta como uma investida).</p>'
  },
  {
    name: 'Líder da Matilha',
    page: 19,
    custo: 1,
    requisitos: 'Conquistar pelos Números.',
    description: '<p>Quando usa Direcionar, você pode aplicar o bônus ao próximo teste de perícia de outros melhores amigos com a mesma ação ao custo de +1 PM por amigo adicional. O bônus só afeta o teste se ele for feito até o fim do seu turno.</p>'
  },
  {
    name: 'Língua das Criaturas',
    page: 19,
    description: '<p>Você pode se comunicar com criaturas não inteligentes (Int –4 ou –5) por meio de linguagem corporal e vocalizações. Você pode usar Adestramento com essas criaturas para mudar atitude e persuasão (<em>Tormenta20</em>, p. 118).</p>'
  },
  {
    name: 'Mascote',
    page: 19,
    description: '<p>Você tem um mascote, um parceiro especial que não conta em seu limite de parceiros (comunicação por gestos em alcance médio; benefícios para você e seus melhores amigos; 1 semana e T$ 100 para treinar um novo). Pode escolher este poder várias vezes para mascotes diferentes:</p><ul><li><strong>Águia Real:</strong> 1x/rodada, +1d6 em uma rolagem de dano com arma.</li><li><strong>Bicho Preguiça:</strong> ocupa 1 item vestido; ataque natural garra (1d6, x2, corte), 1 PM para ataque extra.</li><li><strong>Camundongo Espiritual:</strong> +1 na CD de habilidades mágicas.</li><li><strong>Fada-Borboleta:</strong> –1 no custo de habilidades mágicas.</li><li><strong>Gekko Malhado:</strong> +2 na Defesa e em Reflexos.</li><li><strong>Mico-Leão Dourado:</strong> permite Ladinagem para punga em alcance curto.</li><li><strong>Minivaca:</strong> +1 em testes de ataque (dobra em investidas).</li><li><strong>Ossinhos:</strong> redução de corte, frio e perfuração 2.</li></ul>'
  },
  {
    name: 'Petisco Merecido',
    page: 19,
    execucao: 'action',
    custo: 2,
    description: '<p>Você pode gastar 2 PM para conceder +2 em Força e Destreza a um melhor amigo em alcance curto até o fim da cena.</p>',
    effects: [
      {
        name: 'Petisco Merecido (+2 For, +2 Des no melhor amigo)',
        disabled: true,
        description: 'Aplique na ficha do melhor amigo (+2 em Força e Destreza até o fim da cena).',
        changes: [
          { key: 'system.atributos.for.bonus', value: 2 },
          { key: 'system.atributos.des.bonus', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Proteção Fraterna',
    page: 19,
    execucao: 'reaction',
    custo: 2,
    description: '<p>Quando você e/ou seu melhor amigo sofre um efeito que permite um teste de resistência, se ele estiver em alcance curto, você pode gastar 2 PM para coordenar seus esforços. Os dois fazem o teste, mas ambos usam o melhor resultado. Habilidades que modificam sucesso na resistência (como Evasão) afetam ambos.</p>'
  },
  {
    name: 'Trabalho em Equipe',
    page: 19,
    requisitos: '5º nível de treinador.',
    description: '<p>Uma vez por rodada, quando você faz uma ação de movimento, seus melhores amigos recebem uma ação de movimento.</p>'
  },
  {
    name: 'Treinador Eclético',
    page: 19,
    requisitos: '6º nível de treinador.',
    description: '<p>Seus melhores amigos usam seu nível de personagem, em vez de seu nível de treinador, para calcular seus PV, modificadores de perícias e Defesa.</p>'
  },
  {
    name: 'Veterinário de Campo',
    page: 19,
    execucao: 'full',
    description: '<p>Você pode gastar uma ação completa para fazer um teste de Adestramento em um melhor amigo adjacente. Ele recupera uma quantidade de PV igual ao resultado do teste. Você só pode usar este poder uma vez por dia num mesmo alvo.</p>'
  },

  // 22 Truques do Melhor Amigo (livro p. 21)
  ...[
    {
      name: 'Alado',
      requisitos: 'Asas, 5º nível de treinador.',
      description: '<p>Seu melhor amigo ganha deslocamento de voo 15m.</p>'
    },
    {
      name: 'Amigão',
      requisitos: 'melhor amigo Grande, 7º nível de treinador.',
      description: '<p>Seu melhor amigo recebe +1 em Força e o tamanho dele muda para Enorme. Isso aumenta o dano de suas armas naturais em um passo e afeta seu modificador de Furtividade e manobras (<em>Tormenta20</em>, p. 107).</p>',
      effects: [
        {
          name: 'Amigão (+1 Força)',
          description: '+1 em Força para o melhor amigo (tamanho Enorme).',
          changes: [{ key: 'system.atributos.for.bonus', value: 1 }]
        }
      ]
    },
    {
      name: 'Amigo Feroz',
      description: '<p>Seu melhor amigo recebe +2 em testes de ataque e na margem de ameaça com suas armas naturais, e o dano delas aumenta em um passo.</p>'
    },
    {
      name: 'Amigo Protetor',
      execucao: 'reaction',
      custo: 2,
      description: '<p>Quando você sofre dano, caso seu melhor amigo esteja em alcance curto, você pode gastar 2 PM para que ele salte em sua defesa. Você sofre apenas metade do dano e o melhor amigo sofre o restante.</p>'
    },
    {
      name: 'Amigo Veterano',
      requisitos: '5º nível de treinador.',
      description: '<p>Seu amigo vira um parceiro veterano de seu tipo.</p>'
    },
    {
      name: 'Amigo Mestre',
      requisitos: 'Amigo Veterano, 11º nível de treinador.',
      description: '<p>Seu amigo veterano vira um parceiro mestre de seu tipo.</p>'
    },
    {
      name: 'Anatomia Humanoide',
      requisitos: 'construto ou morto-vivo.',
      description: '<p>Seu melhor amigo tem uma forma humanoide e Int –2 (em vez de –4). Ele não recebe uma arma natural inicial, mas tem proficiência com armas simples e armaduras leves, pode empunhar dois itens e vestir um item adicional, e tem limite de carga de 10 espaços. Só pode ser escolhido na criação do melhor amigo.</p>'
    },
    {
      name: 'Arma Natural Adicional',
      requisitos: 'animal ou monstro.',
      description: '<p>Seu melhor amigo recebe uma arma natural adicional. Quando ele faz a ação agredir com outra arma, você pode gastar 1 PM para que ele faça um ataque corpo a corpo extra com essa arma.</p>'
    },
    {
      name: 'Asas',
      description: '<p>Seu melhor amigo possui asas que podem ser usadas para pairar a 1,5m do chão com deslocamento 12m (ignora terreno difícil e imune a dano por queda, salvo inconsciente). Você pode gastar 1 PM por rodada para que ele voe com deslocamento 12m.</p>'
    },
    {
      name: 'Bote',
      requisitos: 'duas armas naturais.',
      description: '<p>Quando faz uma investida, seu melhor amigo pode atacar com todas as suas armas naturais. Todos os ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo alvo.</p>'
    },
    {
      name: 'Condicionamento Especial',
      description: '<p>O melhor amigo recebe +2 em um atributo e +1 em outro atributo, exceto Inteligência. Você pode escolher este truque uma vez por patamar.</p>'
    },
    {
      name: 'Deslocamento Especial',
      description: '<p>Seu melhor amigo recebe deslocamento de escalada ou de natação igual a seu deslocamento base. Você pode escolher este truque uma segunda vez para que ele tenha ambos os deslocamentos.</p>'
    },
    {
      name: 'Magia Inata',
      requisitos: 'espírito.',
      description: '<p>Escolha uma magia de 1º círculo, arcana ou divina. Seu melhor amigo aprende e pode lançar essa magia (atributo-chave Carisma do treinador). Você pode escolher este truque outras vezes para magias diferentes.</p>'
    },
    {
      name: 'Manobra Ensaiada',
      description: '<p>Escolha uma manobra de combate. Seu melhor amigo recebe +2 em testes de ataque para executar essa manobra e, uma vez por rodada, quando ele acerta um ataque com uma arma natural, você pode gastar 1 PM para que ele faça essa manobra contra o alvo do ataque como uma ação livre.</p>'
    },
    {
      name: 'Reanimação Sombria',
      custo: 3,
      requisitos: 'morto-vivo.',
      description: '<p>Uma vez por cena, se seu melhor amigo estiver com 0 PV ou menos, você pode gastar 3 PM por patamar para reanimá-lo com pontos de vida iguais à metade do seu máximo.</p>'
    },
    {
      name: 'Redução de Dano (Truque)',
      requisitos: '5º nível de treinador.',
      description: '<p>Seu melhor amigo recebe redução de dano 5.</p>',
      effects: [
        {
          name: 'Truque: Redução de Dano 5',
          description: 'Concede RD 5 ao melhor amigo.',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', value: 5 }]
        }
      ]
    },
    {
      name: 'Sopro',
      execucao: 'action',
      requisitos: 'construto, espírito ou monstro.',
      description: '<p>Seu melhor amigo recebe um sopro de ácido, fogo, frio ou eletricidade. Gaste uma ação padrão e PM limitados pelo seu Carisma para soprar um cone de 6m; cada PM causa 2d8 de dano do tipo escolhido (Reflexos CD Car do treinador reduz à metade).</p>'
    },
    {
      name: 'Táticas de Matilha',
      description: '<p>Se seu melhor amigo estiver flanqueando um inimigo, além do bônus normal por flanquear, recebe +2 nos testes de ataque (total +4) e nas rolagens de dano contra ele. Se você estiver flanqueando com ele, recebe os mesmos bônus.</p>'
    },
    {
      name: 'Treinamento de Companhia',
      requisitos: 'animal.',
      description: '<p>Seu melhor amigo recebe uma ação de movimento adicional nos turnos dele (apenas para se deslocar).</p>'
    },
    {
      name: 'Treinamento Defensivo',
      description: '<p>Seu melhor amigo passa a receber um bônus na Defesa igual ao seu nível (em vez de metade do nível).</p>'
    },
    {
      name: 'Treinamento Marcial',
      description: '<p>Seu melhor amigo recebe +2 em testes de ataque e rolagens de dano (+1 por patamar acima de iniciante). Se ele possuir o truque Anatomia Humanoide, também recebe proficiência com armas marciais, armaduras pesadas e escudos.</p>'
    },
    {
      name: 'Veloz',
      description: '<p>Seu melhor amigo recebe +2 na Defesa e +3m em seus deslocamentos e se torna treinado em Atletismo (se já for, recebe +2 nessa perícia).</p>',
      effects: [
        {
          name: 'Veloz (+2 Defesa, +3m deslocamento)',
          description: '+2 na Defesa e +3m em deslocamento para o melhor amigo.',
          changes: [
            { key: 'system.attributes.defesa.outros', value: 2 },
            { key: 'system.attributes.movement.walk', value: 3 }
          ]
        }
      ]
    }
  ].map((t) => ({
    ...t,
    page: 21,
    tags: ['Treinador', 'Truque', 'Melhor Amigo'],
    folderPath: ['Classe', 'Treinador', 'Truques']
  }))
];

/* ============================================================================
 * 14 CLASSES VARIANTES (livro pp. 22–45)
 * ============================================================================ */

const ALQUIMISTA = [
  {
    name: 'Laboratório Pessoal',
    page: 23,
    description: '<p>Você começa o jogo com instrumentos de alquimista aprimorados e 10 itens alquímicos com preço total de até T$ 300.</p>'
  },
  {
    name: 'Mistura Básica',
    page: 23,
    requisitos: '3º nível de alquimista.',
    description: '<p>A partir do 3º nível, você pode usar catalisadores em itens alquímicos como se fossem magias.</p>'
  },
  {
    name: 'Aplicação Rápida',
    page: 23,
    execucao: 'full',
    custo: 2,
    requisitos: '5º nível de alquimista.',
    description: '<p>No 5º nível, você pode gastar uma ação completa e 2 PM para usar dois preparados alquímicos ao mesmo tempo. Você precisa ter ambos em suas mãos ou ser capaz de sacá-los como ação livre.</p>'
  },
  {
    name: 'Magia Engarrafada',
    page: 23,
    requisitos: '7º nível de alquimista.',
    description: '<p>No 7º nível, você pode usar Mistura Básica e Aplicação Rápida em poções.</p>'
  },
  {
    name: 'Odores Alquímicos',
    page: 23,
    execucao: 'full',
    requisitos: '8º nível de alquimista.',
    description: '<p>A partir do 8º nível, você pode gastar uma ação completa para detectar a presença de itens alquímicos e poções em alcance médio, descobrindo tipo e uso geral de itens alquímicos ou magia emulada e PM gastos em poções.</p>'
  },
  {
    name: 'Fabricar Emulsão',
    page: 23,
    requisitos: '9º nível de alquimista.',
    description: '<p>No 9º nível, você aprende a fabricar emulsões com 1 encanto (2 encantos no 13º nível e 3 no 17º nível). Usar uma emulsão é ação padrão e concede seus encantos a um item até o fim da cena (conta no limite de encantos). Emulsões não são comercializadas.</p><table><thead><tr><th>Encantos</th><th>Custo de Fabricação</th><th>CD</th></tr></thead><tbody><tr><td>1</td><td>T$ 250</td><td>25</td></tr><tr><td>2</td><td>T$ 750</td><td>30</td></tr><tr><td>3</td><td>T$ 1.500</td><td>35</td></tr></tbody></table>'
  },
  {
    name: 'Bombardeio Eficiente',
    page: 24,
    custo: 1,
    requisitos: '11º nível de alquimista.',
    description: '<p>A partir do 11º nível, quando usa um preparado alquímico ou uma poção que causa dano, você pode gastar 1 PM para que esse item ignore 10 pontos da redução de dano das criaturas atingidas.</p>'
  },
  {
    name: 'Pedra Filosofal',
    page: 24,
    requisitos: '20º nível de alquimista.',
    description: '<p>Enquanto estiver de posse de sua pedra filosofal, você tem Cura Acelerada 10 e rola dois dados em testes de Fortitude, usando o melhor. Se você ou um aliado em alcance curto for reduzido a 0 PV ou morrer, pode sacrificar a pedra para aplicar o efeito básico de <em>Segunda Chance</em> (reconstruindo até corpos destruídos/desintegrados). Fabricar outra custa 1 semana e T$ 18.000.</p>'
  }
];

const ATLETA = [
  {
    name: 'Façanha Atlética',
    page: 24,
    description: '<p>Quando faz um teste de perícia, você pode gastar uma quantidade de PM a sua escolha (limitada pela sua Força). Para cada PM que gastar, recebe +2 no teste.</p>'
  },
  {
    name: 'Arremesso Atlético',
    page: 24,
    requisitos: '2º nível de atleta.',
    description: '<p>No 2º nível, o alcance de seus ataques com armas de arremesso aumenta em um passo e você pode usar o dano de Briga no lugar do dano básico da arma. A partir do 10º nível, seus ataques com armas de arremesso contam como ataques desarmados para efeito de suas habilidades de lutador.</p>'
  },
  {
    name: 'Poderio Muscular',
    page: 25,
    requisitos: '2º nível de atleta.',
    description: '<p>No 2º nível, você aprende e pode lançar <em>Primor Atlético</em>, mas apenas em si mesmo. Esta não é uma habilidade mágica e provém de seu extenso treinamento físico (veja “Magias Simuladas”, p. 44).</p>'
  },
  {
    name: 'Mais Alto e Mais Rápido',
    page: 25,
    requisitos: '5º nível de atleta.',
    description: '<p>No 5º nível, seu deslocamento aumenta em +3m e você recebe deslocamento de escalada e natação igual à metade do seu deslocamento normal (ou +3m se já possuir). Você soma seu nível de atleta no total de rodadas para prender a respiração.</p>',
    effects: [
      {
        name: 'Mais Alto e Mais Rápido (+3m deslocamento)',
        description: '+3m no deslocamento base.',
        changes: [{ key: 'system.attributes.movement.walk', value: 3 }]
      }
    ]
  },
  {
    name: 'Disciplina Atlética',
    page: 25,
    execucao: 'reaction',
    custo: 2,
    requisitos: '9º nível de atleta.',
    description: '<p>A partir do 9º nível, quando falha em um teste de resistência, você pode gastar 2 PM para rolar esse teste novamente, usando Atletismo no lugar da perícia original.</p>'
  },
  {
    name: 'Corpo Ideal',
    page: 25,
    requisitos: '20º nível de atleta.',
    description: '<p>Você atinge o ápice físico de um corpo mortal: recebe imunidade a cansaço, condições de metabolismo e veneno, redução de dano 10 e seu dano desarmado e com armas de arremesso aumenta para 2d10 (criaturas Médias).</p>',
    effects: [
      {
        name: 'Corpo Ideal (RD 10)',
        description: 'Redução de dano 10 (e imunidades físicas).',
        changes: [{ key: 'system.tracos.resistencias.dano.bonus', value: 10 }]
      }
    ]
  }
];

const BURGUES = [
  {
    name: 'Meios de Produção',
    page: 26,
    description: '<p>No início de cada aventura, você recebe T$ 100 em dinheiro, itens mundanos ou poções a sua escolha. Esse valor aumenta para T$ 300 no patamar veterano, T$ 600 no campeão e T$ 1.000 no lenda.</p>'
  },
  {
    name: 'Poder Monetário',
    page: 26,
    description: '<p>Quando usa uma habilidade com um custo em PM, você pode consumir tibares de ouro (limitado pelo seu Carisma) — cada TO consumido paga 1 PM. Limite diário igual ao seu nível (dobro do nível a partir do 5º).</p>'
  },
  {
    name: 'Desmoralizar',
    page: 26,
    requisitos: '2º nível de burguês.',
    description: '<p>No 2º nível, você aprende e pode lançar <em>Perdição</em> (aprimoramentos como clérigo do seu nível), mas apenas em criaturas inteligentes (Int –3 ou maior). Magia simulada não mágica (p. 44). <em>Mental.</em></p>'
  },
  {
    name: 'Negociante Nato',
    page: 27,
    requisitos: '3º nível de burguês.',
    description: '<p>Ao chegar em uma nova comunidade, gaste 1 dia e faça um teste de Diplomacia (CD 20). Se passar, vende itens por 60% do preço (+10% a cada 10 pontos acima da CD, máx. 100%). Não acumula com barganha.</p>'
  },
  {
    name: 'Suborno',
    page: 27,
    requisitos: '4º nível de burguês.',
    description: '<p>No 4º nível, você aprende e pode lançar <em>Enfeitiçar</em> (atributo-chave Carisma; magia simulada, p. 44). A CD aumenta em +2 se você tiver consumido pelo menos 1 tibar de ouro para pagar seu custo.</p>'
  },
  {
    name: 'Ostentação',
    page: 27,
    requisitos: '5º nível de burguês.',
    description: '<p>A partir do 5º nível, você pode se beneficiar de um item vestido adicional. Além disso, a CD para resistir às suas habilidades de burguês aumenta em +1 para cada tipo de modificação ostentosa que possuir: banhado a ouro, cravejado de gemas ou de mitral (até +3).</p>'
  },
  {
    name: 'Novo Rico',
    page: 27,
    requisitos: '9º nível de burguês.',
    description: '<p>No 9º nível, para cada item mágico que você estiver vestindo, você recebe +1 PM por nível de poder do item (somente após 1 dia de uso).</p>'
  },
  {
    name: 'Magnata',
    page: 27,
    requisitos: '20º nível de burguês.',
    description: '<p>Quando você usa Desmoralizar, a penalidade em testes de ataque também se aplica à CD das habilidades das criaturas afetadas. Sempre que consome um tibar de ouro para pagar o custo em PM de uma habilidade, recebe 10 PV temporários cumulativos até o fim da cena.</p>'
  }
];

const DUELISTA = [
  {
    name: 'Duelo (Duelista)',
    page: 28,
    execucao: 'free',
    custo: 2,
    description: '<p>Você pode gastar 2 PM para escolher um oponente em alcance curto e receber +2 em testes de ataque e rolagens de dano contra ele até o fim da cena. Se atacar outro oponente, o bônus termina. A cada cinco níveis (6º, 11º, 16º), pode gastar +1 PM para aumentar o bônus em +1.</p>'
  },
  {
    name: 'Escola de Duelo',
    page: 28,
    requisitos: '2º nível de duelista.',
    description: '<p>Escolha uma escola de duelo (permanente):</p><ul><li><strong>Escola Ambidestra:</strong> empunhando duas armas (ao menos uma leve), +2 na Defesa e em Reflexos.</li><li><strong>Escola Clássica:</strong> arma corpo a corpo em uma mão e nada na outra, +2 em rolagens de dano com essa arma.</li><li><strong>Escola de Tiro:</strong> proficiência com armas de fogo leves e de uma mão (se já possuir, pode usar habilidades de bucaneiro nelas).</li></ul>',
    effects: [
      {
        name: 'Escola Ambidestra (+2 Def e Refl)',
        disabled: true,
        description: 'Ative se escolheu Escola Ambidestra e estiver empunhando duas armas (ao menos uma leve).',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Truques de Capa',
    page: 28,
    custo: 2,
    requisitos: '4º nível de duelista.',
    description: '<p>Usando uma capa esvoaçante, você pode gastar 2 PM e a ação indicada para um dos efeitos:</p><ul><li><strong>Capa Inoportuna (Livre):</strong> reduz a ação para fintar em um passo até o fim do turno.</li><li><strong>Distração Oportuna (Reação):</strong> +5 em um teste de Reflexos ou Vontade.</li><li><strong>Efeito Dramático (Livre):</strong> +5 em um teste de perícia baseada em Carisma nesse turno.</li><li><strong>Impulso (Livre):</strong> deslocamento +9m e +5 em Acrobacia e Atletismo por 1 rodada.</li><li><strong>Paraquedas (Reação):</strong> reduz dano de queda em 6d6.</li><li><strong>Rasgar a Capa (Reação):</strong> reduz um dano à metade (destrói a capa).</li></ul>'
  },
  {
    name: 'Técnica Avançada',
    page: 28,
    requisitos: '10º nível de duelista.',
    description: '<p>Aprimoramento conforme sua escola (só funciona enquanto estiver usando-a):</p><ul><li><strong>Ambidestra:</strong> 1x/rodada, se errarem ataque contra você, 1 PM para ataque corpo a corpo contra o atacante.</li><li><strong>Clássica:</strong> dano aumenta para +5; 1x/rodada ao agredir, 1 PM para ataque extra se ao menos um ataque for crítico.</li><li><strong>Tiro:</strong> dano de armas de fogo aumenta em 1 passo e alcance em 1 categoria.</li></ul>'
  },
  {
    name: 'Duelista Lendário',
    page: 29,
    custo: 1,
    requisitos: '20º nível de duelista.',
    description: '<p>Quando faz um ataque utilizando sua escola de duelo, pode gastar 1 PM para rolá-lo novamente. Quando um oponente o ataca enquanto usa sua escola, pode gastar 1 PM para forçá-lo a rolar o teste novamente (1x por ataque).</p>'
  }
];

const ERMITAO = [
  {
    name: 'Empatia Selvagem (Ermitão)',
    page: 29,
    description: '<p>Como o druida básico, mas você também pode se comunicar com criaturas vegetais não inteligentes (Int –4 ou –5) e espíritos.</p>'
  },
  {
    name: 'Sítio Sagrado',
    page: 30,
    requisitos: '3º nível de ermitão.',
    description: '<p>Você assume uma área erma com 5 km de raio como refúgio sagrado (se destruída, perde todos os PM até criar um novo sítio entre aventuras). Inclui:</p><ul><li><strong>Aliados da Natureza:</strong> no 7º nível, animais são amistosos e espíritos/monstros indiferentes no sítio (+1 passo no 15º nível).</li><li><strong>Terreno Associado:</strong> escolha aquático, ártico, colina, deserto, floresta, montanha, pântano, planície ou subterrâneo; soma Sab (mín. +1) em Furtividade, Percepção, Misticismo, Religião e Sobrevivência nesse terreno. No 7º nível (+4 em 4), novo terreno ou +2 em um existente.</li><li><strong>Caminhos Sagrados:</strong> ignora terreno difícil natural e +10 na CD para rastreá-lo no terreno associado.</li><li><strong>Base:</strong> conta como base básica; metade do custo para ampliar porte e construir cômodos.</li></ul>'
  },
  {
    name: 'Vínculo com a Terra',
    page: 30,
    requisitos: '5º nível de ermitão.',
    description: '<p>No 5º nível, quando estiver em um terreno de um dos tipos do seu sítio sagrado, suas magias custam –1 PM (cumulativo com outras reduções). Dentro do sítio sagrado em si, o redutor muda para –2 PM.</p>'
  },
  {
    name: 'Temperado pelo Clima',
    page: 30,
    requisitos: '11º nível de ermitão.',
    description: '<p>No 11º nível, você recebe RD 5 contra os tipos de dano associados aos terrenos de seu sítio sagrado: aquático (eletricidade), ártico (frio), colina (impacto), deserto (fogo), floresta (corte), montanha (perfuração), pântano (ácido), planície (luz), subterrâneo (trevas).</p>'
  },
  {
    name: 'Eixo de Pedras',
    page: 30,
    requisitos: '20º nível de ermitão.',
    description: '<p>Uma vez por aventura, você pode armazenar no eixo de pedras magias de execução de movimento, padrão ou completa cujo custo em PM somado seja igual ao seu nível + Sabedoria. Até o fim da aventura, em um terreno associado ao sítio, pode descarregar uma dessas magias 1x/rodada como ação livre sem pagar seu custo.</p>'
  }
];

const INOVADOR = [
  {
    name: 'Do Bom e do Melhor',
    page: 31,
    description: '<p>Você começa o jogo com uma arma, armadura ou escudo superior a sua escolha, de até T$ 500. Entretanto, é considerado não proficiente em qualquer arma, armadura ou escudo que não seja superior ou mágico.</p>'
  },
  {
    name: 'Sequência Especial',
    page: 31,
    custo: 2,
    description: '<p>Você pode gastar 2 PM para iniciar uma sequência. Cada vez que ataca com uma arma que ainda não usou nessa sequência, recebe +1 em ataque e dano (cumulativo até +2). A cada 4 níveis (5º, 9º, 13º, 17º), pode gastar +1 PM para aumentar o limite em +2. Termina no fim da cena ou se ficar 1 rodada sem trocar pelo menos uma arma.</p>'
  },
  {
    name: 'Bombardeio Sequencial',
    page: 31,
    requisitos: '2º nível de inovador.',
    description: '<p>No 2º nível, você pode usar sua Sequência Especial ao usar itens alquímicos ou poções (aplicando o bônus de ataque acumulado à CD para resistir ao item).</p>'
  },
  {
    name: 'Acrobacia Defensiva',
    page: 31,
    execucao: 'reaction',
    custo: 2,
    requisitos: '3º nível de inovador.',
    description: '<p>A partir do 3º nível, quando sofre dano, você pode gastar 2 PM para executar uma pirueta defensiva: faça um teste de Acrobacia e subtraia o resultado do dano sofrido.</p>'
  },
  {
    name: 'Domínio Excêntrico',
    page: 31,
    requisitos: '4º nível de inovador.',
    description: '<p>A partir do 4º nível, sempre que passar pelo menos uma semana carregando uma arma exótica ou de fogo superior ou mágica, você recebe proficiência nela.</p>'
  },
  {
    name: 'Técnica Revolucionária',
    page: 31,
    custo: 2,
    requisitos: '7º nível de inovador.',
    description: '<p>A partir do 7º nível, gaste 2 PM para usar armas empunhadas até o fim do combate como se tivessem uma das habilidades: adaptável, ágil, alongada, dupla ou versátil (para uma manobra escolhida ao ativar).</p>'
  },
  {
    name: 'Estilo Único',
    page: 31,
    requisitos: '20º nível de inovador.',
    description: '<p>Escolha dois poderes de guerreiro ou de combate que possua. Para esses poderes, você ignora todos os requisitos e restrições relacionados a armas (propósito, empunhadura, características e habilidades).</p>'
  }
];

const MACHADO_DE_PEDRA = [
  {
    name: 'Grunhidos',
    page: 33,
    description: '<p>Você conhece apenas o idioma rústico da sua comunidade de origem e se comunica com grunhidos e sons simples. Conhece uma palavra no idioma valkar por nível de machado de pedra.</p>'
  },
  {
    name: 'Machado de Pedra (Habilidade)',
    page: 33,
    description: '<p>Não recebe proficiência com armas simples — sabe usar apenas adaga, azagaia, clava, funda, lança, machadinha e tacape (+1 arma simples ou marcial no 9º nível). Com essas armas, armas naturais ou ataques desarmados, recebe +1 no teste de ataque e na rolagem de dano.</p>'
  },
  {
    name: 'Tanga de Peles',
    page: 33,
    description: '<p>Sem proficiência com armaduras leves. Se não estiver usando armadura, soma sua Constituição na Defesa. No 3º nível, e a cada quatro níveis seguintes (7º, 11º, 15º, 19º), recebe +1 adicional na Defesa.</p>'
  },
  {
    name: 'Fúria Primitiva',
    page: 33,
    requisitos: '2º nível de machado de pedra.',
    description: '<p>Sem armadura e empunhando uma arma de Machado de Pedra, o custo de sua Fúria é reduzido em –1 PM. Além disso, 1x/cena, ao entrar em fúria, recebe PV temporários igual ao seu nível + Constituição.</p>'
  },
  {
    name: 'Resiliência Primal',
    page: 33,
    requisitos: '5º nível de machado de pedra.',
    description: '<p>Você recebe redução de dano 3. A cada três níveis (8º, 11º, 14º, 17º), sua RD aumenta em +3, até um máximo de RD 15 no 17º nível.</p>',
    effects: [
      {
        name: 'Resiliência Primal (RD 3 base)',
        description: 'Concede RD 3 no 5º nível (ajuste para 6/9/12/15 nos níveis 8/11/14/17).',
        changes: [{ key: 'system.tracos.resistencias.dano.bonus', value: 3 }]
      }
    ]
  },
  {
    name: 'Fúria Rústica',
    page: 33,
    custo: 5,
    requisitos: '20º nível de machado de pedra.',
    description: '<p>Quando entra em fúria, pode gastar 5 PM para receber Cura Acelerada 10 (cumulativa) durante a fúria e fazer um ataque desarmado adicional sempre que usar a ação agredir.</p>'
  }
];

const MAGIMARCIALISTA = [
  {
    name: 'Cadência Magimarcial',
    page: 34,
    description: '<p>Sempre que lança uma magia de bardo, você recebe uma carga arcana e, sempre que faz a ação agredir, recebe uma carga marcial. Máximo de cargas de cada tipo igual ao seu Carisma; duram até o fim da cena.</p>'
  },
  {
    name: 'Magificação',
    page: 34,
    description: '<p>Se tiver pelo menos 1 carga arcana e 1 carga marcial, você recebe +2 em testes de ataque e rolagens de dano e é considerado sob Inspiração (<em>Tormenta20</em>, p. 44). A cada cinco níveis (6º, 11º, 16º), esses bônus aumentam em +1.</p>'
  },
  {
    name: 'Bravado Magimarcial',
    page: 34,
    requisitos: '2º nível de magimarcialista.',
    description: '<p>No 2º nível, ao lançar uma magia pode gastar 1 carga marcial para reduzir seu custo em –1 PM (cumulativo); ao fazer um ataque, pode gastar 1 carga arcana para receber +1d6 na rolagem de dano.</p>'
  },
  {
    name: 'Dança Defensiva',
    page: 34,
    execucao: 'reaction',
    requisitos: '3º nível de magimarcialista.',
    description: '<p>No 3º nível, ao fazer um teste de resistência pode gastar 1 carga marcial para receber +5 nesse teste; ao sofrer dano, pode gastar 1 carga arcana para receber RD 10 contra esse dano.</p>'
  },
  {
    name: 'Arte Sublime',
    page: 34,
    requisitos: '7º nível de magimarcialista.',
    description: '<p>A partir do 7º nível, quando usa Bravado Magimarcial ou Dança Defensiva, você pode gastar uma carga adicional do tipo exigido para dobrar seu efeito.</p>'
  },
  {
    name: 'Crescendo Vitorioso',
    page: 34,
    requisitos: '20º nível de magimarcialista.',
    description: '<p>No início de cada combate, recebe 1 carga arcana e 1 carga marcial. Você soma seu total de cargas marciais na CD de suas habilidades de bardo e suas cargas arcanas em testes de ataque e rolagens de dano.</p>'
  }
];

const NECROMANTE = [
  {
    name: 'Caminho do Necromante',
    page: 35,
    description: '<p>Você pode aprender magias de necromancia divinas como se fossem arcanas, não pode aprender encantamento e pelo menos metade de suas magias devem ser de necromancia. Para lançar magias, deve ativar sua conexão com a morte gastando PV igual ao círculo máximo desejado (dura até o fim da cena). Atributo-chave: Inteligência.</p>'
  },
  {
    name: 'Falar com Mortos',
    page: 35,
    description: '<p>Você pode usar Misticismo com mortos-vivos para mudar atitude e persuasão. A partir do 3º nível, pode gastar uma ação padrão e 1 PM para conversar com um cadáver em alcance curto (como <em>Voz Divina</em> com aprimoramento de cadáver).</p>'
  },
  {
    name: 'Animar Cadáver',
    page: 35,
    execucao: 'full',
    custo: 3,
    requisitos: '2º nível de necromante.',
    description: '<p>Gaste uma ação completa e 3 PM para animar um cadáver Pequeno, Médio ou Grande em alcance curto como parceiro iniciante que não conta no limite (apenas 1 por vez). Pode sacrificá-lo ao sofrer dano para reduzir o dano à metade. No 7º nível: 6 PM para veterano; no 11º nível: 9 PM para mestre.</p>'
  },
  {
    name: 'Necrologia',
    page: 35,
    requisitos: '3º nível de necromante.',
    description: '<p>No 3º nível, você recebe +2 em Cura, Fortitude e na CD para resistir às suas magias de necromancia. A cada cinco níveis (8º, 13º, 18º), esse bônus aumenta em +1.</p>',
    effects: [
      {
        name: 'Necrologia (+2 Cura e Fortitude)',
        description: '+2 em Cura e Fortitude (e +2 na CD de magias de necromancia; escale para +3/+4/+5 nos níveis 8/13/18).',
        changes: [
          { key: 'system.pericias.cura.outros', value: 2 },
          { key: 'system.pericias.fort.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Distorção Necrótica',
    page: 35,
    requisitos: '4º nível de necromante.',
    description: '<p>Escolha uma de suas magias conhecidas de 1º círculo que não seja de necromancia. A escola dessa magia muda para necromancia (alterando apenas a escola e a aparência/natureza visual de seu efeito).</p>'
  },
  {
    name: 'Necropotência',
    page: 35,
    requisitos: '5º nível de necromante.',
    description: '<p>Ao estabelecer sua conexão com a morte, pode gastar o dobro de PV. Se fizer isso, sempre que reduzir um ou mais inimigos vivos a 0 PV ou menos com uma magia de necromancia, recebe 2 PM temporários (máximo por cena igual ao seu nível).</p>'
  },
  {
    name: 'Domínio Sobre a Morte',
    page: 35,
    requisitos: '20º nível de necromante.',
    description: '<p>O custo em PM de suas magias de necromancia é reduzido à metade (após aprimoramentos e reduções). Ao matar uma criatura viva com magia de necromancia, pode gastar 2 PM para erguê-la como em <em>Servo Morto-Vivo</em> (sem componente material e sem contar no limite durante a cena).</p>'
  },
  {
    name: 'Ritual do Lich',
    page: 37,
    tags: ['Necromante', 'Poder Exclusivo'],
    requisitos: 'Celebrar Ritual, Escrever Pergaminho, Preparar Poção, 17º nível de necromante.',
    description: '<p>Você aprendeu o Ritual do Lich (p. 36): <strong>Passo 1 (Filactério):</strong> caixa/objeto de T$ 20.000 encantado com <em>Profanar</em> (permanente), <em>Ligação Sombria</em>, <em>Roubar a Alma</em> e <em>Tranca Arcana</em>. <strong>Passo 2 (Poção do Sono Eterno):</strong> beladona, cicuta, essência de sombra e pó de lich (Ofício alquimista CD 35), seguida de <em>Erupção Glacial</em>, <em>Rogar Maldição</em> e <em>Servo Morto-Vivo</em> em lua minguante. <strong>Passo 3 (Lich):</strong> Int +1, Sab +1, Car +1, Con –1; tipo morto-vivo (visão no escuro, imunidades e dano de luz / cura de trevas); +5 Defesa e RD 10/mágico; Aura de Medo; Toque Gélido (3 PM, 6d6+6 frio + paralisia 1 rodada); Filactério (retorna em 1d10 dias; RD 30); Preço da Não Vida (8h sob estrelas ou subterrâneo).</p>'
  }
];

const SANTO = [
  {
    name: 'Ladainha de Combate',
    page: 38,
    execucao: 'action',
    custo: 2,
    description: '<p>Gaste uma ação padrão e 2 PM para gerar uma aura de 9m sustentada: você e aliados recebem +1 em ataque, dano e Defesa (+2 PM a cada quatro níveis para +1). Conta como Aura Sagrada. No 5º nível: +1d8 de luz contra devotos de energia negativa e criaturas malignas. No 9º nível: armas recebem o encanto <em>veloz</em>.</p>'
  },
  {
    name: 'Santo Curandeiro',
    page: 38,
    execucao: 'move',
    requisitos: '2º nível de santo.',
    description: '<p>Gaste uma ação de movimento e PM (limitados pelo Carisma): o aliado em alcance médio com maior redução em PV recupera 2d8 PV por luz por PM gasto. No 6º nível, também remove uma condição (abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo).</p>'
  },
  {
    name: 'Vaso do Espírito',
    page: 38,
    execucao: 'reaction',
    custo: 1,
    requisitos: '3º nível de santo.',
    description: '<p>A partir do 3º nível, quando faz um teste de resistência, você pode gastar 1 PM para somar seu Carisma nesse teste.</p>'
  },
  {
    name: 'Mártir',
    page: 38,
    execucao: 'reaction',
    custo: 1,
    requisitos: '6º nível de santo.',
    description: '<p>Quando um aliado em alcance médio faz um teste de resistência, gaste 1 PM para conceder a ele um bônus igual ao seu Carisma. No 12º nível, 1x/cena, se ele falhar, você pode sofrer o efeito no lugar dele (mesmo que seja imune).</p>'
  },
  {
    name: 'Pira Santa',
    page: 38,
    execucao: 'move',
    requisitos: '8º nível de santo.',
    description: '<p>Sob efeito de Ladainha de Combate, gaste uma ação de movimento e PM (limitados pelo Carisma): o inimigo de maior ND em alcance médio sofre 2d8 de dano de luz por PM gasto e fica ofuscado por 1 rodada (Fortitude CD Car reduz à metade).</p>'
  },
  {
    name: 'Vingador Santificado',
    page: 38,
    custo: 5,
    requisitos: '20º nível de santo.',
    description: '<p>Ao usar Ladainha de Combate, pode gastar +5 PM para dobrar os bônus numéricos e conceder a você e aliados na aura imunidade a acertos críticos e RD igual a 5 + seu Carisma.</p>'
  }
];

const SETEIRO = [
  {
    name: 'Caminho do Atirador',
    page: 39,
    description: '<p>Suas habilidades de seteiro relacionadas a ataques e armas só funcionam com arcos e bestas.</p>'
  },
  {
    name: 'Tiro de Supressão',
    page: 39,
    description: '<p>Sempre que causa dano com um arco ou besta em uma criatura sob sua Marca da Presa, ela sofre uma penalidade cumulativa de –1 em rolagens de dano (até os PM gastos em Marca da Presa) até o fim da cena.</p>'
  },
  {
    name: 'Evasão (Seteiro)',
    page: 39,
    requisitos: '3º nível de seteiro.',
    description: '<p>Quando sofre um efeito que permite Reflexos para reduzir dano à metade, você não sofre dano algum se passar (não funciona de armadura pesada ou imóvel).</p>'
  },
  {
    name: 'Disparo Constritor',
    page: 39,
    custo: 2,
    requisitos: '5º nível de seteiro.',
    description: '<p>Quando usa a ação mirar, pode pagar 2 PM para executar uma manobra (desarmar, empurrar ou quebrar) com um de seus ataques à distância feitos até o fim desse turno.</p>'
  },
  {
    name: 'Rajada de Flechas',
    page: 39,
    execucao: 'full',
    custo: 2,
    requisitos: '10º nível de seteiro.',
    description: '<p>Gaste uma ação completa e 2 PM para fazer um ataque à distância contra todos os inimigos num raio de 3m de um ponto no alcance da arma. Aplique uma rolagem de dano (+2 cumulativo por acerto) em cada atingido, gastando apenas 1 munição.</p>'
  },
  {
    name: 'Evasão Aprimorada (Seteiro)',
    page: 40,
    requisitos: '13º nível de seteiro.',
    description: '<p>Quando sofre um efeito que permite Reflexos para reduzir dano à metade, você não sofre dano se passar e sofre apenas metade se falhar (não funciona de armadura pesada ou imóvel).</p>'
  },
  {
    name: 'Sentinela',
    page: 40,
    execucao: 'reaction',
    custo: 1,
    requisitos: '15º nível de seteiro.',
    description: '<p>Uma vez por rodada, quando uma criatura sob efeito de sua Marca da Presa acerta um ataque contra um aliado, você pode gastar 1 PM para fazer um ataque contra essa criatura.</p>'
  },
  {
    name: 'Mestre do Disparo',
    page: 40,
    requisitos: '20º nível de seteiro.',
    description: '<p>Você pode usar sua Marca da Presa como uma ação livre. Além disso, uma vez por rodada, quando faz um ataque com um arco ou besta contra um alvo de sua Marca da Presa, pode fazer um ataque adicional contra ele.</p>'
  }
];

const USURPADOR = [
  {
    name: 'Inimigo dos Deuses',
    page: 41,
    description: '<p>Por roubar o poder de todos os deuses, o usurpador não é aceito por nenhum. Você não pode ter nenhuma devoção.</p>'
  },
  {
    name: 'Usurpar',
    page: 41,
    description: '<p>Você pode lançar qualquer magia divina de um círculo a que tenha acesso (atributo-chave Carisma). Deve passar em um teste de Enganação (CD 15 + custo em PM da magia); se falhar, perde os PM e a magia. Não pode escolher 10, sofre penalidade de armadura e –5 se houver um símbolo sagrado visível no local.</p>'
  },
  {
    name: 'Canalização Falsa',
    page: 41,
    requisitos: '2º nível de usurpador.',
    description: '<p>No 2º nível, você pode canalizar tanto energia positiva quanto negativa.</p>'
  },
  {
    name: 'Discrição Divina',
    page: 41,
    requisitos: '3º nível de usurpador.',
    description: '<p>No 3º nível, você recebe +1 em Furtividade e testes de resistência. A cada seis níveis (9º, 15º), esse bônus aumenta em +1.</p>',
    effects: [
      {
        name: 'Discrição Divina (+1 Furtividade e Resistências)',
        description: '+1 em Furtividade, Fortitude, Reflexos e Vontade (escale para +2/+3 nos níveis 9/15).',
        changes: [
          { key: 'system.pericias.furt.outros', value: 1 },
          { key: 'system.pericias.fort.outros', value: 1 },
          { key: 'system.pericias.refl.outros', value: 1 },
          { key: 'system.pericias.vont.outros', value: 1 }
        ]
      }
    ]
  },
  {
    name: 'Poder Capturado',
    page: 41,
    requisitos: '4º nível de usurpador.',
    description: '<p>Escolha um deus maior por nível e um poder concedido dele (cumprindo pré-requisitos; não exclusivos de classe). Gaste 1 hora e faça Enganação (CD 20 + 5 por uso extra no dia): se passar, é considerado devoto desse deus e pode usar o poder sem Obrigações & Restrições até o fim do dia; se falhar, perde 3 PM.</p>'
  },
  {
    name: 'Roubo Divino',
    page: 42,
    requisitos: '20º nível de usurpador.',
    description: '<p>Quando lança uma magia com Usurpar, para cada 10 pontos no resultado do teste de Enganação, o custo em PM reduz em –1 (cumulativo) e a CD da magia aumenta em +1.</p>'
  }
];

const VASSALO = [
  {
    name: 'Jovem Pajem',
    page: 41,
    description: '<p>Você se torna treinado em Adestramento ou Ofício (armeiro). (Treinamentos repetidos concedem +2 na perícia.)</p>'
  },
  {
    name: 'Suserano',
    page: 41,
    description: '<p>Você serve a um membro da nobreza. Recebe +5 em Diplomacia e Intimidação com vassalos de seu suserano de nível inferior e alojamento/alimentação grátis nas terras dele. Se deixar de servi-lo, perde todos os PM até ser aceito por outro suserano.</p>'
  },
  {
    name: 'Valete',
    page: 42,
    requisitos: '2º nível de vassalo.',
    description: '<p>Você se torna treinado em Diplomacia ou Nobreza e recebe um poder de cavaleiro a sua escolha.</p>'
  },
  {
    name: 'Escudeiro Aprendiz',
    page: 42,
    requisitos: '3º nível de vassalo.',
    description: '<p>Você se torna treinado em Cavalgar e recebe proficiência com armaduras pesadas (se já tiver, recebe +2 na Defesa usando armadura pesada).</p>'
  },
  {
    name: 'Guarda do Castelo',
    page: 42,
    requisitos: '4º nível de vassalo.',
    description: '<p>Você se torna treinado em Intuição e recebe um poder de cavaleiro a sua escolha.</p>'
  },
  {
    name: 'Vigilante de Estradas',
    page: 42,
    requisitos: '5º nível de vassalo.',
    description: '<p>Você recebe a habilidade Montaria e se torna treinado em Percepção.</p>'
  },
  {
    name: 'Cavaleiro do Reino',
    page: 42,
    requisitos: '6º nível de vassalo.',
    description: '<p>Recebe título de sir ou dame, uma arma, armadura ou escudo superior com duas melhorias a sua escolha e um poder de cavaleiro a sua escolha.</p>'
  },
  {
    name: 'Sargento do Reino',
    page: 42,
    requisitos: '7º nível de vassalo.',
    description: '<p>Você recebe um poder de cavaleiro ou de guerreiro a sua escolha (usando seu nível como nível de guerreiro).</p>'
  },
  {
    name: 'Capitão do Reino',
    page: 42,
    requisitos: '8º nível de vassalo.',
    description: '<p>Você recebe o poder Escudeiro e a habilidade Golpe Divino (<em>Tormenta20</em>, p. 82), como um paladino de nível igual ao seu (magia simulada não mágica, p. 44).</p>'
  },
  {
    name: 'Lorde',
    page: 42,
    requisitos: '9º nível de vassalo.',
    description: '<p>Recebe Autoridade Feudal (se já possuir, convoca parceiro veterano) e escolhe um caminho: <strong>Caminho do Soldado</strong> (1 poder de guerreiro) ou <strong>Caminho do Governante</strong> (1 poder de nobre).</p>'
  },
  {
    name: 'Barão',
    page: 42,
    requisitos: '10º nível de vassalo.',
    description: '<p>Você recebe o poder Título e um domínio de nível 1 (p. 314). Se já tiver um domínio, recebe uma construção gratuita nele.</p>'
  },
  {
    name: 'Visconde',
    page: 42,
    requisitos: '11º nível de vassalo.',
    description: '<p>Se escolheu o Caminho do Soldado, recebe +1 PV por nível de vassalo. Se escolheu o Caminho do Governante, recebe +1 em Inteligência.</p>'
  },
  {
    name: 'Conde',
    page: 42,
    requisitos: '12º nível de vassalo.',
    description: '<p>No início de cada aventura, recebe um “orçamento” de T$ 30.000 em itens mágicos (devolvidos/reembolsados no fim) e um poder de cavaleiro ou geral a sua escolha.</p>'
  },
  {
    name: 'Marquês',
    page: 43,
    requisitos: '13º nível de vassalo.',
    description: '<p>Se escolheu o Caminho do Soldado, recebe redução de dano 5 e +2 na Defesa. Se escolheu o Caminho do Governante, passa a somar seu Carisma em testes de resistência.</p>'
  },
  {
    name: 'Duque',
    page: 43,
    requisitos: '14º nível de vassalo.',
    description: '<p>Quando você usa Autoridade Feudal, o nível do parceiro convocado aumenta em um passo. Além disso, recebe um poder de cavaleiro a sua escolha.</p>'
  },
  {
    name: 'Arquiduque',
    page: 43,
    execucao: 'reaction',
    custo: 5,
    requisitos: '15º nível de vassalo.',
    description: '<p>Uma vez por rodada, quando uma criatura inteligente lhe causar dano, você pode gastar 5 PM para reduzir esse dano a 0.</p>'
  },
  {
    name: 'Conselheiro Real',
    page: 43,
    requisitos: '16º nível de vassalo.',
    description: '<p>Recebe um poder de cavaleiro a sua escolha e aprende e pode lançar uma magia divina de até 4º círculo a sua escolha (atributo-chave Carisma).</p>'
  },
  {
    name: 'Rei Mercenário',
    page: 43,
    requisitos: '17º nível de vassalo.',
    description: '<p>Caminho do Soldado: +3 pontos de atributo para distribuir entre Força, Destreza e Constituição. Caminho do Governante: +3 pontos entre Inteligência, Sabedoria e Carisma.</p>'
  },
  {
    name: 'Rei',
    page: 43,
    requisitos: '18º nível de vassalo.',
    description: '<p>Você recebe +1 em Carisma e um poder de cavaleiro a sua escolha.</p>',
    effects: [
      {
        name: 'Rei (+1 Carisma)',
        description: '+1 em Carisma.',
        changes: [{ key: 'system.atributos.car.bonus', value: 1 }]
      }
    ]
  },
  {
    name: 'Alto Rei',
    page: 43,
    requisitos: '19º nível de vassalo.',
    description: '<p>Seu “orçamento” de itens mágicos aumenta para T$ 100.000 e seu limite de parceiros aumenta em +2.</p>'
  },
  {
    name: 'Imperador',
    page: 43,
    requisitos: '20º nível de vassalo.',
    description: '<p>Você recebe +1 em dois atributos diferentes a sua escolha e aprende e pode lançar uma magia divina de até 5º círculo a sua escolha (atributo-chave Carisma).</p>'
  }
];

const VENTANISTA = [
  {
    name: 'Charme',
    page: 44,
    description: '<p>Você soma seu Carisma em seu total de PM. Quando faz um teste de perícia (exceto testes de ataque), pode gastar PM (limitado pelo seu Carisma) para receber +2 no teste por PM gasto.</p>'
  },
  {
    name: 'Truques do Ofício',
    page: 44,
    description: '<p>Você pode lançar magias arcanas de encantamento e ilusão (magia simulada não mágica, p. 44; atributo-chave Inteligência; sem teste de Misticismo em armaduras leves). Começa com 2 magias de 1º círculo e aprende +1 a cada nível par. 2º círculo no 6º, 3º no 10º, 4º no 14º.</p>'
  },
  {
    name: 'Disfarce Elaborado',
    page: 45,
    requisitos: '3º nível de ventanista.',
    description: '<p>Sempre que fizer um teste de Enganação para disfarce, pode escolher um poder (exceto Tormenta) relacionado ao disfarce cujos pré-requisitos cumpra, assumindo uma penalidade de –3 PM enquanto disfarçado para usá-lo. A cada seis níveis (9º, 15º), pode assumir –3 PM adicionais por poder extra.</p>'
  },
  {
    name: 'Virar a Casaca',
    page: 45,
    execucao: 'free',
    custo: 1,
    requisitos: '7º nível de ventanista.',
    description: '<p>Se estiver disfarçado, pode gastar 1 PM para remover seu disfarce e fazer um teste de esconder-se usando Enganação no lugar de Furtividade, mesmo sem camuflagem ou cobertura disponível.</p>'
  },
  {
    name: 'Provocação Ousada',
    page: 45,
    execucao: 'full',
    requisitos: '11º nível de ventanista.',
    description: '<p>Em seu primeiro turno em cada cena, gaste uma ação completa para provocar seus inimigos (deixando pista/cartão ou declarando plano). Até o fim da cena, inimigos recebem +2 em Percepção, Sobrevivência e Vontade contra você, mas você recupera 2 PM no início de seus turnos (máximo por cena igual ao nível).</p>'
  },
  {
    name: 'O Grande Golpe',
    page: 45,
    requisitos: '20º nível de ventanista.',
    description: '<p>No início de cada aventura, escolha magias arcanas ou divinas em quantidade igual à sua Inteligência (pode repetir) e atribua cada uma a um tipo de cena (ação, exploração ou interpretação). Nesse tipo de cena, pode lançá-la sem gastar PM (limite de PM 20, atributo-chave Int; magia simulada, p. 44).</p>'
  }
];

const ALL_VARIANTS = [
  ['treinador', 'Treinador', TREINADOR],
  ['alquimista', 'Alquimista', ALQUIMISTA],
  ['atleta', 'Atleta', ATLETA],
  ['burgues', 'Burguês', BURGUES],
  ['duelista', 'Duelista', DUELISTA],
  ['ermitao', 'Ermitão', ERMITAO],
  ['inovador', 'Inovador', INOVADOR],
  ['machado-de-pedra', 'Machado de Pedra', MACHADO_DE_PEDRA],
  ['magimarcialista', 'Magimarcialista', MAGIMARCIALISTA],
  ['necromante', 'Necromante', NECROMANTE],
  ['santo', 'Santo', SANTO],
  ['seteiro', 'Seteiro', SETEIRO],
  ['usurpador', 'Usurpador', USURPADOR],
  ['vassalo', 'Vassalo', VASSALO],
  ['ventanista', 'Ventanista', VENTANISTA]
];

const PODERES_VARIANTES = [];
for (const [slug, label, list] of ALL_VARIANTS) {
  for (const spec of list) {
    PODERES_VARIANTES.push(vp(slug, label, spec));
  }
}

const { enrichPowerEntries } = require('./power-enrichment');
module.exports = enrichPowerEntries(PODERES_VARIANTES);
