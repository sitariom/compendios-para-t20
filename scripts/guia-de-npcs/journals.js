#!/usr/bin/env node
/**
 * 6 Diários temáticos completos de PUB-GUIA-DE-NPCS (100% links @UUID, zero dump bruto).
 */

const { escapeHtml } = require('./helpers');

const ln = (kind, name) => `{{${kind}:${name}}}`;

function pageWrap(title, subtitle, bodyHtml) {
  return `<div style="font-family:inherit;line-height:1.45;">
    <h1 style="border-bottom:2px solid #800000;padding-bottom:4px;margin-bottom:4px;">${escapeHtml(title)}</h1>
    <p style="font-size:12px;opacity:.8;margin-top:0;"><em>${escapeHtml(subtitle)}</em></p>
    ${bodyHtml}
  </div>`;
}

function listGrid(kind, names) {
  if (!names.length) return '<p><em>Nenhum registro.</em></p>';
  return `<ul style="columns:2;column-gap:18px;font-size:13px;">${names.map((n) => `<li>${ln(kind, n)}</li>`).join('')}</ul>`;
}

function buildJournals({ actors = [], items = [], tables = [], macros = [] }) {
  const actorDocs = actors.map((a) => a.actorDoc || a);
  const itemDocs = items.map((e) => e.item);
  const lendas = actors.filter((a) => ['Lendas de Arton', 'Bônus'].includes(a.folderPath?.[0])).map((a) => a.actorDoc.name).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const povo = actors.filter((a) => !['Lendas de Arton', 'Bônus'].includes(a.folderPath?.[0])).map((a) => a.actorDoc.name).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const concedidos = itemDocs.filter((i) => i.type === 'poder' && i.system?.subtipo === 'concedido').map((i) => i.name);
  const parceiros = itemDocs.filter((i) => i.type === 'poder' && /^(Parceiro|Montaria):/.test(i.name)).map((i) => i.name);
  const truques = itemDocs.filter((i) => i.type === 'poder' && i.name.startsWith('Truque Mercenário:')).map((i) => i.name);
  const armas = itemDocs.filter((i) => i.type === 'arma').map((i) => i.name);
  const equips = itemDocs.filter((i) => i.type === 'equipamento').map((i) => i.name);
  const tesouros = itemDocs.filter((i) => i.type === 'tesouro').map((i) => i.name);
  const magias = itemDocs.filter((i) => i.type === 'magia').map((i) => i.name);

  const byNd = new Map();
  for (const d of actorDocs) {
    const nd = String(d.system?.attributes?.nd || '?');
    if (!byNd.has(nd)) byNd.set(nd, []);
    byNd.get(nd).push(d.name);
  }
  const ndOrder = ['1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', 'S', 'S+'];
  const ndSections = ndOrder
    .filter((nd) => byNd.has(nd))
    .map((nd) => `<h2>ND ${escapeHtml(nd)} (${byNd.get(nd).length})</h2>${listGrid('actor', byNd.get(nd).sort((a, b) => a.localeCompare(b, 'pt-BR')))}`)
    .join('\n');

  return [
    {
      name: '1. Guia de NPCs — Visão Geral & Ferramentas',
      pages: [{
        name: 'Apresentação',
        content: pageWrap(
          'Tormenta 20 — Guia de NPCs (JdA)',
          `${actorDocs.length} NPCs • ${concedidos.length} poderes concedidos • ${parceiros.length} parceiros/montarias • ${truques.length} truques mercenários • ${armas.length} armas • ${equips.length} equipamentos/artefatos • ${magias.length} magia • ${tesouros.length} tesouros • ${tables.length} tabelas • ${macros.length} macros`,
          `<p>Adaptação integral do suplemento <strong>Guia de NPCs (Jogo do Ano)</strong> com todas as personalidades lendárias, cidadãos comuns, itens específicos, artefatos, poderes concedidos de deuses menores, parceiros, a nova magia ${ln('item', 'Preparação de Batalha')} e o subsistema de Truques Mercenários.</p>
          <h2>Ferramentas Rápidas (Macros)</h2>${listGrid('macro', macros.map((m) => m.name))}
          <h2>Tabelas de Rolagem</h2>${listGrid('table', tables.map((t) => t.name))}`
        )
      }]
    },
    {
      name: '2. Lendas de Arton (Índice A–Z)',
      pages: [{
        name: 'Personalidades Lendárias',
        content: pageWrap(
          'Lendas de Arton',
          `${lendas.length} fichas completas (incluindo Bônus: Goblin do Cantinho)`,
          listGrid('actor', lendas)
        )
      }]
    },
    {
      name: '3. Povo de Arton & Mascotes',
      pages: [{
        name: 'Plebe, Templo, Lei, Crime, Corte & Mercenários',
        content: pageWrap(
          'Povo de Arton & Mascotes',
          `${povo.length} fichas genéricas e companheiros prontos para qualquer aventura`,
          listGrid('actor', povo)
        )
      }]
    },
    {
      name: '4. Poderes Concedidos, Parceiros & Truques Mercenários',
      pages: [{
        name: 'Opções de Personagem & Companhias',
        content: pageWrap(
          'Poderes, Parceiros & Truques',
          'Deuses Menores, Tabela de Parceiros e Personalização de Mercenários',
          `<h2>Poderes Concedidos de Deuses Menores (${concedidos.length})</h2>${listGrid('item', concedidos)}
          <h2>Parceiros & Montarias (${parceiros.length})</h2>${listGrid('item', parceiros)}
          <h2>Truques Mercenários (${truques.length})</h2>${listGrid('item', truques)}`
        )
      }]
    },
    {
      name: '5. Armas, Equipamentos, Artefatos & Magia',
      pages: [{
        name: 'Acervo Completo de Itens',
        content: pageWrap(
          'Armas, Equipamentos, Artefatos & Magia',
          `${armas.length} armas • ${equips.length} equipamentos/artefatos • ${tesouros.length} tesouros/reagentes • ${magias.length} magia`,
          `<h2>Nova Magia</h2>${listGrid('item', magias)}
          <h2>Armas (${armas.length})</h2>${listGrid('item', armas)}
          <h2>Armaduras, Acessórios & Artefatos (${equips.length})</h2>${listGrid('item', equips)}
          <h2>Tesouros & Reagentes (${tesouros.length})</h2>${listGrid('item', tesouros)}`
        )
      }]
    },
    {
      name: '6. Índice Completo por ND (ND 1/4 a ND S+)',
      pages: [{
        name: 'Criaturas por ND (p. 80)',
        content: pageWrap(
          'Índice por Nível de Desafio',
          `${actorDocs.length} atores catalogados de ND 1/4 até ND S+`,
          ndSections
        )
      }]
    }
  ];
}

module.exports = buildJournals;
