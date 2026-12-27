#!/usr/bin/env node
/**
 * Tabelas de Rolagem (RollTables) v3.2.1 — PUB-HEROIS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Heróis de Arton)
 *
 * Extraídas diretamente de `catalogo/materiais/PUB-HEROIS-DE-ARTON/extracao.json`:
 *   - Cap. 1: Tabelas 1-24 a 1-29 (PDF pp. 98–103 / livro pp. 96–101)
 *   - Cap. 3: Tabelas 3-13 a 3-15 (PDF p. 272 / livro p. 270)
 *   - Cap. 4: Tabelas 4-3 a 4-6, Templo do Conflito Eterno (PDF p. 313 / livro p. 311) e Tabela 4-13 + sub-tabelas de Domínio (PDF pp. 300–305, 327–329 / livro pp. 298–303, 325–327)
 *
 * Exporta função retornando specs prontas para `v3-pack-writer.js` (`buildRollTable`).
 * Todas as faixas (`range`) cobrem exatamente o intervalo da `formula` sem lacunas nem sobreposições.
 */

const { FONTE_LABEL, ICONS, safeIcon } = require('./helpers');

function res(min, max, text, img = ICONS.svgSkills) {
  return {
    type: 0,
    range: [min, max],
    weight: max - min + 1,
    text,
    img: safeIcon(img, ICONS.svgSkills)
  };
}

function sequentialResults(items, img = ICONS.svgSkills) {
  return items.map((text, idx) => res(idx + 1, idx + 1, text, img));
}

function raceNameResults(names, img = ICONS.svgSkills) {
  return names.map((text, idx) => {
    const min = idx * 3 + 1;
    const max = idx === names.length - 1 ? 100 : min + 2;
    return res(min, max, text, img);
  });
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

const NOMES_HUMANO = [
  'Hekker', 'Dinlana', 'Mouvo', 'Khalmyrian', 'Pidder', 'Baziare', 'Vikkander', 'Andara',
  'Darezio', 'Natuwa', 'Orsen', 'Kevan', 'Tariana', 'Valk', 'Ergol', 'Rilena',
  'Neria', 'Vosser', 'Zilth', 'Xandara', 'Belazio', 'Egriana', 'Molden', 'Nilga',
  'Phadra', 'Riales', 'Portina', 'Holdavir', 'Yohll', 'Astri', 'Merthik', 'Zasdre',
  'Agnigg', 'Shivar'
];

const NOMES_ANAO = [
  'Bobrum', 'Arthoram', 'Dharumm', 'Dharva', 'Khodharann', 'Thyrmah', 'Movadhimm', 'Kharadhan',
  'Vosthanum', 'Dhenomm', 'Khetradann', 'Vorthrerem', 'Theratra', 'Mondhom', 'Dhozardhum', 'Hiradramm',
  'Ghoridri', 'Mondharum', 'Dhervadhara', 'Heredrimatrim', 'Dhorelonn', 'Khedrurenn', 'Thovattor', 'Mortherimm',
  'Vothramin', 'Gaudrimm', 'Darandor', 'Vormmir', 'Dondarann', 'Thammira', 'Gadhara', 'Rhommar',
  'Drovathir', 'Bovidharimm'
];

const NOMES_DAHLLAN = [
  'Calixta', 'Tulipa', 'Briara', 'Nalia', 'Íris', 'Lily', 'Suyane', 'Rennia',
  'Asteria', 'Dahl', 'Ione', 'Estrelícia', 'Fresia', 'Ianth', 'Gardenia', 'Ninfania',
  'Zandedia', 'Dianthia', 'Calen', 'Neruma', 'Flora', 'Gerbera', 'Hortensia', 'Ixare',
  'Choe', 'Trelitzia', 'Echaea', 'Alpinia', 'Limeria', 'Crisântemo', 'Ergilla', 'Hedera',
  'Ocarya', 'Lisana'
];

const NOMES_ELFO = [
  'Assalan', 'Dandalla', 'Thissalorian', 'Yollaria', 'Mivandre', 'Aerillodala', 'Phasdalian', 'Govandar',
  'Morvalane', 'Cissalia', 'Erhamadoren', 'Tallamasser', 'Nielerendalan', 'Yavallan', 'Manalliare', 'Ellanva',
  'Gillianare', 'Narallandan', 'Ansalloron', 'Ollarandhan', 'Gandolarane', 'Glorillaniavar', 'Nidallarian', 'Denore',
  'Allava', 'Ceris', 'Mantalla', 'Dallantalla', 'Talleslena', 'Allarandre', 'Vallissaris', 'Nillandra',
  'Missariel', 'Yanara'
];

const NOMES_GOBLIN = [
  'Molon', 'Kralik', 'Tarak', 'Blakon', 'Xismo', 'Zakor', 'Takor', 'Tuzu',
  'Tapak', 'Kinika', 'Tavog', 'Golak', 'Bogg', 'Zitt', 'Vulma', 'Karcar',
  'Gogola', 'Gork', 'Pakkug', 'Dondon', 'Raska', 'Digg', 'Pottak', 'Kazunk',
  'Bink', 'Fahuk', 'Matran', 'Xesto', 'Kovvo', 'Badum', 'Geria', 'Kekke',
  'Orgg', 'Nithuk'
];

const NOMES_HYNNE = [
  'Dulla', 'Donatto', 'Minna', 'Colita', 'Melano', 'Ortho', 'Guévio', 'Lelia',
  'Diggo', 'Bolim', 'Everla', 'Nando', 'Moringa', 'Basil', 'Tenga', 'Malvio',
  'Tom', 'Dida', 'Gelisa', 'Binoto', 'Tutu', 'Lanito', 'Aggario', 'Prilla',
  'Poltan', 'Bilda', 'Moira', 'Vanne', 'Gombo', 'Erdesta', 'Lazzo', 'Pimb',
  'Orrs', 'Ollir'
];

const NOMES_MINOTAURO = [
  'Caius', 'Lorcus', 'Crassis', 'Tissius', 'Mantorio', 'Astilus', 'Khoskar', 'Blarandus',
  'Taelio', 'Cradus', 'Zhabur', 'Halssinos', 'Ianaris', 'Iosalis', 'Tarkan', 'Erius',
  'Eradorio', 'Ocretio', 'Maxandus', 'Issius', 'Lekariu', 'Pallis', 'Ghandor', 'Quindalio',
  'Spurtius', 'Pondus', 'Sarius', 'Tenalidis', 'Lortamus', 'Gaellio', 'Daxidus', 'Flanattus',
  'Maxxius', 'Avenius'
];

const NOMES_QAREEN = [
  'Narav', 'Quedan', 'Sarid', 'Ahtan', 'Alzon', 'Maquet', 'Arid', 'Bihalla',
  'Tahid', 'Ubb', 'Rahllira', 'Jehel', 'Murad', 'Zilla', 'Hesan', 'Pharid',
  'Narud', 'Suhed', 'Dazalid', 'Zorima', 'Quotora', 'Ynari', 'Jolid', 'Tazif',
  'Palan', 'Zaldonay', 'Alnari', 'Jeddar', 'Ishazar', 'Belnira', 'Haddan', 'Olara',
  'Persite', 'Razzi'
];

const APARENCIA_100 = [
  'Cabelo muito longo',
  'Cicatriz em forma de X no rosto',
  'Dentes de metal',
  'Parece muito fraco (independente de For ou Con)',
  'Muito alto',
  'Manchas na pele',
  'Careca lustrosa',
  'Barba ou seios grandes',
  'Tatuagem do deus do qual é devoto',
  'Parece muito forte (independente de For ou Con)',
  'Corpo troncudo',
  'Orelhas maiores que o normal',
  'Cabelos grisalhos',
  'Olhos totalmente brancos',
  'Parece mais velho do que é',
  'Parece mais novo do que é',
  'Usa sombra nos olhos',
  'Corcunda, mas musculoso',
  'Um olho branco (mas enxerga normalmente)',
  'Sempre usa chapéu',
  'Bochechas rosadas',
  'Orelhas pontudas (ou arredondadas, se o normal da raça for serem pontudas)',
  'Postura impecável',
  'Voz muito grossa',
  'Sardento',
  'Nariz quebrado',
  'Unhas muito compridas',
  'Usa muitas joias',
  'Calvo ou laterais raspadas',
  'Tatuagens no rosto',
  'Cabelo trançado',
  'Cicatriz no pescoço',
  'Usa penteados exuberantes',
  'Olhos de cores diferentes',
  'Pata de animal (coelho, gato) no lugar dos pés',
  'Perna protética',
  'Grande cicatriz no peito',
  'Usa roupas da moda',
  'Penduricalhos nos cabelos ou na barba',
  'Nariz longo e pontudo',
  'Cabelo naturalmente de duas cores',
  'Sinal de nascença misterioso',
  'Muito magro, ainda que saudável',
  'Manca por conta de uma flechada no joelho',
  'Usa óculos',
  'Pernas longas',
  'Perdeu um dedo do pé (um cavalo pisou, uma carroça passou por cima)',
  'Rosto de fada',
  'Voz muito fina',
  'Olheiras constantes',
  'Olhos estreitos',
  'Sempre se veste de preto',
  'Mãos grandes',
  'Usa uma aliança (mas aparentemente nunca casou)',
  'Sorriso brilhante',
  'Mãos enrugadas',
  'Piercings pelo corpo',
  'Tatuagens nas mãos',
  'Verruga em alguma parte do corpo',
  'Perdeu um olho (na guerra, numa briga, num acidente)',
  'Unhas pintadas',
  'Tem um terceiro mamilo',
  'Cabelo bem curto',
  'Sempre lacrimejando',
  'Só usa roupas muito coloridas',
  'Não tem sobrancelhas',
  'Cabelos sempre de uma cor diferente',
  'Um dedo a mais em uma das mãos',
  'Cabelo afro, dos grandes',
  'Língua bipartida',
  'Pele lilás',
  'Perdeu um dedo da mão (na guerra, no trabalho, de um jeito idiota)',
  'Orelhas de gato',
  'Queixo com covinha',
  'Caninos pontudos',
  'Queixo pontudo',
  'Mandíbula proeminente',
  'Não pisca',
  'Cabelo (ou pelagem, se possuir) cheio de tranças',
  'Albino',
  'Banguela',
  'Usa capa, sempre',
  'Barriga muito proeminente',
  'Nasceu com um rabo (ou mais um)',
  'Tatuagem que não se lembra de ter feito',
  'Pés grandes',
  'Buço ou bigode grosso',
  'Peludo',
  'Muito corado',
  'Dedos longos e elegantes',
  'Pintura de caveira no rosto',
  'Calvo de cabelo comprido',
  'Nariz pequeno, de batatinha',
  'Olhos completamente pretos',
  'Voz rouca',
  'Queixo quadrado',
  'Nasceu com dois chifres pequenos (se já tem chifres, nasceu com mais dois)',
  'Muito baixo',
  'Usa brincos grandes',
  'Cabelo moicano'
];

const TREJEITOS_100 = [
  'Sovina',
  'Fuma cachimbo',
  'Adora carne',
  'Mente mal',
  'Supersticioso',
  'Odeia chuva',
  'Fraco para bebida',
  'Exagera nas histórias',
  'Desconfia de nobres',
  'Fala pouco',
  'Usa bengala, só por estilo',
  'Toma chá todos os dias',
  'Inventa citações de gente famosa',
  'Gosta (muito) de fofocas',
  'Guarda um tibar da sorte no bolso',
  'Pisca um olho quando diz algo esperto',
  'Parente (muito) distante de um herói famoso',
  'Está sempre mascando algo',
  'Diz conhecer o Reinado inteiro',
  'Gosta de brincar com adagas (mesmo que não as use)',
  'Está sempre mexendo os dedos',
  'Amarra uma fita no pulso quando completa uma missão',
  'Adora dormir depois do almoço',
  'Sabe equilibrar coisas',
  'Coleciona pedras',
  'Odeia insetos',
  'Gasta demais',
  'Usa muitas gírias',
  'Odeia o sol',
  'Gosta de dançar',
  'Está sempre lendo',
  'Tem algum sotaque',
  'Fala rimando',
  'Dorminhoco',
  'Adora contar piadas',
  'Chama todos de tio ou tia',
  'Gosta de mortos-vivos',
  'Sonha em tocar um instrumento',
  'Chama todo mundo de "meu querido"',
  'Faz mesuras ao se apresentar',
  'Usa símbolos de dois deuses diferentes',
  'Guarda um pouco de terra de cada lugar que visita',
  'Sempre sorri, mesmo quando está triste',
  'Mantém tudo sempre limpo',
  'Não gosta das cores preto, vermelho, azul e branco',
  'Gosta de fingir que é de outra raça',
  'Cita provérbios inventados por ele mesmo',
  'Ama doces, odeia frutas',
  'Sabe canções de piratas',
  'Odeia se molhar',
  'Anda descalço',
  'Muito calmo',
  'Madrugador',
  'Sabe desenhar',
  'Usa monóculo',
  'Facilmente distraído',
  'Ama cantar. Sempre!',
  'Rosna toda hora',
  'Espirra alto',
  'Desconfiado',
  'Fica furioso quando está com fome',
  'Confere todo tibar que recebe',
  'Sente dor no joelho quando vai chover',
  'Estala a língua em vez de dizer "sim"',
  'Está sempre se mexendo',
  'Fica lembrando de uma história triste do passado',
  'Declama um poema quando vence um combate',
  'Fascinado rapidamente por outras pessoas',
  'Escreve poemas e os espalha por aí',
  'Sempre mexendo com algo (dado, moeda, pião)',
  'Fala alto até quando não devia',
  'É fã de todos os deuses, como se fossem celebridades',
  'Fica enrolando a ponta dos cabelos',
  'Trata todo mundo por "senhor(a)"',
  'Coça o nariz',
  'Vegetariano',
  'Confia em nobres',
  'Ama café',
  'Ama queijos',
  'Adora joias',
  'Odeia galinhas',
  'Sempre com fome',
  'Fala muito rápido',
  'Não gosta de banho',
  'Tem medo de animais',
  'Bate palmas quando algo dá certo',
  'Carrega uma marionete quebrada',
  'Reclama muito quando está frio',
  'Empolga-se com qualquer missão',
  'Chama todo guerreiro de "campeão"',
  'Tem uma verruga… e acha que ela pode falar',
  'Sempre se oferece para ser o ombro amigo do grupo',
  'Só aceita pagamentos em joias',
  'Gosta de estalar os dedos',
  'Veste roupas pesadas (ou armadura) e nunca as tira',
  'Ri até de piada sem graça',
  'Começa todas as frases com "Pois bem..."',
  'Troca o nome das pessoas',
  'Adora uma magia específica',
  'Fala sozinho'
];

const OBJETIVOS_ENTRIES = [
  [1, 2, 'Encontrar seu irmão gêmeo, raptado quando criança.'],
  [3, 4, 'Juntar ouro suficiente para reerguer um orfanato.'],
  [5, 6, 'Ser um aventureiro famoso em três reinos diferentes.'],
  [7, 8, 'Visitar todos os reinos de Arton.'],
  [9, 10, 'Retomar a vila onde cresceu, agora dominada por malfeitores.'],
  [11, 12, 'Descobrir de quem é a coroa que foi confiada à sua família há séculos.'],
  [13, 14, 'Tornar-se guarda pessoal da Rainha-Imperatriz.'],
  [15, 16, 'Ter o próprio navio e encontrar o Coração do Oceano.'],
  [17, 18, 'Tomar a identidade de alguém sem ser descoberto.'],
  [19, 20, 'Tornar-se nobre em dois reinos diferentes.'],
  [21, 22, 'Levar o General Supremo à justiça.'],
  [23, 24, 'Vencer Arsenal e se tornar o novo Deus da Guerra.'],
  [25, 26, 'Escrever o livro de receitas mais completo de Arton.'],
  [27, 28, 'Ter um filho, plantar uma árvore e matar um dragão.'],
  [29, 30, 'Descobrir quem são seus pais verdadeiros.'],
  [31, 32, 'Vingar a morte de seu bicho de estimação.'],
  [33, 34, 'Conhecer três cidades de Doherimm.'],
  [35, 36, 'Ter um(a) filho(a) e aventurar-se com ele.'],
  [37, 38, 'Encontrar uma pessoa de coração puro e realizar um desejo dela.'],
  [39, 40, 'Entrar em uma área de Tormenta e sair vivo.'],
  [41, 42, 'Escrever um livro com os feitos do seu grupo.'],
  [43, 44, 'Tornar famosa uma magia, invenção ou comida que carregue seu nome.'],
  [45, 46, 'Roubar o tesouro de um Dragão-Real.'],
  [47, 48, 'Montar uma lojinha em Vectora.'],
  [49, 50, 'Mapear todo o continente de Arton.'],
  [51, 52, 'Dançar com a Rainha das Fadas.'],
  [53, 53, 'Encontrar dois artefatos.'],
  [54, 54, 'Devolver a divindade de Tilliann.'],
  [55, 55, 'Ganhar um beijo de Tenebra.'],
  [56, 56, 'Tornar-se general e vencer uma grande batalha.'],
  [57, 57, 'Debater teoria da magia com Talude.'],
  [58, 58, 'Desmascarar o impostor que roubou o nome e o brasão de sua família.'],
  [59, 59, 'Participar de uma cerimônia do chá com o Imperador Tekametsu.'],
  [60, 60, 'Casar com seu amor de infância… Que se tornou um grande vilão!'],
  [61, 61, 'Reunir pelo menos três Rubis da Virtude.'],
  [62, 62, 'Tornar-se duyshidakk.'],
  [63, 63, 'Construir uma grande biblioteca.'],
  [64, 64, 'Visitar o reino do deus do qual você é devoto. Em vida.'],
  [65, 65, 'Tornar-se um deus menor.'],
  [66, 66, 'Escapar de seu tio, que o jurou de morte.'],
  [67, 67, 'Descobrir onde os tibares são cunhados.'],
  [68, 68, 'Adotar a cultura de uma raça diferente da sua até ser aceito como um deles.'],
  [69, 69, 'Enriquecer o suficiente para que Vectorius lhe peça um empréstimo.'],
  [70, 70, 'Se morrer, voltar à vida como osteon.'],
  [71, 71, 'Ter sua própria companhia mercenária.'],
  [72, 72, 'Converter seu grupo em devotos do seu deus.'],
  [73, 73, 'Viver entre as fadas por um tempo e voltar ileso.'],
  [74, 74, 'Conseguir um item inteligente e virar amigo dele.'],
  [75, 75, 'Criar uma nova raça de seres inteligentes.'],
  [76, 76, 'Tornar-se membro da realeza (de qualquer reino).'],
  [77, 77, 'Criar cabras numa fazenda tranquila.'],
  [78, 78, 'Vencer um grande torneio na Arena de Valkaria.'],
  [79, 79, 'Conhecer todos os Campeões de Svalas.'],
  [80, 80, 'Descobrir quem assassinou o Rei de Salistick.'],
  [81, 81, 'Correr nu entre os animais em Arbória.'],
  [82, 82, 'Tornar-se um Príncipe/Princesa Mercante das Repúblicas Livres de Sambúrdia.'],
  [83, 83, 'Tornar-se o melhor caçador das Sanguinárias.'],
  [84, 84, 'Ter seu próprio feudo em Trebuck.'],
  [85, 85, 'Livrar-se de um item amaldiçoado, mas sem causar mal a ninguém.'],
  [86, 86, 'Virar professor da Academia Arcana.'],
  [87, 87, 'Descobrir o paradeiro do vilão Camaleão.'],
  [88, 88, 'Participar de uma festa com Marah.'],
  [89, 89, 'Nadar até as profundezas do oceano.'],
  [90, 90, 'Cavalgar o deus Hippion.'],
  [91, 91, 'Construir uma academia de aventureiros.'],
  [92, 92, 'Vencer o Torneio Deus do Duelo.'],
  [93, 93, 'Tornar-se um triúnviro do Império de Tauron.'],
  [94, 94, 'Tornar-se Alto Comandante da Ordem da Luz.'],
  [95, 95, 'Comprar uma mansão no bairro mais nobre de Valkaria.'],
  [96, 96, 'Casar mesmo sendo devoto de Valkaria (desafiando-a se for necessário).'],
  [97, 97, 'Voltar ao passado longínquo e visitar a Cidade Dourada de Nhardmaran.'],
  [98, 98, 'Tornar-se um divinauta.'],
  [99, 99, 'Vencer uma aposta contra Nimb.'],
  [100, 100, 'Tornar-se um deus maior.']
];

const MONTARIAS_100 = [
  'Tocho', 'Clavícula', 'Duquesa', 'Nimbinho', 'Mortífero', 'Nito', 'Teneba', 'Inna',
  'Perninha', 'Veloz', 'Músculo', 'Cabeçudo', 'Popita', 'Cascudo', 'Dentão', 'Alishe',
  'Morcega', 'Holy', 'Empada', 'Colosso', 'Urro', 'Cantrip', 'Guerra', 'Zarolho',
  'Rebelde', 'Valkinha', 'Toron', 'Tormento', 'Finta', 'Barril', 'Couraça', 'Avesso',
  'Polvilho', 'Torta', 'Dora', 'Barão', 'Chicote', 'Guardião', 'Tesouro', 'Farinha',
  'Bolovo', 'Mara', 'Veludo', 'Polly', 'Fofucho', 'Gângster', 'Vento', 'Terror',
  'Ameaça', 'Pipinho', 'Merenda', 'Geleia', 'Diamante', 'Ruivo', 'Mancha', 'Poeira',
  'Dodó', 'Pangaré', 'Safira', 'Pulsifer', 'Pimenta', 'Muralha', 'Vendaval', 'Orvalho',
  'Tempesta', 'Coragem', 'Alvo', 'Marmita', 'Finn', 'Dondonho', 'Pé de Pano', 'Silwer',
  'Pandy', 'Malhada', 'Pequeno', 'Bolão', 'Rabinho', 'Barriga', 'Arseno', 'Adaga',
  'Hippinho', 'Crítico', 'Vinte', 'Meloso', 'Tibarzinho', 'Sereno', 'Leleven', 'Azedo',
  'Escudo', 'Dado', 'Mano', 'Sabugo', 'Moranga', 'Premiado', 'Diabo', 'Jupp',
  'Mistura', 'Flecha', 'Biscoitinho', 'Zzssaas'
];

const GUILDAS_100 = [
  'dos Companheiros', 'da Chapa Quente', 'da Lança Torta', 'do Vulto Invisível', 'das Adagas Voadoras',
  'do Gorlogg Insano', 'das Varinhas de Mitral', 'dos Caminhos Cruzados', 'da Balança de Khalmyr', 'Antitormenta',
  'dos Justos', 'do Aleatório', 'do Manto Negro', 'das Cascas de Árvore', 'do Panteão',
  'do Martelo Amassado', 'dos Olhos Díspares', 'dos Machados Cruéis', 'do Terrier', 'da Vitória Gloriosa',
  'da Falha Suprema', 'da Botinada', 'da Cadeia', 'da Ferradura', 'dos Filhos da Arena',
  'da Folha Seca', 'do Ódio', 'do Abismo', 'do Cão Raivoso', 'da Masmorra',
  'das Correntes', 'do Tufão', 'das Segundas Chances', 'da Flor de Allihanna', 'das Lâminas',
  'da Derrota Sublime', 'das Feras', 'do Tibar Infinito', 'do Punho de Thwor', 'da Paciência Perene',
  'do Coração Sangrento', 'do Glop', 'das Areias Infindáveis', 'do Alaúde', 'da Traição',
  'da Luva Cinzenta', 'do Caolho', 'do Silêncio e Sussurro', 'da Manada', 'do Ogro Erudito',
  'dos Pés Descalços', 'do Escudo Reluzente', 'da Orelha', 'da Flecha Dourada', 'dos Saudosistas',
  'da Tramoia', 'da Noite Turva', 'dos Grilhões Quebrados', 'do Abismo Sombrio', 'da Bola de Fogo',
  'do Soco na Cara', 'da Mordida', 'da Torre', 'do Elmo de Prata', 'dos Vermes',
  'dos Viajantes Eternos', 'das Rosas', 'da Vela Incandescente', 'das Areias Pálidas', 'da Morte Solitária',
  'do Um', 'da Verdade Sublime', 'da Cova Rasa', 'dos Menores', 'dos Impuros',
  'do Tacape', 'da Grande Pedra', 'do Divino', 'da Rodagem', 'do Duplo',
  'da Coruja Azul', 'dos Sem Alma', 'da Serenidade de Marah', 'da Serpe Sibilante', 'da Maça',
  'das Asas de Dragão', 'da Estátua de Pedra', 'do Horror', 'da Morte em Vida', 'do Condor',
  'da Avalanche', 'do Bulette', 'das Filhas Uivantes', 'das Ondas', 'das Serpentes',
  'da Funda', 'da Machadinha', 'da Encruzilhada', 'dos Insetos Malditos', 'do Olho de Azgher'
];

const FALHAS_CRITICAS_100 = [
  'Uma intensa atividade cerebral extraplanar chega até você, inundando-o com conhecimento muito avançado para os padrões artonianos. Você fica atordoado por 1d6 rodadas, mas após isso recebe +1 em Inteligência, Sabedoria ou Carisma (escolhido aleatoriamente; uma vez por personagem).',
  'A alça do seu escudo se desprende. Você pode gastar uma ação de movimento para soltar o escudo e não sofrer penalidades, ou lutar dessa forma e sofrer –2 em testes de ataque. Consertar a alça leva 1 minuto.',
  'Você nota que está muito fora de forma e lembra que passou a última semana enfurnado na taverna, comendo e bebendo demais. Você fica exausto até o fim do combate.',
  'Você é atingido por uma onda súbita de azar e incompetência generalizada. Role duas vezes nesta tabela.',
  'Em um movimento louco que irá entrar para os anais dos manuais de combate, você embainha sua arma sem querer.',
  'Você tropeça em uma tartaruga invisível imaginária morta e cai de cara no chão. Além de ficar caído, você sofre –2 em testes baseados em Carisma por um dia, pelo rosto amassado.',
  'Cheiro ruim. Quem foi? Não importa. Você perde 1d4 PM e fica fraco por 1d4 rodadas.',
  'Ataque de riso! Você acha muita graça de algo e, enquanto ri sem controle por 1d4 rodadas, fica lento e sofre –2 em testes de ataque. Aposto que na mesa de jogo o único que não está rindo é você!',
  'Cãibra na perna: você fica lento e sofre –5 em Atletismo até o fim da cena.',
  'Uma velha ferida se abre. Você perde 5 PV e fica abalado por 1d4 rodadas.',
  'Casca de banana: um clássico! Você cai de costas no chão e perde 1d6 PV.',
  'Ops! Você pisa em um inseto grande e nojento. Perca 1 rodada limpando a gosma da bota ou sofra –1 em testes de ataque e de resistência até fazer isso.',
  'Presságio de morte... A sua! O próximo ataque que você sofrer será um acerto crítico, ou a próxima habilidade que lhe causar dano causará o dobro de dano.',
  'Uma onda de energia negativa atinge o campo de batalha, fazendo com que um inimigo que já havia sido derrotado se erga como um zumbi! O inimigo tem as mesmas estatísticas, mas é um morto-vivo e tem Fraqueza Zumbi (Defesa igual à do inimigo +10; veja Tormenta20, p. 297).',
  'Uma área de Tormenta aparece debaixo dos seus pés! Você perde 2d12 pontos de vida (Ref CD 25 reduz à metade), mas recebe um poder da Tormenta escolhido pelo mestre até o fim da cena.',
  'Você sente uma fisgada e fica vulnerável por 1d4 rodadas.',
  'Fenômeno mágico! O céu fica rosa, deuses passam voando entre as nuvens ou chovem sapos. Todos no combate ficam olhando, e ficam pasmos por 1 rodada. Após a pausa, todos rolam iniciativa novamente.',
  'Cãibra no pescoço: –5 em Percepção e Reflexos por 1d4 rodadas.',
  'Fenômeno climático imprevisível: um relâmpago atinge seu braço erguido no meio do golpe. Você sofre 6d8 pontos de dano de eletricidade.',
  'Descoordenação! Você derruba um item empunhado aleatório.',
  'Você abre sua guarda! Um oponente adjacente à escolha do mestre pode realizar um ataque imediato contra você.',
  'Fome repentina: você tem 2 rodadas para comer uma ração de viagem ou fica fatigado.',
  'Visão profana: você vê uma aparição de um deus inimigo da sua divindade padroeira. Você fica desprevenido nessa rodada, e na próxima rodada sofre –5 em todos os testes.',
  'Sua arma se desgasta com o golpe, sendo destruída, a menos que seja mágica.',
  'Optando por garantir pelo menos um ataque bem-sucedido, na próxima rodada você deve usar o seu melhor ataque contra o oponente mais fraco.',
  'Você tenta vencer o combate "no grito". Na próxima rodada, deve fazer um teste de Intimidação para assustar um oponente, ou perde sua rodada.',
  'Tomado por medo, indecisão ou outro sentimento qualquer, você trava! Na próxima rodada, você fica pasmo.',
  'Ato anti-heroico: você faz algo indigno de um herói, como acovardar-se frente a um ataque, usar um inocente como escudo ou lutar sujo. Você perde 1d4+1 PM (além das demais consequências de seu ato inglório).',
  'Sua pistola explode na sua mão e o tiro sai pela culatra! Você sofre 3d6 pontos de dano de fogo e sua arma é destruída.',
  'Sequência de desastres: até o fim da cena, seu próximo acerto crítico será substituído por uma falha crítica.',
  'Escorregão! Nada grave, a menos que você esteja na beira de um precipício. Nesse caso, faça um teste de Reflexos (CD 20). Se falhar, agora você está em queda livre!',
  'Você se cansa de ser chamado de "fracolino das magias" e vai mostrar que pode vencer uma luta com seus punhos. Nas próximas 2 rodadas, você não pode lançar magias.',
  'Seu ataque rebate no oponente, atingindo você mesmo. Sofra metade do dano que causaria caso tivesse acertado.',
  'Um rato enorme morde sua perna e, após 1 dia, você é infectado com varíola (Tormenta20, p. 318).',
  'Calafrio: um espírito ou alma penada deixa-o muito nervoso! Você fica apavorado por 1 rodada.',
  'Dor de cabeça súbita: você fica alquebrado até o fim da cena.',
  'Má decisão: quem nunca tomou? O mestre escolhe o alvo do seu próximo ataque (não pode ser um aliado).',
  'Enjoo súbito! Tanto sangue revira seu estômago. Você fica enjoado por 1d4 rodadas.',
  'Você nota algo muito interessante do outro lado do campo de batalha. Na próxima rodada, você deve usar uma ação completa para se movimentar até lá.',
  'Você faz uma bobagem e mostra que não é tão poderoso. Seus oponentes ficam motivados, recebendo +2 nos testes de ataque contra você até o fim da cena.',
  'Problema na mochila. Um item que você esteja carregando se quebra. Se for uma poção ou item alquímico, você sofre o efeito dele (que pode ser bom, se for um item de cura, ou ruim, se for um item de dano).',
  'Mil maldições! Uma maldição itinerante chega até você. Você sofre –5 em todos os testes por 2 rodadas. Depois disso, o aliado mais próximo de você sofre esta mesma maldição por 2 rodadas, e assim sucessivamente. A maldição não pode afetar duas vezes a mesma pessoa no mesmo dia.',
  'Seu elmo gira e tapa sua visão! Você fica cego até gastar uma ação padrão para ajustá-lo.',
  'Um cisco entra no seu olho! Você fica cego por 1d4 rodadas.',
  'Um vento frio sopra em suas costas... Um fantasma? Uma maldição? Ou apenas o inverno? Não importa, você fica abalado por 1d4 rodadas.',
  'Você decide tentar uma técnica de defesa inovadora, que acaba de inventar. Infelizmente, ela não é muito eficaz. Você fica vulnerável por 1d4 rodadas.',
  'Subitamente, você nota que está fora de forma e que todas aquelas noites na taverna estão cobrando seu preço. Você fica fatigado até o fim da cena.',
  'Você tropeça e desequilibra-se. Você fica caído e vulnerável até se levantar.',
  'Sua aljava ou cartucheira cai no chão e sua munição se espalha. Sempre que quiser recarregar sua arma, você deve gastar uma ação de movimento para recolher a munição. Recolher tudo de uma só vez é uma ação completa.',
  'Uma aranha pica sua perna e, após 1 dia, você contrai a doença tremores (Tormenta20, p. 318).',
  'Seu cinto se abre e suas calças caem! Você fica lento e vulnerável até gastar uma ação padrão para se vestir.',
  'Que combate tedioso! Você para de prestar atenção a seus oponentes e começa a examinar seus arredores. Você fica desprevenido por 1d4 rodadas, mas pode fazer um teste de Percepção (CD 20) como uma ação livre. Se você passar, o mestre pode lhe fornecer alguma informação.',
  'Sorvedouro de magia: devido a um fenômeno arcano imprevisível, você perde 1d10 PM.',
  'Derrame: uma súbita pontada seguida de dor de cabeça… Tudo fica preto. Será o fim? Faça um teste de Sabedoria (CD 10). Se passar, você fica alquebrado. Se falhar, você morre.',
  'Um trovão ressoa alto e perto demais. Você fica abalado por 1 rodada e surdo por 1d4 rodadas.',
  'O que você está esperando? Sonhando acordado, você sofre –10 na ordem de iniciativa pelo resto do combate.',
  'Raiva aleatória: você entra em fúria, como um bárbaro de 1º nível. Se já estiver em fúria, ela acaba.',
  'Golpe nos olhos: se você sofrer um acerto crítico nesse combate, seus olhos se inundam de sangue, ou seus globos oculares saltam para fora das órbitas. Seja como for, você fica cego até receber pelo menos 20 pontos de cura mágica.',
  'Uma onda de energia positiva atinge o campo de batalha, mas só do lado dos inimigos... Todos os adversários recuperam 2d8+2 pontos de vida por patamar do grupo.',
  'Pontada no peito: –5 em Fortitude até o fim da cena.',
  'Uma mão esquelética surge do chão e puxa seu pé. Você fica agarrado até conseguir se soltar (exige gastar uma ação padrão e passar num teste de Luta contra CD 20).',
  'Seu sangue esquenta e você se enfurece. Você sofre –2 em testes até acertar um ataque corpo a corpo em um inimigo.',
  'Ferimentos antigos incomodam... Seus PV máximos são reduzidos em um valor igual ao seu nível até o fim do dia.',
  'Hã? Borboletas voejantes capturam toda a sua atenção. Faça um teste de Sabedoria (CD 10). Se falhar, você fica fascinado até o fim do seu próximo turno. O quê?',
  'O sol, uma magia ou uma tocha nas proximidades atrapalham sua visão: você sofre –5 em Reflexos até o fim da cena.',
  'Você bate com o mindinho em algo e é tomado por agonia! Ui! Não pode fazer ataques desarmados durante a próxima rodada e sofre –2 em testes baseados em Destreza até o fim da cena.',
  'Você engasga com poeira e fica fatigado até o fim do seu próximo turno.',
  'Você é tomado pela raiva da batalha e para de pensar direito. Você fica frustrado e, até o fim do seu próximo turno, não pode usar habilidades.',
  'Ataque cardíaco: argh! Dor no peito, falta de ar, braço esquerdo inutilizado por 1d6 rodadas. Faça um teste de Constituição (CD 10). Se passar, fica fatigado. Se falhar, morre.',
  'Compulsão autopreservativa: você fica indefeso até usar um item ou habilidade que recupere seus PV ou PM.',
  'Esse último golpe foi mais forte do que parecia! Você sofre de novo o dano do último ataque ou habilidade que o atingiu, mas como dano não letal.',
  'Um inseto entra na sua orelha bem no momento do golpe. Gaste uma ação de movimento para remover o incômodo ou sofra –2 em testes até ele ir embora, em 2d4 rodadas.',
  'Você termina o seu golpe com uma pose de grande efeito teatral, mas baixa qualidade combativa. Você fica desprevenido até o fim da sua próxima rodada.',
  'Sua granada ou preparado arremessado cai perto do seu alvo, mas não explode. O alvo faz um teste de Reflexos (CD 15) como uma reação. Se passar, ele chuta o item de volta para você. Você então se torna o novo alvo do item!',
  'Sua bolsa de moedas voa longe e espalha todos os seus tibares pelo chão. Tomara que você vença o combate e não precise fugir.',
  'Ops! Faça um ataque imediato contra um aliado em seu alcance. Esse aliado está desprevenido contra esse ataque.',
  'Energia dissipada: se você usou seu ataque em conjunto com uma habilidade que custe PM, gaste o dobro de PM.',
  'Com os movimentos bruscos do combate, sua roupa se rasga ou uma fivela da sua armadura se abre. Perca um item vestido, decidido aleatoriamente. Após o combate, você pode gastar 1 hora para remendar o item.',
  'Um preparado que você esteja carregando explode em sua mão. Sofra o efeito do item (sem direito a teste de resistência).',
  'Palavra amiga! Você gasta sua próxima ação padrão para fazer um teste de Diplomacia (CD 30). Se passar, um inimigo não vê motivos para atacá-lo.',
  'Uma de suas poções ou itens alquímicos à escolha do mestre se quebra. Sofra o efeito do item.',
  'Fogo amigo: você acerta um aliado que esteja lutando em corpo a corpo com o alvo original do seu ataque.',
  'Uma cobra morde seu pé. Você perde 1d12 PV por veneno.',
  'Bobagem suprema: você tropeça e cai de mau jeito, torcendo o tornozelo e correndo o risco de quebrar o pescoço! Faça um teste de Destreza (CD 10). Se passar, você fica lento. Se falhar, quebra o pescoço e morre.',
  'Tiro no pé — literalmente! Você causa o dano de um ataque à distância em si mesmo e fica lento por 1d4 rodadas.',
  'Você chuta uma pedra! Você fica lento até o fim da cena.',
  'Seu movimento com o ataque foi forte demais e sua arma voa longe. Ela cai a 9m de você, em uma direção aleatória.',
  'Pessimismo súbito: mesmo que o combate esteja indo bem, você se sente derrotado e inútil. Você fica alquebrado até o fim da cena.',
  'Você tem uma tontura súbita. Você fica enjoado e vulnerável por 1d4 rodadas.',
  'Sua mochila se abre e espalha todos os seus itens no chão.',
  'Você puxa demais a corda do seu arco ou besta! Ela se rompe, atingindo seu braço. Você sofre 1d6 pontos de dano de corte e a arma é destruída.',
  'A tocha ou lampião que você carrega subitamente se apaga.',
  'Cãibra no braço esquerdo: você deixa cair o que está segurando e não consegue usar o braço por 1d4 rodadas.',
  'Você se distrai e baixa sua guarda. –5 na Defesa por 1 rodada.',
  'Tentando atingir mais longe do que deveria, você distende o braço. –5 no próximo teste de ataque.',
  'Cãibra no braço direito: você deixa cair o que está segurando e não consegue usar o braço por 1d4 rodadas.',
  'Um meteoro cai em você! Você sofre 6d6 pontos de dano de impacto e 6d6 pontos de dano de fogo (Ref CD 25 reduz à metade).',
  'Você tropeça em sua própria capa, calça ou saia: cai no chão e sofre 1d6 pontos de dano de impacto.',
  'Zupt! A lâmina de sua espada, cabeça de seu machado etc. solta-se e voa para longe. A arma é destruída.',
  'Visão divina: você vê uma aparição de seu deus. Você fica indefeso nessa rodada, mas recebe +5 em testes até o fim da cena.'
];

function makeCritTable(damageLabel, locationLabel, page, img, lines) {
  const ranges = [[1, 3], [4, 6], [7, 8], [9, 10], [11, 12], [13, 14]];
  const sevLabels = ['1–3', '4–6', '7–8', '9–10', '11–12', '13+'];
  return makeTable({
    name: `Tabela 4-4: Acerto Crítico — ${damageLabel} (${locationLabel})`,
    formula: '1d14',
    description: `Severidade de acerto crítico para dano de ${damageLabel.toLowerCase()} em ${locationLabel.toLowerCase()}. Role 1d10 (+0 para ×2, +2 para ×3, +3 para ×4, +4 para ×5+); a fórmula 1d14 cobre toda a faixa de severidade 1–14 (13+ = máximo). Efeitos são cumulativos com severidades inferiores.`,
    page,
    img,
    results: lines.map((effect, i) => res(ranges[i][0], ranges[i][1], `Severidade ${sevLabels[i]} — ${effect}`, img))
  });
}

function buildTables() {
  return [
    // =========================================================================
    // CAPÍTULO 1 — TABELAS PARA PERSONAGENS (pp. 96–101 / PDF pp. 98–103)
    // =========================================================================

    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Humano',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens humanos.',
      page: 96,
      img: ICONS.svgSkills,
      results: raceNameResults(NOMES_HUMANO, ICONS.svgSkills)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Anão',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens anões.',
      page: 96,
      img: ICONS.martelo,
      results: raceNameResults(NOMES_ANAO, ICONS.martelo)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Dahllan',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens dahllan.',
      page: 96,
      img: ICONS.origem,
      results: raceNameResults(NOMES_DAHLLAN, ICONS.origem)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Elfo',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens elfos.',
      page: 96,
      img: ICONS.arcoLongo,
      results: raceNameResults(NOMES_ELFO, ICONS.arcoLongo)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Goblin',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens goblins.',
      page: 97,
      img: ICONS.ferramenta,
      results: raceNameResults(NOMES_GOBLIN, ICONS.ferramenta)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Hynne',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens hynne.',
      page: 97,
      img: ICONS.funda,
      results: raceNameResults(NOMES_HYNNE, ICONS.funda)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Minotauro',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens minotauros.',
      page: 97,
      img: ICONS.machado,
      results: raceNameResults(NOMES_MINOTAURO, ICONS.machado)
    }),
    makeTable({
      name: 'Tabela 1-24: Nomes de Personagens — Qareen',
      formula: '1d100',
      description: 'Nomes aleatórios para personagens qareen.',
      page: 97,
      img: ICONS.magiaPoder,
      results: raceNameResults(NOMES_QAREEN, ICONS.magiaPoder)
    }),

    makeTable({
      name: 'Tabela 1-25: Aparência',
      formula: '1d100',
      description: 'Traços físicos e marcantes de aparência para personagens e NPCs.',
      page: 98,
      img: ICONS.vestuario,
      results: sequentialResults(APARENCIA_100, ICONS.vestuario)
    }),

    makeTable({
      name: 'Tabela 1-26: Trejeitos',
      formula: '1d100',
      description: 'Hábitos, manias e trejeitos marcantes para interpretação de personagens e NPCs.',
      page: 99,
      img: ICONS.destino,
      results: sequentialResults(TREJEITOS_100, ICONS.destino)
    }),

    makeTable({
      name: 'Tabela 1-27: Objetivos',
      formula: '1d100',
      description: 'Motivações e objetivos pessoais de aventura para personagens.',
      page: 100,
      img: ICONS.coroa,
      results: OBJETIVOS_ENTRIES.map(([min, max, text]) => res(min, max, text, ICONS.coroa))
    }),

    makeTable({
      name: 'Tabela 1-28: Nomes para Montarias e Mascotes',
      formula: '1d100',
      description: 'Apelidos e nomes divertidos ou heroicos para montarias e parceiros animais.',
      page: 101,
      img: ICONS.animal,
      results: sequentialResults(MONTARIAS_100, ICONS.animal)
    }),

    makeTable({
      name: 'Tabela 1-29: Nomes para Guildas e Bandos',
      formula: '1d100',
      description: 'Sufixos e títulos para grupos de aventureiros, guildas, companhias e bandos rivais.',
      page: 101,
      img: ICONS.simbolo,
      results: sequentialResults(GUILDAS_100, ICONS.simbolo)
    }),

    // =========================================================================
    // CAPÍTULO 3 — ITENS MÁGICOS INTELIGENTES (p. 270 / PDF p. 272)
    // =========================================================================

    makeTable({
      name: 'Tabela 3-13: Itens Mágicos Inteligentes — Atributos',
      formula: '1d100',
      description: 'Modificadores aplicados aos atributos mentais (Int, Sab, Car) rolados em 3d6 de um item mágico inteligente.',
      page: 270,
      img: ICONS.amuleto,
      results: [
        res(1, 25, 'Int –1, Sab +0, Car –2', ICONS.amuleto),
        res(26, 50, 'Int +0, Sab +1, Car –1', ICONS.amuleto),
        res(51, 75, 'Int +1, Sab +2, Car +0', ICONS.amuleto),
        res(76, 90, 'Int +2, Sab +3, Car +1', ICONS.amuleto),
        res(91, 100, 'Int +3, Sab +4, Car +2', ICONS.amuleto)
      ]
    }),
    makeTable({
      name: 'Tabela 3-13: Itens Mágicos Inteligentes — Sentidos',
      formula: '1d100',
      description: 'Sentidos especiais possuídos por um item mágico inteligente.',
      page: 270,
      img: ICONS.visao,
      results: [
        res(1, 25, 'Visão e audição normais', ICONS.visao),
        res(26, 50, 'Visão e audição normais', ICONS.visao),
        res(51, 75, 'Visão no escuro', ICONS.visao),
        res(76, 90, 'Percepção às cegas (curto)', ICONS.visao),
        res(91, 100, 'Percepção às cegas (médio)', ICONS.visao)
      ]
    }),
    makeTable({
      name: 'Tabela 3-13: Itens Mágicos Inteligentes — Comunicação',
      formula: '1d100',
      description: 'Forma de comunicação de um item mágico inteligente com seu usuário.',
      page: 270,
      img: ICONS.amuleto,
      results: [
        res(1, 25, 'Empatia', ICONS.amuleto),
        res(26, 50, 'Empatia', ICONS.amuleto),
        res(51, 75, 'Fala', ICONS.amuleto),
        res(76, 90, 'Fala', ICONS.amuleto),
        res(91, 100, 'Telepatia', ICONS.amuleto)
      ]
    }),
    makeTable({
      name: 'Tabela 3-13: Itens Mágicos Inteligentes — Poderes Secundários',
      formula: '1d100',
      description: 'Quantidade e categoria de poderes secundários de um item mágico inteligente.',
      page: 270,
      img: ICONS.magiaPoder,
      results: [
        res(1, 25, 'Um poder menor', ICONS.magiaPoder),
        res(26, 50, 'Dois poderes menores', ICONS.magiaPoder),
        res(51, 75, 'Dois poderes menores e um poder maior', ICONS.magiaPoder),
        res(76, 90, 'Três poderes menores e um poder maior', ICONS.magiaPoder),
        res(91, 100, 'Três poderes menores e dois poderes maiores', ICONS.magiaPoder)
      ]
    }),

    makeTable({
      name: 'Tabela 3-14: Poderes de Itens Mágicos Inteligentes — Menores',
      formula: '1d100',
      description: 'Poderes secundários menores de itens mágicos inteligentes. Se repetir um poder, ignore e role novamente.',
      page: 270,
      img: ICONS.anel,
      results: [
        res(1, 10, 'Pode lançar Adaga Mental', ICONS.anel),
        res(11, 15, 'Pode lançar Bênção (apenas no usuário)', ICONS.anel),
        res(16, 19, 'Pode lançar Compreensão', ICONS.anel),
        res(20, 22, 'Pode lançar Controlar Plantas', ICONS.anel),
        res(23, 26, 'Pode lançar Criar Ilusão', ICONS.anel),
        res(27, 31, 'Pode lançar Disfarce Ilusório', ICONS.anel),
        res(32, 33, 'Pode lançar Escuridão', ICONS.anel),
        res(34, 36, 'Pode lançar Hipnotismo', ICONS.anel),
        res(37, 40, 'Pode lançar Visão Mística', ICONS.anel),
        res(41, 45, 'Pode lançar Vitalidade Fantasma', ICONS.anel),
        res(46, 55, 'Treinado em Conhecimento e Religião', ICONS.anel),
        res(56, 65, 'Treinado em Diplomacia e Nobreza', ICONS.anel),
        res(66, 75, 'Treinado em Enganação e Jogatina', ICONS.anel),
        res(76, 80, 'Treinado em Intimidação e Sobrevivência', ICONS.anel),
        res(81, 90, 'Treinado em Intuição e Percepção', ICONS.anel),
        res(91, 100, 'Treinado em Misticismo', ICONS.anel)
      ]
    }),
    makeTable({
      name: 'Tabela 3-14: Poderes de Itens Mágicos Inteligentes — Maiores',
      formula: '1d100',
      description: 'Poderes secundários maiores de itens mágicos inteligentes. Se repetir um poder, ignore e role novamente.',
      page: 270,
      img: ICONS.coroa,
      results: [
        res(1, 8, 'Pode lançar Augúrio', ICONS.coroa),
        res(9, 14, 'Pode lançar Campo de Força', ICONS.coroa),
        res(15, 20, 'Pode lançar Círculo da Justiça', ICONS.coroa),
        res(21, 26, 'Pode lançar Condição', ICONS.coroa),
        res(27, 31, 'Pode lançar Controlar Fogo', ICONS.coroa),
        res(32, 40, 'Pode lançar Curar Ferimentos', ICONS.coroa),
        res(41, 45, 'Pode lançar Desespero Esmagador', ICONS.coroa),
        res(46, 50, 'Pode lançar Globo da Verdade de Gwen', ICONS.coroa),
        res(51, 55, 'Pode lançar Ligação Telepática', ICONS.coroa),
        res(56, 60, 'Pode lançar Localização', ICONS.coroa),
        res(61, 65, 'Pode lançar Purificação', ICONS.coroa),
        res(66, 75, 'Pode lançar Raio Solar', ICONS.coroa),
        res(76, 80, 'Pode lançar Soco de Arsenal', ICONS.coroa),
        res(81, 85, 'Pode lançar Sopro das Uivantes', ICONS.coroa),
        res(86, 90, 'Pode lançar Velocidade', ICONS.coroa),
        res(91, 100, 'Fornece +1 em um atributo do usuário (defina aleatoriamente)', ICONS.coroa)
      ]
    }),

    makeTable({
      name: 'Tabela 3-15: Ego (Referência)',
      formula: '1d9',
      description: 'Tabela de referência para cálculo de Ego de itens mágicos inteligentes (CD de Vontade para resistir à influência do item).',
      page: 270,
      img: ICONS.amuleto,
      results: sequentialResults([
        'Item menor: 5 pontos de Ego',
        'Item médio: 10 pontos de Ego',
        'Item maior: 15 pontos de Ego',
        'Artefato: 20 pontos de Ego',
        'Cada ponto de atributo: +1 ponto de Ego',
        'Cada poder menor: +1 ponto de Ego',
        'Cada poder maior: +2 pontos de Ego',
        'Comunicação por fala: +1 ponto de Ego',
        'Comunicação por telepatia: +2 pontos de Ego'
      ], ICONS.amuleto)
    }),

    // =========================================================================
    // CAPÍTULO 4 — COMBATE AVANÇADO & REGRAS OPCIONAIS (pp. 298–303 / PDF pp. 300–305)
    // =========================================================================

    makeTable({
      name: 'Tabela 4-3: Localização (Ataques Mirados / Críticos)',
      formula: '1d10',
      description: 'Localização do corpo atingida por um efeito crítico (¹ou outro membro locomotor, como asas; ²ou outro membro manipulador, como tentáculos).',
      page: 298,
      img: ICONS.combate,
      results: [
        res(1, 1, 'Perna direita¹', ICONS.combate),
        res(2, 2, 'Perna esquerda¹', ICONS.combate),
        res(3, 7, 'Tronco', ICONS.combate),
        res(8, 8, 'Braço direito²', ICONS.combate),
        res(9, 9, 'Braço esquerdo²', ICONS.combate),
        res(10, 10, 'Cabeça', ICONS.combate)
      ]
    }),

    // Tabela 4-4 — Corte (p. 298)
    makeCritTable('Corte', 'Perna', 298, ICONS.espadaLonga, [
      'Sangrando',
      'Caído',
      'Lento',
      'Vagaroso (leve)',
      'Vagaroso (grave)',
      'Vagaroso (permanente); perna decepada'
    ]),
    makeCritTable('Corte', 'Tronco', 298, ICONS.espadaLonga, [
      'Sangrando',
      'Sangrando',
      'Vulnerável',
      'Fraco',
      'Debilitado',
      'Morto; bucho aberto'
    ]),
    makeCritTable('Corte', 'Braço', 298, ICONS.espadaLonga, [
      'Sangrando',
      'Derruba o que está segurando',
      'Vulnerável',
      'Maneta (leve)',
      'Maneta (grave)',
      'Maneta (permanente); braço decepado'
    ]),
    makeCritTable('Corte', 'Cabeça', 298, ICONS.espadaLonga, [
      'Sangrando',
      'Cego (1d4 rodadas)',
      'Atordoado por 1 rodada pela dor intensa',
      'Caolho (leve)',
      'Caolho (grave)',
      'Morto; decapitado. Belo golpe!'
    ]),

    // Tabela 4-4 — Impacto (p. 298)
    makeCritTable('Impacto', 'Perna', 298, ICONS.maca, [
      'Caído',
      'Perde a próxima ação de movimento',
      'Enredado',
      'Vagaroso (leve)',
      'Vagaroso (grave)',
      'Vagaroso (permanente); joelho estilhaçado'
    ]),
    makeCritTable('Impacto', 'Tronco', 298, ICONS.maca, [
      'Vulnerável',
      'Indefeso por 1 rodada',
      'Fraco',
      'Enjoado',
      'Debilitado',
      'Morto; esterno afundado'
    ]),
    makeCritTable('Impacto', 'Braço', 298, ICONS.maca, [
      'Derruba o que está segurando',
      'Perde a próxima ação de movimento',
      'Vulnerável',
      'Maneta (leve)',
      'Maneta (grave)',
      'Maneta (permanente); ombro ou cotovelo estilhaçado'
    ]),
    makeCritTable('Impacto', 'Cabeça', 298, ICONS.maca, [
      'Vulnerável',
      'Alquebrado',
      'Atordoado por 1 rodada pela tontura',
      'Role 1 dado: par = Cego (leve), ímpar = Surdo (leve)',
      'Role 1 dado: par = Cego (permanente), ímpar = Surdo (permanente)',
      'Morto; crânio esmigalhado. Caixão fechado...'
    ]),

    // Tabela 4-4 — Perfuração (p. 299)
    makeCritTable('Perfuração', 'Perna', 299, ICONS.lanca, [
      'Sangrando',
      'Sangrando',
      'Cai no chão',
      'Vagaroso (leve)',
      'Vagaroso (grave)',
      'Vagaroso (permanente); músculos trespassados'
    ]),
    makeCritTable('Perfuração', 'Tronco', 299, ICONS.lanca, [
      'Sangrando',
      'Vulnerável',
      'Fraco',
      'Sangrando',
      'Debilitado e indefeso por 1 rodada',
      'Morto; coração perfurado'
    ]),
    makeCritTable('Perfuração', 'Braço', 299, ICONS.lanca, [
      'Sangrando',
      'Derruba o que está segurando',
      'Vulnerável',
      'Sangrando',
      'Maneta (grave)',
      'Maneta (permanente); tendões trespassados'
    ]),
    makeCritTable('Perfuração', 'Cabeça', 299, ICONS.lanca, [
      'Sangrando',
      'Abalado por 1 rodada e sangrando',
      'Frustrado',
      'Cego (grave)',
      'Cego (permanente)',
      'Morto; tiro na cabeça. Na mosca!'
    ]),

    // Tabela 4-4 — Energia (p. 299)
    makeCritTable('Energia', 'Perna', 299, ICONS.magiaPoder, [
      'Cai no chão',
      'Vulnerável',
      'Desprevenido por 1 rodada',
      'Vagaroso (leve); pé queimado',
      'Vagaroso (grave); perna queimada',
      'Vagaroso (permanente); perna incinerada'
    ]),
    makeCritTable('Energia', 'Tronco', 299, ICONS.magiaPoder, [
      'Sobrecarregado por 1d6 rodadas',
      'Vulnerável',
      'Engolfado por energia (como em chamas, mas sofre dano do mesmo tipo do ataque)',
      'Um item vestido aleatório é destruído',
      'Enjoado',
      'Morto; transformado em cinzas'
    ]),
    makeCritTable('Energia', 'Braço', 299, ICONS.magiaPoder, [
      'Derruba o que está segurando',
      'Vulnerabilidade ao tipo de dano por 1 rodada',
      'Não pode usar o braço por 1 rodada',
      'Maneta (leve); mão queimada',
      'Maneta (grave); braço queimado',
      'Maneta (permanente); braço incinerado'
    ]),
    makeCritTable('Energia', 'Cabeça', 299, ICONS.magiaPoder, [
      'Ofuscado',
      'Alquebrado',
      'Cego',
      'Pasmo por 1 rodada',
      'Confuso',
      'Morto; cabeça vaporizada. Um leve exagero...'
    ]),

    makeTable({
      name: 'Tabela 4-5: Teste de Morte (Referência)',
      formula: '1d5',
      description: 'Referência da regra opcional Morte Alternativa. Na prática, o efeito depende da margem do teste de Constituição (CD 10 + 2 por vez além da primeira moribundo na cena + 2 por teste já feito na cena).',
      page: 300,
      img: ICONS.venenoPoder,
      results: sequentialResults([
        'Falha por 10 ou mais — Morre',
        'Falha por 5 ou mais — Sofre uma lesão (–2 cumulativo em perícias; ou Ferimento Permanente se usar a variante)',
        'Falha — Continua moribundo',
        'Passa — Perde a condição moribundo e acorda em 1d4 horas com 1 PV',
        'Passa por 5 ou mais — Perde a condição moribundo e acorda com 1 PV'
      ], ICONS.venenoPoder)
    }),

    makeTable({
      name: 'Tabela 4-6: Falhas Críticas',
      formula: '1d100',
      description: 'Efeitos aleatórios quando um personagem rola 1 natural em um teste de ataque (regra opcional Falhas Críticas). Se o efeito não se encaixar na situação, ignore-o.',
      page: 302,
      img: ICONS.derrubar,
      results: sequentialResults(FALHAS_CRITICAS_100, ICONS.derrubar)
    }),

    // =========================================================================
    // CAPÍTULO 4 — MASMORRAS: EXEMPLO DE TABELA DE ENCONTROS ALEATÓRIOS (p. 311 / PDF p. 313)
    // =========================================================================

    makeTable({
      name: 'Templo do Conflito Eterno (Encontros Aleatórios)',
      formula: '1d100',
      description: 'Tabela de encontros aleatórios do Templo do Conflito Eterno, antiga sede de uma ordem de Keenn, o antigo Deus da Guerra. Hoje, o lugar está abandonado e amaldiçoado pelo rancor de seus antigos habitantes.',
      page: 311,
      img: ICONS.combate,
      results: [
        res(1, 15, 'Espírito Vitimado (ND —). O grupo encontra a alma de uma vítima dos clérigos da Guerra. Presa ao local de sua morte, ela vaga pela masmorra sem conseguir descansar. Se os heróis conversarem com o espírito e fizerem um ritual para libertá-lo (Religião CD 25 ou outra ideia por parte dos jogadores), uma onda de luz cura 4d8+4 PV e 2d4 PM de todos eles.', ICONS.concedido),
        res(16, 35, 'Devotos de Keenn Mortos-Vivos (ND 5). 1 esqueleto de elite mais 4 esqueletos (T20, p. 297) vestindo túnicas esfarrapadas com o símbolo de Keenn. O líder exala uma aura de energia negativa; no início de cada turno dele, a aura causa 2d8+2 pontos de dano de trevas em todas as criaturas em alcance curto. No caso dos esqueletos, a aura cura!', ICONS.venenoPoder),
        res(36, 50, 'Armas Vivas (ND 5). Dezenas de armas afetadas pela força divina residual de Keenn flutuam e atacam os personagens! Cada personagem sofre 2d10+10 pontos de dano de corte por rodada até sair da sala ou dar um jeito de acabar com as armas (simplesmente atacá-las não resolve, pois são muitas, mas Dissipar Magia contra CD 25 pode resolver).', ICONS.espadaLonga),
        res(51, 65, 'Armorial Antigo (ND —). Os personagens encontram 1d4+1 armas superiores com 1d3 melhorias cada. Uma delas é encantada (com 1 encanto). Outra é amaldiçoada. Qual é qual? Não há como saber…', ICONS.machado),
        res(66, 85, 'Devotos de Arsenal (ND 6). 3 capelães de guerra, que vieram aqui para destruir os devotos do antigo Deus da Guerra e tomar o templo para si — mas vão aproveitar e matar quaisquer outros em seu caminho. Se você tiver o suplemento Ameaças de Arton, pode substituir os capelães por outras criaturas da Igreja de Arsenal.', 'systems/tormenta20/icons/ameacas/capelao-de-guerra.png'),
        res(86, 100, 'Maldição do Conflito (ND 6). Uma runa de violência brilha com cor vermelho-sangue. Todos os personagens devem fazer um teste de Vontade (CD 25). Cada herói que falhar deve gastar seu próximo turno atacando um de seus companheiros (definido aleatoriamente) com suas melhores habilidades. O teste deve ser repetido no início de cada turno até o personagem passar, tornando-se imune ao efeito da runa.', 'systems/tormenta20/icons/magias/runa-de-protecao.webp')
      ]
    }),

    // =========================================================================
    // CAPÍTULO 4 — DOMÍNIOS: EVENTOS ALEATÓRIOS (pp. 325–327 / PDF pp. 327–329)
    // =========================================================================

    makeTable({
      name: 'Tabela 4-13: Eventos Aleatórios de Domínio',
      formula: '1d100',
      description: 'Eventos aleatórios de turno de domínio. CD para resolução por perícia: 25 + 2 × nível do domínio.',
      page: 326,
      img: ICONS.coroa,
      results: [
        res(1, 2, 'Ataque de dragão — O domínio perde 1 nível, uma construção aleatória e 1d6 unidades.', ICONS.coroa),
        res(3, 7, 'Invasores — Exército inimigo ataca. Poder = 1d12 por nível do domínio; líder tem Guerra 2d6+10 (Batalhas Simplificadas).', ICONS.combate),
        res(8, 11, 'Monstro — Ação de domínio + Sobrevivência (CD 25 + 2×nível). Falha/ignorar: popularidade –1 cat. e perde 1 construção aleatória.', ICONS.mordida),
        res(12, 15, 'Peste — Doença assola o domínio. Popularidade –1 cat. e perde 1d3+1 unidades.', ICONS.venenoPoder),
        res(16, 20, 'Fenômeno natural — Role 1d6: 1) Desastre (–1 nível); 2–3) Problema maior (–1 construção); 4–6) Problema menor (–1d6 LO neste turno).', ICONS.svgSkills),
        res(21, 22, 'Fenômeno mágico — Role 1d6: 1) Mortos vagam (sem ações de domínio neste turno); 2–3) Comitiva feérica (–5 nas ações); 4–6) Bruxo amaldiçoa (–2 nas ações).', ICONS.magiaPoder),
        res(23, 26, 'Questão diplomática — Emissário faz uma exigência. Pode aceitar, ignorar ou gastar ação + Diplomacia (CD 25 + 2×nível) para recusar sem consequências.', ICONS.svgScroll),
        res(27, 30, 'Levante — A população se enfurece! A popularidade diminui em 2 categorias (pode causar revolta).', ICONS.derrubar),
        res(31, 35, 'Intriga — Ação de domínio + Enganação (CD 25 + 2×nível). Falha/ignorar: corte e popularidade –1 cat.', ICONS.furtivo),
        res(36, 42, 'Questão de justiça — Ação de domínio + Intuição ou Investigação (CD 25 + 2×nível). Falha/ignorar: popularidade –2 cat.', ICONS.concedido),
        res(43, 52, 'Bandidos — Popularidade –1 cat. por turno até derrotá-los (ação + batalha). Poder = 2d4 + nível; líder Guerra 2d4+5.', ICONS.adaga),
        res(53, 56, 'Corrupção — Ganhos –1d6 LO/turno até desbaratar (ação + Intuição ou Investigação). Sucesso encerra, mas corte –1 cat.', ICONS.gema),
        res(57, 61, 'Questão comercial — Ação de domínio + Diplomacia (CD 25 + 2×nível). Falha/ignorar: ganhos –2d6 LO neste turno.', ICONS.joia),
        res(62, 70, 'Saqueadores — Força menor ataca (Batalhas Simplificadas). Poder = 1d8 por nível do domínio; líder tem Guerra 2d4+10.', ICONS.machado),
        res(71, 90, 'Nenhum evento — Um turno tranquilo no domínio.', ICONS.svgSkills),
        res(91, 100, 'Regalia — Evento favorável! Role 1d6: 1–2) +1d6 LO neste turno; 3–4) +2 nas ações de domínio; 5–6) popularidade +1 cat.', ICONS.coroa)
      ]
    }),
    makeTable({
      name: 'Eventos de Domínio — Fenômeno Mágico',
      formula: '1d6',
      description: 'Sub-tabela rolada quando o evento aleatório de domínio for Fenômeno mágico.',
      page: 326,
      img: ICONS.magiaPoder,
      results: [
        res(1, 1, 'Mortos vagam pela terra! Você não pode fazer ações de domínio nesse turno.', ICONS.magiaPoder),
        res(2, 3, 'Comitiva feérica traz o caos! Você sofre –5 nas ações de domínio nesse turno.', ICONS.magiaPoder),
        res(4, 6, 'Um bruxo amaldiçoa a terra (e o leite azeda). Você sofre –2 nas ações de domínio nesse turno.', ICONS.magiaPoder)
      ]
    }),
    makeTable({
      name: 'Eventos de Domínio — Fenômeno Natural',
      formula: '1d6',
      description: 'Sub-tabela rolada quando o evento aleatório de domínio for Fenômeno natural.',
      page: 326,
      img: ICONS.svgSkills,
      results: [
        res(1, 1, 'Desastre (tornado ou terremoto). O domínio perde 1 nível.', ICONS.derrubar),
        res(2, 3, 'Problema maior (inundação ou incêndio). O domínio perde uma construção aleatória.', ICONS.derrubar),
        res(4, 6, 'Problema menor (nevasca, tempestade, desmoronamento ou seca). Os ganhos diminuem em 1d6 LO nesse turno.', ICONS.svgSkills)
      ]
    }),
    makeTable({
      name: 'Eventos de Domínio — Regalia',
      formula: '1d6',
      description: 'Sub-tabela rolada quando o evento aleatório de domínio for Regalia.',
      page: 327,
      img: ICONS.coroa,
      results: [
        res(1, 2, 'Colheita farta ou presente do suserano (+1d6 LO nesse turno).', ICONS.gema),
        res(3, 4, 'Boa ideia de um conselheiro ou mutirão dos plebeus (+2 nos testes de ação de domínio nesse turno).', ICONS.coroa),
        res(5, 6, 'Festival espontâneo ou arco-íris mágico (popularidade aumenta em uma categoria).', ICONS.coroa)
      ]
    })
  ];
}

module.exports = buildTables;
