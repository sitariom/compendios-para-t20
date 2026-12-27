#!/usr/bin/env node
/**
 * Novos Poderes de Classe para as 14 classes básicas — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA), PDF pp. 56–79 (livro pp. 54–77).
 *
 * Inclui também os 7 Novos Efeitos de Golpe Pessoal (Guerreiro, livro p. 68).
 */

const { makePowerEntry, buildActiveEffect } = require('./helpers');

const CLASS_ICONS = {
  arcanista: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-a.webp',
  barbaro: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
  bardo: 'systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp',
  bucaneiro: 'systems/tormenta20/icons/poderes/classes/especialistas/audacia.webp',
  cacador: 'systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp',
  cavaleiro: 'systems/tormenta20/icons/poderes/classes/combatentes/codigo-honra.webp',
  clerigo: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-c.webp',
  druida: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-d.webp',
  guerreiro: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  inventor: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhoca.webp',
  ladino: 'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
  lutador: 'systems/tormenta20/icons/poderes/classes/combatentes/briga.webp',
  nobre: 'systems/tormenta20/icons/poderes/classes/especialistas/orgulho.webp',
  paladino: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-divino.webp'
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

function cp(subtipo, folderLabel, spec) {
  const img = spec.img || CLASS_ICONS[subtipo];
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

const ARCANISTA = [
  {
    name: 'Agrilhoar os Caídos',
    page: 54,
    requisitos: '3º nível de arcanista.',
    description: '<p>Quando uma de suas magias de necromancia reduz os PV de um inimigo vivo a 0 ou menos, você pode aprisionar uma parte de seu espírito, que então fica flutuando ao seu redor. Para cada espírito, você recebe +2 na Defesa e em testes de resistência. Quando lança uma magia de dano, você pode libertar um espírito para causar +2d6 pontos de dano de trevas. Você pode acumular um máximo de espíritos simultâneos igual ao seu atributo-chave e eles permanecem ao seu redor até serem libertados ou até o fim do dia.</p>',
    effects: [
      {
        name: 'Agrilhoar os Caídos (por espírito)',
        disabled: true,
        description: '+2 na Defesa e em testes de resistência por espírito aprisionado (ative e ajuste conforme o número de espíritos).',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.fort.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 },
          { key: 'system.pericias.vont.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Alquimia Arcana',
    page: 54,
    requisitos: 'treinado em Ofício (alquimista).',
    description: '<p>A CD para resistir aos preparados alquímicos e poções que você usa aumenta em +1 para cada círculo de magia a que você tiver acesso.</p>'
  },
  {
    name: 'Apoteose Celestial',
    page: 54,
    requisitos: 'Herança Superior (linhagem celestial), 17º nível de arcanista.',
    description: '<p>Sua conexão com o divino se torna ainda mais profunda, às custas de uma fração de sua mortalidade. Você recebe +1 em Sabedoria e aprende uma magia divina de cada círculo a que tenha acesso. Entretanto, sua Constituição diminui em –1.</p>',
    effects: [
      {
        name: 'Apoteose Celestial (+1 Sab, -1 Con)',
        description: 'Concede +1 em Sabedoria e reduz Constituição em –1.',
        changes: [
          { key: 'system.atributos.sab.bonus', value: 1 },
          { key: 'system.atributos.con.bonus', value: -1 }
        ]
      }
    ]
  },
  {
    name: 'Apoteose Dracônica',
    page: 54,
    requisitos: 'Herança Superior (linhagem dracônica), 17º nível de arcanista.',
    description: '<p>A influência de sua magia dracônica se torna cada vez mais evidente, tornando-o mais e mais próximo dos dragões. As magias do seu elemento escolhido causam +1 ponto de dano por dado e, contra criaturas imunes a esse elemento, ainda causam metade do dano. Contudo, você não pode mais lançar magias do tipo oposto ao seu elemento escolhido (fogo para frio e ácido para eletricidade).</p>'
  },
  {
    name: 'Apoteose Feérica',
    page: 54,
    requisitos: 'Herança Superior (linhagem feérica), 17º nível de arcanista.',
    description: '<p>Sua natureza feérica se acentua, mas isso o afasta do mundo dos mortais. Sempre que um ou mais inimigos falharem em um teste de Vontade contra uma de suas magias, você recebe 1 PM temporário cumulativo que dura até o fim da cena. Se a magia é de encantamento ou ilusão, em vez disso você recebe 2 PM temporários. Em ambos os casos, o ganho é limitado pelo total de PM gasto na magia. Contudo, você não pode mais lançar magias de convocação e necromancia.</p>'
  },
  {
    name: 'Apoteose Rubra',
    page: 54,
    tags: ['Arcanista', 'Tormenta'],
    requisitos: 'Herança Superior (linhagem rubra), 17º nível de arcanista.',
    description: '<p>Você acolheu a corrupção rubra em seu ser — uma escolha que pode ser percebida por todos ao redor. Escolha uma magia que cause dano de cada círculo a que tem acesso. O tipo de dano dessas magias muda para psíquico. Além disso, quando lança uma magia de dano psíquico, você soma seu total de poderes da Tormenta na rolagem de dano. Este poder conta como um poder da Tormenta (exceto para perda de Carisma).</p>'
  },
  {
    name: 'Arcanista de Linha de Frente',
    page: 54,
    description: '<p>Quando você lança uma magia, criaturas adjacentes sofrem –2 em seus testes de resistência contra ela e, se ela causar dano, causa um dado extra do mesmo tipo.</p>'
  },
  {
    name: 'Asas de Sapo',
    page: 54,
    requisitos: 'treinado em Ofício (alquimista).',
    description: '<p>Você pode empunhar dois catalisadores diferentes em uma mão ao mesmo tempo e, quando lança uma magia, pode gastar ambos para aplicar seus efeitos.</p>'
  },
  {
    name: 'Contingência Arcana',
    page: 54,
    requisitos: 'Runa de Proteção.',
    description: '<p>Quando lança <em>Runa de Proteção</em> com o aprimoramento que muda o alvo para “você”, você pode substituir o componente material da magia por uma penalidade em PM igual ao círculo da magia inscrita na runa.</p>'
  },
  {
    name: 'Contramágica Superior',
    page: 54,
    requisitos: 'Contramágica Aprimorada, 9º nível de arcanista.',
    description: '<p>Quando anula uma magia com uma contramágica, você recebe uma quantidade de PM temporários igual ao círculo da magia anulada (limitada pelos PM que gastou para anular).</p>'
  },
  {
    name: 'Especialista em Invocações',
    page: 55,
    description: '<p>Você soma seu atributo-chave na Defesa de suas criaturas conjuradas por habilidades mágicas (incluindo capangas) e a ação necessária para comandá-las diminui em um passo (de padrão para movimento e de movimento para livre). Contudo, cada comando só pode ser executado uma vez por rodada.</p>'
  },
  {
    name: 'Familiar Aprimorado',
    page: 55,
    requisitos: 'Familiar, 5º nível de arcanista.',
    description: '<p>Seu familiar pode falar e passa a fornecer um segundo benefício, escolhido entre os tipos comuns de familiares (<em>Tormenta20</em>, p. 38).</p>'
  },
  {
    name: 'Ingrediente Especial',
    page: 55,
    requisitos: 'Caldeirão do Bruxo, 5º nível de arcanista.',
    description: '<p>Quando usa uma poção, você pode usar um catalisador e aplicar seus efeitos a ela.</p>'
  },
  {
    name: 'Magia Performática (Arcanista)',
    page: 55,
    requisitos: 'Car 1, treinado em Atuação.',
    description: '<p>Quando lança uma magia diante de uma ou mais criaturas inteligentes (Int –3 ou mais), você pode fazer um teste de Atuação (CD 20 + custo em PM da magia) para lançá-la de forma impressionante. Se você passar, a CD da magia aumenta em +1. Esse bônus aumenta em +1 para cada 10 pontos pelos quais o teste passar da CD. Se falhar, a magia não funciona.</p>'
  },
  {
    name: 'Memória Súbita',
    page: 55,
    execucao: 'move',
    requisitos: 'Mago.',
    description: '<p>Escolha uma de suas magias que não esteja memorizada. Você pode gastar uma ação de movimento para memorizar essa magia até o fim da cena. Se fizer isso, uma de suas outras magias memorizadas, a sua escolha, deixa de estar memorizada.</p>'
  },
  {
    name: 'O Próprio Sangue',
    page: 55,
    requisitos: 'Feiticeiro.',
    description: '<p>Se você aprender novamente como feiticeiro uma magia que já possa lançar por uma habilidade qualquer (como uma habilidade de raça ou um poder concedido), a CD para resistir a ela aumenta em +2.</p>'
  },
  {
    name: 'Raio Dividido',
    page: 56,
    execucao: 'full',
    requisitos: 'Raio Arcano, 5º nível de arcanista.',
    description: '<p>Você pode usar Raio Arcano como uma ação completa, em vez de padrão. Se fizer isso, ele afeta um número de alvos igual ao seu atributo-chave.</p>'
  },
  {
    name: 'Sifão de Mana',
    page: 56,
    requisitos: '17º nível de arcanista.',
    description: '<p>Quando você lança uma magia e pelo menos um inimigo falha no teste de resistência contra ela, você recupera uma quantidade de pontos de mana igual ao círculo da magia (limitada pelo total de PM gastos nela).</p>'
  },
  {
    name: 'Trama Célere',
    page: 56,
    execucao: 'free',
    custo: 2,
    requisitos: '9º nível de arcanista.',
    description: '<p>Uma vez por rodada, quando usa uma ação padrão para lançar uma magia, você pode gastar 2 PM para fazer uma conjuração dupla. Isso permite que você lance uma segunda magia de 1º círculo como ação livre, pagando seu custo em PM como normal.</p>'
  },
  {
    name: 'Transliteração Impossível',
    page: 56,
    requisitos: 'Escriba Arcano.',
    description: '<p>Quando usa um pergaminho de uma magia que conheça, você recebe +2 PM para gastar em aprimoramentos e a magia não pode ser anulada por contramágica.</p>'
  }
];

const BARBARO = [
  {
    name: 'Alma Inabalável',
    page: 56,
    execucao: 'reaction',
    custo: 1,
    requisitos: 'treinado em Intimidação.',
    description: '<p>Quando faz um teste de resistência, você pode gastar 1 PM para substituir a perícia normal por Intimidação. Se você passar no teste e a fonte do efeito for uma criatura, ela fica abalada por 1d4 rodadas (Vontade CD igual ao resultado do teste de Intimidação evita).</p>'
  },
  {
    name: 'Ampliar Brado',
    page: 56,
    tags: ['Bárbaro', 'Brado'],
    description: '<p>O alcance de seus brados aumenta para médio e a CD para resistir a eles aumenta em +2.</p>'
  },
  {
    name: 'Arremesso Violento',
    page: 56,
    requisitos: 'Fúria da Savana.',
    description: '<p>Enquanto você está em fúria, o dano e o alcance de suas armas de arremesso aumentam em um passo (de curto para médio e de médio para longo) e a penalidade em ataques que você sofre por arremessar armas sem alcance diminui para –2.</p>'
  },
  {
    name: 'Beberrão Selvagem',
    page: 56,
    execucao: 'move',
    requisitos: 'Con 3.',
    description: '<p>Você pode gastar uma ação de movimento para ingerir um preparado alquímico que cause dano e tenha uma criatura como alvo. Se fizer isso, armazena o equivalente a 3 cargas do preparado em sua boca. Até o fim da cena, sempre que acerta um ataque corpo a corpo, você pode gastar uma carga para que o ataque cause dano adicional igual ao do preparado.</p>'
  },
  {
    name: 'Brado: Assombroso',
    page: 56,
    execucao: 'move',
    custo: 1,
    tags: ['Bárbaro', 'Brado', 'Medo'],
    requisitos: 'Brado Assustador.',
    description: '<p>Você pode gastar uma quantidade de PM limitada pela sua Constituição. Para cada PM que gastar, você causa 1d6 pontos de dano psíquico em todos os inimigos no alcance do brado (Vontade CD Con reduz à metade). <em>Medo.</em></p><p><strong>Regra de Brado:</strong> Emitir um brado gasta uma ação de movimento e 1 PM (salvo indicação contrária) e tem alcance curto.</p>'
  },
  {
    name: 'Brado: Retardante',
    page: 56,
    execucao: 'move',
    custo: 1,
    tags: ['Bárbaro', 'Brado', 'Medo'],
    description: '<p>Você dá um berro que faz seus inimigos hesitarem. Criaturas a sua escolha no alcance do brado ficam lentas por 1 rodada. <em>Medo.</em></p><p><strong>Regra de Brado:</strong> Emitir um brado gasta uma ação de movimento e 1 PM (salvo indicação contrária) e tem alcance curto.</p>'
  },
  {
    name: 'Brado: Sísmico',
    page: 56,
    execucao: 'move',
    custo: 1,
    tags: ['Bárbaro', 'Brado'],
    requisitos: 'outro poder de brado.',
    description: '<p>Você emite um brado que faz o chão tremer. Criaturas no alcance do brado ficam vulneráveis por 1d4 rodadas e caídas (Fortitude CD For reduz para vulneráveis por 1 rodada). Criaturas que já estavam vulneráveis, inclusive por este efeito, ficam desprevenidas pelo mesmo tempo.</p>'
  },
  {
    name: 'Brado Vitorioso',
    page: 56,
    execucao: 'free',
    tags: ['Bárbaro', 'Brado'],
    requisitos: 'Brado Assustador, Sangue dos Inimigos.',
    description: '<p>Quando faz um acerto crítico ou reduz um inimigo a 0 ou menos PV enquanto está em fúria, você pode usar um dos seus poderes de brado como ação livre.</p>'
  },
  {
    name: 'Enigma do Aço',
    page: 56,
    requisitos: '17º nível de bárbaro.',
    description: '<p>Após tantas lutas e matanças, você descobriu que a verdadeira força não reside na arma, mas na mão de quem a empunha. Se estiver empunhando uma arma mundana, você recebe +5 em testes de ataque e causa dois dados extras de dano do mesmo tipo.</p>'
  },
  {
    name: 'Espiritualista',
    page: 56,
    requisitos: 'Sab 2, Totem Espiritual, 6º nível de bárbaro.',
    description: '<p>Você recebe +1 PM a cada nível ímpar. Além disso, aprende e pode lançar uma magia adicional definida pelo seu animal totêmico (atributo-chave Sabedoria) e pode lançá-la e sustentá-la mesmo em fúria. As magias são: Coruja (<em>Augúrio</em>), Corvo (<em>Voz Divina</em>), Falcão (<em>Mapear</em>), Grifo (<em>Físico Divino</em>), Lobo (<em>Localização</em>), Raposa (<em>Camuflagem Ilusória</em>), Tartaruga (<em>Vestimenta da Fé</em>), Urso (<em>Soco de Arsenal</em>).</p>'
  },
  {
    name: 'Fúria Bestial',
    page: 56,
    description: '<p>Enquanto você está em fúria, o dano das suas armas naturais aumenta em dois passos e o multiplicador de crítico delas aumenta em +1.</p>'
  },
  {
    name: 'Fúria Elemental',
    page: 57,
    requisitos: 'Totem Espiritual, 11º nível de bárbaro.',
    description: '<p>Escolha um elemento entre ácido, eletricidade, fogo ou frio. Uma vez feita, essa escolha não pode ser mudada. Enquanto está em fúria e faz um ataque em que aplique seus benefícios, você causa +1d12 pontos de dano do tipo escolhido.</p>'
  },
  {
    name: 'Impiedoso',
    page: 57,
    description: '<p>Você recebe +2 em testes de ataque, rolagens de dano e na CD de suas habilidades contra criaturas vulneráveis.</p>'
  },
  {
    name: 'Invocar os Ancestrais',
    page: 57,
    execucao: 'full',
    custo: 2,
    requisitos: 'Totem Espiritual, 11º nível de bárbaro.',
    description: '<p>Você pode gastar uma ação completa e 2 PM para invocar 1d4+1 ancestrais capangas em espaços desocupados em alcance curto. Eles têm Defesa igual à sua, 1 PV, são incorpóreos e falham automaticamente em qualquer teste de resistência ou oposto. Você pode gastar uma ação de movimento para fazê-los se mover (deslocamento 9m). Cada ancestral fornece um bônus cumulativo de +2 em rolagens de dano a um personagem adjacente e, uma vez por rodada, quando faz a ação agredir, você pode gastar um ancestral para fazer um ataque adicional.</p>'
  },
  {
    name: 'Manifestar Totem',
    page: 57,
    execucao: 'move',
    custo: 3,
    requisitos: 'Totem Espiritual, 7º nível de bárbaro.',
    description: '<p>Escolha um tipo de parceiro entre assassino, atirador, combatente, fortão, guardião, perseguidor ou montaria. Uma vez feita, essa escolha não pode ser mudada. Você pode gastar 3 PM e uma ação de movimento para invocar uma manifestação espiritual de seu animal totêmico até o fim da cena. Ele é um parceiro veterano do tipo escolhido.</p>'
  },
  {
    name: 'Recuperação Gutural',
    page: 57,
    tags: ['Bárbaro', 'Brado'],
    requisitos: 'Alma de Bronze, um poder de brado.',
    description: '<p>Quando usa um brado enquanto está em fúria, você recebe uma quantidade de PV temporários igual à metade do seu nível + sua Força.</p>'
  },
  {
    name: 'Regeneração Sobrenatural',
    page: 57,
    requisitos: 'Con 5, Vigor Primal, 5º nível de bárbaro.',
    description: '<p>Enquanto está em fúria e com menos da metade de seus PV máximos, você tem Cura Acelerada 5.</p>'
  },
  {
    name: 'Revide',
    page: 57,
    execucao: 'reaction',
    custo: 2,
    requisitos: 'Frenesi, 11º nível de bárbaro.',
    description: '<p>Uma vez por rodada, quando sofre dano de um ataque corpo a corpo enquanto está em fúria, você pode gastar 2 PM para fazer um ataque corpo a corpo contra a criatura que o atacou, desde que ela esteja em seu alcance.</p>'
  },
  {
    name: 'Rigidez Selvagem',
    page: 57,
    description: '<p>Enquanto está em fúria, você soma o bônus da fúria na Defesa, em Fortitude e em RD.</p>'
  },
  {
    name: 'Sede Sanguinária',
    page: 57,
    requisitos: 'Sangue dos Inimigos, 5º nível de bárbaro.',
    description: '<p>Enquanto está em fúria, quando faz um acerto crítico ou reduz um inimigo a 0 PV ou menos, você recupera 10 PV e 2 PM.</p>'
  }
];

const BARDO = [
  {
    name: 'Acorde Místico',
    page: 57,
    execucao: 'action',
    description: '<p>Se estiver empunhando um instrumento musical, você pode gastar uma ação padrão para fazer um teste de Atuação oposto ao teste de Vontade de uma criatura em alcance curto. Se você vencer, a criatura sofre 1d6 pontos de dano de essência e fica vulnerável por 1 rodada. Esse dano aumenta em +1d6 para cada círculo de magia acima do 1º que você puder lançar. Quando faz um ataque como parte da execução de uma magia (como pelo aprimoramento de <em>Toque Chocante</em>), você pode usar este poder no lugar do ataque.</p>'
  },
  {
    name: 'Acorde Poderoso',
    page: 57,
    requisitos: 'Acorde Místico.',
    description: '<p>Os dados de dano do seu Acorde Místico aumentam para d10, o alcance dele aumenta para médio e, se você vencer o teste oposto, a vítima fica desprevenida, em vez de vulnerável.</p>'
  },
  {
    name: 'Adereço Musical',
    page: 57,
    description: '<p>Você pode gastar 10 minutos para acoplar (ou desacoplar) um item esotérico a um instrumento musical. Isso permite empunhar o esotérico com a mesma mão que empunha o instrumento e usar seu efeito em Acorde Místico, como se esse poder fosse uma magia. Cada instrumento musical só pode ter um esotérico acoplado.</p>'
  },
  {
    name: 'Apresentação Impactante',
    page: 58,
    description: '<p>Quando usa Inspiração, você impacta também os inimigos dentro do alcance. Na próxima vez que um inimigo fizer um teste de ataque ou de resistência nessa cena, ele rola dois dados e usa o pior resultado (apenas uma vez por cena).</p>'
  },
  {
    name: 'Balada do Atirador',
    page: 58,
    requisitos: 'Esgrima Mágica.',
    description: '<p>Você pode usar Esgrima Mágica, e qualquer poder de bardo que o tenha como pré-requisito, com armas de ataque à distância leves ou de uma mão. Quando faz isso, você pode substituir testes de Pontaria por Atuação.</p>'
  },
  {
    name: 'Celebridade Artoniana',
    page: 58,
    execucao: 'free',
    custo: 3,
    requisitos: 'Estrelato, 17º nível de bardo.',
    description: '<p>No início de cada cena, você pode gastar 3 PM para fazer um teste de Atuação oposto pelo teste de Vontade de uma criatura inteligente (Int –3 ou maior) que possa ver. Se você vencer, a criatura se revela sua fã. Você recebe +5 em todos os testes de perícia contra ela e ela sofre –5 em todos os testes dela contra você até o fim da aventura.</p>'
  },
  {
    name: 'Dança Acrobática',
    page: 58,
    description: '<p>Você pode substituir testes de Acrobacia por Atuação. Quando você faz isso para passar por um inimigo, ele só pode usar Acrobacia ou Iniciativa no teste oposto.</p>'
  },
  {
    name: 'Espada Encantada',
    page: 58,
    requisitos: 'Golpe Elemental.',
    description: '<p>Quando você causa dano com seu Golpe Elemental, o alvo sofre uma condição conforme o tipo de dano escolhido. Ácido: vulnerável por 1 rodada. Eletricidade: ofuscado por 1 rodada. Fogo: em chamas. Frio: lento por 1 rodada.</p>'
  },
  {
    name: 'História de Acampamento',
    page: 58,
    description: '<p>Você pode gastar 1 hora para entreter um número de pessoas igual ao seu nível com histórias e canções. A recuperação de PM por descanso dessas pessoas aumenta em +1 por nível nesse dia.</p>'
  },
  {
    name: 'Inspiração Espirituosa',
    page: 58,
    requisitos: '11º nível de bardo.',
    description: '<p>Na primeira vez que você usa Inspiração em cada combate, você e seus aliados recebem uma quantidade de PM temporários igual ao bônus fornecido por essa habilidade.</p>'
  },
  {
    name: 'Inspiração Resoluta',
    page: 58,
    description: '<p>Quando você usa Inspiração, você e seus aliados aplicam o bônus recebido na Defesa (além de testes de perícia).</p>'
  },
  {
    name: 'Inspiração Revigorante',
    page: 58,
    description: '<p>Quando você usa Inspiração, você e seus aliados recebem uma quantidade de PV temporários igual a 5 vezes o bônus fornecido.</p>'
  },
  {
    name: 'Magia Performática (Bardo)',
    page: 58,
    requisitos: 'Car 1, treinado em Atuação.',
    description: '<p>Quando lança uma magia diante de uma ou mais criaturas inteligentes (Int –3 ou mais), você pode fazer um teste de Atuação (CD 20 + custo em PM da magia) para lançá-la de forma impressionante. Se você passar, a CD da magia aumenta em +1. Esse bônus aumenta em +1 para cada 10 pontos pelos quais o teste passar da CD. Se falhar, a magia não funciona.</p>'
  },
  {
    name: 'Mago Vermelho',
    page: 58,
    requisitos: 'treinado em Misticismo.',
    description: '<p>Se estiver empunhando uma arma leve ou ágil, você soma o círculo máximo de magias que pode lançar nos testes de ataque e nas rolagens de dano com ela. Além disso, a mão da arma é considerada livre para lançar magias.</p>'
  },
  {
    name: 'Música: Marcha Vitoriosa',
    page: 58,
    execucao: 'action',
    tags: ['Bardo', 'Música'],
    requisitos: 'Inspiração Marcial, 5º nível de bardo.',
    description: '<p>Faça um teste de Atuação. Para cada 10 pontos no resultado desse teste, seus aliados dentro do alcance recebem +1 em rolagens de dano por 1 rodada.</p>'
  },
  {
    name: 'Música: Réquiem Sombrio',
    page: 58,
    execucao: 'action',
    tags: ['Bardo', 'Música'],
    requisitos: 'necromancia como uma de suas escolas de magia.',
    description: '<p>Um cadáver de uma criatura Média ou menor dentro do alcance se ergue como um morto-vivo sob seu comando. Ele é um parceiro iniciante de um tipo a sua escolha aprovado pelo mestre que não conta em seu limite de parceiros. Você pode animar um máximo de cadáveres simultâneos igual ao seu Carisma. Os cadáveres se decompõem no fim da cena.</p>'
  },
  {
    name: 'Música: Sonata da Distração',
    page: 58,
    execucao: 'action',
    tags: ['Bardo', 'Música', 'Mental'],
    description: '<p>Faça um teste de Atuação oposto pela Vontade de cada criatura a sua escolha dentro do alcance (você faz um único teste). Alvos que falharem ficam desprevenidos por 1 rodada. Alvos que passarem ficam imunes a este efeito por 1 dia. <em>Mental.</em></p>'
  },
  {
    name: 'Portas da Fama',
    page: 58,
    requisitos: 'Estrelato.',
    description: '<p>Você recebe +10 em testes de Diplomacia, Enganação e Furtividade para entrar em lugares proibidos — as pessoas simplesmente presumem que você tem acesso a tudo!</p>',
    effects: [
      {
        name: 'Portas da Fama (+10 entrar em lugares proibidos)',
        disabled: true,
        description: '+10 em Diplomacia, Enganação e Furtividade para entrar em lugares proibidos.',
        changes: [
          { key: 'system.pericias.dipl.outros', value: 10 },
          { key: 'system.pericias.enga.outros', value: 10 },
          { key: 'system.pericias.furt.outros', value: 10 }
        ]
      }
    ]
  },
  {
    name: 'Ressoar',
    page: 59,
    execucao: 'free',
    custo: 2,
    requisitos: '17º nível de bardo.',
    description: '<p>Quando lança uma magia que tenha apenas você como alvo, você pode gastar 2 PM e fazer um teste de Atuação (CD 15 + custo em PM da magia). Se você passar, um aliado em alcance curto que esteja sob efeito de sua Inspiração é afetado pelo efeito básico da magia como se você a tivesse lançado nele.</p>'
  },
  {
    name: 'Triunfo do Amor',
    page: 59,
    description: '<p>Se você “conquistar” romanticamente um NPC, seus PM aumentam em +1 por nível até o fim da aventura. O mestre define exatamente o que você precisa fazer, de acordo com o NPC. Por padrão, isso envolve aumentar a atitude dele em relação a você para prestativo e então passar em um teste de Atuação, Diplomacia ou Enganação oposto pela Vontade do NPC +10. Você pode receber esse benefício até duas vezes por aventura (para ganhar até +2 PM por nível).</p>'
  }
];

const BUCANEIRO = [
  {
    name: 'Ardil Afiado',
    page: 59,
    requisitos: 'Car 1, treinado em Enganação.',
    description: '<p>Você pode usar Audácia em testes de manobra. Se fizer isso contra um oponente desprevenido, soma o dobro do Carisma no teste.</p>'
  },
  {
    name: 'Bloqueio Desconcertante',
    page: 59,
    execucao: 'reaction',
    custo: 1,
    requisitos: 'Esgrimista.',
    description: '<p>Quando uma criatura erra um ataque corpo a corpo contra você, ou quando você bloqueia um ataque com Aparar, você pode gastar 1 PM. Se você fizer isso, a criatura fica desprevenida contra seu próximo ataque feito até o fim do seu próximo turno.</p>'
  },
  {
    name: 'Bom de Trago',
    page: 59,
    execucao: 'free',
    description: '<p>Uma vez por rodada, você pode ingerir uma bebida, preparado ou poção que esteja empunhando como uma ação livre.</p>'
  },
  {
    name: 'Charme Cafajeste',
    page: 59,
    requisitos: 'treinado em Enganação, 3º nível de bucaneiro.',
    description: '<p>Você aprende e pode lançar <em>Enfeitiçar</em> (atributo-chave Carisma). A CD para resistir a esta habilidade aumenta em +2 para criaturas inamistosas e em +5 para criaturas hostis. Esta não é uma habilidade mágica e provém de sua habilidade de cativar seus adversários (veja “Magias Simuladas”, p. 44).</p>'
  },
  {
    name: 'Cobrir de Pólvora',
    page: 59,
    execucao: 'move',
    custo: 1,
    description: '<p>Você pode gastar uma ação de movimento, 1 PM e uma bala de arma de fogo para cobrir uma criatura em alcance curto com uma pequena quantidade de pólvora. O alvo fica cego por 1 rodada (Reflexos CD Car evita) e, até o fim da cena, o próximo ataque contra ele causa +1d6 pontos de dano de fogo e deixa-o em chamas.</p>'
  },
  {
    name: 'Cortejo de Espadas',
    page: 59,
    requisitos: 'treinado em Acrobacia.',
    description: '<p>Quando você faz um teste de Acrobacia para passar por um inimigo, o espaço ocupado por esse inimigo não conta como terreno difícil e ele só pode usar Iniciativa para o teste oposto. Se você vencer esse teste, recebe +2 na Defesa e em Reflexos contra esse inimigo por 1 rodada.</p>',
    effects: [
      {
        name: 'Cortejo de Espadas (+2 Def e Refl vs alvo)',
        disabled: true,
        description: '+2 na Defesa e em Reflexos contra o inimigo atravessado por 1 rodada.',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Dançar nas Cordas',
    page: 59,
    requisitos: 'Ataque Acrobático.',
    description: '<p>Se você usar Ataque Acrobático tendo vencido um teste oposto para passar pelo espaço de um inimigo, os bônus fornecidos por esse poder aumentam para +5 e se aplicam a todos os seus ataques contra esse inimigo nessa rodada.</p>'
  },
  {
    name: 'Entrada Triunfal',
    page: 59,
    description: '<p>Se um combate começar e você for o primeiro na iniciativa, recebe uma quantidade de PV temporários igual à metade de seus PV máximos.</p>'
  },
  {
    name: 'Esgrima Sambur',
    page: 59,
    custo: 1,
    requisitos: 'Esgrimista.',
    description: '<p>Se estiver empunhando duas armas corpo a corpo leves ou ágeis e fizer a ação agredir, você pode gastar 1 PM para fazer dois ataques, um com cada arma (se tiver Ambidestria ou Estilo de Duas Armas, em vez disso não sofre penalidade para usá-los). Além disso, se tiver o poder Aparar, pode usá-lo uma segunda vez na rodada.</p>'
  },
  {
    name: 'Estampido Ensurdecedor',
    page: 59,
    custo: 1,
    requisitos: 'Grudar o Cano.',
    description: '<p>Quando faz um ataque à distância com uma arma de fogo, você pode pagar 1 PM para deixar todas as criaturas adjacentes a você abaladas e surdas (Fortitude CD Car reduz a duração das condições para 1 rodada).</p>'
  },
  {
    name: 'Estocada no Flanco',
    page: 59,
    custo: 2,
    requisitos: 'Cortejo de Espadas.',
    description: '<p>Uma vez por rodada, quando vence um teste oposto para passar por um inimigo, você pode gastar 2 PM para fazer um ataque contra ele. Se você acertar o ataque e causar dano de corte ou perfuração, o inimigo fica sangrando.</p>'
  },
  {
    name: 'Gole da Coragem',
    page: 59,
    execucao: 'free',
    description: '<p>Uma vez por cena, quando ingerir uma bebida, preparado ou poção, você recebe uma ação padrão adicional nesse turno.</p>'
  },
  {
    name: 'Golpe Humilhante',
    page: 59,
    execucao: 'action',
    custo: 2,
    description: '<p>Você pode gastar 2 PM para humilhar uma criatura em alcance curto. Até o fim da cena, sempre que você acertar um ataque nessa criatura, ela sofre uma penalidade de –1 na Defesa. A penalidade é cumulativa, limitada pelo seu Carisma e dura até o fim da cena.</p>'
  },
  {
    name: 'Introdução Calorosa',
    page: 60,
    description: '<p>Na primeira rodada de um combate, você pode gastar uma ação para se apresentar. Você recebe todos os benefícios das ações anteriores e eles duram até o fim da cena:</p><table><thead><tr><th>Apresentação</th><th>Ação</th><th>Benefício</th></tr></thead><tbody><tr><td>Saudação educada</td><td>Livre</td><td>1 PM temporário</td></tr><tr><td>Apresentar o próprio nome</td><td>Movimento</td><td>+2 em perícias baseadas em Carisma</td></tr><tr><td>Declarar uma ligação pessoal</td><td>Padrão</td><td>+2 em rolagens de dano</td></tr><tr><td>Revelar seu objetivo na cena</td><td>Completa</td><td>Pode rolar novamente um único teste de perícia recém-feito</td></tr></tbody></table>'
  },
  {
    name: 'Lobo do Mar',
    page: 60,
    requisitos: '17º nível de bucaneiro.',
    description: '<p>Você já viu quase todo o mundo e almeja ver o resto. Quando você chega a um lugar no qual nunca esteve, pelo resto da aventura o custo de Audácia diminui em –1 PM e você pode usá-la em testes de ataque (ambos nesse lugar).</p>'
  },
  {
    name: 'Lorotas da Terra e do Mar',
    page: 60,
    requisitos: 'treinado em Enganação, 11º nível de bucaneiro.',
    description: '<p>Você pode gastar 10 minutos para contar uma mentira sobre seu passado. Escolha uma cena de uma de suas aventuras e reconte-a de forma “criativa” para um NPC que não a testemunhou. Faça um teste de Enganação (CD 15 + 5 por uso na mesma aventura). Se passar, pode usar um poder qualquer cujos pré-requisitos cumpra e que seja relacionado à sua mentira (a critério do mestre), até o fim do dia ou até usar este efeito novamente. Se falhar, não pode mais usar este efeito até o fim da aventura.</p>'
  },
  {
    name: 'Onda de Sangue',
    page: 60,
    requisitos: 'Estocada no Flanco.',
    description: '<p>Sempre que você deixa alguém sangrando, a perda de vida causada por sangramento aumenta em um passo (cumulativo até um máximo de d12) e a criatura falha automaticamente em seu próximo teste de Constituição para remover essa condição.</p>'
  },
  {
    name: 'Passo das Ondas',
    page: 60,
    execucao: 'free',
    custo: 2,
    requisitos: 'Pernas do Mar.',
    description: '<p>Uma vez por rodada, quando acerta um ataque em um inimigo, você pode gastar 2 PM para se mover até a metade do seu deslocamento. Esse deslocamento ignora terreno difícil e não ativa reações dos inimigos (como pelo poder Ataque Reflexo).</p>'
  },
  {
    name: 'Pirouette',
    page: 60,
    execucao: 'move',
    requisitos: 'En Garde.',
    description: '<p>Enquanto está sob efeito de En Garde, você pode gastar uma ação de movimento para receber +5 na Defesa por 1 rodada.</p>',
    effects: [
      {
        name: 'Pirouette (+5 Defesa)',
        disabled: true,
        description: '+5 na Defesa por 1 rodada sob efeito de En Garde.',
        changes: [{ key: 'system.attributes.defesa.outros', value: 5 }]
      }
    ]
  },
  {
    name: 'Remise',
    page: 60,
    custo: 2,
    requisitos: 'En Garde, 7º nível de bucaneiro.',
    description: '<p>Enquanto está sob efeito de En Garde, uma vez por rodada, quando usa a ação agredir, você pode gastar 2 PM para realizar um ataque adicional.</p>'
  },
  {
    name: 'Sucesso Atrai Sucesso',
    page: 61,
    custo: 2,
    description: '<p>Você pode gastar 2 PM para invocar uma onda de boa sorte. Sempre que fizer um acerto crítico em um inimigo, você recebe um bônus cumulativo de +2 nas rolagens de dano (limitado pelo seu Carisma) até o fim da cena.</p>'
  }
];

const CACADOR = [
  {
    name: 'Armadilha Alquímica',
    page: 61,
    requisitos: 'Armadilheiro.',
    description: '<p>Quando prepara uma armadilha, você pode gastar uma dose de um preparado alquímico. Se fizer isso, as criaturas afetadas pela armadilha também sofrem os efeitos desse preparado automaticamente.</p>'
  },
  {
    name: 'Avanço do Predador',
    page: 61,
    execucao: 'reaction',
    custo: 1,
    requisitos: 'Ímpeto, 11º nível de caçador.',
    description: '<p>Uma vez por rodada, quando uma criatura marcada por sua Marca da Presa se afasta voluntariamente de você, você pode gastar 1 PM para se mover na direção dela (até o limite do seu deslocamento).</p>'
  },
  {
    name: 'Batedor Marcial',
    page: 61,
    description: '<p>Você pode usar testes de Sobrevivência no lugar de testes de Guerra. Além disso, se passar em um teste para analisar terreno, além de quaisquer benefícios encontrados, na próxima vez que usar Marca da Presa nessa cena você recupera 1 PM.</p>'
  },
  {
    name: 'Curandeiro dos Ermos',
    page: 61,
    requisitos: 'Ervas Curativas.',
    description: '<p>Você pode usar Ervas Curativas como uma ação de movimento e os dados de cura dessa habilidade aumentam para d8.</p>'
  },
  {
    name: 'Elo com a Natureza Maior',
    page: 61,
    requisitos: 'Elo com a Natureza.',
    description: '<p>Escolha duas magias entre <em>Abençoar Alimentos</em>, <em>Acalmar Animal</em>, <em>Alarme</em>, <em>Aviso</em>, <em>Conjurar Armadilhas</em>, <em>Detectar Ameaças</em>, <em>Orientação</em> ou <em>Suporte Ambiental</em>. Você aprende e pode lançar as magias escolhidas (atributo-chave Sabedoria) e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um druida do seu nível. Você pode escolher este poder mais vezes para magias diferentes.</p>'
  },
  {
    name: 'Explorador Viajado',
    page: 61,
    requisitos: '5º nível de caçador.',
    description: '<p>Você pode escolher dois tipos de terrenos extras para sua habilidade Explorador. Você pode escolher este poder mais vezes para tipos de terrenos adicionais.</p>'
  },
  {
    name: 'Flecheiro',
    page: 61,
    requisitos: '3º nível de caçador.',
    description: '<p>Você pode usar Sobrevivência no lugar de Ofício para fabricar munições e pode fabricar munições com uma melhoria.</p>'
  },
  {
    name: 'Golpe do Predador',
    page: 61,
    description: '<p>Se você causar dano em uma criatura analisada por sua Marca da Presa, ela fica sangrando. Se ela já estiver sangrando, a perda de vida por sangramento aumenta em um passo (cumulativo até um máximo de d12) e ela falha automaticamente em seu próximo teste de Constituição para remover essa condição.</p>'
  },
  {
    name: 'Herói do Povo',
    page: 61,
    requisitos: '5º nível de caçador.',
    description: '<p>Você recebe +2 na Defesa e em testes de resistência. Além disso, sempre que acertar um ataque em um vilão que esteja ameaçando pessoas comuns (um bandido assolando camponeses, um nobre tirano, um monstro devorando viajantes...), você recebe 2 PM temporários (máximo por cena igual ao seu nível, desaparecem no fim da cena).</p>',
    effects: [
      {
        name: 'Herói do Povo (+2 Defesa e Resistências)',
        description: '+2 na Defesa, Fortitude, Reflexos e Vontade.',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.fort.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 },
          { key: 'system.pericias.vont.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Identificar Presas',
    page: 61,
    execucao: 'move',
    description: '<p>Você pode identificar criaturas como uma ação de movimento. Além disso, se passar nesse teste, para cada informação obtida você recebe +1 em rolagens de dano contra criaturas dessa espécie até o fim da cena.</p>'
  },
  {
    name: 'Lâminas Guardiãs',
    page: 61,
    requisitos: 'Ambidestria, 5º nível de caçador.',
    description: '<p>Enquanto você estiver empunhando duas armas corpo a corpo, recebe +2 na Defesa e em testes de resistência contra inimigos em seu alcance natural.</p>',
    effects: [
      {
        name: 'Lâminas Guardiãs (+2 Defesa e Resistências)',
        disabled: true,
        description: 'Ativo enquanto empunhar duas armas corpo a corpo (contra inimigos em alcance natural).',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.fort.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 },
          { key: 'system.pericias.vont.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Lanceiro',
    page: 61,
    description: '<p>Você recebe +2 em testes de ataque e rolagens de dano com lanças (exceto lanças montadas e de justa). Além disso, se estiver empunhando uma dessas armas com as duas mãos, seu dano com ela aumenta em um passo e ela é considerada uma arma alongada.</p>'
  },
  {
    name: 'Pega!',
    page: 61,
    execucao: 'move',
    custo: 1,
    requisitos: 'Companheiro Animal.',
    description: '<p>Você pode gastar uma ação de movimento e 1 PM para fazer a manobra agarrar contra uma criatura em alcance curto usando Adestramento em vez de Luta, usando seu companheiro animal para isso. Se o alvo estiver sob efeito de sua Marca da Presa, você soma os dados dessa habilidade como um bônus no teste. A criatura permanece agarrada até vencer um teste de manobra contra seu companheiro animal ou até você mandar seu animal soltá-la (uma ação livre).</p>'
  },
  {
    name: 'Primeiro Sangue',
    page: 62,
    requisitos: 'Emboscar.',
    description: '<p>Na primeira rodada de cada combate, você recebe +2 em testes de ataque e todos os seus dados de dano aumentam em dois passos.</p>'
  },
  {
    name: 'Sequência Dilaceradora',
    page: 62,
    custo: 1,
    requisitos: 'Ambidestria, 11º nível de caçador.',
    description: '<p>Quando usa Ambidestria, se acertar ambos os ataques, você pode gastar 1 PM para causar +2d8 pontos de dano no segundo ataque.</p>'
  },
  {
    name: 'Sequência do Predador',
    page: 62,
    custo: 1,
    requisitos: 'Ambidestria, 8º nível de caçador.',
    description: '<p>Quando usa Ambidestria com armas que causam tipos de dano diferentes, se acertar ambos os ataques, você pode gastar 1 PM para fazer uma manobra entre desarmar, derrubar ou quebrar contra o mesmo alvo.</p>'
  },
  {
    name: 'Sombra dos Ermos',
    page: 62,
    execucao: 'move',
    custo: 1,
    requisitos: 'Camuflagem.',
    description: '<p>Você pode gastar uma ação de movimento e 1 PM para receber camuflagem leve com duração sustentada.</p>'
  },
  {
    name: 'Tempestade de Lâminas',
    page: 62,
    requisitos: 'Chuva de Lâminas, 17º nível de caçador.',
    description: '<p>Quando usa Chuva de Lâminas, você pode fazer um ataque adicional com sua arma secundária (para um total de quatro ataques na ação).</p>'
  },
  {
    name: 'Tiro de Abate',
    page: 62,
    requisitos: 'Sab 1, Espreitar.',
    description: '<p>Quando usa a ação mirar, até o fim do turno você recebe +2 em testes de ataque e na margem de ameaça com ataques à distância, e os dados extras de sua habilidade Marca da Presa também são multiplicados em caso de acerto crítico.</p>'
  },
  {
    name: 'Tiro Trespassante',
    page: 62,
    custo: 1,
    requisitos: 'Arqueiro.',
    description: '<p>Quando você faz um ataque à distância com uma arma de disparo e reduz os pontos de vida do alvo a 0 ou menos, pode gastar 1 PM para fazer um ataque adicional contra outra criatura que esteja adiante na mesma linha, usando a mesma arma e munição do ataque original.</p>'
  },
  {
    name: 'Tocaia Habilidosa',
    page: 62,
    description: '<p>Sua Marca da Presa também fornece +1 na CD de suas habilidades contra a criatura marcada para cada PM gasto. Esse bônus dobra com a habilidade Inimigo.</p>'
  },
  {
    name: 'Último Sangue',
    page: 62,
    requisitos: '5º nível de caçador.',
    description: '<p>Seus ataques contra criaturas sangrando causam um dado extra de dano do mesmo tipo.</p>'
  }
];

const CAVALEIRO = [
  {
    name: 'Armas da Cavalaria',
    page: 62,
    requisitos: '5º nível de cavaleiro.',
    description: '<p>Você recebe +2 em testes de ataque e rolagens de dano com espadas longas e bastardas, escudos leves e pesados, lanças montadas e de justa, maças e alabardas.</p>'
  },
  {
    name: 'Cavaleiro Bandido',
    page: 62,
    requisitos: 'Código de Honra, Duelo.',
    description: '<p>Você abandonou sua honra em favor de vitórias fáceis. Você perde as habilidades Código de Honra e Duelo, mas recebe Ataque Furtivo como se fosse um ladino do seu nível de cavaleiro.</p>'
  },
  {
    name: 'Cavaleiro das Paixões',
    page: 62,
    tags: ['Cavaleiro', 'Paixão'],
    requisitos: 'um poder de Paixão.',
    description: '<p>Você recebe +5 em testes de atributo para usar suas Paixões.</p>'
  },
  {
    name: 'Cavaleiro Sagrado',
    page: 62,
    requisitos: 'treinado em Religião, devoto de uma divindade que aceite paladinos.',
    description: '<p>Você recebe um poder de paladino cujos pré-requisitos cumpra, usando seu nível de cavaleiro como nível de paladino.</p>'
  },
  {
    name: 'Duelista Escudado',
    page: 62,
    description: '<p>Enquanto sua habilidade Duelo estiver ativa e você estiver empunhando um escudo, você recebe RD igual ao bônus concedido pela habilidade.</p>'
  },
  {
    name: 'Duelo Irrecusável',
    page: 62,
    description: '<p>Enquanto sua habilidade Duelo estiver ativa, a criatura escolhida sofre uma penalidade em testes de ataque e rolagens de dano contra seus aliados igual ao bônus concedido pela habilidade.</p>'
  },
  {
    name: 'Grão-Mestre',
    page: 62,
    requisitos: '17º nível de cavaleiro.',
    description: '<p>Você é um cavaleiro lendário. Você recebe +5 em testes de Diplomacia e Nobreza e, quando ataca um inimigo contra o qual esteja recebendo os bônus de Duelo, ou quando faz uma investida, você causa dois dados de dano extras do mesmo tipo.</p>',
    effects: [
      {
        name: 'Grão-Mestre (+5 Diplomacia e Nobreza)',
        description: '+5 em Diplomacia e Nobreza.',
        changes: [
          { key: 'system.pericias.dipl.outros', value: 5 },
          { key: 'system.pericias.nobr.outros', value: 5 }
        ]
      }
    ]
  },
  {
    name: 'Honra Compartilhada',
    page: 62,
    requisitos: 'Armadura da Honra.',
    description: '<p>Quando usa o poder Armadura da Honra, você pode fornecer seu benefício a todos os aliados em alcance curto.</p>'
  },
  {
    name: 'Inércia do Aço (Cavaleiro)',
    page: 63,
    custo: 3,
    requisitos: '5º nível de cavaleiro.',
    description: '<p>Quando acerta um ataque com uma arma de duas mãos em uma criatura, você pode gastar 3 PM para causar metade do dano desse ataque a cada inimigo adjacente a essa criatura.</p>'
  },
  {
    name: 'Investida Convicta',
    page: 63,
    custo: 1,
    description: '<p>Quando faz uma investida, você pode gastar 1 PM para somar seu Carisma nos testes de ataque e rolagens de dano dela.</p>'
  },
  {
    name: 'Investida Defensiva',
    page: 63,
    description: '<p>Quando faz uma investida, você não sofre a penalidade de –2 na Defesa e seu deslocamento não ativa reações de inimigos (como por Ataque Reflexo).</p>'
  },
  {
    name: 'Mestre das Posturas',
    page: 63,
    requisitos: 'dois poderes de postura, 11º nível de cavaleiro.',
    description: '<p>O custo para assumir uma postura de combate diminui em –1 PM e você pode assumir e manter duas posturas ao mesmo tempo.</p>'
  },
  {
    name: 'Paixão: Amor',
    page: 64,
    execucao: 'free',
    tags: ['Cavaleiro', 'Paixão'],
    description: '<p>Ao escolher esta Paixão, decida a quem ela vai se aplicar (um amigo, parente, interesse romântico ou grupo). Você pode evocá-la com um teste de Carisma (CD 10 + 5 por teste dessa Paixão na mesma aventura). Se passar, recupera 2d4 PM por ponto de bônus máximo que sua habilidade Duelo pode fornecer. Se falhar, não pode mais usá-la até o fim da aventura.</p>'
  },
  {
    name: 'Paixão: Honra',
    page: 64,
    execucao: 'free',
    tags: ['Cavaleiro', 'Paixão'],
    description: '<p>A principal virtude de um cavaleiro, a honra é o combustível de seus feitos. Evocar: ação livre, teste de Carisma (CD 10 + 5 por uso na aventura). Se passar, recupera 2d12 PV por ponto de bônus máximo que sua habilidade Duelo pode fornecer.</p>'
  },
  {
    name: 'Paixão: Hospitalidade',
    page: 64,
    execucao: 'free',
    tags: ['Cavaleiro', 'Paixão'],
    description: '<p>Evocar: ação livre, teste de Carisma (CD 10 + 5 por uso na aventura). Se passar, até o fim da cena você emana uma aura de 6m de raio; dentro dela, você e seus aliados recebem um bônus na Defesa e em testes de resistência igual ao bônus máximo que sua habilidade Duelo pode fornecer.</p>'
  },
  {
    name: 'Paixão: Lealdade',
    page: 64,
    execucao: 'free',
    tags: ['Cavaleiro', 'Paixão'],
    description: '<p>Ao escolher esta Paixão, decida a quem sua lealdade será dedicada (nobre, organização, região etc.). Evocar: ação livre, teste de Carisma (CD 10 + 5 por uso na aventura). Se passar, até o fim da cena recebe um bônus em testes de ataque e rolagens de dano igual ao bônus máximo que sua habilidade Duelo pode fornecer.</p>'
  },
  {
    name: 'Postura de Combate: Armamento Pesado',
    page: 64,
    execucao: 'move',
    tags: ['Cavaleiro', 'Postura'],
    description: '<p>Para assumir esta postura, você precisa estar empunhando uma arma corpo a corpo de duas mãos. Você recebe +2 em Fortitude e em rolagens de dano com esta arma. Para cada PM adicional que você gastar quando assumir a postura, esse bônus aumenta em +1 (até +5). Além disso, quando acerta um ataque nesta postura, você pode empurrar o alvo 1,5m. Você precisa atacar todos os turnos para manter esta postura ativa.</p>',
    effects: [
      {
        name: 'Postura: Armamento Pesado (+2 Fortitude)',
        disabled: true,
        description: '+2 em Fortitude enquanto mantiver esta postura (ajuste se gastar PM extras).',
        changes: [{ key: 'system.pericias.fort.outros', value: 2 }]
      }
    ]
  },
  {
    name: 'Postura de Combate: Quebra-Magia',
    page: 64,
    execucao: 'move',
    tags: ['Cavaleiro', 'Postura'],
    description: '<p>Você recebe resistência a magia +2. Para cada PM adicional que você gastar quando assumir esta postura, esse bônus aumenta em +1. Além disso, uma vez por rodada, quando uma criatura em seu alcance usa uma habilidade mágica, você pode gastar 1 PM para fazer um ataque corpo a corpo contra ela.</p>'
  },
  {
    name: 'Postura de Combate: Sequência Blindada',
    page: 64,
    execucao: 'move',
    tags: ['Cavaleiro', 'Postura'],
    description: '<p>Para assumir esta postura, você precisa estar vestindo armadura pesada. Quando faz a ação agredir, você pode fazer um ataque desarmado além de seus demais ataques.</p>'
  },
  {
    name: 'Presença de Muralha',
    page: 64,
    execucao: 'action',
    custo: 1,
    tags: ['Cavaleiro', 'Medo'],
    description: '<p>Você pode gastar 1 PM para gerar uma aura com 9m de raio e duração sustentada. Cada inimigo que começar seu turno nessa área deve fazer um teste de Vontade (CD Car). Se falhar, seu deslocamento é reduzido à metade pela duração do efeito. Se passar, não é mais afetado por este efeito nesse dia. <em>Medo.</em></p>'
  }
];

const CLERIGO = [
  {
    name: 'Acólito Escudeiro',
    page: 64,
    requisitos: 'Autoridade Eclesiástica.',
    description: '<p>Você recebe os serviços de um acólito escudeiro, um parceiro especial que não conta em seu limite de parceiros. Você recebe +2 em Religião e o custo de uma de suas magias de 1º círculo, escolhida ao receber este poder, diminui em –1 PM. Além disso, você pode gastar 1 PM para receber os efeitos de um esotérico ou catalisador em seu inventário, mesmo que não o esteja empunhando. Caso perca seu acólito, pode treinar outro com uma semana de trabalho.</p>',
    effects: [
      {
        name: 'Acólito Escudeiro (+2 Religião)',
        description: '+2 em Religião.',
        changes: [{ key: 'system.pericias.reli.outros', value: 2 }]
      }
    ]
  },
  {
    name: 'Arma Divina',
    page: 64,
    requisitos: 'Abençoar Arma, 7º nível de clérigo.',
    description: '<p>Quando você usa Abençoar Arma, além dos efeitos normais, a sua arma adquire os efeitos do encanto sagrado (se você canalizar energia positiva) ou do encanto profano (se você canalizar energia negativa).</p>'
  },
  {
    name: 'Bênção de Batalha',
    page: 64,
    requisitos: 'Bênção.',
    description: '<p><em>Bênção</em> passa a afetar também você (em vez de apenas seus aliados). Além disso, na primeira rodada de combate, você pode lançar essa magia como ação de movimento (em vez de padrão).</p>'
  },
  {
    name: 'Canalizar Abençoado',
    page: 64,
    custo: 1,
    requisitos: 'Canalizar Energia Positiva, 11º nível de clérigo.',
    description: '<p>Quando você usa Canalizar Energia Positiva, pode gastar 1 PM. Se fizer isso, além do normal, as criaturas afetadas recebem 10 PV temporários.</p>'
  },
  {
    name: 'Canalizar Concentrado',
    page: 64,
    requisitos: 'Canalizar Energia, 11º nível de clérigo.',
    description: '<p>Quando usa Canalizar Energia, você pode afetar apenas uma criatura no alcance (em vez de todas). Se fizer isso, a cura ou o dano da habilidade aumenta em +1 por dado e a CD aumenta em +2.</p>'
  },
  {
    name: 'Canalizar Poderoso',
    page: 65,
    requisitos: 'Canalizar Amplo, 9º nível de clérigo.',
    description: '<p>Os dados de seu Canalizar Energia mudam para d10.</p>'
  },
  {
    name: 'Canalizar Profanado',
    page: 65,
    custo: 1,
    requisitos: 'Canalizar Energia Negativa, 11º nível de clérigo.',
    description: '<p>Quando você usa Canalizar Energia Negativa, pode gastar 1 PM. Se fizer isso, além do normal, criaturas que falhem na resistência não podem recuperar PV por 1 rodada.</p>'
  },
  {
    name: 'Conversão de Fé',
    page: 65,
    execucao: 'full',
    custo: 3,
    requisitos: 'Autoridade Eclesiástica.',
    description: '<p>Uma vez por cena, você pode gastar uma ação completa e 3 PM para pregar sua fé a uma criatura inteligente (Int –3 ou maior) do tipo lacaio em alcance curto. Faça um teste de Religião oposto ao teste de Vontade da criatura (+5 com devotos de seu deus, –5 com devotos de outros deuses). Se você vencer, até o fim da cena a atitude da criatura se torna prestativa e ela atua como um parceiro iniciante de um tipo à escolha do mestre, sem contar no seu limite de parceiros.</p>'
  },
  {
    name: 'Dizimar Infiéis',
    page: 65,
    execucao: 'action',
    custo: 2,
    requisitos: 'Abençoar Arma, 5º nível de clérigo.',
    description: '<p>Se estiver usando uma arma afetada por Abençoar Arma, você pode gastar uma ação padrão e 2 PM para fazer um ataque corpo a corpo e comparar o resultado com a Defesa de cada criatura em alcance curto. Aplique uma única rolagem de dano em cada criatura atingida. Cada inimigo atingido fica ofuscado (energia positiva) ou vulnerável (energia negativa) por 1 rodada.</p>'
  },
  {
    name: 'Égide da Fé',
    page: 65,
    requisitos: 'Escudo da Fé.',
    description: '<p>Quando você lança <em>Escudo da Fé</em>, a magia também fornece 5 PV temporários para cada +1 na Defesa. Esses PV temporários duram até o fim da cena.</p>'
  },
  {
    name: 'Força da Devoção',
    page: 65,
    requisitos: '6º nível de clérigo.',
    description: '<p>Quando você lança uma magia de clérigo, sua CD aumenta em +1 para cada dois poderes concedidos de sua divindade que você possui.</p>'
  },
  {
    name: 'Liturgia Marcial',
    page: 65,
    execucao: 'move',
    description: '<p>Você pode gastar uma ação de movimento para executar uma breve liturgia de sua fé. Se fizer isso, você recebe +2 no teste de ataque e na rolagem de dano de seu próximo ataque corpo a corpo nesse turno.</p>'
  },
  {
    name: 'Missa: Compartilhar Milagre',
    page: 65,
    tags: ['Clérigo', 'Missa'],
    requisitos: '17º nível de clérigo.',
    description: '<p>Escolha um dos seus poderes concedidos. Até o fim do dia, cada participante desta Missa pode usar esse poder durante 1 rodada, como se fosse devoto da sua divindade (os demais pré-requisitos do poder ainda devem ser cumpridos).</p>'
  },
  {
    name: 'Missa: Imposição da Vontade',
    page: 65,
    tags: ['Clérigo', 'Missa'],
    description: '<p>A CD para resistir às habilidades dos participantes aumenta em +1.</p>'
  },
  {
    name: 'Missa: Mente Abençoada',
    page: 65,
    tags: ['Clérigo', 'Missa'],
    description: '<p>Os participantes recebem +2 em testes de perícias baseadas em Sabedoria.</p>'
  },
  {
    name: 'Presente dos Deuses',
    page: 65,
    requisitos: '9º nível de clérigo.',
    description: '<p>Você recebe uma arma superior e mágica, com duas melhorias e um encanto a sua escolha (normalmente a arma preferida de seu deus). A cada quatro níveis, a arma ganha mais uma melhoria e um encanto. Nas mãos de quem não seja devoto de sua divindade, a arma se comporta como um item mundano. Se perdida ou destruída, pode receber outra fazendo penitência.</p>'
  },
  {
    name: 'Punição Divina',
    page: 65,
    execucao: 'free',
    custo: 2,
    requisitos: 'Prece de Combate.',
    description: '<p>Uma vez por rodada, quando lança uma magia divina com tempo de execução de ação de movimento em si mesmo, você pode gastar +2 PM para fazer um ataque como ação livre.</p>'
  },
  {
    name: 'Representante Divino',
    page: 66,
    requisitos: '17º nível de clérigo.',
    description: '<p>Você fala com a autoridade de seu deus. Escolha uma magia divina que possa lançar com tempo de execução de ação padrão ou completa. Você pode lançar essa magia como uma ação de movimento, sem precisar gesticular ou se concentrar (mas ainda precisa falar).</p>'
  },
  {
    name: 'Solo Profanado',
    page: 66,
    requisitos: 'Profanar.',
    description: '<p>Quando você lança uma magia de dano de trevas dentro de uma área de <em>Profanar</em>, criaturas que falhem no teste de resistência da magia não podem curar PV por um número de rodadas igual ao círculo da magia.</p>'
  },
  {
    name: 'Solo Sagrado',
    page: 66,
    requisitos: 'Consagrar.',
    description: '<p>Quando você lança uma magia de luz dentro de uma área de <em>Consagrar</em>, criaturas a sua escolha nessa área recebem RD igual ao dobro do círculo da magia contra o próximo dano que sofrerem até o início do seu próximo turno.</p>'
  }
];

const DRUIDA = [
  {
    name: 'Arma Tradicional',
    page: 66,
    custo: 2,
    requisitos: 'druida de Arton, 5º nível de druida.',
    description: '<p>Quando faz um ataque com uma foice, você pode gastar 2 PM para lançar uma magia de ácido, eletricidade, fogo ou frio com execução de movimento, padrão ou completa como ação livre. Considere que a mão da arma está livre para lançar essa magia.</p>'
  },
  {
    name: 'Auspício da Madrugada',
    page: 66,
    execucao: 'free',
    custo: 1,
    requisitos: 'druida de Tenebra.',
    description: '<p>Você pode gastar 1 PM para impor uma penalidade de –1 em testes de perícia e na CD de habilidades de criaturas a sua escolha em alcance curto por 1 rodada. Se você estiver sob efeito de escuridão, a penalidade se torna –2.</p>'
  },
  {
    name: 'Auspício da Meia-Noite',
    page: 66,
    execucao: 'move',
    custo: 2,
    requisitos: 'druida de Tenebra.',
    description: '<p>Você pode gastar uma ação de movimento e 2 PM para aumentar a CD das suas habilidades de druida em +1 até o fim da cena. Se você usar este poder sob efeito de escuridão, o bônus na CD se torna +2.</p>'
  },
  {
    name: 'Auspício do Crepúsculo',
    page: 66,
    execucao: 'free',
    custo: 1,
    requisitos: 'druida de Tenebra.',
    description: '<p>Você pode gastar 1 PM para cobrir uma de suas armas com sombras até o fim da cena. A arma causa +1d6 pontos de dano de trevas. Se você estiver sob efeito de escuridão, sempre que acertar um ataque com ela em combate, recebe 5 PV temporários cumulativos.</p>'
  },
  {
    name: 'Banquete Selvagem',
    page: 66,
    execucao: 'action',
    requisitos: 'druida de Megalokk, Forma Selvagem.',
    description: '<p>Se você estiver em forma selvagem e gastar uma ação padrão para devorar um pedaço de uma criatura inconsciente que esteja com 0 PV ou menos (exceto construtos e seres incorpóreos), recebe +2 em Força, +5 em Intimidação e 2 PV temporários por nível até o fim da cena. Se a criatura é do tipo lacaio, ela morre.</p>',
    effects: [
      {
        name: 'Banquete Selvagem (+2 For, +5 Intimidação)',
        disabled: true,
        description: 'Ativo até o fim da cena após devorar parte de uma criatura inconsciente.',
        changes: [
          { key: 'system.atributos.for.bonus', value: 2 },
          { key: 'system.pericias.inti.outros', value: 5 }
        ]
      }
    ]
  },
  {
    name: 'Ciclo da Vida',
    page: 66,
    execucao: 'action',
    description: '<p>Uma vez por cena, você pode gastar uma ação padrão para fazer um cadáver em alcance curto se decompor instantaneamente. Se fizer isso, você recebe +2 pontos de mana por ND que a criatura tinha em vida. Esses PM adicionais duram até o fim do dia.</p>'
  },
  {
    name: 'Companheiro Aberrante',
    page: 66,
    requisitos: 'druida de Aharadak, Companheiro Animal, 6º nível de druida.',
    description: '<p>Escolha um de seus companheiros animais. Ele recebe o tipo aberrante, ganhando os bônus de seu nível. <strong>Iniciante:</strong> uma vez por rodada, 1 PM para pulso mental em alcance curto (2d6 psíquico ou perde 1d4 PM). <strong>Veterano:</strong> 2 PM (4d6 ou 2d4 PM). <strong>Mestre:</strong> 4 PM (6d6 ou 3d4 PM).</p>'
  },
  {
    name: 'Companheiro Elemental',
    page: 66,
    requisitos: 'druida de Arton, Companheiro Animal.',
    description: '<p>Escolha um de seus companheiros animais. Ele recebe o tipo destruidor, ganhando os bônus de seu nível. Com <em>Ameaças de Arton</em>, pode se tornar um parceiro aquin’ne, t’peel, pakk ou terrier.</p>'
  },
  {
    name: 'Erupção Elemental',
    page: 66,
    execucao: 'move',
    custo: 2,
    requisitos: 'Forma Elemental.',
    description: '<p>Se você estiver em forma elemental, pode gastar uma ação de movimento e 2 PM. Se fizer isso, seu próximo ataque com uma arma natural realizado nessa cena afeta todas as criaturas em um cone de 6m (compare um único ataque com a Defesa de cada criatura na área) e causa dois dados de dano extras.</p>'
  },
  {
    name: 'Força da Natureza',
    page: 66,
    custo: 4,
    requisitos: 'Forma Selvagem Superior, 17º nível de druida.',
    description: '<p>Se estiver em forma selvagem, você pode gastar 4 PM para se cobrir de terra e raízes, como um elemental da própria terra, até o fim da cena. Nesse estado, você recebe +4 em um atributo a sua escolha.</p>'
  },
  {
    name: 'Forma Aberrante',
    page: 67,
    custo: 2,
    tags: ['Druida', 'Forma Selvagem', 'Tormenta'],
    requisitos: 'druida de Aharadak, Forma Selvagem.',
    description: '<p>Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma aberrante. Nessa forma, você conta como se tivesse dois poderes da Tormenta adicionais (exceto para perda de Carisma).</p>'
  },
  {
    name: 'Forma de Cardume',
    page: 67,
    custo: 1,
    tags: ['Druida', 'Forma Selvagem'],
    requisitos: 'druida de Oceano, Forma Selvagem.',
    description: '<p>Quando usa Forma Selvagem, você pode gastar +1 PM para assumir a forma de um cardume de criaturas anfíbias com duração sustentada. Você recebe imunidade a manobras de combate, sofre apenas metade do dano de armas, pode entrar nos espaços ocupados por inimigos e criaturas no mesmo espaço que você ficam em condição ruim para lançar magias.</p>'
  },
  {
    name: 'Forma Elemental',
    page: 67,
    custo: 2,
    tags: ['Druida', 'Forma Selvagem'],
    requisitos: 'druida de Arton, Forma Selvagem.',
    description: '<p>Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma elemental. Escolha entre ácido, eletricidade, fogo ou frio. Você recebe imunidade ao tipo de dano escolhido e vulnerabilidade ao tipo oposto. Além disso, o alcance de suas armas naturais aumenta em +1,5m e elas causam dano do tipo escolhido (em vez de seu dano normal).</p>'
  },
  {
    name: 'Forma Esquelética',
    page: 67,
    custo: 2,
    tags: ['Druida', 'Forma Selvagem'],
    requisitos: 'druida de Tenebra, Forma Selvagem.',
    description: '<p>Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma esquelética. Seu tipo muda para morto-vivo e você recebe redução de corte, frio e perfuração 5 e imunidade a efeitos de cansaço, metabólicos e de veneno. Por fim, sofre dano por efeitos mágicos de cura de luz (Vontade CD do efeito reduz à metade) e recupera PV com dano de trevas.</p>',
    effects: [
      {
        name: 'Forma Esquelética (RD Corte/Frio/Perf 5)',
        disabled: true,
        description: 'Redução de corte, frio e perfuração 5 enquanto estiver em Forma Esquelética.',
        changes: [
          { key: 'system.tracos.resistencias.corte.bonus', value: 5 },
          { key: 'system.tracos.resistencias.frio.bonus', value: 5 },
          { key: 'system.tracos.resistencias.perfuracao.bonus', value: 5 }
        ]
      }
    ]
  },
  {
    name: 'Forma Vegetal',
    page: 67,
    custo: 2,
    tags: ['Druida', 'Forma Selvagem'],
    requisitos: 'druida de Allihanna, Forma Selvagem.',
    description: '<p>Quando usa Forma Selvagem, você pode gastar +2 PM para assumir uma forma vegetal. Você recebe RD 5/corte ou fogo e Natureza Vegetal (imunidade a atordoamento e metamorfose, mas afetado por efeitos que afetem plantas monstruosas, com direito a teste de Fortitude se não houver resistência).</p>'
  },
  {
    name: 'Instinto Venenoso',
    page: 67,
    requisitos: 'Coração da Selva.',
    description: '<p>Você pode usar Sab como atributo-chave de venenos (em vez de Int). Além disso, em Forma Selvagem, pode aplicar venenos de contato em suas armas naturais como ação livre.</p>'
  },
  {
    name: 'Metamorfose Instantânea',
    page: 67,
    execucao: 'free',
    custo: 2,
    requisitos: 'Forma Selvagem, 11º nível de druida.',
    description: '<p>Uma vez por rodada, quando usa Forma Selvagem, você pode gastar +2 PM para usar essa habilidade como ação livre.</p>'
  },
  {
    name: 'Oráculo da Natureza',
    page: 67,
    execucao: 'move',
    requisitos: 'Xamã Místico, 11º nível de druida.',
    description: '<p>Você pode gastar uma ação de movimento para se conectar com as energias naturais do mundo. Enquanto permanecer no mesmo lugar, a CD para resistir a suas magias aumenta em +2 e, sempre que lança uma magia, recebe 2 PM para gastar em aprimoramentos. Em ambiente urbano, a ação muda para completa.</p>'
  },
  {
    name: 'Orador dos Elementos',
    page: 67,
    description: '<p>Você aprende e pode lançar uma magia de dano de ácido, eletricidade, fogo ou frio, arcana ou divina, de qualquer círculo que possa lançar. Além disso, você pode aprender magias arcanas de ácido, eletricidade, fogo ou frio como se fossem divinas.</p>'
  },
  {
    name: 'Proteção Fúngica',
    page: 67,
    custo: 1,
    tags: ['Druida', 'Veneno'],
    requisitos: 'Coração da Selva.',
    description: '<p>Você pode gastar 1 PM para cobrir seu corpo de esporos com duração sustentada. Nesse estado, sempre que você sofrer um ataque corpo a corpo de uma criatura adjacente, ela perde 1d8 PV. A cada quatro níveis acima do 1º, pode gastar +1 PM para aumentar a perda de vida em +1d8. <em>Veneno.</em></p>'
  },
  {
    name: 'Transformação Repugnante',
    page: 67,
    custo: 2,
    tags: ['Druida', 'Forma Selvagem'],
    requisitos: 'Forma Aberrante.',
    description: '<p>Quando usa Forma Selvagem, você pode gastar +2 PM. Se fizer isso, inimigos em alcance curto sofrem 1d6 pontos de dano psíquico para cada poder da Tormenta que você possui e ficam alquebrados e frustrados (Vontade CD Sab reduz à metade e evita as condições).</p>'
  },
  {
    name: 'Xamã Místico',
    page: 67,
    requisitos: 'não possuir Forma Selvagem.',
    description: '<p>Você recebe +1 PM por nível de druida, pode aprender e lançar magias de uma escola adicional e a CD para resistir a suas magias aumenta em +1.</p>'
  }
];

const GUERREIRO = [
  {
    name: 'Análise Tática',
    page: 68,
    requisitos: 'treinado em Guerra.',
    description: '<p>Você recebe +2 em Guerra e pode fazer testes dessa perícia para identificar criatura contra humanoides (veja Misticismo em <em>Tormenta20</em>, p. 121).</p>',
    effects: [
      {
        name: 'Análise Tática (+2 Guerra)',
        description: '+2 em Guerra.',
        changes: [{ key: 'system.pericias.guer.outros', value: 2 }]
      }
    ]
  },
  {
    name: 'Arremesso de Investida',
    page: 68,
    custo: 1,
    description: '<p>Quando faz uma investida, você pode gastar 1 PM para realizar um ataque à distância adicional com uma arma de arremesso contra o alvo da investida.</p>'
  },
  {
    name: 'Bloqueio Brutal',
    page: 68,
    execucao: 'reaction',
    custo: 2,
    requisitos: 'For 5.',
    description: '<p>Uma vez por rodada, quando é atingido por um ataque, você pode gastar 2 PM para fazer uma rolagem de dano corpo a corpo e subtrair o resultado dessa rolagem do dano causado pelo ataque.</p>'
  },
  {
    name: 'Corte Ágil',
    page: 68,
    execucao: 'free',
    custo: 1,
    requisitos: 'Des 1.',
    description: '<p>Uma vez por rodada, quando faz um ataque com uma arma ágil ou leve, você pode gastar 1 PM para se mover até metade do seu deslocamento antes ou depois de fazer o ataque. Esse movimento não ativa reações dos inimigos (como de Ataque Reflexo).</p>'
  },
  {
    name: 'Criar Oportunidade',
    page: 68,
    custo: 1,
    requisitos: 'Xadrez de Batalha.',
    description: '<p>Quando você ou um aliado em alcance curto atacar uma criatura sob efeito do seu Xadrez de Batalha, você pode gastar 1 PM para que esse ataque cause +1d10 pontos de dano.</p>'
  },
  {
    name: 'Defesa Estratégica',
    page: 68,
    requisitos: 'Int 1.',
    description: '<p>Você soma sua Inteligência na Defesa, limitada pelo seu nível.</p>'
  },
  {
    name: 'Determinação Inabalável',
    page: 68,
    requisitos: '11º nível de guerreiro.',
    description: '<p>Enquanto estiver com metade dos seus pontos de vida ou menos, você recebe +2 em testes de resistência e o custo de sua habilidade Durão diminui em –1 PM.</p>',
    effects: [
      {
        name: 'Determinação Inabalável (+2 Resistências)',
        disabled: true,
        description: 'Ativo enquanto estiver com metade dos PV ou menos.',
        changes: [
          { key: 'system.pericias.fort.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 },
          { key: 'system.pericias.vont.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Estrategista Inspirador',
    page: 68,
    execucao: 'action',
    requisitos: 'treinado em Guerra.',
    description: '<p>Em seu primeiro turno de um combate, você pode gastar uma ação padrão e fazer um teste de Guerra. Se fizer isso, para cada 10 pontos no resultado do teste, você e seus aliados em alcance curto recebem 1 PM temporário. Esses PM temporários desaparecem no fim da cena.</p>'
  },
  {
    name: 'Executor',
    page: 68,
    description: '<p>Você recebe +1d6 nas rolagens de dano contra criaturas que estejam com menos da metade dos pontos de vida. A cada quatro níveis além do 1º, esse dano extra aumenta em um passo.</p>'
  },
  {
    name: 'Fender Defesas',
    page: 68,
    description: '<p>Quando você acerta um ataque usando Ataque Especial, a criatura sofre uma penalidade na Defesa igual ao total de PM gastos nessa habilidade por 1 rodada.</p>'
  },
  {
    name: 'Inércia do Aço (Guerreiro)',
    page: 68,
    custo: 3,
    requisitos: '5º nível de guerreiro.',
    description: '<p>Quando acerta um ataque com uma arma de duas mãos em uma criatura, você pode gastar 3 PM para causar metade do dano desse ataque a cada inimigo adjacente a essa criatura.</p>'
  },
  {
    name: 'Investida Ricochete',
    page: 68,
    custo: 2,
    requisitos: 'Bater e Correr, 5º nível de guerreiro.',
    description: '<p>Uma vez por rodada, quando faz uma investida e acerta o ataque, você pode gastar 2 PM para atacar outra criatura que você consiga alcançar como parte dessa investida.</p>'
  },
  {
    name: 'Manobra Dupla',
    page: 68,
    custo: 1,
    description: '<p>Uma vez por rodada, quando faz uma manobra de combate usando uma arma versátil, você pode pagar 1 PM para executar uma manobra diferente extra.</p>'
  },
  {
    name: 'Mente Disciplinada',
    page: 68,
    requisitos: '6º nível de guerreiro.',
    description: '<p>Sempre que você é afetado por uma habilidade de um aliado que fornece um bônus numérico em testes de perícia, rolagens de dano ou na Defesa, para você esse bônus aumenta em +1.</p>'
  },
  {
    name: 'Operações Combinadas',
    page: 69,
    custo: 3,
    requisitos: 'Ordens de Engajamento, 14º nível de guerreiro.',
    description: '<p>Quando usa Ordens de Engajamento, você pode gastar +3 PM. Se fizer isso, pode atacar junto do aliado e, se um de vocês usar habilidades com custo em PM que forneçam bônus a esse ataque ou a seu dano, o outro também é afetado (apenas se isso for aplicável ao ataque).</p>'
  },
  {
    name: 'Ordens de Engajamento',
    page: 69,
    custo: 2,
    requisitos: 'Criar Oportunidade, 11º nível de guerreiro.',
    description: '<p>Uma vez por rodada, quando acerta um ataque em uma criatura sob efeito do seu Xadrez de Batalha, você pode gastar 2 PM para que um aliado em alcance curto possa fazer um ataque contra essa criatura.</p>'
  },
  {
    name: 'Recuperar Fôlego',
    page: 69,
    execucao: 'move',
    description: '<p>Uma vez por cena, se estiver com 0 PM, você pode gastar uma ação de movimento para recuperar 1d8 PM.</p>'
  },
  {
    name: 'Resiliência Marcial',
    page: 69,
    requisitos: '4º nível de guerreiro.',
    description: '<p>Sempre que sofrer dano letal, você recebe redução de dano 1 cumulativa (limitada pelo seu nível). Esse efeito dura até o fim da cena ou até você recuperar pontos de vida de qualquer forma.</p>'
  },
  {
    name: 'Soldado de Infantaria',
    page: 69,
    description: '<p>Você recebe +3m em seu deslocamento e seu limite de carga aumenta em 6 espaços.</p>',
    effects: [
      {
        name: 'Soldado de Infantaria (+3m deslocamento)',
        description: '+3m em seu deslocamento (e +6 espaços de carga).',
        changes: [{ key: 'system.attributes.movement.walk', value: 3 }]
      }
    ]
  },
  {
    name: 'Velho de Guerra',
    page: 69,
    requisitos: '17º nível de guerreiro.',
    description: '<p>Seus olhos já viram muito e você não se abala facilmente. Você recebe +5 em Intimidação e imunidade a medo. Além disso, uma vez por cena pode gastar 5 PM para evitar completamente um efeito qualquer (ataque, magia etc.) usado contra você por outra criatura. Se o efeito for de área ou tiver outros alvos, continua funcionando normalmente contra eles.</p>',
    effects: [
      {
        name: 'Velho de Guerra (+5 Intimidação)',
        description: '+5 em Intimidação (e imunidade a medo).',
        changes: [{ key: 'system.pericias.inti.outros', value: 5 }]
      }
    ]
  },
  {
    name: 'Xadrez de Batalha',
    page: 69,
    execucao: 'move',
    custo: 1,
    requisitos: 'treinado em Guerra.',
    description: '<p>Você pode gastar uma ação de movimento e 1 PM para analisar um oponente em alcance curto. Se fizer isso, você recebe +2 na Defesa e em testes de Reflexos contra essa criatura até o fim da cena. Esse bônus aumenta em +1 para cada outro poder que você possua que tenha Xadrez de Batalha como pré-requisito.</p>',
    effects: [
      {
        name: 'Xadrez de Batalha (+2 Def e Refl vs alvo)',
        disabled: true,
        description: '+2 na Defesa e em Reflexos contra o oponente analisado.',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.refl.outros', value: 2 }
        ]
      }
    ]
  },
  // Novos Efeitos de Golpe Pessoal (livro p. 68)
  {
    name: 'Golpe Pessoal: Avanço',
    page: 68,
    custo: 1,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (+1 PM).</strong> Você pode percorrer até o seu deslocamento em linha reta antes de desferir o golpe.</p>'
  },
  {
    name: 'Golpe Pessoal: Brando',
    page: 68,
    custo: 0,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (+0 PM).</strong> Seu golpe causa dano não letal.</p>'
  },
  {
    name: 'Golpe Pessoal: Carregado',
    page: 68,
    custo: 1,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (+1 PM).</strong> Você pode gastar uma ação padrão para energizar seu ataque. Se você fizer isso e atacar até a próxima rodada, seu ataque causa +2d8 pontos de dano.</p>'
  },
  {
    name: 'Golpe Pessoal: Golpe de Abertura',
    page: 68,
    custo: 0,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (–2 PM).</strong> Seu golpe só pode ser usado em seu primeiro turno do combate.</p>'
  },
  {
    name: 'Golpe Pessoal: Sequencial',
    page: 68,
    custo: 2,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (+2 PM).</strong> Seu golpe causa +1d6 pontos de dano. A cada vez que você acerta o golpe na mesma cena, esse bônus aumenta em um passo.</p>'
  },
  {
    name: 'Golpe Pessoal: Sifão',
    page: 68,
    custo: 2,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (+2 PM).</strong> Você recebe 1 PM temporário para cada 10 pontos da rolagem de dano. Você pode receber um máximo de PM temporários por cena igual ao seu nível e eles desaparecem no fim da cena.</p>'
  },
  {
    name: 'Golpe Pessoal: Truque Secreto',
    page: 68,
    custo: 0,
    folderPath: ['Classe', 'Guerreiro', 'Golpe Pessoal'],
    tags: ['Guerreiro', 'Golpe Pessoal'],
    description: '<p><strong>Efeito de Golpe Pessoal (–2 PM).</strong> Seu golpe só pode ser usado uma vez contra cada alvo por cena.</p>'
  }
];

const INVENTOR = [
  {
    name: 'Alquimista Exímio',
    page: 70,
    requisitos: 'Alquimista Iniciado.',
    description: '<p>Quando você usa um preparado alquímico ou uma poção, a CD para resistir a ele aumenta em +2 e, se ele causar dano ou recuperar PV ou PM, esse efeito aumenta em +1 por dado.</p>'
  },
  {
    name: 'Alterar Programação',
    page: 70,
    execucao: 'full',
    custo: 3,
    requisitos: 'treinado em Ofício (artesão).',
    description: '<p>Você pode gastar uma ação completa e 3 PM para alterar a programação de um construto não inteligente (Int –4 ou menor) adjacente. Faça um teste de Ofício (artesão) oposto ao teste de Vontade do construto. Se vencer, ele fica confuso por 1 rodada e vulnerável. Se for um lacaio, fica sob seu controle até o fim da aventura (veja Domar Criatura, p. 17). Limite de um construto por vez e cada construto só pode ser alvo uma vez por cena.</p>'
  },
  {
    name: 'Aparato Personalizado',
    page: 70,
    requisitos: 'Engenhoqueiro.',
    description: '<p>O primeiro aparato de cada uma de suas engenhocas não aumenta a CD para ativá-la.</p>'
  },
  {
    name: 'Armadura Avançada',
    page: 70,
    requisitos: 'Armadura Mecanizada, 7º nível de inventor.',
    description: '<p>Quando ativa uma engenhoca acoplada, você recebe um bônus no teste de ativação igual ao número de melhorias da armadura. Além disso, você pode gastar 4 PM para ativar uma engenhoca acoplada como ação livre (apenas se sua ativação for ação de movimento, padrão ou completa).</p>'
  },
  {
    name: 'Armadura Mecanizada',
    page: 70,
    requisitos: 'Engenhoqueiro.',
    description: '<p>Você pode gastar T$ 100 e 1 dia de trabalho para acoplar uma engenhoca em sua armadura. Armaduras leves podem ter uma engenhoca acoplada e armaduras pesadas podem ter até três. Uma engenhoca acoplada não conta em seu limite de itens vestidos e não precisa ser empunhada.</p>'
  },
  {
    name: 'Artesão Criativo',
    page: 70,
    requisitos: 'treinado em Ofício (artesão).',
    description: '<p>Você pode usar Ofício (artesão) no lugar de qualquer outro Ofício para qualquer fim (como pré-requisitos, por exemplo).</p>'
  },
  {
    name: 'Autômato Alquímico',
    page: 70,
    requisitos: 'Autômato.',
    description: '<p>Seu autômato pode armazenar itens alquímicos e poções, com uma capacidade de carga igual à sua Inteligência. Além disso, uma vez por rodada, você pode gastar 1 PM para usar um desses itens como uma ação livre.</p>'
  },
  {
    name: 'Autômato Engenhocado',
    page: 70,
    requisitos: 'Autômato Prototipado.',
    description: '<p>Você pode gastar T$ 100 e 1 dia de trabalho para acoplar em seu autômato uma engenhoca que simule uma magia de 1º círculo com alvo 1 criatura ou objeto, ou que afete uma área. Uma vez por rodada, se o autômato estiver em alcance curto, você pode gastar +2 PM para ativar essa engenhoca como uma ação de movimento, tendo como origem o autômato.</p>'
  },
  {
    name: 'Catalisador Experimental',
    page: 70,
    requisitos: 'Engenhoqueiro, 5º nível de inventor.',
    description: '<p>Quando ativa uma engenhoca, você pode usar um catalisador e aplicar seus efeitos a ela.</p>'
  },
  {
    name: 'Estilista',
    page: 70,
    requisitos: 'Car 1, treinado em Ofício (alfaiate).',
    description: '<p>Se estiver vestindo um item de vestuário feito por você mesmo, o bônus em perícias fornecido por ele aumenta em +1 e se aplica também a testes de Diplomacia e Enganação com criaturas inteligentes (Int –3 ou maior).</p>'
  },
  {
    name: 'Explicação Científica',
    page: 70,
    execucao: 'move',
    requisitos: '5º nível de inventor.',
    description: '<p>Você pode gastar uma ação de movimento e uma quantidade de PM limitada pela sua Inteligência para receber resistência a magia igual aos PM gastos até o fim da cena.</p>'
  },
  {
    name: 'Explorar Fraqueza',
    page: 70,
    requisitos: 'Encontrar Fraqueza.',
    description: '<p>Quando usa Encontrar Fraqueza em um inimigo, você também ignora 5 pontos da redução de dano dele até o fim da cena.</p>'
  },
  {
    name: 'Farmácia Mágica',
    page: 70,
    requisitos: 'Alquimista Iniciado, Farmacêutico.',
    description: '<p>Você pode usar Farmacêutico em poções de cura.</p>'
  },
  {
    name: 'Forçar a Calibragem',
    page: 70,
    requisitos: 'Engenhoqueiro.',
    description: '<p>Quando faz um teste para ativar uma engenhoca, você pode sofrer uma penalidade de –5 nesse teste para aumentar a CD para resistir à engenhoca em +2.</p>'
  },
  {
    name: 'Galvanização',
    page: 71,
    execucao: 'action',
    requisitos: 'treinado em Ofício (artesão).',
    description: '<p>Você pode gastar uma ação padrão para adicionar um material especial a um item adequado (isso não conta no limite de melhorias do item e se acumula com outros materiais especiais). O preço do material é reduzido a 5% do normal e você não precisa fazer o teste de Ofício para aplicá-lo, mas ele só dura até o fim da cena.</p>'
  },
  {
    name: 'Gênio Inovador',
    page: 71,
    requisitos: '17º nível de inventor.',
    description: '<p>Você pode usar Inteligência como atributo-chave de até duas perícias a sua escolha (em vez do atributo normal). Além disso, quando fabrica um item superior, pode adicionar uma melhoria extra gratuita, que não conta no limite (por exemplo, por T$ +6.000, adiciona cinco melhorias em vez de quatro). Por fim, os itens que você fabrica podem ter dois materiais especiais diferentes.</p>'
  },
  {
    name: 'Golpe de Gênio',
    page: 71,
    requisitos: '11º nível de inventor.',
    description: '<p>Uma vez por aventura (ou uma vez por mês, de acordo com o mestre), você pode usar Engenhosidade duas vezes em um mesmo teste, ou pode fabricar um item superior ou mágico com uma semana de trabalho (em vez de um mês).</p>'
  },
  {
    name: 'Infusão Distante',
    page: 71,
    custo: 1,
    requisitos: 'Alquimista Iniciado.',
    description: '<p>Quando usa um item alquímico ou uma poção que normalmente afetaria apenas um alvo adjacente, você pode gastar 1 PM para afetar um alvo em alcance curto. Se tiver o poder Granadeiro, em vez disso você afeta um alvo em alcance médio.</p>'
  },
  {
    name: 'Oficina Esotérica',
    page: 71,
    requisitos: 'treinado em Misticismo, Oficina de Campo.',
    description: '<p>Você pode usar Oficina de Campo em itens esotéricos, poções e pergaminhos. Itens esotéricos aumentam o limite de PM para magias em +1, poções rendem duas doses (a segunda dose deve ser consumida até o fim do dia) e pergaminhos permitem gastar +1 PM em aprimoramentos (mesmo que o usuário não conheça a magia).</p>'
  },
  {
    name: 'Saraivada Alquímica',
    page: 71,
    custo: 2,
    requisitos: 'Granadeiro, 7º nível de inventor.',
    description: '<p>Quando usa um preparado alquímico ou uma poção de dano, você pode gastar 2 PM e uma dose extra do mesmo item para aumentar o dano causado em 50%.</p>'
  }
];

const LADINO = [
  {
    name: 'Ameaça Brutal',
    page: 71,
    description: '<p>Se fizer um teste de Intimidação para assustar uma criatura na qual tenha causado dano desde a última rodada, você recebe +5 no teste e ela fica apavorada se você passar por 5 ou mais (em vez de 10 ou mais).</p>',
    effects: [
      {
        name: 'Ameaça Brutal (+5 Intimidação)',
        disabled: true,
        description: '+5 em Intimidação para assustar criatura que sofreu dano seu desde a última rodada.',
        changes: [{ key: 'system.pericias.inti.outros', value: 5 }]
      }
    ]
  },
  {
    name: 'Assassino em Série',
    page: 71,
    custo: 2,
    requisitos: '11º nível de ladino.',
    description: '<p>Você pode gastar 2 PM para usar Ataque Furtivo uma segunda vez na rodada.</p>'
  },
  {
    name: 'Ataque Furtivo Letal',
    page: 71,
    requisitos: '5º nível de ladino.',
    description: '<p>Quando você faz um ataque furtivo, sempre que rolar o resultado máximo ou um ponto abaixo em um dado da habilidade (por exemplo, um 5 ou 6 ao rolar 1d6), role um dado extra.</p>'
  },
  {
    name: 'Bombardeiro Furtivo',
    page: 71,
    requisitos: 'treinado em Ofício (alquimista).',
    description: '<p>Você pode usar Ataque Furtivo ao utilizar preparados alquímicos de dano.</p>'
  },
  {
    name: 'Chefe de Gangue',
    page: 71,
    requisitos: '5º nível de ladino.',
    description: '<p>Seus capangas podem usar Ataque Furtivo +1d6 e Evasão, e podem fazer testes de Reflexos usando o seu valor nessa perícia.</p>'
  },
  {
    name: 'Conhecimento Anatômico',
    page: 71,
    requisitos: 'treinado em Cura.',
    description: '<p>Contra humanoides, os dados do seu Ataque Furtivo aumentam em um passo.</p>'
  },
  {
    name: 'Enganar os Olhos',
    page: 71,
    description: '<p>Quando você faz um teste de Acrobacia para passar por inimigo, a criatura o considera invisível por 1 rodada (Reflexos CD Des evita).</p>'
  },
  {
    name: 'Finta Acrobática',
    page: 71,
    requisitos: 'treinado em Acrobacia e Enganação.',
    description: '<p>Você soma sua Destreza em testes de Enganação para fintar.</p>'
  },
  {
    name: 'Improvisação Arcana',
    page: 71,
    requisitos: 'treinado em Misticismo.',
    description: '<p>Quando passa em um teste de Misticismo para lançar uma magia arcana que não conhece de um pergaminho, para cada 2 pontos pelos quais seu teste superar a CD, você pode gastar 1 PM em aprimoramentos da magia.</p>'
  },
  {
    name: 'Investida Rasteira',
    page: 72,
    description: '<p>Se você acertar um ataque corpo a corpo contra uma criatura que sofreu uma investida desde a última rodada, ela fica desprevenida por 1 rodada e caída (Reflexos CD Des evita).</p>'
  },
  {
    name: 'Mestre Assassino',
    page: 72,
    requisitos: 'treinado em Cura e Percepção, Assassinar, Ataque Furtivo Letal, 11º nível de ladino.',
    description: '<p>Quando usa Assassinar, você pode gastar +2 PM para cada modificador desejado: (1) usar esse poder como uma ação livre; (2) rolar dois dados no teste de ataque contra a criatura analisada e usar o melhor resultado; (3) ignorar a imunidade a acertos críticos da criatura analisada.</p>'
  },
  {
    name: 'Mestre Envenenador',
    page: 72,
    requisitos: 'treinado em Cura, Veneno Persistente, 11º nível de ladino.',
    description: '<p>Quando afeta uma criatura com um veneno, você pode gastar +2 PM para cada modificador desejado: (1) aumentar quaisquer efeitos do veneno em mais um dado do mesmo tipo; (2) aumentar a CD para resistir ao veneno em +5; (3) ignorar a imunidade a venenos da criatura.</p>'
  },
  {
    name: 'Papo Furado',
    page: 72,
    requisitos: 'treinado em Diplomacia e Enganação.',
    description: '<p>Quando você passa em um teste de Diplomacia contra uma criatura, se passar também em um teste de Enganação contra ela até o fim do seu próximo turno, a atitude da criatura em relação a você melhora em uma categoria.</p>'
  },
  {
    name: 'Precisão Furtiva',
    page: 72,
    requisitos: 'treinado em Pontaria, Ataque Furtivo.',
    description: '<p>O alcance do seu Ataque Furtivo aumenta em uma categoria (de curto para médio e de médio para longo). Além disso, quando você ataca uma criatura desprevenida ou que você esteja flanqueando, sua margem de ameaça aumenta em +2.</p>'
  },
  {
    name: 'Rei do Crime',
    page: 72,
    execucao: 'action',
    custo: 6,
    requisitos: 'Chefe de Gangue, Contatos no Submundo, Mente Criminosa, 17º nível de ladino.',
    description: '<p>Uma vez por cena, você pode gastar 6 PM para invocar 2d4+2 assassinos capangas em espaços desocupados em alcance curto. Os assassinos possuem deslocamento 9m, Defesa 17, dano 1d6+5 de corte cada e Ataque Furtivo +4d6. Uma vez por rodada, quando você é alvo de um efeito, pode sacrificar um capanga adjacente para ignorar o efeito. Veja “Capangas”, p. 240.</p>'
  },
  {
    name: 'Sabotagem Corrosiva',
    page: 72,
    execucao: 'move',
    description: '<p>Quando faz um teste de Ladinagem para abrir fechaduras ou sabotar, você pode gastar um ácido para receber um bônus de +5 nesse teste. Além disso, pode gastar uma ação de movimento e um ácido para fazer um teste de Ladinagem oposto ao teste de Reflexos de uma criatura em alcance curto. Se vencer, a criatura fica desprevenida e sofre –5 em testes de ataque por 1 rodada.</p>'
  },
  {
    name: 'Senhor do Submundo',
    page: 72,
    requisitos: 'treinado em Intimidação, 17º nível de ladino.',
    description: '<p>Você é uma figura sombria e sua mera presença incita medo e respeito. Você recebe +5 em Intimidação e imunidade a medo. Além disso, quando você fica adjacente a outra criatura (independente de quem tenha se movido), você pode deixá-la apavorada e desprevenida por 1 rodada. Uma mesma criatura só pode ser afetada por este poder uma vez por cena.</p>',
    effects: [
      {
        name: 'Senhor do Submundo (+5 Intimidação)',
        description: '+5 em Intimidação (e imunidade a medo).',
        changes: [{ key: 'system.pericias.inti.outros', value: 5 }]
      }
    ]
  },
  {
    name: 'Truque de Palco',
    page: 72,
    requisitos: 'treinado em Atuação.',
    description: '<p>Escolha três magias arcanas de 1º círculo que possuam o aprimoramento truque. Você aprende e pode lançar essas magias (atributo-chave Inteligência), mas apenas com esse aprimoramento. Esta não é uma habilidade mágica — os efeitos provêm de prestidigitação (veja “Magias Simuladas”, p. 44).</p>'
  },
  {
    name: 'Truque do Chapéu',
    page: 72,
    execucao: 'move',
    requisitos: 'treinado em Enganação.',
    description: '<p>Uma vez por rodada, você pode gastar uma ação de movimento para tirar e arremessar um item que esteja vestindo em uma criatura em alcance curto. Se fizer isso, você pode fazer um ataque com uma arma de arremesso, ou arremessar um preparado alquímico ou poção contra ela como parte dessa ação.</p>'
  },
  {
    name: 'Vestido para a Ocasião',
    page: 72,
    execucao: 'full',
    custo: 1,
    requisitos: 'treinado em Enganação.',
    description: '<p>Se estiver usando um traje da corte ou de viajante, você pode gastar uma ação completa e 1 PM para transformar esse item em outro item de vestuário mundano até o fim da cena. Isso fornece +5 em testes de Enganação para disfarce, além dos benefícios do novo item.</p>',
    effects: [
      {
        name: 'Vestido para a Ocasião (+5 Enganação disfarce)',
        disabled: true,
        description: '+5 em Enganação para disfarce até o fim da cena.',
        changes: [{ key: 'system.pericias.enga.outros', value: 5 }]
      }
    ]
  }
];

const LUTADOR = [
  {
    name: 'Aquecimento',
    page: 73,
    execucao: 'full',
    description: '<p>Em seu primeiro turno de um combate, você pode gastar uma ação completa para aquecer seus músculos. Você soma sua Constituição em seus testes de ataque desarmado (limitada pelo seu nível) e recebe uma quantidade de PV temporários igual a sua Constituição + seu nível. Ambos os bônus duram até o fim da cena.</p>'
  },
  {
    name: 'Caminhar pelas Paredes',
    page: 73,
    requisitos: 'treinado em Atletismo.',
    description: '<p>Você recebe +10 em testes de Atletismo para saltar e pode se deslocar por paredes e tetos. Contudo, se terminar seu movimento enquanto se desloca em uma parede, você cai (e sofre os efeitos normais de uma queda).</p>',
    effects: [
      {
        name: 'Caminhar pelas Paredes (+10 Atletismo saltar)',
        disabled: true,
        description: '+10 em testes de Atletismo para saltar.',
        changes: [{ key: 'system.pericias.atle.outros', value: 10 }]
      }
    ]
  },
  {
    name: 'Caminho Suave',
    page: 73,
    requisitos: 'Sab 1.',
    description: '<p>Quando faz um teste de manobra com um ataque desarmado, você pode gastar uma quantidade de PM a sua escolha (limitada pela sua Sabedoria). Para cada PM que gastar, você recebe +2 no teste.</p>'
  },
  {
    name: 'Combinação: Boca do Estômago',
    page: 73,
    custo: 1,
    tags: ['Lutador', 'Combinação'],
    description: '<p>Quando faz um ataque, você pode gastar 1 PM para que seu golpe seja debilitante. Se acertar, você recebe um bônus na rolagem de dano igual à sua contagem de combinações e o oponente fica enjoado até o fim do seu próximo turno.</p><p><strong>Regra de Combinação:</strong> Só pode ser usada com ataques desarmados, uma vez por rodada por poder e uma Combinação por ataque.</p>'
  },
  {
    name: 'Combinação: Chute Circular',
    page: 73,
    custo: 2,
    tags: ['Lutador', 'Combinação'],
    requisitos: 'outro poder de Combinação.',
    description: '<p>Quando faz um ataque, você pode gastar 2 PM para que seu golpe seja giratório. Se acertar, para cada ponto em sua contagem de combinações você causa +1d6 pontos de dano. Além disso, você pode fazer uma manobra empurrar contra o mesmo oponente como uma ação livre (use o resultado do ataque como o teste de manobra).</p>'
  },
  {
    name: 'Combinação: Chute no Joelho',
    page: 73,
    custo: 1,
    tags: ['Lutador', 'Combinação'],
    description: '<p>Quando faz um ataque, você pode gastar 1 PM para que seu golpe seja um chute baixo cruel. Se acertar, até o fim do seu próximo turno o oponente fica lento e sofre uma penalidade em testes de ataque e rolagens de dano igual à sua contagem de combinações.</p>'
  },
  {
    name: 'Combinação: Esquiva Técnica',
    page: 73,
    execucao: 'reaction',
    custo: 2,
    tags: ['Lutador', 'Combinação'],
    requisitos: 'um poder de Combinação.',
    description: '<p>Uma vez por rodada, quando sofre um ataque corpo a corpo, você pode gastar 2 PM para fazer um teste de Reflexos oposto ao teste de Percepção do atacante. Você recebe um bônus nesse teste igual à sua contagem de combinações. Se vencer o teste oposto, você evita o ataque e recebe +5 em seu próximo teste de ataque desarmado contra o atacante nessa rodada.</p>'
  },
  {
    name: 'Combinação: Quebra-Guarda',
    page: 73,
    custo: 1,
    tags: ['Lutador', 'Combinação'],
    description: '<p>Quando faz um ataque, você pode gastar 1 PM para que seu golpe supere defesas. Se fizer isso, recebe um bônus no teste de ataque igual à sua contagem de combinações. Se acertar, o oponente não pode usar habilidades para reduzir o dano do ataque ou receber RD adicional contra ele. Além disso, o oponente fica vulnerável até o fim do seu próximo turno.</p>'
  },
  {
    name: 'Combinação: Técnica de Sacrifício',
    page: 74,
    custo: 1,
    tags: ['Lutador', 'Combinação'],
    description: '<p>Quando faz um ataque, você pode gastar 1 PM para que ele seja um movimento de projeção. Faça uma manobra agarrar com um bônus igual à sua contagem de combinações. Se vencer, além de agarrar o oponente, você se joga no chão com ele. Ambos ficam caídos, mas ele sofre dano como se você tivesse acertado um ataque desarmado.</p>'
  },
  {
    name: 'Combinação: Um-Dois',
    page: 74,
    custo: 1,
    tags: ['Lutador', 'Combinação'],
    requisitos: 'Jogo de Pernas.',
    description: '<p>Quando faz um ataque, você pode gastar 1 PM para atacar de vários lados. Se fizer isso, você não precisa de um aliado para flanquear o oponente (faz isso sozinho). Além disso, se acertar, recebe um bônus na Defesa igual à sua contagem de combinações até o fim do seu próximo turno.</p>'
  },
  {
    name: 'Corpo Fechado',
    page: 74,
    execucao: 'reaction',
    custo: 1,
    description: '<p>Quando faz um teste de resistência, você pode gastar 1 PM para somar sua Constituição no teste.</p>'
  },
  {
    name: 'Dança Marcial',
    page: 74,
    execucao: 'move',
    custo: 2,
    requisitos: 'treinado em Acrobacia e Atuação.',
    description: '<p>Você pode gastar uma ação de movimento e 2 PM para receber +2 na Defesa, em Acrobacia e em testes de Enganação para fintar. A partir do 6º nível, e a cada cinco níveis seguintes (11º e 16º), você pode gastar +1 PM para aumentar esses bônus em +1. Os bônus duram até o fim da cena ou até você ficar atordoado ou sob alguma condição de movimento.</p>',
    effects: [
      {
        name: 'Dança Marcial (+2 Def e Acrobacia)',
        disabled: true,
        description: '+2 na Defesa, Acrobacia e Enganação (fintar).',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 2 },
          { key: 'system.pericias.acro.outros', value: 2 }
        ]
      }
    ]
  },
  {
    name: 'Gingado Elusivo',
    page: 74,
    execucao: 'reaction',
    custo: 2,
    requisitos: 'Dança Marcial, 7º nível de lutador.',
    description: '<p>Se estiver sob efeito de sua Dança Marcial, uma vez por rodada, quando sofre um efeito hostil, você pode gastar 2 PM para receber +5 na Defesa e em testes de Reflexos contra ele. Após a resolução do efeito, você salta para um espaço adjacente desocupado.</p>',
    effects: [
      {
        name: 'Gingado Elusivo (+5 Def e Refl)',
        disabled: true,
        description: '+5 na Defesa e em Reflexos contra um efeito hostil.',
        changes: [
          { key: 'system.attributes.defesa.outros', value: 5 },
          { key: 'system.pericias.refl.outros', value: 5 }
        ]
      }
    ]
  },
  {
    name: 'Invencível',
    page: 74,
    requisitos: 'Nome na Arena, 17º nível de lutador.',
    description: '<p>Você é um campeão de incontáveis embates. Quando faz um teste de perícia baseada em Carisma, você pode gastar 2 PM para somar a sua Força no teste. Além disso, sempre que é reduzido a 0 ou menos pontos de vida, pode gastar 5 PM para recuperar PV igual à metade dos seus PV máximos.</p>'
  },
  {
    name: 'Jogo de Pernas',
    page: 74,
    requisitos: 'Des 1.',
    description: '<p>Uma vez por rodada, quando faz um ataque corpo a corpo, você pode se mover 1,5m em qualquer direção, antes ou depois do ataque. Esse movimento não ativa reações de seus inimigos (como de Ataque Reflexo).</p>'
  },
  {
    name: 'Mestre das Combinações',
    page: 74,
    tags: ['Lutador', 'Combinação'],
    requisitos: 'dois poderes de Combinação.',
    description: '<p>Sua contagem de combinações aumenta em +2 (em vez de +1) para cada ataque de Combinação diferente com o qual você acertar o oponente.</p>'
  },
  {
    name: 'Rilhar os Dentes',
    page: 74,
    execucao: 'reaction',
    custo: 1,
    description: '<p>Quando sofre dano de um ataque corpo a corpo, você pode gastar 1 PM para receber RD igual a 5 + sua Constituição contra esse dano.</p>'
  },
  {
    name: 'Rolamento Escapatório',
    page: 74,
    execucao: 'reaction',
    custo: 2,
    requisitos: 'treinado em Acrobacia.',
    description: '<p>Quando falha em um teste para evitar uma condição de movimento (como o teste oposto para evitar ser agarrado), você pode gastar 2 PM para rolá-lo novamente usando Acrobacia.</p>'
  },
  {
    name: 'Ruas Furiosas',
    page: 74,
    description: '<p>Quando destrói um objeto empunhado por um inimigo com a manobra quebrar, você recebe uma quantidade de PV temporários igual a 1d6 x sua Constituição.</p>'
  },
  {
    name: 'Sequência Defensiva',
    page: 75,
    description: '<p>Quando acerta um ataque desarmado em uma criatura, você recebe um bônus cumulativo de +2 na Defesa contra essa criatura até o início do seu próximo turno.</p>'
  }
];

const NOBRE = [
  {
    name: 'Agente de Elite',
    page: 75,
    requisitos: 'Título, 11º nível de nobre.',
    description: '<p>Você recebe um agente especial, um parceiro veterano que fornece os benefícios de um parceiro a sua escolha (<em>Tormenta20</em>, p. 260) ou um poder de outra classe, cujos pré-requisitos você cumpra (para efeitos de nível na classe desse poder, considere seu nível de nobre –4). No início de cada aventura, você pode trocar seu agente.</p>'
  },
  {
    name: 'Comandante de Campo',
    page: 75,
    requisitos: '5º nível de nobre.',
    description: '<p>Seus capangas recebem +2 nas rolagens de dano e um bônus na Defesa igual ao seu Carisma. Além disso, quando contrata ou recebe capangas por qualquer motivo, você recebe um capanga adicional do mesmo tipo.</p>'
  },
  {
    name: 'Comitiva',
    page: 75,
    requisitos: '5º nível de nobre.',
    description: '<p>Seu limite de parceiros aumenta em +1. A partir do 11º nível, esse limite aumenta em +1 adicional.</p>'
  },
  {
    name: 'Discurso de Batalha',
    page: 75,
    execucao: 'full',
    description: '<p>Em seu primeiro turno de um combate, você pode gastar uma ação completa e fazer um teste de Diplomacia ou Intimidação. Se fizer isso, para cada 10 pontos no resultado do teste, você e seus aliados em alcance curto recebem 2 PM temporários. Esses PM temporários desaparecem no fim da cena.</p>'
  },
  {
    name: 'Fofocas da Corte',
    page: 75,
    requisitos: 'treinado em Intuição e Investigação.',
    description: '<p>Quando chega em um ambiente social (taverna, acampamento militar, praça de vila, salão de castelo etc.), você pode gastar 1 hora para se inteirar das “novidades”. A critério do mestre, recebe uma informação útil e 4d6 dados de auxílio para gastar em testes de perícias baseadas em Carisma nesse ambiente.</p>'
  },
  {
    name: 'Guarda Pessoal',
    page: 75,
    requisitos: '5º nível de nobre.',
    description: '<p>Você recebe um pelotão de infantaria (p. 241) veterano que atua como seu guarda-costas. No 11º nível, o pelotão se torna um parceiro mestre. Se perder seu pelotão de infantaria, pode arregimentar outro após uma semana.</p>'
  },
  {
    name: 'Hedonismo Aristocrático',
    page: 75,
    description: '<p>Uma vez por dia, você pode gastar 1 hora e um valor entre T$ 100, T$ 500 e T$ 2.000 em luxos. Se gastar T$ 100, recebe 4 PM temporários por patamar até o fim do dia; por T$ 500, recebe 5 PM por patamar; por T$ 2.000, recebe 6 PM por patamar.</p>'
  },
  {
    name: 'Instigar Violência',
    page: 75,
    execucao: 'reaction',
    custo: 3,
    requisitos: 'treinado em Guerra, 11º nível de nobre.',
    description: '<p>Uma vez por rodada por aliado, quando um aliado em alcance curto faz um acerto crítico em um inimigo, você pode gastar 3 PM para que esse aliado faça mais um ataque contra o mesmo inimigo.</p>'
  },
  {
    name: 'Insuflar Investida',
    page: 75,
    custo: 1,
    requisitos: 'Estrategista.',
    description: '<p>Quando faz uma investida, você pode gastar 1 PM por aliado a sua escolha em alcance curto. Se fizer isso, a próxima investida que cada um desses aliados fizer até o início do seu próximo turno causa +2d8 pontos de dano.</p>'
  },
  {
    name: 'Legado Mágico',
    page: 75,
    requisitos: '11º nível de nobre.',
    description: '<p>Você recebe um item mágico menor a sua escolha, como um presente ou uma herança de família. No início de cada aventura, pode substituir esse item por outro. A partir do 14º nível, pode escolher um item mágico médio e, a partir do 17º nível, um item mágico maior.</p>'
  },
  {
    name: 'Líder Enérgico',
    page: 75,
    requisitos: 'treinado em Iniciativa.',
    description: '<p>Você soma seu Carisma em Iniciativa. Além disso, se for o primeiro na iniciativa, em seu primeiro turno você pode usar uma habilidade de nobre com execução de ação de movimento ou padrão como ação livre.</p>'
  },
  {
    name: 'Líder Impiedoso',
    page: 75,
    requisitos: '5º nível de nobre.',
    description: '<p>Sempre que um aliado sob efeito da sua habilidade Gritar Ordens fizer um acerto crítico ou reduzir um inimigo para 0 PV ou menos, você recupera 1 PM.</p>'
  },
  {
    name: 'Linhagem Distinta',
    page: 75,
    requisitos: '17º nível de nobre.',
    description: '<p>Quando você usa Orgulho, o custo da habilidade diminui em –1 PM. Além disso, uma vez por cena, quando usa Orgulho, você pode gastar +5 PM para dobrar o bônus fornecido e rolar dois dados no teste de perícia afetado, usando o melhor resultado.</p>'
  },
  {
    name: 'Ordens Agressivas',
    page: 76,
    requisitos: '5º nível de nobre.',
    description: '<p>Quando você usa Gritar Ordens, a habilidade também soma seu bônus na primeira rolagem de dano dos aliados até o início do seu próximo turno.</p>'
  },
  {
    name: 'Ordens Encorajadoras',
    page: 76,
    requisitos: '5º nível de nobre.',
    description: '<p>Quando você usa Gritar Ordens, a habilidade também fornece 10 PV temporários cumulativos. Esses pontos desaparecem no fim da cena.</p>'
  },
  {
    name: 'Palavras de Efeito',
    page: 76,
    requisitos: '5º nível de nobre.',
    description: '<p>Você soma seu Carisma no dano de sua habilidade Palavras Afiadas e a ação necessária para usá-la diminui em um passo (de completa para padrão, de padrão para movimento).</p>'
  },
  {
    name: 'Palavras Ressonantes',
    page: 76,
    requisitos: '5º nível de nobre.',
    description: '<p>Quando você usa Palavras Afiadas, sempre que rolar o resultado máximo ou um ponto abaixo do máximo em um dado da habilidade (por exemplo, um 5 ou 6 ao rolar 1d6), role um dado extra.</p>'
  },
  {
    name: 'Protocolo Impecável',
    page: 76,
    custo: 2,
    requisitos: 'treinado em Nobreza, Jogo da Corte.',
    description: '<p>Quando chega em um ambiente social, você pode gastar 2 PM e fazer um teste de Nobreza (CD 20). Se passar, porta-se da maneira ideal para a situação, melhorando a atitude de todas as criaturas em relação a você em uma categoria. Se passar por 10 ou mais, pode receber oportunidades de interação especiais.</p>'
  },
  {
    name: 'Senescal',
    page: 76,
    requisitos: '5º nível de nobre.',
    description: '<p>Você recebe +1 por patamar em testes de perícia para resolver ações de base, domínio ou negócio e, uma vez por turno dessas estruturas, pode executar uma ação de estrutura adicional.</p>'
  },
  {
    name: 'Voz Límpida',
    page: 76,
    description: '<p>Quando você usa uma habilidade de nobre que afete um ou mais aliados, o custo dessa habilidade diminui em –1 PM (isso não reduz efeitos baseados no custo em PM pago).</p>'
  }
];

const PALADINO = [
  {
    name: 'Arma Juramentada',
    page: 76,
    requisitos: 'devoto de uma divindade.',
    description: '<p>Se você estiver empunhando a arma preferida de sua divindade, em suas mãos ela é considerada mágica e recebe os benefícios de uma melhoria (exceto material especial), cujos pré-requisitos ela cumpra, sem contar no limite da arma. Deixa de funcionar se descumprir as Obrigações & Restrições.</p>'
  },
  {
    name: 'Arma Sacramentada',
    page: 76,
    requisitos: 'Arma Juramentada, 11º nível de paladino.',
    description: '<p>A conexão de sua arma com sua divindade se torna mais forte. Em suas mãos, a arma também recebe os benefícios de um encanto (escolhido ao receber este poder) cujos pré-requisitos ela cumpra, sem contar no limite da arma. Deixa de funcionar se descumprir as Obrigações & Restrições.</p>'
  },
  {
    name: 'Aura Vingadora',
    page: 76,
    requisitos: '8º nível de paladino.',
    description: '<p>Enquanto sua aura estiver ativa, você e cada aliado dentro dela recebem +1d6 de luz em uma rolagem de dano corpo a corpo uma vez por rodada.</p>'
  },
  {
    name: 'Bloqueio Divino',
    page: 76,
    execucao: 'reaction',
    custo: 2,
    requisitos: 'proficiência com escudos.',
    description: '<p>Quando sofre um ataque, se estiver empunhando um escudo, você pode gastar 2 PM para receber +5 na Defesa contra esse ataque.</p>',
    effects: [
      {
        name: 'Bloqueio Divino (+5 Defesa)',
        disabled: true,
        description: '+5 na Defesa contra um ataque (empunhando escudo).',
        changes: [{ key: 'system.attributes.defesa.outros', value: 5 }]
      }
    ]
  },
  {
    name: 'Convicção Heroica',
    page: 76,
    execucao: 'reaction',
    custo: 5,
    requisitos: '11º nível de paladino.',
    description: '<p>Uma vez por cena, quando seus pontos de vida forem reduzidos a 0 ou menos, você pode gastar 5 PM para curar 50 PV.</p>'
  },
  {
    name: 'Escudo Fraterno',
    page: 76,
    requisitos: 'Égide Sagrada.',
    description: '<p>Se você estiver empunhando um escudo, sua Égide Sagrada afeta aliados até 9m (em vez de apenas adjacentes).</p>'
  },
  {
    name: 'Escudo Sagrado',
    page: 77,
    execucao: 'move',
    custo: 1,
    requisitos: 'Bloqueio Divino, 7º nível de paladino.',
    description: '<p>Se estiver empunhando um escudo, você pode gastar uma ação de movimento e 1 PM para criar uma barreira sagrada com duração sustentada a partir dele. Você recebe redução de dano igual ao seu Carisma.</p>'
  },
  {
    name: 'Expurgo Sagrado',
    page: 76,
    description: '<p>Quando você usa Golpe Divino contra um abissal ou um morto-vivo, seu custo diminui em –1 PM (cumulativo com outras reduções) e o bônus de dano da habilidade aumenta em mais um dado.</p>'
  },
  {
    name: 'Fulgor Ardente',
    page: 77,
    custo: 1,
    requisitos: 'Fulgor Divino.',
    description: '<p>Quando usa Golpe Divino, você pode gastar +1 PM. Se fizer isso e acertar o ataque, todos os inimigos a até 6m do alvo do ataque sofrem dano de luz igual ao dano extra causado por essa habilidade.</p>'
  },
  {
    name: 'Hoste Celestial',
    page: 77,
    execucao: 'action',
    custo: 10,
    requisitos: 'treinado em Religião, Orar, 17º nível de paladino.',
    description: '<p>Você pode gastar uma ação padrão e 10 PM para convocar guerreiros espirituais incorpóreos e imunes a dano com 100 pontos de luz. Uma vez por rodada, quando sofre dano, eles podem absorver esse dano perdendo pontos de luz equivalentes. Uma vez por rodada, você pode gastar 2 PM para fazê-los atacar uma criatura em alcance curto (ataque = Religião +10, dano 4d8 + Car de luz, crítico 18/x3). Desaparecem com 0 pontos de luz ou no fim da cena.</p>'
  },
  {
    name: 'Investida Sagrada',
    page: 77,
    custo: 1,
    requisitos: 'Montaria Sagrada, 10º nível de paladino.',
    description: '<p>Quando faz uma investida montada, você pode pagar 1 PM para receber deslocamento de voo igual ao seu deslocamento base até o fim do seu turno e causar +1d8 pontos de dano.</p>'
  },
  {
    name: 'Julgamento Divino: Desafio',
    page: 77,
    execucao: 'action',
    custo: 2,
    tags: ['Paladino', 'Julgamento'],
    description: '<p>Você pode gastar 2 PM para marcar um inimigo em alcance curto. Sempre que esse inimigo ataca um de seus aliados, ele recebe uma penalidade cumulativa de –1 em testes de ataque (limitado pelo seu Carisma). Essa penalidade acaba se ele atacar você ou se você terminar seu turno além do alcance corpo a corpo dele.</p>'
  },
  {
    name: 'Julgamento Divino: Proteção',
    page: 77,
    execucao: 'action',
    custo: 2,
    tags: ['Paladino', 'Julgamento'],
    description: '<p>Você pode gastar 2 PM para conceder 10 PV temporários e +2 na Defesa para uma criatura em alcance curto.</p>',
    effects: [
      {
        name: 'Julgamento: Proteção (+2 Defesa)',
        disabled: true,
        description: '+2 na Defesa para a criatura alvo.',
        changes: [{ key: 'system.attributes.defesa.outros', value: 2 }]
      }
    ]
  },
  {
    name: 'Julgamento Divino: Redenção',
    page: 77,
    tags: ['Paladino', 'Julgamento'],
    description: '<p>Você é capaz de criar um vínculo espiritual com um aliado. Você pode lançar <em>Escudo da Fé</em>, mas apenas com o aprimoramento que divide o dano entre o alvo e você (mas não precisa cumprir seu requisito de círculo).</p>'
  },
  {
    name: 'Julgamento Divino: Retribuição',
    page: 77,
    custo: 2,
    tags: ['Paladino', 'Julgamento'],
    description: '<p>Você pode marcar um inimigo em alcance curto. Na próxima vez em que esse inimigo causar dano em você, você pode gastar 2 PM para fazer um ataque corpo a corpo contra ele (desde que ele esteja em seu alcance).</p>'
  },
  {
    name: 'Luz Purificadora',
    page: 77,
    custo: 1,
    description: '<p>Quando usa Golpe Divino, você pode gastar +1 PM para converter todo o dano causado para luz e ignorar 10 pontos de redução de dano do alvo.</p>'
  },
  {
    name: 'Manto de Batalha',
    page: 77,
    requisitos: '5º nível de paladino.',
    description: '<p>Você aprende e pode lançar <em>Vestimenta da Fé</em>, e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível.</p>'
  },
  {
    name: 'Paladino do Reino',
    page: 77,
    requisitos: 'treinado em Nobreza.',
    description: '<p>Você recebe um poder de cavaleiro cujos pré-requisitos cumpra, usando seu nível como nível de cavaleiro.</p>'
  },
  {
    name: 'Rajada Divina',
    page: 77,
    custo: 1,
    requisitos: 'Luz Purificadora.',
    description: '<p>Quando faz um Golpe Divino com Luz Purificadora, você pode gastar +1 PM para aumentar o alcance desse ataque para curto (ele ainda conta como um ataque corpo a corpo).</p>'
  },
  {
    name: 'Sacrifício',
    page: 77,
    description: '<p>Uma vez por rodada, quando faz um ataque corpo a corpo, você pode sacrificar 5 PV por patamar para aumentar o dano desse ataque em +1d10 por patamar.</p>'
  },
  {
    name: 'Sentença Dobrada',
    page: 77,
    custo: 1,
    tags: ['Paladino', 'Julgamento'],
    description: '<p>Quando profere um julgamento, você pode gastar +1 PM para proferir um segundo julgamento com a mesma ação (pagando o custo de ambos).</p>'
  },
  {
    name: 'Virtude Paladinesca: Paciência',
    page: 77,
    execucao: 'full',
    tags: ['Paladino', 'Virtude'],
    description: '<p>Em combate, você pode ficar uma rodada inteira em meditação, sem fazer ações (exceto reações), para receber +2 em testes de perícia e na Defesa até o fim da cena.</p>',
    effects: [
      {
        name: 'Virtude: Paciência (+2 Defesa)',
        disabled: true,
        description: '+2 na Defesa (e +2 em testes de perícia) até o fim da cena.',
        changes: [{ key: 'system.attributes.defesa.outros', value: 2 }]
      }
    ]
  }
];

const ALL_CLASSES = [
  ['arcanista', 'Arcanista', ARCANISTA],
  ['barbaro', 'Bárbaro', BARBARO],
  ['bardo', 'Bardo', BARDO],
  ['bucaneiro', 'Bucaneiro', BUCANEIRO],
  ['cacador', 'Caçador', CACADOR],
  ['cavaleiro', 'Cavaleiro', CAVALEIRO],
  ['clerigo', 'Clérigo', CLERIGO],
  ['druida', 'Druida', DRUIDA],
  ['guerreiro', 'Guerreiro', GUERREIRO],
  ['inventor', 'Inventor', INVENTOR],
  ['ladino', 'Ladino', LADINO],
  ['lutador', 'Lutador', LUTADOR],
  ['nobre', 'Nobre', NOBRE],
  ['paladino', 'Paladino', PALADINO]
];

const PODERES_CLASSES = [];
for (const [slug, label, list] of ALL_CLASSES) {
  for (const spec of list) {
    PODERES_CLASSES.push(cp(slug, label, spec));
  }
}

const { enrichPowerEntries } = require('./power-enrichment');
module.exports = enrichPowerEntries(PODERES_CLASSES);
