#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3 de PUB-BESTIARIO-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Bestiário de Arton).
 *
 * PDF page = book page + 4 (ex.: PDF p. 188 = livro p. 184).
 * Regras estritas (Gates D1–D25):
 *  - ZERO `icons/svg/*` em itens/poderes/magias/raças.
 *  - Tokens exclusivamente PNGs quadrados em `assets/tokens/2mtt/*.png`.
 *  - ActiveEffects: `system.atributos.<atr>.bonus`, `system.attributes.(pv|pm).bonus.total`,
 *    somente as 13 chaves válidas de `system.tracos.resistencias.*`,
 *    e `system.modificadores.pericias.resistencia` (`disabled: true`) para magia/medo/mental.
 *  - Biografia dupla voz (`#800000` citação única + `#006400` sem travessão + body >= 180 chars + `Fonte:`).
 *  - `maxDepth <= 3` (`CONST.FOLDER_MAX_DEPTH = 3`).
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const {
  buildNpcActor,
  buildHazardActor,
  buildWeaponItem,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
} = require('../create-entry');
const { isVerifiedIconPath } = require('../icon-resolver');
const { detId } = require('../lib/v3-pack-writer');
const { stripRedundantSpeedText } = require('../lib/d24-token-rules');

const ROOT = path.resolve(__dirname, '..', '..');
const EXTRACAO_GZ_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-BESTIARIO-DE-ARTON', 'extracao.json.gz');
const FONTE_LABEL = 'Tormenta 20 — Bestiário de Arton (JdA)';
const PDF_PAGE_OFFSET = 4;

const ICONS = {
  // Poderes / Gerais
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  destino: 'systems/tormenta20/icons/poderes/destino.webp',
  magia: 'systems/tormenta20/icons/poderes/magia.webp',
  concedido: 'systems/tormenta20/icons/poderes/concedidos.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  natureza: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  monstros: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  dragoes: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  trevas: 'systems/tormenta20/icons/poderes/tormenta.webp',
  luz: 'systems/tormenta20/icons/poderes/concedidos.webp',
  // Raças
  racaElfo: 'systems/tormenta20/icons/racas/elfo.webp',
  racaMedusa: 'systems/tormenta20/icons/racas/medusa.webp',
  racaMinotauro: 'systems/tormenta20/icons/racas/minotauro.webp',
  racaGoblin: 'systems/tormenta20/icons/racas/goblin.webp',
  racaOsteon: 'systems/tormenta20/icons/racas/osteon.webp',
  racaGolem: 'systems/tormenta20/icons/racas/golem.webp',
  racaTrog: 'systems/tormenta20/icons/racas/trog.webp',
  racaLefou: 'systems/tormenta20/icons/racas/lefou.webp',
  racaDefault: 'systems/tormenta20/icons/racas/humano.webp',
  // Armas / Itens / Magias
  espada: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  machado: 'systems/tormenta20/icons/itens/equipamentos/machado-de-batalha.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  arco: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
  armadura: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  armaduraCouro: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  escudo: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  gemaElem: 'systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp',
  veneno: 'systems/tormenta20/icons/itens/gerais/veneno.webp',
  essencia: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  material: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  orbe: 'systems/tormenta20/icons/itens/gerais/orbe-cristalina.webp',
  comida: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
  pergaminho: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  ferramenta: 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
  bomba: 'systems/tormenta20/icons/itens/gerais/bomba.webp',
  magiaTrans: 'systems/tormenta20/icons/poderes/magia.webp',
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

function getPageText(bookPageOrPdfPage, isPdfPage = false) {
  const pNum = isPdfPage ? bookPageOrPdfPage : bookPageOrPdfPage + PDF_PAGE_OFFSET;
  const hit = loadExtracao()?.paginas?.find((p) => p.pagina === pNum);
  return hit ? sanitizeText(hit.texto) : '';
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
  custo = 0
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
      chatFlavor: '',
      tags: ['Bestiário de Arton', 'JdA', ...tags],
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
  detId,
  sanitizeText,
  escapeHtml,
  sourceLabel,
  loadExtracao,
  getPageText,
  stripRedundantSpeedText,
  makePowerEntry,
  buildNpcActor,
  buildHazardActor,
  buildWeaponItem,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
};
