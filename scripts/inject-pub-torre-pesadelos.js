#!/usr/bin/env node
/**
 * Adaptação de Tormenta 20 — JdA: Torre dos Pesadelos
 * (`PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS`).
 *
 * Fonte: `catalogo/materiais/PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS/extracao.json.gz`
 *        (12 páginas, 11 com texto útil, cobertura 92%).
 *
 * Aventura para 4 personagens de 10º nível. Remaster de *Dragão Brasil* #71.
 *
 * Gera:
 *   packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-ameacas  (Actor)        2 atores
 *   packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-itens    (Item)         2 itens
 *   packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-diarios  (JournalEntry) 1 diário / 9 páginas
 *   packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-tabelas  (RollTable)    1 tabela
 *   packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-macros   (Macro)        1 macro
 * e registra os packs em `module.json`.
 *
 * Nada é removido do acervo legado: `legacyPurges: []`.
 */

const fs = require('fs');
const path = require('path');

const {
  buildNpcActor,
  buildCanonicalBiography,
  buildSkills,
  buildTracos,
  buildSpecialPower,
  buildWeaponAttack,
  buildItem,
  buildRollTable,
  buildMacro
} = require('./create-entry');
const { lerExtracao } = require('./catalogo-intake');
const { commitHierarchicalAndPurgeLegacy } = require('./legacy-revalidator');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS';
const MAT_DIR = path.join(ROOT, 'catalogo', 'materiais', MATERIAL);
const PUB_DIR = path.join(ROOT, 'packs', 'publicacoes', 'torre-dos-pesadelos');
const FONTE = 'Tormenta 20 — JdA: Torre dos Pesadelos';

const PACKS = {
  ameacas: 'pub-torre-pesadelos-ameacas',
  itens: 'pub-torre-pesadelos-itens',
  diarios: 'pub-torre-pesadelos-diarios',
  tabelas: 'pub-torre-pesadelos-tabelas',
  macros: 'pub-torre-pesadelos-macros'
};

const IDS = {
  cativo: 'pubTorreCativo01',
  centro: 'pubTorreCentro01',
  tomo: 'pubTorreTomo0001',
  centelha: 'pubTorreCentelh1',
  diario: 'pubTorreDiario01',
  tabela: 'pubTorreTabela01',
  macro: 'pubTorreMacro001'
};

/** Ids estáveis dos documentos embutidos — `buildSpecialPower` gera id aleatório a cada execução. */
const IDS_EMBUTIDOS = [
  'pubTorreCavTent1',
  'pubTorreCavFonte',
  'pubTorreCenManif',
  'pubTorreCenMente',
  'pubTorreCenNatur',
  'pubTorreCenParti',
  'pubTorreCenRegen'
];

/** Páginas do diário preenchidas por `buildDiario()` e consumidas pelas `subEntries`. */
const PAGINAS_DIARIO = [];

/* ------------------------------------------------------------------ *
 * Fonte extraída
 * ------------------------------------------------------------------ */

let _extracao = null;
function extracao() {
  if (!_extracao) {
    _extracao = lerExtracao(MAT_DIR);
    if (!_extracao || !Array.isArray(_extracao.paginas)) {
      throw new Error(`Extração ausente para ${MATERIAL} em ${MAT_DIR}`);
    }
  }
  return _extracao;
}

function norm(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Falha quando o trecho não existe na página declarada — impede ficha sem lastro. */
function exigirNaFonte(pagina, trecho) {
  const p = extracao().paginas.find((x) => x.pagina === pagina);
  const alvo = norm(trecho);
  if (!p || !norm(p.texto).includes(alvo)) {
    throw new Error(`Trecho não encontrado na p. ${pagina}: "${trecho}"`);
  }
}

/* ------------------------------------------------------------------ *
 * Atores
 * ------------------------------------------------------------------ */

/**
 * Cativo — Construto Médio, ND 5 (p. 9).
 * Não causa dano: os tentáculos apenas agarram. Cada tentáculo é rompido com 5 de corte.
 */
function buildCativo() {
  exigirNaFonte(9, 'Cativo');
  exigirNaFonte(9, 'Construto Médio');
  exigirNaFonte(9, 'Defesa 23, Fort +16, Ref +6, Von +11');
  exigirNaFonte(9, 'imunidade a ácido, eletricidade, encantamento e trevas');
  exigirNaFonte(9, 'Pontos de Vida 40');
  exigirNaFonte(9, 'Dois tentáculos +20');
  exigirNaFonte(9, 'cresce novamente em 3d4 horas');
  exigirNaFonte(9, 'For 3, Des –5, Con 1, Int –3, Sab 0, Car –3');

  const atributos = { for: 3, des: -5, con: 1, int: -3, sab: 0, car: -3 };

  const biography = buildCanonicalBiography({
    nome: 'Cativo',
    citacao:
      'Não me mates. Ainda estou aqui dentro. Eu só não consigo mais mexer no que sobrou de mim.',
    observador:
      'O que resta de Pride está preso ao chão por tubos que entram pelas pernas e nunca param de puxar. Não há ódio nos tentáculos: há um automatismo de estômago. Cortar um tentáculo custa cinco pontos de corte e compra três horas de alívio antes de ele voltar.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é um <strong>Construto Médio</strong> de <strong>ND 5</strong>: o morador de Vila Pride transformado em estátua viva de carne e metal. Não anda — tem <strong>deslocamento 0m</strong> e ataca com <strong>dois tentáculos +20</strong> de alcance médio que <strong>não causam dano</strong>, apenas agarram. Cada tentáculo se rompe com <strong>5 pontos de dano de corte</strong> e cresce de volta em <strong>3d4 horas</strong>. É imune a <strong>ácido, eletricidade, encantamento e trevas</strong> e tem <strong>redução de dano 5/mágico</strong>.',
    fonte: `${FONTE}, p. 9`
  });

  return buildNpcActor({
    id: IDS.cativo,
    name: 'Cativo',
    nd: '5',
    papel: 'padrao',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'med',
    deslocamento: '0m (0q)',
    sentidos: 'faro, percepção às cegas (médio), visão no escuro',
    tesouro: 'Nenhum',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 40, max: 40 },
      pm: { value: 0, max: 0 },
      defesa: { value: 23, base: 28 }
    },
    resistencias: buildTracos({
      tamanho: 'med',
      rdGeral: 5,
      imunidadesDano: ['acido', 'eletricidade', 'trevas'],
      icValue: ['encantamento'],
      idiomasValue: []
    }),
    resistenciasTexto:
      'Imunidade a ácido, eletricidade, encantamento e trevas. Redução de dano 5/mágico.',
    pericias: buildSkills(5, atributos, {
      inic: 9,
      perc: 7,
      fort: 16,
      refl: 6,
      vont: 11,
      luta: 20
    }),
    items: [
      buildSpecialPower({
        name: 'Tentáculos',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p><strong>Corpo a corpo.</strong> Dois tentáculos +20 (alcance médio). Os tentáculos <strong>não causam dano</strong>; o cativo os usa apenas para agarrar suas vítimas.</p><p>Cada tentáculo pode ser rompido se sofrer <strong>5 pontos de dano de corte</strong>. Um tentáculo rompido cresce novamente em <strong>3d4 horas</strong>.</p>',
      }),
      buildSpecialPower({
        name: 'Fonte de Alimento de Arquean',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>Reduzido a um estado quase vegetal, o cativo usa o metabolismo para gerar energia vital que o Mestre do Pesadelo absorve pelas raízes. Suas mentes humanas ainda existem e sofrem, seguindo as ordens de Arquean para aliviar a própria dor.</p><p>Habilidades de influência ou controle da mente funcionam com eles. Se Arquean for destruído, qualquer cativo ainda vivo pode ser revertido ao estado normal com um efeito mágico de cura.</p>'
      })
    ],
    ataquescac: 'Dois tentáculos +20 (alcance médio; agarram, não causam dano)',
    biography
  });
}

/**
 * Centro Nervoso de Arquean — Construto Médio, ND 10 (p. 11).
 * Três regras sem campo no DataModel (regeneração por estrutura, 25% onírico, aura 30m)
 * ficam preservadas no texto das habilidades.
 */
function buildCentroNervoso() {
  exigirNaFonte(11, 'Centro Nervoso');
  exigirNaFonte(11, 'Construto Médio');
  exigirNaFonte(11, 'Defesa 36, Fort +16, Ref +22, Von +10');
  exigirNaFonte(11, 'Pontos de Vida 500');
  exigirNaFonte(11, 'Manifestar Pesadelo');
  exigirNaFonte(11, 'Mente Alienígena');
  exigirNaFonte(11, 'Natureza Onírica');
  exigirNaFonte(11, 'Partilhar Pesadelo');
  exigirNaFonte(11, 'Regeneração Biomecânica');
  exigirNaFonte(11, 'recupera 40 PV por cada estrutura');
  exigirNaFonte(11, '25% de chance');
  exigirNaFonte(11, 'aura com 30m de raio');

  const atributos = { for: 0, des: 0, con: 4, int: 3, sab: 2, car: 4 };

  const biography = buildCanonicalBiography({
    nome: 'Centro Nervoso de Arquean',
    citacao:
      'A menina queria uma cura. Eu dei a ela uma porta, e a porta não se fecha de dentro.',
    observador:
      'Coluna de osso cinzento do chão ao teto, coberta de olhos negros de tamanhos errados, e todas as raízes do porão convergindo para ela. Não é uma criatura que luta: é uma criatura que dura. Bater nela sem derrubar as cinco estruturas de cima é remendar o corpo pelos buracos.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é o que restou do corpo de Judara Gigger, transformado em <strong>Construto Médio de ND 10</strong> com <strong>500 pontos de vida</strong> e <strong>Defesa 36</strong>. Não se move: sustenta Arquean neste mundo. Regenera <strong>40 PV por estrutura ativa</strong> no início de cada turno, inclusive a 0 PV ou menos; ignora <strong>25%</strong> do dano e das condições de fontes não mágicas; empresta <strong>Pesadelo de Desastre</strong> às criaturas do pesadelo num raio de <strong>30m</strong>. Lança <em>Adaga Mental</em>, <em>Sonho</em> e qualquer ilusão como feiticeiro de 10º nível (CD 30) sem gastar PM.',
    fonte: `${FONTE}, p. 11`
  });

  return buildNpcActor({
    id: IDS.centro,
    name: 'Centro Nervoso de Arquean',
    nd: '10',
    papel: 'solo',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'med',
    deslocamento: '0m (0q)',
    sentidos: 'faro, percepção às cegas (longo), visão no escuro',
    tesouro: 'Centelha onírica menor (CD 25 para extrair)',
    equipamento: '',
    cd: 30,
    atributos,
    attributes: {
      cd: 30,
      pv: { value: 500, max: 500 },
      pm: { value: 0, max: 0 },
      defesa: { value: 36, base: 36 }
    },
    resistencias: buildTracos({
      tamanho: 'med',
      rdGeral: 20,
      imunidadesDano: ['acido', 'eletricidade', 'trevas'],
      icValue: ['mental', 'encantamento', 'medo'],
      idiomasValue: []
    }),
    resistenciasTexto:
      'Imunidade a ácido, efeitos mentais, eletricidade, encantamento, medo e trevas. Redução de dano 20/mágico.',
    pericias: buildSkills(10, atributos, {
      inic: 9,
      perc: 15,
      fort: 16,
      refl: 22,
      vont: 10,
      guerra: 16,
      intimidacao: 20,
      intuicao: 15
    }),
    items: [
      buildSpecialPower({
        name: 'Manifestar Pesadelo',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>O centro nervoso de Arquean pode lançar as magias <em>Adaga Mental</em> e <em>Sonho</em>, bem como qualquer magia de ilusão, como um feiticeiro de 10º nível <strong>sem gastar PM</strong> (CD 30, limite de PM 10).</p>'
      }),
      buildSpecialPower({
        name: 'Mente Alienígena',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>Quando uma criatura usa um efeito mental ou de encantamento contra o centro nervoso, ela é atingida por um terrível choque de retorno. A criatura sofre <strong>9d6 pontos de dano psíquico</strong> e fica <strong>atordoada por 1 rodada e abalada</strong> (Von CD 30 reduz à metade e evita as condições).</p>'
      }),
      buildSpecialPower({
        name: 'Natureza Onírica',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>O centro nervoso tem <strong>25% de chance de ignorar dano, condições e penalidades</strong> causadas por fontes não mágicas.</p>'
      }),
      buildSpecialPower({
        name: 'Partilhar Pesadelo',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        area: 'aura 30m',
        description:
          '<p>O centro nervoso emana uma aura com <strong>30m de raio</strong>. Outras criaturas do pesadelo dentro dessa área recebem a habilidade a seguir.</p><p><strong>Pesadelo de Desastre.</strong> Uma criatura atingida pela mordida do pesadelo fica <strong>confusa</strong> (Vontade CD igual à da habilidade Mente Alienígena do pesadelo evita; uma criatura só pode ficar confusa por esta habilidade uma vez por cena).</p>'
      }),
      buildSpecialPower({
        name: 'Regeneração Biomecânica',
        execucao: 'passive',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>No início de cada um dos seus turnos, o centro nervoso recupera <strong>40 PV por cada estrutura</strong> (Cena 2) não destruída. A regeneração funciona <strong>mesmo que ele seja reduzido a 0 PV ou menos</strong>.</p><p>Enquanto ao menos uma das cinco estruturas permanecer ativa, o centro nervoso não pode ser destruído em definitivo.</p>'
      })
    ],
    ataquescac: 'Nenhum (não se desloca; ataca com magias e com as criaturas do pesadelo)',
    biography
  });
}

/* ------------------------------------------------------------------ *
 * Itens
 * ------------------------------------------------------------------ */

function buildTomo() {
  exigirNaFonte(12, 'Tomo do Pesadelo');
  exigirNaFonte(12, 'teste estendido de Vontade (CD 30, 5 sucessos)');
  exigirNaFonte(12, 'Artefato, 1 espaço');

  const descricao = `<p><em>Artefato • 1 espaço</em></p>
<p>À primeira vista, o livro usado por Judara para acessar o Reino dos Pesadelos parece um tomo simples, com capa de couro escuro e encadernação comum. Suas páginas, entretanto, estão repletas de textos, diagramas e desenhos que parecem ter sido feitos por uma mente profundamente abalada.</p>
<p><strong>Estudo.</strong> Estudar o Tomo é um <strong>teste estendido de Vontade (CD 30, 5 sucessos)</strong>, em que cada teste representa uma semana de estudo. Se falhar em um teste, o personagem fica <strong>obcecado</strong> pelo Tomo e sua mente não se acalma até voltar a estudá-lo: fica <strong>alquebrado</strong> até obter pelo menos um sucesso no teste estendido (removível com magias poderosas, como <em>Intervenção Divina</em> ou <em>Desejo</em>). A cada falha adicional, a penalidade em custos e PM causada por <em>alquebrado</em> aumenta em +1. Em uma <strong>falha total</strong>, o personagem morre e seu corpo se torna um portal para um dos Mestres do Pesadelo.</p>
<p><strong>Sucesso total.</strong> O personagem desvenda os segredos do Tomo: recebe <strong>1 ponto em um atributo mental</strong> (Inteligência, Sabedoria ou Carisma) à sua escolha e pode lançar <strong>uma magia de ilusão à sua escolha</strong>, de um círculo a que um feiticeiro de nível igual ao seu teria acesso (atributo-chave Carisma).</p>
<p>O Tomo do Pesadelo <strong>não pode ser destruído por meios convencionais</strong>, apenas pelo poder dos deuses.</p>
<p><em>Fonte: ${FONTE}, p. 12.</em></p>`;

  const item = buildItem({
    name: 'Tomo do Pesadelo',
    type: 'tesouro',
    description: descricao,
    system: {
      tipo: 'artefato',
      espacos: 1,
      preco: 0,
      qtd: 1,
      peso: 0,
      equipado: false,
      source: FONTE
    }
  });
  item._id = IDS.tomo;
  return item;
}

function buildCentelha() {
  exigirNaFonte(11, 'Centelha onírica menor');
  exigirNaFonte(11, 'CD 25 para extrair');
  exigirNaFonte(11, 'magia de ilusão de 1º círculo');

  const descricao = `<p><em>Tesouro (centelha onírica) • extração CD 25</em></p>
<p>Uma centelha onírica menor é um fragmento condensado do Reino dos Pesadelos, extraído do centro nervoso de Arquean com um teste de <strong>Ofício (alquimia) ou Misticismo CD 25</strong>.</p>
<p><strong>Absorver.</strong> Se absorvida, a centelha permite lançar <strong>uma magia de ilusão de 1º círculo</strong>, escolhida ao receber esta habilidade (<strong>atributo-chave Carisma</strong>).</p>
<p><em>Fonte: ${FONTE}, p. 11.</em></p>`;

  const item = buildItem({
    name: 'Centelha Onírica Menor',
    type: 'tesouro',
    description: descricao,
    system: {
      tipo: 'artefato',
      espacos: 0,
      preco: 0,
      qtd: 1,
      peso: 0,
      equipado: false,
      source: FONTE
    }
  });
  item._id = IDS.centelha;
  return item;
}

/* ------------------------------------------------------------------ *
 * Diário — 9 páginas, uma por cena
 * ------------------------------------------------------------------ */

const STATS_HEADER = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

function pagina(id, name, sort, content) {
  return {
    _id: id,
    name,
    type: 'text',
    sort,
    ownership: { default: -1 },
    flags: {},
    text: { format: 1, content },
    _stats: { ...STATS_HEADER, createdTime: Date.now(), modifiedTime: Date.now() }
  };
}

function buildDiario() {
  const H = (t) => `<h3>${t}</h3>`;
  const P = (t) => `<p style="font-family:Arial, sans-serif;line-height:1.6">${t}</p>`;
  const LEIA = (t) =>
    `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">${t}</blockquote>`;

  const paginas = [];

  paginas.push(
    pagina(
      'pubTorrePag0001',
      '1. Visão geral e resumo (p. 3)',
      100000,
      [
        H('Torre dos Pesadelos'),
        P(
          'Aventura para <strong>quatro personagens de 10º nível</strong>, envolvendo exploração, combates e uma boa dose de terror. Originalmente escrita por Marcelo Cassaro e publicada na <em>Dragão Brasil</em> nº 71, apresentada aqui em versão revisada para as regras de Tormenta20.'
        ),
        P(
          'Para mestrá-la é necessário o suplemento <strong>Bestiário de Arton</strong>. A história é ambientada no passado, no antigo Reino de Sambúrdia, entre os anos de <strong>1398 e 1400</strong>. Opcionalmente, use as regras de época de <em>A Libertação de Valkária</em> ou <em>Guerra Artoniana</em>.'
        ),
        H('Resumo da aventura'),
        P(
          'Os personagens investigam a <strong>Vila Pride</strong>, dominada pelo Mestre do Pesadelo <strong>Arquean</strong>. A jovem maga <strong>Judara</strong> realizou rituais profanos que transformaram o vilarejo em um pesadelo de carne e metal, escravizando seus habitantes.'
        ),
        P(
          'Para deter a ameaça e libertar os moradores, os heróis precisam enfrentar zangões esqueléticos, <strong>destruir cinco estruturas orgânicas</strong> que alimentam a regeneração do vilão e invadir o subsolo da torre central para eliminar o <strong>centro nervoso</strong> de Arquean.'
        ),
        LEIA(
          'Um vilarejo de fronteira foi tomado por uma maldição que transformou seus habitantes em horrores biomecânicos. Apenas os heróis mais destemidos podem penetrar esse antro macabro e deter a invasão de um novo e perigoso inimigo ao mundo de Arton.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 3.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0002',
      '2. Introdução: a fronteira de Sambúrdia (p. 4)',
      200000,
      [
        H('Introdução'),
        P(
          'Durante os conflitos que levaram à formação do Reinado, havia grande tensão na fronteira entre os antigos reinos de <strong>Sambúrdia</strong> e <strong>Trebuck</strong>, no extremo leste do continente. Muitas torres fortificadas foram erguidas pelos sambur ao longo da fronteira.'
        ),
        P(
          'Na época desta história, Trebuck já não é ameaça: tem um problema mais sério, a recente formação de uma <strong>Área de Tormenta</strong> próxima às suas fronteiras, na outra margem do Rio dos Deuses. As torres perderam utilidade como postos de vigília e vilarejos se formaram ao redor delas. Foi assim que nasceu a <strong>Vila Pride</strong>: artesanato, colheitas modestas, criação de animais.'
        ),
        H('O que os viajantes encontram'),
        P(
          'Pride está amaldiçoada. Casas e construções estão irreconhecíveis, abraçadas por <strong>raízes metálicas que pulsam</strong>. Bolhas translúcidas e enegrecidas se movem nas paredes como olhos.'
        ),
        P(
          'Os antigos habitantes estão espalhados pelas ruas, <strong>presos ao chão e transformados em estátuas de metal</strong>, todos com os mesmos tubos grotescos envolvendo o corpo. Os tubos correm pelo chão como raízes e parecem se originar na <strong>pequena torre no centro do vilarejo</strong>, de onde emergem criaturas bizarras: esqueletos metálicos em forma de cães cobertos por carne translúcida.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 4.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0003',
      '3. Conhecimento é poder: a queda de Judara (p. 4–5)',
      300000,
      [
        H('Conhecimento é poder'),
        P(
          'Ekkmet Gigger vivia com a esposa e a filha em <strong>Tallban</strong>, onde era oficial da guarda. Ali viu a pequena <strong>Judara</strong> crescer com inteligência muito acima do normal. A clériga de Tanna-Toh responsável por sua escola avisou: a menina deveria servir à Deusa do Conhecimento.'
        ),
        P(
          'Judara queria magia arcana. Aos quatorze anos tornou-se aprendiz de <strong>Estrela Verde</strong>, um dos maiores magos de Tallban; aos dezesseis já igualava o mestre. Então começaram as <strong>dores de cabeça</strong> — aliviadas por medicamentos e curas mágicas no início, inúteis em poucas semanas.'
        ),
        P(
          'Convencida de que só ela poderia encontrar a cura, mergulhou nos tratados de medicina, depois nos enigmas da mente, memória, psiquismo e <strong>sonhos</strong>. Descobriu o <strong>Reino dos Pesadelos</strong>. E, de forma quase paradoxal, quanto mais aprendia, menos doía.'
        ),
        H('O Mestre do Pesadelo'),
        P(
          '<strong>Arquean</strong> é um dos senhores do Reino dos Pesadelos, um mundo onde ossos de aço sustentam castelos vivos que sangram óleo. Judara fez exatamente o que ele queria: encontrou e desvendou o ritual que permite contatar o Reino. Ao completá-lo, rompeu a barreira — e o mestre <strong>tomou seu corpo</strong>.'
        ),
        P(
          'A forma monstruosa cresceu de modo incalculável, lançou raízes pelo solo e absorveu cada pessoa, árvore, animal e construção das redondezas. Casas foram remodeladas como pulmões e corações; a torre virou <strong>incubadora de zangões do pesadelo</strong>. A Vila Pride é hoje um grande organismo que cresce devagar, alimentado por corpos humanos.'
        ),
        H('A decisão de Ekkmet'),
        P(
          'Os sussurros de "adoradora de demônios" cresceram. Ekkmet pediu transferência para um posto de fronteira distante, longe dos livros malditos. Estranhamente, Judara não protestou. A família instalou-se na <strong>torre central do Forte Pride</strong>. A filha tomou os porões como estúdio e ajudava uma clériga local como curandeira.'
        ),
        P(
          'Certa tarde, Ekkmet desceu as escadas para elogiá-la. Abriu a porta. Raízes de metal tomavam cada parede e móvel, pulsando, ligadas a coisas que podiam ser olhos, cérebros ou corações. No centro, na poltrona, uma <strong>massa de carne e metal</strong> crescia e sangrava. Sobre a mesa, um dos livros malditos que a jovem roubara da biblioteca de Tanna-Toh.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 4–5.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0004',
      '4. Prólogo: Fantasmagória (p. 6)',
      400000,
      [
        H('Prólogo: Fantasmagória'),
        P(
          'Os trechos destacados são descrições que o mestre pode ler em voz alta ou parafrasear. A história começa com um <strong>flashback</strong>: os heróis acampados em volta de uma fogueira, em uma noite fria, contando histórias.'
        ),
        P(
          'Dê a cada jogador a oportunidade de descrever brevemente a história que seu personagem compartilha — não é necessário narrar todos os detalhes.'
        ),
        LEIA(
          'Quando a última história termina, todos notam a presença de uma mulher ao lado, como se sempre tivesse estado ali. É a sombra do que parece ter sido uma jovem humana, cabelos compridos presos em uma trança, pele cinzenta tomada por veias enegrecidas, vestida com joias grotescas semelhantes a máquinas vivas.'
        ),
        P(
          'A aparição se apresenta como <strong>Judara</strong> e conta sua história: maga que, três anos antes, realizou o ritual que permitiu a Arquean dominar a Vila Pride. Seu corpo foi absorvido, mas seu espírito permaneceu preso ao mundo, vagando em busca de heróis capazes de corrigir seu erro.'
        ),
        LEIA(
          'Os habitantes da vila foram transformados em esculturas de metal e carne. Ainda podem ser salvos, mas isso não está em meu poder. Preciso que expulsem Arquean de volta ao Reino dos Pesadelos e libertem os moradores. Por favor, não os machuquem: eles não merecem pagar pelo que fiz.'
        ),
        P(
          'A aventura começa com os heróis diante da <strong>paliçada metálica</strong> que rodeia o horror em que se transformou a Vila Pride.'
        ),
        H('O fantasma de Judara'),
        P(
          'Judara acompanha o grupo durante toda a aventura, manifestando-se em intervalos irregulares. <strong>No início de cada combate, role 1d4: com resultado par, ela aparece acompanhando o personagem com menos pontos de vida.</strong>'
        ),
        P(`<em>Fonte: ${FONTE}, p. 6.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0005',
      '5. Cena 1: Paliçada (p. 6)',
      500000,
      [
        H('Cena 1: Paliçada'),
        LEIA(
          'Diante de vocês, uma paliçada feita do que parecem ser ossos transformados em metal cerca o que restou da Vila Pride. Cerca de quatro metros de altura, com pontas retorcidas que lembram costelas e vértebras fundidas a placas metálicas. Por trás dela, a silhueta de uma torre que lembra uma chaminé de carne e ossos metálicos.'
        ),
        H('Estatísticas da paliçada'),
        P(
          'Cada seção tem <strong>Def 10, RD 10 e PV 50</strong>. Reduzir os PV de uma seção a 0 abre uma brecha grande o suficiente para uma criatura Média passar. Os <strong>portões</strong> têm as mesmas estatísticas, mas podem ser arrombados com um teste de <strong>Ladinagem (CD 30)</strong>. Os portões se abrem periodicamente para a entrada e saída dos servos de Arquean.'
        ),
        P(
          'Um teste de <strong>Percepção (CD 25)</strong> ou <strong>Guerra (CD 20)</strong> permite analisar melhor as defesas do lugar.'
        ),
        H('Guaritas'),
        P(
          'Cinco guaritas se destacam nos cantos da estrutura, com canos e apêndices metálicos apontando para o céu. Cada guarita esconde um <strong>zangão do pesadelo</strong>, com caudas-espinhos de alcance longo. As escadas de madeira que davam acesso às guaritas foram destruídas.'
        ),
        P(
          '<strong>Criaturas.</strong> Zangões do pesadelo x5 (<em>Bestiário de Arton</em>, p. 141).'
        ),
        P(
          'Quando o grupo como um todo conseguir acessar o interior da vila, siga para a <strong>Cena 2</strong>.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 6.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0006',
      '6. Cena 2: Vila Pride (p. 7–8)',
      600000,
      [
        H('Cena 2: Vila Pride'),
        P(
          'A vila é um pesadelo de carne pulsante e metal retorcido. As casas foram convertidas em <strong>máquinas orgânicas</strong>, conectadas à torre central por uma rede de raízes. Elas funcionam como corações, pulmões, estômagos e outros órgãos vivos do Mestre do Pesadelo.'
        ),
        H('As cinco estruturas'),
        P(
          'Enquanto ao menos uma das <strong>5 estruturas</strong> permanecer ativa, Arquean <strong>regenera rapidamente seu centro nervoso</strong>, mesmo que o vilão seja destruído. Os personagens podem explorá-las livremente, mas devem destruí-las por completo.'
        ),
        P(
          '<strong>Estrutura:</strong> Def 5, RD 20/mágico, PV 240, imunidade a ácido e eletricidade.'
        ),
        P(
          'Cada estrutura é cercada por um jardim de <strong>2d6–2 cativos</strong> e algumas criaturas do pesadelo. Elas podem se camuflar nas paredes das estruturas e das paliçadas, tornando-se indistinguíveis do ambiente e ganhando <strong>camuflagem total</strong> até se moverem. Seus corpos não emitem calor e não podem ser detectados por habilidades que permitam ver calor.'
        ),
        P(
          '<strong>Criaturas.</strong> Ceifador do pesadelo, zangões do pesadelo x4 (<em>Bestiário de Arton</em>, pp. 141 e 142).'
        ),
        H('A torre central'),
        P(
          'A antiga torre de vigia foi convertida em uma coluna de metal e carne, com gavinhas que lembram veias expostas. Não há portas nem janelas visíveis: todas as aberturas estão seladas por uma <strong>resina metálica transparente</strong>, mil vezes mais resistente que as paliçadas. O único acesso é <strong>pelo topo</strong>.'
        ),
        P(
          'O edifício cilíndrico tem <strong>12m de diâmetro e 40m de altura</strong>, divididos em cinco níveis: subsolo, térreo, primeiro andar, segundo andar e topo. A resina permite a entrada de luz natural em todos os andares, exceto no subsolo.'
        ),
        H('Os cativos'),
        P(
          'São seres humanos presos ao chão como árvores, com as pernas invisíveis — abaixo da cintura, um emaranhado de tubos e ossos metálicos. A pele é acinzentada e fria, com vasos sanguíneos escuros e salientes.'
        ),
        P(
          'Além de armadilhas para novas vítimas, servem de alimento para Arquean. Suas mentes ainda existem e sofrem. Se Arquean for destruído, qualquer cativo vivo pode ser revertido com um efeito mágico de cura (descanso ou curas naturais não revertem). Com Arquean vivo, apenas <em>Desejo</em> e <em>Intervenção Divina</em> conseguem.'
        ),
        H('Transformação em cativo'),
        P(
          'Qualquer criatura no interior da paliçada corre o risco — basta ficar parada em contato com o chão. Após <strong>1 rodada</strong> parada, gavinhas crescem e se enroscam nas pernas. Após <strong>2 rodadas consecutivas</strong>, a criatura é agarrada pelas gavinhas (<strong>teste +20</strong>). Agarrada por <strong>4 rodadas consecutivas</strong>, é transformada em um cativo.'
        ),
        P(
          'Criaturas sempre em movimento, voando ou levitando não podem ser apanhadas. Teleporte e transporte mágico funcionam. Magias "lubrificantes" como <em>Área Escorregadia</em> não causam o efeito normal, mas inutilizam as gavinhas na área durante a duração. Construtos e mortos-vivos não podem ser transformados, mas ainda podem ficar presos ao chão.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 7–8 e 10 (quadro dos cativos).</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0007',
      '7. Cena 3: Torre Central (p. 8–9)',
      700000,
      [
        H('Cena 3: Torre Central'),
        P(
          'Chegando ao topo — escalando, voando ou por outros meios — os heróis enfrentam os guardiões desse andar e seguem para baixo.'
        ),
        H('Topo da torre'),
        P(
          'O antigo pátio a céu aberto virou massa de ossos e apêndices metálicos; restos de uma pequena catapulta e duas balestras ainda aparecem entre as formações. No centro, uma <strong>escada em espiral</strong> desce para o interior. As criaturas da torre podem caminhar livremente pelas paredes.'
        ),
        P('<strong>Criaturas.</strong> Ceifador do pesadelo, zangões do pesadelo x3 (<em>Bestiário de Arton</em>, pp. 141 e 142).'),
        H('Segundo andar'),
        P(
          'Os antigos alojamentos dos oficiais. Tubos, raízes e membranas orgânicas cobrem paredes, móveis e teto. Ao entrar, cada personagem faz um teste de <strong>Vontade (CD 30)</strong>: quem falhar fica <strong>alquebrado</strong>.'
        ),
        P('<strong>Criaturas.</strong> Zangões do pesadelo x4 (<em>Bestiário de Arton</em>, p. 141).'),
        H('Primeiro andar'),
        P(
          'A incubadora: <strong>200 casulos</strong> em diferentes estágios. No início de cada rodada, role <strong>1d4</strong>; em um resultado <strong>1</strong>, um novo zangão do pesadelo adulto emerge de um casulo. Cada casulo tem <strong>Defesa 10 e 5 PV</strong>. Dois ceifadores protegem a incubadora.'
        ),
        P('<strong>Criaturas.</strong> Ceifadores do pesadelo x2 (<em>Bestiário de Arton</em>, p. 142).'),
        H('Térreo — o ovário'),
        P(
          'Uma massa gelatinosa e pulsante de cerca de <strong>4m de diâmetro</strong> ocupa o centro: o <strong>ovário</strong>, que produz as larvas dos casulos. Tem <strong>Def 5, RD 20/mágico, PV 240</strong> e imunidade a ácido e eletricidade, protegido por um pesadelo polivalente.'
        ),
        P(
          'Se um combate começar aqui, no início de cada rodada a partir da segunda, role 1d4: em um resultado <strong>1</strong>, surge um zangão vindo do primeiro andar — o que não acontece se todos os casulos foram destruídos.'
        ),
        P(
          'O ovário pode ser destruído. Entretanto, no início de cada um dos seus turnos, <strong>recupera 20 PV por cada estrutura não destruída</strong>. Também é possível <strong>esterilizá-lo</strong> com um teste estendido de <strong>Cura (CD 30, 3 sucessos)</strong>, em que cada teste é uma ação completa.'
        ),
        P('A escadaria daqui leva ao subsolo (<strong>Cena 4</strong>).'),
        P(`<em>Fonte: ${FONTE}, p. 8–9.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0008',
      '8. Cena 4: Subsolo (p. 10–11)',
      800000,
      [
        H('Cena 4: Subsolo'),
        P(
          'A escada termina em uma <strong>antecâmara</strong> guardada por duas criaturas. Além dela, uma passagem conduz ao antigo abrigo subterrâneo secreto, tomado por gavinhas muito maiores que as dos andares superiores.'
        ),
        P('<strong>Criatura.</strong> Pesadelo polivalente (<em>Bestiário de Arton</em>, p. 144) na antecâmara.'),
        H('O centro nervoso'),
        P(
          'No canto mais distante do laboratório de Judara, uma <strong>forma cilíndrica de ossos cinzentos</strong> se ergue do chão ao teto, coberta por dezenas de olhos negros de tamanhos variados. Todas as raízes do aposento convergem para ela.'
        ),
        P(
          'É o antigo corpo humano de Judara, transformado no <strong>centro nervoso</strong> que mantém Arquean neste mundo. As gavinhas deste aposento são maiores, mais fortes e mais rápidas: agarram mesmo quem está se movendo ou voando. Habilidades de proteção continuam funcionando normalmente.'
        ),
        P(
          'Arquean não tem interesse em acordos. Por poder telepático, tenta <strong>atordoar os intrusos</strong> para que caiam inconscientes e sejam transformados em cativos.'
        ),
        P('<strong>Criaturas.</strong> Centro Nervoso de Arquean e pesadelo polivalente (<em>Bestiário de Arton</em>, p. 144).'),
        H('Reforço'),
        P(
          'Se um combate começar aqui, no início de cada rodada a partir da segunda, role <strong>1d4</strong>: em um resultado <strong>1</strong>, surgem <strong>dois zangões do pesadelo</strong> vindos do primeiro andar — o que não acontece se todos os casulos foram destruídos.'
        ),
        P(
          'Enquanto ao menos uma estrutura da Cena 2 permanecer ativa, o centro nervoso regenera <strong>40 PV por estrutura</strong> no início de cada turno, mesmo a 0 PV ou menos. Destruir as cinco estruturas é pré-requisito para o combate definitivo.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 10–11.</em>`)
      ].join('\n')
    )
  );

  paginas.push(
    pagina(
      'pubTorrePag0009',
      '9. Epílogo, Tomo do Pesadelo e Equilíbrio (p. 7, 11–12)',
      900000,
      [
        H('Epílogo: despertar do pesadelo'),
        P(
          'Reduzido a 0 PV sem poder mais regenerar, o centro nervoso é destruído em definitivo. O espírito de Arquean é obrigado a voltar ao Reino dos Pesadelos. As gavinhas cessam, os cativos deixam de atacar e podem ser revertidos com qualquer efeito mágico de cura.'
        ),
        P(
          'Os zangões sobreviventes fogem para as florestas próximas, onde vivem como predadores: não se reproduzem nem envelhecem. O espírito de Judara recupera os traços humanos, agradece e se despede dos pais — mas continua ligada ao Reino dos Pesadelos.'
        ),
        P(
          '<strong>Tesouro.</strong> Judara entrega os livros, pergaminhos e itens mágicos que restaram em seu laboratório: role um <strong>tesouro de ND 10</strong> na Tabela 8-1 de <em>Tormenta20</em> (pp. 328 e 329), <strong>substituindo a coluna dinheiro por uma segunda rolagem na coluna Itens</strong>. Além disso, os personagens recebem o <strong>Tomo do Pesadelo</strong>.'
        ),
        P(
          'Judara atravessa a passagem para o Reino dos Pesadelos decidida a fechá-la pelo outro lado. Quando desaparece, a passagem se fecha, deixando a Vila Pride livre da influência de Arquean.'
        ),
        H('Tomo do Pesadelo'),
        P(
          'Artefato, 1 espaço. Estudá-lo é um teste estendido de <strong>Vontade (CD 30, 5 sucessos)</strong>, cada teste representando uma semana. Falhar deixa o personagem <strong>obcecado</strong> e <strong>alquebrado</strong> até obter um sucesso; cada falha adicional aumenta em +1 a penalidade em custos e PM de <em>alquebrado</em>; uma <strong>falha total</strong> mata o personagem e transforma o corpo em um portal para um Mestre do Pesadelo.'
        ),
        P(
          'Em um <strong>sucesso total</strong>, o personagem recebe <strong>1 ponto em um atributo mental</strong> à escolha e pode lançar uma <strong>magia de ilusão</strong> de um círculo a que um feiticeiro de nível igual ao seu teria acesso (Carisma). O Tomo não pode ser destruído por meios convencionais, apenas pelo poder dos deuses.'
        ),
        H('Equilíbrio'),
        P(
          'O balanceamento foi calculado para <strong>quatro personagens</strong>. <strong>Para 3 jogadores:</strong> contra um único inimigo, reduza modificadores de perícia e CD de habilidades em 2 e os PV em 20% (ND −1 para tesouro); contra múltiplos inimigos, reduza o número de oponentes em 25%.'
        ),
        P(
          '<strong>Para 5 jogadores:</strong> contra um único inimigo, aumente modificadores e CD em 2 e os PV em 20% (ND +1); contra múltiplos, aumente os oponentes em 25%. Alternativamente, use <em>Ameaças de Arton</em> (pp. 387–388) para ajustar o ND em ±1 (mínimo 1/4, máximo 20).'
        ),
        H('Ajustes narrativos sugeridos'),
        P(
          '<strong>Mais difícil:</strong> as cinco estruturas escondem os órgãos de Arquean e viram minimasmorras; a até 2 km de Vila Pride as condições de repouso caem dois passos (devotos de Neruíte são imunes); a incubadora gera um zangão por rodada durante o ataque; o subsolo esconde apenas a entrada para uma masmorra mais profunda.'
        ),
        P(
          '<strong>Mais fácil:</strong> um túnel secreto revelado por Judara leva à torre; Judara entrega um Amuleto de Neruíte (<em>Bestiário de Arton</em>, p. 147); o livro maldito traz um encanto que expulsa Arquean; o fantasma de Judara ajuda, cura e informa durante toda a aventura.'
        ),
        P(`<em>Fonte: ${FONTE}, p. 7, 11–12.</em>`)
      ].join('\n')
    )
  );

  PAGINAS_DIARIO.length = 0;
  PAGINAS_DIARIO.push(...paginas);

  return {
    _id: IDS.diario,
    name: 'Torre dos Pesadelos — Aventura Completa',
    img: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
    folder: null,
    sort: 0,
    ownership: { default: -1 },
    flags: {},
    pages: paginas.map((p) => p._id),
    _stats: { ...STATS_HEADER, createdTime: Date.now(), modifiedTime: Date.now() }
  };
}

/* ------------------------------------------------------------------ *
 * Tabela 1d4
 * ------------------------------------------------------------------ */

function buildTabela() {
  const table = buildRollTable({
    name: 'Eventos do Pesadelo (1d4)',
    formula: '1d4',
    description:
      '<p>As duas rolagens de <strong>1d4</strong> da aventura, reunidas. Use o resultado conforme o momento: <strong>início de combate</strong> (fantasma de Judara) ou <strong>incubação</strong> (zangão emergindo dos casulos, a partir da segunda rodada no térreo e no subsolo, se restarem casulos).</p><p><em>Fonte: Tormenta 20 — JdA: Torre dos Pesadelos, p. 6, 9 e 11.</em></p>',
    img: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
    results: [
      {
        text: '<strong>Incubação:</strong> um zangão do pesadelo adulto emerge de um casulo (só se restarem casulos; no térreo e no subsolo, a partir da segunda rodada de combate).',
        range: [1, 1]
      },
      {
        text: '<strong>Nada.</strong> O silêncio úmido da torre continua; nenhuma criatura nova aparece e Judara não se manifesta.',
        range: [2, 3]
      },
      {
        text: '<strong>Fantasma de Judara:</strong> ela se manifesta acompanhando o personagem com menos pontos de vida. Role no início de cada combate.',
        range: [4, 4]
      }
    ]
  });
  table._id = IDS.tabela;
  // O DataModel exige `name` em cada resultado (gate: TABLE_EMPTY_RESULT_NAME).
  const nomes = ['Incubação', 'Nada', 'Fantasma de Judara'];
  table.results = table.results.map((r, i) => ({ ...r, name: nomes[i] || `Resultado ${i + 1}` }));
  return table;
}

/* ------------------------------------------------------------------ *
 * Macro — painel do mestre
 * ------------------------------------------------------------------ */

function buildPainelMacro() {
  const command = [
    '/**',
    ' * Painel do Mestre — Torre dos Pesadelos (Tormenta 20 — JdA)',
    ' * Rastreador das 5 estruturas e cálculo da regeneração publicada.',
    ' *',
    ` * Fonte: ${FONTE}, p. 7, 9 e 11.`,
    ' */',
    'const ESTRUTURAS = [',
    "  'Coração (estrutura 1)',",
    "  'Pulmão (estrutura 2)',",
    "  'Estômago (estrutura 3)',",
    "  'Fígado (estrutura 4)',",
    "  'Rins (estrutura 5)'",
    '];',
    '',
    'function estadoInicial() {',
    '  return Object.fromEntries(ESTRUTURAS.map((n) => [n, true]));',
    '}',
    '',
    'async function painel(estado = estadoInicial()) {',
    '  const ativas = Object.values(estado).filter(Boolean).length;',
    '  const linhas = ESTRUTURAS.map((n) => {',
    "    const marca = estado[n] ? '✅' : '❌';",
    "    return '<li>' + marca + ' ' + n + '</li>';",
    "  }).join('');",
    "  const conteudo = '<p><strong>Estruturas ativas:</strong> ' + ativas + ' de 5</p><ul>' + linhas + '</ul>' +",
    "    '<p><strong>Regeneração do Centro Nervoso:</strong> ' + (40 * ativas) + ' PV por turno</p>' +",
    "    '<p><strong>Regeneração do Ovário:</strong> ' + (20 * ativas) + ' PV por turno</p>' +",
    "    (ativas === 0 ? '<p><em>Sem estruturas ativas, o centro nervoso não se regenera e pode ser destruído em definitivo.</em></p>' : '');",
    '',
    '  const botoes = {};',
    '  botoes.toggle = {',
    "    label: 'Alternar estrutura',",
    '    callback: async (html) => {',
    "      const sel = html.jquery ? html.find('select')[0] : html.querySelector('select');",
    '      const escolhida = sel.value;',
    '      estado[escolhida] = !estado[escolhida];',
    '      return painel(estado);',
    '    }',
    '  };',
    "  botoes.rolar = {",
    "    label: 'Rolar 1d4 (evento)',",
    '    callback: async () => {',
    "      const r = await new Roll('1d4').evaluate();",
    "      const eventos = {",
    "        1: 'Incubação: um zangão emerge de um casulo (se restarem casulos).',",
    "        2: 'Nada. O silêncio úmido continua.',",
    "        3: 'Nada. O silêncio úmido continua.',",
    "        4: 'Fantasma de Judara acompanha o personagem com menos PV.'",
    '      };',
    '      await r.toMessage({ flavor: \'Eventos do Pesadelo (1d4)\' });',
    '      ui.notifications.info(eventos[r.total] || \'\');',
    '      return painel(estado);',
    '    }',
    '  };',
    '',
    "  const form = '<form><div class=\"form-group\"><label>Estrutura</label><select name=\"alvo\">' +",
    "    ESTRUTURAS.map((n) => '<option value=\"' + n + '\">' + n + '</option>').join('') +",
    "    '</select></div></form>';",
    '',
    '  if (foundry?.applications?.api?.DialogV2) {',
    '    return foundry.applications.api.DialogV2.wait({',
    "      window: { title: 'Painel do Mestre — Torre dos Pesadelos' },",
    "      content: conteudo + form,",
    '      buttons: [',
    "        { action: 'toggle', label: botoes.toggle.label, callback: (ev, btn, dlg) => botoes.toggle.callback(dlg.element) },",
    "        { action: 'roll', label: botoes.rolar.label, callback: () => botoes.rolar.callback() }",
    '      ]',
    '    });',
    '  }',
    '  return new Dialog({',
    "    title: 'Painel do Mestre — Torre dos Pesadelos',",
    '    content: conteudo + form,',
    '    buttons: botoes',
    '  }).render(true);',
    '}',
    '',
    'painel();'
  ].join('\n');

  const macro = buildMacro({
    name: 'Painel do Mestre: Torre dos Pesadelos',
    type: 'script',
    command,
    img: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
    scope: 'global'
  });
  macro._id = IDS.macro;
  return macro;
}

/* ------------------------------------------------------------------ *
 * Registro em module.json
 * ------------------------------------------------------------------ */

const NOVOS_PACKS = [
  { name: PACKS.ameacas, label: 'Ameaças & Perigos (Torre dos Pesadelos)', path: `packs/publicacoes/torre-dos-pesadelos/${PACKS.ameacas}`, type: 'Actor' },
  { name: PACKS.itens, label: 'Itens & Artefatos (Torre dos Pesadelos)', path: `packs/publicacoes/torre-dos-pesadelos/${PACKS.itens}`, type: 'Item' },
  { name: PACKS.diarios, label: 'Diários (Torre dos Pesadelos)', path: `packs/publicacoes/torre-dos-pesadelos/${PACKS.diarios}`, type: 'JournalEntry' },
  { name: PACKS.tabelas, label: 'Tabelas (Torre dos Pesadelos)', path: `packs/publicacoes/torre-dos-pesadelos/${PACKS.tabelas}`, type: 'RollTable' },
  { name: PACKS.macros, label: 'Macros (Torre dos Pesadelos)', path: `packs/publicacoes/torre-dos-pesadelos/${PACKS.macros}`, type: 'Macro' }
];

function registrarPacks() {
  const modulePath = path.join(ROOT, 'module.json');
  const mod = JSON.parse(fs.readFileSync(modulePath, 'utf8'));

  let adicionados = 0;
  for (const novo of NOVOS_PACKS) {
    if (!mod.packs.some((p) => p.name === novo.name)) {
      mod.packs.push({ ...novo, system: 'tormenta20' });
      adicionados++;
    }
  }
  mod.packs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  const folder = (mod.packFolders || []).find((f) => f.name === 'Tormenta 20 — Livros & Aventuras');
  if (!folder) throw new Error('packFolder "Tormenta 20 — Livros & Aventuras" ausente em module.json');
  folder.folders = folder.folders || [];

  let sub = folder.folders.find((f) => f.name === 'Torre dos Pesadelos');
  if (!sub) {
    sub = { name: 'Torre dos Pesadelos', sorting: 'm', packs: [] };
    folder.folders.push(sub);
  }
  for (const p of NOVOS_PACKS) if (!sub.packs.includes(p.name)) sub.packs.push(p.name);
  sub.packs.sort();
  folder.folders.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  fs.writeFileSync(modulePath, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  console.log(
    `✓ module.json — ${adicionados} pack(s) novo(s), total ${mod.packs.length} packs; ` +
      `folder "Tormenta 20 — Livros & Aventuras" com ${folder.folders.length} publicações`
  );
}

/**
 * Registra no catálogo a contagem real e os artefatos rastreáveis.
 * Idempotente: pode rodar quantas vezes o injetor rodar.
 */
function registrarNoCatalogo(artefatos) {
  const catalogoPath = path.join(ROOT, 'catalogo', 'catalogo.json');
  const cat = JSON.parse(fs.readFileSync(catalogoPath, 'utf8'));
  const entrada = cat.materiais && cat.materiais[MATERIAL];
  if (!entrada) throw new Error(`Material ${MATERIAL} ausente de catalogo.json`);

  const agora = new Date().toISOString();
  const contagem = {
    total: artefatos.length,
    atores: 2,
    itens: 2,
    magias: 0,
    magias_embutidas: 0,
    diarios: 1,
    tabelas: 1,
    macros: 1,
    playlists: 0,
    candidatos: entrada.contagem?.candidatos ?? 23
  };
  entrada.contagem = contagem;
  entrada.atualizado_em = agora;
  entrada.iteracoes_loop = (entrada.iteracoes_loop || 0) + 1;
  cat.atualizado_em = agora;
  fs.writeFileSync(catalogoPath, JSON.stringify(cat, null, 2) + '\n', 'utf8');

  const mapaPath = path.join(MAT_DIR, 'mapa_pdf_artefatos.json');
  const mapa = JSON.parse(fs.readFileSync(mapaPath, 'utf8'));
  mapa.gerado_em = agora;
  mapa.origem = 'INJECAO_CANONICA';
  mapa.aviso =
    'Artefatos publicados nos compêndios pub-torre-pesadelos-*. Adaptação canônica do PDF, sem conteúdo herdado do acervo legado.';
  mapa.artefatos = artefatos;
  mapa.contagem = contagem;
  fs.writeFileSync(mapaPath, JSON.stringify(mapa, null, 2) + '\n', 'utf8');

  // `catalogo/artefatos.json` é a fonte do plano de amostragem do gate Playwright
  // (`buildSamplePlan` filtra por `material_id`). Sem entrada aqui, o gate "aprova" com 0 amostras.
  const artefatosPath = path.join(ROOT, 'catalogo', 'artefatos.json');
  const geral = JSON.parse(fs.readFileSync(artefatosPath, 'utf8'));
  const TIPOS = {
    Actor: 'npc',
    Item: 'tesouro',
    JournalEntry: 'diario',
    RollTable: 'tabela',
    Macro: 'macro'
  };
  const existentes = (geral.artefatos || []).filter((a) => a.material_id !== MATERIAL);
  for (const a of artefatos) {
    const pack = a.pack;
    existentes.push({
      id: `${a.tipo.toLowerCase()}:${MATERIAL.toLowerCase()}:${a.artefato_id.split(':').pop()}`,
      _id: a.artefato_id.split(':').pop(),
      nome: a.nome,
      tipo: a.tipo,
      subtipo: TIPOS[a.tipo],
      subtipo_label: 'Publicação JdA',
      material_id: MATERIAL,
      origem_tipo: 'CRIADO_AGENTE',
      pack_atual: pack,
      pasta_atual: null,
      pack_destino_hierarquico: pack,
      uuid: `Compendium.compendios-para-t20.${pack}.${a.tipo}.${a.artefato_id.split(':').pop()}`,
      uuid_destino_hierarquico: `Compendium.compendios-para-t20.${pack}.${a.tipo}.${a.artefato_id.split(':').pop()}`,
      status: 'PROCESSADO_VALIDACAO_PENDENTE',
      iteracoes_loop: 1,
      divergencias_abertas: 0,
      auditoria_cega: 'PENDENTE',
      atualizado_em: agora
    });
  }
  geral.artefatos = existentes;
  geral.total = existentes.length;
  geral.gerado_em = agora;
  fs.writeFileSync(artefatosPath, JSON.stringify(geral, null, 2) + '\n', 'utf8');

  console.log(`✓ catálogo — ${contagem.total} artefatos registrados em ${MATERIAL}`);
  console.log(`✓ artefatos.json — ${artefatos.length} entradas para o plano de amostragem (total ${geral.total})`);
}

/* ------------------------------------------------------------------ *
 * Execução
 * ------------------------------------------------------------------ */

async function main() {
  const paginas = extracao().paginas;
  console.log('='.repeat(80));
  console.log('📖 TORRE DOS PESADELOS (JdA) — publicação em compêndios hierárquicos');
  console.log('='.repeat(80));
  console.log(`Fonte: ${paginas.length} páginas extraídas (${MATERIAL}).`);

  const cativo = buildCativo();
  const centro = buildCentroNervoso();
  const tomo = buildTomo();
  const centelha = buildCentelha();
  const diario = buildDiario();
  const tabela = buildTabela();
  const macro = buildPainelMacro();

  /**
   * Documentos embutidos do ator já vêm com a chave pronta: `!actors.items!<atorId>.<itemId>`.
   * O `_id` é substituído por um id estável: sem isso, cada execução gera ids novos e a árvore
   * local divergem do módulo publicado, fazendo o gate de tela falhar com "UUID não encontrado".
   */
  let cursorEmbutido = 0;
  const actorEntry = ({ actorDoc, embeddedDocs }) => {
    const estaveis = (embeddedDocs || []).map(() => IDS_EMBUTIDOS[cursorEmbutido++]);
    const subEntries = (embeddedDocs || []).map((e, i) => ({
      key: `!actors.items!${actorDoc._id}.${estaveis[i]}`,
      val: { ...e.doc, _id: estaveis[i] }
    }));
    // `actor.items` precisa apontar para os ids estáveis, senão a ficha fica sem habilidades.
    const root = { ...actorDoc, items: estaveis };
    return { root, subEntries };
  };

  const pageEntries = PAGINAS_DIARIO.map((page) => ({
    key: `!journal.pages!${diario._id}.${page._id}`,
    val: page
  }));

  await commitHierarchicalAndPurgeLegacy({
    packsToWrite: [
      {
        absPath: path.join(PUB_DIR, PACKS.ameacas),
        type: 'Actor',
        entries: [actorEntry(cativo), actorEntry(centro)]
      },
      {
        absPath: path.join(PUB_DIR, PACKS.itens),
        type: 'Item',
        entries: [
          { root: tomo, subEntries: [] },
          { root: centelha, subEntries: [] }
        ]
      },
      {
        absPath: path.join(PUB_DIR, PACKS.diarios),
        type: 'JournalEntry',
        entries: [{ root: diario, subEntries: pageEntries }]
      },
      {
        absPath: path.join(PUB_DIR, PACKS.tabelas),
        type: 'RollTable',
        entries: [
          {
            // O documento raiz referencia os resultados por id; os objetos vão como embutidos.
            // Gravar os objetos também no raiz fazia o Foundry carregar 0 resultados na tabela.
            root: { ...tabela, results: (tabela.results || []).map((r) => r._id) },
            subEntries: (tabela.results || []).map((r) => ({
              key: `!tables.results!${tabela._id}.${r._id}`,
              val: r
            }))
          }
        ]
      },
      {
        absPath: path.join(PUB_DIR, PACKS.macros),
        type: 'Macro',
        entries: [{ root: macro, subEntries: [] }]
      }
    ],
    legacyPurges: [],
    uuidMap: new Map()
  });

  registrarPacks();

  registrarNoCatalogo([
    { artefato_id: `actor:${IDS.cativo}`, nome: 'Cativo', tipo: 'Actor', pack: PACKS.ameacas, paginas_pdf: [9], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' },
    { artefato_id: `actor:${IDS.centro}`, nome: 'Centro Nervoso de Arquean', tipo: 'Actor', pack: PACKS.ameacas, paginas_pdf: [11], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' },
    { artefato_id: `item:${IDS.tomo}`, nome: 'Tomo do Pesadelo', tipo: 'Item', pack: PACKS.itens, paginas_pdf: [12], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' },
    { artefato_id: `item:${IDS.centelha}`, nome: 'Centelha Onírica Menor', tipo: 'Item', pack: PACKS.itens, paginas_pdf: [11], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' },
    { artefato_id: `journal:${IDS.diario}`, nome: 'Torre dos Pesadelos — Aventura Completa', tipo: 'JournalEntry', pack: PACKS.diarios, paginas_pdf: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' },
    { artefato_id: `table:${IDS.tabela}`, nome: 'Eventos do Pesadelo (1d4)', tipo: 'RollTable', pack: PACKS.tabelas, paginas_pdf: [6, 9, 11], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' },
    { artefato_id: `macro:${IDS.macro}`, nome: 'Painel do Mestre: Torre dos Pesadelos', tipo: 'Macro', pack: PACKS.macros, paginas_pdf: [7, 9, 11], origem_rastreavel: 'CRIADO_AGENTE', status: 'PUBLICADO_PACK' }
  ]);

  const nome = (built) => (built.actorDoc ? built.actorDoc : built);
  console.log(`✓ Atores: ${nome(cativo).name}, ${nome(centro).name}`);
  console.log(`✓ Itens: ${tomo.name}, ${centelha.name}`);
  console.log(`✓ Diário: ${diario.name} — ${diario.pages.length} páginas`);
  console.log(`✓ Tabela: ${tabela.name} (${tabela.formula})`);
  console.log(`✓ Macro: ${macro.name}`);
  console.log('✓ Nenhum documento legado removido (legacyPurges vazio).');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Falha em inject-pub-torre-pesadelos:', err);
    process.exit(1);
  });
}

module.exports = { buildCativo, buildCentroNervoso, buildTomo, buildCentelha, buildDiario, buildTabela, buildPainelMacro };
