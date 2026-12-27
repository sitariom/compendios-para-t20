#!/usr/bin/env node
/**
 * Helpers compartilhados para construção declarativa v3.3.3 de PUB-DEUSES-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Deuses de Arton).
 *
 * Regras estritas (Gates D1–D17 / tormenta20 1.5.015):
 *  - ZERO ícones `icons/svg/*` em itens v3 (usa exclusivamente `.webp` verificados).
 *  - Atributos em ActiveEffects: `system.atributos.<atr>.bonus` (NUNCA `.value`).
 *  - Pools PV/PM em ActiveEffects: `system.attributes.(pv|pm).bonus.total` (NUNCA `.bonus` puro).
 *  - Distinções separadas: `Distinção: <Nome>` (0 effects + data-linked-marca) × `Marca da Distinção: <Nome>`.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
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
const EXTRACAO_GZ_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-DEUSES-DE-ARTON', 'extracao.json.gz');
const EXTRACAO_PATH = path.join(ROOT, 'catalogo', 'materiais', 'PUB-DEUSES-DE-ARTON', 'extracao.json');
const FONTE_LABEL = 'Tormenta 20 — Deuses de Arton (JdA)';
const PDF_PAGE_OFFSET = 2; // PDF p. 10 = livro p. 8

const ICONS = {
  // Armas
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  espadaBastarda: 'systems/tormenta20/icons/itens/equipamentos/espada-bastarda.webp',
  montante: 'systems/tormenta20/icons/itens/equipamentos/montante.webp',
  adaga: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  machado: 'systems/tormenta20/icons/itens/equipamentos/machado-de-batalha.webp',
  machadoGuerra: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
  maca: 'systems/tormenta20/icons/itens/equipamentos/maca.webp',
  martelo: 'systems/tormenta20/icons/itens/equipamentos/martelo-de-guerra.webp',
  clava: 'systems/tormenta20/icons/itens/equipamentos/clava.webp',
  bordao: 'systems/tormenta20/icons/itens/equipamentos/bordao.webp',
  cajadoBatalha: 'systems/tormenta20/icons/itens/equipamentos/cajado-de-batalha.webp',
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  lancaMontada: 'systems/tormenta20/icons/itens/equipamentos/lanca-montada.webp',
  tridente: 'systems/tormenta20/icons/itens/equipamentos/tridente.webp',
  alabarda: 'systems/tormenta20/icons/itens/equipamentos/alabarda.webp',
  foice: 'systems/tormenta20/icons/itens/equipamentos/foice.webp',
  cimitarra: 'systems/tormenta20/icons/itens/equipamentos/cimitarra.webp',
  florete: 'systems/tormenta20/icons/itens/equipamentos/florete.webp',
  chicote: 'systems/tormenta20/icons/itens/equipamentos/chicote.webp',
  arcoCurto: 'systems/tormenta20/icons/itens/equipamentos/arco-curto.webp',
  arcoLongo: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
  pistola: 'systems/tormenta20/icons/itens/equipamentos/pistola.webp',
  mosquete: 'systems/tormenta20/icons/itens/equipamentos/mosquete.webp',
  // Armaduras & Escudos
  armaduraCouro: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  armaduraCompleta: 'systems/tormenta20/icons/itens/equipamentos/armadura-completa.webp',
  armaduraLuz: 'systems/tormenta20/icons/itens/itens-magicos/armadura-da-luz.webp',
  escudoLeve: 'systems/tormenta20/icons/itens/equipamentos/escudo-leve.webp',
  escudoPesado: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  // Gerais / Religiosos / Vestuário / Alquímicos / Alimentação
  mochila: 'systems/tormenta20/icons/itens/gerais/mochila.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  trajeSacerdote: 'systems/tormenta20/icons/itens/gerais/traje-de-sacerdote.webp',
  mantoEclesiastico: 'systems/tormenta20/icons/itens/gerais/manto-eclesiastico.webp',
  mantoCerimonial: 'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
  trajeCorte: 'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
  trajeViajante: 'systems/tormenta20/icons/itens/gerais/traje-de-viajante.webp',
  trajeArtista: 'systems/tormenta20/icons/itens/gerais/traje-artista.webp',
  botasReforcadas: 'systems/tormenta20/icons/itens/gerais/botas-reforcadas.webp',
  capaEsvoacante: 'systems/tormenta20/icons/itens/gerais/capa-esvoacante.webp',
  capaPesada: 'systems/tormenta20/icons/itens/gerais/capa-pesada.webp',
  anelSinete: 'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
  ferramenta: 'systems/tormenta20/icons/itens/gerais/instrumentos-de-oficio.webp',
  cajadoArcano: 'systems/tormenta20/icons/itens/gerais/cajado-arcano.webp',
  varinhaArcana: 'systems/tormenta20/icons/itens/gerais/varinha-arcana.webp',
  organizadorPerg: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  livro: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
  grimorio: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
  balsamo: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
  essencia: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  essenciaAbissal: 'systems/tormenta20/icons/itens/gerais/essencia-abissal.webp',
  oleo: 'systems/tormenta20/icons/itens/gerais/oleo.webp',
  veneno: 'systems/tormenta20/icons/itens/gerais/veneno.webp',
  bomba: 'systems/tormenta20/icons/itens/gerais/bomba.webp',
  racao: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
  gema: 'systems/tormenta20/icons/itens/gerais/gemas-preciosas.webp',
  joia: 'systems/tormenta20/icons/itens/gerais/joia-familia.webp',
  materiaVermelha: 'systems/tormenta20/icons/itens/gerais/materia-vermelha.webp',
  tabardo: 'systems/tormenta20/icons/itens/gerais/tabardo.webp',
  // Itens Mágicos / Litúrgicos / Artefatos
  pocao: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
  pocaoOleo: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  pocaoGranada: 'systems/tormenta20/icons/itens/itens-magicos/pocao-granada.webp',
  amuleto: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  anel: 'systems/tormenta20/icons/itens/itens-magicos/anel.webp',
  coroa: 'systems/tormenta20/icons/itens/itens-magicos/coroa.webp',
  botas: 'systems/tormenta20/icons/itens/itens-magicos/botas-velozes.webp',
  botasAladas: 'systems/tormenta20/icons/itens/itens-magicos/botas-aladas.webp',
  manto: 'systems/tormenta20/icons/itens/itens-magicos/manto-da-noite.webp',
  cajadoVida: 'systems/tormenta20/icons/itens/itens-magicos/cajado-da-vida.webp',
  cajadoPoder: 'systems/tormenta20/icons/itens/itens-magicos/cajado-do-poder.webp',
  cajadoDestruicao: 'systems/tormenta20/icons/itens/itens-magicos/cajado-da-destruicao.webp',
  carapacaDemoniaca: 'systems/tormenta20/icons/itens/itens-magicos/carapaca-demoniaca.webp',
  caveiraMaldita: 'systems/tormenta20/icons/itens/itens-magicos/caveira-maldita.webp',
  estolaSerenidade: 'systems/tormenta20/icons/itens/itens-magicos/estola-da-serenidade.webp',
  bolaCristal: 'systems/tormenta20/icons/itens/itens-magicos/bola-de-cristal.webp',
  braceleteOuro: 'systems/tormenta20/icons/itens/itens-magicos/bracelete-ouro.webp',
  braceleteBronze: 'systems/tormenta20/icons/itens/itens-magicos/bracelete-bronze.webp',
  brincos: 'systems/tormenta20/icons/itens/itens-magicos/brincos.webp',
  // Classes & Poderes (todos .webp verificados)
  clerigo: 'systems/tormenta20/icons/classes/clerigo.webp',
  druida: 'systems/tormenta20/icons/classes/druida.webp',
  paladino: 'systems/tormenta20/icons/classes/paladino.webp',
  arcanista: 'systems/tormenta20/icons/classes/arcanista.webp',
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  destino: 'systems/tormenta20/icons/poderes/destino.webp',
  magiaPoder: 'systems/tormenta20/icons/poderes/magia.webp',
  concedido: 'systems/tormenta20/icons/poderes/concedidos.webp',
  tormenta: 'systems/tormenta20/icons/poderes/tormenta.webp',
  origem: 'systems/tormenta20/icons/poderes/origem.webp',
  abencoado: 'systems/tormenta20/icons/poderes/classes/combatentes/abencoado.webp',
  devotoC: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-c.webp',
  devotoD: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-d.webp',
  magiasD: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-d.webp',
  maoDivindade: 'systems/tormenta20/icons/poderes/classes/conjuradores/mao-divindade.webp',
  auraSagrada: 'systems/tormenta20/icons/poderes/classes/combatentes/aura-sagrada.webp',
  curaPelasMaos: 'systems/tormenta20/icons/poderes/classes/combatentes/cura-pelas-maos.webp',
  // Raças
  suraggel: 'systems/tormenta20/icons/racas/suraggel.webp',
  // Magias default .webp
  magiaDefault: 'systems/tormenta20/icons/magias/orientacao.webp',
  magiaCura: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
  magiaLuz: 'systems/tormenta20/icons/magias/luz.webp',
  magiaTrevas: 'systems/tormenta20/icons/magias/escuridao.webp',
  magiaFogo: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
  magiaProtecao: 'systems/tormenta20/icons/magias/protecao-divina.webp',
  magiaArma: 'systems/tormenta20/icons/magias/arma-magica.webp',
  // Ataques naturais / ameaças
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  auraCalor: 'systems/tormenta20/icons/poderes/ameacas/aura-de-calor.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  furtivo: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  ataqueTrevas: 'systems/tormenta20/icons/poderes/ameacas/ataque-trevas.webp',
  ataquePerf: 'systems/tormenta20/icons/poderes/ameacas/ataque-perfuracao.webp',
  cospeChamas: 'systems/tormenta20/icons/poderes/ameacas/cospe-chamas.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  agarrar: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  cauda: 'systems/tormenta20/icons/poderes/ameacas/cauda.webp',
  dilacerar: 'systems/tormenta20/icons/poderes/ameacas/dilacerar.webp',
  // Fallback universal .webp (NUNCA SVG!)
  defaultWebp: 'systems/tormenta20/icons/poderes/concedidos.webp'
};

// Ícone oficial por divindade maior (todos verificados em scripts/valid-system-icons.json)
const DEITY_ICONS = {
  Aharadak: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp',
  Allihanna: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  Arsenal: 'systems/tormenta20/icons/poderes/concedidos-guerra.webp',
  Azgher: 'systems/tormenta20/icons/poderes/concedidos-deus-sol.webp',
  Hyninn: 'systems/tormenta20/icons/poderes/concedidos-trapaca.webp',
  Kallyadranoch: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  Khalmyr: 'systems/tormenta20/icons/poderes/concedidos-justica.webp',
  Lena: 'systems/tormenta20/icons/poderes/concedidos-vida.webp',
  'Lin-Wu': 'systems/tormenta20/icons/poderes/concedidos-samurai.webp',
  Marah: 'systems/tormenta20/icons/poderes/concedidos-paz.webp',
  Megalokk: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  Nimb: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
  Oceano: 'systems/tormenta20/icons/poderes/concedidos-mares.webp',
  Sszzaas: 'systems/tormenta20/icons/poderes/concedidos-traicao.webp',
  'Tanna-Toh': 'systems/tormenta20/icons/poderes/concedidos.webp',
  Tenebra: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
  Thwor: 'systems/tormenta20/icons/poderes/concedidos-goblinoides.webp',
  Thyatis: 'systems/tormenta20/icons/poderes/concedidos-ressurreicao.webp',
  Valkaria: 'systems/tormenta20/icons/poderes/concedidos-ambicao.webp',
  Wynna: 'systems/tormenta20/icons/poderes/concedidos-magia.webp',
  'Panteão': 'systems/tormenta20/icons/poderes/concedidos.webp'
};

let _validIcons = null;
function getValidIconsSet() {
  if (!_validIcons) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'valid-system-icons.json'), 'utf8'));
    _validIcons = new Set(Array.isArray(raw) ? raw : Object.keys(raw));
  }
  return _validIcons;
}

/** Garante ícone verificado e SEM `icons/svg/` (Gate D17). */
function safeIcon(candidate, fallback = ICONS.defaultWebp) {
  if (candidate && !String(candidate).includes('icons/svg/') && isVerifiedIconPath(candidate)) {
    return candidate;
  }
  if (fallback && !String(fallback).includes('icons/svg/') && isVerifiedIconPath(fallback)) {
    return fallback;
  }
  return ICONS.defaultWebp;
}

function deityIcon(deityName, fallback = ICONS.defaultWebp) {
  if (!deityName) return safeIcon(fallback);
  for (const [k, icon] of Object.entries(DEITY_ICONS)) {
    if (String(deityName).toLowerCase().includes(k.toLowerCase())) return safeIcon(icon, fallback);
  }
  return safeIcon(fallback);
}

function pickIconBySlug(folderPrefix, name, fallback = ICONS.defaultWebp) {
  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = norm(name);
  const all = [...getValidIconsSet()].filter((p) => p.startsWith(folderPrefix) && !p.includes('icons/svg/'));
  const exact = all.find((p) => norm(path.basename(p, path.extname(p))) === slug);
  if (exact) return exact;
  const starts = all.find((p) => {
    const base = norm(path.basename(p, path.extname(p)));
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

let _extracao = null;
function loadExtracao() {
  if (!_extracao) {
    if (fs.existsSync(EXTRACAO_GZ_PATH)) {
      _extracao = JSON.parse(zlib.gunzipSync(fs.readFileSync(EXTRACAO_GZ_PATH)).toString('utf8'));
    } else {
      _extracao = JSON.parse(fs.readFileSync(EXTRACAO_PATH, 'utf8'));
    }
  }
  return _extracao;
}

function getPageText(pdfPageNum) {
  const ext = loadExtracao();
  const pg = ext.paginas.find((p) => p.pagina === pdfPageNum);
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
  extraEffects = [],
  tags = [],
  folderPath = null
}) {
  const iconFallback = isShield ? ICONS.escudoLeve : (tipo === 'pesada' ? ICONS.armaduraCompleta : ICONS.armaduraCouro);
  const chosenImg = safeIcon(img, iconFallback);
  const item = buildArmorItem({
    name,
    isShield,
    img: chosenImg,
    description: description.startsWith('<') ? description : `<p>${description || name}</p>`,
    defesa,
    penalidade,
    espacos,
    preco
  });
  item.system.tipo = tipo;
  item.system.source = sourceLabel(page);
  item.system.chatFlavor = '';
  if (Array.isArray(tags) && tags.length) item.system.tags = tags;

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
  const entry = { item, effects };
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
  const item = buildWeaponItem({
    name,
    img: chosenImg,
    description: description.startsWith('<') ? description : `<p>${description || name}</p>`,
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
  const item = buildItem({
    name,
    type,
    img: chosenImg,
    description: description.startsWith('<') ? description : `<p>${description || name}</p>`,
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
  subtipo = 'concedido',
  execucao = 'passive',
  custo = 0,
  description = '',
  requisitos = '',
  img = null,
  page = null,
  tags = [],
  effects = [],
  folderPath = null,
  distMeta = null
}) {
  const fallbackBySubtype = {
    combate: ICONS.combate,
    destino: ICONS.destino,
    magia: ICONS.magiaPoder,
    concedido: ICONS.concedido,
    tormenta: ICONS.tormenta,
    origem: ICONS.origem,
    distincao: ICONS.coroa,
    classe: ICONS.clerigo,
    suraggel: ICONS.suraggel,
    frade: ICONS.clerigo
  };
  const fallback = fallbackBySubtype[subtipo] || fallbackBySubtype[tipo] || ICONS.concedido;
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
  if (distMeta) entry.distMeta = distMeta;
  return entry;
}

function makeSpellEntry({
  name,
  circulo = 1,
  tipo = 'div',
  escola = 'evo',
  execucao = 'action',
  alcance = 'short',
  alvo = '',
  area = '',
  efeito = '',
  duracao = 'scene',
  resistencia = '',
  description = '',
  aprimoramentos = [],
  rolls = [],
  effects = [],
  page = null,
  img = null
}) {
  const safeDesc = String(description || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia');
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

function makeClassEntry({
  name,
  description,
  pvPorNivel = 3,
  pmPorNivel = 6,
  niveis = 20,
  inicial = true,
  tags = ['Deuses de Arton', 'JdA'],
  page = null,
  img = null,
  folderPath = null
}) {
  const chosenImg = safeIcon(img, ICONS.clerigo);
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

module.exports = {
  ROOT,
  FONTE_LABEL,
  PDF_PAGE_OFFSET,
  ICONS,
  DEITY_ICONS,
  T,
  safeIcon,
  deityIcon,
  pickIconBySlug,
  loadExtracao,
  getPageText,
  cleanPdfText,
  escapeHtml,
  sourceLabel,
  makeArmorEntry,
  makeWeaponEntry,
  makeGearEntry,
  makePowerEntry,
  makeSpellEntry,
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
