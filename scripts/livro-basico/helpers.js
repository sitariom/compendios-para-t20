#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3.1.1 de PUB-LIVRO-BASICO
 * (Tormenta 20 — Jogo do Ano — Livro Básico).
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
const EXTRACAO_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-LIVRO-BASICO', 'extracao.json');
const FONTE_LABEL = 'Tormenta 20 — Livro Básico (JdA)';

const ICONS = {
  // Armas
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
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
  // Gerais / Consumíveis / Mágicos / Tesouros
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

// Índice em cache de todos os ícones verificados do sistema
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

const VALID_ICON_LIST = () => [...getValidIconsSet()];

function pickIconBySlug(folderPrefix, name, fallback = ICONS.svgSkills) {
  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = norm(name);
  const all = VALID_ICON_LIST().filter((p) => p.startsWith(folderPrefix));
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

function getPageText(pageNum) {
  const ext = loadExtracao();
  const pg = ext.paginas.find((p) => p.pagina === pageNum);
  return pg ? pg.texto : '';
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

function paragraphsToHtml(text) {
  const blocks = String(text || '')
    .replace(/Felipe Simões de Almeida\s+simoesfsa@gmail\.com/gi, '')
    .replace(/([A-Za-zÀ-ÿ])-\s*\n\s*([a-zà-ÿ])/g, '$1$2')
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return blocks.map((b) => `<p>${b}</p>`).join('');
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function npcEquip(name, tipo, { qtd = 1, esp = 1, preco = 0, def = 0, pen = 0, maxAtr = 0, img, desc = '', slotType = 'body' } = {}) {
  return buildItem({
    name,
    type: 'equipamento',
    img: safeIcon(img, ICONS.couro),
    description: desc || `<p>${name}.</p>`,
    system: {
      tipo,
      qtd,
      espacos: esp,
      preco,
      carregado: true,
      equipado: false,
      equipado2: { slot: 0, type: slotType },
      armadura: { value: def, penalidade: pen, maxAtr },
      source: FONTE_LABEL
    }
  });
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
  page = null
}) {
  const iconFallback = isShield ? ICONS.escudoLeve : (tipo === 'pesada' ? ICONS.armaduraCompleta : ICONS.couro);
  const chosenImg = safeIcon(img, iconFallback);
  const item = buildArmorItem({
    name,
    isShield,
    img: chosenImg,
    description: description || `<p>${name}.</p>`,
    defesa,
    penalidade,
    espacos,
    preco
  });
  item.system.tipo = tipo;
  item.system.source = page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL;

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
  const effects = changes.length
    ? [buildActiveEffect({
        name: `${isShield ? 'Escudo' : 'Armadura'}: ${name} (+${defesa} Def${penalidade ? ` / -${Math.abs(penalidade)} PDA` : ''})`,
        img: chosenImg,
        transfer: true,
        disabled: false,
        description: `Concede +${defesa} na Defesa${penalidade ? ` e penalidade de armadura ${-Math.abs(penalidade)}` : ''}.`,
        origin: name,
        changes
      })]
    : [];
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
  item.system.source = page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL;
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
  systemExtra = {},
  effects = []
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
      source: page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL,
      ...systemExtra
    }
  });
  return { item, effects };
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
  effects = []
}) {
  const fallbackBySubtype = {
    combate: ICONS.combate,
    destino: ICONS.destino,
    magia: ICONS.magiaPoder,
    concedido: ICONS.concedido,
    tormenta: ICONS.tormenta,
    origem: ICONS.origem,
    classe: ICONS.ataqueEsp,
    racial: ICONS.svgSkills
  };
  const fallback = fallbackBySubtype[subtipo] || fallbackBySubtype[tipo] || ICONS.combate;
  const chosenImg = safeIcon(img, fallback);
  const fullDesc = requisitos
    ? `${description}<p><strong>Pré-requisito:</strong> ${requisitos}</p>`
    : description;
  const item = buildItem({
    name,
    type: 'poder',
    img: chosenImg,
    description: fullDesc.startsWith('<p>') ? fullDesc : `<p>${fullDesc}</p>`,
    system: {
      tipo,
      subtipo,
      ativacao: { execucao, custo, qtd: '', condicao: '', especial: '' },
      chatFlavor: '',
      source: page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL
    }
  });
  item.system.chatFlavor = '';
  return { item, effects };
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
  // Garante regra v3: nenhuma CD numérica dentro de magia standalone
  const safeDesc = String(description || '')
    .replace(/\bCD\s*\d+\b/gi, 'CD da magia');
  const safeRes = String(resistencia || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia');
  const chosenImg = safeIcon(img || pickIconBySlug('systems/tormenta20/icons/magias/', name, ICONS.svgPotion), ICONS.svgPotion);
  const item = buildSpellItem({
    name,
    img: chosenImg,
    description: safeDesc.startsWith('<p>') ? safeDesc : `<p>${safeDesc}</p>`,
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
    source: page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL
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
    description: description.startsWith('<p>') ? description : `<p>${description}</p>`,
    system: {
      source: page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL,
      chatFlavor: '',
      atributos: {
        for: 0,
        des: 0,
        con: 0,
        int: 0,
        sab: 0,
        car: 0,
        ...atributos
      },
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

function makeClassEntry({ name, description, pvPorNivel = 4, pmPorNivel = 4, niveis = 20, page = null, img = null }) {
  const chosenImg = safeIcon(img, ICONS.svgSkills);
  const item = buildItem({
    name,
    type: 'classe',
    img: chosenImg,
    description: description.startsWith('<p>') ? description : `<p>${description}</p>`,
    system: {
      source: page ? `${FONTE_LABEL}, p. ${page}` : FONTE_LABEL,
      niveis,
      pvPorNivel,
      pmPorNivel,
      inicial: true,
      rolls: [],
      origin: '',
      tags: ['Livro Básico', 'JdA'],
      chatFlavor: ''
    }
  });
  item.system.chatFlavor = '';
  return { item, effects: [] };
}

module.exports = {
  ROOT,
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  pickIconBySlug,
  loadExtracao,
  getPageText,
  cleanPdfText,
  paragraphsToHtml,
  escapeHtml,
  npcEquip,
  makeArmorEntry,
  makeWeaponEntry,
  makeGearEntry,
  makePowerEntry,
  makeSpellEntry,
  makeRaceEntry,
  makeClassEntry,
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
