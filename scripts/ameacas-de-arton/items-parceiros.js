'use strict';
/**
 * Parceiros, Montarias e Familiares standalone — Tormenta 20: Ameaças de Arton (JdA)
 * Cobre integralmente TODAS as 67 linhas da Tabela A-2: Parceiros (p. 417),
 * separando Galhada Fêmea e Galhada Macho (benefícios distintos na p. 246),
 * mais o novo tipo de parceiro Besta de Carga (p. 416).
 *
 * Total: 69 poderes standalone (8 Familiares, 20 Parceiros, 41 Montarias).
 *
 * Taxonomia canônica (Gate D20 / Rule 33, profundidade <= 3):
 *  - Familiar: <Nome>  → tipo: 'geral', subtipo: 'geral', folderPath: ['Geral', 'Geral', 'Familiares']
 *  - Montaria: <Nome>  → tipo: 'geral', subtipo: 'geral', folderPath: ['Geral', 'Geral', 'Montarias']
 *  - Parceiro: <Nome>  → tipo: 'geral', subtipo: 'geral', folderPath: ['Geral', 'Geral', 'Parceiros']
 *
 * Todos os ActiveEffects usam `disabled: true, transfer: true` (sem empilhamento ao arrastar
 * para a ficha do jogador: ative apenas o patamar atual — Iniciante / Veterano / Mestre).
 */

const { makePowerEntry, safeIcon, ICONS } = require('./helpers');
const { buildActiveEffect } = require('../create-entry');

const PA = (f) => safeIcon(`systems/tormenta20/icons/poderes/ameacas/${f}`, ICONS.monstros);
const GE = (f) => safeIcon(`systems/tormenta20/icons/itens/gerais/${f}`, ICONS.mochila);

function eff(itemName, label, img, description, changes = [], disabled = true) {
  return buildActiveEffect({
    name: `${itemName} — ${label}`,
    img,
    transfer: true,
    disabled,
    origin: itemName,
    description,
    changes
  });
}

function makePartnerEntry({
  name,
  kind,
  page,
  img,
  extraTags = [],
  description,
  tiers = [],
  singleEffect = null,
  extraEffects = []
}) {
  const folderLabel = kind === 'Familiar' ? 'Familiares' : (kind === 'Montaria' ? 'Montarias' : 'Parceiros');
  const effects = [];
  if (singleEffect) {
    effects.push(eff(name, singleEffect.label, img, singleEffect.description, singleEffect.changes || [], true));
  }
  for (const t of tiers) {
    effects.push(eff(name, t.label, img, t.description, t.changes || [], true));
  }
  for (const e of extraEffects) {
    effects.push(eff(name, e.label, img, e.description, e.changes || [], true));
  }
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    page,
    img,
    folderPath: ['Geral', 'Geral', folderLabel],
    tags: ['Ameaças de Arton', 'JdA', kind, ...extraTags],
    description,
    effects
  });
}

const items = [
  // =========================================================================
  // FAMILIARES (8)
  // =========================================================================
  makePartnerEntry({
    name: "Familiar: Aquin'ne",
    kind: 'Familiar',
    page: 89,
    img: PA('sopro-gas.webp'),
    extraTags: ['Elemental', 'Água', 'Aquin’ne'],
    description:
      '<p><strong>Criatura:</strong> Aquin’ne (ND 2, <em>Ameaças de Arton</em>, p. 89) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um aquin’ne familiar concede <strong>deslocamento de natação 9m</strong> e permite lançar magias e respirar debaixo d’água.</p>' +
      '<p><em>Familiar Arcano: você pode se comunicar telepaticamente com ele em alcance longo. Se morrer, você fica atordoado por 1 rodada; invocar um novo exige um dia e T$ 100 em ingredientes.</em></p>',
    singleEffect: {
      label: 'Familiar (natação 9m, respirar/conjurar na água)',
      description: 'Deslocamento de natação 9m e permite lançar magias e respirar debaixo d’água.',
      changes: [
        { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
      ]
    }
  }),

  makePartnerEntry({
    name: 'Familiar: Chibi-Kabuto',
    kind: 'Familiar',
    page: 154,
    img: ICONS.escudoLeve,
    extraTags: ['Animal', 'Tamu-ra', 'Kabuto', 'Chibi-Kabuto'],
    description:
      '<p><strong>Criatura:</strong> Chibi-Kabuto (ND 1/4, <em>Ameaças de Arton</em>, p. 154) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um chibi-kabuto familiar aumenta em <strong>+1 o bônus na Defesa</strong> que você recebe por suas magias.</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (+1 Defesa por magias)',
      description: 'Efeito situacional: +1 no bônus de Defesa concedido por suas magias.',
      changes: []
    }
  }),

  makePartnerEntry({
    name: 'Familiar: Dragão Filhote',
    kind: 'Familiar',
    page: 66,
    img: ICONS.dragoes,
    extraTags: ['Dragão', 'Dragão Filhote'],
    description:
      '<p><strong>Criatura:</strong> Dragão Filhote (<em>Ameaças de Arton</em>, p. 66) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Dragões filhotes de qualquer tipo podem ser invocados como familiares (exige obter um ovo de dragão). Suas magias que causam dano do mesmo tipo que o sopro do dragão têm a <strong>CD aumentada em +2</strong> e custam <strong>–1 PM</strong> (cumulativo com outras reduções).</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (+2 CD e –1 PM dano do sopro)',
      description: 'Efeito situacional: +2 CD e –1 PM (cumulativo) em magias de dano do mesmo tipo do sopro do dragão.',
      changes: []
    }
  }),

  makePartnerEntry({
    name: 'Familiar: Estirge',
    kind: 'Familiar',
    page: 108,
    img: PA('ferrao.webp'),
    extraTags: ['Monstro', 'Estirge'],
    description:
      '<p><strong>Criatura:</strong> Estirge (ND 1, <em>Ameaças de Arton</em>, p. 108) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um estirge pode ser invocado como familiar (requer uma ova de estirge). Permite que você receba <strong>1 PV temporário cumulativo</strong> (até o limite de seu nível) sempre que causa dano a uma criatura viva com uma magia.</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (1 PV temp./dano mágico)',
      description: 'Recebe 1 PV temporário cumulativo (limite igual ao nível) ao causar dano mágico em criatura viva.',
      changes: []
    }
  }),

  makePartnerEntry({
    name: 'Familiar: Pakk',
    kind: 'Familiar',
    page: 95,
    img: PA('cospe-chamas.webp'),
    extraTags: ['Elemental', 'Fogo', 'Pakk'],
    description:
      '<p><strong>Criatura:</strong> Pakk (ND 1, <em>Ameaças de Arton</em>, p. 95) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um pakk familiar permite que você lance <em>Explosão de Chamas</em>. Caso aprenda novamente essa magia, seu custo diminui em <strong>–1 PM</strong>.</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (Explosão de Chamas, –1 PM)',
      description: 'Permite lançar Explosão de Chamas (–1 PM se já aprendida).',
      changes: []
    }
  }),

  makePartnerEntry({
    name: 'Familiar: Stagh',
    kind: 'Familiar',
    page: 354,
    img: PA('vulnerabilidade.webp'),
    extraTags: ['Elemental', 'Frio', 'Uivantes', 'Stagh'],
    description:
      '<p><strong>Criatura:</strong> Stagh (ND 3, <em>Ameaças de Arton</em>, p. 354) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um stagh concede <strong>+1 na CD</strong> de suas magias de frio.</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (+1 CD magias de frio)',
      description: 'Efeito situacional: +1 na CD de suas magias de frio.',
      changes: []
    }
  }),

  makePartnerEntry({
    name: "Familiar: T'peel",
    kind: 'Familiar',
    page: 92,
    img: PA('asas.webp'),
    extraTags: ['Elemental', 'Ar', 'T’peel'],
    description:
      '<p><strong>Criatura:</strong> T’peel (ND 1, <em>Ameaças de Arton</em>, p. 92) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um t’peel familiar pode carregar <strong>2 espaços de itens</strong> e permite que você lance <em>Queda Suave</em>.</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (2 espaços + Queda Suave)',
      description: 'Carrega 2 espaços de itens e permite lançar Queda Suave.',
      changes: []
    }
  }),

  makePartnerEntry({
    name: 'Familiar: Terrier',
    kind: 'Familiar',
    page: 97,
    img: PA('pancada.webp'),
    extraTags: ['Elemental', 'Terra', 'Terrier'],
    description:
      '<p><strong>Criatura:</strong> Terrier (ND 1, <em>Ameaças de Arton</em>, p. 97) — <em>Tipo: Familiar.</em></p>' +
      '<p><strong>Benefício:</strong> Um terrier familiar concede <strong>redução de dano 2/impacto</strong>.</p>' +
      '<p><em>Familiar Arcano: comunicação telepática em alcance longo.</em></p>',
    singleEffect: {
      label: 'Familiar (RD 2/impacto)',
      description: 'Concede redução de dano 2/impacto.',
      changes: []
    }
  }),

  // =========================================================================
  // PARCEIROS — REGRA NOVA & ESPECIAIS / DUAIS (20)
  // =========================================================================
  makePartnerEntry({
    name: 'Parceiro: Besta de Carga',
    kind: 'Parceiro',
    page: 416,
    img: ICONS.mochila,
    extraTags: ['Besta de Carga', 'Novo Tipo'],
    description:
      '<p><strong>Novo Tipo de Parceiro:</strong> Besta de Carga (<em>Ameaças de Arton</em>, p. 416).</p>' +
      '<p>Uma criatura capaz de carregar peso, como um boi, burro, mula, cavalo de carga ou trobo.</p>' +
      '<ul><li><strong>Iniciante:</strong> pode carregar <strong>10 espaços</strong> de itens.</li>' +
        '<li><strong>Veterano:</strong> pode carregar <strong>15 espaços</strong> de itens.</li>' +
        '<li><strong>Mestre:</strong> pode carregar <strong>20 espaços</strong> de itens.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (10 espaços)',
        description: 'Pode carregar 10 espaços de itens.',
        changes: []
      },
      {
        label: 'Veterano (15 espaços)',
        description: 'Pode carregar 15 espaços de itens.',
        changes: []
      },
      {
        label: 'Mestre (20 espaços)',
        description: 'Pode carregar 20 espaços de itens.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Asa-Assassina',
    kind: 'Parceiro',
    page: 199,
    img: PA('asas.webp'),
    extraTags: ['Animal', 'Assassino', 'Familiar', 'Asa-Assassina'],
    description:
      '<p><strong>Criatura:</strong> Asa-Assassina (ND 1, <em>Ameaças de Arton</em>, p. 199) — <em>Tipo: Especial (assassino) ou Familiar.</em></p>' +
      '<p><strong>Parceiro Especial (Assassino):</strong></p>' +
      '<ul><li><strong>Iniciante:</strong> uma vez por rodada, quando causa dano com um ataque, você pode deixar a vítima <em>sangrando</em>.</li>' +
        '<li><strong>Veterano:</strong> a perda de PV pelo sangramento aumenta para <strong>1d8</strong>.</li>' +
        '<li><strong>Mestre:</strong> a perda de PV pelo sangramento aumenta para <strong>2d8</strong>.</li></ul>' +
      '<p><strong>Alternativa — Familiar:</strong> permite gastar <strong>1 PM</strong> quando causa dano de corte ou perfuração a uma criatura para deixá-la <em>sangrando</em>.</p>' +
      '<p><em>O tipo é definido quando o parceiro é criado e não pode ser alterado. Ative apenas o efeito correspondente.</em></p>',
    tiers: [
      {
        label: 'Iniciante (sangrar 1d6)',
        description: '1×/rodada, ao causar dano com ataque, pode deixar a vítima sangrando.',
        changes: []
      },
      {
        label: 'Veterano (sangrar 1d8)',
        description: 'A perda de PV pelo sangramento aumenta para 1d8.',
        changes: []
      },
      {
        label: 'Mestre (sangrar 2d8)',
        description: 'A perda de PV pelo sangramento aumenta para 2d8.',
        changes: []
      }
    ],
    extraEffects: [
      {
        label: 'Familiar (1 PM: sangrar corte/perfuração)',
        description: 'Permite gastar 1 PM ao causar dano de corte ou perfuração para deixar a criatura sangrando.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Bogum',
    kind: 'Parceiro',
    page: 190,
    img: PA('voz-da-natureza.webp'),
    extraTags: ['Construto', 'Companheiro Animal', 'Druida', 'Bogum'],
    description:
      '<p><strong>Criatura:</strong> Bogum (ND 1/2, <em>Ameaças de Arton</em>, p. 190) — <em>Tipo: Especial (companheiro animal), exclusivo de druidas.</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você forma um elo mental com o bogum (semelhante ao de um arcanista com seu familiar) e recebe <strong>+2 em Percepção e Sobrevivência</strong>.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você recebe <strong>+1d6 de ácido</strong> em uma rolagem de dano.</li>' +
        '<li><strong>Mestre:</strong> o bogum fornece também o benefício de um <em>dedo de ente</em> (<em>Tormenta20</em>, p. 160).</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (elo mental, +2 Percepção/Sobrevivência)',
        description: 'Elo mental e +2 em Percepção e Sobrevivência.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (+1d6 ácido)',
        description: 'Como Iniciante, e 1×/rodada +1d6 de ácido em uma rolagem de dano.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (+ dedo de ente)',
        description: 'Como Veterano, e fornece também o benefício de um dedo de ente (Tormenta20, p. 160).',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Cão de Kally',
    kind: 'Parceiro',
    page: 179,
    img: PA('cospe-chamas.webp'),
    extraTags: ['Monstro', 'Fortão', 'Dracônico', 'Cão de Kally'],
    description:
      '<p><strong>Criatura:</strong> Cão de Kally (ND 2, <em>Ameaças de Arton</em>, p. 179) — <em>Tipo: Especial (fortão).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> uma vez por rodada, uma de suas rolagens de dano corpo a corpo causa <strong>+1d6 pontos de dano de fogo</strong>.</li>' +
        '<li><strong>Veterano:</strong> o bônus muda para <strong>+2d6 pontos de dano de fogo</strong>.</li>' +
        '<li><strong>Mestre:</strong> além do normal, uma vez por rodada você pode gastar <strong>2 PM</strong> para causar <strong>4d6 pontos de dano de fogo</strong> em um cone de 6m.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+1d6 fogo corpo a corpo)',
        description: '1×/rodada, uma rolagem de dano corpo a corpo causa +1d6 de fogo.',
        changes: []
      },
      {
        label: 'Veterano (+2d6 fogo corpo a corpo)',
        description: '1×/rodada, uma rolagem de dano corpo a corpo causa +2d6 de fogo.',
        changes: []
      },
      {
        label: 'Mestre (+2d6 fogo, cone 4d6 por 2 PM)',
        description: 'Como Veterano; 1×/rodada gaste 2 PM para causar 4d6 de fogo em cone de 6m.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Carcaju',
    kind: 'Parceiro',
    page: 348,
    img: PA('garras.webp'),
    extraTags: ['Animal', 'Fortão', 'Uivantes', 'Carcaju'],
    description:
      '<p><strong>Criatura:</strong> Carcaju (ND 1, <em>Ameaças de Arton</em>, p. 348) — <em>Tipo: Especial (fortão).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo. Se rolar um 6 nesse dado extra, pode rolar +1d6 e somar ao resultado uma vez.</li>' +
        '<li><strong>Veterano:</strong> sua margem de ameaça com armas corpo a corpo aumenta em <strong>+1</strong>.</li>' +
        '<li><strong>Mestre:</strong> quando sofre dano, você recebe <strong>+2 em testes de ataque e rolagens de dano</strong> até o fim de seu próximo turno.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+1d6 explosivo 1×)',
        description: '1×/rodada +1d6 em dano corpo a corpo (se rolar 6, soma +1d6 uma vez).',
        changes: []
      },
      {
        label: 'Veterano (+1 margem de ameaça)',
        description: 'Como Iniciante, e +1 na margem de ameaça com armas corpo a corpo.',
        changes: []
      },
      {
        label: 'Mestre (+2 ataque/dano ao sofrer dano)',
        description: 'Como Veterano; ao sofrer dano, recebe +2 em ataque e dano até o fim do próximo turno.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Cocatriz',
    kind: 'Parceiro',
    page: 199,
    img: PA('olhar-petrificante.webp'),
    extraTags: ['Monstro', 'Adepto', 'Cocatriz'],
    description:
      '<p><strong>Criatura:</strong> Cocatriz (ND 3, <em>Ameaças de Arton</em>, p. 199) — <em>Tipo: Especial (adepto).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> suas habilidades mágicas que causam condições de movimento têm o custo reduzido em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Veterano:</strong> a CD para resistir a essas habilidades aumenta em <strong>+2</strong>.</li>' +
        '<li><strong>Mestre:</strong> a redução de custo se torna <strong>cumulativa</strong> com outras reduções.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (–1 PM condições de movimento)',
        description: 'Habilidades mágicas que causam condições de movimento custam –1 PM.',
        changes: []
      },
      {
        label: 'Veterano (–1 PM, +2 CD movimento)',
        description: 'Como Iniciante, e +2 na CD para resistir a essas habilidades.',
        changes: []
      },
      {
        label: 'Mestre (redução cumulativa)',
        description: 'Como Veterano, e a redução de custo torna-se cumulativa com outras reduções.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Elemental do Veneno',
    kind: 'Parceiro',
    page: 328,
    img: PA('veneno.webp'),
    extraTags: ['Elemental', 'Assassino', 'Veneno', 'Sszzaas', 'Elemental do Veneno'],
    description:
      '<p><strong>Criatura:</strong> Elemental do Veneno Pequeno / Médio (ND 2 / ND 8, <em>Ameaças de Arton</em>, p. 328–329) — <em>Tipo: Especial (assassino).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> a CD para resistir aos seus efeitos de veneno aumenta em <strong>+2</strong> e, uma vez por rodada, você pode gastar <strong>1 PM</strong> para envenenar uma arma em uso (próximo acerto causa perda de <strong>1d12 PV</strong>).</li>' +
        '<li><strong>Veterano:</strong> você também pode gastar <strong>3 PM</strong> para aplicar um veneno que causa perda de <strong>2d12 PV</strong>.</li>' +
        '<li><strong>Mestre:</strong> seus efeitos de veneno ignoram imunidade a veneno e você também pode gastar <strong>5 PM</strong> para aplicar um veneno que causa perda de <strong>3d12 PV</strong>.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+2 CD veneno, 1 PM: 1d12 PV)',
        description: '+2 CD em venenos; 1×/rodada 1 PM para envenenar arma (1d12 PV).',
        changes: []
      },
      {
        label: 'Veterano (+ 3 PM: 2d12 PV)',
        description: 'Como Iniciante, e 3 PM para aplicar veneno de 2d12 PV.',
        changes: []
      },
      {
        label: 'Mestre (ignora imunidade, 5 PM: 3d12 PV)',
        description: 'Como Veterano; venenos ignoram imunidade e 5 PM para veneno de 3d12 PV.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Escudeiro',
    kind: 'Parceiro',
    page: 191,
    img: ICONS.escudoPesado,
    extraTags: ['Animal', 'Fortão', 'Crustáceo', 'Escudeiro'],
    description:
      '<p><strong>Criatura:</strong> Escudeiro (ND 1/2, <em>Ameaças de Arton</em>, p. 191) — <em>Tipo: Especial (fortão).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você pode empunhar o escudeiro como uma <strong>lança e um escudo pesado na mesma mão</strong>; pode atacar com a lança sem perder o bônus na Defesa com o escudo, mas não pode atacar com ela e o escudo na mesma rodada.</li>' +
        '<li><strong>Veterano:</strong> o escudeiro recebe <strong>uma melhoria</strong> de arma ou de escudo (exceto material especial).</li>' +
        '<li><strong>Mestre:</strong> o escudeiro recebe uma <strong>segunda melhoria</strong> de arma ou de escudo (exceto material especial).</li></ul>' +
      '<p><em>A critério do mestre, um escudeiro mestre pode receber um encanto de arma ou de escudo. Ative apenas o efeito do nível atual.</em></p>',
    tiers: [
      {
        label: 'Iniciante (lança + escudo pesado)',
        description: 'Empunhado como lança e escudo pesado na mesma mão (sem perder Defesa ao atacar com a lança).',
        changes: []
      },
      {
        label: 'Veterano (+1 melhoria)',
        description: 'Como Iniciante, e recebe 1 melhoria de arma ou escudo (exceto material especial).',
        changes: []
      },
      {
        label: 'Mestre (+2 melhorias)',
        description: 'Como Iniciante, e recebe 2 melhorias de arma ou escudo (exceto material especial).',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Fofo',
    kind: 'Parceiro',
    page: 192,
    img: PA('forma.webp'),
    extraTags: ['Monstro', 'Guardião', 'Fofo'],
    description:
      '<p><strong>Criatura:</strong> Fofo (ND 1/2, <em>Ameaças de Arton</em>, p. 192) — <em>Tipo: Especial (guardião).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <strong>redução de dano 1</strong>.</li>' +
        '<li><strong>Veterano:</strong> a RD aumenta para <strong>2</strong> e você pode vestir um item que ocupe 1 espaço ou menos sem contar em seu limite de itens vestidos.</li>' +
        '<li><strong>Mestre:</strong> a RD aumenta para <strong>3</strong>.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (RD 1)',
        description: 'Você recebe redução de dano 1.',
        changes: []
      },
      {
        label: 'Veterano (RD 2 + 1 item vestido)',
        description: 'RD 2 e pode vestir 1 item de até 1 espaço sem contar no limite.',
        changes: []
      },
      {
        label: 'Mestre (RD 3 + 1 item vestido)',
        description: 'RD 3 e pode vestir 1 item de até 1 espaço sem contar no limite.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Gambá',
    kind: 'Parceiro',
    page: 192,
    img: PA('fumos-toxicos.webp'),
    extraTags: ['Animal', 'Vigilante', 'Gambá'],
    description:
      '<p><strong>Criatura:</strong> Gambá (ND 1/2, <em>Ameaças de Arton</em>, p. 192) — <em>Tipo: Especial (vigilante).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <strong>+2 em Iniciativa e Percepção</strong>.</li>' +
        '<li><strong>Veterano:</strong> você pode gastar uma ação de movimento e <strong>1 PM</strong> para deixar uma criatura em alcance curto <em>enjoada</em> por 1d4 rodadas (Fort CD Sab evita).</li>' +
        '<li><strong>Mestre:</strong> os bônus em perícias aumentam para <strong>+5</strong>.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+2 Iniciativa/Percepção)',
        description: '+2 em Iniciativa e Percepção.',
        changes: [
          { key: 'system.pericias.inic.outros', mode: 2, value: '2' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (+2 Inic/Perc, 1 PM almíscar)',
        description: '+2 em Iniciativa e Percepção; ação de movimento e 1 PM deixa criatura em alcance curto enjoada por 1d4 rodadas (Fort CD Sab).',
        changes: [
          { key: 'system.pericias.inic.outros', mode: 2, value: '2' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (+5 Iniciativa/Percepção, 1 PM almíscar)',
        description: '+5 em Iniciativa e Percepção; mantém o uso de almíscar (1 PM).',
        changes: [
          { key: 'system.pericias.inic.outros', mode: 2, value: '5' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '5' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Hiena',
    kind: 'Parceiro',
    page: 120,
    img: PA('mordida.webp'),
    extraTags: ['Animal', 'Perseguidor', 'Montaria', 'Média', 'Hiena'],
    description:
      '<p><strong>Criatura:</strong> Hiena (ND 1, <em>Ameaças de Arton</em>, p. 120) — <em>Tipo: Especial (perseguidor) ou Montaria (Média).</em></p>' +
      '<p><strong>Parceiro Especial (Perseguidor):</strong></p>' +
      '<ul><li><strong>Iniciante:</strong> <strong>+2 em Furtividade e Sobrevivência</strong>.</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Oportunismo</em>. Se possuir esse poder, seu custo diminui em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Mestre:</strong> você pode usar <em>Sentidos Aguçados</em>.</li></ul>' +
      '<p><strong>Alternativa — Montaria (Média):</strong> pode ser usada como montaria Média com as estatísticas de um <em>hienodonte</em> (p. 120).</p>' +
      '<p><em>O tipo é definido quando o parceiro é criado e não pode ser alterado. Ative apenas o efeito correspondente.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+2 Furtividade/Sobrevivência)',
        description: '+2 em Furtividade e Sobrevivência.',
        changes: [
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (+2 Furt/Sobr, Oportunismo)',
        description: '+2 em Furtividade e Sobrevivência; pode usar Oportunismo (ou –1 PM se já possuir).',
        changes: [
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (+2 Furt/Sobr, Oportunismo, Sentidos Aguçados)',
        description: 'Como Veterano, e pode usar Sentidos Aguçados.',
        changes: [
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      }
    ],
    extraEffects: [
      {
        label: 'Montaria Média (estatísticas de hienodonte)',
        description: 'Deslocamento 12m; veja Montaria: Hienodonte para os benefícios completos de cada patamar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Homúnculo',
    kind: 'Parceiro',
    page: 193,
    img: PA('ferrao.webp'),
    extraTags: ['Construto', 'Ajudante', 'Familiar', 'Homúnculo'],
    description:
      '<p><strong>Criatura:</strong> Homúnculo (ND 1, <em>Ameaças de Arton</em>, p. 193) — <em>Tipo: Especial (ajudante) ou Familiar.</em></p>' +
      '<p><strong>Parceiro Especial (Ajudante):</strong></p>' +
      '<ul><li><strong>Iniciante:</strong> seus venenos causam a perda de <strong>+1 PV por dado</strong>.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, quando faz um ataque, você pode gastar <strong>1 PM</strong>. Se acertar, causa a perda de <strong>1d12 PV</strong> por veneno.</li>' +
        '<li><strong>Mestre:</strong> a perda de PV aumenta para <strong>+2 por dado</strong>.</li></ul>' +
      '<p><strong>Alternativa — Familiar:</strong> fornece <strong>+1 PM para gastar em aprimoramentos</strong> sempre que você lança uma magia de <em>transmutação</em> ou <em>veneno</em>.</p>' +
      '<p><em>Inventores com o poder Homúnculo podem substituir o tipo ajudante pela habilidade iniciante acima, a critério do mestre. Ative apenas o efeito correspondente.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+1 PV/dado em venenos)',
        description: 'Seus venenos causam perda de +1 PV por dado.',
        changes: []
      },
      {
        label: 'Veterano (+1 PV/dado, 1 PM: 1d12 veneno)',
        description: 'Como Iniciante; 1×/rodada 1 PM ao atacar para causar 1d12 PV por veneno se acertar.',
        changes: []
      },
      {
        label: 'Mestre (+2 PV/dado, 1 PM: 1d12 veneno)',
        description: 'Seus venenos causam +2 PV por dado; mantém o ataque venenoso de 1 PM.',
        changes: []
      }
    ],
    extraEffects: [
      {
        label: 'Familiar (+1 PM aprim. transmutação/veneno)',
        description: 'Efeito situacional: +1 PM em aprimoramentos ao lançar magias de transmutação ou veneno.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: "Parceiro: Kill'bone",
    kind: 'Parceiro',
    page: 194,
    img: PA('espinhos.webp'),
    extraTags: ['Animal', 'Perseguidor', 'Kill’bone'],
    description:
      '<p><strong>Criatura:</strong> Kill’bone (ND 1/2, <em>Ameaças de Arton</em>, p. 194) — <em>Tipo: Especial (perseguidor).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <em>faro</em> e, uma vez por rodada, <strong>+1d6</strong> em uma rolagem de dano corpo a corpo (dobrado contra finntroll e trolls).</li>' +
        '<li><strong>Veterano:</strong> o bônus em rolagens de dano muda para <strong>+1d8</strong> e você recebe <strong>+2 em testes de perícia contra finntroll e trolls</strong>.</li>' +
        '<li><strong>Mestre:</strong> o bônus em rolagens de dano muda para <strong>+1d10</strong> e você <strong>não pode ser flanqueado</strong>.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (faro, +1d6 dano / 2× trolls)',
        description: 'Faro e 1×/rodada +1d6 em dano corpo a corpo (dobrado contra finntroll e trolls).',
        changes: []
      },
      {
        label: 'Veterano (faro, +1d8 dano, +2 vs trolls)',
        description: 'Faro, +1d8 em dano corpo a corpo (2× vs finntroll/trolls) e +2 em perícias contra eles.',
        changes: []
      },
      {
        label: 'Mestre (faro, +1d10 dano, imune flanco)',
        description: 'Como Veterano, com +1d10 de dano e você não pode ser flanqueado.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Ko-Kabuto',
    kind: 'Parceiro',
    page: 155,
    img: PA('pincas.webp'),
    extraTags: ['Animal', 'Guardião', 'Montaria', 'Pequena', 'Tamu-ra', 'Kabuto', 'Ko-Kabuto'],
    description:
      '<p><strong>Criatura:</strong> Ko-Kabuto (ND 1, <em>Ameaças de Arton</em>, p. 155) — <em>Tipo: Especial (guardião) ou Montaria (Pequena).</em></p>' +
      '<p><strong>Parceiro Especial (Guardião):</strong></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <em>visão na penumbra</em> e <strong>+1 na Defesa</strong>.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você recebe <strong>+1d8</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Mestre:</strong> o bônus na Defesa muda para <strong>+2</strong> e o bônus em rolagens de dano muda para <strong>+1d10</strong>.</li></ul>' +
      '<p><strong>Alternativa — Montaria (Pequena):</strong> adequada a criaturas Minúsculas, com as estatísticas de um <em>dai-kabuto</em> (p. 155).</p>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (visão na penumbra, +1 Defesa)',
        description: 'Visão na penumbra e +1 na Defesa.',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ]
      },
      {
        label: 'Veterano (+1 Defesa, +1d8 dano)',
        description: 'Visão na penumbra, +1 na Defesa e 1×/rodada +1d8 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ]
      },
      {
        label: 'Mestre (+2 Defesa, +1d10 dano)',
        description: 'Visão na penumbra, +2 na Defesa e 1×/rodada +1d10 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      }
    ],
    extraEffects: [
      {
        label: 'Montaria Pequena (estatísticas de dai-kabuto)',
        description: 'Adequada a criaturas Minúsculas; deslocamento 9m (veja Montaria: Dai-Kabuto).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Kobold',
    kind: 'Parceiro',
    page: 181,
    img: PA('taticas-alcateia.webp'),
    extraTags: ['Monstro', 'Combatente', 'Kobold'],
    description:
      '<p><strong>Criatura:</strong> Kobold (ND 1/2, <em>Ameaças de Arton</em>, p. 181) — <em>Tipo: Especial (combatente).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <strong>+1 em testes de ataque e rolagens de dano</strong> contra inimigos que esteja flanqueando (para um total de +3 de ataque).</li>' +
        '<li><strong>Veterano:</strong> os bônus acima aumentam para <strong>+2</strong> (para um total de +4 de ataque).</li>' +
        '<li><strong>Mestre:</strong> você pode <strong>flanquear mesmo criaturas que não podem ser flanqueadas</strong>.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+1 ataque/dano ao flanquear)',
        description: 'Efeito situacional: +1 em ataque e dano contra inimigos flanqueados.',
        changes: []
      },
      {
        label: 'Veterano (+2 ataque/dano ao flanquear)',
        description: 'Efeito situacional: +2 em ataque e dano contra inimigos flanqueados.',
        changes: []
      },
      {
        label: 'Mestre (+2 flanco, flanqueia imunes)',
        description: 'Efeito situacional: +2 em ataque/dano ao flanquear e flanqueia criaturas imunes.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Malafex',
    kind: 'Parceiro',
    page: 197,
    img: PA('percepcao-temporal.webp'),
    extraTags: ['Animal', 'Ajudante', 'Nimb', 'Malafex'],
    description:
      '<p><strong>Criatura:</strong> Malafex (ND 1/2, <em>Ameaças de Arton</em>, p. 197) — <em>Tipo: Especial (ajudante), apenas devotos de Nimb.</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você pode usar <em>Sorte dos Loucos</em>. Se já tiver esse poder, a perda de PM é reduzida para <strong>1d4</strong>.</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Sorte dos Loucos</em> em aliados voluntários em alcance curto (caso falhe, o aliado perde os PM).</li>' +
        '<li><strong>Mestre:</strong> quando um inimigo em alcance curto faz um teste, você pode gastar <strong>2 PM</strong> para forçá-lo a rolar novamente o dado. Se ainda assim ele passar, você perde 1d6 PM (ou 1d4 se tiver <em>Sorte dos Loucos</em>).</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (Sorte dos Loucos, perda 1d4)',
        description: 'Pode usar Sorte dos Loucos (ou reduz perda para 1d4 PM se já possuir).',
        changes: []
      },
      {
        label: 'Veterano (Sorte dos Loucos em aliados)',
        description: 'Como Iniciante, e pode usar Sorte dos Loucos em aliados voluntários em alcance curto.',
        changes: []
      },
      {
        label: 'Mestre (2 PM: inimigo rerrola teste)',
        description: 'Como Veterano; 2 PM força inimigo em alcance curto a rerrolar teste (perde 1d6/1d4 PM se passar).',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Pantera',
    kind: 'Parceiro',
    page: 218,
    img: PA('ataque-furtivo.webp'),
    extraTags: ['Animal', 'Assassino', 'Grande Felino', 'Pantera'],
    description:
      '<p><strong>Criatura:</strong> Pantera (ND 2, <em>Ameaças de Arton</em>, p. 218) — <em>Tipo: Especial (assassino).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> uma vez por rodada, quando causa dano com um ataque corpo a corpo, você pode deixar o alvo <em>sangrando</em>.</li>' +
        '<li><strong>Veterano:</strong> a CD dos testes para remover um sangramento que você provoca aumenta em <strong>+2</strong>.</li>' +
        '<li><strong>Mestre:</strong> os sangramentos que você provoca exigem <strong>dois sucessos</strong> em testes para serem removidos.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (sangrar corpo a corpo)',
        description: '1×/rodada, ao causar dano corpo a corpo, pode deixar o alvo sangrando.',
        changes: []
      },
      {
        label: 'Veterano (+2 CD sangramento)',
        description: 'Como Iniciante, e +2 na CD para remover sangramentos que você provoca.',
        changes: []
      },
      {
        label: 'Mestre (2 sucessos para estancar)',
        description: 'Como Veterano, e sangramentos provocados exigem 2 sucessos para serem removidos.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Perdigueiro Troll',
    kind: 'Parceiro',
    page: 343,
    img: PA('agarrar.webp'),
    extraTags: ['Animal', 'Perseguidor', 'Vegetal', 'Perdigueiro Troll'],
    description:
      '<p><strong>Criatura:</strong> Perdigueiro Troll (ND 1, <em>Ameaças de Arton</em>, p. 343) — <em>Tipo: Especial (perseguidor).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <strong>+2 em Percepção e Sobrevivência</strong>.</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+2 em testes para agarrar e derrubar</strong>, e pode manter uma criatura Grande ou menor agarrada sem ocupar uma mão.</li>' +
        '<li><strong>Mestre:</strong> muda os bônus para <strong>+5</strong> e, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode usar a manobra <em>agarrar</em> como uma reação.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+2 Percepção/Sobrevivência)',
        description: '+2 em Percepção e Sobrevivência.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (+2 Perc/Sobr, +2 agarrar/derrubar)',
        description: '+2 em Percepção, Sobrevivência, agarrar e derrubar; mantém criatura Grande ou menor agarrada sem ocupar mão.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (+5 Perc/Sobr/manobras, agarrar reação)',
        description: '+5 em Percepção, Sobrevivência, agarrar e derrubar; 1×/rodada agarra como reação ao acertar ataque corpo a corpo.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '5' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '5' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Tentacute',
    kind: 'Parceiro',
    page: 195,
    img: PA('visao-ampla.webp'),
    extraTags: ['Animal', 'Vigilante', 'Familiar', 'Tentacute'],
    description:
      '<p><strong>Criatura:</strong> Tentacute (ND 1/2, <em>Ameaças de Arton</em>, p. 195) — <em>Tipo: Especial (vigilante) ou Familiar.</em></p>' +
      '<p><strong>Parceiro Especial (Vigilante):</strong></p>' +
      '<ul><li><strong>Iniciante:</strong> você recebe <strong>+2 em Percepção</strong> e, quando faz um teste de Ladinagem para <em>punga</em>, pode rolar dois dados e usar o melhor resultado.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você pode gastar uma ação de movimento e <strong>1 PM</strong> para fazer um teste de Ladinagem para <em>punga</em> contra um alvo em <strong>alcance curto</strong> que possa ser alcançado pelo tentacute.</li>' +
        '<li><strong>Mestre:</strong> o bônus em Percepção se torna <strong>+4</strong> e o alcance da <em>punga</em> muda para <strong>médio</strong>.</li></ul>' +
      '<p><strong>Alternativa — Familiar:</strong> uma vez por rodada, pode ser usado para sacar ou guardar um item, ou pegar um item solto Pequeno ou menor (1 espaço ou menos) em alcance curto que ele consiga alcançar.</p>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (+2 Percepção, vantagem em punga)',
        description: '+2 em Percepção e rola 2 dados em testes de Ladinagem para punga.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (+2 Percepção, punga alcance curto)',
        description: 'Como Iniciante; ação de movimento e 1 PM faz punga em alcance curto.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (+4 Percepção, punga alcance médio)',
        description: '+4 em Percepção, vantagem em punga e punga em alcance médio (1 PM).',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '4' }
        ]
      }
    ],
    extraEffects: [
      {
        label: 'Familiar (sacar/guardar/pegar item curto)',
        description: '1×/rodada, saca/guarda um item ou pega item solto de até 1 espaço em alcance curto.',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Parceiro: Verilêmur',
    kind: 'Parceiro',
    page: 197,
    img: PA('resistencia-magia.webp'),
    extraTags: ['Animal', 'Vigilante', 'Khalmyr', 'Verilêmur'],
    description:
      '<p><strong>Criatura:</strong> Verilêmur (ND 1/2, <em>Ameaças de Arton</em>, p. 197) — <em>Tipo: Especial (vigilante), apenas devotos de Khalmyr.</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você pode lançar a magia <em>Círculo da Justiça</em> (atributo-chave Sabedoria); se aprender essa magia, seu custo diminui em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Veterano:</strong> quando falha em um teste de resistência contra uma magia, você pode gastar <strong>2 PM</strong> para rolar novamente esse teste (apenas uma vez por teste).</li>' +
        '<li><strong>Mestre:</strong> a CD para resistir à sua magia <em>Círculo da Justiça</em> aumenta em <strong>+5</strong>.</li></ul>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (Círculo da Justiça, –1 PM)',
        description: 'Pode lançar Círculo da Justiça (Sab); –1 PM se aprendida.',
        changes: []
      },
      {
        label: 'Veterano (2 PM: rerrola resistência magia)',
        description: 'Como Iniciante; 2 PM para rerrolar resistência contra magia (1×/teste).',
        changes: []
      },
      {
        label: 'Mestre (+5 CD Círculo da Justiça)',
        description: 'Como Veterano, e +5 na CD de Círculo da Justiça.',
        changes: []
      }
    ]
  }),

  // =========================================================================
  // MONTARIAS (41)
  // =========================================================================
  makePartnerEntry({
    name: 'Montaria: Baleote',
    kind: 'Montaria',
    page: 211,
    img: PA('asas.webp'),
    extraTags: ['Animal', 'Grande', 'Voadora', 'Vectora', 'Baleote'],
    description:
      '<p><strong>Criatura:</strong> Baleote (ND 3, <em>Ameaças de Arton</em>, p. 211) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> você pode gastar <strong>1 PM</strong> para causar <strong>2d6 pontos de dano de eletricidade</strong> em uma linha de 9m (um baleote iniciante é muito jovem para ser usado como montaria).</li>' +
        '<li><strong>Veterano:</strong> pode ser usado como montaria, mudando seu deslocamento para <strong>9m (voo 12m)</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento de voo muda para <strong>15m</strong> e você também pode gastar <strong>4 PM</strong> para causar <strong>6d6 pontos de dano de eletricidade</strong> em uma linha de 9m.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (1 PM: 2d6 eletricidade)',
        description: 'Muito jovem para cavalgar; 1 PM causa 2d6 de eletricidade em linha de 9m.',
        changes: []
      },
      {
        label: 'Veterano (9m, voo 12m)',
        description: 'Deslocamento 9m (voo 12m) e mantém descarga elétrica de 1 PM (2d6).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (9m, voo 15m, 4 PM: 6d6)',
        description: 'Deslocamento 9m (voo 15m); também 4 PM para 6d6 de eletricidade em linha de 9m.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Brontotério',
    kind: 'Montaria',
    page: 219,
    img: PA('chifres.webp'),
    extraTags: ['Animal', 'Enorme', 'Galrasia', 'Brontotério'],
    description:
      '<p><strong>Criatura:</strong> Brontotério (ND 8, <em>Ameaças de Arton</em>, p. 219) — <em>Tipo: Montaria (Enorme).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>+1 na Defesa</strong>.</li>' +
        '<li><strong>Veterano:</strong> o bônus na Defesa muda para <strong>+2</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Mestre:</strong> você recebe <strong>redução de dano 5</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1 Defesa)',
        description: 'Deslocamento 12m e +1 na Defesa.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ]
      },
      {
        label: 'Veterano (12m, +2 Defesa, mov. extra)',
        description: 'Deslocamento 12m, +2 na Defesa e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (12m, +2 Defesa, mov. extra, RD 5)',
        description: 'Como Veterano, e recebe redução de dano 5.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Búfalo-de-Guerra',
    kind: 'Montaria',
    page: 297,
    img: PA('marrada.webp'),
    extraTags: ['Animal', 'Grande', 'Moreania', 'Búfalo-de-Guerra'],
    description:
      '<p><strong>Criatura:</strong> Búfalo-de-Guerra (ND 2, <em>Ameaças de Arton</em>, p. 297) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m</strong> e seu limite de carga aumenta em <strong>5 espaços</strong>. Uma vez por rodada, quando faz uma investida montada, você recebe <strong>+1d8</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>12m</strong> e ignora terreno difícil.</li>' +
        '<li><strong>Mestre:</strong> o bônus em rolagens de dano corpo a corpo muda para <strong>+2d8</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, +5 carga, +1d8 investida)',
        description: 'Deslocamento 9m, +5 espaços de carga e +1d8 em dano corpo a corpo na investida montada.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Veterano (12m, ignora terreno difícil)',
        description: 'Deslocamento 12m, ignora terreno difícil, +5 espaços de carga e +1d8 na investida.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, +2d8 dano, mov. extra)',
        description: 'Como Veterano, com +2d8 de dano corpo a corpo e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Bulette',
    kind: 'Montaria',
    page: 103,
    img: PA('engolir.webp'),
    extraTags: ['Monstro', 'Grande', 'Escavadora', 'Bulette'],
    description:
      '<p><strong>Criatura:</strong> Bulette (ND 7, <em>Ameaças de Arton</em>, p. 103) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m (escavação 6m)</strong> e, uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> o bônus em rolagens de dano muda para <strong>+1d10</strong>.</li>' +
        '<li><strong>Mestre:</strong> o deslocamento de escavação muda para <strong>12m</strong> e o bônus em rolagens de dano muda para <strong>+2d8</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, escavação 6m, +1d6 dano)',
        description: 'Deslocamento 9m (escavação 6m) e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.burrow.base', mode: 5, value: '6' }
        ]
      },
      {
        label: 'Veterano (9m, escavação 6m, +1d10 dano)',
        description: 'Deslocamento 9m (escavação 6m) e 1×/rodada +1d10 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.burrow.base', mode: 5, value: '6' }
        ]
      },
      {
        label: 'Mestre (9m, escavação 12m, +2d8 dano)',
        description: 'Deslocamento 9m (escavação 12m) e 1×/rodada +2d8 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.burrow.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Capivara',
    kind: 'Montaria',
    page: 211,
    img: PA('derrubar.webp'),
    extraTags: ['Animal', 'Média', 'Aquática', 'Capivara'],
    description:
      '<p><strong>Criatura:</strong> Capivara (ND 1, <em>Ameaças de Arton</em>, p. 211) — <em>Tipo: Montaria (Média).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m (natação 12m)</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Aparência Inofensiva</em> (se já possuir esse poder, a CD para resistir a ele aumenta em <strong>+2</strong>).</li>' +
        '<li><strong>Mestre:</strong> uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, natação 12m, mov. extra)',
        description: 'Deslocamento 9m (natação 12m) e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (Aparência Inofensiva)',
        description: 'Como Iniciante, e pode usar Aparência Inofensiva (+2 CD se já possuir).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (+1d6 dano corpo a corpo)',
        description: 'Como Veterano, e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Cavalo de Namalkah',
    kind: 'Montaria',
    page: 213,
    img: PA('cascos.webp'),
    extraTags: ['Animal', 'Grande', 'Namalkah', 'Cavalo de Namalkah'],
    description:
      '<p><strong>Criatura:</strong> Cavalo de Namalkah (ND 2, <em>Ameaças de Arton</em>, p. 213) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>15m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>18m</strong> e você recebe <strong>+2 em ataques corpo a corpo</strong>.</li>' +
        '<li><strong>Mestre:</strong> você recebe uma <strong>segunda ação de movimento extra</strong> por turno (apenas para se deslocar) e, uma vez por rodada, <strong>+2d6</strong> em uma rolagem de dano corpo a corpo.</li></ul>' +
      '<p><em>Esses cavalos raramente são encontrados à venda fora de Namalkah; conquistá-los exige provar-se digno em missão ou aventura.</em></p>',
    tiers: [
      {
        label: 'Iniciante (15m, mov. extra)',
        description: 'Deslocamento 15m e 1 ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      },
      {
        label: 'Veterano (18m, +2 ataque corpo a corpo)',
        description: 'Deslocamento 18m, 1 ação de movimento extra e +2 em ataques corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '18' }
        ]
      },
      {
        label: 'Mestre (18m, 2 mov. extra, +2d6 dano)',
        description: 'Como Veterano, com 2 ações de movimento extra e 1×/rodada +2d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '18' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Cavalo Esqueleto',
    kind: 'Montaria',
    page: 229,
    img: PA('ergam-se.webp'),
    extraTags: ['Morto-vivo', 'Grande', 'Cavalo Esqueleto'],
    description:
      '<p><strong>Criatura:</strong> Cavalo Esqueleto (ND 1, <em>Ameaças de Arton</em>, p. 229) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+2 em Intimidação</strong> e na CD de efeitos de medo.</li>' +
        '<li><strong>Mestre:</strong> você recebe uma <strong>segunda ação de movimento extra</strong> por turno (apenas para se deslocar) e o alcance de seus efeitos de medo aumenta em um passo (de curto para médio, de médio para longo).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, mov. extra)',
        description: 'Deslocamento 12m e 1 ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, +2 Intimidação/CD medo)',
        description: 'Deslocamento 12m, mov. extra, +2 em Intimidação e na CD de efeitos de medo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (12m, 2 mov. extra, +alcance medo)',
        description: 'Como Veterano, com 2 ações de movimento extra e alcance de medo +1 passo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Cavalo Glacial',
    kind: 'Montaria',
    page: 214,
    img: PA('cascos.webp'),
    extraTags: ['Animal', 'Grande', 'Aquática', 'Uivantes', 'Cavalo Glacial'],
    description:
      '<p><strong>Criatura:</strong> Cavalo Glacial (ND 2, <em>Ameaças de Arton</em>, p. 214) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m (natação 12m)</strong> e você recebe <strong>redução de frio 5</strong>.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, quando faz um ataque corpo a corpo, você pode gastar <strong>1 PM</strong>. Se acertar, causa <strong>+2d6 pontos de dano de frio</strong>.</li>' +
        '<li><strong>Mestre:</strong> muda a redução de frio para <strong>10</strong> e você recebe uma <strong>ação de movimento extra</strong> (apenas para se deslocar).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, natação 12m, red. frio 5)',
        description: 'Deslocamento 9m (natação 12m) e redução de frio 5.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (1 PM: +2d6 frio)',
        description: 'Como Iniciante; 1×/rodada 1 PM ao atacar corpo a corpo para +2d6 frio se acertar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (red. frio 10, mov. extra)',
        description: 'Deslocamento 9m (natação 12m), redução de frio 10, +2d6 frio por 1 PM e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Cocatriz-Real',
    kind: 'Montaria',
    page: 200,
    img: PA('olhar-petrificante.webp'),
    extraTags: ['Monstro', 'Grande', 'Cocatriz-Real'],
    description:
      '<p><strong>Criatura:</strong> Cocatriz-Real (ND 7, <em>Ameaças de Arton</em>, p. 200) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você ignora terreno difícil.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer com que a vítima fique <em>lenta</em> (Fort CD For evita).</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>12m (normal e de voo)</strong>. Entretanto, quando voa, você deve terminar seu movimento sobre o chão ou outra superfície firme.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, ignora terreno difícil)',
        description: 'Deslocamento 12m e ignora terreno difícil.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, deixar lenta)',
        description: 'Como Iniciante; 1×/rodada ao acertar corpo a corpo, vítima fica lenta (Fort CD For).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, voo 12m com pouso)',
        description: 'Como Veterano, mais deslocamento de voo 12m (deve pousar ao fim do movimento).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Corcel de Comando',
    kind: 'Montaria',
    page: 277,
    img: PA('comandar.webp'),
    extraTags: ['Construto', 'Grande', 'Puristas', 'Pilotagem', 'Corcel de Comando'],
    description:
      '<p><strong>Criatura:</strong> Corcel de Comando (ND 3, <em>Ameaças de Arton</em>, p. 277) — <em>Tipo: Montaria (Grande). Usa <strong>Pilotagem</strong> no lugar de Cavalgar.</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você ignora a penalidade por terreno difícil.</li>' +
        '<li><strong>Veterano:</strong> você pode lançar a magia <em>Campo de Força</em> (apenas o efeito básico). Se aprender essa magia, seu custo diminui em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Mestre:</strong> o alcance de suas habilidades baseadas em som (como <em>Músicas de bardo</em>) aumenta em um passo (de curto para médio e de médio para longo).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, ignora terreno difícil)',
        description: 'Deslocamento 12m e ignora terreno difícil (usa Pilotagem).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (Campo de Força, –1 PM)',
        description: 'Como Iniciante, e pode lançar Campo de Força básico (–1 PM se aprendida).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (alcance sonoro +1 passo)',
        description: 'Como Veterano, e alcance de habilidades baseadas em som aumenta em um passo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Corcel de Kally',
    kind: 'Montaria',
    page: 148,
    img: PA('sopro.webp'),
    extraTags: ['Monstro', 'Grande', 'Voadora', 'Dracônico', 'Kallyadranoch', 'Corcel de Kally'],
    description:
      '<p><strong>Criatura:</strong> Corcel de Kally (ND 2, <em>Ameaças de Arton</em>, p. 148) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e, uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> o bônus na rolagem de dano muda para <strong>+1d8</strong> e seu deslocamento muda para <strong>12m (normal e de voo)</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento normal e de voo muda para <strong>18m</strong> e, uma vez por rodada, você pode gastar <strong>2 PM</strong> para causar <strong>3d8 pontos de dano de fogo</strong> em todas as criaturas em um cone de 6m (Ref CD Car reduz à metade).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1d6 dano)',
        description: 'Deslocamento 12m e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, voo 12m, +1d8 dano)',
        description: 'Deslocamento 12m (voo 12m) e 1×/rodada +1d8 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (18m, voo 18m, sopro 3d8 fogo)',
        description: 'Deslocamento 18m (voo 18m), +1d8 dano e 2 PM para cone de 6m de 3d8 fogo (Ref CD Car).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '18' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '18' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Corcel do Deserto',
    kind: 'Montaria',
    page: 215,
    img: PA('cascos.webp'),
    extraTags: ['Monstro', 'Grande', 'Deserto', 'Corcel do Deserto'],
    description:
      '<p><strong>Criatura:</strong> Corcel do Deserto (ND 2, <em>Ameaças de Arton</em>, p. 215) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você ignora terreno difícil natural.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você pode gastar <strong>1 PM</strong> para causar <strong>2d6 pontos de dano de impacto</strong> em uma criatura adjacente.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>15m</strong> e você recebe <strong>+5 em testes para resistir a efeitos de clima, calor e frio</strong> (<em>Tormenta20</em>, p. 267).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, ignora terreno difícil natural)',
        description: 'Deslocamento 12m e ignora terreno difícil natural.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, 1 PM: 2d6 impacto)',
        description: 'Como Iniciante; 1×/rodada 1 PM causa 2d6 de impacto em criatura adjacente.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (15m, +5 clima/calor/frio)',
        description: 'Deslocamento 15m, ignora terreno difícil natural, 1 PM: 2d6 impacto e +5 contra clima/calor/frio.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Dai-Kabuto',
    kind: 'Montaria',
    page: 155,
    img: PA('pincas.webp'),
    extraTags: ['Animal', 'Grande', 'Voadora', 'Tamu-ra', 'Kabuto', 'Dai-Kabuto'],
    description:
      '<p><strong>Criatura:</strong> Dai-Kabuto (ND 4, <em>Ameaças de Arton</em>, p. 155) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m</strong> e você recebe <strong>+2 em testes de agarrar e derrubar</strong> e uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>deslocamento de voo 6m</strong>.</li>' +
        '<li><strong>Mestre:</strong> o bônus em agarrar se aplica a <strong>todas as manobras</strong> e você recebe <strong>+2 na Defesa</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, +2 agarrar/derrubar, mov. extra)',
        description: 'Deslocamento 9m, +2 em agarrar e derrubar e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Veterano (9m, voo 6m)',
        description: 'Como Iniciante, mais deslocamento de voo 6m.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '6' }
        ]
      },
      {
        label: 'Mestre (9m, voo 6m, +2 manobras, +2 Defesa)',
        description: 'Como Veterano; +2 aplica-se a todas as manobras e +2 na Defesa.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '6' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Deinonico',
    kind: 'Montaria',
    page: 244,
    img: PA('garras.webp'),
    extraTags: ['Animal', 'Média', 'Galrasia', 'Deinonico'],
    description:
      '<p><strong>Criatura:</strong> Deinonico (ND 4, <em>Ameaças de Arton</em>, p. 244) — <em>Tipo: Montaria (Média).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e sua margem de ameaça com armas corpo a corpo aumenta em <strong>+1</strong>.</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+5 em testes de Atletismo para saltar</strong> e uma <strong>ação de movimento adicional</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>15m</strong> e o bônus na margem de ameaça aumenta para <strong>+2</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1 margem corpo a corpo)',
        description: 'Deslocamento 12m e +1 margem de ameaça com armas corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, +5 saltar, mov. extra)',
        description: 'Como Iniciante, +5 em Atletismo para saltar e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (15m, +2 margem, +5 saltar, mov. extra)',
        description: 'Deslocamento 15m, +2 margem de ameaça corpo a corpo, +5 para saltar e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Dragão Jovem',
    kind: 'Montaria',
    page: 67,
    img: ICONS.dragoes,
    extraTags: ['Dragão', 'Grande', 'Voadora', 'Dragão Jovem'],
    description:
      '<p><strong>Criatura:</strong> Dragão Jovem (ND 7, <em>Ameaças de Arton</em>, p. 67) — <em>Tipo: Montaria (Grande). Conta como <strong>dois parceiros</strong> para o limite (ou um com o poder Coração de Dragão).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m (normal e de voo)</strong> e, uma vez por rodada, você pode gastar <strong>1 PM</strong> para causar <strong>2d6 pontos de dano</strong> da energia do dragão em uma criatura em alcance médio.</li>' +
        '<li><strong>Veterano:</strong> você recebe também uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar) e pode gastar <strong>2 PM</strong> para causar <strong>4d6 pontos de dano</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>18m</strong> e você pode gastar <strong>5 PM</strong> e uma ação de movimento para usar a habilidade <em>Sopro</em> (de acordo com o dragão jovem).</li></ul>' +
      '<p><em>Dragões jovens não podem ser escolhidos simplesmente com o poder Parceiro; conquistar um exige aprovação em jogo e respeito mútuo.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, voo 12m, 1 PM: 2d6)',
        description: 'Deslocamento 12m (voo 12m); 1×/rodada 1 PM causa 2d6 de dano da energia em alcance médio.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, voo 12m, mov. extra, 2 PM: 4d6)',
        description: 'Como Iniciante, mais ação de movimento extra e 2 PM para 4d6 de dano.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (18m, voo 18m, 5 PM: Sopro)',
        description: 'Deslocamento 18m (voo 18m), mov. extra e 5 PM + mov. para usar Sopro do dragão.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '18' },
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '18' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Dromedário',
    kind: 'Montaria',
    page: 215,
    img: PA('cascos.webp'),
    extraTags: ['Animal', 'Grande', 'Deserto', 'Dromedário'],
    description:
      '<p><strong>Criatura:</strong> Dromedário (ND 1, <em>Ameaças de Arton</em>, p. 215) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e ignora terreno difícil natural em desertos e terrenos similares.</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+2 em Percepção e Sobrevivência</strong> (dobrado em desertos) e, uma vez por rodada, pode gastar <strong>1 PM</strong> para causar <strong>1d4+3 pontos de dano de impacto</strong> em uma criatura em alcance curto.</li>' +
        '<li><strong>Mestre:</strong> você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar) e <strong>+5 em testes para resistir a efeitos de clima</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, ignora terreno desértico)',
        description: 'Deslocamento 12m e ignora terreno difícil natural em desertos.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (+2 Perc/Sobr, 1 PM: 1d4+3)',
        description: 'Deslocamento 12m, +2 em Percepção e Sobrevivência (dobrado em desertos) e cusparada de 1 PM (1d4+3 impacto).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (mov. extra, +5 clima)',
        description: 'Como Veterano, mais ação de movimento extra e +5 contra efeitos de clima.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Elefante',
    kind: 'Montaria',
    page: 216,
    img: PA('varrer.webp'),
    extraTags: ['Animal', 'Enorme', 'Savana', 'Elefante'],
    description:
      '<p><strong>Criatura:</strong> Elefante (ND 7, <em>Ameaças de Arton</em>, p. 216) — <em>Tipo: Montaria (Enorme).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e ignora terreno difícil.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você pode sacar um item ou pegar um objeto solto em alcance de <strong>4,5m</strong> como ação livre.</li>' +
        '<li><strong>Mestre:</strong> você recebe <strong>+5 em testes de manobra para atropelar</strong> e, uma vez por rodada, se vencer o teste para atropelar uma criatura, pode pagar <strong>1 PM</strong> para fazer um ataque contra ela.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, ignora terreno difícil)',
        description: 'Deslocamento 12m e ignora terreno difícil.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (pegar/sacar item 4,5m livre)',
        description: 'Como Iniciante; 1×/rodada saca ou pega objeto solto a até 4,5m como ação livre.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (+5 atropelar, 1 PM ataque extra)',
        description: 'Como Veterano; +5 em atropelar e 1 PM para atacar criatura atropelada.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Galhada Fêmea',
    kind: 'Montaria',
    page: 246,
    img: PA('voz-da-natureza.webp'),
    extraTags: ['Construto', 'Grande', 'Vegetal', 'Allihanna', 'Galhada'],
    description:
      '<p><strong>Criatura:</strong> Galhada Fêmea (ND 2, <em>Ameaças de Arton</em>, p. 246) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você pode gastar uma ação padrão e <strong>1 PM</strong> para curar <strong>1d8+1 PV</strong>.</li>' +
        '<li><strong>Veterano:</strong> você também pode gastar uma ação padrão e <strong>3 PM</strong> para curar <strong>3d8+3 PV</strong> ou remover uma condição de doença, fadiga, paralisia ou veneno que o esteja afetando.</li>' +
        '<li><strong>Mestre:</strong> você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar) e pode também gastar uma ação padrão e <strong>5 PM</strong> para curar <strong>6d8+6 PV</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, 1 PM: curar 1d8+1)',
        description: 'Deslocamento 12m; ação padrão e 1 PM cura 1d8+1 PV.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, 3 PM: 3d8+3 / purificar)',
        description: 'Como Iniciante; 3 PM cura 3d8+3 PV ou remove doença/fadiga/paralisia/veneno.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, mov. extra, 5 PM: 6d8+6)',
        description: 'Como Veterano, mais ação de movimento extra e 5 PM para curar 6d8+6 PV.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Galhada Macho',
    kind: 'Montaria',
    page: 246,
    img: PA('chifres.webp'),
    extraTags: ['Construto', 'Grande', 'Vegetal', 'Allihanna', 'Galhada'],
    description:
      '<p><strong>Criatura:</strong> Galhada Macho (ND 2, <em>Ameaças de Arton</em>, p. 246) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>+2 em Sobrevivência</strong>.</li>' +
        '<li><strong>Veterano:</strong> seus ataques corpo a corpo são considerados mágicos e, uma vez por turno, você recebe <strong>+1d8</strong> em uma rolagem de dano corpo a corpo (dobrado contra mortos-vivos).</li>' +
        '<li><strong>Mestre:</strong> o bônus em rolagens de dano muda para <strong>+1d10</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +2 Sobrevivência)',
        description: 'Deslocamento 12m e +2 em Sobrevivência.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (ataques mágicos, +1d8 / 2× mortos-vivos)',
        description: 'Como Iniciante; ataques corpo a corpo mágicos e 1×/turno +1d8 de dano (dobrado vs mortos-vivos).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (+1d10 / 2× mortos-vivos, mov. extra)',
        description: 'Como Veterano, com +1d10 de dano e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Gorlogg',
    kind: 'Montaria',
    page: 217,
    img: PA('mordida.webp'),
    extraTags: ['Animal', 'Grande', 'Galrasia', 'Gorlogg'],
    description:
      '<p><strong>Criatura:</strong> Gorlogg / Gorlogg Alfa (ND 1 / ND 5, <em>Ameaças de Arton</em>, p. 217) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e, uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> o bônus em rolagens de dano corpo a corpo muda para <strong>+1d10</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>15m</strong> e o bônus em rolagens de dano corpo a corpo muda para <strong>+2d8</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Um gorlogg alfa fornece exatamente os mesmos benefícios de parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1d6 dano)',
        description: 'Deslocamento 12m e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, +1d10 dano)',
        description: 'Deslocamento 12m e 1×/rodada +1d10 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (15m, +2d8 dano)',
        description: 'Deslocamento 15m e 1×/rodada +2d8 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Hienodonte',
    kind: 'Montaria',
    page: 120,
    img: PA('derrubar.webp'),
    extraTags: ['Animal', 'Grande', 'Galrasia', 'Hienodonte'],
    description:
      '<p><strong>Criatura:</strong> Hienodonte (ND 3, <em>Ameaças de Arton</em>, p. 120) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Oportunismo</em>. Se possuir esse poder, seu custo diminui em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Mestre:</strong> quando acerta um ataque corpo a corpo, você pode fazer a manobra <em>derrubar</em> como uma ação livre.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, mov. extra)',
        description: 'Deslocamento 12m e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (Oportunismo)',
        description: 'Como Iniciante, e pode usar Oportunismo (ou –1 PM se já possuir).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (derrubar livre)',
        description: 'Como Veterano; ao acertar ataque corpo a corpo pode derrubar como ação livre.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Hippossauro',
    kind: 'Montaria',
    page: 298,
    img: PA('bote.webp'),
    extraTags: ['Animal', 'Grande', 'Moreania', 'Hipossauro', 'Hippossauro'],
    description:
      '<p><strong>Criatura:</strong> Hipossauro / Hippossauro (ND 3, <em>Ameaças de Arton</em>, p. 297–298) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>+2 em Diplomacia</strong> (macho) ou <strong>+2 em Furtividade</strong> (fêmea).</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>15m</strong> e, uma vez por rodada, você recebe <strong>+1d8</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Mestre:</strong> muda o bônus na perícia para <strong>+4</strong> e você recebe uma <strong>ação de movimento extra</strong> (apenas para se deslocar).</li></ul>' +
      '<p><em>Regras de montaria: ative o efeito do patamar atual (e o bônus de Diplomacia para macho OU Furtividade para fêmea).</em></p>',
    tiers: [
      {
        label: 'Iniciante — Macho (12m, +2 Diplomacia)',
        description: 'Deslocamento 12m e +2 em Diplomacia (macho).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Iniciante — Fêmea (12m, +2 Furtividade)',
        description: 'Deslocamento 12m e +2 em Furtividade (fêmea).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano — Macho (15m, +2 Dipl, +1d8 dano)',
        description: 'Deslocamento 15m, +2 Diplomacia e 1×/rodada +1d8 dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano — Fêmea (15m, +2 Furt, +1d8 dano)',
        description: 'Deslocamento 15m, +2 Furtividade e 1×/rodada +1d8 dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre — Macho (15m, +4 Dipl, +1d8, mov. extra)',
        description: 'Deslocamento 15m, +4 Diplomacia, +1d8 dano e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '4' }
        ]
      },
      {
        label: 'Mestre — Fêmea (15m, +4 Furt, +1d8, mov. extra)',
        description: 'Deslocamento 15m, +4 Furtividade, +1d8 dano e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '4' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Leão',
    kind: 'Montaria',
    page: 218,
    img: PA('bote.webp'),
    extraTags: ['Animal', 'Grande', 'Grande Felino', 'Leão'],
    description:
      '<p><strong>Criatura:</strong> Leão (ND 2, <em>Ameaças de Arton</em>, p. 218) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e, uma vez por rodada, você recebe <strong>+1d6</strong> em rolagens de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> quando faz uma investida, o bônus em rolagens de dano corpo a corpo <strong>dobra</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>15m</strong> e o bônus em rolagens de dano corpo a corpo muda para <strong>+1d10</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1d6 dano)',
        description: 'Deslocamento 12m e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, +1d6 / dobra investida)',
        description: 'Deslocamento 12m e bônus de dano dobra em investida.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (15m, +1d10 / dobra investida)',
        description: 'Deslocamento 15m e +1d10 em dano corpo a corpo (dobra em investida).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Mamute',
    kind: 'Montaria',
    page: 351,
    img: PA('varrer.webp'),
    extraTags: ['Animal', 'Enorme', 'Uivantes', 'Mamute'],
    description:
      '<p><strong>Criatura:</strong> Mamute (ND 8, <em>Ameaças de Arton</em>, p. 350–351) — <em>Tipo: Montaria (Enorme). Fornece os mesmos benefícios de um elefante (p. 216).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e ignora terreno difícil.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você pode sacar um item ou pegar um objeto solto em alcance de <strong>4,5m</strong> como ação livre.</li>' +
        '<li><strong>Mestre:</strong> você recebe <strong>+5 em testes de manobra para atropelar</strong> e, uma vez por rodada, se vencer o teste para atropelar uma criatura, pode pagar <strong>1 PM</strong> para fazer um ataque contra ela.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, ignora terreno difícil)',
        description: 'Deslocamento 12m e ignora terreno difícil.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (pegar/sacar item 4,5m livre)',
        description: 'Como Iniciante; 1×/rodada saca ou pega objeto solto a até 4,5m como ação livre.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (+5 atropelar, 1 PM ataque extra)',
        description: 'Como Veterano; +5 em atropelar e 1 PM para atacar criatura atropelada.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Platan',
    kind: 'Montaria',
    page: 322,
    img: PA('gritador.webp'),
    extraTags: ['Animal', 'Média', 'Grande', 'Aquática', 'Platan'],
    description:
      '<p><strong>Criatura:</strong> Platan (ND 2, <em>Ameaças de Arton</em>, p. 322) — <em>Tipo: Montaria (listada como Médio na Tabela A-2 e Grande no texto, p. 322).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>natação 9m</strong> e você recebe uma <strong>ação de movimento extra</strong> (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você pode gastar <strong>1 PM</strong> para causar <strong>2d6 pontos de dano de impacto</strong> em uma criatura em alcance curto.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento de natação muda para <strong>15m</strong> e você pode também gastar <strong>4 PM</strong> para causar <strong>6d6 pontos de dano de impacto</strong> em uma criatura em alcance curto.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (natação 9m, mov. extra)',
        description: 'Deslocamento natação 9m e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Veterano (natação 9m, 1 PM: 2d6 impacto)',
        description: 'Como Iniciante; 1×/rodada 1 PM causa 2d6 de impacto em alcance curto.',
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Mestre (natação 15m, 4 PM: 6d6 impacto)',
        description: 'Natação 15m, mov. extra e 4 PM para 6d6 de impacto em alcance curto.',
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Rinoceronte',
    kind: 'Montaria',
    page: 219,
    img: PA('investida.webp'),
    extraTags: ['Animal', 'Grande', 'Savana', 'Rinoceronte'],
    description:
      '<p><strong>Criatura:</strong> Rinoceronte (ND 4, <em>Ameaças de Arton</em>, p. 219) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>+2 em testes de ataque quando faz investidas</strong>.</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Carga de Cavalaria</em>. Caso possua esse poder, o bônus no dano em investida aumenta em <strong>+1d8</strong>.</li>' +
        '<li><strong>Mestre:</strong> quando faz uma investida, você ignora <strong>10 pontos de redução de dano</strong> do alvo.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +2 ataque em investida)',
        description: 'Deslocamento 12m e +2 em testes de ataque ao fazer investidas.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (Carga de Cavalaria / +1d8)',
        description: 'Como Iniciante; pode usar Carga de Cavalaria (+1d8 dano se já possuir).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (ignora 10 RD em investida)',
        description: 'Como Veterano; em investidas ignora 10 pontos de RD do alvo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Rinoceronte Lanoso',
    kind: 'Montaria',
    page: 219,
    img: PA('investida.webp'),
    extraTags: ['Animal', 'Grande', 'Uivantes', 'Rinoceronte Lanoso'],
    description:
      '<p><strong>Criatura:</strong> Rinoceronte Lanoso (ND 6, <em>Ameaças de Arton</em>, p. 219) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>+2 em testes de ataque quando faz investidas</strong>.</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Carga de Cavalaria</em>. Se possuir esse poder, o bônus no dano em investida aumenta em <strong>+1d8</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento não é afetado por <strong>gelo ou neve</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +2 ataque em investida)',
        description: 'Deslocamento 12m e +2 em testes de ataque ao fazer investidas.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (Carga de Cavalaria / +1d8)',
        description: 'Como Iniciante; pode usar Carga de Cavalaria (+1d8 dano se já possuir).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (ignora gelo e neve)',
        description: 'Como Veterano; deslocamento não é afetado por gelo ou neve.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Sapo Atroz',
    kind: 'Montaria',
    page: 36,
    img: PA('engolir.webp'),
    extraTags: ['Monstro', 'Grande', 'Aquática', 'Sapo Atroz'],
    description:
      '<p><strong>Criatura:</strong> Sapo Atroz (ND 2, <em>Ameaças de Arton</em>, p. 36) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m (normal e de natação)</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar) e <strong>+5 em testes de Atletismo para saltar</strong>.</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+2 em testes para derrubar e desarmar</strong>.</li>' +
        '<li><strong>Mestre:</strong> muda o bônus de Atletismo para <strong>+10</strong> e, uma vez por rodada, você pode gastar <strong>1 PM</strong> para fazer uma manobra <em>desarmar</em> ou <em>derrubar</em> contra um alvo a até 3m.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, natação 9m, mov. extra, +5 saltar)',
        description: 'Deslocamento 9m (normal e natação), ação de movimento extra e +5 em Atletismo para saltar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Veterano (+2 derrubar/desarmar)',
        description: 'Como Iniciante, e +2 em testes para derrubar e desarmar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Mestre (+10 saltar, 1 PM desarmar/derrubar 3m)',
        description: 'Como Veterano; bônus de salto muda para +10 e 1 PM faz desarmar/derrubar até 3m.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Selako',
    kind: 'Montaria',
    page: 322,
    img: PA('dilacerar.webp'),
    extraTags: ['Animal', 'Grande', 'Aquática', 'Selako'],
    description:
      '<p><strong>Criatura:</strong> Selako (ND 2, <em>Ameaças de Arton</em>, p. 322) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>natação 15m</strong> e, uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> o bônus de dano aumenta para <strong>+2d6</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento de natação muda para <strong>18m</strong> e, quando você usa o bônus de dano do selako contra uma criatura, ela fica <em>sangrando</em>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (natação 15m, +1d6 dano)',
        description: 'Natação 15m e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '15' }
        ]
      },
      {
        label: 'Veterano (natação 15m, +2d6 dano)',
        description: 'Natação 15m e 1×/rodada +2d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '15' }
        ]
      },
      {
        label: 'Mestre (natação 18m, +2d6 + sangrando)',
        description: 'Natação 18m, +2d6 em dano corpo a corpo e deixa a vítima sangrando.',
        changes: [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '18' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Tatu-Montanha',
    kind: 'Montaria',
    page: 220,
    img: PA('cauda.webp'),
    extraTags: ['Monstro', 'Enorme', 'Aquática', 'Pântano', 'Tatu-Montanha'],
    description:
      '<p><strong>Criatura:</strong> Tatu-Montanha (ND 4, <em>Ameaças de Arton</em>, p. 220) — <em>Tipo: Montaria (Enorme).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m (normal e de natação)</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+1 na Defesa</strong> e <strong>redução de ácido 5</strong>.</li>' +
        '<li><strong>Mestre:</strong> muda o bônus na Defesa para <strong>+2</strong> e a redução de ácido para <strong>10</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, natação 9m, mov. extra)',
        description: 'Deslocamento 9m (normal e natação) e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Veterano (+1 Defesa, red. ácido 5)',
        description: 'Como Iniciante, mais +1 na Defesa e redução de ácido 5.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ]
      },
      {
        label: 'Mestre (+2 Defesa, red. ácido 10)',
        description: 'Como Iniciante, mais +2 na Defesa e redução de ácido 10.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Tigre',
    kind: 'Montaria',
    page: 218,
    img: PA('bote.webp'),
    extraTags: ['Animal', 'Grande', 'Grande Felino', 'Tamu-ra', 'Tigre'],
    description:
      '<p><strong>Criatura:</strong> Tigre (ND 3, <em>Ameaças de Arton</em>, p. 218) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>+5 em Iniciativa</strong>.</li>' +
        '<li><strong>Veterano:</strong> na primeira rodada de combate, você recebe <strong>+5 em testes de ataque e rolagens de dano com armas</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento muda para <strong>15m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +5 Iniciativa)',
        description: 'Deslocamento 12m e +5 em Iniciativa.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.inic.outros', mode: 2, value: '5' }
        ]
      },
      {
        label: 'Veterano (+5 ataque/dano 1ª rodada)',
        description: 'Como Iniciante, e +5 em ataque e dano com armas na primeira rodada de combate.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.inic.outros', mode: 2, value: '5' }
        ]
      },
      {
        label: 'Mestre (15m, +5 Iniciativa, mov. extra)',
        description: 'Deslocamento 15m, +5 Iniciativa, +5 ataque/dano 1ª rodada e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.pericias.inic.outros', mode: 2, value: '5' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Trobo',
    kind: 'Montaria',
    page: 221,
    img: GE('animal-comum.webp'),
    extraTags: ['Animal', 'Grande', 'Besta de Carga', 'Trobo'],
    description:
      '<p><strong>Criatura:</strong> Trobo (ND 1, <em>Ameaças de Arton</em>, p. 221) — <em>Tipo: Besta de Carga ou Montaria (Grande).</em></p>' +
      '<p><strong>Montaria (Grande):</strong></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar) e <strong>+1 em testes de resistência</strong>.</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>12m</strong> e o bônus em testes de resistência muda para <strong>+2</strong>.</li>' +
        '<li><strong>Mestre:</strong> o bônus em testes de resistência muda para <strong>+5</strong>.</li></ul>' +
      '<p><strong>Alternativa — Besta de Carga (p. 416):</strong> carrega <strong>10 / 15 / 20 espaços</strong> de itens (Iniciante / Veterano / Mestre).</p>' +
      '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, mov. extra, +1 resistências)',
        description: 'Deslocamento 9m, ação de movimento extra e +1 em Fortitude, Reflexos e Vontade.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '1' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '1' },
          { key: 'system.pericias.vont.outros', mode: 2, value: '1' }
        ]
      },
      {
        label: 'Veterano (12m, mov. extra, +2 resistências)',
        description: 'Deslocamento 12m, ação de movimento extra e +2 em Fortitude, Reflexos e Vontade.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '2' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (12m, mov. extra, +5 resistências)',
        description: 'Deslocamento 12m, ação de movimento extra e +5 em Fortitude, Reflexos e Vontade.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '5' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '5' },
          { key: 'system.pericias.vont.outros', mode: 2, value: '5' }
        ]
      }
    ],
    extraEffects: [
      {
        label: 'Besta de Carga (10 / 15 / 20 espaços)',
        description: 'Carrega 10 espaços (Iniciante), 15 espaços (Veterano) ou 20 espaços (Mestre).',
        changes: []
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Troll Montaria',
    kind: 'Montaria',
    page: 344,
    img: PA('dilacerar.webp'),
    extraTags: ['Monstro', 'Grande', 'Finntroll', 'Troll Montaria'],
    description:
      '<p><strong>Criatura:</strong> Troll Montaria (<em>Ameaças de Arton</em>, p. 344) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e, uma vez por rodada, você recebe <strong>+1d8</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> o bônus em rolagens aumenta para <strong>+1d10</strong> e você recebe <strong>+2 em testes para agarrar e derrubar</strong>.</li>' +
        '<li><strong>Mestre:</strong> o bônus em rolagens aumenta para <strong>+2d8</strong> e o bônus para agarrar e derrubar aumenta para <strong>+5</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1d8 dano)',
        description: 'Deslocamento 12m e 1×/rodada +1d8 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, +1d10, +2 agarrar/derrubar)',
        description: 'Deslocamento 12m, +1d10 dano corpo a corpo e +2 para agarrar e derrubar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, +2d8, +5 agarrar/derrubar)',
        description: 'Deslocamento 12m, +2d8 dano corpo a corpo e +5 para agarrar e derrubar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Tumarkhân',
    kind: 'Montaria',
    page: 222,
    img: PA('varrer.webp'),
    extraTags: ['Animal', 'Enorme', 'Khubar', 'Tumarkhân'],
    description:
      '<p><strong>Criatura:</strong> Tumarkhân (ND 4, <em>Ameaças de Arton</em>, p. 221–222) — <em>Tipo: Montaria (Enorme).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e seu limite de carga aumenta em <strong>5 espaços</strong>.</li>' +
        '<li><strong>Veterano:</strong> você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar) e, uma vez por rodada, recebe <strong>+1d8</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Mestre:</strong> o bônus no limite de carga muda para <strong>10 espaços</strong> e, quando faz um teste de Força ou de perícia baseada em Força, você pode gastar <strong>2 PM</strong> para rolar dois dados e usar o melhor resultado.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +5 carga)',
        description: 'Deslocamento 12m e limite de carga +5 espaços.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (mov. extra, +1d8 dano)',
        description: 'Como Iniciante, mais ação de movimento extra e 1×/rodada +1d8 dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (+10 carga, 2 PM: vantagem Força)',
        description: 'Como Veterano; carga +10 espaços e 2 PM para rolar 2 dados em testes de Força.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Tuntram',
    kind: 'Montaria',
    page: 249,
    img: PA('chifres.webp'),
    extraTags: ['Animal', 'Enorme', 'Galrasia', 'Tuntram'],
    description:
      '<p><strong>Criatura:</strong> Tuntram (ND 10, <em>Ameaças de Arton</em>, p. 249) — <em>Tipo: Montaria (Enorme).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m</strong> e você recebe <strong>+2 em testes de ataque para derrubar e empurrar</strong>.</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>cobertura leve contra ataques à distância</strong> e uma <strong>ação de movimento extra</strong> (apenas para se deslocar).</li>' +
        '<li><strong>Mestre:</strong> você recebe <strong>+2 em testes de ataque para atropelar</strong> e, quando faz essa manobra, seu oponente não tem a opção de sair do caminho (mas ainda pode resistir com um teste oposto). Quando atropela uma criatura, pode gastar <strong>1 PM</strong> para fazer um ataque extra contra ela.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, +2 derrubar/empurrar)',
        description: 'Deslocamento 9m e +2 em testes de ataque para derrubar e empurrar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Veterano (cobertura leve à dist., mov. extra)',
        description: 'Como Iniciante; cobertura leve contra ataques à distância e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      },
      {
        label: 'Mestre (+2 atropelar, 1 PM ataque extra)',
        description: 'Como Veterano; +2 atropelar (sem sair do caminho) e 1 PM para ataque extra ao atropelar.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Unicórnio',
    kind: 'Montaria',
    page: 227,
    img: PA('chifres.webp'),
    extraTags: ['Espírito', 'Grande', 'Unicórnio'],
    description:
      '<p><strong>Criatura:</strong> Unicórnio (ND 4, <em>Ameaças de Arton</em>, p. 227) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>15m</strong> e você pode lançar <em>Purificação</em>. Se aprender essa magia, seu custo é reduzido em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Mestre:</strong> cada dado de seus efeitos mágicos de cura aumenta em <strong>um passo</strong> (até o máximo de d12).</li></ul>' +
      '<p><em>Unicórnios só aceitam ser cavalgados por pessoas que considerem dignas (o mestre tem a palavra final).</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, mov. extra)',
        description: 'Deslocamento 12m e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (15m, Purificação –1 PM)',
        description: 'Deslocamento 15m, ação de movimento extra e pode lançar Purificação (–1 PM se aprendida).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      },
      {
        label: 'Mestre (15m, cura +1 passo até d12)',
        description: 'Como Veterano, e cada dado de seus efeitos mágicos de cura aumenta em um passo (máx. d12).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Urso das Cavernas',
    kind: 'Montaria',
    page: 224,
    img: PA('agarrar.webp'),
    extraTags: ['Animal', 'Enorme', 'Urso', 'Urso das Cavernas'],
    description:
      '<p><strong>Criatura:</strong> Urso das Cavernas (ND 8, <em>Ameaças de Arton</em>, p. 224) — <em>Tipo: Montaria (Enorme).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>redução de dano 2</strong>.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra <em>agarrar</em> como uma ação livre (sem ocupar a mão; apenas um inimigo agarrado dessa forma).</li>' +
        '<li><strong>Mestre:</strong> muda a redução de dano para <strong>5</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, RD 2)',
        description: 'Deslocamento 12m e redução de dano 2.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, RD 2, agarrar livre)',
        description: 'Como Iniciante; 1×/rodada agarra como ação livre ao acertar corpo a corpo (mão livre).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, RD 5, agarrar livre)',
        description: 'Como Veterano, e redução de dano aumenta para 5.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Urso das Neves',
    kind: 'Montaria',
    page: 355,
    img: PA('garras.webp'),
    extraTags: ['Animal', 'Grande', 'Aquática', 'Uivantes', 'Urso', 'Urso das Neves'],
    description:
      '<p><strong>Criatura:</strong> Urso das Neves (ND 5, <em>Ameaças de Arton</em>, p. 355) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe <strong>redução de frio 5</strong>.</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>12m (normal e de natação)</strong> e a redução de frio aumenta para <strong>10</strong>.</li>' +
        '<li><strong>Mestre:</strong> a redução de frio aumenta para <strong>20</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, red. frio 5)',
        description: 'Deslocamento 12m e redução de frio 5.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, natação 12m, red. frio 10)',
        description: 'Deslocamento 12m (normal e natação) e redução de frio 10.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, natação 12m, red. frio 20)',
        description: 'Deslocamento 12m (normal e natação) e redução de frio 20.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Urso Panda',
    kind: 'Montaria',
    page: 223,
    img: PA('derrubar.webp'),
    extraTags: ['Animal', 'Média', 'Tamu-ra', 'Urso', 'Urso Panda'],
    description:
      '<p><strong>Criatura:</strong> Urso Panda (ND 1, <em>Ameaças de Arton</em>, p. 223) — <em>Tipo: Montaria (Média).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>9m</strong> e você recebe <strong>+2 em Diplomacia</strong> e uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você pode usar <em>Rolamento Defensivo</em>. Caso possua esse poder, o custo para usá-lo diminui em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Mestre:</strong> você pode usar <em>Aparência Inofensiva</em>. Se possuir esse poder, a CD para resistir a ele aumenta em <strong>+2</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (9m, +2 Diplomacia, mov. extra)',
        description: 'Deslocamento 9m, +2 em Diplomacia e ação de movimento extra (deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Veterano (Rolamento Defensivo)',
        description: 'Como Iniciante, e pode usar Rolamento Defensivo (–1 PM se já possuir).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (Aparência Inofensiva)',
        description: 'Como Veterano, e pode usar Aparência Inofensiva (+2 CD se já possuir).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Urso Pardo',
    kind: 'Montaria',
    page: 223,
    img: PA('agarrar.webp'),
    extraTags: ['Animal', 'Grande', 'Urso', 'Urso Pardo'],
    description:
      '<p><strong>Criatura:</strong> Urso Pardo (ND 3, <em>Ameaças de Arton</em>, p. 223) — <em>Tipo: Montaria (Grande).</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e, uma vez por rodada, você recebe <strong>+1d6</strong> em uma rolagem de dano corpo a corpo.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra <em>agarrar</em> como uma ação livre (sem ocupar a mão; apenas um inimigo agarrado por vez).</li>' +
        '<li><strong>Mestre:</strong> muda o bônus em rolagens de dano corpo a corpo para <strong>+1d10</strong>.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, +1d6 dano)',
        description: 'Deslocamento 12m e 1×/rodada +1d6 em dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (12m, +1d6, agarrar livre)',
        description: 'Como Iniciante; 1×/rodada agarra como ação livre ao acertar corpo a corpo (mão livre).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Mestre (12m, +1d10, agarrar livre)',
        description: 'Como Veterano, e bônus de dano corpo a corpo muda para +1d10.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      }
    ]
  }),

  makePartnerEntry({
    name: 'Montaria: Warg',
    kind: 'Montaria',
    page: 225,
    img: PA('ataque-furtivo.webp'),
    extraTags: ['Monstro', 'Grande', 'Duyshidakk', 'Thwor', 'Warg'],
    description:
      '<p><strong>Criatura:</strong> Warg (ND 3, <em>Ameaças de Arton</em>, p. 225) — <em>Tipo: Montaria (Grande). Não causa penalidades em Furtividade por seu tamanho.</em></p>' +
      '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você recebe uma <strong>ação de movimento extra</strong> por turno (apenas para se deslocar).</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+2 em Furtividade</strong> e pode usar <em>Ataque Furtivo +2d6</em> (se já possuir, o dano se acumula).</li>' +
        '<li><strong>Mestre:</strong> uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra <em>derrubar</em> como uma ação livre.</li></ul>' +
      '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
    tiers: [
      {
        label: 'Iniciante (12m, mov. extra)',
        description: 'Deslocamento 12m (sem penalidade em Furtividade) e ação de movimento extra.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      {
        label: 'Veterano (+2 Furtividade, Ataque Furtivo +2d6)',
        description: 'Como Iniciante, +2 em Furtividade e Ataque Furtivo +2d6 (cumulativo).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ]
      },
      {
        label: 'Mestre (derrubar livre)',
        description: 'Como Veterano; 1×/rodada derruba como ação livre ao acertar corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ]
      }
    ]
  })
];

// =========================================================================
// Mapa bidirecional Actor -> Poder Standalone (Gate D20)
// Chaves incluem grafias exatas (como no livro/ator) e variantes normalizadas
// (minúsculas, sem acentos, apóstrofo reto) para lookup robusto em actors-shared.js.
// =========================================================================
function normKey(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
    .trim();
}

const RAW_ACTOR_MAP = {
  // Familiares
  'Aquin’ne': 'Familiar: Aquin’ne',
  "Aquin'ne": 'Familiar: Aquin’ne',
  'Chibi-Kabuto': 'Familiar: Chibi-Kabuto',
  'Dragão Filhote': 'Familiar: Dragão Filhote',
  'Estirge': 'Familiar: Estirge',
  'Pakk': 'Familiar: Pakk',
  'Stagh': 'Familiar: Stagh',
  'T’peel': 'Familiar: T’peel',
  "T'peel": 'Familiar: T’peel',
  'T’Peel': 'Familiar: T’peel',
  "T'Peel": 'Familiar: T’peel',
  'Terrier': 'Familiar: Terrier',

  // Parceiros (Besta de Carga + Especiais / Duais)
  'Besta de Carga': 'Parceiro: Besta de Carga',
  'Cavalo de Carga': 'Parceiro: Besta de Carga',
  'Asa-Assassina': 'Parceiro: Asa-Assassina',
  'Bogum': 'Parceiro: Bogum',
  'Cão de Kally': 'Parceiro: Cão de Kally',
  'Carcaju': 'Parceiro: Carcaju',
  'Cocatriz': 'Parceiro: Cocatriz',
  'Elemental do Veneno': 'Parceiro: Elemental do Veneno',
  'Elemental do Veneno Pequeno': 'Parceiro: Elemental do Veneno',
  'Elemental do Veneno Médio': 'Parceiro: Elemental do Veneno',
  'Escudeiro': 'Parceiro: Escudeiro',
  'Fofo': 'Parceiro: Fofo',
  'Gambá': 'Parceiro: Gambá',
  'Hiena': 'Parceiro: Hiena',
  'Hiena Rainha': 'Parceiro: Hiena',
  'Homúnculo': 'Parceiro: Homúnculo',
  'Kill’bone': 'Parceiro: Kill’bone',
  "Kill'bone": 'Parceiro: Kill’bone',
  'Kill’Bone': 'Parceiro: Kill’bone',
  "Kill'Bone": 'Parceiro: Kill’bone',
  'Ko-Kabuto': 'Parceiro: Ko-Kabuto',
  'Kobold': 'Parceiro: Kobold',
  'Malafex': 'Parceiro: Malafex',
  'Pantera': 'Parceiro: Pantera',
  'Perdigueiro Troll': 'Parceiro: Perdigueiro Troll',
  'Tentacute': 'Parceiro: Tentacute',
  'Verilêmur': 'Parceiro: Verilêmur',

  // Montarias
  'Baleote': 'Montaria: Baleote',
  'Brontotério': 'Montaria: Brontotério',
  'Búfalo-de-Guerra': 'Montaria: Búfalo-de-Guerra',
  'Bulette': 'Montaria: Bulette',
  'Capivara': 'Montaria: Capivara',
  'Cavalo de Namalkah': 'Montaria: Cavalo de Namalkah',
  'Cavalo Esqueleto': 'Montaria: Cavalo Esqueleto',
  'Cavalo Glacial': 'Montaria: Cavalo Glacial',
  'Cocatriz-Real': 'Montaria: Cocatriz-Real',
  'Corcel de Comando': 'Montaria: Corcel de Comando',
  'Corcel de Kally': 'Montaria: Corcel de Kally',
  'Corcel do Deserto': 'Montaria: Corcel do Deserto',
  'Dai-Kabuto': 'Montaria: Dai-Kabuto',
  'Deinonico': 'Montaria: Deinonico',
  'Dragão Jovem': 'Montaria: Dragão Jovem',
  'Dragão Jovem da Proteção': 'Montaria: Dragão Jovem',
  'Dragão Jovem do Ocaso': 'Montaria: Dragão Jovem',
  'Dromedário': 'Montaria: Dromedário',
  'Elefante': 'Montaria: Elefante',
  'Galhada Fêmea': 'Montaria: Galhada Fêmea',
  'Galhada Macho': 'Montaria: Galhada Macho',
  'Gorlogg': 'Montaria: Gorlogg',
  'Gorlogg Alfa': 'Montaria: Gorlogg',
  'Hienodonte': 'Montaria: Hienodonte',
  'Hipossauro': 'Montaria: Hipossauro',
  'Hippossauro': 'Montaria: Hipossauro',
  'Leão': 'Montaria: Leão',
  'Mamute': 'Montaria: Mamute',
  'Platan': 'Montaria: Platan',
  'Rinoceronte': 'Montaria: Rinoceronte',
  'Rinoceronte Lanoso': 'Montaria: Rinoceronte Lanoso',
  'Sapo Atroz': 'Montaria: Sapo Atroz',
  'Selako': 'Montaria: Selako',
  'Tatu-Montanha': 'Montaria: Tatu-Montanha',
  'Tigre': 'Montaria: Tigre',
  'Trobo': 'Montaria: Trobo',
  'Troll Montaria': 'Montaria: Troll Montaria',
  'Cavaleiro Finntroll': 'Montaria: Troll Montaria',
  'Tumarkhân': 'Montaria: Tumarkhân',
  'Tuntram': 'Montaria: Tuntram',
  'Unicórnio': 'Montaria: Unicórnio',
  'Urso das Cavernas': 'Montaria: Urso das Cavernas',
  'Urso das Neves': 'Montaria: Urso das Neves',
  'Urso Panda': 'Montaria: Urso Panda',
  'Urso Pardo': 'Montaria: Urso Pardo',
  'Warg': 'Montaria: Warg'
};

const PARTNER_ACTOR_MAP = {};
for (const [k, v] of Object.entries(RAW_ACTOR_MAP)) {
  PARTNER_ACTOR_MAP[k] = v;
  PARTNER_ACTOR_MAP[normKey(k)] = v;
}

items.PARTNER_ACTOR_MAP = PARTNER_ACTOR_MAP;

module.exports = items;
