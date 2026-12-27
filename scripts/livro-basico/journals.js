#!/usr/bin/env node
/**
 * Construtor de Diários v3.1.1 — PUB-LIVRO-BASICO
 * (Tormenta 20 — Jogo do Ano — Livro Básico)
 *
 * Gera o Guia Completo de Referência do Mestre & Jogador + Índice Completo
 * com links @UUID dinâmicos para 100% dos atores, itens, tabelas e macros do módulo.
 */

const { cleanPdfText, getPageText, escapeHtml } = require('./helpers');

function link(kind, name, label = null) {
  return `{{${kind}:${name}${label ? `|${label}` : ''}}}`;
}

function buildPageHtml(title, bodyHtml) {
  return `<section class="t20-journal-page"><h1>${escapeHtml(title)}</h1>${bodyHtml}</section>`;
}

function extractSectionHtml(pages) {
  return pages
    .map((p) => {
      const txt = cleanPdfText(getPageText(p));
      return `<h3>Referência — p. ${p}</h3><p>${escapeHtml(txt.slice(0, 6000))}</p>`;
    })
    .join('\n');
}

function groupBy(list, keyFn) {
  const map = new Map();
  for (const el of list) {
    const k = keyFn(el);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(el);
  }
  return map;
}

function makeUuidList(kind, docs) {
  const sorted = [...docs].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return `<ul>${sorted.map((d) => `<li>${link(kind, d.name)}</li>`).join('\n')}</ul>`;
}

function buildJournals({ actors = [], items = [], tables = [], macros = [] } = {}) {
  const actorDocs = actors.map((a) => a.actorDoc || a.actor || a);
  const npcDocs = actorDocs.filter((a) => a.type === 'npc');
  const hazardDocs = actorDocs.filter((a) => a.type === 'hazard');

  const itemDocs = items.map((e) => e.item || e);
  const byType = groupBy(itemDocs, (it) => it.type || 'outro');

  const weapons = byType.get('arma') || [];
  const equips = byType.get('equipamento') || [];
  const consumables = byType.get('consumivel') || [];
  const treasures = byType.get('tesouro') || [];
  const powers = byType.get('poder') || [];
  const spells = byType.get('magia') || [];
  const races = byType.get('race') || [];
  const classes = byType.get('classe') || [];

  const powersBySub = groupBy(powers, (p) => p.system?.subtipo || p.system?.tipo || 'geral');
  const spellsByCircle = groupBy(spells, (s) => Number(s.system?.circulo || 1));

  // Guia de Referência Rápida (Mestre & Jogador)
  const guiaPages = [
    {
      name: '1. Visão Geral & Mecânica Básica',
      text: buildPageHtml(
        'Tormenta 20 — Jogo do Ano — Livro Básico',
        `<p>Guia consolidado de consulta rápida para Mestres e Jogadores, acompanhando 100% dos compêndios de <strong>PUB-LIVRO-BASICO</strong>.</p>
        <h3>Resumo do Acervo</h3>
        <ul>
          <li><strong>Ameaças & NPCs:</strong> ${npcDocs.length} criaturas | <strong>Perigos Complexos:</strong> ${hazardDocs.length}</li>
          <li><strong>Raças:</strong> ${races.length} | <strong>Classes:</strong> ${classes.length}</li>
          <li><strong>Poderes & Origens:</strong> ${powers.length} | <strong>Magias:</strong> ${spells.length}</li>
          <li><strong>Armas:</strong> ${weapons.length} | <strong>Equipamentos/Armaduras/Acessórios:</strong> ${equips.length}</li>
          <li><strong>Consumíveis/Alquímicos/Poções:</strong> ${consumables.length} | <strong>Tesouros/Artefatos:</strong> ${treasures.length}</li>
          <li><strong>Tabelas de Rolagem:</strong> ${tables.length} | <strong>Macros:</strong> ${macros.length}</li>
        </ul>
        <h3>Ferramentas Rápidas (Macros)</h3>
        ${macros.length ? makeUuidList('macro', macros) : '<p>Nenhuma macro registrada.</p>'}
        <h3>Mecânica Básica (p. 15 / 226)</h3>
        <p>Testes em Tormenta20 usam <code>1d20 + modificador &gt;= CD</code>. Um <strong>20 natural</strong> é sucesso automático e um <strong>1 natural</strong> é falha automática em testes de perícia e ataque.</p>
        <table>
          <thead><tr><th>Tarefa</th><th>CD</th><th>Exemplo</th></tr></thead>
          <tbody>
            <tr><td>Fácil</td><td>5</td><td>Escalar muro com corda</td></tr>
            <tr><td>Média</td><td>10</td><td>Ouvir conversa atrás de porta</td></tr>
            <tr><td>Desafiadora</td><td>15</td><td>Rastrear animal na floresta</td></tr>
            <tr><td>Difícil</td><td>20</td><td>Saltar fosso de 3m</td></tr>
            <tr><td>Heroica</td><td>25</td><td>Abrir fechadura complexa</td></tr>
            <tr><td>Lendária</td><td>30</td><td>Convencer rei inimigo</td></tr>
          </tbody>
        </table>`
      )
    },
    {
      name: '2. Melhorias, Materiais & Itens Mágicos',
      text: buildPageHtml(
        'Itens Superiores, Materiais Especiais & Encantos',
        `<p>Referência rápida para fabricação, aprimoramento e destruição de equipamentos (Cap. 3, pp. 170–174 e Cap. 8, pp. 339–341).</p>
        ${extractSectionHtml([170, 173, 339, 340])}`
      )
    },
    {
      name: '3. Regras de NPCs, Parceiros & Perigos',
      text: buildPageHtml(
        'NPCs, Parceiros, Armadilhas & Perigos',
        `<p>Categorias de atitude, parceiros (iniciante/veterano/mestre) e perigos simples/armadilhas/doenças (Cap. 6, pp. 265–268 e Cap. 7, pp. 323–325).</p>
        ${extractSectionHtml([265, 266, 323, 324, 325])}`
      )
    },
    {
      name: '4. Deuses do Panteão (Resumo)',
      text: buildPageHtml(
        'Os 20 Deuses de Arton',
        `<p>Referência resumida de crenças, canalização de energia, armas preferidas e devotos (Cap. 1, pp. 102–111).</p>
        ${extractSectionHtml([102, 103, 104, 105, 106, 107, 108, 109, 110, 111])}`
      )
    },
    {
      name: '5. Apêndice — Lista de Condições',
      text: buildPageHtml(
        'Lista Completa de Condições (JdA)',
        `<p>Condições com os mesmos efeitos não se acumulam; aplique apenas a mais severa (pp. 400–401).</p>
        ${extractSectionHtml([400, 401])}`
      )
    },
    {
      name: '6. Tabelas de Rolagem & Geradores',
      text: buildPageHtml(
        'Índice de Tabelas do Livro Básico',
        tables.length ? makeUuidList('table', tables) : '<p>Nenhuma tabela registrada.</p>'
      )
    }
  ];

  // Índice Completo (garante 100% de linkagem @UUID — Regra 12 / Gate D5)
  const indicePages = [
    {
      name: 'Ameaças & Perigos Complexos',
      text: buildPageHtml(
        'Índice de Ameaças & Perigos Complexos',
        `<h2>NPCs & Criaturas (${npcDocs.length})</h2>${npcDocs.length ? makeUuidList('actor', npcDocs) : '<p>—</p>'}
        <h2>Perigos Complexos (${hazardDocs.length})</h2>${hazardDocs.length ? makeUuidList('actor', hazardDocs) : '<p>—</p>'}`
      )
    },
    {
      name: 'Raças, Classes & Origens',
      text: buildPageHtml(
        'Índice de Raças, Classes & Origens',
        `<h2>Raças (${races.length})</h2>${races.length ? makeUuidList('item', races) : '<p>—</p>'}
        <h2>Classes (${classes.length})</h2>${classes.length ? makeUuidList('item', classes) : '<p>—</p>'}
        <h2>Origens (${(powersBySub.get('origem') || []).length})</h2>${(powersBySub.get('origem') || []).length ? makeUuidList('item', powersBySub.get('origem')) : '<p>—</p>'}`
      )
    },
    {
      name: 'Poderes Gerais & Outros',
      text: buildPageHtml(
        'Índice de Poderes Gerais',
        [...powersBySub.entries()]
          .filter(([k]) => k !== 'origem')
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([sub, list]) => `<h2>${escapeHtml(sub.toUpperCase())} (${list.length})</h2>${makeUuidList('item', list)}`)
          .join('\n') || '<p>—</p>'
      )
    },
    {
      name: 'Magias (Círculos 1–5)',
      text: buildPageHtml(
        'Índice de Magias por Círculo',
        [1, 2, 3, 4, 5]
          .filter((c) => (spellsByCircle.get(c) || []).length > 0)
          .map((c) => `<h2>${c}º Círculo (${spellsByCircle.get(c).length})</h2>${makeUuidList('item', spellsByCircle.get(c))}`)
          .join('\n') || '<p>—</p>'
      )
    },
    {
      name: 'Armas & Equipamentos',
      text: buildPageHtml(
        'Índice de Armas, Armaduras & Equipamentos',
        `<h2>Armas (${weapons.length})</h2>${weapons.length ? makeUuidList('item', weapons) : '<p>—</p>'}
        <h2>Equipamentos, Armaduras & Acessórios (${equips.length})</h2>${equips.length ? makeUuidList('item', equips) : '<p>—</p>'}`
      )
    },
    {
      name: 'Consumíveis, Poções & Artefatos',
      text: buildPageHtml(
        'Índice de Consumíveis, Poções & Tesouros/Artefatos',
        `<h2>Consumíveis, Munições, Alquímicos & Poções (${consumables.length})</h2>${consumables.length ? makeUuidList('item', consumables) : '<p>—</p>'}
        <h2>Tesouros & Artefatos (${treasures.length})</h2>${treasures.length ? makeUuidList('item', treasures) : '<p>—</p>'}`
      )
    }
  ];

  return [
    {
      name: 'Livro Básico (JdA) — Guia de Referência do Mestre & Jogador',
      pages: guiaPages
    },
    {
      name: 'Livro Básico (JdA) — Índice Completo de Compêndios',
      pages: indicePages
    }
  ];
}

module.exports = buildJournals;
