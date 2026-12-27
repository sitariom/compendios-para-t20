#!/usr/bin/env node
/**
 * Design system compartilhado para os Diários de PUB-DEUSES-DE-ARTON (Foundry VTT v13).
 * Paleta dourado-sacro / carmesim compatível com modo claro e escuro via RGBA translúcidos.
 */

const { escapeHtml } = require('./helpers');

const JOURNAL_NAMES = {
  intro: 'Deuses de Arton — Panteão & Guia do Devoto',
  classes: 'Deuses de Arton — Ordens, Sacerdotes & Frade',
  distincoes: 'Deuses de Arton — Guia de Distinções Divinas',
  deuses: 'Deuses de Arton — Dossiês dos 20 Deuses Maiores',
  menores: 'Deuses de Arton — Deuses Menores, Antigos & Artefatos',
  bestiario: 'Deuses de Arton — Bestiário Divino & Perigos',
  indice: 'Deuses de Arton — Índice Completo de Compêndios'
};

const T = {
  section: 'font-family: inherit; line-height: 1.48;',
  nav: 'display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 10px; margin: 0 0 1em; background: rgba(168, 128, 38, 0.11); border: 1px solid rgba(168, 128, 38, 0.34); border-radius: 6px; align-items: center; font-size: 0.9em;',
  navLabel: 'font-weight: 700; margin-right: 4px; opacity: 0.88;',
  navPill: 'display: inline-block; padding: 2px 9px; border-radius: 12px; background: rgba(255, 255, 255, 0.32); border: 1px solid rgba(168, 128, 38, 0.35); text-decoration: none;',
  navActive: 'display: inline-block; padding: 2px 9px; border-radius: 12px; background: rgba(139, 46, 46, 0.22); border: 1px solid rgba(168, 128, 38, 0.55); font-weight: 700;',
  subtitle: 'margin: -0.35em 0 0.9em; opacity: 0.82; font-size: 0.95em;',
  table: 'width: 100%; border-collapse: collapse; margin: 0.55em 0 1em; font-size: 0.92em;',
  th: 'border: 1px solid rgba(168, 128, 38, 0.38); background: rgba(168, 128, 38, 0.16); padding: 5px 7px; text-align: left; font-weight: 700;',
  thC: 'border: 1px solid rgba(168, 128, 38, 0.38); background: rgba(168, 128, 38, 0.16); padding: 5px 7px; text-align: center; font-weight: 700;',
  td: 'border: 1px solid rgba(168, 128, 38, 0.24); padding: 4px 7px; vertical-align: top;',
  tdC: 'border: 1px solid rgba(168, 128, 38, 0.24); padding: 4px 7px; text-align: center; vertical-align: top;',
  grid: 'display: grid; grid-template-columns: repeat(auto-fill, minmax(225px, 1fr)); gap: 3px 12px; margin: 0.35em 0 0.9em; padding: 6px 10px; background: rgba(168, 128, 38, 0.06); border-left: 3px solid rgba(168, 128, 38, 0.42); border-radius: 0 4px 4px 0; font-size: 0.9em;',
  gridItem: 'padding: 1px 0;',
  calloutInfo: 'border-left: 3px solid #b78a2e; background: rgba(183, 138, 46, 0.08); padding: 8px 12px; margin: 0.7em 0; border-radius: 0 4px 4px 0;',
  calloutWarn: 'border-left: 3px solid #8b2e2e; background: rgba(139, 46, 46, 0.08); padding: 8px 12px; margin: 0.7em 0; border-radius: 0 4px 4px 0;',
  calloutTip: 'border-left: 3px solid #2f855a; background: rgba(47, 133, 90, 0.08); padding: 8px 12px; margin: 0.7em 0; border-radius: 0 4px 4px 0;',
  h2: 'border-bottom: 1px solid rgba(168, 128, 38, 0.38); padding-bottom: 3px; margin-top: 1.1em;',
  footer: 'margin-top: 1.3em; padding-top: 0.55em; border-top: 1px dashed rgba(168, 128, 38, 0.4); font-size: 0.88em; opacity: 0.82; display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap;',
  badge: 'display: inline-block; padding: 1px 7px; border-radius: 10px; font-size: 0.82em; font-weight: 600; background: rgba(168, 128, 38, 0.16); border: 1px solid rgba(168, 128, 38, 0.32); margin-left: 4px;'
};

function jLink(kind, name, label = null) {
  return `{{${kind}:${name}${label ? `|${label}` : ''}}}`;
}

function hubNav(activeKey) {
  const entries = [
    ['intro', 'Panteão & Devotos'],
    ['classes', 'Ordens & Frade'],
    ['distincoes', 'Distinções'],
    ['deuses', '20 Deuses Maiores'],
    ['menores', 'Menores, Antigos & Artefatos'],
    ['bestiario', 'Bestiário & Perigos'],
    ['indice', 'Índice Completo']
  ];
  const pills = entries.map(([key, label]) => {
    if (key === activeKey) return `<span style="${T.navActive}">${escapeHtml(label)}</span>`;
    return `<span style="${T.navPill}">${jLink('journal', JOURNAL_NAMES[key], label)}</span>`;
  });
  return `<nav class="t20-hub-nav" style="${T.nav}"><span style="${T.navLabel}">Navegação Rápida:</span> ${pills.join(' ')}</nav>`;
}

function styledTable(headers, rows, centerCols = []) {
  const center = new Set(centerCols);
  const thead = headers
    .map((h, i) => `<th style="${center.has(i) ? T.thC : T.th}">${escapeHtml(h)}</th>`)
    .join('');
  const tbody = rows
    .map((r) => `<tr>${r.map((cell, i) => `<td style="${center.has(i) ? T.tdC : T.td}">${cell}</td>`).join('')}</tr>`)
    .join('\n');
  return `<table style="${T.table}"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`;
}

function gridLinks(kind, docs) {
  if (!docs || docs.length === 0) return '<p><em>Nenhum registro.</em></p>';
  const sorted = [...docs].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const cells = sorted.map((d) => `<div style="${T.gridItem}">• ${jLink(kind, d.name)}</div>`).join('');
  return `<div class="t20-index-grid" style="${T.grid}">${cells}</div>`;
}

function callout(title, bodyHtml, tone = 'info') {
  const st = tone === 'warn' ? T.calloutWarn : (tone === 'tip' ? T.calloutTip : T.calloutInfo);
  return `<aside style="${st}"><strong>${escapeHtml(title)}</strong><div style="margin-top:3px;">${bodyHtml}</div></aside>`;
}

function sectionH2(title, count = null) {
  const badge = count !== null ? ` <span style="${T.badge}">${count}</span>` : '';
  return `<h2 style="${T.h2}">${escapeHtml(title)}${badge}</h2>`;
}

function pageFooter(prevText = '', nextText = '') {
  const left = prevText ? `<span>← <em>${escapeHtml(prevText)}</em></span>` : '<span></span>';
  const right = nextText ? `<span><em>${escapeHtml(nextText)}</em> →</span>` : '<span></span>';
  return `<footer class="t20-journal-nav" style="${T.footer}">${left}${right}</footer>`;
}

function pageWrap(title, subtitle, bodyHtml, { hubKey = null, prev = '', next = '', cls = '' } = {}) {
  const nav = hubKey ? hubNav(hubKey) : '';
  const sub = subtitle ? `<p style="${T.subtitle}">${subtitle}</p>` : '';
  const foot = (prev || next) ? pageFooter(prev, next) : '';
  return `<section class="t20-journal-page ${cls}" style="${T.section}">${nav}<h1>${escapeHtml(title)}</h1>${sub}${bodyHtml}${foot}</section>`;
}

module.exports = {
  JOURNAL_NAMES,
  T,
  jLink,
  hubNav,
  styledTable,
  gridLinks,
  callout,
  sectionH2,
  pageFooter,
  pageWrap
};
