#!/usr/bin/env node
/**
 * Tabelas de Rolagem contínuas (1..max, Gate D14) de PUB-ATLAS-DE-ARTON.
 */

const { ICONS } = require('./helpers');
const { ORIGENS } = require('./items-origens');

function buildTables() {
  const mkContinuous = (name, formula, rows, desc, img = ICONS.pergaminho) => ({
    name,
    description: desc,
    img,
    formula,
    results: rows.map((text, i) => ({ range: [i + 1, i + 1], text }))
  });

  const regioes = [...new Set(ORIGENS.map((o) => o.regiao))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  return [
    mkContinuous(
      'Efeitos Colaterais — Área de Caos Arcano',
      '1d8',
      [
        'A magia falha. Pontos de mana são gastos mesmo assim.',
        'A magia funciona normalmente, mas gasta o dobro de PM.',
        'Se tiver alvos, afeta alvos diferentes aleatoriamente. Se for de área, o tipo de área muda aleatoriamente (ex.: esfera em vez de quadrado).',
        'A magia tem efeito oposto (cura em vez de dano, por exemplo), se aplicável.',
        'Outra magia aleatória de mesmo círculo é lançada, mesmo não sendo conhecida pelo conjurador.',
        'A magia falha. Uma explosão causa 4d6 pontos de dano de essência por círculo da magia ao conjurador e a todas as criaturas adjacentes.',
        'A magia recebe um aprimoramento aleatório, sem custo extra, se aplicável.',
        'A magia funciona normalmente, sem gastar PM (mesmo de aprimoramentos).'
      ],
      'Rolada em Wynlla quando um conjurador falha no teste de Misticismo (CD 25 + PM) dentro de uma Área de Caos Arcano (Atlas de Arton, p. 114).',
      ICONS.magia
    ),
    mkContinuous(
      'Mercado de Vectora — Busca de Itens (CD Investigação)',
      '1d6',
      [
        'Armas de fogo e suas munições — CD 20 (demora 1d4+1 horas)',
        'Itens superiores (1 ou 2 melhorias) — CD 25 (demora 1d4+1 horas)',
        'Itens superiores (3 ou 4 melhorias) ou itens mágicos menores — CD 30 (demora 1d4+1 horas)',
        'Itens mágicos médios — CD 35 (demora 1d4+1 horas)',
        'Itens mágicos maiores ou armas, armaduras e escudos específicos — CD 40 (demora 1d4+1 horas)',
        'Artefatos — CD 50 (acordos secretos ou leilões privados; demora 1d4+1 horas)'
      ],
      'Referência de CDs de Investigação no Mercado nas Nuvens (Atlas de Arton, p. 169).',
      ICONS.gema
    ),
    mkContinuous(
      'Elementos de Alikunhá (Ubani)',
      '1d6',
      [
        'Ar — Parceiro iniciante: assassino, perseguidor ou vigilante',
        'Água — Parceiro iniciante: ajudante, guardião ou médico',
        'Fogo — Parceiro iniciante: atirador, combatente ou fortão',
        'Terra — Parceiro iniciante: combatente, guardião ou montaria',
        'Luz — Parceiro iniciante: guardião, médico ou vigilante',
        'Trevas — Parceiro iniciante: assassino, magivocador ou perseguidor'
      ],
      'Sorteia o elemento espiritual de um parceiro Alikunhá de Ubani (Atlas de Arton, p. 471).',
      ICONS.natureza
    ),
    mkContinuous(
      'Meses do Calendário Artoniano',
      '1d12',
      [
        '1º Mês — Caravana (Primavera) · Homenagem aos refugiados de Lamnor',
        '2º Mês — Pomo (Primavera) · Época de crescimento das plantações',
        '3º Mês — Keenvia (Primavera) · Época em que exércitos marcham',
        '4º Mês — Sirravia (Verão) · Homenagem a Sirrannamena, a Rainha Barda',
        '5º Mês — Vigília (Verão) · Azgher observa tudo alto no céu',
        '6º Mês — Prussvia (Verão) · Homenagem a Roramar Pruss e família real',
        '7º Mês — Ceifa (Outono) · Início da colheita',
        '8º Mês — Contenda (Outono) · Julgamentos em castelos e tribunais',
        '9º Mês — Clausura (Outono) · Preparação para o inverno',
        '10º Mês — Pharstyth (Inverno) · Chegada dos ventos frios',
        '11º Mês — Véu (Inverno) · Noites longas e poder de Tenebra',
        '12º Mês — Pyra (Inverno) · Homenagem a Thyatis e fogueiras divinatórias'
      ],
      'Os 12 meses de 30 dias do Calendário Artoniano (fora os Dias de Nimb; Atlas de Arton, pp. 30–31).',
      ICONS.livro
    ),
    mkContinuous(
      'Regiões de Arton (Sorteio de Viagem / Origem)',
      `1d${regioes.length}`,
      regioes,
      `Sorteia uma das ${regioes.length} regiões jogáveis do Apêndice de Origens Regionais (Atlas de Arton, p. 473).`,
      ICONS.origem
    ),
    mkContinuous(
      'Origens Regionais de Arton (Aleatória)',
      `1d${ORIGENS.length}`,
      ORIGENS.map((o) => `${o.name} (${o.regiao}, p. ${o.page})`),
      `Sorteia uma entre as ${ORIGENS.length} Origens Regionais do Atlas de Arton (pp. 470–479).`,
      ICONS.origem
    )
  ];
}

module.exports = buildTables;
