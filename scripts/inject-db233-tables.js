#!/usr/bin/env node
/**
 * Injeção Canônica de Tabelas de Rolagem da DB #233
 * Pack hierárquico: packs/revistas/dragao-brasil/edicao-233/db-0233-tabelas
 */

const { openHierarchicalPack, saveTableToPack } = require('./hierarchical-pack-utils');

const PACK_TABELAS = 'packs/revistas/dragao-brasil/edicao-233/db-0233-tabelas';

function makeId(prefix, num) {
  return `${prefix}${String(num).padStart(16 - prefix.length, '0')}`;
}

const NOMES_UBANERI = [
  [[1, 3], 'Jaki'], [[4, 6], 'Kulita'], [[7, 9], 'Angulu'], [[10, 12], 'Barhaza'],
  [[13, 15], 'Sarkin'], [[16, 18], 'Danko'], [[19, 21], 'Baleri'], [[22, 24], 'Hajjo'],
  [[25, 27], 'Kuri'], [[28, 30], 'Labuda'], [[31, 33], 'Adamu'], [[34, 36], 'Nakada'],
  [[37, 39], 'Odu'], [[40, 42], 'Zainaba'], [[43, 45], 'Dribidu'], [[46, 48], 'Banyale'],
  [[49, 51], 'Gimara'], [[52, 54], 'Makada'], [[55, 57], 'Arube'], [[58, 60], 'Djallo'],
  [[61, 63], 'Magajiva'], [[64, 66], 'Enkai'], [[67, 69], 'Oromu'], [[70, 72], 'Masai'],
  [[73, 75], 'Jimma'], [[76, 78], 'Bayajida'], [[79, 81], 'Samburu'], [[82, 84], 'Derexu'],
  [[85, 87], 'Gizzen'], [[88, 90], 'Bodameni'], [[91, 93], 'Danjorr'], [[94, 96], 'Bozeni'],
  [[97, 99], 'Daya'], [[100, 100], 'Diouf']
];

const SEIS_ELEMENTOS = [
  ['Água', 'Energia: Frio | Escola: Encantamento | Combate Elemental: Lento | Perícia: Diplomacia (Car) | Pacto Elemental: Assassino, perseguidor ou vigilante'],
  ['Ar', 'Energia: Eletricidade | Escola: Ilusão | Combate Elemental: Ofuscado | Perícia: Enganação (Car) | Pacto Elemental: Ajudante, guardião ou médico'],
  ['Fogo', 'Energia: Fogo | Escola: Transmutação | Combate Elemental: Em chamas (não tem duração de uma rodada) | Perícia: Acrobacia (Des) | Pacto Elemental: Atirador, combatente ou fortão'],
  ['Luz', 'Energia: Luz | Escola: Abjuração | Combate Elemental: Ofuscado | Perícia: Cura (Sab) | Pacto Elemental: Guardião, médico ou vigilante'],
  ['Terra', 'Energia: Ácido | Escola: Convocação | Combate Elemental: Vulnerável | Perícia: Investigação (Int) | Pacto Elemental: Combatente, guardião ou montaria'],
  ['Trevas', 'Energia: Trevas | Escola: Necromancia | Combate Elemental: Não pode curar PV | Perícia: Intimidação (Car) | Pacto Elemental: Assassino, magivocador ou perseguidor']
];

async function injectTables() {
  console.log('\n--- Injetando Tabelas de Rolagem da DB #233 em db-0233-tabelas ---');
  const db = await openHierarchicalPack(PACK_TABELAS);

  const tables = [
    {
      id: 't8233NomesUbaner',
      name: 'Nomes Ubaneri (DB #233)',
      formula: '1d100',
      img: 'systems/tormenta20/icons/racas/qareen.webp',
      description: '<p>Tabela oficial de nomes tradicionais de Ubani (Dragão Brasil #233, p. 16).</p>',
      results: NOMES_UBANERI.map(([range, nome], idx) => ({
        id: makeId('r8233Nom', idx + 1),
        name: nome,
        text: `<strong>${range[0] === range[1] ? range[0] : `${range[0]}-${range[1]}`}:</strong> ${nome}`,
        range
      }))
    },
    {
      id: 't8233SeisElement',
      name: 'Os Seis Elementos do Místico (DB #233)',
      formula: '1d6',
      img: 'systems/tormenta20/icons/magias/conjurar-elemental.webp',
      description: '<p>Tabela oficial Os Seis Elementos (Dragão Brasil #233, p. 32).</p>',
      results: SEIS_ELEMENTOS.map(([nome, desc], idx) => ({
        id: makeId('r8233Elm', idx + 1),
        name: nome,
        text: `<strong>${nome}:</strong> ${desc}`,
        range: [idx + 1, idx + 1]
      }))
    },
    {
      id: 't8233GalpaoFalha',
      name: 'Atravessar o Galpão — Tabela de Falhas (DB #233)',
      formula: '1d6',
      img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
      description: '<p>Efeitos de falha no perigo complexo Atravessar o Galpão em Coração de Aço (DB #233, p. 54).</p>',
      results: [
        {
          id: makeId('r8233Gal', 1),
          name: '1-2) Pancada',
          text: '<strong>1-2) Pancada:</strong> O personagem que falhou no teste se choca contra algum maquinário que não havia visto. Ele sofre 1d6 pontos de dano de impacto (Ref CD 15 reduz à metade).',
          range: [1, 2]
        },
        {
          id: makeId('r8233Gal', 2),
          name: '3-4) Tropeço',
          text: '<strong>3-4) Tropeço:</strong> Uma tubulação ou mangueira agarra na perna do personagem que falhou no teste, fazendo-o tropeçar. Ele sofre –5 em sua próxima ação no perigo (Acrobacia ou Atletismo CD 15 evita).',
          range: [3, 4]
        },
        {
          id: makeId('r8233Gal', 3),
          name: '5) Bloqueio',
          text: '<strong>5) Bloqueio:</strong> O aventureiro não percebeu a tempo um biombo ou mecanismo pronunciado. Pode desistir desta rota e procurar outra (perde a ação na próxima rodada) ou se jogar contra a obstrução (sofrendo 2d6 pontos de dano de impacto).',
          range: [5, 5]
        },
        {
          id: makeId('r8233Gal', 4),
          name: '6) Explosão',
          text: '<strong>6) Explosão:</strong> Um cano muito próximo estoura, acertando todos os personagens ao mesmo tempo. Todos sofrem 3d6 pontos de dano de impacto e –5 em seu próximo teste contra o perigo (Ref CD 20 evita).',
          range: [6, 6]
        }
      ]
    }
  ];

  for (const t of tables) {
    await saveTableToPack(db, t);
    console.log(`✓ Tabela "${t.name}" salva com ${t.results.length} resultados.`);
  }

  await db.close();
}

if (require.main === module) {
  injectTables().catch((err) => {
    console.error('❌ Erro ao injetar tabelas DB #233:', err);
    process.exit(1);
  });
}

module.exports = { injectTables };
