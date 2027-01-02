#!/usr/bin/env node
/**
 * Poderes Concedidos (deuses menores), Parceiros/Montarias (Gate D20 com ActiveEffects)
 * e Truques Mercenários (p. 79) de PUB-GUIA-DE-NPCS.
 */

const { ICONS, safeIcon, makePowerEntry, buildActiveEffect } = require('./helpers');

function mkEff({ name, img, description, changes, disabled = true }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.concedido),
    disabled,
    transfer: true,
    origin: name,
    description,
    changes
  });
}

function buildPoderes() {
  const out = [];

  // =========================================================================
  // 4 PODERES CONCEDIDOS (Deuses Menores — PDF pp. 9, 19, 22, 25)
  // =========================================================================
  out.push(makePowerEntry({
    name: 'Investida Tempestade',
    tipo: 'geral',
    subtipo: 'concedido',
    page: 7,
    img: ICONS.trovao,
    execucao: 'free',
    custo: 2,
    folderPath: ['Geral', 'Concedidos'],
    tags: ['Poder Concedido', 'Benthos', 'Deus Menor'],
    rolls: [{ name: 'Dano de Eletricidade', key: 'dano0', type: 'dano', parts: [['2d8', 'eletricidade', '']], versatil: '', adaptavel: '' }],
    description: '<p><strong>Devotos de Benthos (Deus Menor).</strong></p><p>Quando faz uma investida, você pode gastar 2 PM para cobrir seu corpo com eletricidade. Se fizer isso, seu ataque causa <strong>+2d8 pontos de dano de eletricidade</strong>. Além disso, criaturas adjacentes ao caminho que você percorrer na investida sofrem <strong>2d8 pontos de dano de eletricidade</strong> e ficam <strong>ofuscadas</strong> por 1 rodada (Ref CD Sab reduz à metade e evita a condição).</p>'
  }));

  out.push(makePowerEntry({
    name: 'Liberdade Irrestrita',
    tipo: 'geral',
    subtipo: 'concedido',
    page: 17,
    img: ICONS.concedido,
    execucao: 'passive',
    custo: 0,
    folderPath: ['Geral', 'Concedidos'],
    tags: ['Poder Concedido', 'Gwen', 'Deus Menor'],
    description: '<p><strong>Devotos de Gwen (Deusa Menor).</strong></p><p>Você recebe <strong>+2 em testes de manobra para evitar ser agarrado</strong> e de resistência contra efeitos mentais, de medo, de metamorfose e de movimento. Além disso, se falhar num desses testes, pode rolá-lo novamente. Se ainda assim falhar, no início de cada um de seus turnos pode rolar esse teste novamente, como uma ação livre e com um bônus cumulativo de +2, até se libertar.</p>',
    effects: [
      mkEff({
        name: 'Liberdade Irrestrita (+2 em Resistências)',
        img: ICONS.concedido,
        disabled: true,
        description: 'Ative quando fizer testes de resistência contra efeitos mentais, de medo, metamorfose ou movimento.',
        changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Ginete Altivo',
    tipo: 'geral',
    subtipo: 'concedido',
    page: 20,
    img: ICONS.natureza,
    execucao: 'passive',
    custo: 0,
    folderPath: ['Geral', 'Concedidos'],
    tags: ['Poder Concedido', 'Hippion', 'Deus Menor', 'Montaria'],
    description: '<p><strong>Devotos de Hippion (Deus Menor).</strong></p><p>Enquanto está montado sobre um cavalo, você recebe <strong>+2 em testes de ataque e em Cavalgar</strong>. Além disso, você passa automaticamente em testes de Cavalgar para não cair do cavalo quando sofre dano e não sofre penalidades para atacar à distância ou lançar magias quando montado em cavalos. Este poder conta como o poder <em>Ginete</em> para efeitos de pré-requisitos de outras habilidades.</p>',
    effects: [
      mkEff({
        name: 'Ginete Altivo (Montado em Cavalo)',
        img: ICONS.natureza,
        disabled: true,
        description: 'Ative enquanto estiver montado sobre um cavalo (+2 em Cavalgar e ataques).',
        changes: [{ key: 'system.pericias.cava.outros', mode: 2, value: '2', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Salto Anurídeo',
    tipo: 'geral',
    subtipo: 'concedido',
    page: 23,
    img: ICONS.natureza,
    execucao: 'move',
    custo: 2,
    folderPath: ['Geral', 'Concedidos'],
    tags: ['Poder Concedido', 'Inghlblhpholtsgt', 'Deus Menor'],
    description: '<p><strong>Devotos de Inghlblhpholtsgt (Deus Menor).</strong></p><p>Você pode gastar uma ação de movimento e 2 PM para saltar <strong>9m em qualquer direção</strong>. Se terminar o salto em alcance corpo a corpo de uma criatura e atacá-la no mesmo turno, você recebe os benefícios e as penalidades de uma investida e sua arma causa <strong>um dado extra de dano</strong> do mesmo tipo durante esse ataque. Você pode aprender <em>Primor Atlético</em> como uma magia divina; se fizer isso, o custo dela diminui em –1 PM.</p>'
  }));

  // =========================================================================
  // 8 PARCEIROS / MONTARIAS (Gate D20 — ActiveEffects por nível)
  // =========================================================================
  out.push(makePowerEntry({
    name: 'Montaria: Hippion',
    page: 20,
    img: ICONS.natureza,
    folderPath: ['Geral', 'Geral', 'Montarias'],
    tags: ['Parceiro', 'Montaria', 'Mestre', 'Hippion'],
    description: '<p><strong>Parceiro Montaria (Grande, Mestre).</strong> Aceita ser montado apenas por personagens que julgue dignos e que tenham o poder <em>Ginete</em>.</p><ul><li><strong>Mestre:</strong> Seu deslocamento muda para <strong>24m</strong>, você recebe duas ações de movimento extras por turno (ambas apenas para se deslocar) e soma a Força de Hippion à sua (<strong>+10</strong>).</li></ul>',
    effects: [
      mkEff({
        name: 'Montaria: Hippion (Mestre)',
        img: ICONS.natureza,
        description: '+10 em Força enquanto montado em Hippion (deslocamento 24m + 2 ações de movimento para deslocar).',
        changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: '10', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Mestre Luriel',
    page: 37,
    img: ICONS.magia,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Mestre', 'Mestre Luriel'],
    description: '<p><strong>Parceiro Mestre.</strong> Fornece <strong>+2 em todos os testes de perícias baseadas em Inteligência e Sabedoria</strong> e um poder de combate, de destino ou de magia, à escolha do personagem, cujos pré-requisitos o personagem possua.</p>',
    effects: [
      mkEff({
        name: 'Parceiro: Mestre Luriel (+2 Int/Sab)',
        img: ICONS.magia,
        description: 'Ative para aplicar +2 em perícias baseadas em Inteligência e Sabedoria.',
        changes: [
          { key: 'system.pericias.conh.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.mist.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.inve.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.intu.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.reli.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.cura.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2', priority: 20 }
        ]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Corvo Feérico (Nargom)',
    page: 38,
    img: ICONS.destino,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Especial', 'Nargom Mandíbula'],
    description: '<p><strong>Parceiro Especial (Corvo Feérico).</strong> Fornece <strong>+5 em Percepção</strong> e permite compreender qualquer idioma.</p>',
    effects: [
      mkEff({
        name: 'Parceiro: Corvo Feérico (+5 Percepção)',
        img: ICONS.destino,
        description: '+5 em Percepção e compreensão de qualquer idioma.',
        changes: [{ key: 'system.pericias.perc.outros', mode: 2, value: '5', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Rainha Euphana',
    page: 43,
    img: ICONS.concedido,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Veterano', 'Rainha Euphana'],
    execucao: 'free',
    custo: 2,
    rolls: [{ name: 'Cura (Parceira Euphana)', key: 'dano0', type: 'dano', parts: [['4d6', 'curapv', '']], versatil: '', adaptavel: '' }],
    description: '<p><strong>Parceira Veterana.</strong> Fornece <strong>+2 em Cura</strong> e permite que, uma vez por rodada, você gaste 2 PM para curar <strong>4d6 PV</strong> e remover uma condição prejudicial de uma criatura adjacente.</p>',
    effects: [
      mkEff({
        name: 'Parceiro: Rainha Euphana (+2 Cura)',
        img: ICONS.concedido,
        description: '+2 em Cura enquanto acompanhado por Rainha Euphana.',
        changes: [{ key: 'system.pericias.cura.outros', mode: 2, value: '2', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Molosso Deheoni',
    page: 45,
    img: ICONS.monstros,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Especial', 'Vigilante', 'Molosso Deheoni'],
    description: '<p><strong>Parceiro Especial (Vigilante).</strong></p><ul><li><strong>Iniciante:</strong> +1 na Defesa e +2 em Intuição e Percepção (+5 contra seres ofídicos e sszzaazitas).</li><li><strong>Veterano:</strong> Uma vez por rodada, +2d6 em uma rolagem de dano corpo a corpo.</li><li><strong>Mestre:</strong> Muda bônus na Defesa para +2 e permite manobra derrubar livre após investida (1×/rodada).</li></ul>',
    effects: [
      mkEff({
        name: 'Molosso Deheoni (Iniciante)',
        img: ICONS.monstros,
        description: '+1 na Defesa, +2 em Intuição e Percepção.',
        changes: [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1', priority: 20 },
          { key: 'system.pericias.intu.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2', priority: 20 }
        ]
      }),
      mkEff({
        name: 'Molosso Deheoni (Mestre)',
        img: ICONS.monstros,
        description: '+2 na Defesa, +2 em Intuição e Percepção (+5 contra ofídicos/sszzaazitas), +2d6 dano CaC e derrubar livre.',
        changes: [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.intu.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2', priority: 20 }
        ]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Go Blinn (Goblin do Cantinho)',
    page: 65,
    img: ICONS.destino,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Iniciante', 'Goblin do Cantinho'],
    description: '<p><strong>Parceiro Iniciante.</strong> Fornece <strong>+2 em Furtividade</strong> e permite que você use a habilidade <em>Meu Cantinho</em>.</p>',
    effects: [
      mkEff({
        name: 'Parceiro: Go Blinn (+2 Furtividade)',
        img: ICONS.destino,
        description: '+2 em Furtividade enquanto acompanhado por Go Blinn.',
        changes: [{ key: 'system.pericias.furt.outros', mode: 2, value: '2', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Brucutu',
    page: 72,
    img: ICONS.combate,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Contratável', 'Mercenário'],
    description: '<p><strong>Parceiro (impõe –2 em Diplomacia).</strong> Pode ser contratado por uma cena: iniciante custa <strong>T$ 30</strong>, veterano custa <strong>T$ 150</strong> (aventura inteira: triplo do preço).</p><ul><li><strong>Iniciante:</strong> Carrega 2 espaços e, 1×/rodada, concede +1d6 em dano corpo a corpo.</li><li><strong>Veterano:</strong> Carrega 5 espaços e +1d8 em dano corpo a corpo.</li><li><strong>Mestre:</strong> Carrega 10 espaços e +1d10 em dano corpo a corpo.</li></ul>',
    effects: [
      mkEff({
        name: 'Parceiro: Brucutu (–2 Diplomacia)',
        img: ICONS.combate,
        description: '–2 em Diplomacia enquanto acompanhado por um brucutu.',
        changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: '-2', priority: 20 }]
      })
    ]
  }));

  out.push(makePowerEntry({
    name: 'Parceiro: Falcão',
    page: 75,
    img: ICONS.natureza,
    folderPath: ['Geral', 'Geral', 'Parceiros'],
    tags: ['Parceiro', 'Especial', 'Perseguidor'],
    description: '<p><strong>Parceiro Especial (Perseguidor — T$ 150 treinado).</strong> Requer treinamento em Adestramento.</p><ul><li><strong>Iniciante:</strong> 1×/cena, ação de movimento + Adestramento (CD 10) concede +1 em ataque, Percepção e Sobrevivência até o fim da cena (+1 por 10 pontos acima da CD).</li><li><strong>Veterano:</strong> Você pode usar <em>Sentidos Aguçados</em>.</li><li><strong>Mestre:</strong> 1×/rodada, gaste 1 PM para fazer uma criatura em alcance curto ficar ofuscada ou cega momentaneamente.</li></ul>',
    effects: [
      mkEff({
        name: 'Parceiro: Falcão (+1 Percepção/Sobrevivência)',
        img: ICONS.natureza,
        description: 'Bônus base ao passar no teste de Adestramento CD 10 (aumenta +1 a cada 10 pontos acima).',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '1', priority: 20 },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '1', priority: 20 }
        ]
      })
    ]
  }));

  // =========================================================================
  // 6 TRUQUES MERCENÁRIOS (PDF p. 81 / livro p. 79)
  // =========================================================================
  const truques = [
    ['Truque Mercenário: Armaduras Reforçadas', 'O mercenário recebe <strong>+2 na Defesa</strong>.', 'passive', 0, [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '2', priority: 20 }], []],
    ['Truque Mercenário: Armas Envenenadas', 'Quando acerta seu primeiro ataque com arma na cena, o mercenário faz com que a vítima perca <strong>1d12 pontos de vida por veneno</strong>.', 'passive', 0, [], [{ name: 'Veneno', key: 'dano0', type: 'dano', parts: [['1d12', 'perda', '']], versatil: '', adaptavel: '' }]],
    ['Truque Mercenário: Disciplina Surpreendente', 'O mercenário recebe <strong>+2 em testes de resistência</strong>.', 'passive', 0, [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2', priority: 20 }], []],
    ['Truque Mercenário: Lâminas Farpadas', 'O multiplicador de crítico dos ataques corpo a corpo do mercenário aumenta em <strong>+1</strong>.', 'passive', 0, [], []],
    ['Truque Mercenário: Pó Ardente', 'Uma vez por cena, o mercenário deixa uma criatura adjacente <strong>ofuscada</strong>. A vítima pode remover essa condição gastando uma ação padrão para limpar os olhos.', 'move', 0, [], []],
    ['Truque Mercenário: Táticas de Emboscada', 'Os ataques do mercenário causam <strong>+2d6 pontos de dano</strong> contra criaturas surpreendidas.', 'passive', 0, [], [{ name: 'Dano de Emboscada', key: 'dano0', type: 'dano', parts: [['2d6', 'dano', '']], versatil: '', adaptavel: '' }]]
  ];
  for (const [nm, desc, exec, custo, changes, rolls] of truques) {
    out.push(makePowerEntry({
      name: nm,
      page: 79,
      img: ICONS.combate,
      execucao: exec,
      custo,
      rolls,
      folderPath: ['Geral', 'Geral', 'Truques Mercenários'],
      tags: ['Truque Mercenário', 'Mercenários'],
      description: `<p><strong>Truque Mercenário (Personalização de Companhia).</strong> ${desc}</p>`,
      effects: changes.length ? [mkEff({ name: nm, img: ICONS.combate, description: desc.replace(/<[^>]+>/g, ''), changes })] : []
    }));
  }

  return out;
}

module.exports = buildPoderes;
