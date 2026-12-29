#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3 de PUB-ATLAS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Atlas de Arton).
 *
 * PDF page = book page + 2 (ex.: PDF p. 472 = livro p. 470).
 * Regras estritas (Gates D1–D24):
 *  - ZERO ícones `icons/svg/*` (apenas `.webp` verificados).
 *  - Tokens exclusivamente em `assets/tokens/2mtt/*.png`.
 *  - ActiveEffects com chaves oficiais `tormenta20 1.5.015`.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const {
  buildHazardActor,
  buildWeaponItem,
  buildItem,
  buildActiveEffect
} = require('../create-entry');
const { isVerifiedIconPath } = require('../icon-resolver');

const ROOT = path.resolve(__dirname, '..', '..');
const EXTRACAO_GZ_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-ATLAS-DE-ARTON', 'extracao.json.gz');
const FONTE_LABEL = 'Tormenta 20 — Atlas de Arton (JdA)';
const PDF_PAGE_OFFSET = 2;

const ICONS = {
  // Gerais / Origens / Poderes
  origem: 'systems/tormenta20/icons/poderes/destino.webp',
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  magia: 'systems/tormenta20/icons/poderes/magia.webp',
  concedido: 'systems/tormenta20/icons/poderes/concedidos.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  natureza: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  monstros: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  dragoes: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  // Itens
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  mochila: 'systems/tormenta20/icons/itens/gerais/mochila.webp',
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  anel: 'systems/tormenta20/icons/itens/itens-magicos/anel.webp',
  grimorio: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
  livro: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  pergaminho: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  gema: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  ferramenta: 'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
  racao: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
  capa: 'systems/tormenta20/icons/itens/gerais/capa-pesada.webp',
  manto: 'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
  varinha: 'systems/tormenta20/icons/itens/gerais/varinha-arcana.webp',
  cajado: 'systems/tormenta20/icons/itens/gerais/cajado-arcano.webp',
  orbe: 'systems/tormenta20/icons/itens/gerais/orbe-cristalina.webp',
  // Fallback
  defaultWebp: 'systems/tormenta20/icons/poderes/destino.webp'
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

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sourceLabel(bookPage) {
  return bookPage ? `${FONTE_LABEL}, p. ${bookPage}` : FONTE_LABEL;
}

function sanitizeText(s) {
  return String(s || '')
    .replace(/Felipe Simões de Almeida\s+simoesfsa@gmail\.com/gi, '')
    .replace(/\.{3}/g, '…')
    .trim();
}

let _extracaoCache = null;
function loadExtracao() {
  if (!_extracaoCache && fs.existsSync(EXTRACAO_GZ_PATH)) {
    _extracaoCache = JSON.parse(zlib.gunzipSync(fs.readFileSync(EXTRACAO_GZ_PATH)).toString('utf8'));
  }
  return _extracaoCache;
}

function getPageText(bookPageOrPdfPage, isPdfPage = false) {
  const pNum = isPdfPage ? bookPageOrPdfPage : bookPageOrPdfPage + PDF_PAGE_OFFSET;
  const hit = loadExtracao()?.paginas?.find((p) => p.pagina === pNum);
  return hit ? sanitizeText(hit.texto) : '';
}

function makePowerEntry({
  name,
  subtipo = 'geral',
  page = null,
  img = ICONS.origem,
  description = '',
  tags = [],
  folderPath = null,
  effects = []
}) {
  const chosenImg = safeIcon(img, ICONS.origem);
  const desc = description.startsWith('<') ? description : `<p>${escapeHtml(sanitizeText(description))}</p>`;
  const item = buildItem({
    name,
    type: 'poder',
    img: chosenImg,
    description: desc,
    system: {
      tipo: 'geral',
      subtipo,
      ativacao: { execucao: 'passive', custo: 0, qtd: '', condicao: '', especial: '' },
      chatFlavor: '',
      tags: ['Atlas de Arton', 'JdA', ...tags],
      source: sourceLabel(page)
    }
  });
  item.effects = [];
  const builtEffects = effects.map((ef) =>
    buildActiveEffect({
      name: ef.name || name,
      img: safeIcon(ef.img || chosenImg, chosenImg),
      disabled: ef.disabled ?? true,
      transfer: ef.transfer ?? true,
      description: ef.description || '',
      origin: name,
      changes: ef.changes || [],
      flags: ef.flags || {}
    })
  );
  return { item, effects: builtEffects, folderPath };
}

module.exports = {
  ROOT,
  FONTE_LABEL,
  PDF_PAGE_OFFSET,
  ICONS,
  safeIcon,
  T,
  escapeHtml,
  sourceLabel,
  sanitizeText,
  loadExtracao,
  getPageText,
  makePowerEntry,
  buildHazardActor,
  buildWeaponItem,
  buildItem,
  buildActiveEffect
};
