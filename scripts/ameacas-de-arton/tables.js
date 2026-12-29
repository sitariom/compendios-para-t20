#!/usr/bin/env node
/**
 * Tabelas de Rolagem (RollTables) v3.4.x — PUB-AMEACAS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Ameaças de Arton)
 *
 * Extraídas integralmente dos PDFs originais (`ameacas_txt/pages/`):
 *   - Cap. 1: Dádivas de Aharadak (p. 61), Presença da Tormenta — Avatar (p. 62),
 *             Tabela 1-2: Energia Dracônica (p. 75), Dejetos Alquímicos (p. 359),
 *             Fenômenos Rubros (p. 360), Chefe Final — Arenas & Recursos (pp. 369–370)
 *   - Cap. 3: Tabela 3-5: Recursos Naturais (p. 401)
 *   - Apêndice D: Todas as 18 Tabelas de Encontros Aleatórios (pp. 423–431)
 *                 e Guia de Encontros por Região (p. 432 — 37 regiões de Arton)
 *
 * Regras estritas (Gate D14):
 *   - Toda tabela cobre `1..max` continuamente, com ZERO lacunas e ZERO sobreposições.
 *   - Nas 18 tabelas de encontros, `201+` fecha em `210` (`formula: '1d210'`),
 *     correspondendo exatamente ao máximo de `1d100 + 110` (Patamar Lenda).
 *   - Na Tabela 3-5 (Construto), a lacuna editorial `4–5` foi fechada em `4–6` (Sucata).
 *   - Todos os ícones são `.webp` verificados via `helpers.js` (ZERO `icons/svg/*`).
 */

const { FONTE_LABEL, ICONS, safeIcon } = require('./helpers');

// Faixas canônicas de 1d% + patamar (+0 / +30 / +70 / +110 → 1..210) do Apêndice D
const ENCOUNTER_BANDS = [
  [1, 2],
  [3, 6],
  [7, 10],
  [11, 20],
  [21, 30],
  [31, 35],
  [36, 40],
  [41, 50],
  [51, 60],
  [61, 65],
  [66, 70],
  [71, 80],
  [81, 90],
  [91, 98],
  [99, 100],
  [101, 110],
  [111, 115],
  [116, 125],
  [126, 130],
  [131, 135],
  [136, 145],
  [146, 150],
  [151, 155],
  [156, 160],
  [161, 170],
  [171, 185],
  [186, 200],
  [201, 210]
];

function res(min, max, text, img = ICONS.defaultWebp) {
  return {
    type: 0,
    range: [min, max],
    weight: max - min + 1,
    text,
    img: safeIcon(img, ICONS.defaultWebp)
  };
}

function sequentialResults(entries, fallbackImg = ICONS.defaultWebp) {
  return entries.map((entry, idx) => {
    if (typeof entry === 'string') return res(idx + 1, idx + 1, entry, fallbackImg);
    return res(idx + 1, idx + 1, entry.text, entry.img || fallbackImg);
  });
}

function encounterResults(entries, img = ICONS.defaultWebp) {
  if (entries.length !== ENCOUNTER_BANDS.length) {
    throw new Error(`Tabela de encontro esperada com ${ENCOUNTER_BANDS.length} faixas, recebeu ${entries.length}.`);
  }
  return ENCOUNTER_BANDS.map(([min, max], idx) => res(min, max, entries[idx], img));
}

function makeTable({ name, formula, description, page, img, results }) {
  const pageText = page ? `, p. ${page}` : '';
  return {
    name,
    formula,
    description: `${description} (${FONTE_LABEL}${pageText})`,
    img: safeIcon(img, ICONS.defaultWebp),
    replacement: true,
    displayRoll: true,
    results
  };
}

function makeEncounterTable({ name, page, img, kind, entries }) {
  return makeTable({
    name,
    formula: '1d210',
    description: `Tabela de encontros aleatórios (${kind}). Role 1d100 e some +0 (Iniciante), +30 (Veterano), +70 (Campeão) ou +110 (Lenda). Em um 100 natural no dado de %, role 1d4: em "1", substitua pelo Rhandomm. Faixa 201–210 representa 201+. Ameaças marcadas com (*) são descritas em Tormenta20.`,
    page,
    img,
    results: encounterResults(entries, img)
  });
}

// ---------------------------------------------------------------------------
// 1–18. Apêndice D — Todas as 18 Tabelas de Encontros Aleatórios (pp. 423–431)
// ---------------------------------------------------------------------------
const ENCOUNTER_TABLES = [
  makeEncounterTable({
    name: 'Terreno: Aquático',
    kind: 'terreno',
    page: 423,
    img: ICONS.tridente,
    entries: [
      '1 hynne dormente se afogando',
      '1d3 bandidos comuns',
      '1d3 piratas',
      '1 baú de tesouro (ND 2; Percepção CD 15 para achar)',
      '1 baú de tesouro (ND 3) e 1d4+2 piratas que o acharam antes',
      '1 elfo-do-mar pescador e 1 escudeiro',
      '1 canceronte',
      '1 dragão filhote dos rios',
      '2 lacedons',
      '1d3 platans',
      'Tempestade em alto-mar*',
      '1 enxame de águas-vivas',
      '1 capitão pirata',
      '1 homem-piranha capitão e 1d6+1 homens-piranhas',
      '1 moreau da raposa bucaneira enfrentando 1d4 afogados',
      '2 águas-vivas gigantes',
      '1d4+1 corganns',
      '1 nereida',
      '1 peixe-recife sendo atacado por 2 pliorex abissais',
      '1 namasqall',
      '1 dragão venerável dos recifes',
      '1 canceronte de guerra',
      '2 dragões veneráveis* (frio)',
      '1 lobo do mar, 2 capitães piratas e 2d8 piratas',
      '1 Enguia Rainha',
      '1 kraken',
      '1 kaiju com deslocamento de natação',
      '1 Dragão-Real* (frio) e 1d4 dragões veneráveis* (frio)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Ártico',
    kind: 'terreno',
    page: 423,
    img: ICONS.magiaGelo,
    entries: [
      '1 sílfide de cabelo rosa morrendo de frio',
      '1d4 zumbis*',
      '1 carcaju',
      '1d3+1 lobos*',
      '1 aquin’ne',
      '1 soterrado vagante',
      '1 minotauro da Manada com 1 lobo das cavernas*',
      '1 chefe de gangue e 1d3+1 bandidos selvagens',
      '1 ogro',
      'Avalanche*',
      '1 glacioll*',
      '1 minotauro chefe da Manada',
      '2 gigantes esqueletos',
      '1 mamute',
      '1 troll das cavernas*',
      '2 golens de Nor enormes',
      '1d4+1 mamutes esqueletos',
      '1 dragão bicéfalo (eletricidade e frio)',
      '1d4+2 vermes do gelo larvas',
      '1 fantasma ancestral e 2 fantasmas guardando um templo de Beluhga com 1d4 riquezas médias',
      '1 hallus’tir',
      '2 dracomantes superiores (frio)',
      '2d4 lyubas com 1d3 riquezas menores presas nas patas de um deles',
      '1 verme do gelo adulto',
      '2 ezzayn',
      '1 necrodraco lich',
      'Ninho de vermes do gelo (2 adultos e 2d4 larvas)',
      'Corte rubra invernal (templo de Aharadak com 1 reishid líder de culto, 1 avatar de Aharadak e 2d4 aspectos de Aharadak)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Área de Tormenta',
    kind: 'terreno',
    page: 424,
    img: ICONS.tormenta,
    entries: [
      'Chuva ácida cai por 1d4+1 rodadas',
      '1 armadilha viva (arame farpado* ou virote*)',
      '1 armadilha viva (fosso profundo* ou lâmina na parede*)',
      'Insanidade da Tormenta* 1d6 PM (Von CD 14 evita)',
      'Fenômeno rubro (temperaturas implacáveis)',
      '1d2 maníacos lefou*',
      '1 árvore rubra (contém 1d3 sementes rubras)',
      '1 uktril*',
      '1d3 infectos',
      '1d4 iniciados da agonia',
      'Ninho de simbiontes (Conhecimento ou Misticismo CD 25 encontra 1 dádiva de Aharadak)',
      '1 geraktril* e 2 maníacos lefou* escoltando 2d4+2 prisioneiros para sacrifícios',
      '1 alma acorrentada',
      '1 enxame infernal',
      '1 senhor do gigante rubro forma inicial',
      '1d4 veridak',
      'Role novamente, o próximo encontro inclui 1 fenômeno rubro aleatório',
      '1 dragão feral corrompido (sopro de ácido, acrescente Habilidades Lefeu*, Insanidade da Tormenta 3d6 PM, Von CD 30 evita)',
      '1 morgadrel',
      '1 arquibruxo da Tormenta e 2 turbas de infectos',
      '1 reishid líder de culto, 1 sacerdote de Aharadak*, 2d4 zyrrinaz e 2d4 fanáticos lefou* em um templo de Aharadak',
      '1 thuwarokk*',
      '2 esmagadores coletivos',
      '1 ezzayn especial',
      '1d4+1 elementais corrompidos',
      'Fábrica de esmagadores (2d4 sacerdotes de Aharadak e uma forja rubra; um sacerdote pode gastar uma ação padrão para criar um esmagador coletivo ao fim da rodada. A forja pode ser reativada em 1d4 rodadas)',
      'Templo de Aharadak com 1 avatar de Aharadak e 2d4 ezzayn especiais',
      'Gatzvalith faz promessas de poder aos personagens'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Colina',
    kind: 'terreno',
    page: 424,
    img: ICONS.clava,
    entries: [
      '2 boguns brigando para ver quem é o favorito de seu druida',
      '1d4+2 cascavéis*',
      '1d4+2 gali-gali',
      '2 gambás',
      '4 gnolls capangas',
      '1 jagunço e 1 capanga',
      '2 perdigueiros trolls atacando um viajante',
      'Grama carnívora',
      '1 kobold veterano e 4 kobolds patrulheiros',
      '1 gorlogg alfa com uma perna presa em uma armadilha',
      '1 grifo*',
      '1 rinoceronte lanoso',
      '2 leões caçando 1 rinoceronte',
      '2 tendrículos',
      '4 serpes',
      '1 gnoll xamã de Megalokk, 1 gnoll xamã de Marah, 2 gnolls líderes de alcateia e 1 totem risonho',
      '1 keylor e 2 minotauros chefes da Manada',
      '2d4+2 entes discutindo sobre uma longa lista de nomes',
      '2 ogros capangas',
      '2 matronas gnolls, 2d4+2 gnolls filibusteiros e 1 xamã de Marah celebrando um casamento',
      'O mausoléu de um antigo herói contendo uma espada baronial e 1d4 riquezas maiores. Quem toca nos itens é afetado por uma maldição mortuária',
      '2 mantícoras primais',
      '2 golens de ferro superiores com mau funcionamento (troque os elementos de sua Imunidade a Magia)',
      '2 nuvens de estirges',
      '4 golens de pedra protegendo um monólito, que se tocado invoca 1 gnoll Vuul’rak que estava preso',
      '1 Dragão-Real* (eletricidade)',
      'A Catástrofe Rara (4 nuvens de estirges)',
      'A Horda Risonha (2 gnolls Vuul’rak, 1 totem de Sarana, 1 totem do Rei-Tirano, 1d6 xamãs de Marah, 1d6 xamãs de Megalokk, 2d6 gnolls líderes de alcateia e 2 totens risonhos)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Deserto',
    kind: 'terreno',
    page: 425,
    img: ICONS.auraCalor,
    entries: [
      'Uma caravana de negociantes (fornece descanso confortável)',
      '1d4 cascavéis*',
      '1 pakk',
      '1d3+1 bandidos comuns sar-allan (não roubam ouro de devotos de Azgher)',
      '1 trog e 1 terrier',
      '1 trog caçador',
      '1 iniciado da agonia',
      '4 bandidos ligeiros sar-allan (não roubam ouro de devotos de Azgher)',
      '2 chacais zumbis disputando 1 garra-zumbi',
      '1 iniciado de Sszzaas e 1d4 najas*',
      'Ciclone arcano',
      '2 feras-vassalo',
      '2 gatunos (depois de 3 rodadas, inicia-se uma tempestade de areia)',
      '1 ber-baram',
      '2 iniciadas de Sszzaas e 1 cultista de Sszzaas se passando por peregrinos',
      '2 pamgras e 1 trog anão eremita',
      '1 hidra* (substitua o bônus de Furtividade para deserto)',
      '1 sacerdote da agonia e 1d6+2 fanáticos lefou',
      '1 lagash*',
      '1 serpentaar',
      '1 fera-mãe e 2d6 feras-líder',
      '1 reishid líder de culto e 1d4 sacerdotes de Aharadak',
      '2 senhores das múmias',
      '1 golem de matéria vermelha',
      '1 górgona matriarca e 4 elementais do veneno grandes',
      '1 Dragão-Real*',
      'Grande Enxame (1 avatar de Aharadak, 4 ezzayn e 2d10 líderes fanáticos lefou)',
      'Novos Zarkhassianos (1 Nastarrath, 1d6+2 sszzaazitas celebrantes, 1d4 nagahs místicas e 2d6 nagahs defensores)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Floresta',
    kind: 'terreno',
    page: 425,
    img: ICONS.natureza,
    entries: [
      '1 gambá correndo atrás de um gato',
      '1 kobold patrulheiro aparentemente perdido',
      '1 terrier',
      '2 gnolls capangas',
      '1d4 ursos pandas',
      '1 tropa de tentacutes (ei, aquele colar na mão deles não é de vocês?)',
      'Grama carnívora',
      '1d4 enxames larvais',
      '2d4 capivaras (…capivárias?)',
      '1d4+1 lagartos perseguidores',
      '1 tigre-de-Hyninn',
      '1 carrasco de Lena',
      '1d6+2 aranhas gigantes* (metade do terreno ao redor é coberto de teia)',
      '2 defeituosos',
      '1 gnoll xamã de Megalokk, 1 gorlogg alfa, 1 serpe* e 1 ganchador*',
      '2 entes conversando sobre uma longa lista de deuses',
      '1 bruxa goblin',
      '1d4+2 tendrículos',
      'Caçada Primal (1 centauro chefe, 2 centauros xamãs de Megalokk e 4 ursos das cavernas)',
      '1 górgona matriarca',
      '1 dragão venerável* (veneno)',
      '1 gnoll Vuul’rak',
      '1 ezzayn explorando a região para seu lorde',
      '2 razza’kham',
      '4 dragões veneráveis* (elementos variados) lutando entre si',
      '1 gnoll Vuul’rak combatendo 1 nuvem de estirges',
      'Coração da Selva (santuário de Allihanna com 1 dragão venerável* [ácido], 4 totens da Divina Serpente, 4 tanaloom e 2d6 gnolls xamãs de Allihanna)',
      'Fúria Monstruosa (4 totens do Rei-Tirano, 2 nuvens de estirges e 2d6 centauros xamãs de Megalokk)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Montanha',
    kind: 'terreno',
    page: 426,
    img: ICONS.martelo,
    entries: [
      'Uma druida de cabelos cacheados protegida por 3 ursos-coruja* (ela possui itens de cura para negociar)',
      '1 lobo*',
      '1 carcaju (em seu tesouro há uma neko-te)',
      'Uma pedra solta rolando montanha abaixo (1 armadilha de bloco de pedra*)',
      '4 lobos*',
      '1 pantera espreitando',
      '1 chefe de gangue e 1d4 capangas',
      '1 urso pardo',
      '1 orc chefe e 1d4+1 orcs combatentes',
      '1 ogro',
      '2d6 lobos*',
      '3 ursos-coruja* acuando uma jovem de cabelos cacheados (se for salva, é uma aliada médica iniciante)',
      '1 ogro caçador',
      '1d4+1 cães do inferno*',
      '1d4 serpes e 1 serpe anciã',
      '2 tengu bandoleiros e 1 daitengu',
      '1d4+2 ogros furiosos e 1 keylor',
      '1 dragão bicéfalo',
      '1d3+2 raagorans em fuga',
      '1 concílio forjador combatendo 1 dragão feral',
      '1 fantasma ancestral de um aventureiro cercado por 1d4 runas de desintegração',
      '1 grande tachygloss',
      'Santuário antigo guardado por 2 tanaloom e 1 dragão da equidade venerável',
      '2 razza’kham lutando entre si',
      '2 hobgoblins gladiadores e 1 horda goblin',
      '2 vermes do gelo adultos',
      'Ateliê Rubro (2 golens de matéria vermelha, 1 senhor do gigante rubro forma final, 1d4+2 reishid líderes de culto, 1d6 esmagadores coletivos e 1d3+1 simbiontes diversos)',
      'O Despertar dos Monstros (1d4 kaiju)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Pântano',
    kind: 'terreno',
    page: 426,
    img: ICONS.veneno,
    entries: [
      '1d6+3 capivaras nadando',
      '1d3 glops',
      '1d4+1 garras-zumbi',
      '2 gambás',
      '1 trog caçador preparando uma emboscada',
      '1 elemental do veneno pequeno',
      '1 área de dejetos alquímicos (Percepção CD 22 evita)',
      '1 garra-zumbi enxame',
      '1d4 gnolls saqueadores e 1 gnoll xamã de Allihanna',
      '1 basilisco*',
      '1 ninhada de dragões filhotes (ácido)',
      '1 finntroll caçador e 4 perdigueiros troll',
      '1 fantasma de um viajante em busca do seu anel de casamento',
      '1d6+2 tatus-montanha',
      '1 cocatriz-real e 1d3+1 cocatrizes em seu ninho',
      '2 elementais do veneno médios',
      '1 hidra* escondida submersa em um lago',
      '1 serpe anciã e 1d4+2 serpes',
      '1 necrodraco esqueleto (metade da área ao redor dele é areia movediça)',
      '1 necrodraco zumbi',
      '1 alto sacerdote finntroll, 2 finntroll senhores de estábulo e 1 elemental do veneno grande',
      '2 serpentaar',
      '2 tiranos do Terceiro* montados em 2 dragões adultos dos segredos e 1 alto clérigo de Kally guardando um covil',
      '1 horda de otyughs e 1 elemental corrompido',
      '2 cemitérios vivos',
      '1 necrodraco lich',
      'Laboratório… abandonado? (1 lich de Aslothia, 1 cemitério vivo e 4 vampiros*)',
      '1 Dragão-Real* (ácido) e 1d6+2 dracomantes superiores'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Planície',
    kind: 'terreno',
    page: 427,
    img: ICONS.arcoLongo,
    entries: [
      '1d4 bandidos comuns',
      '1 bandido ligeiro',
      '1 t’peel carregando um medalhão com um sol desenhado no valor de T$ 25',
      'Um tropel de 2d4 cavalos de carga selvagens',
      '1d4 gnoll capanga',
      '1 pantera furtiva caçando',
      '1 gnoll xamã de Allihanna e 1 hiena',
      '1 leão caçando 1 trobo',
      '1 duplo se passando por um conhecido do grupo',
      '3 goblins de sombreiro num impasse',
      '1 líder pistoleiro e 2 pistoleiros',
      '1 gnoll xamã de Marah oferece cura ao grupo se eles entregarem suas armas a ela',
      '1 gnoll xamã de Megalokk e 4 gnolls saqueadores',
      '1d6+1 elefantes pastando',
      '1 golem de bronze enguiçado (passar em um teste de Percepção contra CD 25 revela vestígios de uma batalha antiga na região)',
      '1 cavaleiro de Kally e 1 clérigo de Kally',
      '1 tigre-de-Hyninn primordial',
      '1 matrona gnoll e 1d6+1 gnolls caçadores de cabeças',
      '1 concílio forjador procurando pelo grupo',
      'Duelo entre 1 chapéu-preto e 1 demônio da pólvora',
      '2 golens de pedra em cima de 1 grama carnívora extensa',
      '1 gnoll Vuul’rak',
      '2 dragões veneráveis (eletricidade)',
      '1 nuvem de estirges',
      '1d6+2 hallus’tir',
      '1 Dragão-Real* (eletricidade)',
      '2d6 dracomantes superiores que invocam o avatar de Kallyadranoch em 1d4 rodadas',
      'A Horda Risonha (2 gnolls Vuul’rak, 1 totem de Sarana, 1 totem do Rei-Tirano, 1d6 xamãs de Marah, 1d6 xamãs de Megalokk, 2d6 gnolls líderes de alcateia e 2 totens risonhos)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Subterrâneo',
    kind: 'terreno',
    page: 427,
    img: ICONS.magiaTrevas,
    entries: [
      'Uma fazenda de mycotann livres, permitindo descanso luxuoso pela noite (ou será uma armadilha?)',
      '1 kill’bone lutando contra 1 perdigueiro troll',
      '1 slark pendurado no teto',
      '1 enxame larval explodindo de uma das paredes',
      '1 turba de zumbis*',
      '1d6+2 fofos',
      '4 orcs combatentes* e 1 orc veterano',
      'Uma aventureira perdida (na verdade 1 nagah dormente)',
      '1 basilisco',
      '1 finntroll caçador* arrastando 1 mycotann labutador em uma corrente',
      '1 trog rei dos túneis',
      'Um labirinto de túneis naturais',
      '1 cavaleiro finntroll',
      '2 armeiros de Tenebra devotos',
      '1 troll das cavernas',
      '1 orc mutante superior',
      '1 mortalha',
      '1 golem de pedra',
      'Cabala Tenebrista (2 armeiros de Tenebra clérigos e 6 armeiros de Tenebra devotos)',
      '1 golem de ferro superior',
      '1 arcanista finntroll, 1 finntroll senhor de estábulo e 1 alto sacerdote finntroll',
      '2 brawar protegendo a entrada de um Athrid',
      '2 arcanistas finntroll e 4 trolls das cavernas*',
      '1 cemitério vivo (de anões) num local sob efeito de Profanar* com área dobrada',
      '1 rival espelho para cada membro do grupo',
      '1 necrodraco lich',
      'Conventículo Escravagista (1 Dragão-Real* [psíquico] e 2d6 finntroll arcanistas negociando 4d6×10 escravos)',
      '1 Dragão-Real* (psíquico) e 1d4 dragões veneráveis* (psíquico)'
    ]
  }),
  makeEncounterTable({
    name: 'Terreno: Urbano',
    kind: 'terreno',
    page: 428,
    img: ICONS.adaga,
    entries: [
      'Uma carroça de verduras desgovernada',
      '1d3+1 bandidos comuns',
      '1 t’peel carregando os pertences de um bardo',
      '1 devoto de Hyninn simão e 1 tentacute',
      '4 devotos de Hyninn manhosos',
      '1d4 pakks causando um incêndio',
      '1d4 gnolls saqueadores dividindo um saque',
      '1 mashin monge ensinando meditação (concede +2 em Vontade até o fim da aventura)',
      '2 gárgulas',
      '1 chefe de gangue e 2d4 bandidos ligeiros',
      '1 gangue goblin',
      '4 jagunços',
      '2 iniciados de Sszzaas (fingindo) que estão atacando 1 hynne dormente',
      '1 caçador de impuros atrás de um não humano',
      '1 forjador litúrgico oferecendo uma arma com um encanto para quem o derrotar',
      '4 kappa brigões e 1 nezumi ninja enfrentando 1 coletor de Arsenal',
      '1 dragão adulto dos segredos',
      '1 chapéu-preto',
      '1 centurião de elite, 2 decúrias, 1 minauro arcanista e 1d6+2 centuriões, com 1 minauro ladino prisioneiro',
      '1 fantasma ancestral',
      '1 alto clérigo de Kally, 2 clérigos de Kally e 1d6 acólitos de Kally atacando a cidade',
      '3 tanaloom disfarçados como pilares de uma igreja',
      '1 dragão venerável* (trevas), 1 governador corrupto e 2 gladiadores táuricos',
      '1 cemitério vivo',
      '2 soldados superiores',
      '2 liches de Aslothia',
      'Falsa Congregação (2 sszzaazitas celebrantes que em 1d4 rodadas invocarão 1 Nastarrath numa multidão)',
      'Invasão do Templo da Pureza Divina (1d6 soldados superiores, 1d6 colossos supremos e 2d6 cavaleiros do leopardo sangrento*)'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Aslothia',
    kind: 'região',
    page: 428,
    img: ICONS.caveiraMaldita,
    entries: [
      '2 garras-zumbi',
      '1 esqueleto* sem crânio (se reunido com seu crânio, ele entrega 1 riqueza média como agradecimento)',
      '1 carniçal',
      '1d4 zumbis*',
      '1 lacedon',
      '2 esqueletos*',
      '1 garra-zumbi enxame',
      '1 ogro esqueleto',
      '1d4 chacais zumbi',
      '4 carniçais e 1 lívido',
      '1 aparição',
      '4 mercenários de Aslothia',
      '2 mercenários de Aslothia e 1 líder mercenário de Aslothia',
      '1 wisphago',
      '1 morgue’raz',
      '2 fantasmas em conflito, um é o memento do outro',
      '1 mortalha',
      '1 capitão afogado e 2d4+1 afogados',
      '2 alzeras',
      '2 vampiros',
      '1 senhor das múmias e 2 múmias',
      '1 lich e 1 necrodraco esqueleto',
      '1 cemitério vivo',
      '2 senhores das múmias e 4 necrodracos esqueletos',
      '4 necrodracos zumbis',
      '1 lich de Aslothia e 4 necrodracos zumbis',
      '1 necrodraco lich',
      'Festa Fúnebre (1d4 liches de Aslothia, 2d6 vampiros* e 1 cemitério vivo)'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Estradas do Reinado',
    kind: 'região',
    page: 429,
    img: ICONS.trajeViajante,
    entries: [
      'Uma taverna lotada',
      '1 pirata vendendo um mapa do tesouro (falso)',
      '4 bandidos comuns tentam roubar o grupo',
      '2 guardas de cidade* patrulhando',
      '1 chefe bandido e 2 capangas',
      '1 sacerdote de Hyninn em forma de macaco pungando algo valioso do grupo',
      '1 grifo* atacando 1 cavalo pertencente a um mercador',
      '2 gorloggs fugindo',
      '1 ogro guardando uma ponte e cobrando um pedágio de T$ 15 por pessoa',
      '1 bugbear sentinela e 4 goblins salteadores',
      '1 gangue goblin',
      '3 goblins de sombreiro escondidos',
      '1 chefe de quadrilha, 1 capanga minotauro e 2 jagunços',
      '1 líder pistoleiro e 3 pistoleiros',
      'Uma caravana de mercadores (vende itens com até duas melhorias e tem T$ 1.000 para fazer compras) protegida por 4 capangas minotauros',
      '2 altos sacerdotes de Hyninn recolhendo doações para sua igreja (nem sempre intencionais)',
      '1 gnoll caçador de cabeças, 1 bugbear guarda-costas e 1 ogro caçador',
      '1 dragão bicéfalo',
      '1d4+1 golens de bronze transportando 1d3+1 riquezas médias roubadas',
      'Grama carnívora extensa',
      '1 devorador de medos* e 2 bruxas goblins',
      '1 hobgoblin gladiador',
      '1 dragão celestial adulto tentando capturar 3 kaijin ninjas',
      '1 nagah encantadora escoltada por 4 nagahs retalhadores',
      '4 golens de ferro superiores enviados para eliminar os aventureiros',
      '2 sszzaazitas celebrantes (um disfarçado de clérigo de Tenebra, o outro, de Azgher) acusando um ao outro de ser um impostor',
      '1 Dragão-Real* (essência)',
      'Tarso pedindo um sorvete'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Galrasia',
    kind: 'região',
    page: 429,
    img: ICONS.monstros,
    entries: [
      '1 pirata fugindo de 1 enxame de gali-gali',
      '1d4 jiboias*',
      'Uma voracis drogadora (possui 1d4 bálsamos de drogadora à venda)',
      '1d4+1 piratas enterrando 1 riqueza menor',
      '2 najas*',
      '1 galhada fêmea',
      '1 alcateia com 1 lobo das cavernas* e 1d4+1 lobos*',
      '1 sucuri* estrangulando um gorlogg*',
      '2 pteros ceifadores',
      '1 espada-da-floresta montado em 1 galhada macho',
      '1d3+1 ceratops guerreiros',
      '2 burafontes pastando',
      '1 ptero do céu infinito e 2 pteros ceifadores',
      '1 gorlogg alfa e 1d4+2 gorloggs',
      '1d3+1 uraghians jovens',
      '1 xamã de Sarana e 1d3+1 velocis caçadores',
      '1 ceratops chefe da tribo e 2d4 ceratops guerreiros',
      '1 árvore-matilha',
      '1 rei-tirano e 1 tuntram batalhando',
      'Um obelisco misterioso obra de uma civilização antiga (na verdade é 1 tanaloom)',
      '1 dragão venerável da equidade em seu covil',
      '1d3+1 grandes battham de passagem',
      '1 razza’kham*',
      '1 voracis rainha e 2d6 voracis caçadoras que vão invocar um totem da Divina Serpente em 1d4+1 rodadas',
      '1 Dragão-Real (veneno)',
      '1 kaiju (ferrão peçonhento e sopro corrosivo) adormecido que acordará em 1d3 dias',
      'Conflagração Elemental (1 hallus’tir, 1 namasqall, 1 serpentaar e 1 tanaloom)',
      '1 Rubi da Virtude* protegido por uma armadilha sussurro de Sszzaas (aumente a CD em 10)'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Império de Tauron',
    kind: 'região',
    page: 430,
    img: ICONS.chifres,
    entries: [
      'Uma família com 1d10+2 membros fugindo de Tiberus',
      '1 capanga',
      '2 piratas',
      '1 legionário',
      '2 bandidos selvagens',
      '4 cavalos de carga desgovernados',
      '1 infecto',
      '2 capangas minotauros',
      '2 maníacos lefou* e 1 iniciado da agonia',
      '1 capelão de guerra pregando a palavra de Arsenal',
      '1 minauro arcanista estudando 2 fúrias de Tauron',
      '3 pistoleiros atrás de um tesouro de ND 8 em um cemitério tapistano',
      '2 decúrias',
      'Um gladiador lefou oferecendo abrigo contra uma tempestade (descanso confortável)',
      '4 arqueiros escravos e 1 governador corrupto',
      'Uma arena com lutas individuais contra gladiadores táuricos',
      '1 armadilha viva',
      '1 chapéu-preto atrás de um escravo foragido',
      '1 morgadrel',
      'Uma formação rubra que infecta quem a tocar com náusea antinatural',
      '1 arquibruxo da Tormenta e 4 geraktril*',
      '1 senhor do gigante rubro forma final',
      '1 ezzayn',
      '2 elementais corrompidos enfrentando 2d4+2 centuriões de elite',
      'Um grupo de arcanistas tapistanos realizando testes com uma armadura do Devorador',
      '4 thuwarokk',
      '1 avatar de Aharadak em uma manifestação da Tormenta',
      'A Marcha da Centúria Rubra (1 avatar de Aharadak, 20 zyrrinaz, 2d4 reishid líderes de culto, 2d6+2 legionários insanos e 2 arquibruxos da Tormenta conjurando Momento de Tormenta)'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Sanguinárias',
    kind: 'região',
    page: 430,
    img: ICONS.mordida,
    entries: [
      'Ninho com 1d4+1 cascavéis*',
      '1 trog anão bruto caçando',
      '1 terrier querendo brincar',
      '1 leão cochilando',
      '1d4 enxames larvais',
      '1 aranha gigante* em seu covil',
      '1d3+1 lagartos perseguidores',
      '1 lobo-das-cavernas* e 2 lobos*',
      '1 avalanche',
      '1 gigante esqueleto',
      '1d3+1 grifos*',
      '1d4+1 cerianthar preparando uma emboscada',
      '1 centopeia-dragão*',
      '4 cães do inferno*',
      '1d4+2 basiliscos*',
      '2 serpes anciãs',
      '1d3+1 uraghians adultos',
      '2 oxxdons imensos',
      'Role novamente, o próximo encontro está sob efeito de 1 fenômeno rubro aleatório',
      '1 mantícora primal',
      'Um templo de Kallyadranoch defendido por 1 alto clérigo de Kally e 2 cavaleiros de Kally',
      '1 grande tachygloss',
      '1 vagalhão kobold',
      '2 razza’kham caçando',
      '2 ezzayn especiais',
      '1 Dragão-Real* (fogo)',
      '2 kaiju brigando por território',
      'O Kishinauros em seu local de descanso'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Supremacia Purista',
    kind: 'região',
    page: 431,
    img: ICONS.espadaBastarda,
    entries: [
      '1 recruta purista*',
      'Um clérigo de Tanna-Toh ferido (se for auxiliado, torna-se um parceiro ajudante iniciante até o fim da aventura)',
      '4 goblins salteadores* fugitivos',
      '1 chefe bandido',
      '1 purificado fugitivo',
      '1d4+2 recrutas puristas*',
      '1 sargento-mor*',
      '1d4 soldados puristas*',
      '2 corcéis de comando',
      '1d4+2 recrutas puristas* e 1 sargento-mor*',
      '1 dançarino de guerra e 2 bandidos selvagens',
      '2 capelães de guerra*',
      '2 soldados blindados',
      '1 dançarino de guerra veterano e 2 capelães de guerra*',
      '1 capelão de guerra*, 1 capitão-baluarte* e 2 sargentos-mor*',
      '1d6+1 guerreiros perpétuos',
      '2 caçadores de impuros e 1 cavaleiro do leopardo sangrento*',
      '1 companhia blindada de elite e 1 arcano de guerra veterano',
      '1 arcano de guerra veterano e 2 golens de bronze',
      '1 fantasma ancestral, morto na Batalha do Vale do Baixo Iörvaen',
      '1 kishin e 1d6+2 bispos de guerra',
      '1 concílio forjador combatendo 1 alto clérigo de Kally montado em 1 dragão adulto*',
      '1 golem de ferro superior e 1 colosso supremo*',
      '4 arcanos de guerra veteranos, dois deles montados em 2 carruagens de comando, escoltando 4 colossos supremos* desativados',
      '2 golens de ferro superiores e 1 soldado superior',
      '4 colossos supremos*, 2 golens de ferro superiores e 1 soldado superior',
      '1d6+2 soldados superiores',
      'Comando do Templo da Pureza Divina (1d6 soldados superiores, 1d6 colossos supremos* e 2d6 bispos de guerra)'
    ]
  }),
  makeEncounterTable({
    name: 'Região: Ruínas de Tyrondir/Lamnor',
    kind: 'região',
    page: 431,
    img: ICONS.machadoGuerra,
    entries: [
      '1d4+1 goblins salteadores',
      '2d4 ratos gigantes',
      '1 bandido ligeiro e 2 bandidos comuns',
      '1 zumbi peçonha',
      '1 turba de zumbis*',
      '1 leão disputando uma carcaça com 1 pantera',
      '1 ogro esqueleto',
      '1 goblin engenhoqueiro* querendo trocar descobertas científicas',
      '1 imediato e 1d4+1 piratas',
      '1 arauto de Thwor em peregrinação',
      '1 tigre-de-Hyninn',
      '1 hobgoblin mago de batalha e 2 hobgoblins soldados',
      '1 bugbear guarda-costas e 1d3+1 bugbears sentinelas',
      'Ruínas com 1d4+1 riquezas menores começam a desabar (use o perigo complexo construção em colapso)',
      '1 goblin de ferro mark II e 4 goblins-bomba',
      '1 devorador de medos* e 2 bugbears guarda-costas',
      '2 sombras de Thwor* tentam assassinar um dos aventureiros',
      '1 engenho de guerra goblin* escoltado por 1 hobgoblin comandante tático e 2 hobgoblins atiradores',
      '1 lodo negro surge em um espaço desocupado e dobra sua área a cada rodada, por 1d4+1 rodadas (role novamente outro encontro)',
      '1 horda goblin',
      'Ruínas de uma cidade com 1 fantasma ancestral e 4 fantasmas',
      '1 necrodraco zumbi submerso num lago de lodo negro',
      '1d4+2 tigres-de-Hyninn primordiais',
      '1 cemitério vivo',
      '1 lobo do mar e 4 capitães da Frota Áurea carregando um baú com 1d3 riquezas maiores protegida por 1 runa de desintegração (aumente a CD em 5)',
      '1 hobgoblin gladiador aconselhado por um clérigo de Thwor (1 sszzaazita celebrante disfarçado)',
      '1 necrodraco lich tentando reerguer uma vila, ele invoca 1 falange a cada 1d4 rodadas',
      '1 sangue do Ayrrak, 4 hobgoblins gladiadores e 2 bruxas goblins convidam os aventureiros a se juntarem a suas tropas… à força'
    ]
  })
];

// ---------------------------------------------------------------------------
// 19. Tabela 1-2: Energia Dracônica (1d9) — p. 75
// ---------------------------------------------------------------------------
const ENERGIA_DRACONICA = [
  { text: '<strong>Ácido</strong> — Efeito adicional do sopro: <em>Vulnerável</em> por 1d4 rodadas. Vulnerabilidade: <em>Eletricidade</em>.', img: ICONS.magiaAcido },
  { text: '<strong>Eletricidade</strong> — Efeito adicional do sopro: <em>Ofuscado</em> por 1d4 rodadas. Vulnerabilidade: <em>Ácido</em>.', img: ICONS.magiaGelo },
  { text: '<strong>Fogo</strong> — Efeito adicional do sopro: <em>Em chamas</em>. Vulnerabilidade: <em>Frio</em>.', img: ICONS.magiaFogo },
  { text: '<strong>Frio</strong> — Efeito adicional do sopro: <em>Lento</em> por 1d4 rodadas. Vulnerabilidade: <em>Fogo</em>.', img: ICONS.magiaGelo },
  { text: '<strong>Luz</strong> — Efeito adicional do sopro: <em>Cego</em> por 1d4 rodadas (1×/cena por criatura). Vulnerabilidade: <em>Trevas</em>.', img: ICONS.magiaLuz },
  { text: '<strong>Trevas</strong> — Efeito adicional do sopro: <em>Enjoado</em> por 1d4 rodadas (1×/cena por criatura). Vulnerabilidade: <em>Luz</em>.', img: ICONS.magiaTrevas },
  { text: '<strong>Essência</strong> — Efeito adicional do sopro: <em>Alquebrado</em> por 1 rodada. Vulnerabilidade: <em>Outro tipo qualquer</em>.', img: ICONS.magiaDragao },
  { text: '<strong>Psíquico</strong> — Efeito adicional do sopro: <em>Confuso</em> por 1d4 rodadas (1×/cena por criatura). Resistido com <strong>Vontade</strong> em vez de Reflexos. Vulnerabilidade: <em>Veneno</em>.', img: ICONS.auraAterradora },
  { text: '<strong>Veneno</strong> — Causa metade do dano listado em perda de PV por veneno. Efeito adicional: <em>Envenenado</em> por 1d4 rodadas (perde 1d12 PV por categoria de idade). Resistido com <strong>Fortitude</strong> em vez de Reflexos. Vulnerabilidade: <em>Psíquico</em>.', img: ICONS.veneno }
];

// ---------------------------------------------------------------------------
// 20. Dádivas de Aharadak — Simbiontes (1d5) — p. 61
// ---------------------------------------------------------------------------
const DADIVAS_AHARADAK = [
  {
    text: '<strong>Armadura do Devorador</strong> ("bioarmadura", T$ 54.000) — Ocupa 1 espaço de item vestido e conta como 2 poderes da Tormenta (Con CD 10 +1 por outro poder da Tormenta ao implantar; falha causa -1 Car). Ação livre (ou reação involuntária ao sofrer dano, Von CD 10 + dano evita) invoca armadura completa espinhosa selada sob medida de matéria vermelha sem exigir proficiência e dispensa respiração; perde 1d4 PV e destrói qualquer outra armadura vestida.',
    img: ICONS.carapacaDemoniaca
  },
  {
    text: '<strong>Asas do Devorador</strong> ("pterodraco", T$ 27.000) — Ocupa 1 espaço de item vestido e conta como 2 poderes da Tormenta (Con CD 10 +1 por outro poder da Tormenta; falha causa -1 Car). Gaste 2 PM para ganhar deslocamento de voo igual ao seu deslocamento em terra (duração sustentada).',
    img: ICONS.asas
  },
  {
    text: '<strong>Flagelo do Devorador</strong> ("escorpião da tempestade", T$ 33.000) — Ocupa 1 espaço de item vestido e conta como 2 poderes da Tormenta (Con CD 10 +1 por outro poder da Tormenta; falha causa -1 Car). Conta como um escudo leve de matéria vermelha e permite lançar <em>Jato Corrosivo</em> como ação de movimento (se já conhecer a magia, custo –1 PM).',
    img: ICONS.acido
  },
  {
    text: '<strong>Mente do Devorador</strong> ("psinídeo", T$ 34.000) — Ocupa 1 espaço de item vestido e conta como 2 poderes da Tormenta (Con CD 10 +1 por outro poder da Tormenta; falha causa -1 Car). Concede +1 em Inteligência e Sabedoria (cumulativo com outros itens) e permite lançar uma magia arcana de encantamento de 1º círculo escolhida ao implantar (Int ou Sab; se já conhecer, –1 PM).',
    img: ICONS.tormenta
  },
  {
    text: '<strong>Olhos do Devorador</strong> ("visorg", T$ 34.000) — Ocupa 1 espaço de item vestido e conta como 2 poderes da Tormenta (Con CD 10 +1 por outro poder da Tormenta; falha causa -1 Car). Concede +5 em Percepção, visão perfeita no escuro (incluindo escuridão mágica), imunidade a flanqueamento e permite lançar <em>Visão da Verdade</em> (se já conhecer, –1 PM).',
    img: ICONS.amuleto
  }
];

// ---------------------------------------------------------------------------
// 21. Fenômenos Rubros (Aleatório) (1d8) — p. 360
// ---------------------------------------------------------------------------
const FENOMENOS_RUBROS = [
  { text: '<strong>Caos de Sangue.</strong> As forças da Tormenta se combinam em um fenômeno duplo. Role duas vezes usando <code>1d6+1</code> em vez de 1d8. Resultados iguais são cumulativos.', img: ICONS.tormenta },
  { text: '<strong>Neblina Venenosa.</strong> Dura 2d4 rodadas (vento forte dispersa em 1d4 rodadas, vendaval em 1). Camuflagem leve a 1,5m e total além de 1,5m. Quem inicia o turno nela perde 8d4 PV e tem itens expostos avariados (persiste +1 rodada após sair).', img: ICONS.veneno },
  { text: '<strong>Labaredas Infernais.</strong> Ao se manifestar e por mais 1d4 rodadas, cada personagem tem 50% de chance (ímpar em 1d) de sofrer 10d6 de dano (metade fogo, metade trevas; Ref CD 35 reduz à metade).', img: ICONS.cospeChamas },
  { text: '<strong>Chuva Ácida.</strong> Dura 2d4 rodadas. No início de cada rodada, cada personagem sofre 4d8 de dano de ácido (persiste +1 rodada após abrigo ou término).', img: ICONS.acido },
  { text: '<strong>Temperaturas Implacáveis.</strong> Calor e frio extremos simultâneos por 2d4 minutos. A cada minuto, Fort CD 25 (+1 por teste anterior) ou sofre 4d6 de dano (metade fogo, metade frio), curável apenas ao fim do fenômeno.', img: ICONS.auraCalor },
  { text: '<strong>Tempestade Elétrica.</strong> Dura 2d4 rodadas. No início de cada rodada, 1 personagem aleatório sofre 20d8 de dano (metade ácido, metade eletricidade) e perde 2 PM por resultado 8 nos dados (Ref CD 35 reduz dano e perda de PM à metade).', img: ICONS.magiaGelo },
  { text: '<strong>Pesadelos Reais.</strong> Criaturas ficam apavoradas, sofrem 6d8 de dano psíquico e perdem 1d6 PM (Von CD 35 evita dano e perda de PM). Repete no início de cada turno; encerra com 2 sucessos seguidos. <em>Medo.</em>', img: ICONS.auraAterradora },
  { text: '<strong>Nenhum fenômeno.</strong> O firmamento rubro permanece estranhamente silencioso nesta hora.', img: ICONS.magiaTrevas }
];

// ---------------------------------------------------------------------------
// 22–27. Tabela 3-5: Recursos Naturais (1d6 cada) — p. 401
// ---------------------------------------------------------------------------
const RECURSOS_NATURAIS_TABLES = [
  makeTable({
    name: 'Recursos Naturais — Animal',
    formula: '1d6',
    description: 'Extração de recursos naturais para criaturas do tipo Animal (Tabela 3-5). Exige 1 hora e Sobrevivência/Ofício CD 15 + ND. Quantidade: P/M = 1, G/E = 2, C = 5.',
    page: 401,
    img: ICONS.garra,
    results: [
      res(1, 1, '<strong>Carapaça</strong> — Matéria-prima para couraças, lorigas, meias armaduras, armaduras completas e escudos pesados (conta como natural para devotos de Allihanna; 10% de quebra em crítico salvo mágica/lenda).', ICONS.armaduraCompleta),
      res(2, 3, '<strong>Couro</strong> — Matéria-prima para armaduras acolchoadas, couro, gibões de peles e escudos leves (10 peças de lenda reduzem custo mágico em –1 PM).', ICONS.armaduraCouro),
      res(4, 5, '<strong>Mantimento</strong> — Alimenta 4 pessoas (iniciante: refeição comum; veterano/campeão: 1 prato especial; lenda: 2 pratos especiais).', ICONS.racao),
      res(6, 6, '<strong>Osso</strong> — Matéria-prima para armas (veterano: melhorias espinhoso/macabro; 10 peças de lenda reduzem custo mágico de maça do terror/tumular/assustador em –1 PM).', ICONS.dente)
    ]
  }),
  makeTable({
    name: 'Recursos Naturais — Construto',
    formula: '1d6',
    description: 'Extração de recursos naturais para criaturas do tipo Construto (Tabela 3-5). Nota: no livro impresso Sucata consta apenas no 6 (lacuna 4–5); aqui normalizado continuamente em 4–6 para cobrir 1d6 sem lacunas.',
    page: 401,
    img: ICONS.adamante,
    results: [
      res(1, 2, '<strong>Carapaça</strong> — Matéria-prima para armaduras médias/pesadas e escudos pesados (10% de quebra em crítico salvo mágica/lenda).', ICONS.armaduraCompleta),
      res(3, 3, '<strong>Fonte</strong> — Matéria-prima de itens esotéricos (10 fontes de lenda reduzem custo de acessório mágico em –1 PM).', ICONS.essencia),
      res(4, 6, '<strong>Sucata</strong> — Matéria-prima para engenhocas e itens de metal. Ao fabricar engenhoca, 1 peça concede +2 (veterano), +5 (campeão) ou +10 (lenda) no teste de Ofício.', ICONS.ferramenta)
    ]
  }),
  makeTable({
    name: 'Recursos Naturais — Espírito',
    formula: '1d6',
    description: 'Extração de recursos naturais para criaturas do tipo Espírito ou incorpóreas de qualquer tipo (Tabela 3-5). Exige 1 hora e Sobrevivência/Ofício CD 15 + ND.',
    page: 401,
    img: ICONS.essenciaAbissal,
    results: [
      res(1, 3, '<strong>Fonte</strong> — Matéria-prima de itens esotéricos (10 fontes de lenda reduzem custo de acessório mágico em –1 PM).', ICONS.essencia),
      res(4, 6, '<strong>Ingrediente</strong> — Ingrediente para itens alquímicos e poções mágicas, independente do patamar.', ICONS.pocao)
    ]
  }),
  makeTable({
    name: 'Recursos Naturais — Humanoide',
    formula: '1d6',
    description: 'Extração de recursos naturais para criaturas do tipo Humanoide (Tabela 3-5). Nota: pode ser considerado tabu, crime ou ato hediondo dependendo da região.',
    page: 401,
    img: ICONS.mochila,
    results: [
      res(1, 1, '<strong>Carapaça</strong> — Matéria-prima para couraças, lorigas, meias armaduras, armaduras completas e escudos pesados.', ICONS.armaduraCompleta),
      res(2, 2, '<strong>Couro</strong> — Matéria-prima para armaduras leves e escudos leves (10 peças de lenda: –1 PM em versão mágica).', ICONS.armaduraCouro),
      res(3, 3, '<strong>Fonte</strong> — Matéria-prima de itens esotéricos (10 fontes de lenda: –1 PM em acessório mágico).', ICONS.essencia),
      res(4, 4, '<strong>Mantimento</strong> — Alimenta 4 pessoas (iniciante: comum; veterano/campeão: 1 prato especial; lenda: 2 pratos especiais).', ICONS.racao),
      res(5, 6, '<strong>Osso</strong> — Matéria-prima para armas (veterano: melhorias espinhoso/macabro; 10 peças de lenda: –1 PM em maça do terror/tumular/assustador).', ICONS.dente)
    ]
  }),
  makeTable({
    name: 'Recursos Naturais — Monstro',
    formula: '1d6',
    description: 'Extração de recursos naturais para criaturas do tipo Monstro (Tabela 3-5). Exige 1 hora e Sobrevivência/Ofício CD 15 + ND. Quantidade: P/M = 1, G/E = 2, C = 5.',
    page: 401,
    img: ICONS.monstros,
    results: [
      res(1, 1, '<strong>Carapaça</strong> — Matéria-prima para armaduras médias/pesadas e escudos pesados (natural para Allihanna; 10% de quebra em crítico salvo mágica/lenda).', ICONS.armaduraCompleta),
      res(2, 2, '<strong>Couro</strong> — Matéria-prima para armaduras leves e escudos leves (10 peças de lenda: –1 PM em versão mágica).', ICONS.armaduraCouro),
      res(3, 3, '<strong>Fonte</strong> — Matéria-prima de itens esotéricos (10 fontes de lenda: –1 PM em acessório mágico).', ICONS.essencia),
      res(4, 4, '<strong>Ingrediente</strong> — Ingrediente para itens alquímicos e poções mágicas, independente do patamar.', ICONS.pocao),
      res(5, 5, '<strong>Mantimento</strong> — Alimenta 4 pessoas (iniciante: comum; veterano/campeão: 1 prato especial; lenda: 2 pratos especiais).', ICONS.racao),
      res(6, 6, '<strong>Osso</strong> — Matéria-prima para armas (veterano: melhorias espinhoso/macabro; 10 peças de lenda: –1 PM em maça do terror/tumular/assustador).', ICONS.dente)
    ]
  }),
  makeTable({
    name: 'Recursos Naturais — Morto-vivo',
    formula: '1d6',
    description: 'Extração de recursos naturais para criaturas do tipo Morto-vivo (Tabela 3-5). Exige 1 hora e Sobrevivência/Ofício CD 15 + ND. Quantidade: P/M = 1, G/E = 2, C = 5.',
    page: 401,
    img: ICONS.caveiraMaldita,
    results: [
      res(1, 1, '<strong>Carapaça</strong> — Matéria-prima para armaduras médias/pesadas e escudos pesados (10% de quebra em crítico salvo mágica/lenda).', ICONS.armaduraCompleta),
      res(2, 3, '<strong>Fonte</strong> — Matéria-prima de itens esotéricos (10 fontes de lenda: –1 PM em acessório mágico).', ICONS.essencia),
      res(4, 6, '<strong>Osso</strong> — Matéria-prima para armas (veterano: melhorias espinhoso/macabro; 10 peças de lenda: –1 PM em maça do terror/tumular/assustador).', ICONS.dente)
    ]
  })
];

// ---------------------------------------------------------------------------
// 28. Encontros por Região — Regiões de Arton (1d37) — p. 432
// ---------------------------------------------------------------------------
const REGIOES_ARTON = [
  '<strong>Academia Arcana.</strong> Floresta (raramente gera encontros); qualquer terreno pode ser gerado magicamente conforme atividades acadêmicas.',
  '<strong>Ahlen.</strong> Planície, mais Colina (noroeste) e Floresta (Ilha de Collen, oeste e partes do norte).',
  '<strong>Aslothia.</strong> Aslothia, mais Aquático (litoral) e Floresta (norte e leste).',
  '<strong>Bielefeld.</strong> Planície, mais Estradas do Reinado, Floresta (leste) e Supremacia Purista (fronteira noroeste).',
  '<strong>Catacumbas de Leverick.</strong> Subterrâneo.',
  '<strong>Conflagração do Aço.</strong> Floresta e Colina (próximo às fronteiras).',
  '<strong>Deheon.</strong> Floresta e Planície, mais Estradas do Reinado, Aquático (Rios Nerull e da Fortitude), Colina (leste), Montanha (Teldiskan) e Pântano (Pântano dos Juncos).',
  '<strong>Doherimm.</strong> Subterrâneo e Aquático (sul).',
  '<strong>Ermos Púrpuras.</strong> Floresta, mais Aslothia (fronteira leste), Montanha (várias) e Supremacia Purista (fronteira oeste).',
  '<strong>Feudos de Trebuck.</strong> Planície, mais Área de Tormenta (oeste), Floresta (várias) e Sanguinárias (leste).',
  '<strong>Floresta de Tollon.</strong> Floresta, mais Aquático (sul e grandes rios) e Colina (norte).',
  '<strong>Galrasia.</strong> Galrasia, mais Aquático (litoral) e Montanha (região central).',
  '<strong>Halak-Tûr.</strong> Deserto, mais Área de Tormenta, Montanha (leste) e Planície (sul).',
  '<strong>Império de Tauron.</strong> Império de Tauron, mais Aquático (litoral sul), Floresta (Megalokk, Narinilla, Petrynia) e Montanha (fronteira leste).',
  '<strong>Lamnor.</strong> Tyrondir/Lamnor, mais Aquático (litoral e centro), Área de Tormenta (oeste e sul), Deserto (Deserto sem Retorno), Floresta (Myrvallar e norte), Montanha (sul) e Pântano (norte).',
  '<strong>Khalifor.</strong> Urbano e Subterrâneo.',
  '<strong>Khubar.</strong> Floresta e Planície, mais Aquático (litoral e entre ilhas) e Montanha (região central das ilhas).',
  '<strong>Montanhas Sanguinárias.</strong> Sanguinárias, mais Aquático (litoral sudeste) e Área de Tormenta (leste).',
  '<strong>Montanhas Uivantes.</strong> Ártico e Montanha, mais Aquático (Grande Lago), Floresta (sul) e Império de Tauron (oeste).',
  '<strong>Moreania.</strong> Aquático (litoral e entre ilhas), Floresta (leste), Montanha (Montanhas de Marfim) e Planície (oeste).',
  '<strong>Namalkah.</strong> Planície, mais Estradas do Reinado, Aquático (Rio dos Deuses), Floresta (norte e leste), Montanha (extremo oeste e Desfiladeiro de Dópsia) e Supremacia Purista (fronteira sul).',
  '<strong>Nova Malpetrim.</strong> Aquático e Urbano.',
  '<strong>Pondsmânia.</strong> Floresta, mais Colina (oeste), Planície (leste e oeste) e qualquer outro (à vontade da Rainha).',
  '<strong>Repúblicas Livres de Samburdia.</strong> Floresta, mais Aquático (Rio dos Deuses, Rio Soupar e litoral sudeste), Aslothia (fronteira sul), Planície (oeste, partes do leste e fronteira sul), Montanha e Sanguinárias (fronteira nordeste).',
  '<strong>Ruínas de Tyrondir.</strong> Tyrondir/Lamnor, mais Aquático (litoral), Colina (noroeste) e Montanha (noroeste).',
  '<strong>Salistick.</strong> Planície, mais Aquático (Rio Vermelho), Floresta (sul), Pântano (Pântano dos Vermes) e Supremacia Purista (fronteira oeste).',
  '<strong>Sckharshantallas.</strong> Planície, mais Aquático (Lago Allinthonarid e Rio dos Deuses), Área de Tormenta (extremo sudoeste), Floresta (diversas) e Montanha (fronteiras norte, leste e sul).',
  '<strong>Smokestone.</strong> Urbano, mais Colina e Deserto.',
  '<strong>Supremacia Purista.</strong> Supremacia Purista, mais Colina, Floresta (Vale do Baixo) e Montanha (Monte Kovith).',
  '<strong>Svalas.</strong> Planície, mais Floresta (Floresta Svalas) e Supremacia Purista (fronteira oeste).',
  '<strong>Tamu-ra.</strong> Planície, mais Aquático (litoral e rios internos), Floresta (norte e sul) e Montanha (extremo norte).',
  '<strong>Triunphus.</strong> Urbano e Montanha (cercanias da cidade).',
  '<strong>Ubani.</strong> Planície, mais Área de Tormenta (leste e oeste), Deserto (norte), Floresta (Kivulisi), Império de Tauron (fronteira sudoeste) e Sanguinárias (fronteira leste).',
  '<strong>Valkaria.</strong> Urbano e Subterrâneo (esgotos e catacumbas).',
  '<strong>Vectora.</strong> Urbano, com pequenas áreas de Subterrâneo.',
  '<strong>Wynlla.</strong> Aquático (litoral), Floresta (Floresta Suplicante), Montanha (norte), Urbano (Coridrian, Sophand), Planície e Estradas do Reinado.',
  '<strong>Zakharov.</strong> Aquático (Rio Panteão), Colinas (Colinas Centrais), Floresta (leste), Supremacia Purista (fronteira leste), Estradas do Reinado e Planície.'
];

// ---------------------------------------------------------------------------
// 29. Dejetos Alquímicos — Condição Adicional (1d6) — p. 359
// ---------------------------------------------------------------------------
const DEJETOS_ALQUIMICOS = [
  '<strong>Abalado</strong> por um dia (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita a condição).',
  '<strong>Alquebrado</strong> por um dia (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita a condição).',
  '<strong>Cego</strong> por um dia (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita a condição).',
  '<strong>Enjoado</strong> por um dia (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita a condição).',
  '<strong>Fatigado</strong> por um dia (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita a condição).',
  '<strong>Lento</strong> por um dia (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita a condição).'
];

// ---------------------------------------------------------------------------
// 30. Presença da Tormenta — Avatar de Aharadak (1d6) — p. 62
// ---------------------------------------------------------------------------
const PRESENCA_TORMENTA_AVATAR = [
  '<strong>Definhamento.</strong> Criaturas na área (30m) perdem 10d8 PV e ficam debilitadas (Fort CD 52 evita).',
  '<strong>Tempestade Elétrica.</strong> Cada criatura rola 1d20; em ímpar, sofre 5d8 de eletricidade e 5d8 de trevas.',
  '<strong>Chuva Ácida.</strong> Criaturas na área sofrem 4d8 pontos de dano de ácido.',
  '<strong>Labaredas Infernais.</strong> Cada criatura rola 1d20; em ímpar, sofre 5d8 de fogo e 5d8 de trevas (Ref CD 52 reduz à metade).',
  '<strong>Pesadelos Reais.</strong> Vontade CD 52 ou fica apavorada; no início de cada turno falha causa 6d8 psíquico e –1d8 PM (termina após 2 sucessos seguidos).',
  '<strong>Magia Caótica.</strong> Anula todas as magias na área. Conjurar exige Von CD 52 (falha perde a magia e gasta PM; falha por 5+ sofre 4d8 de essência).'
];

// ---------------------------------------------------------------------------
// 31–32. Chefe Final (Rei da Arena) — Arenas (1d10) & Recursos (1d12) — pp. 369–370
// ---------------------------------------------------------------------------
const ARENAS_CHEFE_FINAL = [
  '<strong>Anfiteatro.</strong> Chefe recebe +1/+2/+5/+10 em testes de perícia. 1×/rodada, PJ pode gastar ação padrão (Atuação ou Diplomacia) para tomar o bônus por 1 rodada.',
  '<strong>Cemitério.</strong> Sob efeito de <em>Profanar</em>; mortos-vivos e devotos de energia negativa ganham +0/+1/+2/+5 em Defesa e perícias. <em>Consagrar</em> anula por 1d6 rodadas.',
  '<strong>Embarcação Instável.</strong> Terreno difícil. Fim de cada rodada: Acrobacia ou Reflexos ou cai (falha por 5+ fica enjoado por 1 rodada).',
  '<strong>Lodaçal Contaminado.</strong> Terreno difícil, camuflagem leve além de 6m. Início do turno: perde 1d6/2d6/4d6/8d6 PV e fica enjoado (Fort metade e evita condição).',
  '<strong>Ringue Brutal.</strong> Ataques com arma do chefe causam +2 dados de dano. Errar ataque por 5+ ou falhar em teste de movimento causa 2d8/4d8/6d8/8d8 de corte (Ref evita; falha por 10+ dobra).',
  '<strong>Salão Assombrado.</strong> –5 vs. medo; habilidades de luz custam +1 PM. Fim do turno: Reflexos ou fica agarrado e imóvel (sofre 1d8/2d8/3d8/5d8 de frio; soltar exige ação padrão e Atletismo).',
  '<strong>Santuário Verdejante.</strong> Camuflagem leve além de 6m, sem penalidade em Furtividade por mover/agir. Terreno difícil; mover-se causa 1d6/2d6/3d6/5d6 de perfuração (Ref evita).',
  '<strong>Templo.</strong> Sob efeito de <em>Consagrar</em>; devotos da divindade do templo recebem +1/+2/+5/+10 em Defesa e perícias. <em>Profanar</em> anula por 1d6 rodadas.',
  '<strong>Vórtice Místico.</strong> Início do turno do chefe: 1 + patamar criaturas perdem 1d4/2d4/3d4/5d4 PM (Von metade); cada 4 rolado cura 5 PV do chefe.',
  '<strong>Vulcão.</strong> Fim da 2ª, 4ª, 6ª… rodada: todas as criaturas sofrem 1d6/rodada transcorrida (máx. 2d6/patamar) de fogo. Fim da 10ª rodada: imersão total em lava.'
];

const RECURSOS_ARENA = [
  '<strong>Armadilha Oculta.</strong> Ação de movimento do chefe: 1 alvo em alcance médio sofre 1d6/2d6/4d6/8d6 perfuração e fica imóvel (Ref evita; soltar: ação padrão + Atletismo/Ladinagem).',
  '<strong>Arsenal Escondido.</strong> 1 item mágico menor/patamar (2=médio, 3=maior); chefe saca com ação de movimento. PJ: ação padrão + Investigação/Percepção acha um item.',
  '<strong>Campeão Secreto.</strong> Lacaio de mesmo ND liberado com ação de movimento; +2 ataque/dano por rodada prévia; PJs desprevenidos no 1º turno dele.',
  '<strong>Coração de Gigante.</strong> Chefe recebe +2 Força e +1d/+2d/+3d/+5d de dano. PJ pode devorá-lo (ação completa + Fortitude) para roubar o bônus ou sofrer 1d6/2d6/3d6/5d6 PV e enjoado 1d4 rodadas.',
  '<strong>Fonte Curativa.</strong> Cura acelerada 5/10/20/50 para o chefe. PJ: 2 ações completas + Religião gera pulso curativo no grupo e desativa a fonte.',
  '<strong>Lacaios.</strong> 2 a 4 lacaios (ND somado ≤ ND do chefe –2); chefe pode transferir dano sofrido para eles.',
  '<strong>Linhas de Mana.</strong> Chefe recebe +1/+2/+3/+5 na CD e recupera 1/2/3/5 PM/turno. PJ: ação padrão + Misticismo toma o bônus por 1 rodada (1×/cena por PJ).',
  '<strong>Orbe Elemental.</strong> Chefe ignora 25/50/75/100% de um elemento (ácido, eletricidade, fogo, frio, luz ou trevas). Imóvel; Defesa/PV de lacaio de mesmo ND.',
  '<strong>Passagens Secretas.</strong> 3 passagens; ação de movimento adjacente teleporta para outra (ataque na mesma rodada deixa alvo desprevenido). Desativar: ação completa + Ladinagem.',
  '<strong>Selo Místico.</strong> Armazena magia de 1º/2º/3º/4º círculo; chefe lança versão básica sem gastar PM com ação de movimento. Desativar: ação completa + Misticismo.',
  '<strong>Sorvedouro de Magia.</strong> Fim da rodada: alvos escolhidos perdem 1/1d4/1d6/2d4 PM (Von evita). Desativar: ação completa + Misticismo.',
  '<strong>Torreta.</strong> Ação de movimento do chefe: ataque à distância em alcance médio com as estatísticas de um ataque do chefe. Desativar: ação completa + Ladinagem.'
];

module.exports = function buildTables() {
  return [
    ...ENCOUNTER_TABLES,
    makeTable({
      name: 'Energia Dracônica (Tabela 1-2)',
      formula: '1d9',
      description: 'Essência dracônica, efeito adicional do sopro e vulnerabilidade elemental para personalizar dragões.',
      page: 75,
      img: ICONS.dragoes,
      results: sequentialResults(ENERGIA_DRACONICA, ICONS.dragoes)
    }),
    makeTable({
      name: 'Dádivas de Aharadak',
      formula: '1d5',
      description: 'Simbiontes lefeu concedidos por Aharadak ou encontrados em ninhos. Cada simbionte ocupa 1 espaço vestido e conta como 2 poderes da Tormenta.',
      page: 61,
      img: ICONS.carapacaDemoniaca,
      results: sequentialResults(DADIVAS_AHARADAK, ICONS.tormenta)
    }),
    makeTable({
      name: 'Fenômenos Rubros (Aleatório)',
      formula: '1d8',
      description: 'Role 1d8 a cada hora de viagem em uma área de Tormenta. Conhecimento ou Sobrevivência CD 35 identifica e concede 1 rodada para se preparar.',
      page: 360,
      img: ICONS.tormenta,
      results: sequentialResults(FENOMENOS_RUBROS, ICONS.tormenta)
    }),
    ...RECURSOS_NATURAIS_TABLES,
    makeTable({
      name: 'Encontros por Região — Regiões de Arton',
      formula: '1d37',
      description: 'Referência rápida das 37 regiões de Arton e suas respectivas tabelas de encontros aleatórios do Apêndice D.',
      page: 432,
      img: ICONS.livro,
      results: sequentialResults(REGIOES_ARTON, ICONS.livro)
    }),
    makeTable({
      name: 'Dejetos Alquímicos — Condição Adicional',
      formula: '1d6',
      description: 'Condição adicional sofrida por 1 dia ao entrar em contato com dejetos alquímicos (além de 4d4 de dano de ácido; Fort CD 20 reduz dano à metade e evita).',
      page: 359,
      img: ICONS.acido,
      results: sequentialResults(DEJETOS_ALQUIMICOS, ICONS.acido)
    }),
    makeTable({
      name: 'Presença da Tormenta — Avatar de Aharadak',
      formula: '1d6',
      description: 'Efeito aleatório manifestado no início de cada turno do Avatar de Aharadak dentro de sua aura de 30m.',
      page: 62,
      img: ICONS.auraAterradora,
      results: sequentialResults(PRESENCA_TORMENTA_AVATAR, ICONS.tormenta)
    }),
    makeTable({
      name: 'Arenas de Chefe Final (Rei da Arena)',
      formula: '1d10',
      description: 'Dez arenas prontas para chefes finais com o arquétipo Rei da Arena. Valores separados por barra correspondem aos patamares Iniciante/Veterano/Campeão/Lenda.',
      page: '369–370',
      img: ICONS.coroa,
      results: sequentialResults(ARENAS_CHEFE_FINAL, ICONS.coroa)
    }),
    makeTable({
      name: 'Recursos de Arena (Rei da Arena)',
      formula: '1d12',
      description: 'Doze recursos acionáveis pelo Rei da Arena (escolha 2 por patamar do chefe final). Valores com barra: Iniciante/Veterano/Campeão/Lenda.',
      page: 370,
      img: ICONS.combate,
      results: sequentialResults(RECURSOS_ARENA, ICONS.combate)
    })
  ];
};
