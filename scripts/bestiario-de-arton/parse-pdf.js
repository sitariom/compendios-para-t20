#!/usr/bin/env node
/**
 * Parser determinístico do Apêndice B (181 criaturas) de PUB-BESTIARIO-DE-ARTON.
 * Extrai statblocks diretamente de `extracao.json.gz` (sem depender de packs legado)
 * e gera um JSON de diagnóstico + estatísticas para revisão e overrides PDF-verificados.
 *
 * Uso: node scripts/bestiario-de-arton/parse-pdf.js
 */

const fs = require('fs');
const path = require('path');
const { loadExtracao, PDF_PAGE_OFFSET, sanitizeText } = require('./helpers');

const OUT_PATH = path.join(__dirname, 'parsed-creatures.json');

function normName(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019'`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseApendiceB(data) {
  const txt = data.paginas.find((p) => p.pagina === 188)?.texto || '';
  const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = [];
  let curNd = '';
  let pending = '';
  for (const line of lines) {
    if (/^Apêndice B:/i.test(line)) break;
    if (/^ND\s+(?:[\d]+(?:\/\d+)?|S\+?)$/i.test(line)) {
      curNd = line.replace(/^ND\s+/i, '').trim();
      pending = '';
      continue;
    }
    const m = line.match(/^(.*?)\s*(?:\.{2,}\s*|\s+)(\d{1,3})$/);
    if (m && curNd) {
      let nm = (pending ? `${pending} ` : '') + m[1].trim();
      nm = nm.replace(/\s+/g, ' ').replace(/\.+$/, '').trim();
      pending = '';
      const bookPage = Number(m[2]);
      // Fix multi-line PDF index wraps on specific entries
      if (nm === 'Mercadores Rancorosos') nm = 'Barcaça de Mercadores Rancorosos';
      else if (nm === 'a Rainha de Antylia') nm = 'Ankhenaten, a Rainha de Antylia';
      else if (nm === 'Soberana dos Pesadelos') nm = 'Judara, Soberana dos Pesadelos';
      out.push({ name: nm, nd: curNd, bookPage, pdfPage: bookPage + PDF_PAGE_OFFSET });
    } else if (curNd && !/^\d+$/.test(line)) {
      pending = (pending ? `${pending} ` : '') + line;
    }
  }
  return out;
}

const SIZE_MAP = {
  'minúsculo': 'tiny', 'minúscula': 'tiny',
  'pequeno': 'sm', 'pequena': 'sm',
  'médio': 'med', 'média': 'med',
  'grande': 'lg',
  'enorme': 'huge',
  'colossal': 'grg'
};

const SKILL_NAME_MAP = {
  'acrobacia': 'acro', 'adestramento': 'ades', 'atletismo': 'atle', 'atuação': 'atua',
  'cavalgar': 'cava', 'conhecimento': 'conh', 'cura': 'cura', 'diplomacia': 'dipl',
  'enganação': 'enga', 'fortitude': 'fort', 'furtividade': 'furt', 'guerra': 'guer',
  'iniciativa': 'inic', 'intimidação': 'inti', 'intuição': 'intu', 'investigação': 'inve',
  'jogatina': 'joga', 'ladinagem': 'ladi', 'luta': 'luta', 'misticismo': 'mist',
  'nobreza': 'nobr', 'ofício': 'ofic', 'percepção': 'perc', 'pilotagem': 'pilo',
  'pontaria': 'pont', 'reflexos': 'refl', 'religião': 'reli', 'sobrevivência': 'sobr',
  'vontade': 'vont'
};

function cleanNum(s) {
  if (s === undefined || s === null) return null;
  const str = String(s).replace(/[\u2013\u2014\u2212]/g, '-').replace(/\./g, '').trim();
  if (/^[-—]$/.test(str)) return null;
  const n = Number(str.replace(/^\+/, ''));
  return Number.isFinite(n) ? n : null;
}

function parseStatblockFromWindow(entry, windowText) {
  const flat = sanitizeText(windowText)
    .replace(/-\s*\r?\n\s*/g, '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ');

  // Locate start of creature statblock by matching name (or close stem) followed by CreatureType
  const nameEsc = entry.name
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/'/g, "['\u2019`]?")
    .replace(/ /g, '\\s+');
  const typeRx = '(Animal|Construto|Esp[íi]rito|Humanoide|Monstro|Morto-vivo)';
  let startIdx = -1;
  let mHead = flat.match(new RegExp(`${nameEsc}\\s+${typeRx}\\s*(?:\\([^)]*\\))?\\s*(Min[úu]scul[oa]|Pequen[oa]|M[ée]di[oa]|Grande|Enorme|Colossal)`, 'i'));
  if (mHead) {
    startIdx = mHead.index;
  } else {
    // Try looser search (handles "Barcaça de Mercadores Rancorosos", "Estágio um", etc.)
    const shortName = entry.name.replace(/\s*\([^)]*\)/g, '').split(',')[0].trim();
    const sEsc = shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019`]?");
    mHead = flat.match(new RegExp(`${sEsc}[^.]{0,25}${typeRx}\\s*(?:\\([^)]*\\))?\\s*(Min[úu]scul[oa]|Pequen[oa]|M[ée]di[oa]|Grande|Enorme|Colossal)`, 'i'));
    if (mHead) startIdx = mHead.index;
  }

  if (startIdx < 0) {
    return { ...entry, found: false };
  }

  const rawType = mHead[1];
  const rawSize = mHead[2].toLowerCase();
  const afterHead = flat.slice(startIdx + mHead[0].length, startIdx + mHead[0].length + 4200);

  // Stop at next creature header or "Tesouro ..." (preserve Portuguese thousands dots like T$ 1.000)
  const tesMatch = afterHead.match(/Tesouro\s+(?:[^.]|\.(?=\d))+\./i);
  const stopIdx = tesMatch ? tesMatch.index + tesMatch[0].length : Math.min(afterHead.length, 3200);
  const block = afterHead.slice(0, stopIdx);

  const inicM = block.match(/Iniciativa\s+([+\-\u2013\u2212]?\d+)/i);
  const percM = block.match(/Percep[çc][ãa]o\s+([+\-\u2013\u2212]?\d+)/i);
  const defM = block.match(/Defesa\s+(\d+)/i);
  const fortM = block.match(/Fort(?:itude)?\s+([+\-\u2013\u2212]?\d+)/i);
  const refM = block.match(/Ref(?:lexos)?\s+([+\-\u2013\u2212]?\d+)/i);
  const vonM = block.match(/Von(?:tade)?\s+([+\-\u2013\u2212]?\d+)/i);
  const pvM = block.match(/Pontos de Vida\s+([\d.]+)/i);
  const pmM = block.match(/Pontos de Mana\s+([\d.]+)/i);
  const movM = block.match(/Deslocamento\s+([^.]*?)(?=\s+(?:Pontos de Mana|Corpo a Corpo|À Distância|For\s+[+\-\u2013\u2212—\d]))/i);
  const atrM = block.match(/For\s+([+\-\u2013\u2212—\d]+)\s*,\s*Des\s+([+\-\u2013\u2212—\d]+)\s*,\s*Con\s+([+\-\u2013\u2212—\d]+)\s*,\s*Int\s+([+\-\u2013\u2212—\d]+)\s*,\s*Sab\s+([+\-\u2013\u2212—\d]+)\s*,\s*Car\s+([+\-\u2013\u2212—\d]+)/i);
  const perM = block.match(/Per[íi]cias\s+([^.]+\.)/i);
  const resLineM = block.match(/Defesa\s+\d+\s*,\s*Fort\s+[+\-\u2013\u2212]?\d+\s*,\s*Ref\s+[+\-\u2013\u2212]?\d+\s*,\s*Von\s+[+\-\u2013\u2212]?\d+\s*,?\s*([^.]*?)(?=\s+Pontos de Vida)/i);
  const sensesM = block.match(/Percep[çc][ãa]o\s+[+\-\u2013\u2212]?\d+\s*,?\s*(.*?)(?=\s+Defesa\s+\d+)/i);
  const eqM = block.match(/Equipamento\s+((?:[^.]|\.(?=\d))+\.)/i);
  const tesM = block.match(/Tesouro\s+((?:[^.]|\.(?=\d))+\.)/i);

  const skills = {};
  if (perM) {
    for (const sm of perM[1].matchAll(/([A-Za-zÀ-ú]+(?:\s*\([^)]+\))?)\s+([+\-\u2013\u2212]\d+)/g)) {
      const base = sm[1].replace(/\s*\([^)]+\)/, '').toLowerCase();
      const code = SKILL_NAME_MAP[base];
      if (code) skills[code] = cleanNum(sm[2]);
    }
  }

  // Extract ataques (Corpo a Corpo / À Distância)
  const cacM = block.match(/Corpo a Corpo\s+([^.]+\.)/i);
  const distM = block.match(/À Dist[âa]ncia\s+([^.]+\.)/i);

  // Extract flavor/lore snippet right before statblock
  const preText = flat.slice(Math.max(0, startIdx - 1200), startIdx).trim();

  // Extract abilities segment between attacks/movement and `For X,`
  let bodyStart = 0;
  for (const anchor of [distM, cacM, pmM, pvM]) {
    if (anchor) {
      const end = anchor.index + anchor[0].length;
      if (end > bodyStart) bodyStart = end;
    }
  }
  const atrIdx = atrM ? atrM.index : block.length;
  const abilitiesRaw = block.slice(bodyStart, atrIdx).trim();

  return {
    ...entry,
    found: true,
    typeLabel: rawType,
    size: SIZE_MAP[rawSize] || 'med',
    sizeLabel: rawSize,
    inic: cleanNum(inicM?.[1]),
    perc: cleanNum(percM?.[1]),
    senses: sensesM?.[1]?.trim() || '',
    def: cleanNum(defM?.[1]),
    fort: cleanNum(fortM?.[1]),
    refl: cleanNum(refM?.[1]),
    vont: cleanNum(vonM?.[1]),
    resistText: resLineM?.[1]?.trim() || '',
    pv: cleanNum(pvM?.[1]),
    pm: cleanNum(pmM?.[1]) || 0,
    movimentoRaw: movM?.[1]?.trim() || '9m (6q)',
    cacRaw: cacM?.[1]?.trim() || '',
    distRaw: distM?.[1]?.trim() || '',
    abilitiesRaw,
    atributos: atrM ? {
      for: cleanNum(atrM[1]) ?? 0,
      des: cleanNum(atrM[2]) ?? 0,
      con: cleanNum(atrM[3]) ?? 0,
      int: cleanNum(atrM[4]) ?? 0,
      sab: cleanNum(atrM[5]) ?? 0,
      car: cleanNum(atrM[6]) ?? 0
    } : null,
    skills,
    equipamentoRaw: eqM?.[1]?.trim() || '',
    tesouroRaw: tesM?.[1]?.trim() || '',
    loreHint: preText.slice(-700)
  };
}

function main() {
  const data = loadExtracao();
  const index = parseApendiceB(data);
  const parsed = [];
  let missing = 0;
  let badStats = 0;
  for (const entry of index) {
    const win = [entry.pdfPage - 1, entry.pdfPage, entry.pdfPage + 1]
      .map((pn) => data.paginas.find((p) => p.pagina === pn)?.texto || '')
      .join('\n');
    const r = parseStatblockFromWindow(entry, win);
    if (!r.found) missing++;
    else if (r.def === null || r.pv === null || !r.atributos || r.fort === null || r.refl === null || r.vont === null) badStats++;
    parsed.push(r);
  }
  fs.writeFileSync(OUT_PATH, JSON.stringify(parsed, null, 2));
  console.log(`✅ Parsed ${parsed.length} Apêndice B creatures → missing: ${missing} | incomplete core stats: ${badStats}`);
  for (const r of parsed) {
    if (!r.found) console.log(`  ❌ NOT FOUND: ${r.name} (ND ${r.nd}, p.${r.bookPage} / PDF p.${r.pdfPage})`);
    else if (r.def === null || r.pv === null || !r.atributos || r.fort === null || r.refl === null || r.vont === null) {
      console.log(`  ⚠ INCOMPLETE: ${r.name} (ND ${r.nd}, p.${r.bookPage}) def=${r.def} pv=${r.pv} fort=${r.fort} ref=${r.refl} von=${r.vont} atr=${Boolean(r.atributos)}`);
    }
  }
}

if (require.main === module) main();
module.exports = { parseApendiceB, parseStatblockFromWindow };
