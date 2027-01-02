#!/usr/bin/env node
/**
 * 7 Tabelas de Rolagem contínuas (1..max, Gate D14) de PUB-GUIA-DE-NPCS.
 */

const { ICONS, safeIcon } = require('./helpers');

function mkContinuous(name, rows, desc, img) {
  return {
    name,
    description: desc,
    img: safeIcon(img, ICONS.destino),
    formula: `1d${rows.length}`,
    results: rows.map((text, i) => ({ range: [i + 1, i + 1], text }))
  };
}

function buildTables({ actors = [] } = {}) {
  const docs = actors.map((a) => a.actorDoc || a);
  const allRows = docs.map((d) => `${d.name} (ND ${d.system?.attributes?.nd || '?'})`);
  const lendasRows = actors
    .filter((a) => a.folderPath?.[0] === 'Lendas de Arton' || a.folderPath?.[0] === 'Bônus')
    .map((a) => {
      const d = a.actorDoc || a;
      return `${d.name} (ND ${d.system?.attributes?.nd || '?'})`;
    });
  const povoRows = actors
    .filter((a) => !['Lendas de Arton', 'Bônus', 'Mascotes & Parceiros'].includes(a.folderPath?.[0]))
    .map((a) => {
      const d = a.actorDoc || a;
      return `${d.name} — ${a.folderPath?.[0]} (ND ${d.system?.attributes?.nd || '?'})`;
    });

  return [
    mkContinuous(
      'Encontro Aleatório — Guia de NPCs (Completo)',
      allRows.length ? allRows : ['Consulte o pack pub-guia-npcs-ameacas.'],
      `Sorteia qualquer um dos ${allRows.length} NPCs catalogados em Tormenta 20 — Guia de NPCs (ND 1/4 a ND S+).`,
      ICONS.destino
    ),
    mkContinuous(
      'Encontro Aleatório — Lendas de Arton',
      lendasRows.length ? lendasRows : ['Consulte o pack pub-guia-npcs-ameacas.'],
      `Sorteia uma das ${lendasRows.length} personalidades famosas de Arton (incluindo Bônus: Goblin do Cantinho).`,
      ICONS.concedido
    ),
    mkContinuous(
      'Encontro Aleatório — Povo de Arton',
      povoRows.length ? povoRows : ['Consulte o pack pub-guia-npcs-ameacas.'],
      `Sorteia um dos ${povoRows.length} NPCs genéricos (Plebe, Templo, Lei, Crime, Corte e Mercenários).`,
      ICONS.combate
    ),
    mkContinuous(
      'Truques Mercenários (Personalização de Companhia)',
      [
        'Armaduras Reforçadas — +2 na Defesa.',
        'Armas Envenenadas — 1º acerto na cena causa perda de 1d12 PV por veneno.',
        'Disciplina Surpreendente — +2 em testes de resistência.',
        'Lâminas Farpadas — multiplicador de crítico corpo a corpo +1.',
        'Pó Ardente (Movimento) — 1×/cena, deixa criatura adjacente ofuscada (ação padrão limpa).',
        'Táticas de Emboscada — +2d6 de dano contra criaturas surpreendidas.'
      ],
      'Personaliza uma companhia inteira de mercenários (Guia de NPCs, p. 79).',
      ICONS.combate
    ),
    {
      name: 'Mercador Desonesto: Condição do Item',
      description: 'Determina a qualidade real de um item mundano superior (até T$ 1.000) comprado de um Mercador Desonesto (p. 73). Percepção/Ofício CD 25 detecta.',
      img: safeIcon(ICONS.material),
      formula: '1d6',
      results: [
        { range: [1, 2], text: 'Falso — o item não funciona.' },
        { range: [3, 4], text: 'Defeituoso — precisa ser consertado.' },
        { range: [5, 6], text: 'Normal — funciona normalmente.' }
      ]
    },
    mkContinuous(
      'Rajada Prismática (Thantalla-Dhaedelin)',
      [
        '100 pontos de dano de fogo (Ref CD 50 reduz à metade).',
        '200 pontos de dano de frio (Ref CD 50 reduz à metade).',
        '300 pontos de dano de eletricidade (Ref CD 50 reduz à metade).',
        'Envelhece muitos anos: alquebrado, debilitado e lento permanente (Fort CD 50 evita).',
        'Encolhe: tamanho Minúsculo, For –5, deslocamento 3m permanente (Fort CD 50 evita).',
        'Enlouquece: confuso permanente (Von CD 50 evita).',
        'Vira uma flor: tamanho Minúsculo e paralisado permanente (Von CD 50 evita).',
        'Atingido por dois efeitos (role mais duas vezes, ignorando resultados 8).'
      ],
      'Sorteia o efeito da Rajada Prismática de Thantalla-Dhaedelin (p. 59 / PDF p. 61).',
      ICONS.magia
    ),
    mkContinuous(
      'Parceiros & Mascotes (Guia de NPCs)',
      [
        'Montaria: Hippion (Grande, Mestre — p. 20)',
        'Parceiro: Mestre Luriel (Mestre — p. 37)',
        'Parceiro: Corvo Feérico (Nargom — p. 38)',
        'Parceiro: Rainha Euphana (Veterana — p. 43)',
        'Parceiro: Molosso Deheoni (Especial, Vigilante — p. 45)',
        'Parceiro: Go Blinn (Iniciante — p. 65)',
        'Parceiro: Brucutu (Contratável T$ 30 / T$ 150 — p. 72)',
        'Parceiro: Falcão (Especial, Perseguidor T$ 150 — p. 75)'
      ],
      'Sorteia um dos 8 parceiros e montarias exclusivos de Tormenta 20 — Guia de NPCs.',
      ICONS.natureza
    )
  ];
}

module.exports = buildTables;
