#!/usr/bin/env node
/**
 * Poderes atribuíveis ligados a Perigos, Dádivas de Aharadak e Regras de Ameaças
 * para `PUB-AMEACAS-DE-ARTON` (Tormenta 20 — Ameaças de Arton, JdA).
 *
 * Categorias exportadas (array de `{ item, effects, folderPath }`):
 *  1. Doenças (p. 359–360)               → ['Geral', 'Geral', 'Doenças']
 *  2. Maldições (p. 361–362)             → ['Geral', 'Geral', 'Maldições']
 *  3. Fenômenos Rubros (p. 360–361)      → ['Geral', 'Geral', 'Fenômenos Rubros']
 *  4. Dádivas de Aharadak (p. 60–61)     → ['Geral', 'Concedido', 'Dádivas de Aharadak']
 *  5. Regras de Ameaças (p. 14–17, 75, 375–376):
 *     - Condições de Itens (Avariado, Destruído)
 *     - Habilidades Gerais de Ameaças (todas as 27 entradas de p. 14–17)
 *     - Opções de Energia Dracônica / Sopro (p. 75) e Regras Adicionais (p. 376)
 */

const {
  makePowerEntry,
  buildActiveEffect,
  safeIcon,
  ICONS
} = require('./helpers');

const FP_DOENCAS = ['Geral', 'Geral', 'Doenças'];
const FP_MALDICOES = ['Geral', 'Geral', 'Maldições'];
const FP_FENOMENOS = ['Geral', 'Geral', 'Fenômenos Rubros'];
const FP_DADIVAS = ['Geral', 'Concedido', 'Dádivas de Aharadak'];
const FP_REGRAS = ['Geral', 'Geral', 'Regras de Ameaças'];

const ICON = {
  doenca: 'systems/tormenta20/icons/poderes/ameacas/doenca.webp',
  vulnerabilidade: 'systems/tormenta20/icons/poderes/ameacas/vulnerabilidade.webp',
  insanidade: 'systems/tormenta20/icons/poderes/ameacas/insanidade-tormenta.webp',
  sombraRubra: 'systems/tormenta20/icons/poderes/ameacas/sombra-rubra.webp',
  fumosToxicos: 'systems/tormenta20/icons/poderes/ameacas/fumos-toxicos.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  fraquezaZumbi: 'systems/tormenta20/icons/poderes/ameacas/fraqueza-zumbi.webp',
  ataqueTrevas: 'systems/tormenta20/icons/poderes/ameacas/ataque-trevas.webp',
  ergamSe: 'systems/tormenta20/icons/poderes/ameacas/ergam-se.webp',
  percepcaoTemporal: 'systems/tormenta20/icons/poderes/ameacas/percepcao-temporal.webp',
  cospeChamas: 'systems/tormenta20/icons/poderes/ameacas/cospe-chamas.webp',
  auraCalor: 'systems/tormenta20/icons/poderes/ameacas/aura-de-calor.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  agarrar: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  ataqueFurtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  engolir: 'systems/tormenta20/icons/poderes/ameacas/engolir.webp',
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  magiasAmeaca: 'systems/tormenta20/icons/poderes/ameacas/magias.webp',
  magiaDraconica: 'systems/tormenta20/icons/poderes/ameacas/magia-draconica.webp',
  imunidadeAberrante: 'systems/tormenta20/icons/poderes/ameacas/imunidade-aberrante.webp',
  imunidadeDraconica: 'systems/tormenta20/icons/poderes/ameacas/imunidade-draconica.webp',
  imunidadeMagia: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp',
  resistenciaMagia: 'systems/tormenta20/icons/poderes/ameacas/resistencia-magia.webp',
  sensibilidadeLuz: 'systems/tormenta20/icons/poderes/ameacas/sensibilidade-luz.webp',
  visaoAmpla: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
  sopro: 'systems/tormenta20/icons/poderes/ameacas/sopro.webp',
  soproGas: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
  quebrarTudo: 'systems/tormenta20/icons/poderes/ameacas/quebrar-tudo.webp',
  varrer: 'systems/tormenta20/icons/poderes/ameacas/varrer.webp',
  forma: 'systems/tormenta20/icons/poderes/ameacas/forma.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  taticasAlcateia: 'systems/tormenta20/icons/poderes/ameacas/taticas-alcateia.webp',
  vozNatureza: 'systems/tormenta20/icons/poderes/ameacas/voz-da-natureza.webp',
  terceiroBraco: 'systems/tormenta20/icons/poderes/ameacas/terceiro-braco.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  concedidosTormenta: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp',
  concedidosTrevas: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
  concedidosNatureza: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  concedidosDragoes: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  concedidosSorte: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
  concedidosMagia: 'systems/tormenta20/icons/poderes/concedidos-magia.webp',
  concedidosMonstros: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  concedidosVida: 'systems/tormenta20/icons/poderes/concedidos-vida.webp',
  concedidosTrapaca: 'systems/tormenta20/icons/poderes/concedidos-trapaca.webp',
  evasao: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao.webp',
  evasaoAprimorada: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao-aprimorada.webp',
  rd: 'systems/tormenta20/icons/poderes/classes/combatentes/resistencia-dano.webp',
  rogarMaldicao: 'systems/tormenta20/icons/magias/rogar-maldicao.webp',
  tempestadeDivina: 'systems/tormenta20/icons/magias/tempestade-divina.webp',
  enxameRubro: 'systems/tormenta20/icons/magias/enxame-rubro.webp',
  poeiraPodridao: 'systems/tormenta20/icons/magias/poeira-da-podridao.webp',
  visaoVerdade: 'systems/tormenta20/icons/magias/visao-da-verdade.webp',
  relampago: 'systems/tormenta20/icons/magias/relampago.webp',
  flechaAcida: 'systems/tormenta20/icons/magias/flecha-acida.webp',
  colunaChamas: 'systems/tormenta20/icons/magias/coluna-de-chamas.webp',
  nevoa: 'systems/tormenta20/icons/magias/nevoa.webp',
  sussurrosInsanos: 'systems/tormenta20/icons/magias/sussurros-insanos.webp',
  escuridao: 'systems/tormenta20/icons/magias/escuridao.webp',
  luz: 'systems/tormenta20/icons/magias/luz.webp',
  formaEterea: 'systems/tormenta20/icons/magias/forma-eterea.webp',
  condicao: 'systems/tormenta20/icons/magias/condicao.webp',
  carapacaDemoniaca: 'systems/tormenta20/icons/itens/itens-magicos/carapaca-demoniaca.webp',
  caveiraMaldita: 'systems/tormenta20/icons/itens/itens-magicos/caveira-maldita.webp',
  orbeTempestade: 'systems/tormenta20/icons/itens/itens-magicos/orbe-da-tempestade.webp',
  escudoLeve: 'systems/tormenta20/icons/itens/equipamentos/escudo-leve.webp',
  parceiros: 'systems/tormenta20/icons/itens/gerais/parceiros.webp',
  animalEstimacao: 'systems/tormenta20/icons/itens/gerais/animal-de-estimacao.webp',
  livros: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
  instrumentoMusical: 'systems/tormenta20/icons/itens/gerais/instrumento-musical.webp'
};

/**
 * Helper seguro para ActiveEffects atribuíveis (desativados por padrão para o mestre ativar por estágio/condição).
 * Respeita estritamente o DataModel do tormenta20 1.5.015:
 *  - type: 'base', disabled: true, transfer: true
 *  - Ícone `.webp` verificado (nunca SVG)
 *  - Atributos via `system.atributos.<atr>.bonus` (nunca `.value`)
 *  - Pools PV/PM via `system.attributes.(pv|pm).bonus.total` (nunca `.bonus` puro)
 *  - NUNCA usa chaves legadas (`system.modificadores.pericias.atr.*`, `system.modificadores.atributos.(mentais|fisicos)`)
 */
function ae({ name, img, changes = [], statuses = [], description = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    disabled: true,
    transfer: true,
    type: 'base',
    changes,
    statuses,
    description
  });
}

// ---------------------------------------------------------------------------
// 1. DOENÇAS (Ameaças de Arton, pp. 359–360)
// ---------------------------------------------------------------------------
const doencas = [
  makePowerEntry({
    name: 'Doença: Alergia Elemental',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.vulnerabilidade,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Aventureiros expostos a quantidades concentradas de energia elemental podem desenvolver uma peculiar e perigosa alergia. Existe uma versão desta doença para cada tipo de energia (ácido, eletricidade, fogo, frio, luz e trevas).</p>' +
      '<p><strong>Transmissão:</strong> Contato e Ingestão. <strong>CD:</strong> 25 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica vulnerável ao tipo de energia.</li>' +
      '<li>Além de vulnerável, quando sofre dano do tipo de energia a vítima perde 1 PM.</li>' +
      '<li>Além dos anteriores, quando sofre dano do tipo de energia a vítima sofre uma condição conforme o elemento: ácido (<em>vulnerável</em>), eletricidade (<em>ofuscado</em>), fogo (<em>em chamas</em>), frio (<em>lento</em>), luz (<em>cego</em>), trevas (recuperação de PV reduzida à metade).</li>' +
      '</ol>'
  }),

  makePowerEntry({
    name: 'Doença: Doença de Descompressão Etérea',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.formaEterea,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Uma doença comum entre exploradores que passam muito tempo viajando pelo éter divino. Muitas vezes o contato súbito com a materialidade de Arton ao atravessar a iliosfera pode afetar a saúde do viajante.</p>' +
      '<p><strong>Transmissão:</strong> Contato. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>esmorecida</em>.</li>' +
      '<li>Perde 2d10 PM que não podem ser recuperados até a doença ser curada.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Descompressão Etérea (Estágio 1: Esmorecida)',
        img: ICON.formaEterea,
        statuses: ['esmorecida'],
        description: 'Vítima fica esmorecida.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Febre do Carniçal',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.fraquezaZumbi,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Causa fraqueza e, em casos graves, pode transformar a vítima em um morto-vivo.</p>' +
      '<p><strong>Transmissão:</strong> Contato. <strong>CD:</strong> 15 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>fraca</em>.</li>' +
      '<li>A vítima fica <em>enjoada</em>.</li>' +
      '<li>A vítima morre. Uma criatura morta por esta doença retorna como um carniçal na próxima meia-noite.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Febre do Carniçal (Estágio 1: Fraca)',
        img: ICON.fraquezaZumbi,
        statuses: ['fraca'],
        description: 'Estágio 1: vítima fica fraca.'
      }),
      ae({
        name: 'Febre do Carniçal (Estágio 2: Enjoada)',
        img: ICON.fraquezaZumbi,
        statuses: ['enjoado'],
        description: 'Estágio 2: vítima fica enjoada.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Febre Necrótica',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.ataqueTrevas,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Faz o corpo da vítima necrosar.</p>' +
      '<p><strong>Transmissão:</strong> Contato. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>fraca</em>.</li>' +
      '<li>A vítima fica <em>debilitada</em>.</li>' +
      '<li>A vítima morre. Uma criatura morta pela febre necrótica se torna um zumbi três dias depois.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Febre Necrótica (Estágio 1: Fraca)',
        img: ICON.ataqueTrevas,
        statuses: ['fraca'],
        description: 'Estágio 1: vítima fica fraca.'
      }),
      ae({
        name: 'Febre Necrótica (Estágio 2: Debilitada)',
        img: ICON.ataqueTrevas,
        statuses: ['debilitada'],
        description: 'Estágio 2: vítima fica debilitada.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Gripe do Fluxo',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.percepcaoTemporal,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Constantes manipulações temporais podem causar uma rara doença mágica, chamada gripe do fluxo. O corpo e a mente da vítima ficam em momentos diferentes no fluxo de tempo, e a dessincronia temporal pode deixar sequelas irreversíveis.</p>' +
      '<p><strong>Transmissão:</strong> Inalação. <strong>CD:</strong> 25 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>esmorecida</em>.</li>' +
      '<li>Não pode sustentar magias até o fim da doença.</li>' +
      '<li>Perde 1 de Sabedoria (perda permanente; limite de 1 ponto pela mesma doença).</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Gripe do Fluxo (Estágio 1: Esmorecida)',
        img: ICON.percepcaoTemporal,
        statuses: ['esmorecida'],
        description: 'Estágio 1: vítima fica esmorecida.'
      }),
      ae({
        name: 'Gripe do Fluxo (Estágio 3: −1 Sabedoria)',
        img: ICON.percepcaoTemporal,
        changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: -1 }],
        description: 'Estágio 3: perda permanente de 1 ponto de Sabedoria.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Infecção Escarlate',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.sombraRubra,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Faz a vítima definhar lentamente, podendo causar sequelas permanentes ou até matar.</p>' +
      '<p><strong>Transmissão:</strong> Contato. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima perde 1d12 PV.</li>' +
      '<li>A vítima perde 2d12 PV.</li>' +
      '<li>A vítima perde 1 de Carisma (perda permanente; limite de 1 ponto pela mesma doença).</li>' +
      '<li>A vítima morre. Uma criatura morta por infecção escarlate retorna como um infecto no dia seguinte.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Infecção Escarlate (Estágio 3: −1 Carisma)',
        img: ICON.sombraRubra,
        changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: -1 }],
        description: 'Estágio 3: perda permanente de 1 ponto de Carisma.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Náusea Antinatural',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.enxameRubro,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Tormenta', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Pequenos parasitas de matéria vermelha se alojam na barriga da vítima e se alimentam de seus órgãos internos, fazendo com que ela tenha enjoos terríveis e seja corrompida gradualmente.</p>' +
      '<p><strong>Transmissão:</strong> Contato. <strong>CD:</strong> 25 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima perde 1d4 PM e 1d12 PV.</li>' +
      '<li>A vítima perde 2d4 PM e 2d12 PV.</li>' +
      '<li>A vítima expele 1 enxame infernal (p. 21) e o ciclo da doença se reinicia.</li>' +
      '</ol>' +
      '<p>Os PM e PV perdidos não podem ser recuperados até a doença ser curada.</p>'
  }),

  makePowerEntry({
    name: 'Doença: Podridão da Múmia',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.poeiraPodridao,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>A vítima começa a enfraquecer, conforme seu corpo se deteriora magicamente. Podridão da múmia só pode ser curada por meios mágicos; passar no teste de Fortitude apenas impede a progressão da doença.</p>' +
      '<p><strong>Transmissão:</strong> Contato. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>lenta</em>.</li>' +
      '<li>A vítima fica <em>fatigada</em>.</li>' +
      '<li>A vítima fica <em>exausta</em>.</li>' +
      '<li>A vítima perde 1 de Constituição (perda permanente; limite de 1 ponto pela mesma doença).</li>' +
      '<li>A vítima morre.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Podridão da Múmia (Estágio 1: Lenta)',
        img: ICON.poeiraPodridao,
        statuses: ['lento'],
        description: 'Estágio 1: vítima fica lenta.'
      }),
      ae({
        name: 'Podridão da Múmia (Estágio 2: Fatigada)',
        img: ICON.poeiraPodridao,
        statuses: ['fatigada'],
        description: 'Estágio 2: vítima fica fatigada.'
      }),
      ae({
        name: 'Podridão da Múmia (Estágio 3: Exausta)',
        img: ICON.poeiraPodridao,
        statuses: ['exausta'],
        description: 'Estágio 3: vítima fica exausta.'
      }),
      ae({
        name: 'Podridão da Múmia (Estágio 4: −1 Constituição)',
        img: ICON.poeiraPodridao,
        changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: -1 }],
        description: 'Estágio 4: perda permanente de 1 ponto de Constituição.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Praga Coral',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.doenca,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Doença terrivelmente contagiosa criada como arma mágica contra orcs, a Praga Coral sofreu uma mutação e passou a afetar também outros humanoides e animais. Após a incubação, manchas vermelhas aparecem no corpo da vítima, ela é afetada por febre e dores. Por fim, é tomada pelas placas afiadas como coral que emprestam nome à doença, com o tempo transformando-se em um monstro.</p>' +
      '<p>Até hoje nenhuma cura é conhecida; passar no teste de Fortitude, bem como efeitos que curam doenças, apenas impedem a progressão da Praga naquele dia.</p>' +
      '<p><strong>Transmissão:</strong> Contato e Inalação. <strong>CD:</strong> 35 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>fraca</em>.</li>' +
      '<li>A vítima fica <em>debilitada</em>.</li>' +
      '<li>A vítima fica <em>debilitada</em> e perde 1 de Força, Constituição e Carisma (essa perda é cumulativa, mas pode ser revertida por <em>Desejo</em> ou <em>Intervenção Divina</em>). Se qualquer atributo da vítima chegar a −5, ela se torna um monstro sob controle do mestre.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Praga Coral (Estágio 1: Fraca)',
        img: ICON.doenca,
        statuses: ['fraca'],
        description: 'Estágio 1: vítima fica fraca.'
      }),
      ae({
        name: 'Praga Coral (Estágio 2: Debilitada)',
        img: ICON.doenca,
        statuses: ['debilitada'],
        description: 'Estágio 2: vítima fica debilitada.'
      }),
      ae({
        name: 'Praga Coral (Estágio 3: −1 For, Con e Car)',
        img: ICON.doenca,
        changes: [
          { key: 'system.atributos.for.bonus', mode: 2, value: -1 },
          { key: 'system.atributos.con.bonus', mode: 2, value: -1 },
          { key: 'system.atributos.car.bonus', mode: 2, value: -1 }
        ],
        description: 'Estágio 3: perda cumulativa de −1 em Força, Constituição e Carisma.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Pulmão em Brasa',
    tipo: 'geral',
    subtipo: 'geral',
    page: 359,
    img: ICON.auraCalor,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Causada pelo acúmulo de poeira de pedra-de-fumaça nos pulmões, causa problemas respiratórios e por fim morte por combustão espontânea.</p>' +
      '<p><strong>Transmissão:</strong> Inalação. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>fatigada</em>.</li>' +
      '<li>A vítima fica <em>exausta</em>.</li>' +
      '<li>A vítima morre em uma explosão que causa 6d6 pontos de dano de fogo em todas as criaturas em um raio de 3m.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Pulmão em Brasa (Estágio 1: Fatigada)',
        img: ICON.auraCalor,
        statuses: ['fatigada'],
        description: 'Estágio 1: vítima fica fatigada.'
      }),
      ae({
        name: 'Pulmão em Brasa (Estágio 2: Exausta)',
        img: ICON.auraCalor,
        statuses: ['exausta'],
        description: 'Estágio 2: vítima fica exausta.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Rinite Feérica',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.fumosToxicos,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Provocada por partículas de poeira impregnadas com magia, esta versão mística da temível rinite é imbuída com o arcano e os espirros que causa são infundidos de natureza sobrenatural.</p>' +
      '<p><strong>Transmissão:</strong> Inalação. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica vulnerável a magia.</li>' +
      '<li>A vítima fica <em>vulnerável</em> e <em>alquebrada</em> (além da vulnerabilidade a magia).</li>' +
      '<li>Além dos anteriores, quando é afetada por um efeito mágico, a vítima fica <em>enjoada</em> por 1 rodada.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Rinite Feérica (Estágio 2: Vulnerável, −2 Defesa)',
        img: ICON.fumosToxicos,
        changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: -2 }],
        statuses: ['vulneravel'],
        description: 'Estágio 2: vítima fica vulnerável (−2 na Defesa).'
      }),
      ae({
        name: 'Rinite Feérica (Estágio 2: Alquebrada)',
        img: ICON.fumosToxicos,
        statuses: ['alquebrado'],
        description: 'Estágio 2: vítima fica alquebrada.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Doença: Tremedeira Desastrada',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.veneno,
    tags: ['Ameaças de Arton', 'JdA', 'Doença', 'Perigo'],
    folderPath: FP_DOENCAS,
    description:
      '<p>Tremores fortes tomam conta dos membros da vítima, dificultando locomoção, esquiva e combate.</p>' +
      '<p><strong>Transmissão:</strong> Inalação. <strong>CD:</strong> 20 (Fortitude).</p>' +
      '<p><strong>Estágios:</strong></p>' +
      '<ol>' +
      '<li>A vítima fica <em>fatigada</em>.</li>' +
      '<li>A vítima fica <em>exausta</em>.</li>' +
      '<li>A vítima fica <em>exausta</em> e, a cada ataque que faz, tem 25% de chance (1 em 1d4) de deixar sua arma cair.</li>' +
      '</ol>',
    effects: [
      ae({
        name: 'Tremedeira Desastrada (Estágio 1: Fatigada)',
        img: ICON.veneno,
        statuses: ['fatigada'],
        description: 'Estágio 1: vítima fica fatigada.'
      }),
      ae({
        name: 'Tremedeira Desastrada (Estágio 2: Exausta)',
        img: ICON.veneno,
        statuses: ['exausta'],
        description: 'Estágio 2: vítima fica exausta.'
      })
    ]
  })
];

// ---------------------------------------------------------------------------
// 2. MALDIÇÕES (Ameaças de Arton, pp. 361–362)
// ---------------------------------------------------------------------------
const maldicoes = [
  makePowerEntry({
    name: 'Maldição: Conhecimento Proibido',
    tipo: 'geral',
    subtipo: 'geral',
    page: 361,
    img: ICON.livros,
    tags: ['Ameaças de Arton', 'JdA', 'Maldição', 'Perigo'],
    folderPath: FP_MALDICOES,
    description:
      '<p>Criada especialmente para corromper aqueles que se apropriam de conhecimentos profanos, esta maldição é encontrada protegendo livros e tratados acadêmicos, mas também pode ser proferida por alguém empenhado em resguardar uma fonte de informações ou conhecimentos perigosos.</p>' +
      '<p><strong>Efeito:</strong> Uma criatura amaldiçoada fica <em>confusa</em> até o fim da cena em que sofreu a maldição e perde 1 ponto permanente de Sabedoria ou Carisma por dia (determinados aleatoriamente a cada dia). Caso algum desses atributos seja reduzido a −5, a vítima se transforma em um monstro à escolha do mestre.</p>' +
      '<p><strong>Detecção:</strong> Investigação ou Misticismo (CD da maldição). <strong>Resistência:</strong> Vontade (CD da maldição).</p>' +
      '<p><strong>Remoção:</strong> Um ritual especial celebrado por um clérigo de Tannah-Toh, que deve lançar <em>Dispersar as Trevas</em> sobre a criatura amaldiçoada (T$ 1.000 em incensos e ingredientes sagrados), ou <em>Desejo</em> / <em>Intervenção Divina</em> (sacrifício de 2 PM).</p>',
    effects: [
      ae({
        name: 'Conhecimento Proibido (Perda diária: −1 Sabedoria)',
        img: ICON.livros,
        changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: -1 }],
        description: 'Aplica −1 permanente em Sabedoria (duplique conforme os dias passados).'
      }),
      ae({
        name: 'Conhecimento Proibido (Perda diária: −1 Carisma)',
        img: ICON.livros,
        changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: -1 }],
        description: 'Aplica −1 permanente em Carisma (duplique conforme os dias passados).'
      })
    ]
  }),

  makePowerEntry({
    name: 'Maldição: Fúria de Allihanna',
    tipo: 'geral',
    subtipo: 'geral',
    page: 362,
    img: ICON.concedidosNatureza,
    tags: ['Ameaças de Arton', 'JdA', 'Maldição', 'Perigo'],
    folderPath: FP_MALDICOES,
    description:
      '<p>Esta maldição é uma punição contra aqueles que cometem crimes hediondos contra o mundo natural, tais como matar um unicórnio. É encontrada em templos e recantos sagrados de Allihanna, mas também pode se manifestar espontaneamente quando uma ofensa grave é cometida contra os filhos da Deusa da Natureza.</p>' +
      '<p><strong>Efeito:</strong> Animais, devotos de Allihanna e outras criaturas ligadas ao mundo natural recebem +5 em testes e rolagens de dano contra o personagem amaldiçoado e são considerados hostis. Além disso, ambientes naturais contam como terreno difícil para o personagem, ele sofre −5 em testes de Acrobacia e Atletismo nesses lugares e suas condições de descanso em ambientes naturais sempre são dois níveis abaixo do normal.</p>' +
      '<p><strong>Detecção:</strong> Investigação ou Misticismo (CD da maldição). <strong>Resistência:</strong> Vontade (CD da maldição).</p>' +
      '<p><strong>Remoção:</strong> Perdão de um clérigo ou druida de Allihanna capaz de lançar magias de 4º círculo (geralmente exige um serviço ou reparação do crime), ou <em>Desejo</em> / <em>Intervenção Divina</em> (sacrifício de 2 PM).</p>',
    effects: [
      ae({
        name: 'Fúria de Allihanna (−5 Acrobacia e Atletismo em Ambiente Natural)',
        img: ICON.concedidosNatureza,
        changes: [
          { key: 'system.pericias.acro.bonus', mode: 2, value: -5 },
          { key: 'system.pericias.atle.bonus', mode: 2, value: -5 }
        ],
        description: 'Penalidade de −5 em Acrobacia e Atletismo enquanto estiver em ambiente natural.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Maldição: Maldição do Bardo',
    tipo: 'geral',
    subtipo: 'geral',
    page: 362,
    img: ICON.instrumentoMusical,
    tags: ['Ameaças de Arton', 'JdA', 'Maldição', 'Perigo'],
    folderPath: FP_MALDICOES,
    description:
      '<p>Em Arton existe um ditado popular: “Matar bardo dá azar”. Em ocasiões especiais, a morte de um bardo particularmente talentoso ou inspirado pode desencadear esta maldição.</p>' +
      '<p><strong>Efeito:</strong> A criatura afetada perde todo seu talento: para efeitos de modificadores de perícias e CD de habilidades, todos os seus atributos são tratados como 0.</p>' +
      '<p><strong>Detecção:</strong> Investigação ou Misticismo (CD da maldição). <strong>Resistência:</strong> Vontade (CD da maldição).</p>' +
      '<p><strong>Remoção:</strong> Localizar a alma do bardo morto e desafiá-lo para um duelo artístico: três testes opostos de Atuação, em que o personagem amaldiçoado deve vencer pelo menos dois (apenas uma tentativa por aventura), ou <em>Desejo</em> / <em>Intervenção Divina</em> (sacrifício de 2 PM).</p>'
  }),

  makePowerEntry({
    name: 'Maldição: Mortuária',
    tipo: 'geral',
    subtipo: 'geral',
    page: 362,
    img: ICON.caveiraMaldita,
    tags: ['Ameaças de Arton', 'JdA', 'Maldição', 'Perigo'],
    folderPath: FP_MALDICOES,
    description:
      '<p>Esta maldição é causada pelos mortos-vivos conhecidos como mortalhas, mas também pode ser encontrada em tumbas de conjuradores ligados a forças necromânticas ou energia negativa.</p>' +
      '<p><strong>Efeito:</strong> A criatura amaldiçoada se torna cansada e decrépita, como se sua energia vital estivesse a ponto de se extinguir, e recebe vulnerabilidade a trevas (isso substitui qualquer imunidade ou redução de trevas, bem como a capacidade de recuperar PV com dano de trevas).</p>' +
      '<p><strong>Detecção:</strong> Investigação ou Misticismo (CD da maldição). <strong>Resistência:</strong> Vontade (CD da maldição).</p>' +
      '<p><strong>Remoção:</strong> Se causada por uma mortalha, destruir a criatura. Se causada pela violação de uma tumba, lançar <em>Dispersar as Trevas</em> sobre os restos mortais do ocupante original em um ritual de 1 hora (T$ 1.000). Também pode ser removida com <em>Desejo</em> / <em>Intervenção Divina</em> (sacrifício de 2 PM).</p>'
  }),

  makePowerEntry({
    name: 'Maldição: Toque de Tibar',
    tipo: 'geral',
    subtipo: 'geral',
    page: 362,
    img: ICON.concedidosSorte,
    tags: ['Ameaças de Arton', 'JdA', 'Maldição', 'Perigo'],
    folderPath: FP_MALDICOES,
    description:
      '<p>Esta maldição pode recair sobre aqueles que cometem crimes contra os dogmas de Tibar, tal como tentar descobrir o segredo da Cunhagem Sagrada ou falsificar moedas.</p>' +
      '<p><strong>Efeito:</strong> Todos os objetos que a criatura amaldiçoada veste ou empunha se transformam em pirita enquanto estiverem em sua posse: armas impõem −2 em testes de ataque e rolagens de dano, armaduras e escudos têm seu bônus de Defesa reduzido em −2 e itens gerais impõem −2 em quaisquer testes em que sejam empregados.</p>' +
      '<p><strong>Detecção:</strong> Investigação ou Misticismo (CD da maldição). <strong>Resistência:</strong> Vontade (CD da maldição).</p>' +
      '<p><strong>Remoção:</strong> Reparar o crime cometido (como esquecer informação secreta via <em>Alterar Memória</em> ou devolver quaisquer lucros obtidos), ou <em>Desejo</em> / <em>Intervenção Divina</em> (sacrifício de 2 PM).</p>',
    effects: [
      ae({
        name: 'Toque de Tibar (Pirita: −2 Ataque, Dano e Defesa)',
        img: ICON.concedidosSorte,
        changes: [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: -2 },
          { key: 'system.modificadores.dano.geral', mode: 2, value: -2 },
          { key: 'system.attributes.defesa.bonus', mode: 2, value: -2 }
        ],
        description: 'Armas sofrem −2 em ataque e dano; armaduras e escudos sofrem −2 na Defesa.'
      })
    ]
  })
];

// ---------------------------------------------------------------------------
// 3. FENÔMENOS RUBROS (Ameaças de Arton, pp. 360–361 — tabela 1d8 completa)
// ---------------------------------------------------------------------------
const fenomenosRubros = [
  makePowerEntry({
    name: 'Fenômeno Rubro: Caos de Sangue',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.tormenta,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 1 em 1d8</strong> (teste de Conhecimento ou Sobrevivência CD 35 para identificar e obter 1 rodada de preparo; ignora imunidades não específicas contra efeitos da Tormenta).</p>' +
      '<p>As forças da Tormenta se combinam em um fenômeno duplo. Role duas vezes usando 1d6+1 em vez de 1d8. Resultados iguais são cumulativos.</p>'
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Neblina Venenosa',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.nevoa,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 2 em 1d8</strong> (Conhecimento ou Sobrevivência CD 35 para identificar; ignora imunidades não específicas contra a Tormenta).</p>' +
      '<p>Nuvens descem do firmamento rubro, cobrindo tudo com gotículas de chuva ácida. Dura 2d4 rodadas e pode ser dispersada por um vento forte em 1d4 rodadas ou um vendaval em 1 rodada. Fornece camuflagem leve a criaturas a 1,5m e camuflagem total a criaturas a mais de 1,5m.</p>' +
      '<p>Criaturas que iniciem seu turno dentro da neblina perdem 8d4 pontos de vida e têm seus itens expostos (como armaduras e escudos) <em>avariados</em>. Essa perda de vida persiste por mais 1 rodada após a criatura se abrigar da neblina ou ela terminar.</p>'
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Labaredas Infernais',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.colunaChamas,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 3 em 1d8</strong> (Conhecimento ou Sobrevivência CD 35 para identificar; ignora imunidades não específicas contra a Tormenta).</p>' +
      '<p>Sem causa aparente, o ar se transforma em chamas horrendas e sobrenaturais. Quando este fenômeno se manifesta, e no início de cada rodada por mais 1d4 rodadas, cada personagem tem 50% de chance (resultado ímpar em um dado) de ser atingido por uma coluna de chamas e sofrer 10d6 pontos de dano, metade de fogo e metade de trevas (Ref CD 35 reduz à metade).</p>'
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Chuva Ácida',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.flechaAcida,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 4 em 1d8</strong> (Conhecimento ou Sobrevivência CD 35 para identificar; ignora imunidades não específicas contra a Tormenta).</p>' +
      '<p>Nuvens rubras despejam torrentes de ácido sangrento e corrosivo. A chuva dura 2d4 rodadas; no início de cada rodada, cada personagem sofre 4d8 pontos de dano de ácido. Esse dano persiste por mais 1 rodada após o personagem se abrigar da chuva ou ela terminar.</p>'
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Temperaturas Implacáveis',
    tipo: 'geral',
    subtipo: 'geral',
    page: 361,
    img: ICON.orbeTempestade,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 5 em 1d8</strong> (Conhecimento ou Sobrevivência CD 35 para identificar; ignora imunidades não específicas contra a Tormenta).</p>' +
      '<p>A temperatura da região é corrompida, deixando o ar ao mesmo tempo impossivelmente quente e irresistivelmente frio. O lugar é acometido simultaneamente por calor e frio extremos (<em>Tormenta20</em>, p. 267) por 2d4 minutos.</p>' +
      '<p>A cada minuto, cada personagem deve fazer um teste de Fortitude (CD 25 + 1 por teste anterior). Se falhar, sofre 4d6 pontos de dano (metade fogo, metade frio) que só podem ser curados ao fim do fenômeno.</p>'
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Tempestade Elétrica',
    tipo: 'geral',
    subtipo: 'geral',
    page: 361,
    img: ICON.relampago,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 6 em 1d8</strong> (Conhecimento ou Sobrevivência CD 35 para identificar; ignora imunidades não específicas contra a Tormenta).</p>' +
      '<p>Nuvens sangrentas despejam relâmpagos avermelhados, espalhando indiscriminadamente morte, destruição e loucura. Dura 2d4 rodadas; no início de cada rodada, um personagem escolhido aleatoriamente é atingido por um relâmpago e sofre 20d8 pontos de dano, metade ácido e metade eletricidade.</p>' +
      '<p>Para cada resultado 8 nesses dados de dano, a vítima perde também 2 PM (Ref CD 35 reduz o dano e a perda de PM à metade).</p>'
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Pesadelos Reais',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.sussurrosInsanos,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Medo', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 7 em 1d8</strong> (Conhecimento ou Sobrevivência CD 35 para identificar; ignora imunidades não específicas contra a Tormenta).</p>' +
      '<p>A Tempestade Rubra se infiltra na mente dos aventureiros, fazendo com que enxerguem seus maiores medos materializados. As criaturas ficam <em>apavoradas</em>, sofrem 6d8 pontos de dano psíquico e perdem 1d6 PM (Von CD 35 evita o dano e a perda de PM).</p>' +
      '<p>Cada criatura sob efeito do pesadelo deve repetir o teste de Vontade no início de cada um de seus turnos; se falhar, sofre o dano e a perda de PM novamente. O pesadelo termina se o personagem passar em dois testes de Vontade seguidos. <em>Medo.</em></p>',
    effects: [
      ae({
        name: 'Pesadelos Reais (Apavorado)',
        img: ICON.sussurrosInsanos,
        statuses: ['apavorado'],
        description: 'Vítima fica apavorada sob efeito dos Pesadelos Reais.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Fenômeno Rubro: Nenhum Fenômeno',
    tipo: 'geral',
    subtipo: 'geral',
    page: 360,
    img: ICON.tempestadeDivina,
    tags: ['Ameaças de Arton', 'JdA', 'Fenômeno Rubro', 'Tormenta', 'Perigo'],
    folderPath: FP_FENOMENOS,
    description:
      '<p><strong>Resultado 8 em 1d8</strong> na tabela de Fenômenos Rubros.</p>' +
      '<p>Por uma hora de viagem na área de Tormenta, nenhum fenômeno climático ou planar adicional se manifesta além dos efeitos básicos do perigo Tormenta (<em>Tormenta20</em>, p. 319).</p>'
  })
];

// ---------------------------------------------------------------------------
// 4. DÁDIVAS DE AHARADAK — SIMBIONTES (Ameaças de Arton, pp. 60–61)
// ---------------------------------------------------------------------------
const REGRA_SIMBIONTE_HTML =
  '<p><strong>Regra de Simbionte (p. 60–61):</strong> Ocupa o espaço de um item vestido e conta como dois poderes da Tormenta. Ao ser implantado, o hospedeiro faz um teste de Constituição (CD 10, +1 para cada outro poder da Tormenta que possuir); se falhar, o simbionte não funciona, ainda ocupa o espaço e causa perda de 1 ponto de Carisma. Não existem meios conhecidos de remover um simbionte.</p>';

const dadivasAharadak = [
  makePowerEntry({
    name: 'Dádiva de Aharadak: Armadura do Devorador',
    tipo: 'geral',
    subtipo: 'concedido',
    execucao: 'free',
    page: 61,
    img: ICON.carapacaDemoniaca,
    tags: ['Ameaças de Arton', 'JdA', 'Dádiva de Aharadak', 'Simbionte', 'Tormenta'],
    folderPath: FP_DADIVAS,
    description:
      '<p>Também conhecido como “bioarmadura”, este simbionte lembra um grotesco tatuzinho que se ancora ao crânio do hospedeiro como uma tiara ou elmo macabro.</p>' +
      '<p>Invocar a Armadura do Devorador é uma ação livre: o corpo é coberto por crostas e carapaças aberrantes que funcionam como uma armadura completa espinhosa selada sob medida de matéria vermelha que não requer proficiência. Enquanto ativada, o hospedeiro não precisa respirar.</p>' +
      '<p>Também ativa involuntariamente como reação sempre que o hospedeiro sofre dano (Vontade CD 10 + dano sofrido evita). Em ambos os casos, ao ativar o hospedeiro perde 1d4 PV e qualquer outra armadura vestida é destruída. Desativar é uma ação livre.</p>' +
      '<p><strong>Preço (larva):</strong> T$ 54.000.</p>' +
      REGRA_SIMBIONTE_HTML
  }),

  makePowerEntry({
    name: 'Dádiva de Aharadak: Asas do Devorador',
    tipo: 'geral',
    subtipo: 'concedido',
    execucao: 'free',
    custo: 2,
    page: 61,
    img: ICON.asas,
    tags: ['Ameaças de Arton', 'JdA', 'Dádiva de Aharadak', 'Simbionte', 'Tormenta'],
    folderPath: FP_DADIVAS,
    description:
      '<p>Também conhecido como “pterodraco”, lembra uma grande concha com olhos telescópicos e centenas de pequenas patas que se cravam na coluna do hospedeiro, desenvolvendo grandes asas membranosas.</p>' +
      '<p>O hospedeiro pode gastar 2 PM para ativar as Asas do Devorador e ganhar deslocamento de voo igual ao seu deslocamento em terra, com duração sustentada.</p>' +
      '<p><strong>Preço (larva):</strong> T$ 27.000.</p>' +
      REGRA_SIMBIONTE_HTML
  }),

  makePowerEntry({
    name: 'Dádiva de Aharadak: Flagelo do Devorador',
    tipo: 'geral',
    subtipo: 'concedido',
    execucao: 'passive',
    page: 61,
    img: ICON.escudoLeve,
    tags: ['Ameaças de Arton', 'JdA', 'Dádiva de Aharadak', 'Simbionte', 'Tormenta'],
    folderPath: FP_DADIVAS,
    description:
      '<p>Conhecido como “escorpião da tempestade”, prende-se ao antebraço do hospedeiro com raízes salientes sob a pele.</p>' +
      '<p>Conta como um escudo leve de matéria vermelha. Além disso, o hospedeiro pode lançar <em>Jato Corrosivo</em> como ação de movimento; se aprender essa magia, seu custo é reduzido em −1 PM.</p>' +
      '<p><strong>Preço (larva):</strong> T$ 33.000.</p>' +
      REGRA_SIMBIONTE_HTML,
    effects: [
      ae({
        name: 'Flagelo do Devorador (Escudo Leve: +1 Defesa)',
        img: ICON.escudoLeve,
        changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: 1 }],
        description: 'Ative se o bônus de escudo leve (+1 Defesa) ainda não estiver somado por equipamento.'
      })
    ]
  }),

  makePowerEntry({
    name: 'Dádiva de Aharadak: Mente do Devorador',
    tipo: 'geral',
    subtipo: 'concedido',
    execucao: 'passive',
    page: 61,
    img: ICON.concedidosTormenta,
    tags: ['Ameaças de Arton', 'JdA', 'Dádiva de Aharadak', 'Simbionte', 'Tormenta'],
    folderPath: FP_DADIVAS,
    description:
      '<p>Conhecido como “psinídeo”, lembra uma grande aranha com abdome em forma de cérebro humano que se agarra à cabeça do hospedeiro.</p>' +
      '<p>O hospedeiro recebe +1 em Inteligência e Sabedoria (cumulativo com outros itens) e pode lançar uma magia arcana de encantamento de 1º círculo (escolhida ao implantar; atributo-chave Inteligência ou Sabedoria). Se aprender essa magia, seu custo é reduzido em −1 PM.</p>' +
      '<p><strong>Preço (larva):</strong> T$ 34.000.</p>' +
      REGRA_SIMBIONTE_HTML,
    effects: [
      ae({
        name: 'Mente do Devorador (+1 Int e Sab)',
        img: ICON.concedidosTormenta,
        changes: [
          { key: 'system.atributos.int.bonus', mode: 2, value: 1 },
          { key: 'system.atributos.sab.bonus', mode: 2, value: 1 }
        ],
        description: 'Recebe +1 em Inteligência e Sabedoria (cumulativo com outros itens).'
      })
    ]
  }),

  makePowerEntry({
    name: 'Dádiva de Aharadak: Olhos do Devorador',
    tipo: 'geral',
    subtipo: 'concedido',
    execucao: 'passive',
    page: 61,
    img: ICON.visaoVerdade,
    tags: ['Ameaças de Arton', 'JdA', 'Dádiva de Aharadak', 'Simbionte', 'Tormenta'],
    folderPath: FP_DADIVAS,
    description:
      '<p>Chamado de “visorg”, este simbionte de corpo achatado com duas grandes gemas vermelhas prende-se permanentemente ao rosto do hospedeiro, substituindo seus olhos.</p>' +
      '<p>O hospedeiro recebe +5 em Percepção, enxerga perfeitamente no escuro (incluindo magias de escuridão) e não pode ser flanqueado. Além disso, pode lançar <em>Visão da Verdade</em>; se aprender essa magia, seu custo é reduzido em −1 PM.</p>' +
      '<p><strong>Preço (larva):</strong> T$ 34.000.</p>' +
      REGRA_SIMBIONTE_HTML,
    effects: [
      ae({
        name: 'Olhos do Devorador (+5 Percepção)',
        img: ICON.visaoVerdade,
        changes: [{ key: 'system.pericias.perc.bonus', mode: 2, value: 5 }],
        description: 'Recebe +5 em Percepção.'
      })
    ]
  })
];

// ---------------------------------------------------------------------------
// 5. CONDIÇÕES DE ITENS, HABILIDADES GERAIS DE AMEAÇAS & REGRAS (pp. 14–17, 75, 375–376)
// ---------------------------------------------------------------------------
const regrasAmeacas = [
  // Condições de Itens (p. 375)
  makePowerEntry({
    name: 'Condição de Item: Avariado',
    tipo: 'geral',
    subtipo: 'geral',
    page: 375,
    img: ICON.quebrarTudo,
    tags: ['Ameaças de Arton', 'JdA', 'Condição de Item', 'Regra'],
    folderPath: FP_REGRAS,
    description:
      '<p>O item possui mossas, rachaduras ou avarias que comprometem seu uso. Uma arma ou ferramenta avariada impõe −5 nos testes em que é empregada, enquanto uma armadura ou escudo avariado impõe −5 na Defesa. Essas penalidades são cumulativas com outros efeitos.</p>' +
      '<p>Se um item avariado for avariado novamente, ele é <em>destruído</em>. Pode ser reparado da mesma forma e com os mesmos custos de um item destruído (<em>Tormenta20</em>, p. 121) ou com o aprimoramento de <em>Transmutar Objetos</em>.</p>'
  }),
  makePowerEntry({
    name: 'Condição de Item: Destruído',
    tipo: 'geral',
    subtipo: 'geral',
    page: 375,
    img: ICON.rogarMaldicao,
    tags: ['Ameaças de Arton', 'JdA', 'Condição de Item', 'Regra'],
    folderPath: FP_REGRAS,
    description:
      '<p>O item não pode ser usado e não concede nenhum de seus benefícios. Um item é destruído quando perde todos os seus PV ou quando um efeito impõe essa condição (ou ao ficar avariado pela segunda vez). Pode ser reparado conforme <em>Tormenta20</em>, p. 121.</p>'
  }),

  // Habilidades Gerais de Ameaças (pp. 14–17)
  makePowerEntry({
    name: 'Habilidade de Ameaça: Agarrar Aprimorado',
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'free',
    page: 14,
    img: ICON.agarrar,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Se a criatura acertar um ataque com a arma natural especificada, poderá fazer a manobra agarrar com esta arma como uma ação livre. Enquanto usa a arma natural para agarrar, não pode usá-la para desferir outros ataques. A descrição pode limitar o tipo ou tamanho de criatura e incluir efeitos adicionais.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Ataque Furtivo',
    tipo: 'geral',
    subtipo: 'geral',
    page: 14,
    img: ICON.ataqueFurtivo,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Uma vez por rodada, a criatura causa o dano adicional indicado com ataques corpo a corpo, ou à distância em alcance curto, contra alvos desprevenidos ou que esteja flanqueando. Efeitos adicionais também são descritos na ficha.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Bando',
    tipo: 'geral',
    subtipo: 'geral',
    page: 14,
    img: ICON.taticasAlcateia,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Formado por um grupo de indivíduos. Se um ataque do bando exceder a Defesa do inimigo por 10 ou mais, causa o dobro do dano. Se errar, ainda causa metade do dano. É imune a manobras de combate e efeitos que afetam apenas uma criatura e não causam dano, mas tem vulnerabilidade a dano de área. Um personagem com <em>Trespassar</em> que acerte a criatura pode fazer um ataque adicional contra ela (1x por turno).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Cura Acelerada',
    tipo: 'geral',
    subtipo: 'geral',
    page: 14,
    img: ICON.concedidosVida,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>No início de seu turno, a criatura recupera PV iguais ao seu valor de cura acelerada. Se houver um tipo de dano listado após uma barra (ex.: cura acelerada 10/ácido), não recupera dano daquele tipo. Cura acelerada não cura perda de PV, apenas dano.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Derrubar',
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'free',
    page: 14,
    img: ICON.derrubar,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Se a criatura acertar um ataque com a arma especificada, poderá fazer a manobra derrubar com esta arma como uma ação livre. A descrição pode limitar o tipo ou tamanho de criatura e incluir efeitos adicionais.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Deslocamento Especial',
    tipo: 'geral',
    subtipo: 'geral',
    page: 15,
    img: ICON.asas,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Modos especiais de deslocamento:</p>' +
      '<ul>' +
      '<li><strong>Escalada:</strong> Anda por superfícies verticais ou de cabeça para baixo. Se perder escalada ou ações, cai.</li>' +
      '<li><strong>Escavação:</strong> Move-se sob terreno granular (não rocha sólida), fechando a passagem atrás de si.</li>' +
      '<li><strong>Natação:</strong> Desloca-se na água sem testes de Atletismo, respira debaixo d’água (não fora dela sem outro deslocamento), fala e lança magias submersa sem penalidades de −2 ataque / −5 Percepção.</li>' +
      '<li><strong>Voo:</strong> Pode encerrar o turno no ar. Se perder voo ou ações, cai 150m por rodada; se sofrer manobra derrubar, cai 1d6 × 1,5m antes de recuperar o voo.</li>' +
      '</ul>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Doença',
    tipo: 'geral',
    subtipo: 'geral',
    page: 15,
    img: ICON.doenca,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Um dos ataques da criatura transmite uma doença. Um personagem que sofra dano desse ataque deve passar em um teste de Fortitude ou é contaminado. Uma vez contaminado, não sofre efeitos adicionais por ser atingido novamente (<em>Tormenta20</em>, p. 318).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Engolir',
    tipo: 'geral',
    subtipo: 'geral',
    page: 15,
    img: ICON.engolir,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Se começar o turno agarrando uma criatura uma ou mais categorias de tamanho menor, pode fazer um teste de agarrar para engoli-la. Uma criatura engolida continua agarrada, fica <em>cega</em>, tem cobertura total contra efeitos externos (e vice-versa) e sofre o dano indicado no início de cada turno da ameaça. Pode escapar vencendo agarrar/Acrobacia contra o valor de agarrar da ameaça ou causando dano até o limite indicado, o que faz a ameaça regurgitar todos os alvos (caídos em espaços adjacentes).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Enxame',
    tipo: 'geral',
    subtipo: 'geral',
    page: 15,
    img: ICON.enxameRubro,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Aglomerado de seres menores. Pode entrar no espaço de personagens e, no fim de seu turno, causa o efeito indicado automaticamente a todos em seu espaço. Imune a manobras de combate e efeitos que afetam apenas uma criatura e não causam dano; vulnerável a dano de área; sofre metade do dano de ataques com armas. Estar dentro de um enxame é condição ruim para lançar magias.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Evasão',
    tipo: 'geral',
    subtipo: 'geral',
    page: 15,
    img: ICON.evasao,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Quando sofre um efeito que permite teste de Reflexos para reduzir o dano à metade, a criatura não sofre dano algum se passar (dano normal se falhar). Não pode usar se estiver de armadura pesada ou imóvel.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Evasão Aprimorada',
    tipo: 'geral',
    subtipo: 'geral',
    page: 15,
    img: ICON.evasaoAprimorada,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Como Evasão, mas se falhar no teste de Reflexos sofre apenas metade do dano (e nenhum dano se passar). Não pode usar se estiver de armadura pesada ou imóvel.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Familiar',
    tipo: 'geral',
    subtipo: 'geral',
    page: 16,
    img: ICON.animalEstimacao,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>A criatura pode ser invocada como um familiar. Veja o poder Familiar (<em>Tormenta20</em>, p. 38) e o Apêndice A.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Faro',
    tipo: 'geral',
    subtipo: 'geral',
    page: 16,
    img: ICON.visaoAmpla,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Olfato apurado. Contra inimigos que não possa ver, a criatura não fica desprevenida e camuflagem total lhe causa apenas 20% de chance de falha em alcance curto.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Fortificação',
    tipo: 'geral',
    subtipo: 'geral',
    page: 16,
    img: ICON.rd,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Chance percentual de ignorar o dano adicional de acertos críticos e ataques furtivos. Role 1d100: se o resultado for igual ou menor que o valor de fortificação, o ataque é tratado como acerto normal.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Imunidade',
    tipo: 'geral',
    subtipo: 'geral',
    page: 16,
    img: ICON.imunidadeAberrante,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>A criatura não sofre consequências diretas do tipo de efeito, dano, condição ou habilidade listado (ainda pode ser afetada indiretamente, como terreno difícil criado por magia). Imunidade a acertos críticos e/ou ataques furtivos os transforma em acertos normais.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Incorpóreo',
    tipo: 'geral',
    subtipo: 'geral',
    page: 16,
    img: ICON.formaEterea,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>A criatura não tem corpo físico. Só pode ser afetada por armas e efeitos mágicos ou outras criaturas incorpóreas. Pode atravessar objetos sólidos, mas não manipulá-los, e tem Força nula.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Magias',
    tipo: 'geral',
    subtipo: 'geral',
    page: 16,
    img: ICON.magiasAmeaca,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>A criatura lança magias conforme o nível, classe (ou tipo arcano/divino), CD e limite de PM indicados na ficha (se não houver limite, use o ND). Segue as regras e limitações da classe e possui todos os componentes materiais necessários. A lista apresentada representa as magias mais comuns, podendo ser variada pelo mestre.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Maior que a Morte',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.imunidadeMagia,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Enquanto tiver pelo menos metade de seus PV, a criatura é imune a habilidades de “morte instantânea” (como <em>Assassino Fantasmagórico</em>, <em>Roubar a Alma</em> e <em>Buraco Negro</em>). Ainda pode ser reduzida a 0 PV ou menos por dano ou perda de vida.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Natureza Vegetal',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.vozNatureza,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Vegetal senciente ou fisiologia vegetal. Imune a atordoamento e metamorfose, mas afetada por efeitos específicos contra plantas monstruosas. Em magias sem teste de resistência, tem direito a Fortitude (CD da magia) para evitar o efeito.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Parceiro',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.parceiros,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>A criatura pode ser empregada como um parceiro (veja o Apêndice A).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Percepção às Cegas',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.terceiroBraco,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Usa sentidos diferentes da visão (radar, sonar, vibrações etc.) em alcance curto (salvo indicação contrária). Efeitos relacionados à visão, como escuridão e invisibilidade, não a afetam.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Redução de Dano (RD)',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.rd,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Ignora parte do dano recebido (geral ou de tipos específicos). Tipos listados após uma barra (ex.: RD 10/mágico) ignoram a redução.</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Resistência a Efeito',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.resistenciaMagia,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Recebe um bônus em testes de resistência (Fortitude, Reflexos e Vontade) contra efeitos do tipo especificado (ex.: resistência a magia +2).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Sensibilidade a Luz',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.sensibilidadeLuz,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Quando exposta à luz do sol ou similar, a criatura fica <em>ofuscada</em>.</p>',
    effects: [
      ae({
        name: 'Sensibilidade a Luz (Ofuscada)',
        img: ICON.sensibilidadeLuz,
        statuses: ['ofuscado'],
        description: 'Exposta à luz do sol ou similar: ofuscada.'
      })
    ]
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Visão na Penumbra',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.escuridao,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Enxerga em escuridão leve em alcance curto (exceto mágica) e ignora camuflagem leve por esse tipo de escuridão (<em>Tormenta20</em>, p. 238).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Visão no Escuro',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.escuridao,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Enxerga em escuridão total em alcance curto (exceto mágica) e ignora camuflagem total por esse tipo de escuridão (<em>Tormenta20</em>, p. 238).</p>'
  }),
  makePowerEntry({
    name: 'Habilidade de Ameaça: Vulnerabilidade a Efeito',
    tipo: 'geral',
    subtipo: 'geral',
    page: 17,
    img: ICON.vulnerabilidade,
    tags: ['Ameaças de Arton', 'JdA', 'Habilidade de Ameaça'],
    folderPath: FP_REGRAS,
    description:
      '<p>Sofre +50% de dano ou perda de vida do tipo ou característica especificados (por exemplo, 15 de dano viram 22).</p>'
  }),

  // Modificando Dragões / Energia Dracônica (p. 75) e Regras Adicionais (p. 376)
  makePowerEntry({
    name: 'Regra de Ameaça: Energia Dracônica',
    tipo: 'geral',
    subtipo: 'geral',
    page: 75,
    img: ICON.concedidosDragoes,
    tags: ['Ameaças de Arton', 'JdA', 'Dragões', 'Regra'],
    folderPath: FP_REGRAS,
    description:
      '<p>Ao modificar um dragão, escolha uma essência dracônica (Tabela 1-2) e um formato de sopro (Cone, Explosão, Linha ou Nuvem).</p>' +
      '<ul>' +
      '<li><strong>Ácido:</strong> Sopro deixa <em>vulnerável</em> por 1d4 rodadas. Vulnerável a eletricidade.</li>' +
      '<li><strong>Eletricidade:</strong> Sopro deixa <em>ofuscado</em> por 1d4 rodadas. Vulnerável a ácido.</li>' +
      '<li><strong>Fogo:</strong> Sopro deixa <em>em chamas</em>. Vulnerável a frio.</li>' +
      '<li><strong>Frio:</strong> Sopro deixa <em>lento</em> por 1d4 rodadas. Vulnerável a fogo.</li>' +
      '<li><strong>Luz:</strong> Sopro deixa <em>cego</em> por 1d4 rodadas (1x/cena). Vulnerável a trevas.</li>' +
      '<li><strong>Trevas:</strong> Sopro deixa <em>enjoado</em> por 1d4 rodadas (1x/cena). Vulnerável a luz.</li>' +
      '<li><strong>Essência:</strong> Sopro deixa <em>alquebrado</em> por 1 rodada. Vulnerável a outro tipo qualquer.</li>' +
      '<li><strong>Psíquico:</strong> Sopro deixa <em>confuso</em> por 1d4 rodadas (1x/cena; Vontade em vez de Reflexos). Vulnerável a veneno.</li>' +
      '<li><strong>Veneno:</strong> Causa metade em perda de PV por veneno e deixa <em>envenenado</em> por 1d4 rodadas (1d12 PV/categoria de idade; Fortitude em vez de Reflexos). Vulnerável a psíquico.</li>' +
      '</ul>' +
      '<p><strong>Formatos de Sopro:</strong> <em>Cone</em> (6m filhote, +3m/categoria); <em>Explosão</em> (alcance curto/médio/longo, raio 3m +3m/categoria); <em>Linha</em> (6m/categoria, dados máximos rolam dado extra); <em>Nuvem</em> (cubo 3m/categoria, 2 rodadas, dados viram d6).</p>'
  }),
  makePowerEntry({
    name: 'Regra de Ameaça: Magias Sem Custo',
    tipo: 'geral',
    subtipo: 'geral',
    page: 376,
    img: ICON.concedidosMagia,
    tags: ['Ameaças de Arton', 'JdA', 'Regra'],
    folderPath: FP_REGRAS,
    description:
      '<p>A criatura lança magias sem pagar seu custo (respeitando seu limite de PM, se houver). As magias consideram seu custo total original para efeitos baseados nele. A criatura não gasta PM ao sustentar nem paga custos especiais, penalidade ou sacrifício de PM.</p>'
  }),
  makePowerEntry({
    name: 'Regra de Ameaça: Magias Simuladas',
    tipo: 'geral',
    subtipo: 'geral',
    page: 376,
    img: ICON.magiaDraconica,
    tags: ['Ameaças de Arton', 'JdA', 'Regra'],
    folderPath: FP_REGRAS,
    description:
      '<p>Habilidade que reproduz os efeitos de uma magia sem ser uma habilidade mágica (não se beneficia de esotéricos/catalisadores e não exige concentração). Não se acumula com outras magias (simuladas ou não).</p>'
  }),
  makePowerEntry({
    name: 'Regra de Ameaça: Ameaças S e S+',
    tipo: 'geral',
    subtipo: 'geral',
    page: 376,
    img: ICON.imunidadeDraconica,
    tags: ['Ameaças de Arton', 'JdA', 'Regra'],
    folderPath: FP_REGRAS,
    description:
      '<p>Status especial para criaturas no ápice de poder. Para estatísticas não listadas (como perícias não treinadas), são consideradas ND 20; para habilidades de outras criaturas, seu ND é maior que 20 (imunes a efeitos limitados por nível do alvo). Todas possuem <em>Maior que a Morte</em>.</p>'
  })
];

module.exports = [
  ...doencas,
  ...maldicoes,
  ...fenomenosRubros,
  ...dadivasAharadak,
  ...regrasAmeacas
];
