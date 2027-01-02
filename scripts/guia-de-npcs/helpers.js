#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3 de PUB-GUIA-DE-NPCS
 * (Tormenta 20 — Jogo do Ano — Guia de NPCs).
 *
 * PDF page = book page + 2 (ex.: Beluhga livro p. 4 = PDF p. 6; Criaturas por ND livro p. 80 = PDF p. 82).
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const {
  buildNpcActor,
  buildWeaponItem,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
} = require('../create-entry');
const { isVerifiedIconPath } = require('../icon-resolver');
const { stripRedundantSpeedText } = require('../lib/d24-token-rules');

const ROOT = path.resolve(__dirname, '..', '..');
const EXTRACAO_GZ_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-GUIA-DE-NPCS', 'extracao-universal.json.gz');
const FONTE_LABEL = 'Tormenta 20 — Guia de NPCs (JdA)';
const PDF_PAGE_OFFSET = 2;

const ICONS = {
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  destino: 'systems/tormenta20/icons/poderes/destino.webp',
  magia: 'systems/tormenta20/icons/poderes/magia.webp',
  concedido: 'systems/tormenta20/icons/poderes/concedidos.webp',
  natureza: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  monstros: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  dragoes: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  trovao: 'systems/tormenta20/icons/poderes/concedidos-energia.webp',
  espada: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  montante: 'systems/tormenta20/icons/itens/equipamentos/montante.webp',
  machado: 'systems/tormenta20/icons/itens/equipamentos/machado-de-batalha.webp',
  machadoGuerra: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
  maca: 'systems/tormenta20/icons/itens/equipamentos/maca.webp',
  cajado: 'systems/tormenta20/icons/itens/equipamentos/bordao.webp',
  adaga: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  pistola: 'systems/tormenta20/icons/itens/equipamentos/pistola.webp',
  besta: 'systems/tormenta20/icons/itens/equipamentos/besta-pesada.webp',
  armaduraPesada: 'systems/tormenta20/icons/itens/equipamentos/armadura-completa.webp',
  armaduraLeve: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  armaduraAcolchoada: 'systems/tormenta20/icons/itens/equipamentos/armadura-acolchoada.webp',
  escudo: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  anel: 'systems/tormenta20/icons/itens/itens-magicos/anel.webp',
  coroa: 'systems/tormenta20/icons/itens/itens-magicos/tiara.webp',
  bracelete: 'systems/tormenta20/icons/itens/itens-magicos/bracelete.webp',
  mascara: 'systems/tormenta20/icons/itens/itens-magicos/mascara.webp',
  gema: 'systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp',
  material: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  pergaminho: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  magiaConv: 'systems/tormenta20/icons/magias/conjurar-monstro.webp',
  defaultWebp: 'systems/tormenta20/icons/poderes/combate.webp'
};

function safeIcon(candidate, fallback = ICONS.defaultWebp) {
  if (candidate && !String(candidate).includes('icons/svg/') && isVerifiedIconPath(candidate)) {
    return candidate;
  }
  if (fallback && !String(fallback).includes('icons/svg/') && isVerifiedIconPath(fallback)) {
    return fallback;
  }
  return ICONS.defaultWebp;
}

const T = (rel) => {
  const clean = String(rel || '').replace(/^\/+/, '').replace(/\\/g, '/');
  const relPath = clean.startsWith('2mtt/') ? clean : `2mtt/${clean}`;
  const full = path.join(ROOT, 'assets', 'tokens', relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Token 2MTT ausente no disco: ${full}`);
  }
  return `modules/compendios-para-t20/assets/tokens/${relPath}`;
};

function sanitizeText(s) {
  return String(s || '')
    .replace(/João Rodrigues\s+jpcbrodrigues@gmail\.com/gi, '')
    .replace(/Felipe Sim[oõ]es de Almeida/gi, '')
    .replace(/\.{3}/g, '…')
    .replace(/\b([a-zà-ú]{5,})\s+\1\b/gi, '$1')
    .trim();
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sourceLabel(bookPage) {
  return bookPage ? `${FONTE_LABEL}, p. ${bookPage}` : FONTE_LABEL;
}

let _extracaoCache = null;
function loadExtracao() {
  if (!_extracaoCache && fs.existsSync(EXTRACAO_GZ_PATH)) {
    _extracaoCache = JSON.parse(zlib.gunzipSync(fs.readFileSync(EXTRACAO_GZ_PATH)).toString('utf8'));
  }
  return _extracaoCache;
}

function makePowerEntry({
  name,
  subtipo = 'geral',
  tipo = 'geral',
  page = null,
  img = ICONS.combate,
  description = '',
  tags = [],
  folderPath = null,
  effects = [],
  execucao = 'passive',
  custo = 0,
  alcance = '',
  resistencia = null,
  rolls = []
}) {
  const chosenImg = safeIcon(img, ICONS.combate);
  const desc = description.startsWith('<') ? description : `<p>${escapeHtml(sanitizeText(description))}</p>`;
  const item = buildItem({
    name,
    type: 'poder',
    img: chosenImg,
    description: desc,
    system: {
      tipo,
      subtipo,
      ativacao: { execucao, custo, qtd: '', condicao: '', especial: '' },
      ...(alcance ? { alcance } : {}),
      ...(resistencia ? { resistencia } : {}),
      ...(rolls.length ? { rolls } : {}),
      source: sourceLabel(page),
      tags: ['Guia de NPCs', 'JdA', ...tags]
    }
  });
  item.effects = [];
  return { item, effects, folderPath };
}

module.exports = {
  ROOT,
  EXTRACAO_GZ_PATH,
  FONTE_LABEL,
  PDF_PAGE_OFFSET,
  ICONS,
  safeIcon,
  T,
  sanitizeText,
  escapeHtml,
  sourceLabel,
  loadExtracao,
  makePowerEntry,
  stripRedundantSpeedText,
  buildNpcActor,
  buildWeaponItem,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
};
