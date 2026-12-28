#!/usr/bin/env node
/**
 * Distinções (Parte 1 de 2) declarativas v3.3.3 — PUB-DEUSES-DE-ARTON
 * Tormenta 20 — Deuses de Arton (JdA)
 * Capítulo 2: Distinções (PDF pp. 72–109; livro pp. 70–107)
 *
 * Cobre as primeiras 12 Distinções (12 Distinções + 12 Marcas + 73 poderes = 97 itens):
 *  1. Bufão de Hyninn (pp. 70–72) — 5 poderes
 *  2. Cavaleiro da Luz (pp. 73–75) — 5 poderes
 *  3. Cavaleiro de Khalmyr (pp. 76–78) — 5 poderes
 *  4. Colecionador Monstruoso (pp. 79–81) — 5 poderes
 *  5. Dançarina de Marah (pp. 82–84) — 5 poderes
 *  6. Detetive de Tanna-Toh (pp. 85–87) — 5 poderes
 *  7. Exegeta do Akzath (pp. 88–91) — 2 poderes-base + 16 conceitos independentes (8 Círculo Externo + 8 Círculo Interno)
 *  8. Forjador Litúrgico (pp. 92–94) — 5 poderes
 *  9. Guardião da Realidade (pp. 95–97) — 5 poderes
 * 10. Herói Henshin (pp. 98–101) — 5 poderes
 * 11. Improvisador de Lena (pp. 102–104) — 5 poderes
 * 12. Inquisidor de Wynna (pp. 105–107) — 5 poderes
 *
 * Gate D15 / Regra 25:
 *  - Cada Distinção gera um item `Distinção: <Nome>` (subtipo 'geral', effects: [], distMeta.marcaNome)
 *  - Cada Marca gera um item independente `Marca da Distinção: <Nome Único>` (subtipo 'distincao', com todos os ActiveEffects)
 *  - Cada poder exclusivo fica em `['Geral', 'Distinção', '<Nome da Distinção>']`
 */

const { makePowerEntry, buildActiveEffect, deityIcon, ICONS, safeIcon } = require('./helpers');
const { detId } = require('../lib/v3-pack-writer');

function akzathLink(name) {
  const id = detId(`PUB-DEUSES-DE-ARTON:item:poder:${name}`);
  return `@UUID[Compendium.compendios-para-t20.pub-deuses-art-poderes.Item.${id}]{${name}}`;
}

// Ícones .webp verificados em scripts/valid-system-icons.json (zero icons/svg/)
const P = {
  // Gerais / Itens
  alaudeElfico: 'systems/tormenta20/icons/itens/gerais/alaude-elfico.webp',
  alaudeEletrico: 'systems/tormenta20/icons/itens/itens-magicos/alaude-eletrico.webp',
  chapeuDisfarce: 'systems/tormenta20/icons/itens/itens-magicos/chapeu-do-disfarse.webp',
  marteloDoherimm: 'systems/tormenta20/icons/itens/itens-magicos/martelo-de-doherimm.webp',
  armaduraLuz: 'systems/tormenta20/icons/itens/itens-magicos/armadura-da-luz.webp',
  escudoLeao: 'systems/tormenta20/icons/itens/itens-magicos/escudo-do-leao.webp',
  coroa: 'systems/tormenta20/icons/itens/itens-magicos/coroa.webp',
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  // Magias
  saltoDimensional: 'systems/tormenta20/icons/magias/salto-dimensional.webp',
  detectarAmeacas: 'systems/tormenta20/icons/magias/detectar-ameacas.webp',
  dissiparMagia: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
  controlarTempo: 'systems/tormenta20/icons/magias/controlar-tempo.webp',
  protecaoContraMagia: 'systems/tormenta20/icons/magias/protecao-contra-magia.webp',
  protecaoDivina: 'systems/tormenta20/icons/magias/protecao-divina.webp',
  campoAntimagia: 'systems/tormenta20/icons/magias/campo-antimagia.webp',
  // Poderes — Combatentes
  codigoHonra: 'systems/tormenta20/icons/poderes/classes/combatentes/codigo-honra.webp',
  cavaleiroMontaria: 'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-montaria.webp',
  bencaoMontaria: 'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-montaria.webp',
  bencaoEgide: 'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-egide.webp',
  golpeDivino: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-divino.webp',
  vingadorSagrado: 'systems/tormenta20/icons/poderes/classes/combatentes/vingador-sagrado.webp',
  auraSagrada: 'systems/tormenta20/icons/poderes/classes/combatentes/aura-sagrada.webp',
  // Poderes — Conjuradores
  devotoC: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-c.webp',
  maoDivindade: 'systems/tormenta20/icons/poderes/classes/conjuradores/mao-divindade.webp',
  // Poderes — Especialistas
  artistaCompleto: 'systems/tormenta20/icons/poderes/classes/especialistas/artista-completo.webp',
  engenhoca: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhoca.webp',
  engenhosidade: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhosidade.webp',
  fabricarMagico: 'systems/tormenta20/icons/poderes/classes/especialistas/fabricar-item-magico.webp',
  fabricarSuperior: 'systems/tormenta20/icons/poderes/classes/especialistas/fabricar-item-superior.webp',
  encontrarFraqueza: 'systems/tormenta20/icons/poderes/classes/especialistas/encontrar-fraqueza.webp',
  olhoDragao: 'systems/tormenta20/icons/poderes/classes/especialistas/olho-do-dragao.webp',
  pessoaCerta: 'systems/tormenta20/icons/poderes/classes/especialistas/pessoa-certa-para-trabalho.webp',
  realeza: 'systems/tormenta20/icons/poderes/classes/especialistas/realeza.webp',
  gritarOrdens: 'systems/tormenta20/icons/poderes/classes/especialistas/gritar-ordens.webp',
  inspiracao: 'systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp',
  sorteLouco: 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp',
  ecletico: 'systems/tormenta20/icons/poderes/classes/especialistas/ecletico.webp',
  orgulho: 'systems/tormenta20/icons/poderes/classes/especialistas/orgulho.webp',
  obraPrima: 'systems/tormenta20/icons/poderes/classes/especialistas/obra-prima.webp',
  // Poderes — Ameaças
  forma: 'systems/tormenta20/icons/poderes/ameacas/forma.webp',
  garras: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  dilacerar: 'systems/tormenta20/icons/poderes/ameacas/dilacerar.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  resistenciaMagia: 'systems/tormenta20/icons/poderes/ameacas/resistencia-magia.webp'
};

function effOn(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img: safeIcon(img),
    transfer: true,
    disabled: false,
    description,
    origin: name,
    changes
  });
}

function effOff(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img: safeIcon(img),
    transfer: true,
    disabled: true,
    description,
    origin: name,
    changes
  });
}

function distSummary(nome, { page, img = ICONS.coroa, lore, admissao, marcaNome, poderes = [], extras = '' }) {
  const fullMarcaNome = marcaNome.startsWith('Marca da Distinção: ')
    ? marcaNome
    : `Marca da Distinção: ${marcaNome}`;
  const poderesList = poderes.length
    ? `<h3>Poderes da Distinção</h3><ul>${poderes.map((p) => `<li>${p}</li>`).join('')}</ul>`
    : '';
  const html = [
    lore ? (lore.startsWith('<') ? lore : `<p>${lore}</p>`) : '',
    '<h3>Admissão</h3>',
    admissao.startsWith('<') ? admissao : `<p>${admissao}</p>`,
    extras,
    poderesList
  ].filter(Boolean).join('');

  const entry = makePowerEntry({
    name: `Distinção: ${nome}`,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    description: html,
    img: safeIcon(img),
    page,
    tags: ['Distinção'],
    folderPath: ['Geral', 'Geral', 'Distinções']
  });
  entry.distMeta = { marcaNome: fullMarcaNome };
  return entry;
}

function distMarca(distincao, marcaNome, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  img = ICONS.coroa,
  effects = []
}) {
  const fullMarcaNome = marcaNome.startsWith('Marca da Distinção: ')
    ? marcaNome
    : `Marca da Distinção: ${marcaNome}`;
  return makePowerEntry({
    name: fullMarcaNome,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao,
    custo,
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    img: safeIcon(img),
    page,
    tags: ['Distinção', 'Marca da Distinção', distincao],
    folderPath: ['Geral', 'Distinção', 'Marcas'],
    effects
  });
}

function distPower(distincao, name, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  magico = false,
  extraTags = [],
  img = ICONS.coroa,
  effects = []
}) {
  const baseDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${baseDesc}<p><em>Efeito mágico.</em></p>` : baseDesc;
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img: safeIcon(img),
    page,
    tags: ['Distinção', distincao, ...extraTags],
    folderPath: ['Geral', 'Distinção', distincao],
    effects
  });
}

function buildDistincoes1() {
  return [
    // =========================================================================
    // 1. BUFÃO DE HYNINN (pp. 70–72)
    // =========================================================================
    distSummary('Bufão de Hyninn', {
      page: 70,
      img: deityIcon('Hyninn'),
      marcaNome: 'Chapéu do Bobo',
      lore: '<p><em>“O que é um pontinho vermelho caindo em Tamu-ra?”</em></p><p>Na corte divina do Panteão, Hyninn zomba dos demais deuses e os manipula conforme seus caprichos — assim como seu bufão em Arton, que encara a realidade como uma grande comédia cósmica. Devoto do Deus dos Ladrões, mas também tocado pela influência de Nimb, o bufão de Hyninn ri de dragões, tragédias, da vida e da morte, usando suas cabriolas de bobo como rituais irreverentes capazes de produzir efeitos mágicos variados.</p>',
      admissao: '<p>O candidato deve ser devoto de Hyninn e ter trabalhado como bobo da corte para um nobre específico por um mês, falando as verdades dolorosas que nenhum senhor gosta de ouvir — não basta se apresentar em tavernas, feiras ou viajar de castelo em castelo.</p><p>Depois, deve pregar três “peças” crescentes em complexidade e perigo contra três vítimas diferentes (criaturas inteligentes e não monstruosas): a primeira deve causar ferimento sério ou prejuízo econômico significativo; a segunda, uma perda irremediável (separação, expulsão de uma ordem, transformação permanente etc.); a terceira, custar a vida da vítima. Em todas as três, o candidato deve fazer alguém que não seja ele mesmo nem a vítima rir.</p>',
      poderes: ['Cabriolas de Bobo', 'Arremedar', 'Piada Mortal', 'Quem Ri Por Último…', 'Rir de Tudo']
    }),
    distMarca('Bufão de Hyninn', 'Chapéu do Bobo', {
      page: 71,
      img: P.chapeuDisfarce,
      description: '<p><em>Um bobo da corte precisa parecer berrante, chamativo e inerentemente engraçado.</em></p><p>Você recebe um gorro com guizos, um item de vestuário que não ocupa espaços nem conta em seu limite de itens vestidos. Ele permite usar Músicas de Bardo sem precisar empunhar um instrumento musical e fornece +2 em Atuação e Enganação, mas impõe –2 em Diplomacia e Intimidação e só funciona com você.</p>',
      effects: [
        effOn(
          'Chapéu do Bobo (+2 Atu/Eng, –2 Dip/Int)',
          P.chapeuDisfarce,
          '+2 em Atuação e Enganação, –2 em Diplomacia e Intimidação.',
          [
            { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '-2' }
          ]
        )
      ]
    }),
    distPower('Bufão de Hyninn', 'Cabriolas de Bobo', {
      page: 71,
      img: P.sorteLouco,
      requisitos: 'devoto de Hyninn, treinado em Acrobacia e Atuação.',
      description: '<p><em>O bufão de Hyninn deve ser capaz de entreter os mais diversos públicos.</em></p><p>Escolha duas cabriolas (veja o quadro). Uma vez feita, essa escolha não pode ser mudada. A cada outro poder da distinção você pode escolher uma nova cabriola.</p><h3>Cabriolas de Bobo</h3><p>Cambalhotas, brincadeiras e bobagens em geral empregadas para gerar efeitos mágicos. Cabriolas contam como Música de Bardo e seguem suas regras (<em>Tormenta20</em>, p. 45). <em>Efeito mágico.</em></p><ul><li><strong>Deboche Mágico.</strong> Escolha uma criatura no alcance e faça um teste de Atuação. Até o fim da cena, na próxima vez que usar uma habilidade mágica, a criatura deve passar em um teste de Vontade (CD igual ao resultado do seu teste de Atuação). Se falhar, a habilidade não funciona e quaisquer custos pagos são perdidos. <em>Mental.</em></li><li><strong>Humor Macabro.</strong> Escolha uma criatura no alcance. Até o fim da cena, na próxima vez que você ou um aliado causar dano a essa criatura, outra criatura pode fazer um ataque corpo a corpo contra ela como uma reação.</li><li><strong>Humor Macabro em Massa.</strong> Como Humor Macabro, mas afeta cada criatura a sua escolha no alcance. <em>Pré-requisito:</em> Humor Macabro.</li><li><strong>Imitação Irritante.</strong> Faça um teste de Atuação oposto ao teste de Vontade de uma criatura no alcance. Se você vencer, até o início do seu próximo turno o alvo sofre uma penalidade de –5 em quaisquer testes de perícia que já tenha usado nessa cena. <em>Mental.</em></li><li><strong>Passo Hilariante.</strong> Faça um teste de Atuação oposto ao teste de Vontade de uma criatura no alcance. Se você vencer, ela fica pasma por 1 rodada (apenas uma vez por cena) e vulnerável por 1d4+1 rodadas. Se você perder, ela fica vulnerável por 1 rodada.</li><li><strong>Passo Hilariante em Massa.</strong> Como Passo Hilariante, mas afeta cada criatura a sua escolha no alcance. <em>Pré-requisito:</em> Passo Hilariante.</li><li><strong>Pirueta Desajeitada.</strong> Faça um teste de Atuação oposto pelo teste de Vontade de cada criatura a sua escolha no alcance. Alvos que percam ficam enredados (nos próprios pés) por 1d4+1 rodadas e caídos. Alvos que passem ficam enredados por 1 rodada. <em>Movimento.</em></li><li><strong>Rir da Desgraça Alheia.</strong> Faça um teste de Atuação oposto ao teste de Vontade de uma criatura no alcance. Se você vencer, até o fim da cena, sempre que ela falhar em um teste de perícia, sofre uma penalidade cumulativa de –1 nessa perícia até o fim da cena (limitada por seu total de poderes da distinção). <em>Mental.</em></li></ul>',
      magico: true
    }),
    distPower('Bufão de Hyninn', 'Arremedar', {
      page: 72,
      execucao: 'reaction',
      custo: 0,
      img: P.artistaCompleto,
      requisitos: 'Cabriolas de Bobo.',
      description: '<p><em>O bufão sabe ridicularizar seus inimigos a ponto de condená-los ao fracasso.</em></p><p>Uma vez por rodada, quando uma criatura em alcance curto que você possa ver faz um teste de perícia, você pode imitá-la da forma mais ridícula possível. Faça um teste de Atuação para ajudar, mas em vez de fornecer um bônus, você impõe uma penalidade ao teste da criatura.</p>'
    }),
    distPower('Bufão de Hyninn', 'Piada Mortal', {
      page: 72,
      execucao: 'full',
      custo: 6,
      img: P.alaudeEletrico,
      extraTags: ['Mental'],
      requisitos: 'Cabriolas de Bobo, Canção Assustadora.',
      description: '<p><em>“Um deheoni, um ahleniense e um sambur entram numa taverna…”</em></p><p>Você pode gastar uma ação completa e 6 PM para contar uma piada tão hilária que o resto da vida parece perder o sentido. Faça um teste de Atuação oposto pela Vontade de uma criatura inteligente (Int –3 ou maior) em alcance curto. Se você vencer, a criatura deve gastar sua próxima ação padrão para atacar a si mesma da maneira mais eficiente possível. Uma criatura só pode ser alvo deste poder uma vez por cena. <em>Mental.</em></p>'
    }),
    distPower('Bufão de Hyninn', 'Quem Ri Por Último…', {
      page: 72,
      img: deityIcon('Hyninn'),
      requisitos: 'Cabriolas de Bobo.',
      description: '<p><em>…ri melhor.</em></p><p>Enquanto você for o último na ordem de iniciativa, você recebe +1 em testes de perícia e na CD de suas habilidades contra criaturas que já tenham agido na rodada. Esses bônus aumentam em +1 para cada dois outros poderes da distinção que você possui.</p>',
      effects: [
        effOff(
          'Quem Ri Por Último… (+1 CD)',
          deityIcon('Hyninn'),
          'Ative enquanto for o último na ordem de iniciativa contra criaturas que já agiram (+1 em perícias e na CD; +1 a cada 2 outros poderes da distinção).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower('Bufão de Hyninn', 'Rir de Tudo', {
      page: 72,
      execucao: 'reaction',
      custo: 3,
      img: P.inspiracao,
      requisitos: 'Arremedar.',
      description: '<p><em>Um bufão consegue achar graça de tudo, mesmo da própria desgraça.</em></p><p>Uma vez por cena, quando fizer um teste de resistência contra uma habilidade de um inimigo, você pode gastar 3 PM para usar Atuação no lugar da perícia apropriada. Se fizer isso e passar no teste, você reverte o efeito: qualquer dano ou perda de vida se torna pontos de vida temporários (que desaparecem ao fim da cena) e qualquer penalidade numérica se torna um bônus equivalente até o fim da cena.</p>'
    }),

    // =========================================================================
    // 2. CAVALEIRO DA LUZ (pp. 73–75)
    // =========================================================================
    distSummary('Cavaleiro da Luz', {
      page: 73,
      img: P.armaduraLuz,
      marcaNome: 'Etiqueta da Ordem da Luz',
      lore: '<p><em>“A justiça continua linda.”</em></p><p>A Ordem da Luz é a mais notória ordem de cavalaria de Arton, ligada à aristocracia de Bielefeld e reerguida por heróis como Alenn Toren Greenfeld e Orion Drake. Especialistas em armaduras pesadas, armas tradicionais e montaria, os cavaleiros da Luz personificam um ideal elevado de nobreza, humildade, piedade e honra, seguindo a Norma de Khalmyr como guia geral.</p>',
      admissao: '<p>O meio tradicional é servir cerca de uma década como escudeiro de um cavaleiro da Ordem a partir dos 8 anos. Aventureiros adultos devem se apresentar no Castelo da Luz, em Norm (Bielefeld), conseguir o apadrinhamento de um cavaleiro da Luz de boa reputação, saber usar armadura pesada, armas tradicionais de cavalaria e cavalgar, e não ser devotos de deuses “desonrados” ou traiçoeiros (ou ao menos esconder isso).</p><p>Em seguida, o candidato deve provar sua honra conforme a exigência do padrinho e vencer um cavaleiro experiente em um duelo não letal. Aprovado, passa pela cerimônia solene de sagração à cavalaria e introdução à Ordem da Luz, recebendo o título de <em>sir</em> ou <em>dame</em>.</p>',
      extras: '<h3>A Cerimônia de Sagração</h3><p>De joelhos, o candidato jura defender a vida por Lena, ter coragem e esperança por Thyatis, ser piedoso e humilde por Marah, ser sábio por Tanna-Toh, vigilante por Azgher, e proteger os fracos, obedecer ao Rei (ou Rainha), ser honesto e justo por Khalmyr. Ao erguer-se como <em>sir</em> ou <em>dame</em>, recita: <em>“Ofereço minha honra e minha vontade à Luz”</em>, abraçando irmandade acima de qualquer brasão e obediência acima de qualquer propósito.</p>',
      poderes: ['Ataque Subjugante', 'Alazão Impressionante', 'Alcunha', 'Armadura da Integridade', 'Chamado às Armas']
    }),
    distMarca('Cavaleiro da Luz', 'Etiqueta da Ordem da Luz', {
      page: 75,
      img: P.codigoHonra,
      description: '<p><em>Um cavaleiro da Luz é treinado tanto em enfrentar o mal quanto em lidar com a nobreza.</em></p><p>Você segue tanto o Código de Honra da classe cavaleiro quanto as Obrigações &amp; Restrições de Khalmyr. Contudo, soma seu Carisma em Guerra e Nobreza, e consegue hospedagem confortável e informações em qualquer lugar afiliado à Ordem da Luz.</p>',
      effects: [
        effOn(
          'Etiqueta da Ordem da Luz (+Car em Guerra e Nobreza)',
          P.codigoHonra,
          'Soma seu Carisma em Guerra e Nobreza.',
          [
            { key: 'system.pericias.guer.outros', mode: 2, value: '@car' },
            { key: 'system.pericias.nobr.outros', mode: 2, value: '@car' }
          ]
        )
      ]
    }),
    distPower('Cavaleiro da Luz', 'Ataque Subjugante', {
      page: 75,
      execucao: 'free',
      custo: 2,
      img: P.espadaLonga,
      requisitos: 'treinado em Luta, Car 1.',
      description: '<p><em>O golpe do cavaleiro da Luz faz seus inimigos se ajoelharem.</em></p><p>Quando faz um ataque com uma arma corpo a corpo, você pode gastar 2 PM para desferir um golpe subjugante. Você soma seu Carisma no teste de ataque e +1d8 na rolagem de dano (se já soma seu Carisma no ataque, em vez disso recebe +2 no teste). Se causar dano, deixa o alvo vulnerável.</p>'
    }),
    distPower('Cavaleiro da Luz', 'Alazão Impressionante', {
      page: 75,
      img: P.cavaleiroMontaria,
      requisitos: 'treinado em Cavalgar, Ataque Subjugante.',
      description: '<p><em>A montaria de um cavaleiro é um sinal de seu compromisso com a justiça.</em></p><p>Você recebe um cavalo de guerra parceiro veterano. Caso já possua uma montaria fornecida por outra habilidade, em vez disso essa montaria se torna também um parceiro ajudante iniciante. Caso perca sua montaria, você pode receber outra visitando o Castelo da Luz.</p>'
    }),
    distPower('Cavaleiro da Luz', 'Alcunha', {
      page: 75,
      execucao: 'free',
      custo: 1,
      img: P.realeza,
      requisitos: 'Ataque Subjugante.',
      description: '<p><em>A alcunha de um cavaleiro abre portas e amedronta os corações dos inimigos.</em></p><p>Quando faz um teste de uma perícia baseada em Carisma, você pode gastar uma quantidade de PM limitada pelo total de poderes da distinção que possui. Para cada PM que gastar, recebe +2 no teste.</p>'
    }),
    distPower('Cavaleiro da Luz', 'Armadura da Integridade', {
      page: 75,
      execucao: 'move',
      custo: 3,
      img: P.armaduraLuz,
      requisitos: 'treinado em Diplomacia, Alcunha.',
      description: '<p><em>As armas dos inimigos fraquejam diante da honra do cavaleiro da Luz.</em></p><p>Na primeira rodada de um combate, você pode gastar uma ação de movimento e 3 PM para fazer um teste de Diplomacia. Para cada 10 pontos no resultado desse teste, seus inimigos em alcance médio sofrem –1 em rolagens de dano até o fim da cena ou até você ficar inconsciente.</p>'
    }),
    distPower('Cavaleiro da Luz', 'Chamado às Armas', {
      page: 75,
      execucao: 'move',
      custo: 3,
      img: P.comandar,
      requisitos: 'Comandar, quatro outros poderes de cavaleiro da Luz.',
      description: '<p><em>A ordem de um cavaleiro da Luz é irrecusável, até para seus aliados.</em></p><p>Uma vez por rodada, você pode gastar uma ação de movimento e 3 PM para encorajar seus companheiros. Até o início do seu próximo turno, você e seus aliados em alcance curto que fizerem uma ação agredir podem fazer um ataque adicional.</p>'
    }),

    // =========================================================================
    // 3. CAVALEIRO DE KHALMYR (pp. 76–78)
    // =========================================================================
    distSummary('Cavaleiro de Khalmyr', {
      page: 76,
      img: deityIcon('Khalmyr'),
      marcaNome: 'Seguir a Norma',
      lore: '<p><em>Ordem irmã da Ordem da Luz, humilde, monástica e austera.</em></p><p>Fundada por Thallen Kholdenn Devendeer há 130 anos no Mosteiro de Khalmyr, a Ordem de Khalmyr exige renúncia a títulos, riquezas e confortos mundanos. Todos os membros são sacerdotes ordenados tratados como “Irmão” ou “Irmã”, guiados rigidamente pela Norma para proteger inocentes e expor injustiças.</p>',
      admissao: '<p>O candidato deve viajar às Montanhas Lannestul (próximo à aldeia de Willen), chegar ao Mosteiro de Khalmyr e apresentar-se a um Líder de Destacamento para passar por testes morais, meditativos ou físicos. Se rejeitado, não pode tentar com outro Destacamento.</p><p>Aprovado, recebe um mês de instrução em combate e teologia e a Primeira Bênção: abre mão de sobrenome, títulos e posses que não caibam em seu cavalo, recebendo armadura pesada, robe monástico, escudo, espada e cavalo. Parte então em peregrinação de um ano combatendo o mal. Ao retornar, enfrenta o julgamento da Alta Cúpula, recebe a Segunda Bênção, banha-se em água gelada e medita por um dia e uma noite antes da sagração.</p>',
      extras: '<h3>A Cerimônia de Sagração</h3><p>No pátio central do Mosteiro, um membro da Alta Cúpula adverte que Arton rejeitará o candidato e que Khalmyr exigirá força, resiliência, humildade, pobreza, obediência e austeridade sem nada oferecer. Diante da aceitação, toca-lhe o coração e depois a cabeça com a espada, proclamando: <em>“Eu te recebo na Ordem de Khalmyr. Ergue-te, Irmão/Irmã. Tua vida seja tua espada e tua espada seja tua vida.”</em></p>',
      poderes: ['Vitória da Ordem', 'Campeão Abnegado', 'Corcel Santificado', 'Graça de Khalmyr', 'Manto da Justiça']
    }),
    distMarca('Cavaleiro de Khalmyr', 'Seguir a Norma', {
      page: 78,
      img: P.codigoHonra,
      description: '<p><em>Seguir a Norma tira parte da liberdade do cavaleiro, mas fortalece seu espírito.</em></p><p>Você segue o Código da Norma (veja abaixo) e recebe +2 em Fortitude e Vontade.</p><h3>Código da Norma</h3><p>Um cavaleiro de Khalmyr deve sempre manter sua palavra e nunca pode mentir, trapacear, roubar ou recusar o pedido de ajuda de um inocente. Também é proibido de possuir qualquer título (como a habilidade de cavaleiro e nobre), itens mágicos criados por não devotos de Khalmyr e qualquer objeto fora aquilo que for capaz de carregar consigo ou em sua montaria. Além disso, também não é permitido fixar residência por mais de 30 dias em uma comunidade (cidade, vila, aldeia…), não podendo receber benefícios de estruturas (como bases e domínios). Se violar o código, você perde todos os seus PM e só pode recuperá-los a partir do próximo dia.</p>',
      effects: [
        effOn(
          'Seguir a Norma (+2 Fortitude e Vontade)',
          P.codigoHonra,
          '+2 em Fortitude e Vontade.',
          [
            { key: 'system.pericias.fort.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower('Cavaleiro de Khalmyr', 'Vitória da Ordem', {
      page: 78,
      execucao: 'free',
      custo: 2,
      img: deityIcon('Khalmyr'),
      requisitos: 'devoto de Khalmyr, treinado em Luta.',
      description: '<p><em>O desejo de derrotar os ímpios se manifesta na arma do cavaleiro de Khalmyr.</em></p><p>Quando faz um ataque corpo a corpo, você pode gastar 2 PM para concentrar sua fé em seu golpe. Você soma sua Sabedoria no teste de ataque (se já faz isso, em vez disso recebe +2 no teste de ataque) e +1d8 na rolagem de dano.</p>'
    }),
    distPower('Cavaleiro de Khalmyr', 'Campeão Abnegado', {
      page: 78,
      img: P.vingadorSagrado,
      requisitos: 'Ao Sabor do Destino, Vitória da Ordem.',
      description: '<p><em>Quanto maior a humildade, maior a força.</em></p><p>Os bônus concedidos por <em>Ao Sabor do Destino</em> são dobrados. Além disso, você pode usar itens litúrgicos fabricados por devotos de Khalmyr sem perder os benefícios do poder.</p>'
    }),
    distPower('Cavaleiro de Khalmyr', 'Corcel Santificado', {
      page: 78,
      img: P.bencaoMontaria,
      requisitos: 'treinado em Cavalgar, Vitória da Ordem.',
      description: '<p><em>Montaria e cavaleiro são os únicos capazes de dividir o fardo pesado da Justiça.</em></p><p>Você recebe um cavalo de guerra parceiro veterano. Caso já possua uma montaria fornecida por outra habilidade, em vez disso essa montaria se torna também um parceiro guardião iniciante. Caso perca sua montaria, você pode receber outra visitando o Mosteiro de Khalmyr.</p>'
    }),
    distPower('Cavaleiro de Khalmyr', 'Graça de Khalmyr', {
      page: 78,
      execucao: 'reaction',
      custo: 1,
      img: P.bencaoEgide,
      requisitos: 'Sab 2, Vitória da Ordem.',
      description: '<p><em>A fé mantém o cavaleiro de pé, mesmo quando o mundo ao seu redor o faz querer desistir.</em></p><p>Quando faz um teste de resistência ou sofre um ataque, você pode gastar uma quantidade de PM a sua escolha (limitada pela sua Sabedoria). Para cada PM que gastar, recebe +2 no teste ou na Defesa contra esse ataque.</p>'
    }),
    distPower('Cavaleiro de Khalmyr', 'Manto da Justiça', {
      page: 78,
      execucao: 'action',
      custo: 3,
      img: P.auraSagrada,
      requisitos: 'Vitória da Ordem e dois outros poderes da distinção.',
      description: '<p><em>O cavaleiro é cercado por uma aura de convicção.</em></p><p>Você pode gastar 3 PM para projetar uma aura de ordem com 9m de raio e duração sustentada. Dentro da aura, você se torna imune a efeitos de medo e mentais, você e seus aliados recebem redução de dano igual à sua Sabedoria e inimigos que comecem seus turnos dentro da aura ficam enjoados por 1d6 rodadas (Vontade CD Sab evita e a criatura fica imune a esta habilidade por 1 dia).</p>',
      magico: true,
      effects: [
        effOff(
          'Manto da Justiça (RD = Sab)',
          P.auraSagrada,
          'Ative enquanto mantiver a aura sustentada de Manto da Justiça.',
          [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '@sab' }]
        )
      ]
    }),

    // =========================================================================
    // 4. COLECIONADOR MONSTRUOSO (pp. 79–81)
    // =========================================================================
    distSummary('Colecionador Monstruoso', {
      page: 79,
      img: deityIcon('Megalokk'),
      marcaNome: 'Através da Selvageria',
      lore: '<p><em>“Eu vou te enrolar, e te lamber, e te morder, ssssSSSss!”</em></p><p>O colecionador monstruoso é um druida de Megalokk que rejeita completamente a influência de Allihanna — ciclos naturais, harmonia e equilíbrio. Buscando conexão absoluta com as crias do Deus dos Monstros, caça e devora feras para absorver suas formas e capacidades em mutações grotescas e letais.</p>',
      admissao: '<p>Apenas druidas de Megalokk podem tentar se tornar colecionadores monstruosos. O candidato deve passar um mês vivendo como um monstro: comer apenas após matar em acessos de fúria, escolher sempre a presa mais desafiadora, recusar abrigo, resistir ao sono, não cooperar com ninguém e abandonar a autopreservação.</p><p>Após esse mês, deve escolher um monstro no mínimo tão poderoso quanto ele mesmo e, sozinho e sem equipamentos, caçá-lo, matá-lo e devorá-lo por inteiro. A partir de então, pode enfrentar novos monstros em grupo (desde que esteja presente e cause dano direto), mas ainda precisa devorar a maior parte do corpo de cada presa.</p>',
      poderes: ['Forma Monstruosa', 'Monstro Supremo', 'Predação Monstruosa', 'Selvageria Incontrolável', 'Vigor Monstruoso']
    }),
    distMarca('Colecionador Monstruoso', 'Através da Selvageria', {
      page: 80,
      img: P.garras,
      description: '<p><em>Você devorou as entranhas da selvageria.</em></p><p>Quando usa Forma Selvagem, seu tipo muda para monstro e você recebe +1 no multiplicador de crítico com armas naturais.</p>'
    }),
    distPower('Colecionador Monstruoso', 'Forma Monstruosa', {
      page: 80,
      execucao: 'free',
      custo: 0,
      img: P.forma,
      requisitos: 'Forma Selvagem, devoto de Megalokk.',
      description: '<p><em>Rejeitando totalmente Allihanna, o colecionador monstruoso se transforma em algo terrível.</em></p><p>Quando usa Forma Selvagem, você pode gastar PM adicionais (limitados pelo total de poderes da distinção que possui) para receber habilidades adicionais de criaturas que já devorou (veja o quadro) como parte de sua transformação.</p><h3>Transformação Monstruosa</h3><p>Para ter acesso a uma habilidade, você deve derrotar um monstro que a possua em sua ficha e se alimentar de seu corpo (a critério do mestre, habilidades parecidas atendem ao requisito). Os PM extras somam-se ao custo da Forma Selvagem:</p><ul><li><strong>Agarrar Aprimorado (+1 PM).</strong> Um de seus tipos de armas naturais (como “garras”) recebe +2 em testes para agarrar. Uma vez por rodada, quando acerta um ataque com essa arma, você pode gastar 1 PM para fazer a manobra agarrar com ela como ação livre contra a criatura atingida.</li><li><strong>Arma Natural Extra (+1 PM).</strong> Você recebe uma arma natural (dano 1d6 de corte, impacto ou perfuração a sua escolha, crítico ×2) adicional. Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com essa arma.</li><li><strong>Borrão de Tigre-de-Hyninn (+2 PM).</strong> Ataques contra você têm 25% de chance de falha. Você pode escolher esta habilidade uma segunda vez para aumentar a chance de falha para 50%.</li><li><strong>Brutalidade Incontida de Razza’kham (+1 PM).</strong> Sempre que rolar o resultado máximo em um dado de dano de uma arma natural, role um dado extra, repetindo até um limite de dados extras igual ao valor máximo do dado.</li><li><strong>Carapaça Espinhosa (+1 PM).</strong> Quando você sofre dano por um ataque corpo a corpo, o atacante sofre dano de perfuração igual a 1d6 + sua Constituição. Você pode escolher esta habilidade outras vezes para aumentar o dano em +1d6.</li><li><strong>Dilacerar (+1 PM).</strong> Se acertar dois ataques de garra em uma criatura na mesma rodada, você causa +2d8 pontos de dano de corte a ela.</li><li><strong>Meiose Glópica (+1 PM).</strong> Quando se transforma, você invoca 1d4+2 glops capangas em espaços desocupados em alcance curto. Você pode gastar uma ação de movimento para fazer os glops andarem (deslocamento normal e de escalada 6m) ou uma ação padrão para fazê-los causar dano a criaturas adjacentes (1d4 impacto mais 1d4 ácido cada). Os glops têm Defesa 10, 1 PV e falham automaticamente em qualquer teste de resistência ou oposto. Não contam no limite de parceiros e desaparecem quando morrem ou no fim da cena. Uma vez por rodada, quando sofre dano, você pode sacrificar um glop em alcance curto para reduzir o dano à metade.</li><li><strong>Órgão Elemental (+1 PM).</strong> Uma de suas armas naturais causa +1d6 pontos de dano de um tipo escolhido ao se transformar, entre ácido, eletricidade, fogo e frio. Você pode escolher esta habilidade outras vezes para armas diferentes.</li><li><strong>Regeneração (+1 PM).</strong> Uma vez por cena, você pode gastar 1 PM para receber Cura Acelerada 5. Termina quando tiver curado um total de 30 PV ou no fim da cena.</li><li><strong>Tentáculos (+1 PM).</strong> Uma de suas armas naturais é um tentáculo (dano de impacto) com +3m de alcance. Você pode escolher esta habilidade outras vezes para armas naturais diferentes.</li><li><strong>Veneno (+2 PM).</strong> Uma de suas armas naturais causa 1d12 de perda de vida por veneno. Você pode escolher esta habilidade outras vezes para armas naturais diferentes.</li></ul>',
      magico: true
    }),
    distPower('Colecionador Monstruoso', 'Monstro Supremo', {
      page: 80,
      img: P.auraAterradora,
      requisitos: 'Forma Selvagem Superior, ter usado Predação Monstruosa em um kaiju.',
      description: '<p><em>A fome do colecionador monstruoso não tem fim.</em></p><p>Quando usa Forma Selvagem Superior, você recebe o subtipo kaiju e ganha imunidade a efeitos de metabolismo e mentais, medo, metamorfose, paralisia e veneno, e seus ataques ignoram 20 pontos de RD.</p>'
    }),
    distPower('Colecionador Monstruoso', 'Predação Monstruosa', {
      page: 81,
      execucao: 'full',
      custo: 0,
      img: P.dilacerar,
      requisitos: 'Forma Monstruosa.',
      description: '<p><em>Sua voracidade não pode ser controlada.</em></p><p>Você pode gastar uma ação completa para devorar um monstro abatido. Se fizer isso, até o fim da aventura você recebe +10 PV e +1 em testes de ataque e rolagens de dano com armas naturais. Para cada outros dois poderes da distinção, você pode acumular esses efeitos uma vez.</p>',
      effects: [
        effOff(
          'Predação Monstruosa (+10 PV, +1 atk/dano nat.)',
          P.dilacerar,
          'Ative após devorar um monstro abatido (até o fim da aventura; acumula +1× a cada 2 outros poderes da distinção).',
          [
            { key: 'system.attributes.pv.bonus.total', mode: 2, value: '10' },
            { key: 'system.modificadores.ataque.cac', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.cac', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower('Colecionador Monstruoso', 'Selvageria Incontrolável', {
      page: 81,
      img: deityIcon('Megalokk'),
      requisitos: 'Vigor Monstruoso.',
      description: '<p><em>A fera em seu interior não será derrotada facilmente.</em></p><p>Enquanto está em Forma Selvagem, você não fica inconsciente por estar com 0 PV ou menos (mas ainda morre se chegar em um valor negativo igual à metade de seus PV máximos).</p>'
    }),
    distPower('Colecionador Monstruoso', 'Vigor Monstruoso', {
      page: 81,
      img: P.forma,
      requisitos: 'Forma Monstruosa.',
      description: '<p><em>Sua transformação é pura monstruosidade.</em></p><p>Quando usa Forma Selvagem, para cada 1 PM gasto nessa habilidade você recebe 3 PV temporários.</p>'
    }),

    // =========================================================================
    // 5. DANÇARINA DE MARAH (pp. 82–84)
    // =========================================================================
    distSummary('Dançarina de Marah', {
      page: 82,
      img: deityIcon('Marah'),
      marcaNome: 'Graça de Marah',
      lore: '<p><em>Personificações da graça, beleza, paixão e compaixão da Deusa da Paz.</em></p><p>As dançarinas de Marah transformam o próprio corpo em veículo do amor divino. Por trás da leveza, da sensualidade elegante e da alegria contagiante, ocultam disciplina marcial e condicionamento atlético rigorosíssimos — absorvendo a hostilidade do mundo e convertendo-a em vigor para pacificar conflitos sem jamais empunhar armas.</p>',
      admissao: '<p>A candidata (ou candidato) deve ser devota de Marah e apresentar-se a um convento de dançarinas — seja por convite de uma olheira ou iniciativa própria. Lá, enfrenta uma longa prova de dança improvisada em vários estilos, uma prova de cultura (arte e religião), uma sabatina sobre os preceitos de Marah e uma prova extenuante de resistência física sustentando posições difíceis.</p><p>Aprovada, vive reclusa no convento por uma estação inteira. Ao término, deve resolver um conflito significativo (disputa entre nobres, invasão etc.) apenas com uma apresentação de dança, e então retornar ao convento com uma coreografia autoral narrando o feito para avaliação final da banca.</p>',
      poderes: ['Transe Dançante', 'Contrapasso do Espírito', 'Dança Hipnótica', 'Êxtase da Dançarina', 'No Ritmo da Magia']
    }),
    distMarca('Dançarina de Marah', 'Graça de Marah', {
      page: 84,
      img: deityIcon('Marah'),
      description: '<p><em>Para a dançarina de Marah, a arte é uma linguagem universal.</em></p><p>Você soma sua Sabedoria em Atuação. Além disso, pode substituir testes de Diplomacia por testes de Atuação.</p>',
      effects: [
        effOn(
          'Graça de Marah (+Sab em Atuação)',
          deityIcon('Marah'),
          'Soma sua Sabedoria em Atuação.',
          [{ key: 'system.pericias.atua.outros', mode: 2, value: '@sab' }]
        )
      ]
    }),
    distPower('Dançarina de Marah', 'Transe Dançante', {
      page: 84,
      execucao: 'free',
      custo: 3,
      img: P.artistaCompleto,
      requisitos: 'Foco em Perícia (Atuação), dois poderes concedidos de Marah.',
      description: '<p><em>A beleza dos movimentos da dançarina de Marah transcende a realidade.</em></p><p>Você pode gastar 3 PM para entrar em um transe dançante que gera uma aura de 9m de raio. Para manter esse transe, em cada um dos seus turnos você precisa se deslocar pelo menos 6m, sem passar pelos mesmos quadrados. Você e seus aliados dentro da aura podem executar uma ação de movimento adicional por turno e recebem +2 em testes de resistência e na Defesa. Para cada dois outros poderes da distinção que você possui, esse bônus aumenta em +1.</p>',
      magico: true,
      effects: [
        effOff(
          'Transe Dançante (+2 Def e Resistências)',
          P.artistaCompleto,
          'Ative enquanto estiver em Transe Dançante (+1 adicional a cada 2 outros poderes da distinção).',
          [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
            { key: 'system.pericias.fort.outros', mode: 2, value: '2' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower('Dançarina de Marah', 'Contrapasso do Espírito', {
      page: 84,
      img: P.inspiracao,
      requisitos: 'Transe Dançante.',
      description: '<p><em>Mais do que entreter, a arte da dançarina de Marah guia os espíritos de seus aliados.</em></p><p>Enquanto estiver em Transe Dançante, no início de cada um dos seus turnos, você e seus aliados dentro da aura recebem uma quantidade de PV temporários igual a 5 + seu Carisma.</p>'
    }),
    distPower('Dançarina de Marah', 'Dança Hipnótica', {
      page: 84,
      img: P.alaudeElfico,
      requisitos: 'Êxtase da Dançarina, três poderes concedidos de Marah.',
      description: '<p><em>Os passos da dançarina induzem, incitam e movem de uma forma que não pode ser recusada.</em></p><p>Se estiver em Transe Dançante, no início de cada um dos seus turnos, a categoria de atitude de cada inimigo dentro da aura melhora em um passo (apenas uma vez por cena) e ele fica fascinado (Vontade CD Car evita os efeitos e a criatura fica imune a esta habilidade até o fim da cena).</p>'
    }),
    distPower('Dançarina de Marah', 'Êxtase da Dançarina', {
      page: 84,
      img: P.orgulho,
      requisitos: 'Transe Dançante.',
      description: '<p><em>Os passos da dançarina de Marah cativam até seus inimigos.</em></p><p>Enquanto estiver em Transe Dançante, você soma o bônus do seu Transe na CD dos testes de Vontade das suas habilidades contra criaturas dentro da aura.</p>'
    }),
    distPower('Dançarina de Marah', 'No Ritmo da Magia', {
      page: 84,
      img: P.saltoDimensional,
      requisitos: 'Transe Dançante.',
      description: '<p><em>Os passos da dançarina de Marah são carregados de magia.</em></p><p>Enquanto está em Transe Dançante, você pode lançar a magia <em>Salto Dimensional</em> (<em>Tormenta20</em>, p. 205). Caso aprenda essa magia, durante o Transe o custo dela diminui em –1 PM.</p>'
    }),

    // =========================================================================
    // 6. DETETIVE DE TANNA-TOH (pp. 85–87)
    // =========================================================================
    distSummary('Detetive de Tanna-Toh', {
      page: 85,
      img: deityIcon('Tanna-Toh'),
      marcaNome: 'Nada Além de Fatos',
      lore: '<p><em>“Como eu suspeitava! Esse ovo passou da validade!”</em></p><p>Devotado à faceta de Tanna-Toh que busca expor toda verdade oculta, o detetive emprega lógica pura e fatos incontestáveis para solucionar crimes nos grandes centros urbanos. Não forma uma ordem única, mas atua em forças da lei como a Guarda de Valkaria ou em agências particulares, mantendo rivalidade filosófica eterna com investigadores seculares de Salistick.</p>',
      admissao: '<p>Apenas devotos da Deusa do Conhecimento podem se tornar detetives de Tanna-Toh. O candidato precisa dominar conhecimento das leis, funcionamento das principais organizações criminosas, técnicas como punga e arrombamento, furtividade, observação de suspeitos, interrogatório, alquimia e lógica pura — frequentemente estudando junto a guardas, espiões, alquimistas ou guildas.</p><p>Por fim, deve solucionar um caso real (muitos escolhem mistérios antigos considerados insolúveis) por meio de investigação, cruzamento de pistas e dedução lógica, reunindo provas materiais e apontando o culpado às autoridades — confissões forçadas não bastam.</p>',
      poderes: ['Traçar Perfil', 'Classificar como Suspeito', 'Elementar', 'Informantes', 'Sequência Dedutiva']
    }),
    distMarca('Detetive de Tanna-Toh', 'Nada Além de Fatos', {
      page: 86,
      img: P.encontrarFraqueza,
      description: '<p><em>Ao se apoiar somente em fatos, o detetive de Tanna-Toh fortalece sua capacidade dedutiva.</em></p><p>Você recebe +5 em Intuição e Investigação.</p>',
      effects: [
        effOn(
          'Nada Além de Fatos (+5 Intuição e Investigação)',
          P.encontrarFraqueza,
          '+5 em Intuição e Investigação.',
          [
            { key: 'system.pericias.intu.outros', mode: 2, value: '5' },
            { key: 'system.pericias.inve.outros', mode: 2, value: '5' }
          ]
        )
      ]
    }),
    distPower('Detetive de Tanna-Toh', 'Traçar Perfil', {
      page: 86,
      execucao: 'free',
      custo: 2,
      img: P.olhoDragao,
      requisitos: 'devoto de Tanna-Toh, Investigador, Mente Analítica.',
      description: '<p><em>“As botas do suspeito estavam sujas de lama, mas não havia chovido na noite anterior.”</em></p><p>Você pode usar Investigação para identificar criaturas (veja Misticismo, em <em>Tormenta20</em>, p. 121) em quaisquer criaturas inteligentes (Int –3 ou maior). Quando identifica uma criatura dessa forma, além das informações recebidas, você pode gastar 2 PM para traçar seu perfil: até o fim da cena, você recebe +1 em testes de perícia e na CD de suas habilidades contra ela para cada poder da distinção que você possui.</p>'
    }),
    distPower('Detetive de Tanna-Toh', 'Classificar como Suspeito', {
      page: 86,
      img: P.pessoaCerta,
      requisitos: 'Traçar Perfil.',
      description: '<p><em>Para o detetive de Tanna-Toh são fatos, e não suposições, que tornam alguém suspeito.</em></p><p>Quando usa Traçar Perfil, você pode classificar o alvo como um suspeito. Se fizer isso, os bônus fornecidos por esse poder duram até o fim da aventura e, quando faz um teste de Investigação ou Intuição contra essa criatura, você rola dois dados e usa o melhor resultado. Você pode ter um máximo de suspeitos por aventura igual ao total de poderes da distinção que possui. Você pode remover um suspeito de sua lista (para abrir espaço para outros), mas apenas se reunir provas que o eliminem como tal.</p>'
    }),
    distPower('Detetive de Tanna-Toh', 'Elementar', {
      page: 87,
      img: P.engenhosidade,
      requisitos: 'Traçar Perfil.',
      description: '<p><em>O detetive de Tanna-Toh aprende a ler cenas de crime como um livro.</em></p><p>Você pode gastar 10 minutos para analisar a cena de um evento ocorrido há no máximo dois dias por poder da distinção que possui. Se fizer isso, você pode fazer um teste de Investigação para identificar criatura contra o responsável pelo evento (CD Int da criatura) como se ele estivesse presente — e pode usar Traçar Perfil contra ele como o normal —, mas não descobre sua identidade automaticamente. Se o evento foi cometido por mais de uma criatura, considere apenas o líder delas. Você só pode usar este poder uma vez por cena de crime.</p>'
    }),
    distPower('Detetive de Tanna-Toh', 'Informantes', {
      page: 87,
      img: P.ecletico,
      requisitos: 'Traçar Perfil.',
      description: '<p><em>O detetive de Tanna-Toh conta com uma rede de contatos especializados.</em></p><p>Você possui um informante (veja o quadro) a sua escolha. A cada outro poder da distinção, você recebe um informante adicional.</p><h3>Informantes</h3><p>Um informante é um NPC que auxilia o detetive com conhecimento especializado sem se envolver em missões arriscadas. Seu benefício só pode ser usado se o detetive puder visitá-lo ou contatá-lo. Uma vez por aventura, o detetive pode trocar a localização de seus informantes:</p><ul><li><strong>Aristocrata.</strong> Você pode usar o poder <em>Favor</em> (<em>Tormenta20</em>, p. 79). Se já tiver esse poder, em vez disso recebe +5 no teste de Diplomacia para obter o favor.</li><li><strong>Armeiro.</strong> Você pode usar Investigação no lugar de Ofício para identificar armas. Além disso, uma vez por aventura um de seus itens recebe uma melhoria a sua escolha que dura até o fim da aventura.</li><li><strong>Boticário.</strong> Você pode usar Investigação no lugar de Ofício para identificar itens alquímicos e poções. Além disso, uma vez por aventura, recebe itens alquímicos e poções a sua escolha com preço total de até T$ 200 por poder da distinção que possui.</li><li><strong>Curandeiro.</strong> Você pode usar Investigação no lugar de Cura para necropsia e, uma vez por aventura, recebe três doses de um preparado alquímico experimental (duração até gastar ou fim da aventura). Usar é uma ação de movimento e fornece cura acelerada 5 por um número de rodadas igual ao nível do usuário.</li><li><strong>Erudito.</strong> Uma vez por aventura, para cada poder da distinção você recebe 4d4 dados de consulta (duram até gastar ou fim da aventura). Em qualquer teste de perícia baseada em Inteligência ou Sabedoria, pode gastar até 2d4 e somar o resultado após rolar o dado, mas antes de saber o resultado.</li><li><strong>Estalajadeiro.</strong> Em sua estalagem você tem descanso luxuoso e, quando faz um teste de Investigação para interrogar, rola dois dados e usa o melhor resultado.</li></ul>'
    }),
    distPower('Detetive de Tanna-Toh', 'Sequência Dedutiva', {
      page: 87,
      img: deityIcon('Tanna-Toh'),
      requisitos: 'Traçar Perfil.',
      description: '<p><em>O que diferencia o detetive de Tanna-Toh é sua capacidade de deduções lógicas.</em></p><p>Sempre que você passa em um teste de Investigação e sempre que você (o jogador) deduz uma informação relevante (a critério do mestre) sobre a aventura em questão, você recebe um bônus cumulativo de +1 em testes de perícias baseadas em Inteligência, Sabedoria e Carisma relacionados à aventura (limitado pelo total de poderes da distinção que você possui). Esses bônus diminuem em –1 se você falhar em um teste de Investigação e desaparecem no fim da aventura.</p>'
    }),

    // =========================================================================
    // 7. EXEGETA DO AKZATH (pp. 88–91)
    // =========================================================================
    distSummary('Exegeta do Akzath', {
      page: 88,
      img: deityIcon('Thwor'),
      marcaNome: 'Compreender o Akzath',
      lore: '<p><em>“Outros povos não goblinoides já seguem o Akzath. Logo todos serão duyshidakk.”</em></p><p>O Akzath é a filosofia cosmológica codificada por Thwor Khoshkothruk, que entende a Criação como um círculo de conceitos interligados onde tempo e causalidade linear não vigoram. Os exegetas do Akzath interpretam esses textos sagrados, lendo “previsões” e até deslocando pessoas e fatos no círculo para reescrever o passado.</p>',
      admissao: '<p>Não há um roteiro fixo: tudo depende de onde o candidato se encontra no círculo do Akzath. Aproximar-se de <em>Conhecimento</em>, <em>Eles</em> (afastamento radical, imersão em outra cultura), <em>Fora</em> (peregrinação ou experiência de quase morte), <em>Movimento</em> e <em>Continuidade</em> (vida errante de aventureiro) ou <em>Mudança</em> (isolamento meditativo ou prisão, evitando <em>Ignorância</em>) pode arrastar qualquer criatura — duyshidakk ou não — para esse destino.</p><p>Frequentemente, o candidato “descobre” em seu passado um evento ou mentor que se altera retrospectivamente ao deslocar-se no círculo, revelando sua vocação como exegeta.</p>',
      poderes: [
        'Círculo Externo (8 conceitos independentes: Vida, Ignorância, Mudança, Fim, Morte, Conhecimento, Continuidade, Início)',
        'Círculo Interno (8 conceitos independentes: Nós, Dentro, Estagnação, Trevas, Fora, Eles, Movimento, Luz)'
      ]
    }),
    distMarca('Exegeta do Akzath', 'Compreender o Akzath', {
      page: 90,
      img: deityIcon('Thwor'),
      description: '<p><em>O exegeta compreende a verdade das escrituras e pode empregá-la em toda a sua vida.</em></p><p>No início de cada cena, escolha uma perícia. Até o fim da cena, sempre que fizer um teste da perícia escolhida, você pode gastar 1 PM para substituí-lo por um teste de Religião.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo', {
      page: 90,
      img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.',
      description: `<p><em>Há várias abordagens para o Akzath, todas igualmente libertadoras.</em></p><p>Escolha um dos conceitos abaixo presentes na roda externa do Akzath. Você recebe a habilidade relacionada. Você pode escolher este poder até três vezes para conceitos diferentes, mas a cada vez adicional deve escolher um conceito adjacente a outro que já possua de acordo com o diagrama do Akzath. Uma vez por dia você pode alterar todos os poderes desta distinção que tiver:</p><ul><li>${akzathLink('Círculo Externo: Vida')} — Mantém você ou um aliado vivo por mais 1 rodada após morrer (3 PM).</li><li>${akzathLink('Círculo Externo: Ignorância')} — Impõe –5 em um teste ou CD de uma criatura em alcance curto (3 PM).</li><li>${akzathLink('Círculo Externo: Mudança')} — Reza uma Missa especial que troca o atributo-chave de uma característica.</li><li>${akzathLink('Círculo Externo: Fim')} — Encerra a cena atual e inicia uma nova imediatamente (ação completa, 5 PM).</li><li>${akzathLink('Círculo Externo: Morte')} — Recupera 1d8 PV ao remover sangrando, acertar crítico ou reduzir inimigo a 0 PV.</li><li>${akzathLink('Círculo Externo: Conhecimento')} — Torna você e aliados em alcance curto treinados em uma perícia (3 PM).</li><li>${akzathLink('Círculo Externo: Continuidade')} — Repete na rodada seguinte um efeito instantâneo usado em alcance curto (3 PM).</li><li>${akzathLink('Círculo Externo: Início')} — Cria uma bolha temporal que concede 1 turno extra na primeira rodada da cena (3 PM).</li></ul>`
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Vida', {
      page: 90, execucao: 'reaction', custo: 3, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.', magico: true,
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Quando você ou um aliado em alcance curto morre, você pode gastar 3 PM para que a criatura se mantenha viva por mais 1 rodada. Ela ainda sofre os demais efeitos do evento que a matou (como dano, condições etc.) e irá morrer na rodada seguinte, a menos que eles sejam revertidos ou dissipados. Você pode usar esta habilidade mesmo que esteja inconsciente.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Ignorância', {
      page: 90, execucao: 'reaction', custo: 3, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.', magico: true,
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Quando uma criatura em alcance curto faz um teste de perícia ou usa uma habilidade com CD, você pode gastar 3 PM para impor uma penalidade de –5 nesse teste ou nessa CD (apenas para esse uso).</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Mudança', {
      page: 90, execucao: 'special', custo: 0, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.',
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Você pode rezar uma Missa (<em>Tormenta20</em>, p. 58) especial. Cada participante pode escolher uma característica que possui um atributo-chave (como Defesa, uma habilidade, uma perícia ou o modificador de dano de um item) e substituir esse atributo por outro a sua escolha pela duração do efeito da Missa.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Fim', {
      page: 90, execucao: 'full', custo: 5, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.', magico: true,
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Você pode gastar uma ação completa e 5 PM para encerrar a cena atual e iniciar uma nova imediatamente. Isso encerra todos os efeitos com duração cena ou de até 10 minutos, mas permite que habilidades com usos limitados pela cena possam ser usadas novamente. Se os participantes da cena haviam rolado Iniciativa, ela deverá ser rolada novamente. Esta habilidade não afeta os eventos narrativos, apenas a duração da cena, e não pode ser usada em uma cena iniciada por ela mesma.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Morte', {
      page: 90, execucao: 'passive', custo: 0, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.', magico: true,
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Quando passa em um teste de Constituição para remover a condição sangrando, você recupera 1d8 PV para cada teste desses já feito nessa mesma cena. Além disso, sempre que faz um acerto crítico em combate ou reduz um inimigo a 0 PV, você recupera 1d8 PV. Se recuperar mais pontos de vida dessa forma que o seu máximo, o excedente se torna PV temporários (cumulativo até o dobro de seu nível de personagem).</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Conhecimento', {
      page: 90, execucao: 'free', custo: 3, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.',
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Você pode gastar 3 PM para expandir o conhecimento do Akzath a outros. Escolha uma perícia que exija treinamento. Até o fim da cena, você e seus aliados em alcance curto recebem os benefícios de ser treinado nela.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Continuidade', {
      page: 90, execucao: 'reaction', custo: 3, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.', magico: true,
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Uma vez por rodada, quando uma habilidade ou item com duração instantânea é usada em um alvo em alcance curto, você pode gastar 3 PM para que esse efeito seja usado novamente na rodada seguinte sobre o mesmo alvo. Você não pode usar este poder em um efeito que já tenha sido repetido por ela.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Externo: Início', {
      page: 90, execucao: 'free', custo: 3, img: P.controlarTempo,
      requisitos: 'treinado em Religião, devoto de Thwor.',
      description: '<p><em>Conceito da roda externa do Akzath.</em></p><p>Você pode gastar 3 PM para criar uma bolha temporal, dentro da qual o tempo passa mais devagar. Isso funciona como congelar o tempo da magia <em>Controlar o Tempo</em> (<em>Tormenta20</em>, p. 187), exceto que fornece apenas 1 turno extra. Este efeito só funciona na primeira rodada de cada cena.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno', {
      page: 91,
      img: P.maoDivindade,
      requisitos: 'conceito correspondente do Círculo Externo.',
      description: `<p><em>A proximidade com todos os aspectos do Akzath é uma consequência natural para o exegeta.</em></p><p>Escolha um dos conceitos abaixo presentes na roda interna do Akzath. Você recebe a habilidade relacionada. Você pode escolher este poder até duas vezes para conceitos diferentes. Cada conceito possui como pré-requisito um dos conceitos do Círculo Externo. Quando troca os poderes do Círculo Externo, você também pode trocar os do Círculo Interno:</p><ul><li>${akzathLink('Círculo Interno: Nós')} — Compartilha um único total de PV com aliados (pré-requisito: Vida).</li><li>${akzathLink('Círculo Interno: Dentro')} — +2 PM para aprimoramentos em magias de alcance pessoal (pré-requisito: Ignorância).</li><li>${akzathLink('Círculo Interno: Estagnação')} — Dissipa efeitos com duração maior que instantânea em esfera de 6m (3 PM; pré-requisito: Mudança).</li><li>${akzathLink('Círculo Interno: Trevas')} — Alvos que falhem na resistência não recuperam PV por 1 rodada (1 PM; pré-requisito: Fim).</li><li>${akzathLink('Círculo Interno: Fora')} — Exclui até Sab alvos de uma habilidade mágica em área (1 PM; pré-requisito: Morte).</li><li>${akzathLink('Círculo Interno: Eles')} — Inimigos sofrem –2 em ataque e dano contra você em alcance curto (–5 médio; pré-requisito: Conhecimento).</li><li>${akzathLink('Círculo Interno: Movimento')} — Anula deslocamento de criatura e ganha ação de movimento extra (2 PM; pré-requisito: Continuidade).</li><li>${akzathLink('Círculo Interno: Luz')} — Dados máximos de cura ou dano de luz explodem em dados extras (pré-requisito: Início).</li></ul>`
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Nós', {
      page: 91, execucao: 'passive', custo: 0, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Vida.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>No início de cada dia, escolha um número de aliados até o valor de sua Sabedoria. Até o final do dia, em vez de pontos de vida individuais, você e esses aliados compartilham de um total de PV igual à soma dos PV de cada um. Dano, recuperação e perda de vida são aplicados a esse total (após aplicar quaisquer habilidades, como RD, do alvo original do dano). Entretanto, se o total de PV acabar, todos os personagens sofrem os efeitos de serem reduzidos a 0 PV ou menos (e cada um ainda morre no seu limite individual de pontos de vida).</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Dentro', {
      page: 91, execucao: 'passive', custo: 0, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Ignorância.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Quando lança uma magia com alcance pessoal, você recebe +2 PM para gastar em aprimoramentos.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Estagnação', {
      page: 91, execucao: 'action', custo: 3, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Mudança.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Você pode gastar uma ação padrão e 3 PM para gerar um pulso de estagnação em uma esfera de 6m em alcance médio. Cada criatura nessa área sob um efeito com duração maior que instantânea deve fazer um teste de Vontade (CD Sab). Se falhar, todos estes efeitos são dissipados.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Trevas', {
      page: 91, execucao: 'free', custo: 1, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Fim.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Quando usa uma habilidade mágica que possui teste de resistência, você pode gastar 1 PM. Se fizer isso, alvos que falharem na resistência não podem recuperar pontos de vida por 1 rodada.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Fora', {
      page: 91, execucao: 'free', custo: 1, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Morte.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Quando usa uma habilidade mágica com efeito em área, você pode gastar 1 PM. Se fizer isso, você pode excluir da área afetada uma quantidade de alvos igual à sua Sabedoria.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Eles', {
      page: 91, execucao: 'passive', custo: 0, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Conhecimento.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Inimigos em alcance curto que você possa perceber sofrem uma penalidade de –2 em testes de ataque e rolagens de dano contra você. Essa penalidade aumenta para –5 se estiverem em alcance médio.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Movimento', {
      page: 91, execucao: 'reaction', custo: 2, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Continuidade.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Uma vez por rodada, quando uma criatura em alcance curto vai fazer uma ação de movimento para se deslocar, você pode gastar 2 PM. Se fizer isso, a criatura deve fazer um teste de Fortitude (CD Sab). Se falhar, ela perde a ação de movimento e você recebe uma ação de movimento adicional em seu próximo turno.</p>'
    }),
    distPower('Exegeta do Akzath', 'Círculo Interno: Luz', {
      page: 91, execucao: 'passive', custo: 0, img: P.maoDivindade,
      requisitos: 'Círculo Externo: Início.',
      description: '<p><em>Conceito da roda interna do Akzath.</em></p><p>Sempre que rolar o resultado máximo em um dado de cura ou dano de luz, role um dado extra e some ao resultado, repetindo até um limite de dados extras igual ao valor máximo do dado.</p>'
    }),

    // =========================================================================
    // 8. FORJADOR LITÚRGICO (pp. 92–94)
    // =========================================================================
    distSummary('Forjador Litúrgico', {
      page: 92,
      img: deityIcon('Arsenal'),
      marcaNome: 'Ferreiro Sagrado',
      lore: '<p><em>“Opa! Vai uma arma mágica aí?”</em></p><p>A Ordem dos Forjadores Litúrgicos é um culto dentro da igreja de Arsenal dedicado a ofertar armas dignas a portadores dignos. Trajando mantos escuros, armaduras pesadas e elmos fechados marcados pela espada e martelo cruzados, esses ferreiros-guerreiros desafiam combatentes em duelo: vencedores ganham uma arma sagrada, perdedores têm suas armas tomadas e a recusa é punida com a morte.</p>',
      admissao: '<p>O candidato deve ser devoto de Arsenal e um ferreiro e armeiro exímio. Precisa localizar um forjador litúrgico e enfrentá-lo em duelo, aceitando entregar suas armas em caso de derrota — avaliam-se sua coragem, engenhosidade e disposição para a luta.</p><p>Considerado digno, é conduzido ao templo secreto da ordem (que deve manter em sigilo absoluto sob pena de caça até a morte), onde deve passar seis meses (divisíveis) forjando seis armas, cada uma superior à anterior. No teste final, duela contra um professor usando apenas as armas forjadas no treinamento; se perder, o mestre toma sua arma mais recente e o processo exige mais um mês e uma nova arma. Vencendo, toma as armas do professor e recebe o elmo da ordem.</p>',
      poderes: ['Virtude do Forjador', 'Armamento Sagrado', 'Armamento Trabalhado', 'Desprezo pelo Ordinário', 'Forja Devocional']
    }),
    distMarca('Forjador Litúrgico', 'Ferreiro Sagrado', {
      page: 94,
      img: P.marteloDoherimm,
      description: '<p><em>Nos primeiros passos de seu ofício divino, o forjador litúrgico aprimora suas habilidades com armas.</em></p><p>Você recebe +2 em Ofício (armeiro) e em rolagens de dano com armas que tenha fabricado.</p>',
      effects: [
        effOn(
          'Ferreiro Sagrado (+2 Ofício armeiro)',
          P.marteloDoherimm,
          '+2 em Ofício (armeiro).',
          [{ key: 'system.pericias.ofic.bonus', mode: 2, value: '2' }]
        ),
        effOff(
          'Ferreiro Sagrado (+2 dano c/ arma fabricada)',
          P.marteloDoherimm,
          'Ative ao atacar com uma arma que você mesmo fabricou (+2 em rolagens de dano).',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower('Forjador Litúrgico', 'Virtude do Forjador', {
      page: 94,
      img: P.fabricarSuperior,
      requisitos: 'treinado em Luta e Ofício (armeiro), um poder concedido de Arsenal.',
      description: '<p><em>Aço é meu corpo e fogo é meu sangue.</em></p><p>Você pode fabricar armas superiores com uma melhoria. Para cada outro poder da distinção que possuir, pode fabricar armas com uma melhoria adicional (até um máximo de 4 melhorias). Se aprender a fabricar armas superiores por outra habilidade, gasta metade do tempo para fabricá-las.</p>'
    }),
    distPower('Forjador Litúrgico', 'Armamento Sagrado', {
      page: 94,
      img: deityIcon('Arsenal'),
      requisitos: 'Abençoar Arma, Virtude do Forjador.',
      description: '<p><em>Aos olhos de Arsenal, todas as armas que seus forjadores fabricam são preferidas.</em></p><p>O custo do seu poder <em>Abençoar Arma</em> diminui em –1 PM e você pode usá-lo com qualquer arma que tenha fabricado.</p>'
    }),
    distPower('Forjador Litúrgico', 'Armamento Trabalhado', {
      page: 94,
      execucao: 'free',
      custo: 2,
      img: P.obraPrima,
      requisitos: 'Conjurar Arma, Forja Devocional.',
      description: '<p><em>Um forjador litúrgico consegue moldar até mesmo os presentes de seu deus.</em></p><p>Quando usa <em>Conjurar Arma</em>, você pode gastar uma quantidade de PM adicionais igual ao dobro do total de poderes da distinção que possui. Para cada 2 PM gastos dessa forma, a arma recebe uma melhoria a sua escolha (até o máximo de 4 melhorias). Se pagar um total de 10 PM adicionais, além das melhorias a arma recebe um encanto a sua escolha.</p>'
    }),
    distPower('Forjador Litúrgico', 'Desprezo pelo Ordinário', {
      page: 94,
      execucao: 'reaction',
      custo: 2,
      img: P.resistenciaMagia,
      requisitos: 'Forja Devocional.',
      description: '<p><em>Não será o simples artesanato dos plebeus, nem as mundanas garras de uma fera, que irá ferir o corpo de um forjador litúrgico.</em></p><p>Sempre que sofre dano não mágico, você pode gastar 2 PM para reduzir esse dano à metade.</p>'
    }),
    distPower('Forjador Litúrgico', 'Forja Devocional', {
      page: 94,
      img: P.fabricarMagico,
      requisitos: 'Virtude do Forjador.',
      description: '<p><em>Unindo forjaria e ritual, o forjador litúrgico consegue transferir magia para suas criações.</em></p><p>Você consegue transplantar encantos de outras armas para aquelas que você fabricou. Para isso, gaste metade do tempo necessário para fabricar a arma mágica e faça um teste de Ofício (armeiro) com a CD de fabricação dela. Se passar, a arma perde seus encantos e eles são transferidos para uma arma que você tenha fabricado (essa arma deve atender aos pré-requisitos dos encantos e respeitar o limite de encantos que pode ter).</p>'
    }),

    // =========================================================================
    // 9. GUARDIÃO DA REALIDADE (pp. 95–97)
    // =========================================================================
    distSummary('Guardião da Realidade', {
      page: 95,
      img: P.escudoLeao,
      marcaNome: 'Escudo da Realidade',
      lore: '<p><em>“Vallen Drake soca a fuça da Tormenta por você.”</em></p><p>Baluarte supremo entre a Criação e a Anticriação, o guardião da realidade defende toda Arton — deuses, povos e até inimigos antigos — contra a ameaça absoluta dos lefeu. Raros e moralmente rígidos, esses campeões não têm uma ordem formal e jamais se associam a lefou ou corrompidos pela Tempestade Rubra.</p>',
      admissao: '<p>O candidato deve estar completamente livre da mácula da Tormenta (nenhum lefou ou tocado pela Tempestade Rubra pode ingressar). Precisa conquistar uma vitória significativa contra lefeu desafiadores, posicionando-se na linha de frente para proteger e sangrar por seus aliados e destruindo pessoalmente o lefeu mais poderoso do combate.</p><p>Antes da ascensão de Aharadak, peregrinava pelos templos dos vinte deuses jurando proteger Arton. Hoje, o apoio do vigésimo deus tem sido substituído por feitos como remover a corrupção da Tormenta de um inocente ou eliminar uma célula de culto a Aharadak.</p>',
      extras: '<h3>Efeitos da Tormenta</h3><p>Certas habilidades do guardião da realidade mencionam “efeitos da Tormenta”: qualquer efeito gerado por áreas de Tormenta e suas criaturas, lefeu, lefou e tanto devotos quanto templos de Aharadak.</p>',
      poderes: ['Destruir Anticriação', 'Detectar Anticriação', 'Herói de Arton', 'Herói dos Reinos', 'Herói da Realidade']
    }),
    distMarca('Guardião da Realidade', 'Escudo da Realidade', {
      page: 97,
      img: P.escudoLeao,
      description: '<p><em>Você encontra abrigo na força da realidade.</em></p><p>Você recebe +5 em testes de resistência. Contra efeitos da Tormenta, esse bônus aumenta em +1 por poder da distinção.</p>',
      effects: [
        effOn(
          'Escudo da Realidade (+5 Resistências)',
          P.escudoLeao,
          '+5 em Fortitude, Reflexos e Vontade (+1 por poder da distinção contra efeitos da Tormenta).',
          [
            { key: 'system.pericias.fort.outros', mode: 2, value: '5' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '5' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '5' }
          ]
        )
      ]
    }),
    distPower('Guardião da Realidade', 'Destruir Anticriação', {
      page: 97,
      execucao: 'free',
      custo: 2,
      img: P.golpeDivino,
      requisitos: 'treinado em Luta, Vontade de Ferro.',
      description: '<p><em>O poder da realidade pode ser canalizado para destruir tudo aquilo que é antinatural.</em></p><p>Quando faz um ataque corpo a corpo, você pode gastar 2 PM para canalizar a realidade em seu golpe. Você soma seu Carisma ao teste de ataque e +1d8 à rolagem de dano e, se o alvo for uma criatura da Tormenta, ignora sua imunidade a acertos críticos. Se possuir a habilidade <em>Golpe Divino</em>, em vez disso ela causa dois dados extras de dano e ignora a imunidade a acertos críticos de criaturas da Tormenta.</p>'
    }),
    distPower('Guardião da Realidade', 'Detectar Anticriação', {
      page: 97,
      img: P.detectarAmeacas,
      requisitos: 'treinado em Percepção, Destruir Anticriação.',
      description: '<p><em>Você sabe instintivamente o que é ou não real.</em></p><p>Você soma seu Carisma em Intuição e Percepção. Além disso, está permanentemente sob o efeito da magia <em>Detectar Ameaças</em>, com todos os seus aprimoramentos, mas apenas para efeitos da Tormenta.</p>',
      effects: [
        effOn(
          'Detectar Anticriação (+Car Intuição e Percepção)',
          P.detectarAmeacas,
          'Soma seu Carisma em Intuição e Percepção.',
          [
            { key: 'system.pericias.intu.outros', mode: 2, value: '@car' },
            { key: 'system.pericias.perc.outros', mode: 2, value: '@car' }
          ]
        )
      ]
    }),
    distPower('Guardião da Realidade', 'Herói de Arton', {
      page: 97,
      execucao: 'reaction',
      custo: 2,
      img: P.protecaoDivina,
      requisitos: 'Herói dos Reinos.',
      description: '<p><em>O guardião da realidade não luta por um povo, um reino ou mesmo uma causa. Ele luta por toda Arton.</em></p><p>Uma vez por rodada, você pode gastar 2 PM para transformar um acerto crítico que tenha recém sofrido em um acerto normal, para repetir um teste de resistência recém realizado, ou para reduzir à metade o dano causado por uma fonte da Tormenta.</p>'
    }),
    distPower('Guardião da Realidade', 'Herói dos Reinos', {
      page: 97,
      img: P.vingadorSagrado,
      requisitos: 'Detectar Anticriação.',
      description: '<p><em>Por saber que seu dever é o mais exigente de todos, o guardião da realidade desenvolve uma reserva de força de vontade que nenhum outro herói possui.</em></p><p>Na primeira rodada de cada combate, você recebe uma quantidade de PM temporários igual ao seu Carisma. Além disso, uma vez por rodada, quando você usa uma habilidade contra um efeito da Tormenta, o custo dessa habilidade é reduzido em –1 PM (cumulativo com outras reduções).</p>'
    }),
    distPower('Guardião da Realidade', 'Herói da Realidade', {
      page: 97,
      img: P.auraSagrada,
      requisitos: 'Herói de Arton.',
      description: '<p><em>Após tantas lutas, o guardião da realidade enfim compreende que não defende apenas um mundo, mas toda a Criação.</em></p><p>Você projeta uma aura de realidade constante com 9m de raio. Criaturas a sua escolha nessa aura são protegidas dos seguintes efeitos de áreas de Tormenta e de templos de Aharadak (<em>Ameaças de Arton</em>, p. 60): ao entrar nesses locais elas não ficam frustradas e seus itens mágicos encantados não perdem encantos. O aumento de custo de suas habilidades por estar nesses locais diminui em 1 (+0 PM para templos e +1 PM para áreas). Por fim, dano contra criaturas da Tormenta a sua escolha dentro da aura ignora uma quantidade de RD igual ao seu Carisma e dentro da aura elas sofrem uma penalidade em rolagens de dano igual ao seu Carisma.</p>'
    }),

    // =========================================================================
    // 10. HERÓI HENSHIN (pp. 98–101)
    // =========================================================================
    distSummary('Herói Henshin', {
      page: 98,
      img: ICONS.coroa,
      marcaNome: 'Armadura Especial',
      lore: '<p><em>“Eu obviamente não sou o tímido taverneiro Bob!”</em></p><p>Campeão singular da justiça, o herói henshin leva uma vida dupla entre uma forma mundana aparentemente comum e uma forma heroica reluzente, revestida de armadura e máscara místicas. Movido por coragem e abnegação, combate tiranos e monstros ao lado de uma montaria ou veículo extraordinário.</p>',
      admissao: '<p>O herói henshin surge de um evento extraordinário: encontrar uma fonte de transformação (bracelete mágico, espírito de um mago ancestral, organização secreta, entidade divina etc.) e aceitar o chamado. Deve possuir duas identidades e ser acompanhado por uma montaria fiel ou veículo extraordinário que só ele saiba operar.</p><p>Passará por três testes morais sem saber que está sendo avaliado — provando pureza de coração, altruísmo e renúncia a recompensas enquanto sua forma comum se enfraquece temporariamente e inimigos dessa força tentam derrotá-lo. Ao concluir os três testes, sua forma heroica desperta em plenitude.</p>',
      poderes: ['Sequência de Transformação', 'Forma Final', 'Pose de Combate', 'Montaria Especial', 'Pose Complexa']
    }),
    distMarca('Herói Henshin', 'Armadura Especial', {
      page: 100,
      img: P.armaduraLuz,
      description: '<p><em>Sua armadura é seu símbolo, sua identidade transformada e seu verdadeiro eu.</em></p><p>Você transforma uma armadura ou um item de vestuário em seu traje de combate. Para você, esse item fornece +1 na Defesa (ou aumenta o bônus na Defesa fornecido em +1) e sua penalidade de armadura (se houver) é reduzida em –1. Se perder seu traje de combate, você pode transformar outra armadura ou item de vestuário com um dia de trabalho e T$ 100.</p>',
      effects: [
        effOn(
          'Armadura Especial (+1 Defesa)',
          P.armaduraLuz,
          '+1 na Defesa com o traje de combate (e penalidade de armadura reduzida em –1).',
          [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower('Herói Henshin', 'Sequência de Transformação', {
      page: 100,
      execucao: 'move',
      custo: 0,
      img: P.devotoC,
      requisitos: 'Vontade de Ferro.',
      description: '<p><em>Em um clarão de luz, o inocente livreiro é coberto por uma armadura mística.</em></p><p>Escolha uma arma, escudo ou esotérico. Esse item e seu traje de combate recebem, cada um, uma melhoria a sua escolha (exceto material especial) que não conta em seu limite de melhorias. Além disso, você pode gastar uma ação de movimento para executar uma sequência de transformação; quando faz isso, sua armadura surge vestida em você e o item escolhido aparece em sua mão. Esse efeito funciona independentemente de onde os itens estiverem.</p>',
      magico: true
    }),
    distPower('Herói Henshin', 'Forma Final', {
      page: 101,
      execucao: 'free',
      custo: 5,
      img: ICONS.coroa,
      requisitos: 'quatro outros poderes da distinção.',
      description: '<p><em>O poder do herói henshin até agora era apenas uma faísca de seu verdadeiro potencial!</em></p><p>Quando usa sua <em>Sequência de Transformação</em>, você pode gastar 5 PM. Se fizer isso, os itens invocados pela sequência recebem um encanto cada, que não contam em seu limite de encantos e que duram até o fim da cena.</p>'
    }),
    distPower('Herói Henshin', 'Pose de Combate', {
      page: 101,
      execucao: 'move',
      custo: 2,
      img: P.orgulho,
      requisitos: 'treinado em Luta, Sequência de Transformação.',
      description: '<p><em>O herói henshin assume uma postura que poderia ser cômica, mas afeta o coração de todos.</em></p><p>Escolha uma pose de combate (veja o quadro). Uma vez feita, essa escolha não pode ser alterada. A cada outro poder da distinção você recebe outra pose a sua escolha.</p><h3>Poses de Combate</h3><p>Para assumir uma pose, você deve estar vestindo seu traje de combate e gastar uma ação de movimento e 2 PM. Os efeitos duram até o fim da cena ou até você assumir outra pose:</p><ul><li><strong>Acrobacia Espalhafatosa.</strong> Ao assumir, todos os inimigos em alcance curto ficam vulneráveis por 1 rodada (1×/cena por criatura). Seu deslocamento aumenta em 3m e você recebe +5 em Acrobacia.</li><li><strong>Calor do Combate.</strong> +2 em testes de ataque e rolagens de dano, mas –2 na Defesa (+1 nesses bônus a cada dois outros poderes da distinção).</li><li><strong>Coordenação de Coreografia.</strong> Você se torna o último na iniciativa. Em seu turno, para cada aliado que fez pelo menos um ataque desde o seu turno anterior, recebe +1 em suas rolagens de dano.</li><li><strong>Defender o Sonho.</strong> Seus aliados recebem +2 em testes de perícia (exceto testes de ataque; +1 a cada dois outros poderes da distinção).</li><li><strong>Julgamento Heroico.</strong> Escolha um inimigo em alcance curto. Suas rolagens de dano contra ele recebem +1d8 de luz, mas você sofre –2 em testes de ataque contra outras criaturas (o dado de dano de luz aumenta em um passo a cada dois outros poderes da distinção).</li><li><strong>Poder da Amizade.</strong> Ao assumir e no início de cada um dos seus turnos, seus aliados recebem PV temporários igual a 5 + o total de poderes da distinção que você possui.</li><li><strong>Terror dos Injustos.</strong> Qualquer criatura em alcance curto que faça uma ação hostil contra você ou um aliado fica abalada (Von CD Car evita e imune por 1 dia).</li></ul>'
    }),
    distPower('Herói Henshin', 'Montaria Especial', {
      page: 101,
      execucao: 'move',
      custo: 2,
      img: P.cavaleiroMontaria,
      requisitos: 'treinado em Cavalgar ou Pilotagem, Sequência de Transformação.',
      description: '<p><em>O alazão do herói henshin é metálico e acompanha seu cavaleiro onde quer que a injustiça apareça.</em></p><p>Você pode gastar uma ação de movimento e 2 PM para invocar sua montaria especial. Ela aparece com um brilho de luz dourada ao seu lado e fica até o fim da cena, quando retorna magicamente para o lugar de onde veio. Ela é um parceiro montaria veterano de um tipo a sua escolha e aprovado pelo mestre, ou um <em>birrotor henshin</em> (veja o quadro). Caso já possua uma montaria fornecida por outra habilidade, em vez disso você pode invocá-la com este poder e ela se torna também uma montaria iniciante de outro tipo a sua escolha e aprovado pelo mestre.</p><h3>Birrotor Henshin</h3><p>Veículo de engenharia sagrada inexplicável em formato similar ao de um cavalo, com duas rodas colineares que se movem sem fonte de tração e exigem equilíbrio do piloto. Permite fazer investidas como se estivesse montado. Tamanho Grande, deslocamento 15m, Defesa 10 (+Des do Condutor), PV iguais à metade dos seus e carrega até 2 criaturas Médias ou 40 espaços. <em>Veículo.</em></p>',
      magico: true
    }),
    distPower('Herói Henshin', 'Pose Complexa', {
      page: 101,
      img: P.gritarOrdens,
      requisitos: 'duas poses de combate.',
      description: '<p><em>Se acham que uma pose é estapafúrdia, acerte-os com duas!</em></p><p>Você pode ativar duas poses de combate ao mesmo tempo.</p>'
    }),

    // =========================================================================
    // 11. IMPROVISADOR DE LENA (pp. 102–104)
    // =========================================================================
    distSummary('Improvisador de Lena', {
      page: 102,
      img: deityIcon('Lena'),
      marcaNome: 'Código do Improvisador',
      lore: '<p><em>“Quem precisa de espada?”</em></p><p>Inspirado pelos preceitos de não agressão da Deusa da Vida — embora não precise ser devoto —, o improvisador de Lena domina todos os aspectos da aventura exceto o combate. Misto de cientista, inventor, sabotador e curioso genial, enxerga toda Arton como sua mochila de equipamentos e supera obstáculos com engenhosidade inusitada.</p>',
      admissao: '<p>Apenas humanos podem se tornar improvisadores de Lena (ou membros de outras raças que tenham crescido ou vivido pelo menos seis meses imersos em uma cultura humana). O candidato deve ter base como artesão, pesquisador ou engenheiro e vivenciar um evento marcante que o leve a rejeitar armas.</p><p>Em seguida, deve vencer dois combates desafiadores sem ferir ninguém — nem mesmo com dano não letal, e sem que companheiros usem violência (não basta uma magia de sono) — e superar o teste final: resolver uma situação de vida ou morte que exija equipamentos sem usar nenhum equipamento nem soluções padrão (magias, força bruta etc.).</p>',
      poderes: ['Gambiarra Mestra', 'Efeito Cenográfico', 'Habilidade Improvisada', 'Magia Improvisada', 'Poder Improvisado']
    }),
    distMarca('Improvisador de Lena', 'Código do Improvisador', {
      page: 104,
      img: P.engenhoca,
      description: '<p><em>O improvisador aprende como usar materiais ao seu redor para improvisar soluções.</em></p><p>Você segue o Código da Paz (p. 116). Além disso, uma vez por cena, pode gastar uma ação de movimento para, a partir de itens do ambiente, improvisar uma ferramenta especial que ocupa 1 espaço. Até o fim da cena, você pode gastar essa ferramenta para receber +2 em um teste de perícia ou para reduzir em –1 PM o custo de uma de suas habilidades.</p>'
    }),
    distPower('Improvisador de Lena', 'Gambiarra Mestra', {
      page: 104,
      execucao: 'move',
      custo: 3,
      img: P.engenhoca,
      requisitos: 'treinado em Investigação e Ofício.',
      description: '<p><em>Uma pena, dois botões e o resto do jantar de ontem serão o suficiente…</em></p><p>Você pode gastar uma ação de movimento e 3 PM para improvisar algum tipo de gambiarra para uma tarefa específica. Escolha uma perícia. Até o fim da cena, você pode usar sua gambiarra para substituir testes da perícia escolhida por testes de Ofício.</p>'
    }),
    distPower('Improvisador de Lena', 'Efeito Cenográfico', {
      page: 104,
      execucao: 'free',
      custo: 2,
      img: deityIcon('Lena'),
      requisitos: 'Poder Improvisado.',
      description: '<p><em>Um bom improvisador encontra formas de vencer sem violência.</em></p><p>Quando causa dano não letal a uma criatura viva, você pode gastar 2 PM para desferir um golpe cenográfico. A vítima deve fazer um teste de Fortitude (CD Int, +1 por poder da distinção que você possui). Se falhar, ela fica inconsciente (se for um capanga) ou atordoada por 1 rodada (apenas uma vez por cena) se for de outro tipo.</p>'
    }),
    distPower('Improvisador de Lena', 'Habilidade Improvisada', {
      page: 104,
      execucao: 'action',
      custo: 3,
      img: P.ecletico,
      requisitos: 'Poder Improvisado.',
      description: '<p><em>Intrometendo-se nos campos de outros aventureiros, o improvisador adquire uma versatilidade impressionante.</em></p><p>Você pode gastar uma ação padrão e 3 PM para improvisar uma forma de executar uma tarefa. Escolha uma habilidade de uma classe (exceto Magias) que não seja a sua. Até o fim da cena, ou até usar este poder novamente, você pode utilizar essa habilidade como um personagem de nível igual ao seu total de poderes da distinção.</p>'
    }),
    distPower('Improvisador de Lena', 'Magia Improvisada', {
      page: 104,
      execucao: 'full',
      custo: 0,
      img: P.engenhosidade,
      requisitos: 'treinado em Misticismo, Poder Improvisado.',
      description: '<p><em>Usando uma corda, uma luneta e um esquilo desatento, o improvisador cria um aparato mágico útil para a ocasião.</em></p><p>Você pode gastar uma ação completa para improvisar uma forma de simular um feito místico. Escolha uma magia de 1º círculo e faça um teste de Inteligência (CD 10, +2 para cada vez que usou este poder no mesmo dia). Se passar, até o fim da cena, você pode lançar a magia escolhida uma única vez, pagando seu custo normal (atributo-chave Inteligência). Esta não é uma habilidade mágica e provém de sua elevada capacidade de improvisação (veja “Magias Simuladas”, em <em>Heróis de Arton</em>, Capítulo 1: Campeões de Arton).</p>'
    }),
    distPower('Improvisador de Lena', 'Poder Improvisado', {
      page: 104,
      execucao: 'action',
      custo: 3,
      img: P.pessoaCerta,
      requisitos: 'Gambiarra Mestra.',
      description: '<p><em>O improvisador é um indivíduo de muitos talentos, vários dos quais nem ele sabe que possui…</em></p><p>Você pode gastar uma ação padrão e 3 PM para pensar em uma solução criativa para um problema a sua frente. Escolha um poder de classe ou geral (exceto poderes concedidos e da Tormenta) cujos pré-requisitos você cumpra. Para efeitos desse poder, considere que seu nível em qualquer classe é igual ao seu total de poderes da distinção. Até o fim da cena, ou até usar este poder novamente, você pode utilizar o poder escolhido.</p>'
    }),

    // =========================================================================
    // 12. INQUISIDOR DE WYNNA (pp. 105–107)
    // =========================================================================
    distSummary('Inquisidor de Wynna', {
      page: 105,
      img: deityIcon('Wynna'),
      marcaNome: 'Padroeira Adotiva',
      lore: '<p><em>“Use a magia para o bem ou congelo seu… dedo.”</em></p><p>Paladino raro treinado em templos discretos de Wynna, o inquisidor não pertence a uma “Inquisição” monolítica — vê a si mesmo como protetor sagrado do dom arcano e de seus praticantes. Investiga anomalias mágicas, realiza tribunais sobre bom ou mau uso da magia e combate apenas aqueles que corrompem ou monopolizam o presente da Deusa da Magia.</p>',
      admissao: '<p>Apenas paladinos com conhecimento básico (ao menos teórico) de magia arcana podem se candidatar, apresentando-se a um dos templos dos inquisidores — como na Academia Arcana ou nos ermos afastados de Wynlla. Não há turmas: cada candidato é entregue a um único mestre.</p><p>Deve seguir esse instrutor por tempo indefinido (às vezes anos), sem jamais desistir ou reclamar ao templo, sob pena de exclusão definitiva. Durante a jornada, cumpre desafios e dilemas aparentemente arbitrários e explica ao mestre a lição aprendida em cada um. No fim, preside um tribunal real sobre um problema arcano; se sua sentença coincidir com a do instrutor, é iniciado como inquisidor de Wynna.</p>',
      poderes: ['Golpe Purificador', 'Magia Sagrada', 'Pira da Inquisição', 'Refletir Magia', 'Veredito Inquisitorial']
    }),
    distMarca('Inquisidor de Wynna', 'Padroeira Adotiva', {
      page: 107,
      img: deityIcon('Wynna'),
      description: '<p><em>Wynna não é sua deusa, mas acha-o muito simpático.</em></p><p>Você recebe o poder <em>Centelha Mágica</em>, mas continua sendo um paladino e devoto de sua divindade original. Além disso, quando escolhe o poder <em>Orar</em>, você pode aprender também magias arcanas de 1º círculo como se fossem divinas.</p>'
    }),
    distPower('Inquisidor de Wynna', 'Golpe Purificador', {
      page: 107,
      execucao: 'free',
      custo: 2,
      img: P.dissiparMagia,
      requisitos: 'Abençoado, Golpe Divino.',
      description: '<p><em>O poder divino do inquisidor pode encerrar o mau uso da magia.</em></p><p>Quando usa <em>Golpe Divino</em>, você pode gastar 2 PM para transformá-lo em um golpe purificador. Se acertar o ataque, além do dano, você causa um efeito semelhante à magia <em>Dissipar Magia</em> sobre o alvo, usando o resultado do teste de ataque no lugar do teste de Misticismo.</p>',
      magico: true
    }),
    distPower('Inquisidor de Wynna', 'Magia Sagrada', {
      page: 107,
      execucao: 'free',
      custo: 2,
      img: deityIcon('Wynna'),
      requisitos: 'Golpe Purificador, Orar.',
      description: '<p><em>O inquisidor de Wynna é capaz de emprestar poder destruidor a suas magias.</em></p><p>Quando lança uma magia que causa dano, você pode gastar 2 PM para receber +2 na CD e +1d8 na rolagem de dano da magia. Para cada outro poder da distinção que possuir, você pode gastar +1 PM para aumentar o dano em +1d8.</p>',
      magico: true
    }),
    distPower('Inquisidor de Wynna', 'Pira da Inquisição', {
      page: 107,
      img: P.campoAntimagia,
      requisitos: 'Aura Sagrada, Golpe Purificador.',
      description: '<p><em>O inquisidor pode punir o mau uso da magia com a chama essencial de Wynna.</em></p><p>Enquanto sua <em>Aura Sagrada</em> estiver ativa, no início de seus turnos, você gera um efeito semelhante a <em>Dissipar Magia</em> (usando Vontade no lugar de Misticismo) em criaturas e objetos a sua escolha na área. Para cada círculo de magia dissipada dessa forma, seu conjurador sofre 1d8+1 pontos de dano de essência.</p>'
    }),
    distPower('Inquisidor de Wynna', 'Refletir Magia', {
      page: 107,
      execucao: 'reaction',
      custo: 6,
      img: P.protecaoContraMagia,
      requisitos: 'outros dois poderes da distinção.',
      description: '<p><em>Os inquisidores se esforçam para aproveitar ao máximo o dom de Wynna, redirecionando energia arcana mal utilizada de volta para quem a emitiu.</em></p><p>Quando passa em um teste de resistência contra uma habilidade mágica, você pode gastar 6 PM para refletir esse efeito de volta à sua fonte. Você não sofre nenhum efeito da habilidade (outros alvos são afetados normalmente) e a fonte é afetada por ela como se fosse um dos alvos originais (a fonte ainda tem direito a quaisquer testes de resistência contra a habilidade).</p>',
      magico: true
    }),
    distPower('Inquisidor de Wynna', 'Veredito Inquisitorial', {
      page: 107,
      execucao: 'free',
      custo: 6,
      img: P.golpeDivino,
      requisitos: 'quatro outros poderes da distinção.',
      description: '<p><em>Os inquisidores de Wynna podem remover as bênçãos da Deusa daqueles que as empregam para o mal.</em></p><p>Quando usa <em>Golpe Purificador</em>, você pode gastar +6 PM. Se fizer isso e acertar o ataque, você atrapalha o fluxo de mana do alvo: até o fim da cena, a próxima vez que ele for executar uma ação com um custo em PM, deve fazer um teste de Vontade oposto ao resultado do seu teste de ataque. Se falhar, a ação não tem efeito (mas os PM são gastos mesmo assim).</p>',
      magico: true
    })
  ];
}

module.exports = buildDistincoes1;
