#!/usr/bin/env node
/**
 * Tabelas de Rolagem (RollTables) v3.1.1 — PUB-LIVRO-BASICO
 * (Tormenta 20 — Jogo do Ano — Livro Básico)
 *
 * Extraídas verbatim dos Capítulos 6 (O Mestre, pp. 263–279) e 8 (Recompensas, pp. 330–347).
 * Exporta função retornando specs prontas para `v3-pack-writer.js` (`buildRollTable({ ...tSpec, folder: null })`).
 */

const { FONTE_LABEL, ICONS, safeIcon } = require('./helpers');

function res(min, max, text, img = 'icons/svg/d20-black.svg') {
  return {
    type: 0,
    range: [min, max],
    weight: max - min + 1,
    text,
    img
  };
}

function makeTable({ name, formula, description, page, img, results }) {
  return {
    name,
    formula,
    description: `${description} (${FONTE_LABEL}, p. ${page})`,
    img: safeIcon(img, ICONS.svgSkills),
    replacement: true,
    displayRoll: true,
    results
  };
}

function buildTables() {
  return [
    // =========================================================================
    // CAPÍTULO 6 — O MESTRE
    // =========================================================================

    makeTable({
      name: 'Tabela 6-2: Ideias de Masmorras',
      formula: '1d20',
      description: 'Conceitos aleatórios para aventuras em masmorras.',
      page: 263,
      img: ICONS.svgSkills,
      results: [
        res(1, 1, 'Complexo de cavernas subterrâneas'),
        res(2, 2, 'Mina abandonada'),
        res(3, 3, 'Templo de um deus maligno'),
        res(4, 4, 'Esgotos da cidade'),
        res(5, 5, 'Castelo de um déspota'),
        res(6, 6, 'Torre de um mago louco'),
        res(7, 7, 'Moinho da vila'),
        res(8, 8, 'Armazém no porto'),
        res(9, 9, 'Ruínas de uma civilização perdida'),
        res(10, 10, 'Fortaleza anã abandonada'),
        res(11, 11, 'Mansão assombrada'),
        res(12, 12, 'Prisão da cidade'),
        res(13, 13, 'Caverna submersa'),
        res(14, 14, 'Gruta usada como covil por um monstro'),
        res(15, 15, 'Biblioteca mágica'),
        res(16, 16, 'Galeão encalhado'),
        res(17, 17, 'Labirinto feito para proteger um tesouro'),
        res(18, 18, 'Manicômio repleto de vilões insanos'),
        res(19, 19, 'Vulcão inativo'),
        res(20, 20, 'Castelo nas nuvens')
      ]
    }),

    makeTable({
      name: 'Tabela 6-3: Portas',
      formula: '1d5',
      description: 'Redução de dano, pontos de vida e CD de Força (encontrão ou chute) por tipo de porta.',
      page: 265,
      img: ICONS.svgSkills,
      results: [
        res(1, 1, 'Madeira — RD 5 | PV 20 | CD 15'),
        res(2, 2, 'Madeira reforçada — RD 5 | PV 30 | CD 20'),
        res(3, 3, 'Pedra — RD 8 | PV 100 | CD 25'),
        res(4, 4, 'Ferro — RD 10 | PV 100 | CD 25'),
        res(5, 5, 'Grade — RD 10 | PV 60 | CD 20')
      ]
    }),

    makeTable({
      name: 'Tabela 6-4: Viagens',
      formula: '1d5',
      description: 'Velocidade de viagem por hora (Deslocamento x 0,5 km) e por dia (por hora x 8 km) em terreno aberto e clima bom.',
      page: 270,
      img: ICONS.botas,
      results: [
        res(1, 1, 'Deslocamento 4,5m — Por hora: 2,25km | Por dia: 18km'),
        res(2, 2, 'Deslocamento 6m — Por hora: 3km | Por dia: 24km'),
        res(3, 3, 'Deslocamento 7,5m — Por hora: 3,75km | Por dia: 30km'),
        res(4, 4, 'Deslocamento 9m — Por hora: 4,5km | Por dia: 36km'),
        res(5, 5, 'Deslocamento 12m — Por hora: 6km | Por dia: 48km')
      ]
    }),

    makeTable({
      name: 'Tabela 6-5: Eventos de Perseguições',
      formula: '1d20',
      description: 'Eventos aleatórios (obstáculos e atalhos) rolados uma vez por rodada em perseguições.',
      page: 274,
      img: ICONS.botas,
      results: [
        res(1, 6, 'Nenhum'),
        res(7, 8, 'Obstáculo — Força CD 15 — Pilha de caixotes bloqueia o caminho.'),
        res(9, 10, 'Obstáculo — Acrobacia CD 20 — Frutas caídas deixam o piso escorregadio.'),
        res(11, 12, 'Obstáculo — Reflexos CD 20 — Barris rolam pela rua.'),
        res(13, 14, 'Obstáculo — Intimidação CD 20 — Multidão impede a passagem.'),
        res(15, 16, 'Atalho — Adestramento CD 20 — Carroça na qual se pode tentar subir.'),
        res(17, 18, 'Atalho — Força CD 15 — Caminho mais curto, mas bloqueado.'),
        res(19, 20, 'Atalho — Percepção CD 20 — Ruelas labirínticas, nas quais se pode cortar caminho ou se perder.')
      ]
    }),

    makeTable({
      name: 'Tabela 6-6: Desafios de Buscas',
      formula: '2d12',
      description: 'Terceira perícia aleatória para ações de Busca no tempo entre aventuras (CD 20 + metade do nível).',
      page: 279,
      img: ICONS.livro,
      results: [
        res(2, 2, 'Misticismo — Decifrar uma runa'),
        res(3, 3, 'Adestramento — Acalmar uma fera'),
        res(4, 4, 'Conhecimento — Traduzir um texto antigo'),
        res(5, 5, 'Enganação — Participar de uma intriga'),
        res(6, 6, 'Cura — Tratar um veneno'),
        res(7, 7, 'Iniciativa — Perseguir um bandido'),
        res(8, 8, 'Intimidação — Negociar com um criminoso'),
        res(9, 9, 'Investigação — Descobrir uma localização'),
        res(10, 10, 'Reflexos — Evitar um desmoronamento'),
        res(11, 11, 'Atletismo — Escalar um penhasco'),
        res(12, 12, 'Percepção — Evitar uma emboscada'),
        res(13, 13, 'Sobrevivência — Atravessar os ermos'),
        res(14, 14, 'Fortitude — Tolerar clima ruim'),
        res(15, 15, 'Diplomacia — Negociar com um mercador'),
        res(16, 16, 'Furtividade — Infiltrar-se num lugar'),
        res(17, 17, 'Acrobacia — Atravessar uma ravina'),
        res(18, 18, 'Intuição — Elucidar um enigma'),
        res(19, 19, 'Vontade — Resistir a uma maldição'),
        res(20, 20, 'Luta — Defender-se de um monstro'),
        res(21, 21, 'Jogatina — Apostar com as fadas'),
        res(22, 22, 'Nobreza — Participar de um baile'),
        res(23, 23, 'Religião — Entender um presságio'),
        res(24, 24, 'Guerra — Atravessar um campo de batalha')
      ]
    }),

    makeTable({
      name: 'Tabela 6-7: Recompensas de Buscas',
      formula: '1d6',
      description: 'Recompensas aleatórias para buscas bem-sucedidas (2 sucessos = 1 recompensa; 3 sucessos = 2 recompensas).',
      page: 279,
      img: ICONS.gema,
      results: [
        res(1, 1, 'Tesouro (riqueza)'),
        res(2, 2, 'Favor'),
        res(3, 3, 'Tesouro (item)'),
        res(4, 4, 'Informação'),
        res(5, 5, 'Tesouro (ambos)'),
        res(6, 6, 'Poder')
      ]
    }),

    makeTable({
      name: 'Tabela 6-7: Castigos de Buscas',
      formula: '1d6',
      description: 'Castigos aleatórios para buscas sem nenhum sucesso (0 sucessos = 1 castigo).',
      page: 279,
      img: ICONS.venenoPoder,
      results: [
        res(1, 1, 'Ruína (menor)'),
        res(2, 2, 'Abalo'),
        res(3, 3, 'Complicação'),
        res(4, 4, 'Ferimento'),
        res(5, 5, 'Maldição'),
        res(6, 6, 'Ruína (maior)')
      ]
    }),

    // =========================================================================
    // CAPÍTULO 8 — RECOMPENSAS
    // =========================================================================

    makeTable({
      name: 'Tabela 8-2: Riquezas Menores',
      formula: '1d100',
      description: 'Itens sem uso prático, mas valiosos (coluna Menor). Entre parênteses: espaços ocupados.',
      page: 330,
      img: ICONS.gema,
      results: [
        res(1, 25, '4d4 T$ (10) — Ágata ou hematita (1/2); barril de farinha ou gaiola com galinhas (5).'),
        res(26, 40, '1d4x10 T$ (25) — Quartzo rosa ou topázio (1/2); caixa de tabaco ou rolo de linho (1); jarro de especiarias, como canela, gorad, pimenta ou sal (2).'),
        res(41, 55, '2d4x10 T$ (50) — Bracelete de ouro finamente trabalhado (1/2); estatueta de osso ou marfim entalhado ou rolo de seda (1); vaso de prata (2).'),
        res(56, 70, '4d6x10 T$ (140) — Ametista ou pérola branca (1/2); lingote de prata ou cálice de prata com gemas de lápis-lazúli (1); tapeçaria grande e bem-feita de lã (5).'),
        res(71, 85, '1d6x100 T$ (350) — Alexandrita ou pérola negra (1/2); espada cerimonial ornada com prata e gema negra no cabo ou pente de prata com pedras preciosas (1).'),
        res(86, 95, '2d6x100 T$ (700) — Pente em forma de dragão com olhos de gema vermelha (1); harpa de madeira exótica com ornamentos de zircão e marfim (5).'),
        res(96, 99, '2d8x100 T$ (900) — Opala negra ou tapa-olho com um olho falso de safira (1/2); luva bordada e adornada com gemas ou pingente de opala vermelha com corrente de ouro (1); lingote de ouro ou pintura antiga (2).'),
        res(100, 100, '4d10x100 T$ (2.200) — Esmeralda verde ou pingente de safira (1/2); caixinha de música de ouro ou tornozeleira com gemas (1); manto bordado em veludo e seda com inúmeras pedras preciosas (2).')
      ]
    }),

    makeTable({
      name: 'Tabela 8-2: Riquezas Médias',
      formula: '1d100',
      description: 'Itens sem uso prático, mas valiosos (coluna Média). Entre parênteses: espaços ocupados.',
      page: 330,
      img: ICONS.gema,
      results: [
        res(1, 10, '2d4x10 T$ (50) — Bracelete de ouro finamente trabalhado (1/2); estatueta de osso ou marfim entalhado ou rolo de seda (1); vaso de prata (2).'),
        res(11, 30, '4d6x10 T$ (140) — Ametista ou pérola branca (1/2); lingote de prata ou cálice de prata com gemas de lápis-lazúli (1); tapeçaria grande e bem-feita de lã (5).'),
        res(31, 50, '1d6x100 T$ (350) — Alexandrita ou pérola negra (1/2); espada cerimonial ornada com prata e gema negra no cabo ou pente de prata com pedras preciosas (1).'),
        res(51, 65, '2d6x100 T$ (700) — Pente em forma de dragão com olhos de gema vermelha (1); harpa de madeira exótica com ornamentos de zircão e marfim (5).'),
        res(66, 80, '2d8x100 T$ (900) — Opala negra ou tapa-olho com um olho falso de safira (1/2); luva bordada e adornada com gemas ou pingente de opala vermelha com corrente de ouro (1); lingote de ouro ou pintura antiga (2).'),
        res(81, 90, '4d10x100 T$ (2.200) — Esmeralda verde ou pingente de safira (1/2); caixinha de música de ouro ou tornozeleira com gemas (1); manto bordado em veludo e seda com inúmeras pedras preciosas (2).'),
        res(91, 95, '6d12x100 T$ (3.900) — Anel de prata e safira ou correntinha com pequenas pérolas rosas, diamante branco (1/2); ídolo de ouro puro maciço (5).'),
        res(96, 99, '2d10x1.000 T$ (11.000) — Anel de ouro e rubi ou diamante vermelho (1/2); conjunto de taças de ouro decoradas com esmeraldas (2).'),
        res(100, 100, '6d8x1.000 T$ (27.000) — Coroa de ouro adornada com centenas de gemas, pertencente a um antigo monarca (1); baú de mitral com coleção de diamantes (2).')
      ]
    }),

    makeTable({
      name: 'Tabela 8-2: Riquezas Maiores',
      formula: '1d100',
      description: 'Itens sem uso prático, mas valiosos (coluna Maior). Entre parênteses: espaços ocupados.',
      page: 330,
      img: ICONS.joia,
      results: [
        res(1, 5, '1d6x100 T$ (350) — Alexandrita ou pérola negra (1/2); espada cerimonial ornada com prata e gema negra no cabo ou pente de prata com pedras preciosas (1).'),
        res(6, 15, '2d6x100 T$ (700) — Pente em forma de dragão com olhos de gema vermelha (1); harpa de madeira exótica com ornamentos de zircão e marfim (5).'),
        res(16, 25, '2d8x100 T$ (900) — Opala negra ou tapa-olho com um olho falso de safira (1/2); luva bordada e adornada com gemas ou pingente de opala vermelha com corrente de ouro (1); lingote de ouro ou pintura antiga (2).'),
        res(26, 40, '4d10x100 T$ (2.200) — Esmeralda verde ou pingente de safira (1/2); caixinha de música de ouro ou tornozeleira com gemas (1); manto bordado em veludo e seda com inúmeras pedras preciosas (2).'),
        res(41, 60, '6d12x100 T$ (3.900) — Anel de prata e safira ou correntinha com pequenas pérolas rosas, diamante branco (1/2); ídolo de ouro puro maciço (5).'),
        res(61, 75, '2d10x1.000 T$ (11.000) — Anel de ouro e rubi ou diamante vermelho (1/2); conjunto de taças de ouro decoradas com esmeraldas (2).'),
        res(76, 85, '6d8x1.000 T$ (27.000) — Coroa de ouro adornada com centenas de gemas, pertencente a um antigo monarca (1); baú de mitral com coleção de diamantes (2).'),
        res(86, 95, '1d10x10.000 T$ (55.000) — Arca de madeira reforçada repleta de lingotes de prata e ouro, além de pedras preciosas de vários tipos (20).'),
        res(96, 100, '4d12x10.000 T$ (260.000) — Uma sala forrada de moedas! Mover todo esse dinheiro exige trabalhadores e carroças (ou outra ideia por parte dos jogadores), além de atrair a atenção de bandidos, coletores de impostos e aproveitadores de vários tipos...')
      ]
    }),

    makeTable({
      name: 'Tabela 8-3: Itens Diversos',
      formula: '1d100',
      description: 'Itens diversos encontrados como tesouro.',
      page: 331,
      img: ICONS.mochila,
      results: [
        res(1, 2, 'Ácido'),
        res(3, 4, 'Água benta'),
        res(5, 5, 'Alaúde élfico'),
        res(6, 6, 'Algemas'),
        res(7, 8, 'Baga-de-fogo'),
        res(9, 23, 'Bálsamo restaurador'),
        res(24, 24, 'Bandana'),
        res(25, 25, 'Bandoleira de poções'),
        res(26, 30, 'Bomba'),
        res(31, 31, 'Botas reforçadas'),
        res(32, 32, 'Camisa bufante'),
        res(33, 33, 'Capa esvoaçante'),
        res(34, 34, 'Capa pesada'),
        res(35, 35, 'Casaco longo'),
        res(36, 36, 'Chapéu arcano'),
        res(37, 38, 'Coleção de livros'),
        res(39, 40, 'Cosmético'),
        res(41, 42, 'Dente-de-dragão'),
        res(43, 43, 'Enfeite de elmo'),
        res(44, 44, 'Elixir do amor'),
        res(45, 46, 'Equipamento de viagem'),
        res(47, 56, 'Essência de mana'),
        res(57, 57, 'Estojo de disfarces'),
        res(58, 58, 'Farrapos de ermitão'),
        res(59, 59, 'Flauta mística'),
        res(60, 66, 'Fogo alquímico'),
        res(67, 67, 'Gorro de ervas'),
        res(68, 69, 'Líquen lilás'),
        res(70, 70, 'Luneta'),
        res(71, 71, 'Luva de pelica'),
        res(72, 73, 'Maleta de medicamentos'),
        res(74, 74, 'Manopla'),
        res(75, 75, 'Manto eclesiástico'),
        res(76, 78, 'Mochila de aventureiro'),
        res(79, 80, 'Musgo púrpura'),
        res(81, 81, 'Organizador de pergaminhos'),
        res(82, 83, 'Ossos de monstro'),
        res(84, 85, 'Pó de cristal'),
        res(86, 87, 'Pó de giz'),
        res(88, 88, 'Pó do desaparecimento'),
        res(89, 89, 'Robe místico'),
        res(90, 91, 'Saco de sal'),
        res(92, 92, 'Sapatos de camurça'),
        res(93, 94, 'Seixo de âmbar'),
        res(95, 95, 'Sela'),
        res(96, 96, 'Tabardo'),
        res(97, 97, 'Traje da corte'),
        res(98, 99, 'Terra de cemitério'),
        res(100, 100, 'Veste de seda')
      ]
    }),

    makeTable({
      name: 'Tabela 8-4: Equipamento — Tipo',
      formula: '1d6',
      description: 'Define o tipo de equipamento (ou item superior) encontrado como tesouro antes de rolar nas tabelas 8-4 e 8-5.',
      page: 330,
      img: ICONS.espadaLonga,
      results: [
        res(1, 3, 'Arma'),
        res(4, 5, 'Armadura ou escudo'),
        res(6, 6, 'Esotérico')
      ]
    }),

    makeTable({
      name: 'Tabela 8-4: Equipamento — Armas',
      formula: '1d100',
      description: 'Armas e munições aleatórias para tesouros e geração de armas superiores/mágicas.',
      page: 331,
      img: ICONS.espadaLonga,
      results: [
        res(1, 3, 'Adaga'),
        res(4, 5, 'Alabarda'),
        res(6, 7, 'Alfange'),
        res(8, 10, 'Arco curto'),
        res(11, 13, 'Arco longo'),
        res(14, 15, 'Azagaia'),
        res(16, 16, 'Balas (20)'),
        res(17, 18, 'Besta leve'),
        res(19, 20, 'Besta pesada'),
        res(21, 23, 'Bordão'),
        res(24, 24, 'Chicote'),
        res(25, 27, 'Cimitarra'),
        res(28, 30, 'Clava'),
        res(31, 31, 'Corrente de espinhos'),
        res(32, 33, 'Espada bastarda'),
        res(34, 38, 'Espada curta'),
        res(39, 43, 'Espada longa'),
        res(44, 46, 'Flechas (20)'),
        res(47, 49, 'Florete'),
        res(50, 51, 'Foice'),
        res(52, 53, 'Funda'),
        res(54, 55, 'Gadanho'),
        res(56, 56, 'Katana'),
        res(57, 59, 'Lança'),
        res(60, 60, 'Lança montada'),
        res(61, 63, 'Maça'),
        res(64, 66, 'Machadinha'),
        res(67, 67, 'Machado anão'),
        res(68, 70, 'Machado de batalha'),
        res(71, 73, 'Machado de guerra'),
        res(74, 74, 'Machado táurico'),
        res(75, 76, 'Mangual'),
        res(77, 77, 'Marreta'),
        res(78, 80, 'Martelo de guerra'),
        res(81, 83, 'Montante'),
        res(84, 84, 'Mosquete'),
        res(85, 85, 'Pedras (20)'),
        res(86, 88, 'Picareta'),
        res(89, 90, 'Pique'),
        res(91, 92, 'Pistola'),
        res(93, 93, 'Rede'),
        res(94, 96, 'Tacape'),
        res(97, 98, 'Tridente'),
        res(99, 100, 'Virotes (20)')
      ]
    }),

    makeTable({
      name: 'Tabela 8-4: Equipamento — Armaduras & Escudos',
      formula: '1d100',
      description: 'Armaduras e escudos aleatórios para tesouros e geração de itens superiores/mágicos.',
      page: 331,
      img: ICONS.armaduraCompleta,
      results: [
        res(1, 5, 'Couro'),
        res(6, 10, 'Brunea'),
        res(11, 25, 'Completa'),
        res(26, 30, 'Cota de malha'),
        res(31, 45, 'Couraça'),
        res(46, 55, 'Couro batido'),
        res(56, 65, 'Escudo leve'),
        res(66, 80, 'Escudo pesado'),
        res(81, 85, 'Gibão de peles'),
        res(86, 90, 'Loriga segmentada'),
        res(91, 100, 'Meia armadura')
      ]
    }),

    makeTable({
      name: 'Tabela 8-4: Equipamento — Esotéricos',
      formula: '1d100',
      description: 'Itens esotéricos aleatórios para tesouros e geração de itens superiores.',
      page: 331,
      img: ICONS.esoterico,
      results: [
        res(1, 10, 'Bolsa de pó'),
        res(11, 25, 'Cajado arcano'),
        res(26, 35, 'Cetro elemental'),
        res(36, 42, 'Costela de lich'),
        res(43, 50, 'Dedo de ente'),
        res(51, 55, 'Luva de ferro'),
        res(56, 65, 'Medalhão de prata'),
        res(66, 75, 'Orbe cristalino'),
        res(76, 85, 'Tomo hermético'),
        res(86, 100, 'Varinha arcana')
      ]
    }),

    makeTable({
      name: 'Tabela 8-5: Itens Superiores — Armas',
      formula: '1d100',
      description: 'Melhorias aleatórias para armas superiores. 1 = conta como duas melhorias (se o item só possuir uma, role novamente). 2 = role 1d6 na tabela Material Especial.',
      page: 332,
      img: ICONS.espadaLonga,
      results: [
        res(1, 10, 'Atroz¹ (conta como duas melhorias)'),
        res(11, 13, 'Banhada a ouro'),
        res(14, 23, 'Certeira'),
        res(24, 26, 'Cravejada de gemas'),
        res(27, 36, 'Cruel'),
        res(37, 39, 'Discreta'),
        res(40, 44, 'Equilibrada'),
        res(45, 48, 'Harmonizada'),
        res(49, 53, 'Injeção alquímica'),
        res(54, 55, 'Macabra'),
        res(56, 65, 'Maciça'),
        res(66, 75, 'Material especial² (role 1d6: 1 aço-rubi, 2 adamante, 3 gelo eterno, 4 madeira Tollon, 5 matéria vermelha, 6 mitral)'),
        res(76, 80, 'Mira telescópica'),
        res(81, 90, 'Precisa'),
        res(91, 100, 'Pungente¹ (conta como duas melhorias)')
      ]
    }),

    makeTable({
      name: 'Tabela 8-5: Itens Superiores — Armaduras & Escudos',
      formula: '1d100',
      description: 'Melhorias aleatórias para armaduras e escudos superiores. 1 = conta como duas melhorias (se o item só possuir uma, role novamente). 2 = role 1d6 na tabela Material Especial.',
      page: 332,
      img: ICONS.armaduraCompleta,
      results: [
        res(1, 15, 'Ajustada'),
        res(16, 19, 'Banhada a ouro'),
        res(20, 23, 'Cravejada de gemas'),
        res(24, 28, 'Delicada'),
        res(29, 32, 'Discreta'),
        res(33, 37, 'Espinhos'),
        res(38, 40, 'Macabra'),
        res(41, 50, 'Material especial² (role 1d6: 1 aço-rubi, 2 adamante, 3 gelo eterno, 4 madeira Tollon, 5 matéria vermelha, 6 mitral)'),
        res(51, 55, 'Polida'),
        res(56, 80, 'Reforçada'),
        res(81, 90, 'Selada'),
        res(91, 100, 'Sob medida¹ (conta como duas melhorias)')
      ]
    }),

    makeTable({
      name: 'Tabela 8-5: Itens Superiores — Esotéricos',
      formula: '1d100',
      description: 'Melhorias aleatórias para itens esotéricos superiores. 2 = role 1d6 na tabela Material Especial.',
      page: 332,
      img: ICONS.esoterico,
      results: [
        res(1, 4, 'Banhado a ouro'),
        res(5, 19, 'Canalizador'),
        res(20, 23, 'Cravejado de gemas'),
        res(24, 27, 'Discreto'),
        res(28, 42, 'Energético'),
        res(43, 57, 'Harmonizado'),
        res(58, 60, 'Macabro'),
        res(61, 69, 'Material especial² (role 1d6: 1 aço-rubi, 2 adamante, 3 gelo eterno, 4 madeira Tollon, 5 matéria vermelha, 6 mitral)'),
        res(70, 85, 'Poderoso'),
        res(86, 100, 'Vigilante')
      ]
    }),

    makeTable({
      name: 'Tabela 8-5: Material Especial',
      formula: '1d6',
      description: 'Define o material especial quando rolado na Tabela 8-5: Itens Superiores.',
      page: 332,
      img: ICONS.gema,
      results: [
        res(1, 1, 'Aço-rubi'),
        res(2, 2, 'Adamante'),
        res(3, 3, 'Gelo eterno'),
        res(4, 4, 'Madeira Tollon'),
        res(5, 5, 'Matéria vermelha'),
        res(6, 6, 'Mitral')
      ]
    }),

    makeTable({
      name: 'Tabela 8-8: Tipo de Item Mágico',
      formula: '1d6',
      description: 'Define o tipo de item mágico permanente encontrado como tesouro.',
      page: 330,
      img: ICONS.magiaPoder,
      results: [
        res(1, 2, 'Arma (role na Tabela 8-4 e Tabela 8-8)'),
        res(3, 3, 'Armadura ou escudo (role na Tabela 8-4 e Tabela 8-10)'),
        res(4, 6, 'Acessório (role na Tabela 8-13, 8-14 ou 8-15 conforme categoria)')
      ]
    }),

    makeTable({
      name: 'Tabela 8-8: Armas Mágicas',
      formula: '1d100',
      description: 'Encantos para armas mágicas. Role 1x (menor), 2x (média) ou 3x (maior). *Conta como dois encantos (para itens menores, role novamente).',
      page: 336,
      img: ICONS.espadaLonga,
      results: [
        res(1, 5, 'Ameaçadora — Duplica margem de ameaça'),
        res(6, 10, 'Anticriatura — Bônus contra tipo de criatura (1d6: 1 animal, 2 construto, 3 espírito, 4 monstro, 5 morto-vivo, 6 uma raça de humanoides)'),
        res(11, 12, 'Arremesso — Pode ser arremessada'),
        res(13, 14, 'Assassina — Aumenta ataque furtivo'),
        res(15, 16, 'Caçadora — Ignora camuflagem leve e total e cobertura leve'),
        res(17, 21, 'Congelante — +1d6 de dano de frio'),
        res(22, 23, 'Conjuradora — Pode guardar e lançar magias'),
        res(24, 28, 'Corrosiva — +1d6 de dano de ácido'),
        res(29, 30, 'Dançarina — Ataca sozinha'),
        res(31, 34, 'Defensora — Defesa +2'),
        res(35, 36, 'Destruidora — Bônus contra construtos'),
        res(37, 38, 'Dilacerante — +10 de dano em acertos críticos'),
        res(39, 40, 'Drenante — Crítico drena vítima'),
        res(41, 45, 'Elétrica — +1d6 de dano de eletricidade'),
        res(46, 46, 'Energética* — Bônus em ataque'),
        res(47, 48, 'Excruciante — Causa fraqueza'),
        res(49, 53, 'Flamejante — +1d6 de dano de fogo'),
        res(54, 63, 'Formidável — Ataque e dano +2'),
        res(64, 64, 'Lancinante* — Causa crítico terrível'),
        res(65, 72, 'Magnífica* — Ataque e dano +4'),
        res(73, 74, 'Piedosa — Dano não letal'),
        res(75, 76, 'Profana — Bônus contra devotos do Bem'),
        res(77, 78, 'Sagrada — Bônus contra devotos do Mal'),
        res(79, 80, 'Sanguinária — Causa sangramento'),
        res(81, 82, 'Trovejante — Causa atordoamento'),
        res(83, 84, 'Tumular — +1d8 de dano de trevas'),
        res(85, 88, 'Veloz — Fornece ataque extra'),
        res(89, 90, 'Venenosa — Causa envenenamento'),
        res(91, 100, 'Arma específica — Veja a Tabela 8-9')
      ]
    }),

    makeTable({
      name: 'Tabela 8-9: Armas Específicas',
      formula: '1d100',
      description: 'Armas mágicas específicas (todas são itens maiores e não podem receber encantos).',
      page: 337,
      img: ICONS.espadaLonga,
      results: [
        res(1, 5, 'Azagaia dos relâmpagos — T$ 30.000'),
        res(6, 15, 'Espada baronial — T$ 30.000'),
        res(16, 25, 'Lâmina da luz — T$ 45.000'),
        res(26, 30, 'Lança animalesca — T$ 45.000'),
        res(31, 35, 'Maça do terror — T$ 45.000'),
        res(36, 40, 'Florete fugaz — T$ 50.000'),
        res(41, 45, 'Cajado da destruição — T$ 60.000'),
        res(46, 50, 'Cajado da vida — T$ 60.000'),
        res(51, 55, 'Machado silvestre — T$ 70.000'),
        res(56, 60, 'Martelo de Doherimm — T$ 70.000'),
        res(61, 67, 'Arco do poder — T$ 90.000'),
        res(68, 72, 'Língua do deserto — T$ 90.000'),
        res(73, 77, 'Besta explosiva — T$ 100.000'),
        res(78, 82, 'Punhal sszzaazita — T$ 100.000'),
        res(83, 87, 'Espada sortuda — T$ 110.000'),
        res(88, 92, 'Avalanche — T$ 140.000'),
        res(93, 95, 'Cajado do poder — T$ 180.000'),
        res(96, 100, 'Vingadora sagrada — T$ 200.000')
      ]
    }),

    makeTable({
      name: 'Tabela 8-10: Armaduras & Escudos Mágicos',
      formula: '1d100',
      description: 'Encantos para armaduras e escudos mágicos. ¹Apenas escudos (para armaduras, role novamente). ²Conta como dois encantos (para itens menores, role novamente).',
      page: 339,
      img: ICONS.armaduraCompleta,
      results: [
        res(1, 6, 'Abascanto — Resistência contra magia'),
        res(7, 10, 'Abençoado — Resistência contra trevas'),
        res(11, 12, 'Acrobático — Bônus em Acrobacia'),
        res(13, 14, 'Alado — Deslocamento de voo 12m'),
        res(15, 16, 'Animado¹ — Escudo defende sozinho'),
        res(17, 18, 'Assustador — Causa efeito de medo'),
        res(19, 22, 'Cáustica — Resistência contra ácido'),
        res(23, 32, 'Defensor — Defesa +2'),
        res(33, 34, 'Escorregadio — Bônus para escapar'),
        res(35, 36, 'Esmagador¹ — Escudo causa mais dano'),
        res(37, 38, 'Fantasmagórico — Lança Manto de Sombras'),
        res(39, 40, 'Fortificado — Chance de ignorar crítico'),
        res(41, 44, 'Gélido — Resistência contra frio'),
        res(45, 54, 'Guardião² — Defesa +4'),
        res(55, 56, 'Hipnótico — Fascina inimigos'),
        res(57, 58, 'Ilusório — Camufla-se como item comum'),
        res(59, 62, 'Incandescente — Resistência contra fogo'),
        res(63, 68, 'Invulnerável — Redução de dano'),
        res(69, 72, 'Opaco — Redução de energia'),
        res(73, 78, 'Protetor — Resistência +2'),
        res(79, 80, 'Refletor — Reflete magia'),
        res(81, 84, 'Relampejante — Resistência contra eletricidade'),
        res(85, 86, 'Reluzente — Causa efeito de cegueira'),
        res(87, 88, 'Sombrio — Bônus em Furtividade'),
        res(89, 90, 'Zeloso — Atrai ataques em aliados'),
        res(91, 100, 'Item específico — Veja a Tabela 8-11')
      ]
    }),

    makeTable({
      name: 'Tabela 8-11: Armaduras & Escudos Específicos',
      formula: '1d100',
      description: 'Armaduras e escudos mágicos específicos (todos são itens maiores e não podem receber encantos).',
      page: 340,
      img: ICONS.escudoPesado,
      results: [
        res(1, 10, 'Cota élfica — T$ 30.000'),
        res(11, 20, 'Couro de monstro — T$ 36.000'),
        res(21, 25, 'Escudo do conjurador — T$ 45.000'),
        res(26, 32, 'Loriga do centurião — T$ 45.000'),
        res(33, 42, 'Manto da noite — T$ 45.000'),
        res(43, 49, 'Couraça do comando — T$ 45.000'),
        res(50, 59, 'Baluarte anão — T$ 50.000'),
        res(60, 66, 'Escudo espinhoso — T$ 50.000'),
        res(67, 76, 'Escudo do leão — T$ 50.000'),
        res(77, 83, 'Carapaça demoníaca — T$ 63.000'),
        res(84, 88, 'Escudo do eclipse — T$ 70.000'),
        res(89, 93, 'Escudo de Azgher — T$ 140.000'),
        res(94, 100, 'Armadura da luz — T$ 150.000')
      ]
    }),

    makeTable({
      name: 'Tabela 8-12: Poções',
      formula: '1d100',
      description: 'Poções, óleos e granadas mágicas aleatórias encontradas como tesouro.',
      page: 341,
      img: ICONS.pocao,
      results: [
        res(1, 1, 'Abençoar Alimentos (óleo) — T$ 30'),
        res(2, 3, 'Área Escorregadia (granada) — T$ 30'),
        res(4, 6, 'Arma Mágica (óleo) — T$ 30'),
        res(7, 7, 'Compreensão — T$ 30'),
        res(8, 15, 'Curar Ferimentos (2d8+2 PV) — T$ 30'),
        res(16, 18, 'Disfarce Ilusório — T$ 30'),
        res(19, 20, 'Escuridão (óleo) — T$ 30'),
        res(21, 22, 'Luz (óleo) — T$ 30'),
        res(23, 24, 'Névoa (granada) — T$ 30'),
        res(25, 26, 'Primor Atlético — T$ 30'),
        res(27, 28, 'Proteção Divina — T$ 30'),
        res(29, 30, 'Resistência a Energia — T$ 30'),
        res(31, 32, 'Sono — T$ 30'),
        res(33, 33, 'Suporte Ambiental — T$ 30'),
        res(34, 34, 'Tranca Arcana (óleo) — T$ 30'),
        res(35, 35, 'Visão Mística — T$ 30'),
        res(36, 36, 'Vitalidade Fantasma — T$ 30'),
        res(37, 38, 'Escudo da Fé (aprimoramento para duração cena) — T$ 120'),
        res(39, 40, 'Alterar Tamanho — T$ 270'),
        res(41, 42, 'Aparência Perfeita — T$ 270'),
        res(43, 43, 'Armamento da Natureza (óleo) — T$ 270'),
        res(44, 49, 'Bola de Fogo (granada) — T$ 270'),
        res(50, 51, 'Camuflagem Ilusória — T$ 270'),
        res(52, 53, 'Concentração de Combate (aprimoramento para duração cena) — T$ 270'),
        res(54, 62, 'Curar Ferimentos (4d8+4 PV) — T$ 270'),
        res(63, 66, 'Físico Divino — T$ 270'),
        res(67, 68, 'Mente Divina — T$ 270'),
        res(69, 70, 'Metamorfose — T$ 270'),
        res(71, 75, 'Purificação — T$ 270'),
        res(76, 77, 'Velocidade — T$ 270'),
        res(78, 79, 'Vestimenta da Fé (óleo) — T$ 270'),
        res(80, 80, 'Voz Divina — T$ 270'),
        res(81, 82, 'Arma Mágica (óleo; aprimoramento para bônus +3) — T$ 750'),
        res(83, 88, 'Curar Ferimentos (7d8+7 PV) — T$ 1.080'),
        res(89, 89, 'Físico Divino (aprimoramento para três atributos) — T$ 1.080'),
        res(90, 92, 'Invisibilidade (aprimoramento para duração cena) — T$ 1.080'),
        res(93, 96, 'Bola de Fogo (granada; aprimoramento para 10d6 de dano) — T$ 1.470'),
        res(97, 100, 'Curar Ferimentos (11d8+11 PV) — T$ 3.000')
      ]
    }),

    makeTable({
      name: 'Tabela 8-13: Acessórios Menores',
      formula: '1d100',
      description: 'Acessórios mágicos menores aleatórios.',
      page: 342,
      img: ICONS.anel,
      results: [
        res(1, 2, 'Anel do sustento — T$ 3.000'),
        res(3, 7, 'Bainha mágica — T$ 3.000'),
        res(8, 12, 'Corda da escalada — T$ 3.000'),
        res(13, 14, 'Ferraduras da velocidade — T$ 3.000'),
        res(15, 19, 'Garrafa da fumaça eterna — T$ 3.000'),
        res(20, 24, 'Gema da luminosidade — T$ 3.000'),
        res(25, 29, 'Manto élfico — T$ 3.000'),
        res(30, 34, 'Mochila de carga — T$ 3.000'),
        res(35, 40, 'Brincos da sagacidade — T$ 4.500'),
        res(41, 46, 'Luvas da delicadeza — T$ 4.500'),
        res(47, 52, 'Manoplas da força do ogro — T$ 4.500'),
        res(53, 59, 'Manto da resistência — T$ 4.500'),
        res(60, 65, 'Manto do fascínio — T$ 4.500'),
        res(66, 71, 'Pingente da sensatez — T$ 4.500'),
        res(72, 77, 'Torque do vigor — T$ 4.500'),
        res(78, 82, 'Chapéu do disfarce — T$ 6.000'),
        res(83, 84, 'Flauta fantasma — T$ 6.000'),
        res(85, 89, 'Lanterna da revelação — T$ 6.000'),
        res(90, 96, 'Anel da proteção — T$ 9.000'),
        res(97, 98, 'Anel do escudo mental — T$ 9.000'),
        res(99, 100, 'Pingente da saúde — T$ 9.000')
      ]
    }),

    makeTable({
      name: 'Tabela 8-14: Acessórios Médios',
      formula: '1d100',
      description: 'Acessórios mágicos médios aleatórios.',
      page: 343,
      img: ICONS.amuleto,
      results: [
        res(1, 4, 'Anel de telecinesia — T$ 10.500'),
        res(5, 8, 'Bola de cristal — T$ 10.500'),
        res(9, 10, 'Caveira maldita — T$ 10.500'),
        res(11, 14, 'Botas aladas — T$ 15.000'),
        res(15, 18, 'Braceletes de bronze — T$ 16.500'),
        res(19, 24, 'Anel da energia — T$ 21.000'),
        res(25, 30, 'Anel da vitalidade — T$ 21.000'),
        res(31, 34, 'Anel de invisibilidade — T$ 21.000'),
        res(35, 38, 'Braçadeiras do arqueiro — T$ 21.000'),
        res(39, 42, 'Brincos de Marah — T$ 21.000'),
        res(43, 46, 'Faixas do pugilista — T$ 21.000'),
        res(47, 50, 'Manto da aranha — T$ 21.000'),
        res(51, 54, 'Vassoura voadora — T$ 21.000'),
        res(55, 58, 'Símbolo abençoado — T$ 21.000'),
        res(59, 64, 'Amuleto da robustez — T$ 25.500'),
        res(65, 68, 'Botas velozes — T$ 25.500'),
        res(69, 74, 'Cinto da força do gigante — T$ 25.500'),
        res(75, 80, 'Coroa majestosa — T$ 25.500'),
        res(81, 86, 'Estola da serenidade — T$ 25.500'),
        res(87, 88, 'Manto do morcego — T$ 25.500'),
        res(89, 94, 'Pulseiras da celeridade — T$ 25.500'),
        res(95, 100, 'Tiara da sapiência — T$ 25.500')
      ]
    }),

    makeTable({
      name: 'Tabela 8-15: Acessórios Maiores',
      formula: '1d100',
      description: 'Acessórios mágicos maiores aleatórios.',
      page: 343,
      img: ICONS.coroa,
      results: [
        res(1, 2, 'Elmo do teletransporte — T$ 30.000'),
        res(3, 4, 'Gema da telepatia — T$ 30.000'),
        res(5, 9, 'Gema elemental — T$ 30.000'),
        res(10, 15, 'Manual da saúde corporal — T$ 30.000'),
        res(16, 21, 'Manual do bom exercício — T$ 30.000'),
        res(22, 27, 'Manual dos movimentos precisos — T$ 30.000'),
        res(28, 34, 'Medalhão de Lena — T$ 30.000'),
        res(35, 40, 'Tomo da compreensão — T$ 30.000'),
        res(41, 46, 'Tomo da liderança e influência — T$ 30.000'),
        res(47, 52, 'Tomo dos grandes pensamentos — T$ 30.000'),
        res(53, 57, 'Anel refletor — T$ 51.000'),
        res(58, 60, 'Cinto do campeão — T$ 51.000'),
        res(61, 67, 'Colar guardião — T$ 51.000'),
        res(68, 72, 'Estatueta animista — T$ 51.000'),
        res(73, 77, 'Anel da liberdade — T$ 60.000'),
        res(78, 82, 'Tapete voador — T$ 60.000'),
        res(83, 87, 'Braceletes de ouro — T$ 64.500'),
        res(88, 89, 'Espelho da oposição — T$ 75.000'),
        res(90, 94, 'Robe do arquimago — T$ 90.000'),
        res(95, 96, 'Orbe das tempestades — T$ 97.500'),
        res(97, 98, 'Anel da regeneração — T$ 150.000'),
        res(99, 100, 'Espelho do aprisionamento — T$ 150.000')
      ]
    }),

    makeTable({
      name: 'O Baralho do Caos',
      formula: '1d100',
      description: 'Cartas sacadas ao dizer "Eu aposto tudo" (role novamente resultados repetidos).',
      page: 347,
      img: ICONS.joia,
      results: [
        res(1, 5, 'Abismo — Receba redução de dano'),
        res(6, 9, 'Amigo — Um de seus parceiros o trai'),
        res(10, 14, 'Anel — +5 pontos de mana'),
        res(15, 19, 'Árvore — +10 pontos de vida'),
        res(20, 24, 'Coração — +1 em um atributo a sua escolha'),
        res(25, 28, 'Crânio — Enfrente cópia sombria'),
        res(29, 33, 'Donzela — Derrote um monstro e suba de nível'),
        res(34, 38, 'Fogo — Ressuscite quando morrer'),
        res(39, 43, 'Gema — Receba tesouro mundano'),
        res(44, 48, 'Lua — Receba 1d4 Desejos'),
        res(49, 52, 'Martelo — Perca todos os itens mágicos'),
        res(53, 56, 'Noite — –1 em todos os testes de resistência'),
        res(57, 60, 'Presas — Perca dinheiro e itens mundanos'),
        res(61, 65, 'Servo — Receba os serviços de um espírito'),
        res(66, 70, 'Sol — Receba uma arma mágica maior'),
        res(71, 75, 'Tentáculo — –1 em um atributo aleatório'),
        res(76, 80, 'Tolo — Perca 10.000 XP e saque outra carta'),
        res(81, 85, 'Trono — +2 em Diplomacia e um feudo'),
        res(86, 90, 'Vizir — Receba a resposta para uma pergunta'),
        res(91, 94, 'Nada — Escape de um perigo qualquer'),
        res(95, 98, 'Vazio — Sua alma deixa seu corpo'),
        res(99, 100, 'Curinga — Ganhe 10.000 XP ou saque mais duas cartas')
      ]
    })
  ];
}

module.exports = buildTables;
