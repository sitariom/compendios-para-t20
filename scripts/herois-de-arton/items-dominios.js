#!/usr/bin/env node
/**
 * Domínios declarativos v3.2.1 — Tormenta 20: Heróis de Arton (JdA)
 * Capítulo 4: Regras Opcionais — Domínios (livro pp. 314–325; PDF pp. 316–327)
 *
 * TODOS os elementos de Domínio são modelados como `Item:comodo` (`makeComodoEntry`,
 * `transfer: false` — Gate D13), para que o mestre possa anexá-los diretamente às
 * fichas `Actor:bases` de Domínios no Foundry VTT.
 *
 * Inventário exato (105 entradas, 0 duplicatas):
 *  - Construções de Domínio: 80 (Tabela 4-10, livro pp. 318–319; PDF pp. 320–321)
 *      Nobreza: 40 | Guerra: 10 | Enganação: 10 | Religião: 10 | Misticismo: 10
 *  - Unidades Militares:      7 (Tabela 4-11, livro p. 323; PDF p. 325)
 *  - Terrenos:                9 (Tabela 4-9, livro p. 316; PDF p. 318)
 *  - Cortes:                  4 (livro p. 315; PDF p. 317)
 *  - Popularidades:           5 (livro pp. 315–316; PDF pp. 317–318)
 */

const {
  makeComodoEntry,
  buildActiveEffect
} = require('./helpers');

function domainEffect(name, img, description, changes, { disabled = false } = {}) {
  return [
    buildActiveEffect({
      name,
      img,
      transfer: false,
      disabled,
      description,
      origin: name,
      changes
    })
  ];
}

function addCh(key, value) {
  return { key, mode: 2, value: String(value) };
}

function construcao(nome, {
  page,
  categoria,
  custoLO,
  custoTexto = null,
  requisitos = '',
  fortificacao = 0,
  resumo,
  description,
  img,
  effects = []
}) {
  const custoLabel = custoTexto || `${custoLO} LO (equiv. T$ ${(custoLO * 1000).toLocaleString('pt-BR')})`;
  const metaParts = [
    `<strong>Perícia / Categoria:</strong> ${categoria}`,
    `<strong>Custo:</strong> ${custoLabel}`
  ];
  if (fortificacao > 0) {
    metaParts.push(`<strong>Fortificação:</strong> +${fortificacao}`);
  }
  const reqHtml = requisitos ? `<p><strong>Pré-requisito:</strong> ${requisitos}</p>` : '';
  const fullDesc = [
    `<p>${metaParts.join(' | ')}</p>`,
    reqHtml,
    `<p><strong>Resumo (Tabela 4-10):</strong> ${resumo}</p>`,
    `<p>${description}</p>`
  ].filter(Boolean).join('');

  const finalEffects = effects.length > 0
    ? effects
    : domainEffect(
        `${nome} (${resumo})`,
        img,
        `Efeito situacional da construção ${nome}: ${resumo}.`,
        [],
        { disabled: true }
      );

  return makeComodoEntry({
    name: `Construção: ${nome}`,
    description: fullDesc,
    preco: Math.max(0, Math.round(Number(custoLO || 0) * 1000)),
    residentes: false,
    page,
    img,
    tags: ['Domínio', 'Construção', categoria],
    effects: finalEffects,
    folderPath: ['Domínios', 'Construções']
  });
}

function unidade(nome, {
  page,
  construcaoReq,
  custoLO,
  custoTexto,
  manutencao,
  poder,
  deslocamento,
  defesa,
  dano,
  observacao = '',
  img
}) {
  const fullDesc = [
    `<p><strong>Construção Necessária:</strong> ${construcaoReq} | <strong>Custo de Recrutamento:</strong> ${custoTexto} | <strong>Manutenção:</strong> ${manutencao}</p>`,
    `<p><strong>Poder:</strong> ${poder} | <strong>Deslocamento:</strong> ${deslocamento} | <strong>Defesa:</strong> ${defesa} | <strong>Dano:</strong> ${dano}</p>`,
    '<p><em>Não ocupa o limite de construções do domínio.</em></p>',
    `<p>Unidade militar (10 membros) usada na defesa do domínio e como capanga em aventuras (não conta no limite de parceiros; máximo de unidades que podem ser levadas igual ao nível do domínio; cada unidade pode ser usada em apenas uma cena por aventura).${observacao ? ` ${observacao}` : ''}</p>`
  ].join('');

  return makeComodoEntry({
    name: `Unidade Militar: ${nome}`,
    description: fullDesc,
    preco: Math.max(0, Math.round(Number(custoLO || 0) * 1000)),
    residentes: false,
    page,
    img,
    tags: ['Domínio', 'Unidade Militar', 'Não Ocupa Limite'],
    effects: domainEffect(
      `Unidade: ${nome} (Poder ${poder}, Def ${defesa}, Dano ${dano}, Desl ${deslocamento})`,
      img,
      `Capanga/Unidade Militar (10 membros): Poder ${poder} | Deslocamento ${deslocamento} | Defesa ${defesa} | Dano ${dano} | Manutenção ${manutencao}.`,
      [],
      { disabled: true }
    ),
    folderPath: ['Domínios', 'Unidades Militares']
  });
}

function terreno(nome, {
  page,
  nivelMax,
  potencialMagico,
  notas = '',
  description,
  img
}) {
  const fullDesc = [
    `<p><strong>Nível Máximo:</strong> ${nivelMax} | <strong>Potencial Mágico:</strong> ${potencialMagico}</p>`,
    '<p><em>Característica do domínio; não ocupa o limite de construções.</em></p>',
    `<p>${description}</p>`,
    notas ? `<p><strong>Nota:</strong> ${notas}</p>` : ''
  ].filter(Boolean).join('');

  return makeComodoEntry({
    name: `Terreno: ${nome}`,
    description: fullDesc,
    preco: 0,
    residentes: false,
    page,
    img,
    tags: ['Domínio', 'Terreno', 'Não Ocupa Limite'],
    effects: domainEffect(
      `Terreno: ${nome} (Nível Máx ${nivelMax} / Pot. Mágico ${potencialMagico})`,
      img,
      `Característica do domínio: Nível Máximo ${nivelMax} | Potencial Mágico ${potencialMagico}.`,
      [],
      { disabled: true }
    ),
    folderPath: ['Domínios', 'Terrenos']
  });
}

function corte(nome, {
  page,
  manutencaoLO,
  modificadores,
  description,
  img,
  extra = '',
  changes = []
}) {
  const fullDesc = [
    `<p><strong>Manutenção:</strong> ${manutencaoLO} LO por turno de domínio | <strong>Efeito:</strong> ${modificadores}</p>`,
    '<p><em>Característica do domínio; não ocupa o limite de construções.</em></p>',
    `<p>${description}</p>`,
    extra ? `<p>${extra}</p>` : ''
  ].filter(Boolean).join('');

  return makeComodoEntry({
    name: `Corte: ${nome}`,
    description: fullDesc,
    preco: Math.max(0, Math.round(Number(manutencaoLO || 0) * 1000)),
    residentes: false,
    page,
    img,
    tags: ['Domínio', 'Corte', 'Não Ocupa Limite'],
    effects: domainEffect(
      `Corte: ${nome} (${modificadores})`,
      img,
      `Ative durante ações de domínio se aplicável. Manutenção: ${manutencaoLO} LO/turno. Efeito: ${modificadores}.`,
      changes,
      { disabled: true }
    ),
    folderPath: ['Domínios', 'Corte']
  });
}

function popularidade(nome, {
  page,
  modificador,
  description,
  img,
  changes = []
}) {
  const fullDesc = [
    `<p><strong>Modificador em Ações de Domínio:</strong> ${modificador}</p>`,
    '<p><em>Característica do domínio; não ocupa o limite de construções.</em></p>',
    `<p>${description}</p>`
  ].join('');

  return makeComodoEntry({
    name: `Popularidade: ${nome}`,
    description: fullDesc,
    preco: 0,
    residentes: false,
    page,
    img,
    tags: ['Domínio', 'Popularidade', 'Não Ocupa Limite'],
    effects: domainEffect(
      `Popularidade: ${nome} (${modificador})`,
      img,
      `Ative apenas durante testes de ações de domínio: ${modificador}.`,
      changes,
      { disabled: true }
    ),
    folderPath: ['Domínios', 'Popularidade']
  });
}

function buildEntries() {
  const entries = [];

  // =========================================================================
  // 1. CONSTRUÇÕES DE DOMÍNIO (80 — Tabela 4-10, livro pp. 318–319; PDF pp. 320–321)
  // =========================================================================

  // 1a. Construções de Nobreza (40)
  entries.push(
    construcao('Adega', {
      page: 316, categoria: 'Nobreza', custoLO: 4,
      img: 'systems/tormenta20/icons/itens/gerais/bebida-comum.webp',
      resumo: '+3 pontos de mana',
      description: 'Um espaço no porão com barris e garrafas de vinhos selecionados. Usufruir de uma adega fornece +3 pontos de mana.',
      effects: domainEffect(
        'Adega (+3 PM)',
        'systems/tormenta20/icons/itens/gerais/bebida-comum.webp',
        'Usufruir de uma adega fornece +3 pontos de mana ao regente.',
        [addCh('system.attributes.pm.bonus.total', 3)]
      )
    }),
    construcao('Aqueduto', {
      page: 316, categoria: 'Nobreza', custoLO: 15,
      img: 'systems/tormenta20/icons/magias/controlar-agua.webp',
      resumo: 'Rola duas vezes para encontros aleatórios e usa o melhor resultado',
      description: 'Este canal construído sobre arcos de pedra com dezenas de metros de altura traz água para o coração do domínio. Quando você rola encontros aleatórios, rola duas vezes e escolhe um resultado.'
    }),
    construcao('Banhos Públicos', {
      page: 316, categoria: 'Nobreza', custoLO: 7,
      img: 'systems/tormenta20/icons/magias/purificacao.webp',
      resumo: '+5 em testes de governar',
      description: 'Estas fontes termais trazem conforto e higiene aos habitantes do domínio. Você recebe +5 em testes da ação governar.',
      effects: domainEffect(
        'Banhos Públicos (+5 Nobreza — ação governar)',
        'systems/tormenta20/icons/magias/purificacao.webp',
        'Ative apenas durante o teste de Nobreza da ação de domínio governar (+5).',
        [addCh('system.pericias.nobr.outros', 5)],
        { disabled: true }
      )
    }),
    construcao('Biblioteca', {
      page: 316, categoria: 'Nobreza', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
      resumo: 'Torna-se treinado em uma perícia',
      description: 'Com uma coleção de pergaminhos, livros e tomos variados, este lugar tem muito a ensinar. Você se torna treinado em uma perícia.'
    }),
    construcao('Universidade', {
      page: 322, categoria: 'Nobreza', custoLO: 25,
      requisitos: 'Biblioteca.',
      img: 'systems/tormenta20/icons/itens/gerais/livro-formulas.webp',
      resumo: 'Recebe um poder geral',
      description: 'Uma instituição de ensino e pesquisa, onde conhecimento é gerado e distribuído. Quando constrói uma universidade, você recebe um poder geral.'
    }),
    construcao('Botica', {
      page: 317, categoria: 'Nobreza', custoLO: 3,
      img: 'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
      resumo: '+1 em Fortitude',
      description: 'Esta cabana de madeira possui diversas ervas medicinais, que fortalecem sua saúde ao serem consumidas com sabedoria. Fornece +1 em Fortitude.',
      effects: domainEffect(
        'Botica (+1 Fortitude)',
        'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
        'Fornece +1 em Fortitude.',
        [addCh('system.pericias.fort.outros', 1)]
      )
    }),
    construcao('Cabana de Caça', {
      page: 317, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp',
      resumo: 'Dano de Marca da Presa aumenta em um passo',
      description: 'Esta choupana permite que você passe dias nos ermos, treinando suas habilidades de caça. O dano de sua Marca da Presa aumenta em um passo (por exemplo, de 1d12 para 3d6).'
    }),
    construcao('Cadafalso', {
      page: 317, categoria: 'Nobreza', custoLO: 1,
      img: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
      resumo: '+2 em Intimidação',
      description: 'Um palanque de madeira para a execução de condenados. Fornece +2 em Intimidação — todos levam a sério um regente acostumado a executar pessoas em praça pública.',
      effects: domainEffect(
        'Cadafalso (+2 Intimidação)',
        'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
        'Fornece +2 em Intimidação.',
        [addCh('system.pericias.inti.outros', 2)]
      )
    }),
    construcao('Campo de Treinamento', {
      page: 317, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/itens/gerais/insignia-milicia.webp',
      resumo: 'Recruta milícia',
      description: 'Um descampado próximo, onde camponeses podem treinar manobras militares básicas. Permite recrutar milícias.'
    }),
    construcao('Corte de Lei', {
      page: 317, categoria: 'Nobreza', custoLO: 5,
      img: 'systems/tormenta20/icons/magias/circulo-da-justica.webp',
      resumo: 'Rola dois dados em testes de resistência contra efeitos mentais',
      description: 'Uma sala ou prédio onde o regente julga disputas entre seus súditos. Fazer isso torna-o mais capaz de discernir o certo do errado. Quando faz um teste de resistência contra um efeito mental, você rola dois dados e usa o melhor resultado.'
    }),
    construcao('Curtume', {
      page: 317, categoria: 'Nobreza', custoLO: 4,
      img: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
      resumo: '+2 na Defesa de capangas',
      description: 'Este estabelecimento fornece couro curtido, útil para a produção de armaduras. Seus capangas (incluindo aqueles invocados por poderes) recebem +2 na Defesa.',
      effects: domainEffect(
        'Curtume (+2 Defesa de capangas)',
        'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
        'Aplique nos seus capangas (+2 na Defesa).',
        [addCh('system.attributes.defesa.outros', 2)],
        { disabled: true }
      )
    }),
    construcao('Estátua', {
      page: 320, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/magias/heroismo.webp',
      resumo: 'Aumenta gasto máximo de PM em +1',
      description: 'Este monumento de um herói do passado — ou do próprio regente, se ele não for modesto — o impulsiona a atos impressionantes. O máximo de pontos de mana que você pode gastar em uma habilidade passa a ser seu nível +1.'
    }),
    construcao('Estrada', {
      page: 320, categoria: 'Nobreza', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/botas-reforcadas.webp',
      resumo: '+2 em Iniciativa',
      description: 'Este caminho de terra cruza todo o domínio, conta com marcadores de distância e possui valetas para que não vire um lamaçal. O costume de viajar o torna habituado a reagir rapidamente. Fornece +2 em Iniciativa.',
      effects: domainEffect(
        'Estrada (+2 Iniciativa)',
        'systems/tormenta20/icons/itens/gerais/botas-reforcadas.webp',
        'Fornece +2 em Iniciativa.',
        [addCh('system.pericias.inic.outros', 2)]
      )
    }),
    construcao('Estalagem', {
      page: 320, categoria: 'Nobreza', custoLO: 8,
      requisitos: 'Estrada.',
      img: 'systems/tormenta20/icons/itens/gerais/caneca.webp',
      resumo: 'Uma ação padrão adicional uma vez por aventura',
      description: 'Um lugar onde lendas e canções são compartilhadas, fazendo com que todos se sintam mais heroicos. Uma vez por aventura, você pode realizar uma ação padrão adicional.'
    }),
    construcao('Fazenda', {
      page: 320, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/itens/gerais/ferramenta-agricula.webp',
      resumo: '+1d6–2 LO por turno',
      description: 'Este campo arado aumenta a produção agrícola do domínio e, consequentemente, a arrecadação de impostos. Fornece 1d6–2 LO por turno de domínio. Como secas, tempestades e pestes podem estragar a colheita, é possível que a fazenda dê prejuízo (mas veja a construção celeiro).'
    }),
    construcao('Celeiro', {
      page: 317, categoria: 'Nobreza', custoLO: 3,
      requisitos: 'Fazenda.',
      img: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
      resumo: 'Elimina penalidade no ganho da fazenda',
      description: 'Este depósito garante que sua produção agrícola não se perca. Elimina a penalidade no ganho da fazenda (torna-se 1d6 LO, ou 1d8 LO se você possuir um moinho).'
    }),
    construcao('Moinho', {
      page: 320, categoria: 'Nobreza', custoLO: 5,
      requisitos: 'Fazenda.',
      img: 'systems/tormenta20/icons/itens/gerais/engrenagens.webp',
      resumo: 'Muda dado de ganho da fazenda para d8',
      description: 'Um engenho movido por vento ou água para moer grãos. Permite a produção de farinha e, consequentemente, melhor aproveitamento da colheita. O ganho da fazenda aumenta para 1d8–2 LO (ou 1d8 LO, se você também tiver um celeiro).'
    }),
    construcao('Feira', {
      page: 320, categoria: 'Nobreza', custoLO: 5,
      img: 'systems/tormenta20/icons/itens/gerais/barraca.webp',
      resumo: '+1d4 LO por turno',
      description: 'Um espaço no centro da comunidade onde, uma vez por semana, fazendeiros trazem suas verduras, artesãos trazem seus produtos e todos trazem seu dinheiro — uma parte do qual, graças aos impostos, fica com você. Fornece 1d4 LO por turno de domínio.'
    }),
    construcao('Mercado', {
      page: 320, categoria: 'Nobreza', custoLO: 10,
      requisitos: 'Feira.',
      img: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
      resumo: 'Muda ganho da feira para 1d8 LO',
      description: 'Como uma feira, mas com mais produtos e dinheiro circulando. Além disso, está sempre aberto, exceto em dias sagrados. Muda o ganho da feira para 1d8 LO.'
    }),
    construcao('Forja', {
      page: 320, categoria: 'Nobreza', custoLO: 6,
      img: 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
      resumo: '+1 nas rolagens de dano de capangas',
      description: 'Possuir uma forja garante que as armas de suas tropas estejam sempre afiadas. Seus capangas recebem +1 nas rolagens de dano.',
      effects: domainEffect(
        'Forja (+1 Dano de capangas)',
        'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
        'Aplique nos seus capangas (+1 nas rolagens de dano).',
        [addCh('system.modificadores.dano.geral', 1)],
        { disabled: true }
      )
    }),
    construcao('Forte', {
      page: 320, categoria: 'Nobreza', custoLO: 10,
      fortificacao: 2,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-bastiao.webp',
      resumo: 'Fortificação +2',
      description: 'Uma torre de madeira erguida em uma posição elevada. O forte é um símbolo de poder, a sede da corte, a residência do regente e, acima de tudo, o lugar para onde todos correm em caso de ataque. Fornece +2 em Fortificação.',
      effects: domainEffect(
        'Forte (+2 Guerra — Fortificação)',
        'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-bastiao.webp',
        'Fortificação +2: ative apenas em testes de Guerra para defender o domínio.',
        [addCh('system.pericias.guer.outros', 2)],
        { disabled: true }
      )
    }),
    construcao('Armorial', {
      page: 316, categoria: 'Nobreza', custoLO: 3,
      requisitos: 'Forte.',
      img: 'systems/tormenta20/icons/itens/gerais/tabardo.webp',
      resumo: 'Diminui custo de Orgulho em –1 PM',
      description: 'Esta sala repleta de brasões heráldicos e livros de genealogia ensina a importância de linhagens distintas. O custo de Orgulho diminui em –1 PM.',
      effects: domainEffect(
        'Armorial (–1 PM Orgulho)',
        'systems/tormenta20/icons/itens/gerais/tabardo.webp',
        'Ative ao usar a habilidade Orgulho (–1 PM).',
        [addCh('system.modificadores.custoPM', -1)],
        { disabled: true }
      )
    }),
    construcao('Castelo', {
      page: 317, categoria: 'Nobreza', custoLO: 25,
      requisitos: 'Forte.',
      fortificacao: 5,
      img: 'systems/tormenta20/icons/itens/itens-magicos/espada-baronial.webp',
      resumo: 'Muda fortificação do forte para +5',
      description: 'Esta construção imponente é protegida por fossos, muralhas e torres. Normalmente, seu pátio e térreo são abertos ao público, enquanto os andares superiores servem de residência para o regente, sua família e seus conselheiros. Muda o bônus de fortificação do forte para +5.',
      effects: domainEffect(
        'Castelo (+5 Guerra — Fortificação, substitui Forte)',
        'systems/tormenta20/icons/itens/itens-magicos/espada-baronial.webp',
        'Fortificação +5 (substitui os +2 do Forte): ative apenas em testes de Guerra para defender o domínio.',
        [addCh('system.pericias.guer.outros', 5)],
        { disabled: true }
      )
    }),
    construcao('Ordem de Cavalaria', {
      page: 320, categoria: 'Nobreza', custoLO: 20,
      requisitos: 'Forte.',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/codigo-honra.webp',
      resumo: 'Diminui custo de Baluarte em –1 PM',
      description: 'A sede de uma irmandade devotada à honra e à justiça. Estar perto de pessoas tão exemplares motiva-o a defender o bem. O custo de Baluarte diminui em –1 PM.',
      effects: domainEffect(
        'Ordem de Cavalaria (–1 PM Baluarte)',
        'systems/tormenta20/icons/poderes/classes/combatentes/codigo-honra.webp',
        'Ative ao usar a habilidade Baluarte (–1 PM).',
        [addCh('system.modificadores.custoPM', -1)],
        { disabled: true }
      )
    }),
    construcao('Sala do Trono', {
      page: 322, categoria: 'Nobreza', custoLO: 5,
      requisitos: 'Forte.',
      img: 'systems/tormenta20/icons/itens/itens-magicos/coroa.webp',
      resumo: '+2 em Diplomacia',
      description: 'Uma sala ostentando flâmulas com o brasão do regente e um assento elevado, de onde ele pode receber seus súditos, emissários e outros nobres... E olhá-los de cima. Fornece +2 em Diplomacia.',
      effects: domainEffect(
        'Sala do Trono (+2 Diplomacia)',
        'systems/tormenta20/icons/itens/itens-magicos/coroa.webp',
        'Fornece +2 em Diplomacia.',
        [addCh('system.pericias.dipl.outros', 2)]
      )
    }),
    construcao('Madeireira', {
      page: 320, categoria: 'Nobreza', custoLO: 15,
      requisitos: 'Terreno floresta.',
      img: 'systems/tormenta20/icons/itens/equipamentos/machadinha.webp',
      resumo: '+1d8 LO, –10% em eventos, apenas florestas',
      description: 'Um campo encravado na mata para extração de madeira. Fornece 1d8 LO por turno de domínio, mas pode enfurecer animais e espíritos da natureza — impõe –10% nas rolagens de eventos aleatórios.'
    }),
    construcao('Masmorra', {
      page: 320, categoria: 'Nobreza', custoLO: 20,
      img: 'systems/tormenta20/icons/itens/gerais/algemas.webp',
      resumo: '+2 na CD de habilidades de classe (exceto magias)',
      description: 'Um conjunto de túneis, salas e armadilhas, normalmente construído para proteger um tesouro. Planejar a masmorra faz com que você pense sobre como melhor derrotar invasores e fornece +2 na CD de suas habilidades (exceto magias).',
      effects: domainEffect(
        'Masmorra (+2 CD de habilidades, exceto magias)',
        'systems/tormenta20/icons/itens/gerais/algemas.webp',
        'Ative para aplicar +2 na CD de habilidades (exceto magias).',
        [addCh('system.attributes.cd', 2)],
        { disabled: true }
      )
    }),
    construcao('Mina', {
      page: 320, categoria: 'Nobreza', custoLO: 20,
      requisitos: 'Terreno montanha ou subterrâneo.',
      img: 'systems/tormenta20/icons/itens/equipamentos/picareta.webp',
      resumo: '+1d12 LO, –20% em eventos, apenas montanhas e subterrâneos',
      description: 'Esta construção pode ser de superfície (um grande buraco no chão) ou subterrânea (com túneis chamados de “galerias”) e tem como objetivo extrair minérios valiosos da terra. Fornece espantosos 1d12 LO por turno de domínio, mas pode atrair monstros do subterrâneo — impõe –20% nas rolagens de eventos aleatórios.'
    }),
    construcao('Obra de Arte', {
      page: 320, categoria: 'Nobreza', custoLO: 3,
      img: 'systems/tormenta20/icons/itens/gerais/item-admirador.webp',
      resumo: '+1 em Vontade',
      description: 'Um quadro, escultura ou outra criação inspiradora. Fornece +1 em Vontade.',
      effects: domainEffect(
        'Obra de Arte (+1 Vontade)',
        'systems/tormenta20/icons/itens/gerais/item-admirador.webp',
        'Fornece +1 em Vontade.',
        [addCh('system.pericias.vont.outros', 1)]
      )
    }),
    construcao('Oficina', {
      page: 320, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
      resumo: '+2 em Ofício',
      description: 'Um galpão repleto de bancadas de trabalho e ferramentas, onde pessoas — incluindo o próprio regente — podem trabalhar nas melhores condições. Fornece +2 em Ofício (qualquer).',
      effects: domainEffect(
        'Oficina (+2 Ofício — situacional)',
        'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
        'Ative ao testar o Ofício escolhido (+2 em Ofício).',
        [addCh('system.pericias.ofic.bonus', 2)],
        { disabled: true }
      )
    }),
    construcao('Sede de Guilda', {
      page: 322, categoria: 'Nobreza', custoLO: 15,
      requisitos: 'Oficina.',
      img: 'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
      resumo: 'Adiciona uma melhoria a um item, uma vez por aventura',
      description: 'Esta associação reúne mestres de diversos ofícios, que podem fornecer o melhor equipamento possível ao regente. No início de cada aventura, um item a sua escolha recebe uma melhoria (exceto material especial), até um máximo de quatro.'
    }),
    construcao('Palácio', {
      page: 321, categoria: 'Nobreza', custoLO: 100,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/realeza.webp',
      resumo: 'Aumenta limite de parceiros em +1',
      description: 'Esta construção luxuosa é feita para ostentar o poder do regente, influenciando as pessoas a segui-lo. Aumenta seu limite de parceiros em +1.'
    }),
    construcao('Paliçada', {
      page: 321, categoria: 'Nobreza', custoLO: 4,
      fortificacao: 2,
      img: 'systems/tormenta20/icons/itens/equipamentos/pique.webp',
      resumo: 'Fortificação +2',
      description: 'Uma cerca feita de estacas pontiagudas fincadas no chão. Fornece +2 em Fortificação.',
      effects: domainEffect(
        'Paliçada (+2 Guerra — Fortificação)',
        'systems/tormenta20/icons/itens/equipamentos/pique.webp',
        'Fortificação +2: ative apenas em testes de Guerra para defender o domínio.',
        [addCh('system.pericias.guer.outros', 2)],
        { disabled: true }
      )
    }),
    construcao('Muralha', {
      page: 320, categoria: 'Nobreza', custoLO: 10,
      requisitos: 'Paliçada.',
      fortificacao: 5,
      img: 'systems/tormenta20/icons/itens/itens-magicos/baluarte-anao.webp',
      resumo: 'Muda fortificação da paliçada para +5',
      description: 'Um muro alto formado por grandes blocos de pedra. Possui um passadiço no topo, protegido por merlões e ameias. Muda o bônus de Fortificação da paliçada para +5.',
      effects: domainEffect(
        'Muralha (+5 Guerra — Fortificação, substitui Paliçada)',
        'systems/tormenta20/icons/itens/itens-magicos/baluarte-anao.webp',
        'Fortificação +5 (substitui os +2 da Paliçada): ative apenas em testes de Guerra para defender o domínio.',
        [addCh('system.pericias.guer.outros', 5)],
        { disabled: true }
      )
    }),
    construcao('Poço de Piche', {
      page: 321, categoria: 'Nobreza', custoLO: 6,
      requisitos: 'Terreno pântano.',
      img: 'systems/tormenta20/icons/itens/gerais/acido.webp',
      resumo: 'Bônus em alquímicos, apenas pântanos',
      description: 'Um buraco no chão onde substâncias valiosas emergem da terra. As matérias-primas extraídas do poço fornecem +2 na CD de seus preparados e venenos.',
      effects: domainEffect(
        'Poço de Piche (+2 CD de preparados e venenos)',
        'systems/tormenta20/icons/itens/gerais/acido.webp',
        'Ative para aplicar +2 na CD de preparados e venenos.',
        [addCh('system.attributes.cd', 2)],
        { disabled: true }
      )
    }),
    construcao('Porto', {
      page: 321, categoria: 'Nobreza', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/veleiro.webp',
      resumo: 'Ganha 1d6 LO por turno',
      description: 'Um porto marítimo, se o domínio ficar na costa, ou fluvial, se ficar no interior do continente, permite que barcos e navios atraquem, trazendo pesca e comércio — e aumentando a arrecadação de impostos. Fornece 1d6 LO por turno de domínio.'
    }),
    construcao('Docas', {
      page: 317, categoria: 'Nobreza', custoLO: 4,
      requisitos: 'Porto.',
      img: 'systems/tormenta20/icons/itens/gerais/canoa.webp',
      resumo: 'Bônus de Audácia aumenta em +1 e pode ser usado em ataques',
      description: 'Aqui marujos se reúnem, contando histórias de aventuras. Sejam verdadeiras, exageradas ou mentirosas, alimentam a sede de façanhas de quem as escuta. Seu bônus de Audácia aumenta em +1 e pode ser usado em testes de ataque.',
      effects: domainEffect(
        'Docas (+1 Audácia / ataque — situacional)',
        'systems/tormenta20/icons/itens/gerais/canoa.webp',
        'Ative ao usar Audácia (inclui testes de ataque; +1 adicional no bônus).',
        [addCh('system.modificadores.ataque.geral', 1)],
        { disabled: true }
      )
    }),
    construcao('Povoado Afastado', {
      page: 322, categoria: 'Nobreza', custoLO: 4,
      img: 'systems/tormenta20/icons/itens/gerais/equipamento-de-viagem.webp',
      resumo: 'Permite uma construção de outro terreno',
      description: 'Esta pequena comunidade fica afastada do centro do domínio — longe o bastante para estar perto de outro tipo de terreno. Permite que você erga uma construção com pré-requisito de terreno diferente do seu.'
    }),
    construcao('Quarto Luxuoso', {
      page: 322, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/itens/gerais/saco-de-dormir.webp',
      resumo: '+5 pontos de vida',
      description: 'Você é um rei (ou algo parecido), então faz sentido que durma como um! Seu quarto tem uma cama enorme, com colchão de plumas de ganso, dossel, penteadeira e espelho. Por estar sempre descansado e bem-disposto, você recebe +5 pontos de vida.',
      effects: domainEffect(
        'Quarto Luxuoso (+5 PV)',
        'systems/tormenta20/icons/itens/gerais/saco-de-dormir.webp',
        'Por estar sempre descansado e bem-disposto, você recebe +5 pontos de vida.',
        [addCh('system.attributes.pv.bonus.total', 5)]
      )
    }),
    construcao('Torre de Vigia', {
      page: 322, categoria: 'Nobreza', custoLO: 2,
      img: 'systems/tormenta20/icons/itens/gerais/luneta.webp',
      resumo: '+2 em Percepção',
      description: 'Uma torre na fronteira, perfeita para avistar bandidos, monstros e outros invasores. Trabalhar como sentinela faz você ficar alerta e preparado para a ação. Fornece +2 em Percepção.',
      effects: domainEffect(
        'Torre de Vigia (+2 Percepção)',
        'systems/tormenta20/icons/itens/gerais/luneta.webp',
        'Fornece +2 em Percepção.',
        [addCh('system.pericias.perc.outros', 2)]
      )
    })
  );

  // 1b. Construções de Guerra (10)
  entries.push(
    construcao('Canil', {
      page: 317, categoria: 'Guerra', custoLO: 4,
      img: 'systems/tormenta20/icons/itens/gerais/cao.webp',
      resumo: 'Recruta cães de guerra',
      description: 'Em troca de pulgas e cheiro forte, esta construção fornece companheiros tão ferozes quanto leais. Permite recrutar cães de guerra.'
    }),
    construcao('Estrebaria', {
      page: 320, categoria: 'Guerra', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/cavalo.webp',
      resumo: 'Recebe montaria',
      description: 'Aqui os melhores animais são selecionados e treinados, garantindo que você sempre tenha uma montaria a sua altura. Você recebe um cavalo de guerra veterano. Caso já possua um, ele muda para mestre ou, se já o for, recebe os benefícios de outro tipo de parceiro iniciante (aprovado pelo mestre).'
    }),
    construcao('Pista de Justa', {
      page: 321, categoria: 'Guerra', custoLO: 10,
      requisitos: 'Estrebaria.',
      img: 'systems/tormenta20/icons/itens/equipamentos/lanca-montada.webp',
      resumo: 'Recruta cavaleiros',
      description: 'Uma faixa de terra onde torneios de cavalaria são disputados. Permite recrutar cavaleiros.'
    }),
    construcao('Pátio de Treinamento', {
      page: 321, categoria: 'Guerra', custoLO: 6,
      img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
      resumo: '+1 em testes de ataque (ou uma proficiência)',
      description: 'Um espaço para guardas praticarem seus golpes. Um regente que possua um pátio de treinamento acaba observando os exercícios, ficando mais apto. Você recebe uma proficiência a sua escolha ou +1 em testes de ataque.',
      effects: domainEffect(
        'Pátio de Treinamento (+1 Ataque)',
        'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
        'Ative se escolher +1 em testes de ataque (em vez de uma proficiência).',
        [addCh('system.modificadores.ataque.geral', 1)],
        { disabled: true }
      )
    }),
    construcao('Liças', {
      page: 320, categoria: 'Guerra', custoLO: 2,
      requisitos: 'Pátio de treinamento.',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
      resumo: 'Aumenta bônus de Fúria em +1',
      description: 'Um campo de areia onde combates brutais são travados. Seja por diversão, seja por treinamento, participar das liças torna qualquer um mais feroz. O bônus que você recebe nos testes de ataque e rolagens de dano quando usa Fúria ou Fúria Divina aumenta em +1.',
      effects: domainEffect(
        'Liças (+1 Ataque e Dano em Fúria)',
        'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
        'Ative enquanto estiver sob efeito de Fúria ou Fúria Divina (+1 em ataque e dano).',
        [
          addCh('system.modificadores.ataque.geral', 1),
          addCh('system.modificadores.dano.cac', 1)
        ],
        { disabled: true }
      )
    }),
    construcao('Salão de Guerreiros', {
      page: 322, categoria: 'Guerra', custoLO: 4,
      requisitos: 'Pátio de treinamento (Tabela 4-10).',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
      resumo: 'Diminui custo de Ataque Especial em –1 PM',
      description: 'Um salão de madeira comprido, com mesas longas e braseiros no fundo, onde soldados podem se reunir e trocar histórias de batalha. O custo de Ataque Especial diminui em –1 PM.',
      effects: domainEffect(
        'Salão de Guerreiros (–1 PM Ataque Especial)',
        'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
        'Ative ao usar a habilidade Ataque Especial (–1 PM).',
        [addCh('system.modificadores.custoPM', -1)],
        { disabled: true }
      )
    }),
    construcao('Pista de Arquearia', {
      page: 321, categoria: 'Guerra', custoLO: 2,
      img: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
      resumo: 'Recruta arqueiros',
      description: 'Um campo para a prática de tiro ao alvo, onde camponeses acostumados a caçar pequenos animais podem treinar para caçar presas maiores. Permite recrutar arqueiros.'
    }),
    construcao('Posto de Pedágio', {
      page: 321, categoria: 'Guerra', custoLO: 2,
      requisitos: 'Estradas.',
      img: 'systems/tormenta20/icons/itens/gerais/uniforme-militar.webp',
      resumo: 'Aumenta ganho de impostos altos (+1 LO/nível)',
      description: 'Se o regente mantém as estradas em boas condições e espanta monstros, nada mais justo que cobre um pouco de cada viajante. Os impostos que ele já cobra do povo? Ah, esses são para outros gastos! Quando você cobra impostos altos, recebe +1 LO por nível do domínio — postos de pedágio não são nem um pouco populares e não são usados em impostos baixos ou médios.'
    }),
    construcao('Sala de Mapas', {
      page: 322, categoria: 'Guerra', custoLO: 8,
      img: 'systems/tormenta20/icons/magias/mapear.webp',
      resumo: 'Recebe uma ação de movimento adicional no primeiro turno de cada combate',
      description: 'Além de mapas dos reinos, esta sala armazena reconstituições de batalhas e relatos de estrategistas. Um regente que estude na sala de mapas aprende a se posicionar no campo de batalha. Você recebe uma ação de movimento adicional no primeiro turno de combate.'
    }),
    construcao('Torre de Guarnição', {
      page: 322, categoria: 'Guerra', custoLO: 5,
      img: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
      resumo: 'Recruta guardas',
      description: 'Esta torre serve de dormitório, área de convivência e depósito de equipamento para os homens e mulheres que defendem o domínio. Permite recrutar guardas.'
    })
  );

  // 1c. Construções de Enganação (10)
  entries.push(
    construcao('Bazar', {
      page: 316, categoria: 'Enganação', custoLO: 5,
      img: 'systems/tormenta20/icons/itens/gerais/traje-estrangeiro.webp',
      resumo: '+10% ao negociar itens comuns',
      description: 'Uma loja de artigos variados, como peles, sacas de grãos e ferramentas. Quando compra ou vende itens mundanos (não superiores e não mágicos), você muda o preço em 10% a seu favor.'
    }),
    construcao('Caravançará', {
      page: 317, categoria: 'Enganação', custoLO: 10,
      requisitos: 'Bazar, estrada.',
      img: 'systems/tormenta20/icons/itens/gerais/carruagem.webp',
      resumo: 'Cria caravanas',
      description: 'Um pátio cercado de hospedarias e armazéns, onde caravanas se formam. Você pode gastar uma ação de domínio e até 1d4 LO por nível de domínio para criar uma caravana. Na sua próxima etapa de impostos, faça um teste de Nobreza contra CD 20 + a quantidade de dados gastos (por exemplo, se você gastou 3d4 LO na caravana, a CD será 23). Se você passar, a caravana volta e você recebe 1d4+1 LO por dado gasto. Se passar por 5 ou mais, recebe 1d6+1 LO por dado. Se passar por 10 ou mais, recebe 2d4+1 LO por dado. Se você falhar, a caravana se perdeu e você não recebe nada.'
    }),
    construcao('Empório', {
      page: 317, categoria: 'Enganação', custoLO: 10,
      requisitos: 'Bazar.',
      img: 'systems/tormenta20/icons/itens/gerais/joia-familia.webp',
      resumo: '+10% ao negociar um item especial, uma vez por aventura',
      description: 'Uma grande loja onde tudo pode ser encontrado — com exceção, talvez, de negócios justos. Uma vez por aventura, você pode comprar ou vender um item superior e mudar o preço em 10% a seu favor.'
    }),
    construcao('Esconderijo', {
      page: 320, categoria: 'Enganação', custoLO: 8,
      img: 'systems/tormenta20/icons/itens/gerais/gazua.webp',
      resumo: 'Recruta bandidos',
      description: 'Um covil de bandoleiros. Permite que você recrute bandidos.'
    }),
    construcao('Taverna', {
      page: 322, categoria: 'Enganação', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/refeicao-comum.webp',
      resumo: 'Interrogar como ação livre uma vez por aventura',
      description: 'Este lugar de confraternização, música e bebida é o ambiente perfeito para que as pessoas soltem a língua. Uma vez por aventura, você pode interrogar (Tormenta20, p. 120) como uma ação livre e sem gastar dinheiro, representando algo que ouviu numa noite na taverna.'
    }),
    construcao('Antro de Jogatina', {
      page: 316, categoria: 'Enganação', custoLO: 10,
      requisitos: 'Taverna.',
      img: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
      resumo: '+2 em Enganação',
      description: 'Uma sala discreta, onde muito ouro pode ser ganho e muito mais que ouro pode ser perdido. Frequentá-la melhora seus blefes, fornecendo +2 em Enganação.',
      effects: domainEffect(
        'Antro de Jogatina (+2 Enganação)',
        'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
        'Fornece +2 em Enganação.',
        [addCh('system.pericias.enga.outros', 2)]
      )
    }),
    construcao('Arena Clandestina', {
      page: 316, categoria: 'Enganação', custoLO: 15,
      requisitos: 'Taverna.',
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
      resumo: 'Recebe Ataque Furtivo +1d6',
      description: 'Localizada no porão de uma taverna, num celeiro abandonado ou em outro lugar discreto, esta arena abriga lutas ilegais, nas quais a única regra é que não há regras. Frequentá-la ensina muito sobre golpes baixos, fornecendo Ataque Furtivo +1d6 (cumulativo).',
      effects: domainEffect(
        'Arena Clandestina (Ataque Furtivo +1d6 — situacional)',
        'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
        'Ative ao acertar um alvo desprevenido ou flanqueado (+1d6 de Ataque Furtivo).',
        [addCh('system.modificadores.dano.cac', '1d6')],
        { disabled: true }
      )
    }),
    construcao('Casa de Prazeres', {
      page: 317, categoria: 'Enganação', custoLO: 10,
      requisitos: 'Taverna.',
      img: 'systems/tormenta20/icons/itens/gerais/elixir-do-amor.webp',
      resumo: 'Recebe um favor uma vez por aventura',
      description: 'Um lugar onde sonhos podem ser comprados, pelo menos por algumas horas. Uma vez por aventura, você pode usar a habilidade Favor (Tormenta20, p. 79). Se já possuí-la, recebe +5 no teste de Diplomacia para usá-la.',
      effects: domainEffect(
        'Casa de Prazeres (+5 Diplomacia — Favor)',
        'systems/tormenta20/icons/itens/gerais/elixir-do-amor.webp',
        'Ative se já possuir Favor e estiver fazendo o teste de Diplomacia para usá-la (1x por aventura).',
        [addCh('system.pericias.dipl.outros', 5)],
        { disabled: true }
      )
    }),
    construcao('Palco', {
      page: 321, categoria: 'Enganação', custoLO: 4,
      img: 'systems/tormenta20/icons/itens/gerais/instrumento-musical.webp',
      resumo: '+2 em Atuação',
      description: 'Um tablado elevado para espetáculos artísticos. Apresentar-se com frequência mantém suas habilidades afiadas, fornecendo +2 em Atuação.',
      effects: domainEffect(
        'Palco (+2 Atuação)',
        'systems/tormenta20/icons/itens/gerais/instrumento-musical.webp',
        'Fornece +2 em Atuação.',
        [addCh('system.pericias.atua.outros', 2)]
      )
    }),
    construcao('Trupe de Malabaristas', {
      page: 322, categoria: 'Enganação', custoLO: 4,
      img: 'systems/tormenta20/icons/itens/gerais/bolas-malabarista.webp',
      resumo: '+1 em Reflexos',
      description: 'Estes acrobatas, mágicos e outros artistas podem divertir o regente e toda a sua corte, além de ensinar alguns truques úteis. Fornece +1 em Reflexos.',
      effects: domainEffect(
        'Trupe de Malabaristas (+1 Reflexos)',
        'systems/tormenta20/icons/itens/gerais/bolas-malabarista.webp',
        'Fornece +1 em Reflexos.',
        [addCh('system.pericias.refl.outros', 1)]
      )
    })
  );

  // 1d. Construções de Religião (10)
  entries.push(
    construcao('Abadia', {
      page: 316, categoria: 'Religião', custoLO: 12,
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      resumo: 'Aprende uma magia divina',
      description: 'Um centro de estudos repleto de livros sagrados que podem lhe ensinar os mistérios da fé. Você aprende uma magia divina de sua lista.'
    }),
    construcao('Capela', {
      page: 317, categoria: 'Religião', custoLO: 5,
      img: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
      resumo: '+2 em Religião',
      description: 'Uma pequena construção voltada para preces. Fornece +2 em Religião.',
      effects: domainEffect(
        'Capela (+2 Religião)',
        'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
        'Fornece +2 em Religião.',
        [addCh('system.pericias.reli.outros', 2)]
      )
    }),
    construcao('Relicário', {
      page: 322, categoria: 'Religião', custoLO: 8,
      requisitos: 'Capela.',
      img: 'systems/tormenta20/icons/itens/itens-magicos/simbolo-abencoado.webp',
      resumo: '+5 num teste de resistência uma vez por aventura',
      description: 'Uma caixa, cofre ou armário onde um objeto sagrado é guardado. A relíquia protege o regente — ou talvez o que o proteja seja a fé das pessoas que visitam o relicário para rezar. Uma vez por aventura, você recebe +5 num teste de resistência.',
      effects: domainEffect(
        'Relicário (+5 em resistência — 1x/aventura)',
        'systems/tormenta20/icons/itens/itens-magicos/simbolo-abencoado.webp',
        'Uma vez por aventura, ative para receber +5 em um teste de resistência (Fortitude, Reflexos ou Vontade).',
        [
          addCh('system.pericias.fort.outros', 5),
          addCh('system.pericias.refl.outros', 5),
          addCh('system.pericias.vont.outros', 5)
        ],
        { disabled: true }
      )
    }),
    construcao('Mosteiro', {
      page: 320, categoria: 'Religião', custoLO: 15,
      img: 'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
      resumo: '+3 pontos de mana (apenas para conjuradores divinos)',
      description: 'Uma habitação onde monges vivem em isolamento. Passar um tempo vivendo com os monges, de forma humilde e abnegada, fortalece sua fé. Você recebe +3 pontos de mana, mas apenas se for um conjurador divino (como um clérigo ou druida).',
      effects: domainEffect(
        'Mosteiro (+3 PM — conjuradores divinos)',
        'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
        'Ative se o regente for conjurador divino (+3 PM).',
        [addCh('system.attributes.pm.bonus.total', 3)],
        { disabled: true }
      )
    }),
    construcao('Santuário', {
      page: 322, categoria: 'Religião', custoLO: 4,
      img: 'systems/tormenta20/icons/magias/santuario.webp',
      resumo: 'Fornece um poder de druida',
      description: 'Um lugar isolado, como uma gruta ou clareira escondida, ideal para venerar espíritos da natureza. Você recebe um poder de druida.'
    }),
    construcao('Bosque Sagrado', {
      page: 317, categoria: 'Religião', custoLO: 5,
      requisitos: 'Santuário.',
      img: 'systems/tormenta20/icons/magias/viagem-arborea.webp',
      resumo: 'Um companheiro animal não conta no limite de parceiros',
      description: 'Esta mata isolada possui árvores entalhadas com runas. Se você possuir um ou mais companheiros animais, um deles não conta em seu limite de parceiros.'
    }),
    construcao('Círculo de Pedras', {
      page: 317, categoria: 'Religião', custoLO: 10,
      requisitos: 'Santuário.',
      img: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
      resumo: 'Aumenta bônus de atributo de Forma Selvagem em +2',
      description: 'Um círculo de pedras dispostas de forma a canalizar os poderes da natureza. Quando você usa Forma Selvagem, aumenta um dos bônus de atributo em +2.'
    }),
    construcao('Templo', {
      page: 322, categoria: 'Religião', custoLO: 15,
      img: 'systems/tormenta20/icons/magias/consagrar.webp',
      resumo: 'Fornece um poder de clérigo',
      description: 'Um centro de devoção. Quando constrói um templo, você recebe um poder de clérigo.'
    }),
    construcao('Altar', {
      page: 316, categoria: 'Religião', custoLO: 3,
      requisitos: 'Templo.',
      img: 'systems/tormenta20/icons/magias/aura-divina.webp',
      resumo: 'Canalizar Energia aumenta para d8',
      description: 'Esta mesa de pedra esculpida com um símbolo sagrado é o centro do culto em um templo, o lugar por onde a energia divina é focalizada. Quando usa a habilidade Canalizar Energia, o tipo de dado que você rola muda para d8.'
    }),
    construcao('Catedral', {
      page: 317, categoria: 'Religião', custoLO: 20,
      requisitos: 'Templo.',
      img: 'systems/tormenta20/icons/magias/oracao.webp',
      resumo: 'Dobra os efeitos de uma Missa',
      description: 'Esta igreja grandiosa sedia grandes ritos. Uma vez por dia, os efeitos de uma de suas Missas são dobrados.'
    })
  );

  // 1e. Construções de Misticismo (10)
  entries.push(
    construcao('Estante de Pergaminhos', {
      page: 320, categoria: 'Misticismo', custoLO: 12,
      img: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
      resumo: 'Aprende uma magia arcana',
      description: 'Esta coleção de textos místicos permite que você descubra novos mistérios. Você aprende uma magia arcana.'
    }),
    construcao('Poço de Adivinhação', {
      page: 321, categoria: 'Misticismo', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/orbe-cristalina.webp',
      resumo: 'Rola 2d20 num teste e usa o melhor uma vez por aventura',
      description: 'Permite que o regente observe lugares — ou mesmo épocas — distantes, garantindo que fique preparado para qualquer tipo de situação. Uma vez por aventura, quando faz um teste, você pode rolar dois dados e usar o melhor resultado.'
    }),
    construcao('Salão dos Mistérios', {
      page: 322, categoria: 'Misticismo', custoLO: 15,
      img: 'systems/tormenta20/icons/itens/itens-magicos/bola-de-cristal.webp',
      resumo: '+2 em Misticismo',
      description: 'Um ambiente repleto de objetos do oculto, como livros, pergaminhos, cristais, ervas, runas, ossos... além de ser o lar de corvos, gatos pretos, diabretes e outros bichinhos conectados ao lado arcano do mundo. Fornece +2 em Misticismo.',
      effects: domainEffect(
        'Salão dos Mistérios (+2 Misticismo)',
        'systems/tormenta20/icons/itens/itens-magicos/bola-de-cristal.webp',
        'Fornece +2 em Misticismo.',
        [addCh('system.pericias.mist.outros', 2)]
      )
    }),
    construcao('Pedra de Maldições', {
      page: 321, categoria: 'Misticismo', custoLO: 6,
      requisitos: 'Salão dos mistérios.',
      img: 'systems/tormenta20/icons/magias/rogar-maldicao.webp',
      resumo: 'Alvo sofre –5 em sua próxima resistência uma vez por aventura',
      description: 'Uma pedra com símbolos pintados em sangue — ou um altar de ossos, um livro feito de pele humana... Uma vez por aventura, uma criatura em alcance curto sofre –5 em seu próximo teste de resistência, se for realizado até o fim de seu próximo turno.'
    }),
    construcao('Sala de Meditação', {
      page: 322, categoria: 'Misticismo', custoLO: 5,
      img: 'systems/tormenta20/icons/magias/mente-divina.webp',
      resumo: '+3 pontos de mana (apenas para conjuradores arcanos)',
      description: 'Uma sala silenciosa, onde você pode se conectar com suas energias místicas. Você recebe +3 pontos de mana, mas apenas se for um conjurador arcano (como um arcanista ou bardo).',
      effects: domainEffect(
        'Sala de Meditação (+3 PM — conjuradores arcanos)',
        'systems/tormenta20/icons/magias/mente-divina.webp',
        'Ative se o regente for conjurador arcano (+3 PM).',
        [addCh('system.attributes.pm.bonus.total', 3)],
        { disabled: true }
      )
    }),
    construcao('Torre de Estudos', {
      page: 322, categoria: 'Misticismo', custoLO: 10,
      img: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
      resumo: 'Fornece um poder de arcanista',
      description: 'Esta torre isolada permite que você se dedique ao aprendizado místico. Quando você constrói uma torre de estudos, recebe um poder de arcanista cujos pré-requisitos cumpra.'
    }),
    construcao('Arena Arcana', {
      page: 316, categoria: 'Misticismo', custoLO: 6,
      requisitos: 'Salão dos mistérios (Tabela 4-10 a lista sob Torre de estudos).',
      img: 'systems/tormenta20/icons/magias/barragem-elemental.webp',
      resumo: '+1 ponto de dano por dado de Raio Arcano',
      description: 'Com espelhos capazes de conter efeitos destrutivos, esta sala é feita para treinar ataques mágicos. Você recebe +1 no dano de cada dado de seu Raio Arcano.',
      effects: domainEffect(
        'Arena Arcana (+1 Dano/dado em Raio Arcano)',
        'systems/tormenta20/icons/magias/barragem-elemental.webp',
        'Ative ao rolar dano de Raio Arcano (+1 por dado).',
        [addCh('system.modificadores.dano.geral', 1)],
        { disabled: true }
      )
    }),
    construcao('Câmara Mística', {
      page: 317, categoria: 'Misticismo', custoLO: 15,
      requisitos: 'Torre de estudos.',
      img: 'systems/tormenta20/icons/magias/engenho-de-mana.webp',
      resumo: 'Pode usar um poder de aprimoramento uma vez por aventura',
      description: 'Uma sala onde espirais de puro poder flutuam, esperando para serem invocadas. Uma vez por aventura, você pode usar um poder de magia de aprimoramento, mesmo que não o possua, sem pagar PM por isso.'
    }),
    construcao('Círculo de Poder', {
      page: 317, categoria: 'Misticismo', custoLO: 10,
      img: 'systems/tormenta20/icons/magias/runa-de-protecao.webp',
      resumo: '+1 na CD de magias arcanas',
      description: 'Um círculo de runas esculpidas no chão. A CD para resistir às suas magias arcanas aumenta em +1.',
      effects: domainEffect(
        'Círculo de Poder (+1 CD magias arcanas)',
        'systems/tormenta20/icons/magias/runa-de-protecao.webp',
        'Ative para aplicar +1 na CD de magias arcanas.',
        [addCh('system.attributes.cd', 1)],
        { disabled: true }
      )
    }),
    construcao('Linhas Místicas', {
      page: 320, categoria: 'Misticismo', custoLO: 25,
      img: 'systems/tormenta20/icons/magias/deflagracao-de-mana.webp',
      resumo: 'Recuperação de PM aumenta em +1/nível',
      description: 'Você acessa linhas de energia que cruzam a terra e as canaliza para seu domínio, mantendo um fluxo constante de poder mágico. Sempre que você descansa, sua recuperação de pontos de mana aumenta em +1 por nível.'
    })
  );

  // =========================================================================
  // 2. UNIDADES MILITARES (7 — Tabela 4-11, livro p. 323; PDF p. 325)
  // =========================================================================
  entries.push(
    unidade('Camponeses', {
      page: 323, construcaoReq: '—',
      custoLO: 1, custoTexto: 'Convocar camponeses (1 LO gera 1d6 unidades)',
      manutencao: '—', poder: '1/2', deslocamento: '9m', defesa: '10', dano: '1d6',
      img: 'systems/tormenta20/icons/itens/gerais/andrajos-de-aldeao.webp',
      observacao: 'Veja a ação convocar camponeses: ficam disponíveis até o fim do turno e reduzem a popularidade em uma categoria.'
    }),
    unidade('Milícia', {
      page: 323, construcaoReq: 'Campo de treinamento',
      custoLO: 1, custoTexto: '1 LO',
      manutencao: '0,25 LO', poder: '1', deslocamento: '9m', defesa: '16', dano: '1d8+1',
      img: 'systems/tormenta20/icons/itens/gerais/insignia-milicia.webp'
    }),
    unidade('Bandidos', {
      page: 323, construcaoReq: 'Esconderijo',
      custoLO: 2, custoTexto: '2 LO',
      manutencao: '0,5 LO', poder: '1', deslocamento: '9m', defesa: '15', dano: '2d6',
      img: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp'
    }),
    unidade('Guardas', {
      page: 323, construcaoReq: 'Torre de guarnição',
      custoLO: 2, custoTexto: '2 LO',
      manutencao: '0,5 LO', poder: '2', deslocamento: '6m', defesa: '19', dano: '1d8+2',
      img: 'systems/tormenta20/icons/itens/gerais/insignia-do-exercito.webp'
    }),
    unidade('Arqueiros', {
      page: 323, construcaoReq: 'Pista de arquearia',
      custoLO: 2, custoTexto: '2 LO',
      manutencao: '0,5 LO', poder: '2', deslocamento: '9m', defesa: '15', dano: '1d8',
      img: 'systems/tormenta20/icons/itens/equipamentos/flechas.webp',
      observacao: 'Podem causar dano a criaturas em alcance médio.'
    }),
    unidade('Cães de Guerra', {
      page: 323, construcaoReq: 'Canil',
      custoLO: 2, custoTexto: '2 LO',
      manutencao: '0,25 LO', poder: '2', deslocamento: '15m', defesa: '14', dano: '1d6+3',
      img: 'systems/tormenta20/icons/itens/gerais/lobo-das-cavernas.webp'
    }),
    unidade('Cavaleiros', {
      page: 323, construcaoReq: 'Pista de justa',
      custoLO: 6, custoTexto: '6 LO',
      manutencao: '1 LO', poder: '5', deslocamento: '12m', defesa: '24', dano: '1d8+3',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-montaria.webp',
      observacao: 'Se causarem dano na mesma rodada em que ficarem adjacentes ao alvo, causam +1d8 pontos de dano.'
    })
  );

  // =========================================================================
  // 3. TERRENOS (9 — Tabela 4-9, livro p. 316; PDF p. 318)
  // =========================================================================
  entries.push(
    terreno('Colinas', {
      page: 316, nivelMax: '5', potencialMagico: '5',
      img: 'systems/tormenta20/icons/magias/caminhos-da-natureza.webp',
      description: 'Terreno predominante de colinas onduladas, equilibrado entre potencial de desenvolvimento civil e energia mágica.'
    }),
    terreno('Deserto', {
      page: 316, nivelMax: '4', potencialMagico: '6',
      img: 'systems/tormenta20/icons/magias/colera-do-deus-sol.webp',
      description: 'Terreno árido predominante de dunas e ermos ressequidos, com alto potencial mágico e desenvolvimento populacional moderado.'
    }),
    terreno('Floresta', {
      page: 316, nivelMax: '4 (6*)', potencialMagico: '6',
      img: 'systems/tormenta20/icons/magias/controlar-plantas.webp',
      description: 'Terreno predominante tomado por árvores e vegetação densa. Pré-requisito para a construção Madeireira.',
      notas: '¹ Para raças que, a critério do mestre, sejam muito ligadas à natureza (como elfos, sílfides, dahllan...), o nível máximo é 6.'
    }),
    terreno('Montanha', {
      page: 316, nivelMax: '3', potencialMagico: '7',
      img: 'systems/tormenta20/icons/magias/terremoto.webp',
      description: 'Terreno escarpado e elevado de picos rochosos, de difícil povoamento, mas grande potencial mágico. Pré-requisito para a construção Mina.'
    }),
    terreno('Pântano', {
      page: 316, nivelMax: '3', potencialMagico: '7',
      img: 'systems/tormenta20/icons/magias/nevoa.webp',
      description: 'Terreno alagadiço e úmido, de baixo desenvolvimento populacional, mas elevado potencial mágico. Pré-requisito para a construção Poço de Piche.'
    }),
    terreno('Planície', {
      page: 316, nivelMax: '6', potencialMagico: '4',
      img: 'systems/tormenta20/icons/magias/controlar-clima.webp',
      description: 'Terreno plano e descampado, o mais propício ao crescimento populacional e econômico, embora com menor potencial mágico.'
    }),
    terreno('Subterrâneo', {
      page: 316, nivelMax: '2 (6*)', potencialMagico: '8',
      img: 'systems/tormenta20/icons/magias/escuridao.webp',
      description: 'Terreno de cavernas, galerias e túneis abaixo da superfície, com o maior potencial mágico dentre os terrenos. Pré-requisito para a construção Mina.',
      notas: '² Para raças que, a critério do mestre, sejam muito ligadas ao subterrâneo (como anões, trogs, medusas...) o nível máximo é 6.'
    }),
    terreno('Rio ou mar', {
      page: 316, nivelMax: '+1', potencialMagico: '—',
      img: 'systems/tormenta20/icons/poderes/concedidos-mares.webp',
      description: 'Modificador de terreno adicional para domínios banhados por rios navegáveis ou pelo mar. Soma +1 ao nível máximo do domínio.'
    }),
    terreno('Elemento místico', {
      page: 316, nivelMax: '—', potencialMagico: '+1',
      img: 'systems/tormenta20/icons/magias/visao-mistica.webp',
      description: 'Modificador de terreno adicional para locais marcados por fenômenos sobrenaturais. Soma +1 ao potencial mágico do domínio.',
      notas: '³ Como um cemitério de dragões, um bosque feérico…'
    })
  );

  // =========================================================================
  // 4. CORTES (4 — livro p. 315; PDF p. 317)
  // =========================================================================
  const conselheirosNota = '<strong>Conselheiros possíveis:</strong> bispo (Religião), capitão da guarda (Guerra), embaixador (Diplomacia), espião (Enganação), falcoeiro (Sobrevivência), magistrado (Investigação), mago da corte (Misticismo), menestrel (Atuação) e senescal (Nobreza). Cada conselheiro permite fazer testes dessa perícia como se fosse treinado, apenas para ações de domínio.';

  entries.push(
    corte('Inexistente', {
      page: 315, manutencaoLO: 0,
      modificadores: '–2 em ações de domínio',
      img: 'systems/tormenta20/icons/itens/gerais/farrapos-de-ermitao.webp',
      description: 'Você governa o domínio de maneira improvisada, seja nos fundos de uma taverna, seja dentro de uma carroça. Conta com a ajuda de amigos ou, no máximo, servos pagos do seu próprio bolso.',
      changes: [addCh('system.modificadores.pericias.geral', -2)]
    }),
    corte('Pobre', {
      page: 315, manutencaoLO: 1,
      modificadores: 'Sem modificadores',
      img: 'systems/tormenta20/icons/itens/gerais/traje-de-viajante.webp',
      description: 'Base de operações equivalente a um salão, com alguns servos, como criado, cozinheiro e escriba.'
    }),
    corte('Comum', {
      page: 315, manutencaoLO: 3,
      modificadores: 'Fornece 1 conselheiro',
      img: 'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
      description: 'A corte possui uma estrutura completa, com salas de audiência, escritórios e diversos servos, incluindo músicos, tutores e caçadores. Pode sediar reuniões, cerimônias e eventualmente bailes. Os agentes e criados do regente são conhecidos pelo povo, e as pessoas comuns interagem mais com eles do que com o próprio regente em questões do dia a dia.',
      extra: conselheirosNota
    }),
    corte('Rica', {
      page: 315, manutencaoLO: 5,
      modificadores: 'Fornece 3 conselheiros e 1 ação de domínio extra por turno',
      img: 'systems/tormenta20/icons/itens/itens-magicos/couraca-do-comando.webp',
      description: 'Mais do que uma única sede, a corte é uma rede de prédios espalhados pelo domínio, com um exército de servos e sua própria burocracia. O povo trata os membros da corte como figuras de autoridade e interage com o regente apenas em situações extraordinárias.',
      extra: conselheirosNota
    })
  );

  // =========================================================================
  // 5. POPULARIDADES (5 — livro pp. 315–316; PDF pp. 317–318)
  // =========================================================================
  entries.push(
    popularidade('Adorado', {
      page: 315, modificador: '+2 em ações de domínio',
      img: 'systems/tormenta20/icons/magias/aparencia-perfeita.webp',
      description: 'Você é amado por seus súditos. Quando você caminha pelas ruas, as pessoas gritam seu nome e lhe presenteiam com bolos.',
      changes: [addCh('system.modificadores.pericias.geral', 2)]
    }),
    popularidade('Popular', {
      page: 315, modificador: '+1 em ações de domínio',
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp',
      description: 'O povo tem grande apreço por você. Quando você caminha pelas ruas, as pessoas o cumprimentam com afeto e deferência.',
      changes: [addCh('system.modificadores.pericias.geral', 1)]
    }),
    popularidade('Tolerado', {
      page: 315, modificador: 'Sem modificador',
      img: 'systems/tormenta20/icons/poderes/concedidos-paz.webp',
      description: 'Os habitantes do domínio o tratam com o respeito devido. Quando você caminha pelas ruas, alguns agradecem pela última obra pública, enquanto outros reclamam dos impostos.'
    }),
    popularidade('Impopular', {
      page: 316, modificador: '–2 em ações de domínio',
      img: 'systems/tormenta20/icons/magias/perdicao.webp',
      description: 'As pessoas cumprem seus decretos de má vontade e fazem piadas com seu nome. Ao caminhar pelas ruas, você recebe reclamações e olhares descontentes.',
      changes: [addCh('system.modificadores.pericias.geral', -2)]
    }),
    popularidade('Odiado', {
      page: 316, modificador: '–5 em ações de domínio',
      img: 'systems/tormenta20/icons/magias/amedrontar.webp',
      description: 'O povo considera-o um tolo, um tirano ou ambos. Caminhar pelas ruas não é boa ideia, pois as pessoas o xingarão e arremessarão ovos podres em você. Se a popularidade baixar para menos do que odiado, uma revolta ocorre (veja a p. 327).',
      changes: [addCh('system.modificadores.pericias.geral', -5)]
    })
  );

  return entries;
}

module.exports = () => buildEntries();
