#!/usr/bin/env node
/**
 * Tipos de Base, Cômodos & Mobílias declarativos v3.3.0 — Tormenta 20: Heróis de Arton (JdA)
 * Capítulo 3: Arsenal dos Heróis — Bases (pp. 244–251; PDF pp. 246–253)
 *
 * Inventário exato (72 itens, 0 duplicatas, 72 ícones únicos verificados):
 *  - Tipos de Base: 6 (type: 'comodo', folderPath: ['Bases', 'Tipos de Base'], preco: 0) — livro p. 245 (PDF p. 247)
 *  - Cômodos:      41 (type: 'comodo', folderPath: ['Bases', 'Cômodos']) — Tabela 3-7 (livro p. 247; PDF p. 249)
 *  - Mobílias:     25 (type: 'mobilia', folderPath: ['Bases', 'Mobílias']) — Tabela 3-8 (livro p. 250; PDF p. 252)
 */

const {
  makeComodoEntry,
  makeMobiliaEntry,
  buildActiveEffect
} = require('./helpers');

function baseEffect(name, img, description, changes = [], disabled = false) {
  return buildActiveEffect({
    name,
    img,
    transfer: false,
    disabled,
    description,
    origin: name,
    changes
  });
}

function tipoBase({
  name,
  description,
  page = 245,
  img,
  effects = []
}) {
  return makeComodoEntry({
    name,
    description: `<p><em>Não ocupa o limite de cômodos da base.</em></p>${description}`,
    preco: 0,
    residentes: true,
    page,
    img,
    tags: ['Base', 'Tipo de Base', 'Não Ocupa Limite'],
    effects,
    folderPath: ['Bases', 'Tipos de Base']
  });
}

function comodo({
  name,
  description,
  preco = 1000,
  residentes = true,
  page,
  img,
  effects = []
}) {
  return makeComodoEntry({
    name,
    description,
    preco,
    residentes,
    page,
    img,
    tags: ['Base', 'Cômodo', 'Heróis de Arton'],
    effects,
    folderPath: ['Bases', 'Cômodos']
  });
}

function mobilia({
  name,
  description,
  preco,
  residentes = true,
  page,
  img,
  effects = []
}) {
  return makeMobiliaEntry({
    name,
    description,
    preco,
    residentes,
    page,
    img,
    tags: ['Base', 'Mobília', 'Heróis de Arton'],
    effects,
    folderPath: ['Bases', 'Mobílias']
  });
}

function buildEntries() {
  const tiposDeBase = [
    tipoBase({
      name: 'Centro de Poder',
      page: 245,
      img: 'systems/tormenta20/icons/magias/engenho-de-mana.webp',
      description: '<p>A base foi construída sobre um centro de energias mágicas, como um bosque feérico, um pedaço de solo sagrado ou uma intersecção de linhas energéticas. Os residentes recebem +1 PM.</p>',
      effects: [
        baseEffect(
          'Centro de Poder (+1 PM)',
          'systems/tormenta20/icons/magias/engenho-de-mana.webp',
          'Os residentes recebem +1 PM.',
          [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    tipoBase({
      name: 'Empreendimento',
      page: 245,
      img: 'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
      description: '<p>A base é parte de um negócio. Uma vez a cada intervalo entre aventuras, um residente pode fazer um teste de Inteligência, com um bônus igual ao número de cômodos que a base pode ter. A base rende um número de tibares de ouro igual ao resultado do teste. O residente pode gastar sua ação nesse intervalo entre aventuras administrando o negócio; se fizer isso, recebe o dobro de dinheiro. Como alternativa, se estiver usando as regras de negócios de <em>Fim dos Tempos Arco 2: Valkaria</em>, em vez disso a base conta como um negócio de nível 1 (e pode receber níveis de negócio separadamente).</p>',
      effects: [
        baseEffect(
          'Empreendimento (Renda entre Aventuras — situacional)',
          'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
          'Situacional (entre aventuras): teste de Inteligência + limite de cômodos da base para render T$ (o dobro gastando ação entre aventuras). Em Fim dos Tempos Arco 2, conta como negócio nível 1.',
          [],
          true
        )
      ]
    }),
    tipoBase({
      name: 'Esconderijo',
      page: 245,
      img: 'systems/tormenta20/icons/magias/refugio.webp',
      description: '<p>A base está em um local oculto ou disfarçado, longe de olhos indiscretos. Os residentes recebem +1 em testes de resistência.</p>',
      effects: [
        baseEffect(
          'Esconderijo (+1 Testes de Resistência)',
          'systems/tormenta20/icons/magias/refugio.webp',
          'Os residentes recebem +1 em testes de resistência (Fortitude, Reflexos e Vontade).',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    tipoBase({
      name: 'Fortificação',
      page: 245,
      img: 'systems/tormenta20/icons/itens/itens-magicos/baluarte-anao.webp',
      description: '<p>A base é uma estrutura fortificada, como uma torre ou um forte, ou está localizada em um ponto de difícil acesso. Ela recebe +5 em segurança e seus residentes recebem +1 na Defesa.</p>',
      effects: [
        baseEffect(
          'Fortificação (+1 Defesa)',
          'systems/tormenta20/icons/itens/itens-magicos/baluarte-anao.webp',
          'Os residentes recebem +1 na Defesa.',
          [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }],
          false
        ),
        baseEffect(
          'Fortificação (+5 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/itens/itens-magicos/baluarte-anao.webp',
          'Condicional (apenas na ficha Actor:bases): adiciona +5 em system.seguranca.bonus da base.',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '5' }],
          true
        )
      ]
    }),
    tipoBase({
      name: 'Móvel',
      page: 245,
      img: 'systems/tormenta20/icons/itens/gerais/carruagem.webp',
      description: '<p>A base é um veículo terrestre (deslocamento 12m) ou aquático (deslocamento de natação 12m), como uma carroça ou navio. Se for um veículo aquático, ela não pode submergir (a menos que tenha o cômodo domo protetor). Em ambos os casos, por estarem acostumados à estrada, os residentes recebem +1,5m em seu deslocamento — além da praticidade de poder mover a base para qualquer lugar.</p>',
      effects: [
        baseEffect(
          'Móvel (+1,5m Deslocamento)',
          'systems/tormenta20/icons/itens/gerais/carruagem.webp',
          'Os residentes recebem +1,5m em seu deslocamento.',
          [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '1.5' }],
          false
        ),
        baseEffect(
          'Móvel (Deslocamento da Base 12m — ficha Actor:bases)',
          'systems/tormenta20/icons/itens/gerais/carruagem.webp',
          'Condicional (apenas na ficha Actor:bases): veículo terrestre (walk 12m) ou aquático (swim 12m). Ajustar na ficha da base conforme o meio de transporte.',
          [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
            { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
          ],
          true
        )
      ]
    }),
    tipoBase({
      name: 'Residência',
      page: 245,
      img: 'systems/tormenta20/icons/magias/santuario.webp',
      description: '<p>A base é um local confortável e aconchegante, onde os aventureiros podem descansar e relaxar. Cada residente recebe +3 PV e, uma vez por aventura, pode receber os benefícios de um prato especial descrito em <em>Tormenta20</em> (p. 162).</p>',
      effects: [
        baseEffect(
          'Residência (+3 PV)',
          'systems/tormenta20/icons/magias/santuario.webp',
          'Cada residente recebe +3 pontos de vida (além de 1 prato especial de Tormenta20, p. 162, uma vez por aventura).',
          [{ key: 'system.attributes.pv.bonus.total', mode: 2, value: '3' }],
          false
        )
      ]
    })
  ];

  const comodos = [
    comodo({
      name: 'Adega',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/bebida-comum.webp',
      residentes: true,
      description: '<p>Um espaço subterrâneo repleto de barris e garrafas. Uma boa adega educa o paladar dos moradores, para que aproveitem melhor todos os tipos de bebidas. O efeito de qualquer preparado ou poção ingerido pelos residentes aumenta em +1 por dado.</p>',
      effects: [
        baseEffect(
          'Adega (+1 por dado em preparados/poções — situacional)',
          'systems/tormenta20/icons/itens/gerais/bebida-comum.webp',
          'Condicional/situacional: ao ingerir um preparado ou poção, some +1 por dado ao efeito rolado.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Ala dos Criados',
      page: 246,
      img: 'systems/tormenta20/icons/magias/servos-invisiveis.webp',
      residentes: true,
      description: '<p>A base possui serviçais, como pajens e aias, que ajudam os heróis a partir para cada busca nas melhores condições. No início de cada aventura, cada residente recebe 1d4 PM temporários por patamar. Esses pontos temporários duram até serem gastos (não desaparecem apenas com o passar do tempo).</p><p><strong>Pré-requisito:</strong> base formidável ou melhor.</p>',
      effects: [
        baseEffect(
          'Ala dos Criados (1d4 PM temp./patamar — início de aventura)',
          'systems/tormenta20/icons/magias/servos-invisiveis.webp',
          'Condicional (início de aventura): role 1d4 por patamar e adicione manualmente como PM temporários.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Armorial',
      page: 246,
      img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
      residentes: true,
      description: '<p>Uma sala repleta de armas e armaduras de todos os tipos. Ter um armorial permite que você conheça diversos tipos de equipamento e fornece proficiência com um item a sua escolha (você pode trocar esse item no início de cada aventura).</p>',
      effects: [
        baseEffect(
          'Armorial (Proficiência com 1 item — escolha por aventura)',
          'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
          'Situacional: concede proficiência com 1 arma, armadura ou escudo escolhido no início de cada aventura.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Biblioteca',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
      residentes: true,
      description: '<p>Estantes recheadas de livros e pergaminhos. Os residentes recebem +1 em Conhecimento.</p>',
      effects: [
        baseEffect(
          'Biblioteca (+1 Conhecimento)',
          'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
          'Os residentes recebem +1 em Conhecimento.',
          [{ key: 'system.pericias.conh.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Calabouço',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/algemas.webp',
      residentes: true,
      description: '<p>Às vezes o grupo precisa trancafiar criminosos, inimigos ou pessoas inconvenientes longe dos olhos das autoridades — ou cumprindo o papel delas. Os residentes recebem +1 em Intimidação e na CD de seus efeitos de medo.</p>',
      effects: [
        baseEffect(
          'Calabouço (+1 Intimidação)',
          'systems/tormenta20/icons/itens/gerais/algemas.webp',
          'Os residentes recebem +1 em Intimidação (além de +1 na CD de efeitos de medo).',
          [{ key: 'system.pericias.inti.outros', mode: 2, value: '1' }],
          false
        ),
        baseEffect(
          'Calabouço (+1 CD de Medo — situacional)',
          'systems/tormenta20/icons/itens/gerais/algemas.webp',
          'Condicional/situacional: ative apenas ao calcular CD de efeitos de medo (+1 na CD).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Câmara de Meditação',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
      residentes: true,
      description: '<p>Isolado do resto da base (talvez no sótão ou no porão), este aposento possui pouca mobília, provavelmente só um tapete e alguns incensários. Mas isso não é um problema, pois quem vem aqui está atrás apenas de si mesmo. Fornece aos residentes +1 em Vontade.</p>',
      effects: [
        baseEffect(
          'Câmara de Meditação (+1 Vontade)',
          'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
          'Fornece aos residentes +1 em Vontade.',
          [{ key: 'system.pericias.vont.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Casa da Guarda',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/uniforme-militar.webp',
      residentes: true,
      description: '<p>Esta instalação abriga uma guarnição que protege a base. O bônus em segurança fornecido pela guarita aumenta em +4. Além disso, os guardas podem acompanhar o grupo em suas aventuras, atuando junto a um dos personagens como um pelotão de infantaria veterano (um parceiro capanga, veja a p. 241).</p><p><strong>Pré-requisitos:</strong> base formidável, guarita.</p>',
      effects: [
        baseEffect(
          'Casa da Guarda (+4 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/itens/gerais/uniforme-militar.webp',
          'Condicional (apenas ficha Actor:bases, pré-requisito Guarita): aumenta o bônus de segurança em +4.',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '4' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Chapelaria',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/capa-esvoacante.webp',
      residentes: true,
      description: '<p>Uma sala próxima à entrada da base, onde chapéus, casacos e outras peças são guardados de forma organizada, facilitando seu uso. Os residentes podem se beneficiar de um item vestido adicional.</p><p><strong>Pré-requisito:</strong> base formidável ou melhor.</p>',
      effects: [
        baseEffect(
          'Chapelaria (+1 item vestido adicional — situacional)',
          'systems/tormenta20/icons/itens/gerais/capa-esvoacante.webp',
          'Situacional (base formidável ou melhor): cada residente pode se beneficiar de +1 item vestido adicional.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Cozinha',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/panela.webp',
      residentes: true,
      description: '<p>Um forno a lenha, prateleiras para ingredientes frescos e vários utensílios necessários para saciar a fome dos aventureiros. No início de cada aventura, você pode escolher dois pratos especiais da seção Alimentação (Tormenta20, p. 162). Os residentes recebem esses pratos embalados “para viagem”. Cada um é um item que ocupa 0,5 espaço e dura até o fim da aventura ou até ser consumido.</p>',
      effects: [
        baseEffect(
          'Cozinha (2 pratos especiais p/ viagem — início de aventura)',
          'systems/tormenta20/icons/itens/gerais/panela.webp',
          'Situacional (início de aventura): escolha 2 pratos especiais (Tormenta20, p. 162) embalados para viagem (0,5 espaço cada).',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Despensa',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
      residentes: true,
      description: '<p>Um cômodo para armazenar, de forma organizada, as provisões do grupo. O limite de carga dos residentes aumenta em 2 espaços.</p>',
      effects: [
        baseEffect(
          'Despensa (+2 Espaços de Carga)',
          'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
          'O limite de carga dos residentes aumenta em 2 espaços.',
          [{ key: 'system.attributes.carga.bonus', mode: 2, value: '2' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Domo Protetor',
      page: 246,
      img: 'systems/tormenta20/icons/magias/cupula-de-repulsao.webp',
      residentes: false,
      description: '<p>Uma cúpula física ou mágica ao redor da base. A base recebe +2 na segurança e, se for móvel, pode entrar em ambientes inóspitos, como debaixo d’água (a critério do mestre) sem colocar seus ocupantes em risco.</p><p><strong>Pré-requisito:</strong> gabinete místico.</p>',
      effects: [
        baseEffect(
          'Domo Protetor (+2 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/magias/cupula-de-repulsao.webp',
          'Condicional (apenas ficha Actor:bases): adiciona +2 em system.seguranca.bonus e protege bases móveis em ambientes inóspitos.',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '2' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Enfermaria',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
      residentes: true,
      description: '<p>Um espaço para aplicar curativos e tratar de doenças e outras mazelas. Os residentes recebem +1 em Cura e em testes para estancar sangramentos ou em testes de morte (veja p. 300).</p>',
      effects: [
        baseEffect(
          'Enfermaria (+1 Cura)',
          'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
          'Os residentes recebem +1 em Cura (além de +1 em testes para estancar sangramentos ou testes de morte).',
          [{ key: 'system.pericias.cura.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Estábulo',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/cavalo.webp',
      residentes: true,
      description: '<p>Um local para abrigar animais com conforto e segurança. Cada parceiro animal ou monstro aumenta um bônus fornecido por ele em +1, a escolha do personagem. Se for uma montaria, em vez disso pode fornecer +3m em seu deslocamento.</p>',
      effects: [
        baseEffect(
          'Estábulo (+3m Deslocamento — situacional montaria)',
          'systems/tormenta20/icons/itens/gerais/cavalo.webp',
          'Condicional/situacional: ative apenas se escolher +3m de deslocamento de um parceiro montaria (alternativa: +1 em um bônus fornecido por parceiro animal ou monstro).',
          [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Estufa',
      page: 246,
      img: 'systems/tormenta20/icons/itens/gerais/gorro-de-ervas.webp',
      residentes: true,
      description: '<p>Uma construção envidraçada, ideal para o cultivo de plantas e ervas raras. Possuir uma estufa fornece +1 na CD de todos os seus preparados e poções.</p>',
      effects: [
        baseEffect(
          'Estufa (+1 CD de preparados e poções — situacional)',
          'systems/tormenta20/icons/itens/gerais/gorro-de-ervas.webp',
          'Condicional/situacional: ative apenas ao calcular a CD de preparados e poções.',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Forjaria',
      page: 247,
      img: 'systems/tormenta20/icons/itens/equipamentos/marreta.webp',
      residentes: true,
      description: '<p>Os residentes recebem +1 nas rolagens de dano com uma arma empunhada a sua escolha. Cada residente pode trocar essa arma no início de cada aventura.</p><p><strong>Pré-requisito:</strong> oficina de trabalho.</p>',
      effects: [
        baseEffect(
          'Forjaria (+1 Dano com arma escolhida — situacional)',
          'systems/tormenta20/icons/itens/equipamentos/marreta.webp',
          'Condicional/situacional: ative apenas ao rolar dano com a arma escolhida no início da aventura.',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Gabinete Místico',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/orbe-cristalina.webp',
      residentes: true,
      description: '<p>Um escritório isolado dos demais cômodos, equipado com escrivaninhas e apetrechos para estudos arcanos. Os residentes recebem +1 em Misticismo.</p>',
      effects: [
        baseEffect(
          'Gabinete Místico (+1 Misticismo)',
          'systems/tormenta20/icons/itens/gerais/orbe-cristalina.webp',
          'Os residentes recebem +1 em Misticismo.',
          [{ key: 'system.pericias.mist.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Ginásio',
      page: 247,
      img: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
      residentes: true,
      description: '<p>Uma sala com equipamentos facilmente confundíveis com instrumentos de tortura. Os residentes recebem +1 em Atletismo e nas rolagens de dano com ataques desarmados e armas naturais.</p>',
      effects: [
        baseEffect(
          'Ginásio (+1 Atletismo)',
          'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
          'Os residentes recebem +1 em Atletismo.',
          [{ key: 'system.pericias.atle.outros', mode: 2, value: '1' }],
          false
        ),
        baseEffect(
          'Ginásio (+1 Dano desarmado/natural — situacional)',
          'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
          'Condicional/situacional: ative apenas em ataques desarmados e com armas naturais.',
          [{ key: 'system.modificadores.dano.cac', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Guarita',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/insignia-milicia.webp',
      residentes: false,
      description: '<p>Uma pequena acomodação de onde um porteiro ou guarda acompanha a entrada e saída de visitantes. A base recebe +4 em segurança.</p>',
      effects: [
        baseEffect(
          'Guarita (+4 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/itens/gerais/insignia-milicia.webp',
          'Condicional (apenas ficha Actor:bases): adiciona +4 em system.seguranca.bonus da base.',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '4' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Jardim Ornamental',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/liquen-lilas.webp',
      residentes: true,
      description: '<p>Arbustos, flores, cercas vivas e bancos de pedra formam um ambiente propício para conversas discretas e sussurradas. O hábito de receber visitas num jardim ornamental fornece +1 em testes de Enganação.</p>',
      effects: [
        baseEffect(
          'Jardim Ornamental (+1 Enganação)',
          'systems/tormenta20/icons/itens/gerais/liquen-lilas.webp',
          'Fornece +1 em testes de Enganação.',
          [{ key: 'system.pericias.enga.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Laboratório Arcano',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/acido.webp',
      residentes: true,
      description: '<p>Uma ampliação do gabinete místico, inclui um quadro para rascunhar fórmulas arcanas e instrumentos para experimentação com magias. No início de cada aventura, cada residente pode escolher uma de suas magias arcanas. Até o fim da aventura, o custo dessa magia diminui em –1 PM.</p><p><strong>Pré-requisito:</strong> gabinete místico.</p>',
      effects: [
        baseEffect(
          'Laboratório Arcano (–1 PM magia arcana escolhida — situacional)',
          'systems/tormenta20/icons/itens/gerais/acido.webp',
          'Condicional/situacional: ative apenas ao lançar a magia arcana escolhida no início da aventura (custo –1 PM).',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Lavanderia',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/veste-de-seda.webp',
      residentes: true,
      description: '<p>Aqui as roupas dos heróis são remendadas, limpas, perfumadas e engomadas. Cada residente pode escolher um de seus itens de vestuário que modifique uma perícia. O item fornece um bônus de +1 nessa perícia (ou aumenta o bônus fornecido em +1, cumulativo com melhorias). Cada residente pode trocar esse item no início de cada aventura.</p>',
      effects: [
        baseEffect(
          'Lavanderia (+1 perícia do vestuário escolhido — situacional)',
          'systems/tormenta20/icons/itens/gerais/veste-de-seda.webp',
          'Condicional/situacional: aplicar +1 apenas na perícia modificada pelo item de vestuário escolhido no início da aventura.',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Memorial',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/joia-familia.webp',
      residentes: true,
      description: '<p>Um cômodo solene, com retratos de companheiros caídos, assim como alguns de seus pertences pessoais, garantindo que eles nunca sejam esquecidos. Caso um residente morra, o próximo personagem do mesmo jogador recebe +1 em um atributo.</p>',
      effects: [
        baseEffect(
          'Memorial (+1 em um atributo p/ próximo personagem — situacional)',
          'systems/tormenta20/icons/itens/gerais/joia-familia.webp',
          'Condicional (apenas após morte de um residente): o próximo personagem do mesmo jogador recebe +1 em um atributo a escolha.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Observatório',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/luneta.webp',
      residentes: true,
      description: '<p>Geralmente posicionado em um ponto elevado, este cômodo permite observar os astros e obter vislumbres de eventos futuros a partir de seus movimentos. Se for treinado em Misticismo, você pode rolar dois dados e escolher o melhor resultado em um teste de perícia por aventura.</p>',
      effects: [
        baseEffect(
          'Observatório (2 dados em 1 perícia/aventura — situacional)',
          'systems/tormenta20/icons/itens/gerais/luneta.webp',
          'Condicional (se treinado em Misticismo, 1×/aventura): role 2 dados e use o melhor resultado em um teste de perícia.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Oficina de Trabalho',
      page: 247,
      img: 'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
      residentes: true,
      description: '<p>Uma sala com ferramentas e bancadas que auxiliam nas lides de qualquer artesão. Cada residente recebe +1 em um Ofício a sua escolha (o residente pode trocar o Ofício escolhido no início de cada aventura).</p>',
      effects: [
        baseEffect(
          'Oficina de Trabalho (+1 em Ofício escolhido — situacional)',
          'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
          'Condicional/situacional: adicione +1 na perícia Ofício escolhida pelo residente no início da aventura (trocável entre aventuras).',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Oratório',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
      residentes: true,
      description: '<p>Um cômodo preparado para orações e meditação. Os residentes recebem +1 em Religião.</p>',
      effects: [
        baseEffect(
          'Oratório (+1 Religião)',
          'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
          'Os residentes recebem +1 em Religião.',
          [{ key: 'system.pericias.reli.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Pátio de Treinamento',
      page: 248,
      img: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
      residentes: true,
      description: '<p>Um espaço aberto com alvos e bonecos de palha. Os residentes recebem +1 nos testes de ataque com uma arma a sua escolha (o residente pode trocar essa arma no início de cada aventura).</p>',
      effects: [
        baseEffect(
          'Pátio de Treinamento (+1 Ataque com arma escolhida — situacional)',
          'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
          'Condicional/situacional: ative apenas nos testes de ataque com a arma escolhida no início da aventura.',
          [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Quarto do Capitão',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/insignia-do-exercito.webp',
      residentes: true,
      description: '<p>A casa da guarda é expandida com os aposentos para um oficial. Sob sua liderança, os guardas se tornam mais eficazes, o que aumenta o bônus em segurança fornecido pela guarita em +2 (para um total de +10). Além disso, o próprio capitão conta como um parceiro veterano, de um tipo entre atirador, combatente, fortão ou guardião (definido ao construir o cômodo), que pode acompanhar um dos residentes em suas aventuras.</p><p><strong>Pré-requisito:</strong> casa da guarda.</p>',
      effects: [
        baseEffect(
          'Quarto do Capitão (+2 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/itens/gerais/insignia-do-exercito.webp',
          'Condicional (apenas ficha Actor:bases, pré-requisito Casa da Guarda): soma +2 em system.seguranca.bonus (total +10 com Guarita e Casa da Guarda).',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '2' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Sacada',
      page: 248,
      img: 'systems/tormenta20/icons/magias/controlar-clima.webp',
      residentes: true,
      description: '<p>Uma área aberta, que permite olhar a paisagem e estimula a conversa. Cada residente recebe +1 em Diplomacia.</p>',
      effects: [
        baseEffect(
          'Sacada (+1 Diplomacia)',
          'systems/tormenta20/icons/magias/controlar-clima.webp',
          'Cada residente recebe +1 em Diplomacia.',
          [{ key: 'system.pericias.dipl.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Sala de Estar',
      page: 248,
      img: 'systems/tormenta20/icons/itens/itens-magicos/tapete-voador.webp',
      residentes: false,
      description: '<p>Este aposento provavelmente é o coração da base, o local onde os membros do grupo podem conversar, jogar Cavillan ou simplesmente relembrar suas últimas aventuras. A sala de estar pode possuir e receber os benefícios de até três mobílias diferentes (veja a seguir).</p>',
      effects: [
        baseEffect(
          'Sala de Estar (Suporta até 3 mobílias — situacional)',
          'systems/tormenta20/icons/itens/itens-magicos/tapete-voador.webp',
          'Estrutura de base: comporta e aplica os benefícios de até 3 mobílias diferentes.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Sala de Guerra',
      page: 248,
      img: 'systems/tormenta20/icons/poderes/concedidos-guerra.webp',
      residentes: true,
      description: '<p>Uma sala com uma grande mesa e armários contendo mapas, miniaturas e instrumentos de medição, que podem ser usados para recriar e estudar batalhas históricas. Os residentes recebem +1 em Guerra e Iniciativa.</p>',
      effects: [
        baseEffect(
          'Sala de Guerra (+1 Guerra e Iniciativa)',
          'systems/tormenta20/icons/poderes/concedidos-guerra.webp',
          'Os residentes recebem +1 em Guerra e Iniciativa.',
          [
            { key: 'system.pericias.guer.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inic.outros', mode: 2, value: '1' }
          ],
          false
        )
      ]
    }),
    comodo({
      name: 'Sala de Jogos',
      page: 248,
      img: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
      residentes: true,
      description: '<p>Um ambiente de lazer equipado com diversos jogos de azar e de habilidade. Os residentes recebem +1 em Jogatina. Além disso, por se acostumarem a lidar com os reveses da fortuna, recuperam 1 PM sempre que rolam um resultado 1 natural em um teste relevante, a critério do mestre (nada de ficar fazendo testes quaisquer só para recuperar mana!).</p>',
      effects: [
        baseEffect(
          'Sala de Jogos (+1 Jogatina)',
          'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
          'Os residentes recebem +1 em Jogatina (além de recuperar 1 PM ao rolar 1 natural em um teste relevante).',
          [{ key: 'system.pericias.joga.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Sala de Mapas',
      page: 248,
      img: 'systems/tormenta20/icons/magias/mapear.webp',
      residentes: true,
      description: '<p>Um espaço para arquivar e consultar mapas, cartilhas e outros instrumentos de navegação e exploração. Os residentes recebem +2 em testes de buscas (Tormenta20, p. 278) e em testes de perigos complexos relacionados a viagens (como Jornada pelos Ermos).</p>',
      effects: [
        baseEffect(
          'Sala de Mapas (+2 Buscas e Jornadas — situacional)',
          'systems/tormenta20/icons/magias/mapear.webp',
          'Condicional/situacional: ative apenas em testes de buscas (Tormenta20, p. 278) e perigos complexos de viagem (como Jornada pelos Ermos).',
          [
            { key: 'system.pericias.sobr.outros', mode: 2, value: '2' },
            { key: 'system.pericias.inve.outros', mode: 2, value: '2' }
          ],
          true
        )
      ]
    }),
    comodo({
      name: 'Sala de Perigo',
      page: 248,
      img: 'systems/tormenta20/icons/poderes/combate.webp',
      residentes: true,
      description: '<p>Um espaço para prática de atividades aventurescas, com bonecos (ou mesmo construtos animados!) para treino de combate e áreas com obstáculos para treinos físicos. Os residentes recebem +2 em testes da ação treinamento (Tormenta20, p. 277).</p><p><strong>Pré-requisito:</strong> sistema de segurança.</p>',
      effects: [
        baseEffect(
          'Sala de Perigo (+2 Ação Treinamento — situacional)',
          'systems/tormenta20/icons/poderes/combate.webp',
          'Condicional/situacional (entre aventuras): fornece +2 em testes da ação treinamento (Tormenta20, p. 277).',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Sala do Tesouro',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
      residentes: true,
      description: '<p>Um espaço protegido por uma pesada porta metálica, onde os heróis podem guardar os espólios pelos quais lutaram arduamente (ou não, no caso de certos ladinos). Ter sua própria sala do tesouro deixa os aventureiros mais atentos às riquezas no caminho: qualquer rolagem de d% para definir tesouros aleatórios recebe um bônus de +5%.</p>',
      effects: [
        baseEffect(
          'Sala do Tesouro (+5% em d% de tesouros — situacional)',
          'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
          'Situacional: qualquer rolagem de d% para tesouros aleatórios recebe +5%.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Salão de Baile',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
      residentes: true,
      description: '<p>Um aposento amplo com um belo piso de madeira ou mármore, onde os personagens podem organizar festas elegantes. O costume de receber pessoas e se portar formalmente fornece aos residentes +1 em Nobreza.</p>',
      effects: [
        baseEffect(
          'Salão de Baile (+1 Nobreza)',
          'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
          'Fornece aos residentes +1 em Nobreza.',
          [{ key: 'system.pericias.nobr.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Sauna',
      page: 248,
      img: 'systems/tormenta20/icons/magias/nevoa.webp',
      residentes: true,
      description: '<p>Um conjunto de salas repletas de vapor, piscinas quentes e frias e até espaço para massagens. Uma vez por aventura, quando fizer um teste de resistência, cada residente pode rolar dois dados e usar o melhor resultado.</p><p><strong>Pré-requisito:</strong> base formidável ou melhor.</p>',
      effects: [
        baseEffect(
          'Sauna (2 dados em 1 resistência/aventura — situacional)',
          'systems/tormenta20/icons/magias/nevoa.webp',
          'Condicional (1×/aventura): role dois dados em um teste de resistência e use o melhor resultado.',
          [],
          true
        )
      ]
    }),
    comodo({
      name: 'Sistema de Segurança',
      page: 248,
      img: 'systems/tormenta20/icons/magias/tranca-arcana.webp',
      residentes: true,
      description: '<p>A base possui armadilhas mundanas ou mágicas instaladas em sua entrada e/ou cômodos, que fornecem +4 de segurança à base. Os residentes, é claro, conhecem as senhas que precisam falar e as alavancas que precisam puxar para não serem vítimas de suas próprias defesas. Mais do que isso, por estarem acostumados a lidar com armadilhas, recebem +2 em testes de resistência contra esses perigos.</p>',
      effects: [
        baseEffect(
          'Sistema de Segurança (+4 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/magias/tranca-arcana.webp',
          'Condicional (apenas ficha Actor:bases): adiciona +4 em system.seguranca.bonus da base.',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '4' }],
          true
        ),
        baseEffect(
          'Sistema de Segurança (+2 Resistência vs Armadilhas — situacional)',
          'systems/tormenta20/icons/magias/tranca-arcana.webp',
          'Condicional/situacional: ative apenas em testes de resistência contra armadilhas.',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Suíte',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/saco-de-dormir.webp',
      residentes: true,
      description: '<p>Um quarto amplo e aconchegante, equipado com diversos confortos que tornam a estadia mais agradável e o sono, mais reparador. Até dois residentes (que durmam juntos!) recebem +3 pontos de vida e as condições de descanso na base se tornam confortáveis. Este cômodo pode ser construído várias vezes, para que mais residentes possam se beneficiar dele.</p><p><strong>Pré-requisito:</strong> base básica ou melhor.</p>',
      effects: [
        baseEffect(
          'Suíte (+3 PV)',
          'systems/tormenta20/icons/itens/gerais/saco-de-dormir.webp',
          'Até dois residentes que durmam na suíte recebem +3 pontos de vida (e descanso confortável na base).',
          [{ key: 'system.attributes.pv.bonus.total', mode: 2, value: '3' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Tabernáculo',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      residentes: true,
      description: '<p>Uma ampliação do oratório, inclui um espaço para pergaminhos e materiais para estudo de textos sacros. No início de cada aventura, cada residente pode escolher uma de suas magias divinas. Até o fim da aventura, o custo dessa magia diminui em –1 PM.</p><p><strong>Pré-requisito:</strong> oratório.</p>',
      effects: [
        baseEffect(
          'Tabernáculo (–1 PM magia divina escolhida — situacional)',
          'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
          'Condicional/situacional: ative apenas ao lançar a magia divina escolhida no início da aventura (custo –1 PM).',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }],
          true
        )
      ]
    }),
    comodo({
      name: 'Tablado',
      page: 248,
      img: 'systems/tormenta20/icons/itens/gerais/instrumento-musical.webp',
      residentes: true,
      description: '<p>Um palco para ensaiar peças, músicas e outras manifestações artísticas. Os residentes recebem +1 em Atuação.</p>',
      effects: [
        baseEffect(
          'Tablado (+1 Atuação)',
          'systems/tormenta20/icons/itens/gerais/instrumento-musical.webp',
          'Os residentes recebem +1 em Atuação.',
          [{ key: 'system.pericias.atua.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    comodo({
      name: 'Vergel',
      page: 248,
      img: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
      residentes: true,
      description: '<p>Um ambiente externo repleto de árvores e vegetação, onde os residentes podem ficar em contato com a natureza. Fornece +1 em Sobrevivência.</p>',
      effects: [
        baseEffect(
          'Vergel (+1 Sobrevivência)',
          'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
          'Fornece +1 em Sobrevivência.',
          [{ key: 'system.pericias.sobr.outros', mode: 2, value: '1' }],
          false
        )
      ]
    })
  ];

  const mobilias = [
    mobilia({
      name: 'Armadura Decorativa',
      preco: 2000,
      page: 250,
      img: 'systems/tormenta20/icons/itens/equipamentos/armadura-completa.webp',
      residentes: true,
      description: '<p>Montada em um suporte, esta armadura é um lembrete dos perigos lá fora. Os residentes recebem +1 na Defesa.</p>',
      effects: [
        baseEffect(
          'Armadura Decorativa (+1 Defesa)',
          'systems/tormenta20/icons/itens/equipamentos/armadura-completa.webp',
          'Os residentes recebem +1 na Defesa.',
          [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    mobilia({
      name: 'Armário de Remédios',
      preco: 2000,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
      residentes: true,
      description: '<p>Um móvel especialmente preparado para armazenar e conservar medicamentos, ataduras e outros suprimentos médicos do grupo. Instalado em uma enfermaria ou estufa, faz com que seus preparados e poções de cura recuperem +1 PV por dado.</p>',
      effects: [
        baseEffect(
          'Armário de Remédios (+1 PV/dado em cura — situacional)',
          'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
          'Condicional (instalado em enfermaria ou estufa): preparados e poções de cura recuperam +1 PV por dado.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Banheira',
      preco: 300,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/odre.webp',
      residentes: true,
      description: '<p>Você sabe que sua carreira de aventureiros deu certo quando há uma banheira cheia de água quente esperando por você no fim de uma busca. A banheira deve ser instalada em uma suíte e afeta apenas os residentes que dormem nela. Uma vez por aventura, permite rolar dois dados em um teste de Fortitude e usar o melhor resultado.</p>',
      effects: [
        baseEffect(
          'Banheira (2 dados em Fortitude 1×/aventura — situacional)',
          'systems/tormenta20/icons/itens/gerais/odre.webp',
          'Condicional (instalada em suíte; apenas quem dorme nela; 1×/aventura): role 2 dados em um teste de Fortitude e use o melhor.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Bar',
      preco: 1000,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/gorad-quente.webp',
      residentes: true,
      description: '<p>Um balcão com bancos altos, onde os heróis podem beber, conversar e relaxar. Pode ser instalado em diversos cômodos, como a sala de estar, o salão de baile ou a sala de jogos, e fornece +1 PM para os residentes.</p>',
      effects: [
        baseEffect(
          'Bar (+1 PM)',
          'systems/tormenta20/icons/itens/gerais/gorad-quente.webp',
          'Fornece +1 PM para os residentes.',
          [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }],
          false
        )
      ]
    }),
    mobilia({
      name: 'Baú Reforçado',
      preco: 300,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/alforge.webp',
      residentes: true,
      description: '<p>Uma caixa de madeira com reforços em metal. Colocado na despensa, aumenta o bônus no limite de carga para 3 espaços.</p>',
      effects: [
        baseEffect(
          'Baú Reforçado (+1 Carga extra — condicional na despensa)',
          'systems/tormenta20/icons/itens/gerais/alforge.webp',
          'Condicional (colocado na Despensa): aumenta o bônus da Despensa de +2 para +3 espaços (+1 adicional).',
          [{ key: 'system.attributes.carga.bonus', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Bigorna',
      preco: 500,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
      residentes: true,
      description: '<p>Um utensílio básico para ferreiros. Mas, por seu tamanho e peso, é parte da mobília! Instalada na oficina de trabalho, aumenta o bônus em Ofício para +3. Instalada na forjaria, aumenta o bônus em dano para +2.</p>',
      effects: [
        baseEffect(
          'Bigorna (+1 Dano extra — condicional na forjaria)',
          'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
          'Condicional (instalada na Forjaria): aumenta o bônus de dano da arma escolhida de +1 para +2 (+1 adicional). Alternativa na Oficina de Trabalho: aumenta Ofício para +3.',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Colchão de Penas Exóticas',
      preco: 500,
      page: 250,
      img: 'systems/tormenta20/icons/itens/itens-magicos/estola-da-serenidade.webp',
      residentes: true,
      description: '<p>Feito de seda ou outro tecido igualmente suave e preenchido com penas raras de extrema maciez, este colchão é a garantia de noites de sono celestiais. Instalado em uma suíte, aumenta os PV extras em +3.</p>',
      effects: [
        baseEffect(
          'Colchão de Penas Exóticas (+3 PV — condicional em suíte)',
          'systems/tormenta20/icons/itens/itens-magicos/estola-da-serenidade.webp',
          'Condicional (instalado em uma suíte): aumenta os PV extras da suíte em +3.',
          [{ key: 'system.attributes.pv.bonus.total', mode: 2, value: '3' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Colmeia de Pergaminhos',
      preco: 2500,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
      residentes: true,
      description: '<p>Uma espécie de estante com “favos” onde pergaminhos podem ser guardados. Pode ser instalada na biblioteca ou no gabinete místico e possui textos sobre diversas tradições arcanas, de magimoldadores nardmyr a necromantes de Aslothia. Conjuradores arcanos aprendem uma magia de qualquer círculo que possam lançar.</p>',
      effects: [
        baseEffect(
          'Colmeia de Pergaminhos (+1 magia arcana — biblioteca/gabinete)',
          'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
          'Situacional (biblioteca ou gabinete místico): conjuradores arcanos aprendem +1 magia de círculo que possam lançar.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Criatura Empalhada',
      preco: 1000,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/ossos-de-monstro.webp',
      residentes: true,
      description: '<p>Uma criatura abatida pelo grupo e empalhada. Fornece um bônus em rolagens de dano contra criaturas do mesmo tipo igual ao patamar da criatura empalhada (uma serpe empalhada, por exemplo, fornece +2 em rolagens de dano contra monstros). O grupo precisa fornecer a carcaça da criatura.</p>',
      effects: [
        baseEffect(
          'Criatura Empalhada (+patamar dano vs tipo — situacional)',
          'systems/tormenta20/icons/itens/gerais/ossos-de-monstro.webp',
          'Condicional/situacional: ative contra criaturas do mesmo tipo da carcaça (valor base +1 para patamar iniciante; ajustar ao patamar da criatura empalhada).',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Engenho Automatizado',
      preco: 3000,
      page: 250,
      img: 'systems/tormenta20/icons/itens/gerais/engrenagens.webp',
      residentes: true,
      description: '<p>Um tear mecânico, um sistema de foles autônomos ou mesmo uma prensa de tipos móveis, esta é uma mobília grande e barulhenta, mas capaz de otimizar processos de manufatura. Instalado na oficina de trabalho, diminui o tempo de fabricação de itens não consumíveis não mágicos na base à metade.</p>',
      effects: [
        baseEffect(
          'Engenho Automatizado (½ tempo fabricação — oficina)',
          'systems/tormenta20/icons/itens/gerais/engrenagens.webp',
          'Situacional (oficina de trabalho): reduz pela metade o tempo de fabricação de itens não consumíveis não mágicos.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Espelho de Corpo',
      preco: 2000,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/espelho.webp',
      residentes: true,
      description: '<p>Um luxo na maior parte de Arton, permite que um aventureiro se admire por completo e ajuste seu visual. Instalado na chapelaria, permite usar um item vestido adicional (para um total de dois adicionais). Instalado numa suíte, concede +1 em testes de perícias baseadas em Carisma.</p>',
      effects: [
        baseEffect(
          'Espelho de Corpo (+1 perícias de Carisma — condicional em suíte)',
          'systems/tormenta20/icons/itens/gerais/espelho.webp',
          'Condicional (instalado em uma suíte): concede +1 em testes de perícias baseadas em Carisma (Adestramento, Atuação, Diplomacia, Enganação, Intimidação, Jogatina e Nobreza). Alternativa na Chapelaria: +1 item vestido adicional.',
          [
            { key: 'system.pericias.ades.outros', mode: 2, value: '1' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '1' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '1' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '1' },
            { key: 'system.pericias.nobr.outros', mode: 2, value: '1' }
          ],
          true
        )
      ]
    }),
    mobilia({
      name: 'Gárgula Animada',
      preco: 10000,
      page: 251,
      img: 'systems/tormenta20/icons/ameacas/gargula.png',
      residentes: false,
      description: '<p>Esta estátua de pedra é encantada para ganhar vida e lutar ao lado dos heróis. Por ser instalada no exterior da base, não ocupa nenhum cômodo. Uma base pode ter até uma gárgula por categoria de porte acima de básico; cada uma fornece um bônus cumulativo de +2 em segurança. Uma gárgula também pode acompanhar o grupo como um parceiro fortão e guardião veterano.</p>',
      effects: [
        baseEffect(
          'Gárgula Animada (+2 Segurança — ficha Actor:bases)',
          'systems/tormenta20/icons/ameacas/gargula.png',
          'Condicional (apenas ficha Actor:bases; máx. 1 por porte acima de Básica): adiciona +2 em system.seguranca.bonus da base.',
          [{ key: 'system.seguranca.bonus', mode: 2, value: '2' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Ídolo Dourado',
      preco: 1200,
      page: 251,
      img: 'systems/tormenta20/icons/itens/itens-magicos/estatueta-animista.webp',
      residentes: true,
      description: '<p>Uma estatueta de ouro maciço, representando uma divindade, criatura ou personalidade importante para o grupo. Aumenta um dos bônus em perícias fornecidos pelo cômodo em +1.</p>',
      effects: [
        baseEffect(
          'Ídolo Dourado (+1 em perícia do cômodo — situacional)',
          'systems/tormenta20/icons/itens/itens-magicos/estatueta-animista.webp',
          'Condicional/situacional: ative ou aplique +1 manualmente apenas na perícia beneficiada pelo cômodo onde o ídolo estiver instalado.',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Lareira',
      preco: 2500,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/tocha.webp',
      residentes: true,
      description: '<p>Uma chaminé e um pequeno espaço para fazer fogo. Aquece o ambiente e faz com que os moradores se acostumem com a presença do calor. Instalada na sala de estar, na cozinha ou em uma suíte, fornece +1 na CD de efeitos de fogo e redução de fogo 2.</p>',
      effects: [
        baseEffect(
          'Lareira (RD Fogo 2 — condicional sala de estar/cozinha/suíte)',
          'systems/tormenta20/icons/itens/gerais/tocha.webp',
          'Condicional (instalada na sala de estar, na cozinha ou em uma suíte): fornece redução de fogo 2.',
          [{ key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '2' }],
          true
        ),
        baseEffect(
          'Lareira (+1 CD de Fogo — situacional)',
          'systems/tormenta20/icons/itens/gerais/tocha.webp',
          'Condicional/situacional (instalada na sala de estar, na cozinha ou em uma suíte): ative apenas ao calcular CD de efeitos de fogo.',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Lustre de Cristal',
      preco: 2500,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/lampiao.webp',
      residentes: true,
      description: '<p>Um conjunto elaborado de lampiões ou gemas mágicas em uma estrutura de cristal pendurada no teto, pode ser instalado na sala de estar ou no salão de baile. Uma vez por aventura, aumenta um efeito de luz em +1 por dado.</p>',
      effects: [
        baseEffect(
          'Lustre de Cristal (+1/dado efeito de luz 1×/aventura — situacional)',
          'systems/tormenta20/icons/itens/gerais/lampiao.webp',
          'Condicional (sala de estar ou salão de baile; 1×/aventura): aumenta um efeito de luz em +1 por dado.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Mapa-Múndi',
      preco: 1500,
      page: 251,
      img: 'systems/tormenta20/icons/itens/itens-magicos/bola-de-cristal.webp',
      residentes: true,
      description: '<p>Um mapa enorme, representando todas as regiões conhecidas de Arton. Alguns sábios inovadores usam um globo, representando Arton como vista do éter divino. Instalado na sala de guerra ou na sala de mapas, aumenta os bônus do cômodo em questão em +1.</p>',
      effects: [
        baseEffect(
          'Mapa-Múndi (+1 Guerra/Iniciativa — condicional na sala de guerra)',
          'systems/tormenta20/icons/itens/itens-magicos/bola-de-cristal.webp',
          'Condicional (instalado na Sala de Guerra): aumenta +1 em Guerra e Iniciativa. Alternativa na Sala de Mapas: aumenta em +1 o bônus de buscas e jornadas.',
          [
            { key: 'system.pericias.guer.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inic.outros', mode: 2, value: '1' }
          ],
          true
        )
      ]
    }),
    mobilia({
      name: 'Mesa de Reuniões',
      preco: 2000,
      page: 251,
      img: 'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
      residentes: true,
      description: '<p>Uma enorme mesa de madeira (provavelmente Tollon). Se o grupo tiver um brasão ou outro símbolo, ele pode estar entalhado no tampo. Pode ser instalada na sala de guerra ou na sala de estar, e permite que os personagens conversem sobre táticas e atuem como uma unidade coesa. No início de cada combate, os personagens podem trocar os valores de iniciativa rolados entre si.</p>',
      effects: [
        baseEffect(
          'Mesa de Reuniões (Trocar Iniciativa no grupo — início de combate)',
          'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
          'Situacional (sala de guerra ou sala de estar): no início do combate, residentes podem trocar valores de iniciativa rolados entre si.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Obra de Arte',
      preco: 2000,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/item-admirador.webp',
      residentes: true,
      description: '<p>Uma pintura, escultura, tapeçaria ou outra peça única e de grande beleza. Lembra aos aventureiros de por que vale a pena lutar. Uma vez por aventura, cada residente pode curar um número de PM igual ao seu patamar x a quantidade de obras de arte na base.</p>',
      effects: [
        baseEffect(
          'Obra de Arte (cura PM = patamar × qtd 1×/aventura — situacional)',
          'systems/tormenta20/icons/itens/gerais/item-admirador.webp',
          'Condicional (1×/aventura): cada residente recupera PM igual ao seu patamar × quantidade de Obras de Arte na base.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Planetário',
      preco: 1500,
      page: 251,
      img: 'systems/tormenta20/icons/magias/contato-extraplanar.webp',
      residentes: true,
      description: '<p>Um modelo tridimensional de Arton e dos mundos dos deuses, assim como entendidos pelos maiores sábios. Instalado no observatório, permite usar o bônus do cômodo uma vez adicional por aventura.</p>',
      effects: [
        baseEffect(
          'Planetário (+1 uso do Observatório/aventura — situacional)',
          'systems/tormenta20/icons/magias/contato-extraplanar.webp',
          'Situacional (instalado no Observatório): permite usar o bônus de rolar 2 dados do Observatório +1 vez por aventura.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Prataria',
      preco: 2000,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/caneca.webp',
      residentes: true,
      description: '<p>Talheres de prata e pratos de porcelana, que adicionam sofisticação e elegância a qualquer refeição. Instalada na cozinha, permite preparar uma refeição para viagem adicional.</p>',
      effects: [
        baseEffect(
          'Prataria (+1 prato p/ viagem — cozinha)',
          'systems/tormenta20/icons/itens/gerais/caneca.webp',
          'Situacional (instalada na Cozinha): permite preparar +1 prato especial embalado para viagem no início da aventura.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Prateleiras Reforçadas',
      preco: 2000,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
      residentes: true,
      description: '<p>Móveis que vão do chão ao teto, repletos de livros. Instaladas na biblioteca, fornecem uma perícia treinada.</p>',
      effects: [
        baseEffect(
          'Prateleiras Reforçadas (+1 perícia treinada — biblioteca)',
          'systems/tormenta20/icons/itens/gerais/grimorio.webp',
          'Situacional (instaladas na Biblioteca): fornecem 1 perícia treinada adicional.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Quadro de Diagramas',
      preco: 3000,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/livro-formulas.webp',
      residentes: true,
      description: '<p>Um grande quadro negro e uma coleção de esquemas de diversos itens. Permite que os personagens consultem o conhecimento de outros artífices. Instalado na oficina de trabalho, reduz o custo para fabricar itens mundanos na base para um quarto do preço (em vez de um terço) e o custo para consertar para um oitavo do preço (em vez de um sexto).</p>',
      effects: [
        baseEffect(
          'Quadro de Diagramas (¼ fabricar / ⅛ consertar — oficina)',
          'systems/tormenta20/icons/itens/gerais/livro-formulas.webp',
          'Situacional (oficina de trabalho): fabricação de itens mundanos custa ¼ do preço e conserto custa ⅛ do preço.',
          [],
          true
        )
      ]
    }),
    mobilia({
      name: 'Relíquia Abençoada',
      preco: 2500,
      page: 251,
      img: 'systems/tormenta20/icons/itens/itens-magicos/simbolo-abencoado.webp',
      residentes: true,
      description: '<p>Uma relíquia sagrada — ou profana! Instalada no oratório, fornece a conjuradores divinos uma magia divina de qualquer círculo que eles possam lançar. Instalada na sala de estar, fornece +1 nos testes de resistência de todos os residentes.</p>',
      effects: [
        baseEffect(
          'Relíquia Abençoada (+1 Resistências — condicional na sala de estar)',
          'systems/tormenta20/icons/itens/itens-magicos/simbolo-abencoado.webp',
          'Condicional (instalada na Sala de Estar): fornece +1 nos testes de resistência de todos os residentes. Alternativa no Oratório: conjuradores divinos aprendem 1 magia divina.',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Retratos',
      preco: 1750,
      page: 251,
      img: 'systems/tormenta20/icons/itens/gerais/medalhao-de-prata.webp',
      residentes: true,
      description: '<p>Pinturas dos próprios membros do grupo, penduradas nas paredes em um cômodo qualquer de uso comum. Os residentes recebem +5 em testes de perícia para ajudar outros residentes.</p>',
      effects: [
        baseEffect(
          'Retratos (+5 em testes p/ ajudar residentes — situacional)',
          'systems/tormenta20/icons/itens/gerais/medalhao-de-prata.webp',
          'Condicional/situacional: ative apenas em testes de perícia feitos para ajudar outros residentes da base.',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '5' }],
          true
        )
      ]
    }),
    mobilia({
      name: 'Roleta Ahleniense',
      preco: 2000,
      page: 251,
      img: 'systems/tormenta20/icons/magias/alterar-destino.webp',
      residentes: true,
      description: '<p>Montada sobre um móvel fino de madeira, esta roleta é uma peça impressionante, que lembra a todos da influência do caos em Arton. Instalada na sala de jogos, permite que você role novamente um teste de perícia por aventura.</p>',
      effects: [
        baseEffect(
          'Roleta Ahleniense (rolar novamente 1 perícia/aventura — situacional)',
          'systems/tormenta20/icons/magias/alterar-destino.webp',
          'Condicional (instalada na Sala de Jogos; 1×/aventura): permite rolar novamente um teste de perícia.',
          [],
          true
        )
      ]
    })
  ];

  return [...tiposDeBase, ...comodos, ...mobilias];
}

module.exports = () => buildEntries();
