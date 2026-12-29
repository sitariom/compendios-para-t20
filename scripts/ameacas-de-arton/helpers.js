#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3.4.x de PUB-AMEACAS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Ameaças de Arton).
 *
 * Regras estritas (Gates D1–D21 / tormenta20 1.5.015):
 *  - ZERO ícones `icons/svg/*` em itens v3 (usa exclusivamente `.webp` verificados).
 *  - Atributos em ActiveEffects: `system.atributos.<atr>.bonus` (NUNCA `.value`).
 *  - Pools PV/PM em ActiveEffects: `system.attributes.(pv|pm).bonus.total` (NUNCA `.bonus` puro).
 *  - Profundidade máxima de pastas `!folders!`: <= 3 (CONST.FOLDER_MAX_DEPTH = 3).
 *  - `makeArmorEntry` NÃO cria ActiveEffect redundante de Defesa que dobre `system.armadura.value`.
 */

const fs = require('fs');
const path = require('path');
const {
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildWeaponItem,
  buildArmorItem,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
} = require('../create-entry');
const { isVerifiedIconPath } = require('../icon-resolver');

const ROOT = path.resolve(__dirname, '..', '..');
const PDF_PAGES_DIR = path.join(ROOT, 'catalogo', 'materiais', 'PUB-AMEACAS-DE-ARTON', '_pages');
const EXTRACAO_GZ_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-AMEACAS-DE-ARTON', 'extracao.json.gz');
const FONTE_LABEL = 'Tormenta 20 — Ameaças de Arton (JdA)';
const PDF_PAGE_OFFSET = 2; // PDF p. 418 = livro p. 416

const ICONS = {
  // Armas
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  espadaBastarda: 'systems/tormenta20/icons/itens/equipamentos/espada-bastarda.webp',
  montante: 'systems/tormenta20/icons/itens/equipamentos/montante.webp',
  cimitarra: 'systems/tormenta20/icons/itens/equipamentos/cimitarra.webp',
  adaga: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  machado: 'systems/tormenta20/icons/itens/equipamentos/machado-de-batalha.webp',
  machadoGuerra: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
  maca: 'systems/tormenta20/icons/itens/equipamentos/maca.webp',
  martelo: 'systems/tormenta20/icons/itens/equipamentos/martelo-de-guerra.webp',
  clava: 'systems/tormenta20/icons/itens/equipamentos/clava.webp',
  tacape: 'systems/tormenta20/icons/itens/equipamentos/tacape.webp',
  bordao: 'systems/tormenta20/icons/itens/equipamentos/bordao.webp',
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  tridente: 'systems/tormenta20/icons/itens/equipamentos/tridente.webp',
  chicote: 'systems/tormenta20/icons/itens/equipamentos/chicote.webp',
  correnteEspinhos: 'systems/tormenta20/icons/itens/equipamentos/corrente-de-espinhos.webp',
  pistola: 'systems/tormenta20/icons/itens/equipamentos/pistola.webp',
  mosquete: 'systems/tormenta20/icons/itens/equipamentos/mosquete.webp',
  balas: 'systems/tormenta20/icons/itens/equipamentos/balas.webp',
  arcoCurto: 'systems/tormenta20/icons/itens/equipamentos/arco-curto.webp',
  arcoLongo: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
  zarabatana: 'systems/tormenta20/icons/itens/equipamentos/zarabatana.webp',
  shuriken: 'systems/tormenta20/icons/itens/equipamentos/shuriken.webp',
  // Armaduras & Escudos
  armaduraCouro: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  armaduraCompleta: 'systems/tormenta20/icons/itens/equipamentos/armadura-completa.webp',
  armaduraBatida: 'systems/tormenta20/icons/itens/equipamentos/couro-batido.webp',
  brunea: 'systems/tormenta20/icons/itens/equipamentos/brunea.webp',
  escudoLeve: 'systems/tormenta20/icons/itens/equipamentos/escudo-leve.webp',
  escudoPesado: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  // Gerais / Aventura / Vestuário / Esotéricos / Alquímicos / Alimentação / Recursos
  mochila: 'systems/tormenta20/icons/itens/gerais/mochila.webp',
  corda: 'systems/tormenta20/icons/itens/gerais/corda.webp',
  capaPesada: 'systems/tormenta20/icons/itens/gerais/capa-pesada.webp',
  capaEsvoacante: 'systems/tormenta20/icons/itens/gerais/capa-esvoacante.webp',
  mantoCerimonial: 'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
  trajeViajante: 'systems/tormenta20/icons/itens/gerais/traje-de-viajante.webp',
  trajeExplorador: 'systems/tormenta20/icons/itens/gerais/traje-explorador.webp',
  manopla: 'systems/tormenta20/icons/itens/gerais/manopla.webp',
  botas: 'systems/tormenta20/icons/itens/gerais/botas-reforcadas.webp',
  grimorio: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
  livro: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  balsamo: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
  bomba: 'systems/tormenta20/icons/itens/gerais/bomba.webp',
  essencia: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  essenciaAbissal: 'systems/tormenta20/icons/itens/gerais/essencia-abissal.webp',
  oleo: 'systems/tormenta20/icons/itens/gerais/oleo.webp',
  veneno: 'systems/tormenta20/icons/itens/gerais/veneno.webp',
  fogoAlquimico: 'systems/tormenta20/icons/itens/gerais/fogo-alquimico.webp',
  acido: 'systems/tormenta20/icons/itens/gerais/acido.webp',
  racao: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
  gema: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  materiaVermelha: 'systems/tormenta20/icons/itens/gerais/materia-vermelha.webp',
  adamante: 'systems/tormenta20/icons/itens/gerais/adamante.webp',
  ferramenta: 'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
  cajadoArcano: 'systems/tormenta20/icons/itens/gerais/cajado-arcano.webp',
  varinhaArcana: 'systems/tormenta20/icons/itens/gerais/varinha-arcana.webp',
  dente: 'systems/tormenta20/icons/itens/gerais/costela-de-lich.webp',
  // Mágicos & Artefatos
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  anel: 'systems/tormenta20/icons/itens/itens-magicos/anel.webp',
  pocao: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
  pocaoOleo: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  carapacaDemoniaca: 'systems/tormenta20/icons/itens/itens-magicos/carapaca-demoniaca.webp',
  caveiraMaldita: 'systems/tormenta20/icons/itens/itens-magicos/caveira-maldita.webp',
  cajadoPoder: 'systems/tormenta20/icons/itens/itens-magicos/cajado-do-poder.webp',
  cajadoDestruicao: 'systems/tormenta20/icons/itens/itens-magicos/cajado-da-destruicao.webp',
  mantoNoite: 'systems/tormenta20/icons/itens/itens-magicos/manto-da-noite.webp',
  coroa: 'systems/tormenta20/icons/itens/itens-magicos/coroa.webp',
  // Poderes & Ameaças
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  destino: 'systems/tormenta20/icons/poderes/destino.webp',
  magiaPoder: 'systems/tormenta20/icons/poderes/magia.webp',
  concedido: 'systems/tormenta20/icons/poderes/concedidos.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  natureza: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  monstros: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  dragoes: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  cauda: 'systems/tormenta20/icons/poderes/ameacas/cauda.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  auraCalor: 'systems/tormenta20/icons/poderes/ameacas/aura-de-calor.webp',
  cospeChamas: 'systems/tormenta20/icons/poderes/ameacas/cospe-chamas.webp',
  agarrar: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  dilacerar: 'systems/tormenta20/icons/poderes/ameacas/dilacerar.webp',
  ataqueTrevas: 'systems/tormenta20/icons/poderes/ameacas/ataque-trevas.webp',
  ataquePerf: 'systems/tormenta20/icons/poderes/ameacas/ataque-perfuracao.webp',
  furtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  // Raças
  racaDefault: 'systems/tormenta20/icons/racas/goblin.webp',
  // Magias
  magiaDefault: 'systems/tormenta20/icons/magias/orientacao.webp',
  magiaFogo: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
  magiaGelo: 'systems/tormenta20/icons/magias/toque-chocante.webp',
  magiaAcido: 'systems/tormenta20/icons/magias/acido.webp',
  magiaTrevas: 'systems/tormenta20/icons/magias/escuridao.webp',
  magiaLuz: 'systems/tormenta20/icons/magias/luz.webp',
  magiaDragao: 'systems/tormenta20/icons/magias/metamorfose.webp',
  // Fallback universal .webp (NUNCA SVG!)
  defaultWebp: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp'
};

let _validIcons = null;
function getValidIconsSet() {
  if (!_validIcons) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'valid-system-icons.json'), 'utf8'));
    _validIcons = new Set(Array.isArray(raw) ? raw : Object.keys(raw));
  }
  return _validIcons;
}

function safeIcon(candidate, fallback = ICONS.defaultWebp) {
  if (candidate && !String(candidate).includes('icons/svg/') && isVerifiedIconPath(candidate)) {
    return candidate;
  }
  if (fallback && !String(fallback).includes('icons/svg/') && isVerifiedIconPath(fallback)) {
    return fallback;
  }
  return ICONS.defaultWebp;
}

function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function pickIconBySlug(folderPrefix, name, fallback = ICONS.defaultWebp) {
  const slug = slugify(name);
  const all = [...getValidIconsSet()].filter((p) => p.startsWith(folderPrefix) && !p.includes('icons/svg/'));
  const exact = all.find((p) => slugify(path.basename(p, path.extname(p))) === slug);
  if (exact) return exact;
  const starts = all.find((p) => {
    const base = slugify(path.basename(p, path.extname(p)));
    return base.length >= 4 && (slug.startsWith(base) || base.startsWith(slug));
  });
  if (starts) return starts;
  return safeIcon(fallback);
}

const T = (rel) => {
  const normalized = String(rel || '').replace(/^\/+/, '').replace(/\\/g, '/');
  const full = path.join(ROOT, 'assets', 'tokens', normalized);
  if (!fs.existsSync(full)) {
    throw new Error(`Token 2MTT ausente no disco: ${full}`);
  }
  return `modules/compendios-para-t20/assets/tokens/${normalized}`;
};

const zlib = require('zlib');

let _extracaoCache = null;
function loadExtracao() {
  if (!_extracaoCache && fs.existsSync(EXTRACAO_GZ_PATH)) {
    _extracaoCache = JSON.parse(zlib.gunzipSync(fs.readFileSync(EXTRACAO_GZ_PATH)).toString('utf8'));
  }
  return _extracaoCache;
}

function getPageText(bookPageOrPdfPage, isPdfPage = false) {
  const pNum = isPdfPage ? bookPageOrPdfPage : bookPageOrPdfPage + PDF_PAGE_OFFSET;
  const file = path.join(PDF_PAGES_DIR, `p${String(pNum).padStart(3, '0')}.txt`);
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const ext = loadExtracao();
  const hit = ext?.paginas?.find((p) => p.pagina === pNum);
  return hit ? hit.texto : '';
}

function cleanPdfText(raw) {
  return String(raw || '')
    .replace(/Felipe Simões de Almeida\s+simoesfsa@gmail\.com/gi, '')
    .replace(/([A-Za-zÀ-ÿ])-\s*\n\s*([a-zà-ÿ])/g, '$1$2')
    .replace(/\r/g, '')
    .replace(/[ \t]*\n[ \t]*/g, ' ')
    .replace(/\s{2,}/g, ' ')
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

function sanitizeEllipsis(s) {
  return String(s || '').replace(/\.\.\.(\s*(?:<\/[^>]+>)?)$/g, '…$1');
}

function makeArmorEntry({
  name,
  isShield = false,
  tipo = isShield ? 'escudo' : 'leve',
  defesa = 2,
  penalidade = 0,
  espacos = 1,
  preco = 0,
  img = null,
  description = '',
  page = null,
  extraEffects = [],
  tags = [],
  folderPath = null
}) {
  const iconFallback = isShield ? ICONS.escudoLeve : (tipo === 'pesada' ? ICONS.armaduraCompleta : ICONS.armaduraCouro);
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/itens/equipamentos/', name, iconFallback), iconFallback);
  const cleanDesc = sanitizeEllipsis(description.startsWith('<') ? description : `<p>${description || name}</p>`);
  const item = buildArmorItem({
    name,
    isShield,
    img: chosenImg,
    description: cleanDesc,
    defesa,
    penalidade,
    espacos,
    preco
  });
  item.system.tipo = tipo;
  item.system.source = sourceLabel(page);
  item.system.chatFlavor = '';
  if (Array.isArray(tags) && tags.length) item.system.tags = tags;

  const entry = { item, effects: [...extraEffects] };
  if (folderPath) entry.folderPath = folderPath;
  return entry;
}

function makeWeaponEntry({
  name,
  empunhadura = 'uma',
  dano = '1d6',
  tipoDano = 'corte',
  criticoMargem = 20,
  criticoMultiplicador = 2,
  alcance = '',
  proposito = 'corpo-a-corpo',
  proficiencia = 'simples',
  preco = 0,
  espacos = 1,
  img = null,
  description = '',
  page = null,
  effects = [],
  tags = [],
  folderPath = null
}) {
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/itens/equipamentos/', name, ICONS.espadaLonga));
  const cleanDesc = sanitizeEllipsis(description.startsWith('<') ? description : `<p>${description || name}</p>`);
  const item = buildWeaponItem({
    name,
    img: chosenImg,
    description: cleanDesc,
    empunhadura,
    dano,
    tipoDano,
    criticoMargem,
    criticoMultiplicador,
    alcance,
    proposito,
    tipo: proposito,
    preco,
    espacos
  });
  item.system.proficiencia = proficiencia;
  item.system.source = sourceLabel(page);
  item.system.chatFlavor = '';
  if (Array.isArray(tags) && tags.length) item.system.tags = tags;
  const entry = { item, effects };
  if (folderPath) entry.folderPath = folderPath;
  return entry;
}

function makeGearEntry({
  name,
  type = 'equipamento',
  tipo = 'geral',
  subtipo = '',
  preco = 0,
  espacos = 1,
  qtd = 1,
  img = null,
  description = '',
  page = null,
  tags = [],
  systemExtra = {},
  effects = [],
  folderPath = null
}) {
  const fallback = type === 'consumivel' ? ICONS.balsamo : (type === 'tesouro' ? ICONS.gema : ICONS.mochila);
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/itens/', name, fallback), fallback);
  const cleanDesc = sanitizeEllipsis(description.startsWith('<') ? description : `<p>${description || name}</p>`);
  const item = buildItem({
    name,
    type,
    img: chosenImg,
    description: cleanDesc,
    system: {
      tipo,
      ...(subtipo ? { subtipo } : {}),
      preco,
      espacos,
      qtd,
      carregado: true,
      equipado: false,
      tags: Array.isArray(tags) ? tags : [],
      source: sourceLabel(page),
      chatFlavor: '',
      ...systemExtra
    }
  });
  item.system.chatFlavor = '';
  const entry = { item, effects };
  if (folderPath) entry.folderPath = folderPath;
  return entry;
}

function makePowerEntry({
  name,
  tipo = 'geral',
  subtipo = 'geral',
  execucao = 'passive',
  custo = 0,
  description = '',
  requisitos = '',
  img = null,
  page = null,
  tags = [],
  effects = [],
  folderPath = null
}) {
  const fallbackBySubtype = {
    combate: ICONS.combate,
    destino: ICONS.destino,
    magia: ICONS.magiaPoder,
    concedido: ICONS.concedido,
    tormenta: ICONS.tormenta,
    racial: ICONS.racaDefault,
    geral: ICONS.monstros
  };
  const fallback = fallbackBySubtype[subtipo] || fallbackBySubtype[tipo] || ICONS.monstros;
  const chosenImg = safeIcon(img, fallback);
  const baseDesc = sanitizeEllipsis(description.startsWith('<') ? description : `<p>${description}</p>`);
  const fullDesc = requisitos
    ? `${baseDesc}<p><strong>Pré-requisito:</strong> ${requisitos}</p>`
    : baseDesc;
  const item = buildItem({
    name,
    type: 'poder',
    img: chosenImg,
    description: fullDesc,
    system: {
      tipo,
      subtipo,
      tags: Array.isArray(tags) ? tags : [],
      ativacao: { execucao, custo, qtd: '', condicao: '', especial: '' },
      chatFlavor: '',
      source: sourceLabel(page)
    }
  });
  item.system.chatFlavor = '';
  const entry = { item, effects };
  if (folderPath) entry.folderPath = folderPath;
  return entry;
}

function makeSpellEntry({
  name,
  circulo = 1,
  tipo = 'arc',
  escola = 'evo',
  execucao = 'action',
  alcance = 'short',
  alvo = '',
  area = '',
  efeito = '',
  duracao = 'instant',
  resistencia = '',
  description = '',
  aprimoramentos = [],
  rolls = [],
  effects = [],
  page = null,
  img = null
}) {
  const safeDesc = sanitizeEllipsis(String(description || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia'));
  const safeRes = String(resistencia || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia');
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/magias/', name, ICONS.magiaDefault), ICONS.magiaDefault);
  const item = buildSpellItem({
    name,
    img: chosenImg,
    description: safeDesc.startsWith('<') ? safeDesc : `<p>${safeDesc}</p>`,
    circulo,
    tipo,
    escola,
    execucao,
    alcance,
    alvo,
    area,
    efeito,
    duracao,
    resistencia: safeRes,
    aprimoramentos,
    source: sourceLabel(page)
  });
  if (Array.isArray(rolls) && rolls.length) {
    item.system.rolls = rolls;
  }
  item.system.chatFlavor = '';
  return { item, effects };
}

function makeRaceEntry({
  name,
  description = '',
  atributos = {},
  atributosDinamicos = {},
  skills = [],
  size = 'med',
  displacement = 9,
  page = null,
  img = null,
  powerNames = [],
  tags = ['Ameaças de Arton', 'JdA'],
  folderPath = ['Raças']
}) {
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/racas/', name, ICONS.racaDefault), ICONS.racaDefault);
  const cleanDesc = sanitizeEllipsis(description.startsWith('<') ? description : `<p>${description}</p>`);
  let dynObj;
  if (typeof atributosDinamicos === 'string') {
    dynObj = { value: {}, description: atributosDinamicos };
  } else if (atributosDinamicos && typeof atributosDinamicos === 'object' && typeof atributosDinamicos.description === 'string') {
    dynObj = { value: atributosDinamicos.value || {}, description: atributosDinamicos.description };
  } else {
    const q = Number(atributosDinamicos?.qtd || 0);
    const v = Number(atributosDinamicos?.valor || 0);
    const ex = Array.isArray(atributosDinamicos?.excluidos) ? atributosDinamicos.excluidos : [];
    const dynDesc = q > 0
      ? `+${v || 1} em ${q} atributo(s) à sua escolha${ex.length ? ` (exceto ${ex.join(', ')})` : ''}.`
      : '';
    dynObj = { value: {}, description: dynDesc };
  }
  const item = buildItem({
    name,
    type: 'race',
    img: chosenImg,
    description: cleanDesc,
    system: {
      source: sourceLabel(page),
      tags,
      chatFlavor: '',
      atributos: {
        for: Number(atributos.for || 0),
        des: Number(atributos.des || 0),
        con: Number(atributos.con || 0),
        int: Number(atributos.int || 0),
        sab: Number(atributos.sab || 0),
        car: Number(atributos.car || 0)
      },
      atributosDinamicos: dynObj,
      skills: Array.isArray(skills) ? skills : [],
      size,
      displacement,
      grants: []
    }
  });
  item.system.chatFlavor = '';
  const entry = { item, effects: [], _grantPowerNames: powerNames };
  if (folderPath) entry.folderPath = folderPath;
  return entry;
}

module.exports = {
  ROOT,
  FONTE_LABEL,
  PDF_PAGE_OFFSET,
  ICONS,
  T,
  safeIcon,
  slugify,
  pickIconBySlug,
  getPageText,
  cleanPdfText,
  escapeHtml,
  sourceLabel,
  sanitizeEllipsis,
  makeArmorEntry,
  makeWeaponEntry,
  makeGearEntry,
  makePowerEntry,
  makeSpellEntry,
  makeRaceEntry,
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildWeaponItem,
  buildArmorItem,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
};
