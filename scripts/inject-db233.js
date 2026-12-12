#!/usr/bin/env node
/**
 * Adaptação da Dragão Brasil #233 — Tormenta20.
 *
 * Fonte: `catalogo/materiais/DB-0233/extracao.json.gz` (97 páginas, 88% de cobertura).
 *
 * Era-gate por ARTIGO (não por material): só os artigos Tormenta20 entram.
 *   - p. 10–21  Ubani / Ancestral        → raça, origens, arma, tabela de nomes
 *   - p. 50–58  Aventura "Coração de Aço" → 4 atores + diário verbatim
 *   - p. 60–61  Notícias do Mundo de Arton → diário verbatim
 * Ficam de fora, por não serem Tormenta20:
 *   - p. 62–74  Terras Convergidas (usa Resistência/Daggerheart, não Defesa/PV)
 *   - p. 76–85  Destinos Heroicos (Daggerheart SRD)
 *   - p. 86–97  Fabula Ultima / Fire Emblem
 *
 * Gera:
 *   packs/revistas/dragao-brasil/edicao-233/db-0233-ameacas      (4 atores)
 *   packs/revistas/dragao-brasil/edicao-233/db-0233-equipamentos (1 arma)
 *   packs/revistas/dragao-brasil/edicao-233/db-0233-racas        (1 raça)
 *   packs/revistas/dragao-brasil/edicao-233/db-0233-poderes      (4 origens)
 *   packs/revistas/dragao-brasil/edicao-233/db-0233-diarios      (3 diários)
 *   packs/revistas/dragao-brasil/edicao-233/db-0233-tabelas      (1 tabela)
 * e registra os packs em `module.json` (packs + packFolders).
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const {
  buildNpcActor,
  buildCanonicalBiography,
  buildSkills,
  buildWeaponAttack,
  buildSpecialPower,
  buildWeaponItem,
  buildItem,
  buildJournalEntry,
  buildRollTable
} = require('./create-entry');
const { lerExtracao } = require('./catalogo-intake');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'DB-0233';
const FONTE = 'Dragão Brasil #233';

const PACKS = {
  ameacas: 'packs/revistas/dragao-brasil/edicao-233/db-0233-ameacas',
  equipamentos: 'packs/revistas/dragao-brasil/edicao-233/db-0233-equipamentos',
  racas: 'packs/revistas/dragao-brasil/edicao-233/db-0233-racas',
  poderes: 'packs/revistas/dragao-brasil/edicao-233/db-0233-poderes',
  diarios: 'packs/revistas/dragao-brasil/edicao-233/db-0233-diarios',
  tabelas: 'packs/revistas/dragao-brasil/edicao-233/db-0233-tabelas'
};

const IDS = {
  glop: 'db233GlopOleo001',
  braco: 'db233BracoMec001',
  axel: 'db233Axel0000001',
  kharad: 'db233KharadMec01',
  zipana: 'db233Zipana00001',
  qareen: 'db233QareenUban1',
  origemAjudante: 'db233AjudanteN01',
  origemBori: 'db233BoriEnred01',
  origemCelebrante: 'db233Celebrant01',
  origemVerdugo: 'db233VerdugoMo01',
  diarioAventura: 'db233CoracaoAco1',
  diarioNpcs: 'db233NpcsCriat01',
  diarioNoticias: 'db233Noticias001',
  tabela: 'db233NomesUban01'
};

/* ------------------------------------------------------------------ *
 * Fonte
 * ------------------------------------------------------------------ */

let extracaoCache = null;

function extracao() {
  if (!extracaoCache) {
    extracaoCache = lerExtracao(path.join(ROOT, 'catalogo', 'materiais', MATERIAL));
    if (!extracaoCache) throw new Error(`Extração ausente para ${MATERIAL}`);
  }
  return extracaoCache;
}

function textoDaPagina(pagina) {
  const p = extracao().paginas.find((x) => x.pagina === pagina);
  if (!p) throw new Error(`Página ${pagina} ausente na extração de ${MATERIAL}`);
  return String(p.texto || '');
}

/** Garante que o trecho publicado existe na página — falha rápido se a fonte mudar. */
function exigirNaFonte(pagina, trecho) {
  const alvo = textoDaPagina(pagina).replace(/\s+/g, ' ').toLowerCase();
  const agulha = trecho.replace(/\s+/g, ' ').toLowerCase();
  if (!alvo.includes(agulha)) {
    throw new Error(`Trecho não encontrado na p. ${pagina} de ${MATERIAL}: "${trecho.slice(0, 80)}"`);
  }
}

/* ------------------------------------------------------------------ *
 * Atores — Coração de Aço (p. 57–58)
 * ------------------------------------------------------------------ */

function buildGlop() {
  exigirNaFonte(57, 'GLOP DE ÓLEO');
  exigirNaFonte(57, 'DEFESA 13, FORT +3, REF +5, VON –4, imunidade a fogo');
  exigirNaFonte(57, 'PONTOS DE VIDA 15');
  exigirNaFonte(57, 'Pancada +9 (1d6+3, mais 1d6 fogo)');

  const atributos = { for: 0, des: 2, con: 1, int: -4, sab: 1, car: -3 };

  const biography = buildCanonicalBiography({
    nome: 'Glop de Óleo',
    citacao: 'Eu não escorro: eu escolho por onde descer.',
    observador:
      'Encontrei o primeiro no piso da fábrica, fingindo ser poça de manutenção. Basta uma faísca perto e o desgraçado acende inteiro, e aí quem ele encostar também pega fogo. Aviso de escriba: não use fogo esperando resolver o problema, porque o problema é exatamente o fogo.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é um monstro Pequeno de óleo combustível: lento para ameaçar, rápido para incendiar. É <strong>imune a fogo</strong> e usa isso a favor — quando é alvo de um efeito de fogo, mesmo sem sofrer dano, entra em chamas e passa o fogo adiante com a <strong>Pancada</strong> (1d6+3 mais 1d6 de fogo).',
    fonte: `${FONTE}, p. 57`
  });

  return buildNpcActor({
    id: IDS.glop,
    name: 'Glop de Óleo',
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'mon',
    raca: 'Monstro',
    tamanho: 'peq',
    deslocamento: '9m (6q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 15, max: 15 },
      pm: { value: 0, max: 0 },
      defesa: { value: 13, base: 11 }
    },
    resistencias: { danos: {}, imunidadesDano: ['fogo'], idiomas: [] },
    resistenciasTexto: 'Imunidade a fogo.',
    pericias: buildSkills(0.5, atributos, {
      inic: 0,
      perc: 0,
      fort: 3,
      refl: 5,
      vont: -4,
      luta: 9
    }),
    items: [
      buildWeaponAttack({
        name: 'Pancada',
        dano: '1d6+3',
        tipoDano: 'impacto',
        periciaAtaque: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Pancada +9 (1d6+3, mais 1d6 fogo).</p>',
        flavorPhrase: 'A poça se levanta.',
        flavorAction: 'O óleo respinga quente'
      }),
      buildSpecialPower({
        name: 'Corpo Combustível',
        execucao: 'reaction',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p><strong>Reação.</strong> Quando for alvo de um efeito que cause dano de fogo, mesmo sem sofrer dano, o glop de óleo fica em chamas e, quando acerta um ataque em uma criatura, ela também fica em chamas.</p>'
      })
    ],
    ataquescac: 'Pancada +9 (1d6+3, mais 1d6 fogo)',
    biography
  });
}

function buildBracoMecanico() {
  exigirNaFonte(57, 'BRAÇO MECÂNICO');
  exigirNaFonte(57, 'DEFESA 16, FORT +11, REF +0, VON +5, redução de dano 5');
  exigirNaFonte(57, 'PONTOS DE VIDA 35');
  exigirNaFonte(57, 'Pancada +9 (1d6+4)');

  const atributos = { for: 4, des: -2, con: 4, int: -5, sab: 0, car: -5 };

  const biography = buildCanonicalBiography({
    nome: 'Braço Mecânico',
    citacao: 'Aperto de mão é o meu jeito de cumprimentar.',
    observador:
      'É um braço. Só isso, um braço, e ainda assim foi o que quase me levou. Segura com um teste bem feito e, no começo do turno dele, o aperto já está moendo. Trinta e cinco pontos de vida é o que se leva para parar de apertar; o resto é paciência.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é um construto Grande de oficina: um braço mecânico autônomo com <strong>redução de dano 5</strong>. Agarra com <strong>Agarrar Aprimorado</strong> (teste +11) e moe quem está agarrado com <strong>Constrição</strong> (2d6+4 de impacto no início de cada turno dele).',
    fonte: `${FONTE}, p. 57`
  });

  return buildNpcActor({
    id: IDS.braco,
    name: 'Braço Mecânico',
    nd: '1',
    papel: 'padrao',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'gra',
    deslocamento: '3m (2q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Metade',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 35, max: 35 },
      pm: { value: 0, max: 0 },
      defesa: { value: 16, base: 18 }
    },
    resistencias: { danos: {}, rdGeral: 5, idiomas: [] },
    resistenciasTexto: 'Redução de dano 5.',
    pericias: buildSkills(1, atributos, {
      inic: 0,
      perc: 0,
      fort: 11,
      refl: 0,
      vont: 5,
      luta: 9
    }),
    items: [
      buildWeaponAttack({
        name: 'Pancada',
        dano: '1d6+4',
        tipoDano: 'impacto',
        periciaAtaque: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Pancada +9 (1d6+4).</p>',
        flavorPhrase: 'O pistão engata.',
        flavorAction: 'A pancada desce com peso de oficina'
      }),
      buildSpecialPower({
        name: 'Agarrar Aprimorado',
        execucao: 'free',
        tipo: 'geral',
        subtipo: 'ameaca',
        description: '<p><strong>Livre.</strong> Pancada (teste +11) para agarrar.</p>'
      }),
      buildSpecialPower({
        name: 'Constrição',
        execucao: 'free',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p><strong>Livre.</strong> No início de cada um de seus turnos, o braço mecânico causa 2d6+4 pontos de dano de impacto em cada criatura que esteja agarrando.</p>'
      })
    ],
    ataquescac: 'Pancada +9 (1d6+4)',
    biography
  });
}

function buildAxel() {
  exigirNaFonte(57, 'AXEL');
  exigirNaFonte(57, 'DEFESA 23, FORT +15, REF +5, VON +10, imunidade a fogo');
  exigirNaFonte(57, 'PONTOS DE VIDA 140');
  exigirNaFonte(57, 'Duas pancadas +14 (2d6+5)');
  exigirNaFonte(57, 'COMBATENTE MISERICORDIOSO');
  exigirNaFonte(57, 'FONTE ELEMENTAL DO FOGO');
  exigirNaFonte(57, 'PANCADA ATORDOANTE');

  const atributos = { for: 5, des: 0, con: 4, int: 3, sab: 1, car: 2 };

  const biography = buildCanonicalBiography({
    nome: 'Axel',
    citacao: 'Sente-se. Ninguém sai daqui precisando de médico.',
    observador:
      'Construto grande, educado do jeito errado: bate para não matar, e bate muito bem. O que me interessa é o que o fogo faz com ele: joga chama no Axel e ele recupera vida, metade do que a chama valeria. E se a pancada pega, a cabeça roda: é atordoamento com Fort CD 18, uma vez por cena.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é um construto Médio de fábrica com <strong>140 pontos de vida</strong>, imune a fogo. Bate duas vezes por rodada com <strong>Duas pancadas +14 (2d6+5)</strong>, sempre com dano não letal (<strong>Combatente Misericordioso</strong>), recupera PV quando recebe fogo (<strong>Fonte Elemental do Fogo</strong>) e atordoa com <strong>Pancada Atordoante</strong> (Fort CD 18, uma vez por cena por criatura).',
    fonte: `${FONTE}, p. 57`
  });

  return buildNpcActor({
    id: IDS.axel,
    name: 'Axel',
    nd: '4',
    papel: 'padrao',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 140, max: 140 },
      pm: { value: 0, max: 0 },
      defesa: { value: 23, base: 23 }
    },
    resistencias: { danos: {}, imunidadesDano: ['fogo'], idiomas: [] },
    resistenciasTexto: 'Imunidade a fogo.',
    pericias: buildSkills(4, atributos, {
      inic: 4,
      perc: 5,
      fort: 15,
      refl: 5,
      vont: 10,
      luta: 14,
      conh: 7,
      mist: 7,
      intu: 5,
      arte: 7
    }),
    items: [
      buildWeaponAttack({
        name: 'Pancada',
        dano: '2d6+5',
        tipoDano: 'impacto',
        periciaAtaque: 'luta',
        ataques: 2,
        description: '<p><strong>Corpo a corpo:</strong> Duas pancadas +14 (2d6+5).</p>',
        flavorPhrase: 'Duas vezes, para não errar.',
        flavorAction: 'As pancadas vêm em pares'
      }),
      buildSpecialPower({
        name: 'Combatente Misericordioso',
        tipo: 'geral',
        subtipo: 'ameaca',
        description: '<p>Todo o dano causado por Axel é não letal.</p>'
      }),
      buildSpecialPower({
        name: 'Fonte Elemental do Fogo',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>Quando for alvo de um efeito que cause dano de fogo, mesmo sem sofrer dano, Axel cura PV em quantidade igual à metade do dano que sofreria se não fosse imune.</p>'
      }),
      buildSpecialPower({
        name: 'Pancada Atordoante',
        tipo: 'geral',
        subtipo: 'ameaca',
        resistencia: 'Fort CD 18',
        description:
          '<p>Uma criatura que sofra dano da pancada de Axel fica atordoada (Fort CD 18 evita). Uma criatura só pode ser atordoada por essa habilidade uma vez por cena.</p>'
      })
    ],
    ataquescac: 'Duas pancadas +14 (2d6+5)',
    biography
  });
}

function buildKharad() {
  exigirNaFonte(58, 'KHARAD MECANIZADO');
  exigirNaFonte(58, 'DEFESA 20, FORT +10, REF +4, VON +16, redução de dano 5');
  exigirNaFonte(58, 'PONTOS DE VIDA 100');
  exigirNaFonte(58, 'Pancada +14 (2d8+5, mais 1d6 eletricidade)');
  exigirNaFonte(58, 'LIBERAR VAPOR');
  exigirNaFonte(58, 'MARCHA DO PROGRESSO');
  exigirNaFonte(58, 'PULSO ELÉTRICO');
  exigirNaFonte(58, 'TREMOR');

  const atributos = { for: 4, des: -2, con: 5, int: 6, sab: 2, car: 1 };

  const biography = buildCanonicalBiography({
    nome: 'Kharad Mecanizado',
    citacao: 'O progresso não pede licença. Ele passa por cima.',
    observador:
      'A máquina do Kharad anda como quem já sabe onde vai chegar. Solta vapor e some na névoa, e quando o vapor abaixa ela já cruzou o galpão atropelando todo mundo numa única passada. O pulso elétrico é o pior para quem carrega metal: cinco a menos no teste, e a vista ofuscada.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é um construto Grande blindado, com <strong>redução de dano 5</strong>, visão no escuro e <strong>sensores</strong> permanentes (efeito básico de Visão da Verdade). Golpeia com <strong>Pancada +14 (2d8+5, mais 1d6 eletricidade)</strong>, esconde-se em <strong>Liberar Vapor</strong>, atropela com <strong>Marcha do Progresso</strong>, descarrega <strong>Pulso Elétrico</strong> e derruba todos os adjacentes com <strong>Tremor</strong>.',
    fonte: `${FONTE}, p. 58`
  });

  return buildNpcActor({
    id: IDS.kharad,
    name: 'Kharad Mecanizado',
    nd: '4',
    papel: 'padrao',
    tipoMonstro: 'con',
    raca: 'Construto',
    tamanho: 'gra',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Dobro',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 100, max: 100 },
      pm: { value: 0, max: 0 },
      defesa: { value: 20, base: 22 }
    },
    resistencias: { danos: {}, rdGeral: 5, idiomas: [] },
    resistenciasTexto: 'Redução de dano 5.',
    pericias: buildSkills(4, atributos, {
      inic: 2,
      perc: 6,
      fort: 10,
      refl: 4,
      vont: 16,
      luta: 14,
      atle: 8,
      conh: 10,
      mist: 10,
      arte: 12,
      arme: 12,
      enge: 12,
      pilo: 8
    }),
    items: [
      buildWeaponAttack({
        name: 'Pancada',
        dano: '2d8+5',
        tipoDano: 'impacto',
        periciaAtaque: 'luta',
        description:
          '<p><strong>Corpo a corpo:</strong> Pancada +14 (2d8+5, mais 1d6 eletricidade).</p>',
        flavorPhrase: 'O braço pesado gira.',
        flavorAction: 'A pancada vem com faísca'
      }),
      buildSpecialPower({
        name: 'Liberar Vapor',
        execucao: 'move',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p><strong>Movimento.</strong> Kharad mecanizado cria uma nuvem de vapor (uma esfera de 6m de raio), onde criaturas a até 1,5m têm camuflagem leve e criaturas a partir de 3m têm camuflagem total. Um vento forte dispersa a nuvem em 4 rodadas e um vendaval a dispersa em 1 rodada.</p>'
      }),
      buildSpecialPower({
        name: 'Marcha do Progresso',
        execucao: 'full',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p><strong>Completa.</strong> Kharad mecanizado percorre até o dobro do seu deslocamento, golpeando todas as criaturas em seu caminho. Ele faz um único teste de ataque corpo a corpo e compara com a Defesa de cada criatura nos espaços por onde passou.</p>'
      }),
      buildSpecialPower({
        name: 'Pulso Elétrico',
        execucao: 'standard',
        tipo: 'geral',
        subtipo: 'ameaca',
        resistencia: 'Fort',
        description:
          '<p><strong>Padrão.</strong> Todas as criaturas em alcance curto de Kharad Mecanizado sofrem 3d6+3 pontos de dano de eletricidade e ficam ofuscadas por uma rodada (Fort reduz o dano à metade e evita a condição). Criaturas na área que estiverem usando armaduras de metal (ou carregando muito metal, a critério do mestre) sofrem –5 no teste de resistência. Recarga (movimento).</p>'
      }),
      buildSpecialPower({
        name: 'Sensores',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p>Kharad está permanentemente sob o efeito básico da magia Visão da Verdade.</p>'
      }),
      buildSpecialPower({
        name: 'Tremor',
        execucao: 'standard',
        tipo: 'geral',
        subtipo: 'ameaca',
        description:
          '<p><strong>Padrão.</strong> Kharad Mecanizado faz um único teste da manobra derrubar contra todas as criaturas adjacentes a ele. Cada criatura deve fazer um teste oposto de manobra, ou sofrer os efeitos de derrubar.</p>'
      })
    ],
    ataquescac: 'Pancada +14 (2d8+5, mais 1d6 eletricidade)',
    biography
  });
}

/* ------------------------------------------------------------------ *
 * Itens — Ubani / Ancestral (p. 17, 20, 21)
 * ------------------------------------------------------------------ */

function buildZipana() {
  exigirNaFonte(21, 'NOVA ARMA: ZIPANA');
  exigirNaFonte(21, 'Arma Marcial Leve • T$ 500');
  exigirNaFonte(21, 'Dano 1d4 • Crítico 19 • 1 Espaço');
  exigirNaFonte(21, 'gastar 1 PM para borir uma zipana');

  const item = buildWeaponItem({
    name: 'Zipana',
    empunhadura: 'leve',
    tipo: 'marcial',
    proposito: 'corpo-a-corpo',
    dano: '1d4',
    tipoDano: 'corte',
    criticoMargem: 19,
    criticoMultiplicador: 2,
    preco: 500,
    espacos: 1,
    description: `<p><em>Arma Marcial Leve • T$ 500 • Dano 1d4 • Crítico 19 • 1 Espaço • Corte</em></p>
<p>Estas estilhas de cristal são as armas mais prestigiadas em toda Ubani, usadas como adagas cerimoniais e adornos em vestimentas. Zipanas têm cabo em formato de X, feito de osso de dracofera e ornamentado com joias representando os símbolos dos elementos, do pai Kallyadranoch e da mãe Wynna. A lâmina reta é feita de uma mistura de minérios formada a partir de processos alquímicos, resultando em um cristal translúcido e afiado.</p>
<p>O verdadeiro poder de uma zipana surge nas mãos de conjuradores arcanos com afinidade com os elementos. A natureza elemental desses seres ressoa com a alquimia na lâmina, permitindo sintonizar o bori do usuário com a arma. Quando borida, a zipana emite um feixe de energia contínuo, com cerca de 60cm de comprimento, tornando-se muito mais perigosa. Curiosamente, para um estrangeiro, uma zipana borida se parece com uma espada — arma vista com desconfiança na savana. Comentários nesse sentido são recebidos pelos ubaneri com sorrisos amarelos e meneios de cabeça.</p>
<p><strong>Borir.</strong> Se for capaz de lançar magias arcanas e tiver redução de ácido, eletricidade, fogo, frio, luz ou trevas (inclusive por fontes temporárias como magias), você pode gastar 1 PM para borir uma zipana. Até o final da cena, a arma causa 1d8 pontos de dano do elemento ao qual você tem redução, em vez do seu dano normal.</p>
<p>Um personagem deve ser treinado em Ofício (alquimia) para fabricar uma zipana. Esta arma não pode receber a melhoria material especial.</p>
<p><em>Fonte: ${FONTE}, p. 21.</em></p>`
  });
  // "none" não existe no domínio do campo (short|medium|long) e quebra o diálogo
  // "Configuração de uso de arma": a zipana é uma arma de corpo a corpo (alcance curto).
  item.system.alcance = 'short';
  item._id = IDS.zipana;
  return item;
}

function buildQareenUbaneri() {
  exigirNaFonte(17, 'RAÇA VARIANTE:');
  exigirNaFonte(17, 'QAREEN UBANERI');
  exigirNaFonte(17, 'Sabedoria +1, +1 em dois atributos');
  exigirNaFonte(17, 'LINHAGEM KIPANE');

  const item = buildItem({
    name: 'Qareen Ubaneri',
    type: 'race',
    description: `<p><em>Raça variante — Fonte: ${FONTE}, p. 17.</em></p>
<p>Por influência de Kallyadranoch, a linhagem das kipane é uma variante da raça qareen. Para criar um personagem qareen ubaneri, use as habilidades de qareen, mas substitua os modificadores de atributos e a habilidade Desejos pelos seguintes.</p>
<p><strong>Sabedoria +1, +1 em dois atributos.</strong></p>
<p><strong>Linhagem Kipane.</strong> Você herdou um talento da sua ancestral que derrotou uma dracofera primordial. Escolha um:</p>
<ul>
<li><strong>Água.</strong> Como sua ancestral que driblou o kraken Kivulisi, você tem movimentos fluidos e ágeis. Recebe +2 em Acrobacia e, uma vez por rodada, pode gastar 1 PM para se mover 6m como uma ação livre.</li>
<li><strong>Ar.</strong> Como sua ancestral que perseguiu o roca Mirandege, você tem sentidos aguçados e paciência considerável. Recebe +2 em Percepção, +2 em testes em que escolhe 10 e +5 em testes para manter a concentração em magias.</li>
<li><strong>Fogo.</strong> Como sua ancestral que fez a salamandra Ejotó rir, você tem senso de humor afiado. Recebe +2 em Diplomacia e causa 1 ponto de dano adicional para cada dado de dano psíquico.</li>
<li><strong>Luz.</strong> Como sua ancestral que fez companhia ao unicórnio Darandaran, você trabalha bem em equipe. Recebe +2 em Cavalgar e aumenta o bônus de parceiro em 1. Se seu parceiro concede mais de um bônus, escolha um deles para aumentar (se fornece bônus em perícia, aumente em +1; se fornece bônus em rolagens de dano, aumente em +1; se fornece bônus na Defesa, aumente em +1; etc.).</li>
<li><strong>Terra.</strong> Como sua ancestral que superou o bulette Ardile em força bruta, você tem um físico robusto. Recebe +2 em Atletismo e manobras de combate.</li>
<li><strong>Trevas.</strong> Como sua ancestral que emboscou o basilisco Ojumajele, você é esquivo. Recebe +2 em Furtividade e testes de resistência contra venenos.</li>
</ul>`,
    system: {
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 1, car: 0 },
      atributosDinamicos: {
        value: ['for', 'des', 'con', 'int', 'sab', 'car'],
        description: '+1 em Dois Atributos Diferentes'
      }
    }
  });
  item._id = IDS.qareen;
  return item;
}

function buildOrigem(id, nome, beneficio, itens) {
  const item = buildSpecialPower({
    name: nome,
    tipo: 'origem',
    subtipo: '',
    description: `<p><strong>Benefício.</strong> ${beneficio}</p><p><strong>Itens.</strong> ${itens}</p><p><em>Origem regional de Ubani — Fonte: ${FONTE}, pp. 20–21.</em></p>`
  });
  item._id = id;
  return item;
}

function buildOrigens() {
  exigirNaFonte(20, 'AJUDANTE NATO');
  exigirNaFonte(20, 'BORI ENREDADO');
  exigirNaFonte(20, 'CELEBRANTE DA VIDA');
  exigirNaFonte(21, 'VERDUGO DA MORTE');

  return [
    buildOrigem(
      IDS.origemAjudante,
      'Ajudante Nato',
      'Você recebe +10 em testes de perícia para ajudar, e pode fazer testes para ajudar mesmo quando não é treinado na perícia. Além disso, você se torna treinado em uma perícia à sua escolha e recebe um alikunhá (ver Atlas de Arton, p. 471).',
      'Essência de mana x2, pergaminho com magia de 1º círculo, lança.'
    ),
    buildOrigem(
      IDS.origemBori,
      'Bori Enredado',
      'Você recebe +3 pontos de mana e +2 em Misticismo e a CD para resistir a suas magias aumenta em +1. Porém, quando faz um teste e o resultado do d20 é 2 ou 3, você falha automaticamente (como se tivesse tirado 1 natural).',
      'Essência de mana, um esotérico a sua escolha (até T$ 500) ou uma zipana.'
    ),
    buildOrigem(
      IDS.origemCelebrante,
      'Celebrante da Vida',
      'Você se torna treinado em Diplomacia e Religião. Enquanto usa um traje da corte, recebe +5 em testes de Diplomacia para mudar atitude de ubaneris.',
      'Pergaminho de Bênção, poção de Santuário, símbolo sagrado (Allihanna, Kallyadranoch, Megalokk ou Wynna), traje da corte.'
    ),
    buildOrigem(
      IDS.origemVerdugo,
      'Verdugo da Morte',
      'Você se torna treinado em Religião e recebe proficiência com cimitarra e espada longa. Além disso, uma vez por rodada, quando acerta um alvo sangrando ou um morto-vivo com uma arma de corte, você pode gastar 1 PM para causar um dado de dano extra do mesmo tipo.',
      'Água benta x2, cimitarra ou espada longa, símbolo sagrado (Allihanna, Kallyadranoch, Megalokk ou Wynna), T$50 (pagamento por ritos fúnebres realizados).'
    )
  ];
}

/* ------------------------------------------------------------------ *
 * Diários — texto verbatim
 * ------------------------------------------------------------------ */

function blocosDaPagina(pagina) {
  return textoDaPagina(pagina)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^\d{1,3}$/.test(l))
    .map((l) => {
      if (/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9 ,:–—-]{6,}$/.test(l) && l === l.toUpperCase()) {
        return `<h3>${l}</h3>`;
      }
      return `<p>${l}</p>`;
    })
    .join('');
}

function paginasDe(paginas, tituloBase) {
  return paginas.map((n) => ({
    title: `${tituloBase} — p. ${n}`,
    text: `<h2>${FONTE} — ${tituloBase}</h2>${blocosDaPagina(n)}<p><em>Fonte: ${FONTE}, p. ${n}.</em></p>`
  }));
}

function buildDiarios() {
  const aventura = buildJournalEntry({
    name: 'Coração de Aço (aventura)',
    pages: paginasDe([50, 51, 52, 53, 54, 55, 56], 'Coração de Aço')
  });
  aventura._id = IDS.diarioAventura;

  const npcs = buildJournalEntry({
    name: 'NPCs & Criaturas (p. 57–58)',
    pages: paginasDe([57, 58], 'NPCs & Criaturas')
  });
  npcs._id = IDS.diarioNpcs;

  const noticias = buildJournalEntry({
    name: 'Notícias do Mundo de Arton (p. 60–61)',
    pages: paginasDe([60, 61], 'Notícias do Mundo de Arton')
  });
  noticias._id = IDS.diarioNoticias;

  return [aventura, npcs, noticias];
}

/* ------------------------------------------------------------------ *
 * Tabela — Nomes Ubaneri (p. 16)
 * ------------------------------------------------------------------ */

const NOMES_UBANERI = [
  [1, 3, 'Jaki'], [4, 6, 'Kulita'], [7, 9, 'Angulu'], [10, 12, 'Barhaza'],
  [13, 15, 'Sarkin'], [16, 18, 'Danko'], [19, 21, 'Baleri'], [22, 24, 'Hajjo'],
  [25, 27, 'Kuri'], [28, 30, 'Labuda'], [31, 33, 'Adamu'], [34, 36, 'Nakada'],
  [37, 39, 'Odu'], [40, 42, 'Zainaba'], [43, 45, 'Dribidu'], [46, 48, 'Banyale'],
  [49, 51, 'Gimara'], [52, 54, 'Makada'], [55, 57, 'Arube'], [58, 60, 'Djallo'],
  [61, 63, 'Magajiva'], [64, 66, 'Enkai'], [67, 69, 'Oromu'], [70, 72, 'Masai'],
  [73, 75, 'Jimma'], [76, 78, 'Bayajida'], [79, 81, 'Samburu'], [82, 84, 'Derexu'],
  [85, 87, 'Gizzen'], [88, 90, 'Bodameni'], [91, 93, 'Danjorr'], [94, 96, 'Bozeni'],
  [97, 99, 'Daya'], [100, 100, 'Diouf']
];

function buildTabelaNomes() {
  exigirNaFonte(16, 'TABELA: NOMES UBANERI');
  exigirNaFonte(16, 'Bayajida');
  exigirNaFonte(16, 'Diouf');

  const tabela = buildRollTable({
    name: 'Nomes Ubaneri (1d100)',
    formula: '1d100',
    description: `<p>Tabela de nomes ubaneri publicada em ${FONTE}, p. 16.</p>`,
    results: NOMES_UBANERI.map(([min, max, nome]) => ({
      type: 0,
      text: nome,
      range: [min, max],
      weight: 1
    }))
  });
  // O DataModel de RollTable exige `name` em cada resultado e a convenção das
  // tabelas já publicadas é `type: "text"`. `buildRollTable` não expõe esses dois
  // campos, então são fixados aqui (não se altera o construtor compartilhado).
  for (const r of tabela.results) {
    r.name = r.text;
    r.type = 'text';
  }
  tabela._id = IDS.tabela;
  return tabela;
}

/* ------------------------------------------------------------------ *
 * Escrita
 * ------------------------------------------------------------------ */

async function abrirPack(rel) {
  const dir = path.join(ROOT, rel);
  fs.mkdirSync(dir, { recursive: true });
  const db = new ClassicLevel(dir, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  return db;
}

/**
 * Extrai o `_id` do documento DONO de uma chave LevelDB.
 *   "!actors.items!<actorId>.<itemId>"      → actorId
 *   "!journal.pages!<journalId>.<pageId>"   → journalId
 *   "!items!<itemId>"                       → itemId
 */
function idDonoDaChave(key) {
  const corpo = String(key).replace(/^!/, '');
  const partes = corpo.split('!');
  if (partes.length < 2) return null;
  return partes[1].split('.')[0];
}

/**
 * Purga global de órfãos: remove toda chave cujo documento dono não está em
 * `idsPermitidos` (rodada de ids antigos, subdocumentos sem pai, sobras de
 * execuções anteriores). Exigido por `audit-validation-remediation-loop`.
 */
async function purgarOrfaos(db, idsPermitidos) {
  const remover = [];
  for await (const [key] of db.iterator()) {
    const dono = idDonoDaChave(key);
    if (!dono || !idsPermitidos.has(dono)) remover.push(key);
  }
  for (const key of remover) await db.del(key);
  if (remover.length > 0) console.log(`  ⤺ ${remover.length} chave(s) órfã(s) purgada(s)`);
  return remover.length;
}

async function gravarAtores(atores) {
  const db = await abrirPack(PACKS.ameacas);
  for (const { actorDoc, embeddedDocs } of atores) {
    actorDoc.folder = null;
    for await (const [key] of db.iterator({
      gte: `!actors.items!${actorDoc._id}.`,
      lte: `!actors.items!${actorDoc._id}.\uffff`
    })) {
      await db.del(key);
    }
    for await (const [key] of db.iterator({
      gte: `!actors.items.effects!${actorDoc._id}.`,
      lte: `!actors.items.effects!${actorDoc._id}.\uffff`
    })) {
      await db.del(key);
    }
    await db.put(`!actors!${actorDoc._id}`, actorDoc);
    for (const ed of embeddedDocs) await db.put(ed.key, ed.doc);
    console.log(`✓ ${actorDoc.name} (ND ${actorDoc.system.attributes.nd}) — ${embeddedDocs.length} subdocumentos`);
  }
  await purgarOrfaos(db, new Set(atores.map((a) => a.actorDoc._id)));
  await db.close();
}

async function gravarItens(rel, docs) {
  const db = await abrirPack(rel);
  for (const doc of docs) {
    doc.folder = null;
    await db.put(`!items!${doc._id}`, doc);
    console.log(`✓ Item ${doc.name} (${doc.type}) — ${rel}`);
  }
  await purgarOrfaos(db, new Set(docs.map((d) => d._id)));
  await db.close();
}

async function gravarDiarios(diarios) {
  const db = await abrirPack(PACKS.diarios);
  for (const diario of diarios) {
    diario.folder = null;
    diario.ownership = { default: -1 };
    // Páginas antigas do mesmo diário (ids são regerados a cada execução): apaga a faixa.
    for await (const [key] of db.iterator({
      gte: `!journal.pages!${diario._id}.`,
      lte: `!journal.pages!${diario._id}.\uffff`
    })) {
      await db.del(key);
    }
    await db.put(`!journal!${diario._id}`, diario);
    for (const page of diario.pages) {
      page.ownership = { default: -1 };
      await db.put(`!journal.pages!${diario._id}.${page._id}`, page);
    }
    console.log(`✓ Diário "${diario.name}" — ${diario.pages.length} páginas`);
  }
  await purgarOrfaos(db, new Set(diarios.map((d) => d._id)));
  await db.close();
}

async function gravarTabela(tabela) {
  const db = await abrirPack(PACKS.tabelas);
  tabela.folder = null;
  for await (const [key] of db.iterator({
    gte: `!tables.results!${tabela._id}.`,
    lte: `!tables.results!${tabela._id}.\uffff`
  })) {
    await db.del(key);
  }
  // Foundry resolve a coleção embutida pelos ids: objeto inline na raiz carrega 0 resultados.
  const raiz = { ...tabela, results: tabela.results.map((r) => r._id) };
  await db.put(`!tables!${tabela._id}`, raiz);
  for (const r of tabela.results) {
    await db.put(`!tables.results!${tabela._id}.${r._id}`, r);
  }
  await purgarOrfaos(db, new Set([tabela._id]));
  await db.close();
  console.log(`✓ Tabela "${tabela.name}" — ${tabela.results.length} resultados`);
}

const NOVOS_PACKS = [
  { name: 'db-0233-ameacas', label: 'Ameaças (DB-0233)', path: PACKS.ameacas, type: 'Actor' },
  { name: 'db-0233-diarios', label: 'Diários (DB-0233)', path: PACKS.diarios, type: 'JournalEntry' },
  { name: 'db-0233-equipamentos', label: 'Equipamentos (DB-0233)', path: PACKS.equipamentos, type: 'Item' },
  { name: 'db-0233-poderes', label: 'Poderes & Origens (DB-0233)', path: PACKS.poderes, type: 'Item' },
  { name: 'db-0233-racas', label: 'Raças (DB-0233)', path: PACKS.racas, type: 'Item' },
  { name: 'db-0233-tabelas', label: 'Tabelas (DB-0233)', path: PACKS.tabelas, type: 'RollTable' }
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

  // Hierarquia §3 da skill: Publicação → Edição → Compêndios.
  const dbFolder = (mod.packFolders || []).find((f) => f.name === 'Dragão Brasil');
  if (!dbFolder) throw new Error('packFolder "Dragão Brasil" ausente em module.json');
  dbFolder.folders = dbFolder.folders || [];

  const garantirEdicao = (nome, packs) => {
    let ed = dbFolder.folders.find((f) => f.name === nome);
    if (!ed) {
      ed = { name: nome, sorting: 'm', packs: [] };
      dbFolder.folders.push(ed);
    }
    for (const p of packs) if (!ed.packs.includes(p)) ed.packs.push(p);
    ed.packs.sort();
  };

  garantirEdicao('Edição 233', NOVOS_PACKS.map((p) => p.name));
  // Onda 1 (DB-0210) ficou fora do packFolder; corrige aqui para a árvore ficar completa.
  garantirEdicao('Edição 210', ['db-0210-ameacas', 'db-0210-diarios']);
  garantirEdicao('Edição 211', ['db-0211-ameacas', 'db-0211-diarios']);
  dbFolder.folders.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  fs.writeFileSync(modulePath, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  console.log(
    `✓ module.json — ${adicionados} pack(s) novo(s), total ${mod.packs.length} packs; ` +
      `folder Dragão Brasil com ${dbFolder.folders.length} edições`
  );
}

async function main() {
  console.log(`Fonte ${MATERIAL}: ${extracao().paginas.length} páginas extraídas.`);

  const atores = [buildGlop(), buildBracoMecanico(), buildAxel(), buildKharad()];
  await gravarAtores(atores);

  await gravarItens(PACKS.equipamentos, [buildZipana()]);
  await gravarItens(PACKS.racas, [buildQareenUbaneri()]);
  await gravarItens(PACKS.poderes, buildOrigens());

  await gravarDiarios(buildDiarios());
  await gravarTabela(buildTabelaNomes());

  registrarPacks();

  console.log('\nPacks gerados:');
  for (const p of Object.values(PACKS)) console.log(`  ${p}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Falha na adaptação de DB-0233:', err);
    process.exit(1);
  });
}

module.exports = {
  buildGlop,
  buildBracoMecanico,
  buildAxel,
  buildKharad,
  buildZipana,
  buildQareenUbaneri,
  buildOrigens,
  buildDiarios,
  buildTabelaNomes,
  NOMES_UBANERI,
  IDS,
  PACKS
};
