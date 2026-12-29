#!/usr/bin/env node
/**
 * Tema cartográfico RGBA seguro para temas claros e escuros do Foundry VTT v13
 * usado exclusivamente em PUB-ATLAS-DE-ARTON.
 */

const { escapeHtml } = require('./helpers');

const JOURNAL_NAMES = {
  intro: 'Atlas de Arton — Introdução, História & Calendário',
  cap1: 'Atlas de Arton — Capítulo 1: O Reinado',
  cap2: 'Atlas de Arton — Capítulo 2: Além do Reinado',
  cap3: 'Atlas de Arton — Capítulo 3: Além de Arton',
  cap4: 'Atlas de Arton — Capítulo 4: Organizações',
  cap5: 'Atlas de Arton — Capítulo 5: Vida em Arton & Vigintílogo',
  indice: 'Atlas de Arton — Índice Completo & Origens Regionais'
};

const HUB_ITEMS = [
  ['intro', 'Intro & Calendário'],
  ['cap1', 'Cap. 1: O Reinado'],
  ['cap2', 'Cap. 2: Além do Reinado'],
  ['cap3', 'Cap. 3: Além de Arton'],
  ['cap4', 'Cap. 4: Organizações'],
  ['cap5', 'Cap. 5: Vida & Lei'],
  ['indice', 'Índice Completo']
];

const jLink = (kind, name) => `{{${kind}:${name}}}`;

function hubNav(activeKey) {
  const pills = HUB_ITEMS.map(([k, label]) => {
    const active = k === activeKey;
    const bg = active ? 'rgba(176,132,54,0.28)' : 'rgba(42,74,112,0.12)';
    const bd = active ? 'rgba(176,132,54,0.85)' : 'rgba(42,74,112,0.35)';
    return `<span style="display:inline-block;padding:3px 8px;margin:2px 4px 2px 0;border-radius:4px;border:1px solid ${bd};background:${bg};font-size:12px;">${active ? `<strong>${escapeHtml(label)}</strong>` : jLink('journal', JOURNAL_NAMES[k])}</span>`;
  }).join('');
  return `<nav style="margin:0 0 12px;padding:6px 8px;border:1px solid rgba(42,74,112,0.30);border-radius:5px;background:rgba(42,74,112,0.06);">${pills}</nav>`;
}

function sectionH2(title, count = null) {
  const badge = count !== null ? ` <span style="font-size:12px;opacity:0.78;font-weight:normal;">(${count})</span>` : '';
  return `<h2 style="margin:14px 0 6px;padding-bottom:3px;border-bottom:2px solid rgba(176,132,54,0.55);color:inherit;">${escapeHtml(title)}${badge}</h2>`;
}

function callout(title, html, tone = 'info') {
  const palette = {
    info: ['rgba(42,74,112,0.10)', '#2a4a70'],
    gold: ['rgba(176,132,54,0.12)', '#b08436'],
    warn: ['rgba(168,78,36,0.11)', '#a84e24']
  };
  const [bg, border] = palette[tone] || palette.info;
  return `<div style="margin:10px 0;padding:8px 12px;border-left:4px solid ${border};background:${bg};border-radius:0 5px 5px 0;"><strong>${escapeHtml(title)}</strong><div style="margin-top:4px;">${html}</div></div>`;
}

function styledTable(headers, rows, alignCenterCols = []) {
  const ths = headers.map((h, i) => `<th style="padding:5px 8px;border-bottom:2px solid rgba(176,132,54,0.55);text-align:${alignCenterCols.includes(i) ? 'center' : 'left'};">${escapeHtml(h)}</th>`).join('');
  const trs = rows.map((r, ri) => {
    const bg = ri % 2 === 0 ? 'rgba(42,74,112,0.04)' : 'transparent';
    const tds = r.map((cell, i) => `<td style="padding:4px 8px;border-bottom:1px solid rgba(42,74,112,0.18);text-align:${alignCenterCols.includes(i) ? 'center' : 'left'};vertical-align:top;">${cell}</td>`).join('');
    return `<tr style="background:${bg};">${tds}</tr>`;
  }).join('');
  return `<table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:13px;"><thead><tr style="background:rgba(42,74,112,0.12);">${ths}</tr></thead><tbody>${trs}</tbody></table>`;
}

function gridLinks(kind, docs, cols = 3) {
  const items = [...docs]
    .sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt-BR'))
    .map((d) => `<div style="padding:2px 4px;font-size:12.5px;">${jLink(kind, d.name)}</div>`)
    .join('');
  return `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:2px 10px;margin:6px 0;">${items}</div>`;
}

function pageWrap(title, subtitle, bodyHtml, { hubKey, prev = null, next = null } = {}) {
  const footer = (prev || next)
    ? `<hr style="border:none;border-top:1px solid rgba(176,132,54,0.40);margin:14px 0 6px;" /><div style="display:flex;justify-content:space-between;font-size:12px;opacity:0.85;"><span>${prev ? `← ${escapeHtml(prev)}` : ''}</span><span>${next ? `${escapeHtml(next)} →` : ''}</span></div>`
    : '';
  return `<article style="line-height:1.45;">
    ${hubNav(hubKey)}
    <header style="margin-bottom:10px;padding:8px 12px;border-radius:6px;background:linear-gradient(90deg,rgba(42,74,112,0.16),rgba(176,132,54,0.10));border-left:5px solid #b08436;">
      <h1 style="margin:0;border:none;font-size:20px;">${escapeHtml(title)}</h1>
      ${subtitle ? `<p style="margin:3px 0 0;font-size:12.5px;opacity:0.85;">${escapeHtml(subtitle)}</p>` : ''}
    </header>
    ${bodyHtml}
    ${footer}
  </article>`;
}

module.exports = {
  JOURNAL_NAMES,
  jLink,
  hubNav,
  sectionH2,
  callout,
  styledTable,
  gridLinks,
  pageWrap
};
