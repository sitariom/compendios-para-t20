#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3.2.1 de PUB-HEROIS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Heróis de Arton).
 */

const fs = require('fs');
const path = require('path');
const {
  buildNpcActor,
  buildHazardActor,
  buildBaseActor,
  buildPropertyItem,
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
const EXTRACAO_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-HEROIS-DE-ARTON', 'extracao.json');
const FONTE_LABEL = 'Tormenta 20 — Heróis de Arton (JdA)';
const PDF_PAGE_OFFSET = 2; // PDF p. 10 = livro p. 8

const ICONS = {
  // Armas
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  montante: 'systems/tormenta20/icons/itens/equipamentos/montante.webp',
  adaga: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  machado: 'systems/tormenta20/icons/itens/equipamentos/machado-de-batalha.webp',
  machadoGuerra: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
  maca: 'systems/tormenta20/icons/itens/equipamentos/maca.webp',
  martelo: 'systems/tormenta20/icons/itens/equipamentos/martelo-de-guerra.webp',
  clava: 'systems/tormenta20/icons/itens/equipamentos/clava.webp',
  bordao: 'systems/tormenta20/icons/itens/equipamentos/bordao.webp',
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  tridente: 'systems/tormenta20/icons/itens/equipamentos/tridente.webp',
  alabarda: 'systems/tormenta20/icons/itens/equipamentos/alabarda.webp',
  foice: 'systems/tormenta20/icons/itens/equipamentos/foice.webp',
  cimitarra: 'systems/tormenta20/icons/itens/equipamentos/cimitarra.webp',
  florete: 'systems/tormenta20/icons/itens/equipamentos/florete.webp',
  chicote: 'systems/tormenta20/icons/itens/equipamentos/chicote.webp',
  arcoCurto: 'systems/tormenta20/icons/itens/equipamentos/arco-curto.webp',
  arcoLongo: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
  bestaLeve: 'systems/tormenta20/icons/itens/equipamentos/besta-leve.webp',
  bestaPesada: 'systems/tormenta20/icons/itens/equipamentos/besta-pesada.webp',
  funda: 'systems/tormenta20/icons/itens/equipamentos/funda.webp',
  pistola: 'systems/tormenta20/icons/itens/equipamentos/pistola.webp',
  mosquete: 'systems/tormenta20/icons/itens/equipamentos/mosquete.webp',
  azagaia: 'systems/tormenta20/icons/itens/equipamentos/azagaia.webp',
  balas: 'systems/tormenta20/icons/itens/equipamentos/balas.webp',
  flechas: 'systems/tormenta20/icons/itens/equipamentos/flechas.webp',
  virotes: 'systems/tormenta20/icons/itens/equipamentos/virotes.webp',
  // Armaduras & Escudos
  acolchoada: 'systems/tormenta20/icons/itens/equipamentos/armadura-acolchoada.webp',
  couro: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  gibao: 'systems/tormenta20/icons/itens/equipamentos/gibao-peles.webp',
  brunea: 'systems/tormenta20/icons/itens/equipamentos/brunea.webp',
  couraca: 'systems/tormenta20/icons/itens/equipamentos/couraca.webp',
  cota: 'systems/tormenta20/icons/itens/equipamentos/cota-malha.webp',
  loriga: 'systems/tormenta20/icons/itens/equipamentos/loriga-segmentada.webp',
  meiaArmadura: 'systems/tormenta20/icons/itens/equipamentos/meia-armadura.webp',
  armaduraCompleta: 'systems/tormenta20/icons/itens/equipamentos/armadura-completa.webp',
  escudoLeve: 'systems/tormenta20/icons/itens/equipamentos/escudo-leve.webp',
  escudoPesado: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  // Gerais / Consumíveis / Mágicos / Tesouros / Bases
  mochila: 'systems/tormenta20/icons/itens/gerais/mochila.webp',
  ferramenta: 'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
  vestuario: 'systems/tormenta20/icons/itens/gerais/traje-de-viajante.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  esoterico: 'systems/tormenta20/icons/itens/gerais/varinha-arcana.webp',
  balsamo: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
  essencia: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  oleo: 'systems/tormenta20/icons/itens/gerais/oleo.webp',
  veneno: 'systems/tormenta20/icons/itens/gerais/veneno.webp',
  pocao: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  pergaminho: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  anel: 'systems/tormenta20/icons/itens/itens-magicos/anel.webp',
  botas: 'systems/tormenta20/icons/itens/itens-magicos/botas-velozes.webp',
  manto: 'systems/tormenta20/icons/itens/itens-magicos/manto-da-noite.webp',
  coroa: 'systems/tormenta20/icons/itens/itens-magicos/coroa.webp',
  gema: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  joia: 'systems/tormenta20/icons/itens/gerais/joia-familia.webp',
  livro: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
  comida: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
  animal: 'systems/tormenta20/icons/itens/gerais/cavalo.webp',
  // Poderes
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  destino: 'systems/tormenta20/icons/poderes/destino.webp',
  magiaPoder: 'systems/tormenta20/icons/poderes/magia.webp',
  concedido: 'systems/tormenta20/icons/poderes/concedidos.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  origem: 'systems/tormenta20/icons/poderes/origem.webp',
  ataqueEsp: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  resist: 'systems/tormenta20/icons/poderes/classes/combatentes/resistencia-dano.webp',
  // Ataques naturais / habilidades ameaças
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  sopro: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  furtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  venenoPoder: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  visao: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
  // Fallbacks verificados em .webp (zero SVG em macros/tabelas/itens v3)
  svgSkills: 'systems/tormenta20/icons/poderes/destino.webp',
  svgArmor: 'systems/tormenta20/icons/svg/armor-vest.svg',
  svgPotion: 'systems/tormenta20/icons/svg/potion-ball.svg',
  svgScroll: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  svgChair: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp'
};

let _validIcons = null;
function getValidIconsSet() {
  if (!_validIcons) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'valid-system-icons.json'), 'utf8'));
    _validIcons = new Set(Array.isArray(raw) ? raw : Object.keys(raw));
  }
  return _validIcons;
}

function safeIcon(candidate, fallback = ICONS.svgSkills) {
  if (candidate && isVerifiedIconPath(candidate)) return candidate;
  if (isVerifiedIconPath(fallback)) return fallback;
  return ICONS.svgSkills;
}

function pickIconBySlug(folderPrefix, name, fallback = ICONS.svgSkills) {
  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = norm(name);
  const all = [...getValidIconsSet()].filter((p) => p.startsWith(folderPrefix));
  const exact = all.find((p) => norm(path.basename(p, path.extname(p))) === slug);
  if (exact) return exact;
  const starts = all.find((p) => slug.startsWith(norm(path.basename(p, path.extname(p)))) || norm(path.basename(p, path.extname(p))).startsWith(slug));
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

let _extracao = null;
function loadExtracao() {
  if (!_extracao) _extracao = JSON.parse(fs.readFileSync(EXTRACAO_PATH, 'utf8'));
  return _extracao;
}

function getPageText(pdfPageNum) {
  const ext = loadExtracao();
  const pg = ext.paginas.find((p) => p.pagina === pdfPageNum);
  return pg ? pg.texto : '';
}

function getPageRangeText(pdfStart, pdfEnd) {
  const out = [];
  for (let p = pdfStart; p <= pdfEnd; p++) out.push(getPageText(p));
  return out.join('\n\n');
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
  extraEffects = []
}) {
  const iconFallback = isShield ? ICONS.escudoLeve : (tipo === 'pesada' ? ICONS.armaduraCompleta : ICONS.couro);
  const chosenImg = safeIcon(img, iconFallback);
  const item = buildArmorItem({
    name,
    isShield,
    img: chosenImg,
    description: description || `<p>${name}.</p>`,
    defesa,
    penalidade: penalidade > 0 ? -penalidade : penalidade,
    espacos,
    preco
  });
  item.system.tipo = tipo;
  item.system.source = sourceLabel(page);
  item.system.chatFlavor = '';

  const changes = [];
  if (defesa) changes.push({ key: 'system.attributes.defesa.outros', mode: 2, value: String(defesa) });
  if (penalidade) {
    const pVal = penalidade > 0 ? -penalidade : penalidade;
    changes.push(
      { key: 'system.pericias.acro.outros', mode: 2, value: String(pVal) },
      { key: 'system.pericias.furt.outros', mode: 2, value: String(pVal) },
      { key: 'system.pericias.ladi.outros', mode: 2, value: String(pVal) }
    );
  }
  const effects = [];
  if (changes.length) {
    effects.push(buildActiveEffect({
      name: `${isShield ? 'Escudo' : 'Armadura'}: ${name} (+${defesa} Def${penalidade ? ` / -${Math.abs(penalidade)} PDA` : ''})`,
      img: chosenImg,
      transfer: true,
      disabled: false,
      description: `Concede +${defesa} na Defesa${penalidade ? ` e penalidade de armadura ${-Math.abs(penalidade)}` : ''}.`,
      origin: name,
      changes
    }));
  }
  for (const ef of extraEffects) effects.push(ef);
  return { item, effects };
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
  effects = []
}) {
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/itens/equipamentos/', name, ICONS.espadaLonga));
  const item = buildWeaponItem({
    name,
    img: chosenImg,
    description: description || `<p>${name}.</p>`,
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
  return { item, effects };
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
  const item = buildItem({
    name,
    type,
    img: chosenImg,
    description: description || `<p>${name}.</p>`,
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
  subtipo = 'combate',
  execucao = 'passive',
  custo = 0,
  description = '',
  requisitos = '',
  img = null,
  page = null,
  tags = [],
  effects = [],
  folderPath = null,
  origemMeta = null
}) {
  const fallbackBySubtype = {
    combate: ICONS.combate,
    destino: ICONS.destino,
    magia: ICONS.magiaPoder,
    concedido: ICONS.concedido,
    tormenta: ICONS.tormenta,
    origem: ICONS.origem,
    distincao: ICONS.coroa,
    classe: ICONS.ataqueEsp,
    racial: ICONS.svgSkills
  };
  const fallback = fallbackBySubtype[subtipo] || fallbackBySubtype[tipo] || ICONS.combate;
  const chosenImg = safeIcon(img, fallback);
  const baseDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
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
  if (origemMeta) entry.origemMeta = origemMeta;
  return entry;
}

function makeSpellEntry({
  name,
  circulo = 1,
  tipo = 'arc',
  escola = 'evo',
  execucao = 'action',
  alcance = 'curto',
  alvo = '',
  area = '',
  efeito = '',
  duracao = 'inst',
  resistencia = '',
  description = '',
  aprimoramentos = [],
  page = null,
  img = null
}) {
  const safeDesc = String(description || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia');
  const safeRes = String(resistencia || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia');
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/magias/', name, ICONS.svgPotion), ICONS.svgPotion);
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
  item.system.chatFlavor = '';
  return { item, effects: [] };
}

function makeRaceEntry({
  name,
  description,
  page = null,
  img = null,
  atributos = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 },
  atributosDinamicos = { value: {}, description: '' },
  grants = [],
  skills = []
}) {
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/racas/', name, ICONS.svgSkills), ICONS.svgSkills);
  const item = buildItem({
    name,
    type: 'race',
    img: chosenImg,
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      source: sourceLabel(page),
      chatFlavor: '',
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0, ...atributos },
      atributosDinamicos: {
        value: atributosDinamicos?.value && typeof atributosDinamicos.value === 'object' ? atributosDinamicos.value : {},
        description: String(atributosDinamicos?.description || '')
      },
      grants: Array.isArray(grants) ? grants : [],
      skills: Array.isArray(skills) ? skills : []
    }
  });
  item.system.chatFlavor = '';
  return { item, effects: [] };
}

function makeClassEntry({
  name,
  description,
  pvPorNivel = 4,
  pmPorNivel = 4,
  niveis = 20,
  inicial = true,
  tags = ['Heróis de Arton', 'JdA'],
  page = null,
  img = null,
  folderPath = null
}) {
  const chosenImg = safeIcon(img, ICONS.svgSkills);
  const item = buildItem({
    name,
    type: 'classe',
    img: chosenImg,
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      source: sourceLabel(page),
      niveis,
      pvPorNivel,
      pmPorNivel,
      inicial,
      rolls: [],
      origin: '',
      tags,
      chatFlavor: ''
    }
  });
  item.system.chatFlavor = '';
  const entry = { item, effects: [] };
  if (folderPath) entry.folderPath = folderPath;
  return entry;
}

function makeComodoEntry({ name, description, preco = 1000, residentes = false, page = null, img = null, tags = ['Base', 'Cômodo'], effects = [], folderPath = ['Bases', 'Cômodos'] }) {
  const chosenImg = safeIcon(img, ICONS.svgChair);
  const item = buildPropertyItem({
    name,
    type: 'comodo',
    description,
    preco,
    residentes,
    source: sourceLabel(page),
    img: chosenImg,
    tags,
    effects: []
  });
  item.system.chatFlavor = '';
  return { item, effects, folderPath };
}

function makeMobiliaEntry({ name, description, preco = 500, residentes = false, page = null, img = null, tags = ['Base', 'Mobília'], effects = [], folderPath = ['Bases', 'Mobílias'] }) {
  const chosenImg = safeIcon(img, ICONS.svgChair);
  const item = buildPropertyItem({
    name,
    type: 'mobilia',
    description,
    preco,
    residentes,
    source: sourceLabel(page),
    img: chosenImg,
    tags,
    effects: []
  });
  item.system.chatFlavor = '';
  return { item, effects, folderPath };
}

module.exports = {
  ROOT,
  FONTE_LABEL,
  PDF_PAGE_OFFSET,
  ICONS,
  T,
  safeIcon,
  pickIconBySlug,
  loadExtracao,
  getPageText,
  getPageRangeText,
  cleanPdfText,
  escapeHtml,
  sourceLabel,
  makeArmorEntry,
  makeWeaponEntry,
  makeGearEntry,
  makePowerEntry,
  makeSpellEntry,
  makeRaceEntry,
  makeClassEntry,
  makeComodoEntry,
  makeMobiliaEntry,
  buildNpcActor,
  buildHazardActor,
  buildBaseActor,
  buildPropertyItem,
  buildWeaponAttack,
  buildSpecialPower,
  buildWeaponItem,
  buildArmorItem,
  buildSpellItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
};
