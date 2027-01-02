#!/usr/bin/env node
/**
 * 10 Tabelas de Rolagem contínuas (1..max, Gate D14) de PUB-BESTIARIO-DE-ARTON.
 */

const { ICONS, safeIcon } = require('./helpers');
const { PARCEIROS_A2, FONTES_DE_PODER, EMANACOES, PARTES_MODULARES } = require('./items-parceiros-chefes');

const RACAS_A1 = [
  'Elfo-do-gelo — Sab +2, Des +1, Con –1 (p. 61)',
  'Lâmia — Car +2, Sab +1, Con –1 (p. 101)',
  'Manotauro — For +2, Con +1, Int –1, Sab –1 (p. 112, Errata p. 190)',
  'Salamandra — Con +2, Des +1, Car –1 (p. 151)',
  'Vampiro — Car +1, +1 em dois atributos (exceto Con), Con –1 (p. 160, Errata p. 190)',
  'Drigg — Des +2, Sab +1, For –1 (Baú Secreto, p. 2)',
  'Khelk’kar — For +2, Con +1, Car –2 (Baú Secreto, p. 2)'
];

const NATUREZA_PESADELO = [
  'Pesadelo de Desastre — Mordida deixa a criatura confusa (Vontade evita; 1×/cena).',
  'Pesadelo de Fracasso — Mordida faz perder 1d6 PM e ficar esmorecida (Vontade evita).',
  'Pesadelo de Perseguição — Falha em Vontade faz tratar aliados como inimigos até o fim da cena.',
  'Pesadelo de Morte — A criatura não pode recuperar pontos de vida por 1 rodada.'
];

const CABECAS_QUIMERA_ZUMBI = [
  'Águia — Mordida deixa cego (Ref CD 20 evita).',
  'Bode — Investida vira marrada de impacto e arremessa 1d6 × 1,5m (Fort CD 20 evita).',
  'Dragão — Cone de 6m com 10d6+10 trevas (Ref CD 20 metade; Recarga movimento).',
  'Gorlogg — Mordida concede manobra derrubar livre (teste +22).',
  'Hidra — Divide em duas cabeças (+1 mordida, mas Três Cérebros reduz em –1).',
  'Leão — Mordida concede manobra agarrar livre (teste +22).',
  'Javali — Concede fortificação 25%.',
  'Serpente — Mordida expõe à doença maldição pegajosa (Tormenta20, p. 318).',
  'Tigre — Dano dessa mordida aumenta em +1d6.',
  'Tubarão — Natação 9m e mordida deixa sangrando (Fort CD 20 evita).'
];

const MERCADORIAS_FALSIFICADAS = [
  'Arma Quebradiça — Arma certeira pela metade do preço; estilhaça em acerto crítico.',
  'Armadura de Papelão — Réplica delicada pela metade do preço; desmancha em líquido ou chuva forte.',
  'Ferramenta de Brinquedo — Aprimorada pela metade do preço; quebra em falha por 5+ ou 1 natural.',
  'Pergaminho com Erros Gramaticais — 1º/2º círculo com 20% desconto; falha em CD 20 inverte o efeito.',
  'Poção Aguada — 1º/2º círculo com 20% desconto; efeitos numéricos pela metade e duração –1 passo.'
];

const PODERES_RACA_TABELA1 = [
  'Drigg — Entre as Pernas, Faro Aprimorado (Baú Secreto, p. 3).',
  'Elfo-do-gelo — Arquearia Élfica, Familiar de Água (Baú Secreto, p. 3).',
  'Khelk’kar — Fúria Aterrorizante (Baú Secreto, p. 3).',
  'Lâmia — Estirpe Arcana, Herança Erudita (Baú Secreto, p. 3).',
  'Manotauro — Cascos Poderosos, Marrada Poderosa (Baú Secreto, p. 3).',
  'Salamandra — Familiar de Fogo, Magia Ofídica (Baú Secreto, p. 3).',
  'Vampiro — Citadino (Baú Secreto, p. 3).'
];

function mkContinuous(name, rows, desc, img) {
  return {
    name,
    description: desc,
    img: safeIcon(img),
    formula: `1d${rows.length}`,
    results: rows.map((text, i) => ({ range: [i + 1, i + 1], text }))
  };
}

function buildTables({ actors = [] } = {}) {
  const npcs = actors
    .map((a) => a.actorDoc || a)
    .filter((d) => d && d.type === 'npc');

  const encounterRows = npcs.slice(0, 100).map((d) => `${d.name} (ND ${d.system?.attributes?.nd || '?'})`);
  if (encounterRows.length === 0) {
    encounterRows.push('Consulte o pack Ameaças (Bestiário de Arton) para o sorteio completo por ND.');
  }

  return [
    mkContinuous(
      'Encontro Aleatório — Bestiário de Arton',
      encounterRows,
      `Sorteia uma ameaça entre as ${encounterRows.length} criaturas catalogadas do Apêndice B (ND 1/4 a ND S) de Tormenta 20 — Bestiário de Arton.`,
      ICONS.monstros
    ),
    mkContinuous(
      'Tabela A-1: Raças para Personagens (Bestiário + Baú Secreto)',
      RACAS_A1,
      'Sorteia uma das 7 raças jogáveis do Bestiário de Arton (5 da Tabela A-1 p. 183 + 2 do Baú Secreto p. 2, com Errata p. 190 aplicada).',
      ICONS.racaDefault
    ),
    mkContinuous(
      'Tabela A-2: Parceiros e Familiares (Bestiário de Arton)',
      PARCEIROS_A2.map((p) => `${p.name} — ${p.tipo} (p. ${p.page})`),
      'Sorteia um dos 26 parceiros, engenhômatos, montarias ou familiares da Tabela A-2 (p. 183, com Errata: Chacal = Montaria Pequeno).',
      ICONS.natureza
    ),
    mkContinuous(
      'Chefes Finais: Fontes de Poder (Mestre da Fonte)',
      FONTES_DE_PODER.map((f) => `${f.name} — p. 176`),
      'Sorteia uma das 6 Fontes de Poder para compor um chefe final do arquétipo Mestre da Fonte (Bestiário de Arton, pp. 176–177).',
      ICONS.magia
    ),
    mkContinuous(
      'Chefes Finais: Emanações (Mestre da Fonte)',
      EMANACOES.map((e) => `${e.name} — p. 177`),
      'Sorteia uma das 4 Emanações em três estágios para um chefe final do arquétipo Mestre da Fonte (Bestiário de Arton, pp. 177–178).',
      ICONS.tormenta
    ),
    mkContinuous(
      'Chefes Finais: Partes do Vilão Modular',
      PARTES_MODULARES.map(([nm]) => `${nm} — p. 180`),
      'Sorteia uma das 12 Partes disponíveis para montar um chefe final do arquétipo Vilão Modular (Bestiário de Arton, pp. 180–182).',
      ICONS.combate
    ),
    mkContinuous(
      'Natureza do Pesadelo (Bestiário de Arton)',
      NATUREZA_PESADELO,
      'Sorteia a habilidade especial de um soldado ou Mestre do Pesadelo (Bestiário de Arton, p. 145).',
      ICONS.tormenta
    ),
    mkContinuous(
      'Ninho de Rocas: Habitantes (Bestiário de Arton)',
      [
        'Orc mutante (Tormenta20, p. 286) — ND 5',
        'Serpe (Tormenta20, p. 293) — ND 5',
        'Enlouquecido rubro (p. 69) — ND 6',
        'Urso coruja x2 (Tormenta20, p. 293) — ND 6',
        'Amálgama esqueleto (p. 74) — ND 7',
        'Ameba gigante (p. 22) — ND 7',
        'Mantícora x2 (Tormenta20, p. 287) — ND 8',
        'Ankthyr (p. 24) — ND 8'
      ],
      'Determina quais criaturas menores habitam um ninho de roca (Bestiário de Arton, p. 149 / PDF p. 153).',
      ICONS.monstros
    ),
    {
      name: 'Ninho de Rocas: Tesouro (Bestiário de Arton)',
      description: 'Determina o tipo de tesouro encontrado em um ninho de roca (Bestiário de Arton, p. 149 / PDF p. 153).',
      img: safeIcon(ICONS.material),
      formula: '1d6',
      results: [
        { range: [1, 1], text: 'Metade' },
        { range: [2, 3], text: 'Padrão' },
        { range: [4, 4], text: 'Dobro de dinheiro e padrão para itens' },
        { range: [5, 5], text: 'Padrão de dinheiro e dobro para itens' },
        { range: [6, 6], text: 'Dobro' }
      ]
    },
    mkContinuous(
      'Cabeças da Quimera Zumbi (Bestiário de Arton)',
      CABECAS_QUIMERA_ZUMBI,
      'Sorteia uma das 10 opções de cabeça para compor uma Quimera Zumbi (Bestiário de Arton, p. 173).',
      ICONS.trevas
    ),
    mkContinuous(
      'Mercadorias Falsificadas (Mercador Desonesto)',
      MERCADORIAS_FALSIFICADAS,
      'Sorteia uma das 5 qualidades defeituosas vendidas pelo Mercador Desonesto (Bestiário de Arton, p. 129).',
      ICONS.destino
    ),
    mkContinuous(
      'Tabela 1: Poderes de Raça (Heróis de Arton × Bestiário)',
      PODERES_RACA_TABELA1,
      'Referência cruzada dos poderes de raça de Heróis de Arton liberados para as raças do Bestiário de Arton (Baú Secreto, p. 3).',
      ICONS.racaElfo
    )
  ];
}

module.exports = buildTables;
