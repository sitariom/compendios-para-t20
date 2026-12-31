#!/usr/bin/env node
/**
 * 7 Diários temáticos de PUB-BESTIARIO-DE-ARTON (100% links @UUID resolvidos).
 */

const { escapeHtml } = require('./helpers');

function linkTag(kind, name) {
  return `{{${kind}:${name}}}`;
}

function pageWrap(title, subtitle, bodyHtml) {
  return `<div style="font-family:inherit;line-height:1.45;">
    <h1 style="border-bottom:2px solid #800000;padding-bottom:4px;margin-bottom:4px;">${escapeHtml(title)}</h1>
    <p style="font-size:12px;opacity:.8;margin-top:0;"><em>${escapeHtml(subtitle)}</em></p>
    ${bodyHtml}
  </div>`;
}

function listGrid(kind, names) {
  if (!names.length) return '<p><em>Nenhum registro.</em></p>';
  return `<ul style="columns:2;column-gap:18px;font-size:13px;">${names.map((n) => `<li>${linkTag(kind, n)}</li>`).join('')}</ul>`;
}

function buildJournals({ actors = [], items = [], tables = [], macros = [] }) {
  const actorDocs = actors.map((a) => a.actorDoc || a);
  const itemDocs = items.map((e) => e.item);
  const races = itemDocs.filter((i) => i.type === 'race').map((i) => i.name).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const spells = itemDocs.filter((i) => i.type === 'magia').map((i) => i.name);
  const weapons = itemDocs.filter((i) => i.type === 'arma').map((i) => i.name);
  const equips = itemDocs.filter((i) => i.type === 'equipamento').map((i) => i.name);
  const consumables = itemDocs.filter((i) => i.type === 'consumivel').map((i) => i.name);
  const treasures = itemDocs.filter((i) => i.type === 'tesouro').map((i) => i.name);
  const powers = itemDocs.filter((i) => i.type === 'poder');
  const parceiros = powers.filter((i) => i.name.startsWith('Parceiro:')).map((i) => i.name);
  const fontes = powers.filter((i) => i.name.startsWith('Fonte de Poder:')).map((i) => i.name);
  const eman = powers.filter((i) => i.name.startsWith('Emanação:')).map((i) => i.name);
  const partes = powers.filter((i) => i.name.startsWith('Parte Modular:')).map((i) => i.name);
  const licantropia = powers.filter((i) => i.name === 'Controlar Licantropia' || i.name.includes('(Lobisomem)')).map((i) => i.name);
  const licantropiaSet = new Set(licantropia);
  const racialPowers = powers.filter((i) => !/^(Parceiro:|Fonte de Poder:|Emanação:|Parte Modular:)/.test(i.name) && !licantropiaSet.has(i.name)).map((i) => i.name);

  const byNd = new Map();
  for (const d of actorDocs) {
    const nd = String(d.system?.attributes?.nd || '?');
    if (!byNd.has(nd)) byNd.set(nd, []);
    byNd.get(nd).push(d.name);
  }
  const ndOrder = ['1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', 'S'];
  const ndSections = ndOrder
    .filter((nd) => byNd.has(nd))
    .map((nd) => `<h2>ND ${escapeHtml(nd)} (${byNd.get(nd).length})</h2>${listGrid('actor', byNd.get(nd).sort((a, b) => a.localeCompare(b, 'pt-BR')))}`)
    .join('\n');

  return [
    {
      name: '1. Bestiário de Arton — Visão Geral & Regras',
      pages: [{
        name: 'Apresentação & Errata Aplicada',
        content: pageWrap(
          'Tormenta 20 — Bestiário de Arton (JdA)',
          `${actorDocs.length} atores • ${races.length} raças • ${powers.length} poderes • ${spells.length} magias • ${weapons.length} armas • ${equips.length} equipamentos • ${consumables.length} consumíveis • ${treasures.length} materiais/reagentes • ${tables.length} tabelas • ${macros.length} macros`,
          `<p>Este compêndio traz integralmente o <strong>Bestiário de Arton (Jogo do Ano)</strong> e o encarte <strong>Baú Secreto dos Monstros</strong>, com todas as correções da <strong>Errata oficial (p. 190)</strong> aplicadas diretamente às fichas, raças, magias e parceiros.</p>
          <h2>Ferramentas Rápidas</h2>
          ${listGrid('macro', macros.map((m) => m.name))}
          <h2>Tabelas de Rolagem</h2>
          ${listGrid('table', tables.map((t) => t.name))}
          <h2>Magias, Armas & Equipamentos</h2>
          ${listGrid('item', [...spells, ...weapons, ...equips])}`
        )
      }]
    },
    {
      name: '2. Chefes Finais — Mestre da Fonte & Vilão Modular',
      pages: [{
        name: 'Arquétipos de Chefes Finais (pp. 175–182)',
        content: pageWrap(
          'Chefes Finais',
          'Mestre da Fonte, Vilão Modular e Ankhenaten (Baú Secreto, p. 1)',
          `<p>Transforme qualquer criatura solo ou especial em uma batalha decisiva usando os arquétipos abaixo. Exemplo pronto: ${linkTag('actor', 'Ankhenaten (Chefe Final — Mestra da Fonte)')}.</p>
          <h2>Fontes de Poder (6)</h2>
          ${listGrid('item', fontes)}
          <h2>Emanações em 3 Estágios (4)</h2>
          ${listGrid('item', eman)}
          <h2>Partes do Vilão Modular (12)</h2>
          ${listGrid('item', partes)}`
        )
      }]
    },
    {
      name: '3. Raças Jogáveis, Bênçãos & Chassis',
      pages: [{
        name: 'Apêndice A + Baú Secreto',
        content: pageWrap(
          'Raças Jogáveis & Poderes Raciais',
          `${races.length} raças • ${racialPowers.length} poderes raciais, traços e chassis de golem`,
          `<h2>Raças (${races.length})</h2>
          ${listGrid('item', races)}
          <h2>Traços, Bênçãos Vampíricas, Poderes de Raça & Chassis (${racialPowers.length})</h2>
          ${listGrid('item', racialPowers)}
          <p>Consulte também ${linkTag('table', 'Tabela 1: Poderes de Raça (Heróis de Arton × Bestiário)')} para os poderes de raça de <em>Heróis de Arton</em> compatíveis.</p>`
        )
      }]
    },
    {
      name: '4. Parceiros, Engenhômatos & Familiares (Tabela A-2)',
      pages: [{
        name: 'Parceiros Completos (p. 183)',
        content: pageWrap(
          'Tabela A-2: Parceiros',
          `${parceiros.length} parceiros, montarias, engenhômatos e familiares (Errata: Chacal = Montaria Pequeno)`,
          listGrid('item', parceiros)
        )
      }]
    },
    {
      name: '5. Errata Oficial & Perigos',
      pages: [{
        name: 'Resumo da Errata (p. 190)',
        content: pageWrap(
          'Errata Oficial Aplicada',
          'Todas as 10 correções oficiais aplicadas na construção deste compêndio',
          `<ul>
            <li><strong>Grifilho (p. 88):</strong> tipo alterado para <em>Animal</em>.</li>
            <li><strong>Khelk’kar (p. 98):</strong> tipo alterado para <em>Monstro (khelk’kar)</em>.</li>
            <li><strong>Lâmias (pp. 101–103):</strong> tipo alterado para <em>Monstro (lâmia)</em>.</li>
            <li><strong>Saedius Caecilianus (p. 108):</strong> equipamento corrigido para <em>gládio certeiro</em> (${linkTag('item', 'Gládio')}).</li>
            <li><strong>Manotauro (p. 113):</strong> atributo alterado de Sab –2 para <em>Sab –1</em>.</li>
            <li><strong>Megalon (p. 117):</strong> escola corrigida para <em>Transmutação</em> (${linkTag('item', 'Megalon')}).</li>
            <li><strong>Nogg (p. 127):</strong> tipo alterado para <em>Construto</em>.</li>
            <li><strong>Salamandras (p. 152):</strong> tipo alterado para <em>Espírito (salamandra)</em>.</li>
            <li><strong>Vampiro (p. 183):</strong> atributos corrigidos para <em>Car +1, +1 em dois atributos (exceto Con), Con –1</em>.</li>
            <li><strong>Chacal (p. 183):</strong> parceiro corrigido para <em>Montaria (Pequeno)</em>.</li>
          </ul>
          <h2>Perigo Complexo</h2>
          <p>${linkTag('actor', 'Briga de Taverna')}</p>`
        )
      }]
    },
    {
      name: '6. Índice de Ameaças por ND (Apêndice B)',
      pages: [{
        name: 'Todas as Criaturas (ND 1/4 a ND S)',
        content: pageWrap(
          'Apêndice B: Criaturas por ND',
          `${actorDocs.length} atores catalogados (inclui Ankhenaten Chefe Final e Briga de Taverna)`,
          ndSections
        )
      }]
    },
    {
      name: '7. Licantropia, Armas, Materiais & Mercadorias',
      pages: [{
        name: 'Regras Especiais & Tesouros Extraíveis',
        content: pageWrap(
          'Licantropia, Equipamentos & Extração',
          `Personagens Lobisomens (pp. 109–111), Armas (pp. 71, 105), Acessório (p. 147), Mercadorias Falsificadas (p. 129) e ${treasures.length} materiais/reagentes`,
          `<h2>Personagens Licantropos — Lobisomem (${licantropia.length})</h2>
          <p>A licantropia é uma maldição mágica (curável por <em>Purificação</em> com aprimoramento de maldição). Use ${linkTag('macro', 'Teste de Licantropia (Lua & Violência)')} para rolar a resistência noturna.</p>
          ${listGrid('item', licantropia)}
          <h2>Armas (${weapons.length}) & Equipamentos (${equips.length})</h2>
          ${listGrid('item', [...weapons, ...equips])}
          <h2>Consumíveis, Venenos & Catalisadores (${consumables.length})</h2>
          ${listGrid('item', consumables)}
          <h2>Materiais Especiais & Reagentes Extraíveis (${treasures.length})</h2>
          ${listGrid('item', treasures)}`
        )
      }]
    }
  ];
}

module.exports = buildJournals;
