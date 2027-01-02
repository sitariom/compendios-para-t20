#!/usr/bin/env node
/**
 * Parser estrutural de `PUB-GUIA-DE-NPCS` (83 páginas PDF, PDF = livro + 2).
 * Extrai TODAS as 93 fichas indexadas em *Criaturas por ND* (livro p. 80 / PDF p. 82)
 * a partir de `catalogo/materiais/PUB-GUIA-DE-NPCS/extracao-universal.json.gz`.
 *
 * Uso: node scripts/guia-de-npcs/parse-pdf.js
 */

const fs = require('fs');
const path = require('path');
const { loadExtracao, sanitizeText, PDF_PAGE_OFFSET } = require('./helpers');
const { normalizeSmallCaps } = require('./normalize-smallcaps');

const OUT_PATH = path.join(__dirname, 'parsed-npcs.json');

// Correção canônica dos NDs da coluna 2/3 da p. 82 (onde o rótulo ND S foi lido antes de Dok)
const ND_OVERRIDES_INDEX = {
  'Dok': '12',
  'Gregor Vahn': '12',
  'Ichabod': '12',
  'Senhora dos Espinhos': '12',
  'Tannara': '12',
  'Beluhga': 'S',
  'Benthos': 'S',
  'Lisandra de Allihanna': 'S',
  'Lorde Vectorius': 'S',
  'Thantalla-Dhaedelin': 'S',
  'Urazyel': 'S+',
  'Barba Branca': '10',
  'Coronel Barba Branca': '10'
};

// Mapeamento canônico de nomes curtos do índice -> cabeçalho real do statblock no PDF
const HEADER_ALIASES = {
  'Coronel Barba Branca': ['Barba Branca', 'Coronel Barba Branca'],
  'Gwendolynn Libertadora': ['Gwendolynn', 'Gwendolynn Libertadora'],
  'Rainha-Imperatriz Shivara': ['Shivara', 'Rainha-Imperatriz Shivara'],
  'Sir Alenn Toren': ['Alenn Toren', 'Sir Alenn Toren Greenfeld', 'Sir Alenn Toren'],
  'Khorr’benn An-ug’atz': ['Khorr’benn', 'Khorr’benn An-ug’atz'],
  'Lady Ayleth': ['Ayleth Karst', 'Lady Ayleth Karst', 'Lady Ayleth'],
  'Hermann Von Krauser': ['Von Krauser', 'Hermann Von Krauser'],
  'Imperador Tekametsu': ['Tekametsu', 'Imperador Tekametsu'],
  'Klunc, o Bárbaro': ['Klunc', 'Klunc, o Bárbaro'],
  'Lisandra de Allihanna': ['Lisandra', 'Lisandra de Allihanna'],
  'Lorde Niebling': ['Niebling', 'Lorde Niebling'],
  'Lorde Vectorius': ['Vectorius', 'Lorde Vectorius'],
  'Maryx Corta-Sangue': ['Maryx', 'Maryx Corta-Sangue'],
  'Nialandarena de Wynna': ['Nialandarena', 'Nialandarena de Wynna'],
  'Thantalla-Dhaedelin': ['Thantalla', 'Thantalla-Dhaedelin'],
  'Tenente mercenário': ['Tenente', 'Tenente mercenário'],
  'Guarda-costas real': ['Guarda-costas Real', 'Guarda-costas real'],
  'Sargento mercenário': ['Sargento', 'Sargento mercenário'],
  'Espião mercenário': ['Espião', 'Espião mercenário'],
  'Carcereiro mercenário': ['Carcereiro', 'Carcereiro mercenário'],
  'Soldado da fortuna': ['Soldado da Fortuna', 'Soldado da fortuna'],
  'Mestre assassino': ['Mestre Assassino'],
  'Alto sacerdote': ['Alto Sacerdote'],
  'Capitão da guarda': ['Capitão da Guarda'],
  'Guarda do portão': ['Guarda do Portão'],
  'Guarda palaciano': ['Guarda Palaciano'],
  'Alcaide de Valkaria': ['Alcaide de Valkaria', 'Alcaide'],
  'Patrulheiro de Valkaria': ['Patrulheiro de Valkaria', 'Patrulheiro'],
  'Milícia arcana': ['Milícia Arcana'],
  'Mago da corte': ['Mago da Corte'],
  'Golem guardião': ['Golem Guardião'],
  'Mestre mercante': ['Mestre Mercante'],
  'Mercador desonesto': ['Mercador Desonesto'],
  'Gorlogg de estimação': ['Gorlogg de estimação', 'Gorlogg de Estimação'],
  'Goblin do Cantinho': ['Goblin do Cantinho', 'Go Blinn'],
  'Molosso deheoni': ['Molosso deheoni', 'Molosso Deheoni'],
  'Rainha Euphana': ['Rainha Euphana', 'Euphana']
};

function categoryFromBookPage(bookPage, name) {
  if (/^(Falcão|Gorlogg de estimação|Molosso deheoni)$/i.test(name)) return 'Mascotes & Parceiros';
  if (bookPage === 65) return 'Bônus';
  if (bookPage >= 66 && bookPage <= 68) return 'Povo de Arton — A Plebe';
  if (bookPage === 69) return 'Povo de Arton — O Templo';
  if (bookPage >= 70 && bookPage <= 71) return 'Povo de Arton — A Lei';
  if (bookPage >= 72 && bookPage <= 73) return 'Povo de Arton — O Crime';
  if (bookPage >= 74 && bookPage <= 76) return 'Povo de Arton — A Corte';
  if (bookPage >= 77 && bookPage <= 79) return 'Povo de Arton — Mercenários';
  return 'Lendas de Arton';
}

function parseIndexEntries(p82Text) {
  const entries = [];
  let curNd = null;
  for (const line of String(p82Text || '').split(/\r?\n/)) {
    const t = line.trim();
    const ndm = t.match(/^ND\s+(1\/4|1\/2|\d+|S\+?|S)$/i);
    if (ndm) { curNd = ndm[1].toUpperCase(); continue; }
    const em = t.match(/^(.+?)\s*\.{3,}\s*(\d+)$/);
    if (em) {
      const name = em[1].trim();
      const bookPage = Number(em[2]);
      const nd = ND_OVERRIDES_INDEX[name] || curNd || '1';
      entries.push({
        name,
        nd,
        bookPage,
        pdfPage: bookPage + PDF_PAGE_OFFSET,
        category: categoryFromBookPage(bookPage, name)
      });
    }
  }
  return entries;
}

function normNum(s) {
  return Number(String(s || '').replace(/\./g, '').replace(/[−–—]/g, '-').replace(/\s+/g, ''));
}

function findStatblockSlice(entry, pagesByNum) {
  // Combina página base + seguinte (+ anterior se swap)
  const pdfPg = entry.pdfPage;
  const parts = [];
  for (const p of [Math.max(1, pdfPg - 1), pdfPg, pdfPg + 1, pdfPg + 2]) {
    if (pagesByNum.has(p)) {
      parts.push(normalizeSmallCaps(pagesByNum.get(p)));
    }
  }
  const combo = parts.join('\n').replace(/\s+/g, ' ');
  const aliases = [...(HEADER_ALIASES[entry.name] || []), entry.name, entry.name.split(',')[0].trim()];
  const uniqAliases = [...new Set(aliases)];

  const typeWords = '(?:Animal|Construto|Esp[íi]rito|Humanoide|Monstro|Morto-vivo)';
  for (const al of uniqAliases) {
    const esc = al.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’`]?");
    // Procura `<Nome> [ND X] <Tipo> ... Iniciativa`
    const rx = new RegExp(`(?:^|\\s)(${esc})\\s+(?:ND\\s+[\\d/S+*–—-]+\\s+)?(?:.{0,1200}?\\s+)?(${typeWords}\\s*(?:\\([^)]*\\))?\\s*(?:Min[úu]sculo|Min[úu]scula|Pequeno|Pequena|M[ée]dio|M[ée]dia|Grande|Enorme|Colossal))\\s+(?=Iniciativa)`, 'i');
    const m = combo.match(rx);
    if (m) {
      const start = m.index + (m[0].startsWith(' ') ? 1 : 0);
      const after = combo.slice(start, start + 6500);
      // Cuidado: para Lendas com lore entre o nome e o tipo, corta pelo tipo line
      const typeIdx = after.search(new RegExp(`${typeWords}\\s*(?:\\([^)]*\\))?\\s*(?:Min[úu]sculo|Min[úu]scula|Pequeno|Pequena|M[ée]dio|M[ée]dia|Grande|Enorme|Colossal)\\s+Iniciativa`, 'i'));
      if (typeIdx >= 0) {
        const pre = after.slice(0, typeIdx).trim();
        const block = after.slice(typeIdx);
        return { matched: true, typeIdx, preText: pre, block, pdfPage: pdfPg };
      }
    }
  }
  // Fallback: também verifica se `For` está em `b` logo depois de `slice`
  const curOnly = normalizeSmallCaps(pagesByNum.get(pdfPg) || '').replace(/\s+/g, ' ');
  const m2 = curOnly.match(new RegExp(`(${typeWords}\\s*(?:\\([^)]*\\))?\\s*(?:Min[úu]sculo|Min[úu]scula|Pequeno|Pequena|M[ée]dio|M[ée]dia|Grande|Enorme|Colossal))\\s+(?=Iniciativa)`, 'i'));
  if (m2) {
    return { matched: true, fallback: true, preText: curOnly.slice(0, m2.index).trim(), block: curOnly.slice(m2.index) + ' ' + normalizeSmallCaps(pagesByNum.get(pdfPg + 1) || '').replace(/\s+/g, ' ').slice(0, 2500), pdfPage: pdfPg };
  }
  return { matched: false, preText: '', block: '', pdfPage: pdfPg };
}

function parseOneStatblock(entry, pagesByNum) {
  const found = findStatblockSlice(entry, pagesByNum);
  const b = found.block || '';

  // Corta o bloco após Tesouro ... (ou final de Equipamento / próximo ND)
  const tesMatch = b.match(/Tesouro\s+([^.]+\.(?:\s*[^.]*\([^)]*\)\.)?)/i);
  const forMatch = b.match(/For\s+([+\-−–—]?\d+)\s*,\s*Des\s+([+\-−–—]?\d+)\s*,\s*Con\s+([+\-−–—]?\d+)\s*,\s*Int\s+([+\-−–—]?\d+)\s*,\s*Sab\s+([+\-−–—]?\d+)\s*,\s*Car\s+([+\-−–—]?\d+)/i);
  const endCut = tesMatch && (!forMatch || tesMatch.index > forMatch.index)
    ? tesMatch.index + tesMatch[0].length
    : (forMatch ? Math.min(b.length, forMatch.index + 650) : Math.min(b.length, 4500));
  const slice = b.slice(0, endCut);

  const typeLineM = slice.match(/^((?:Animal|Construto|Esp[íi]rito|Humanoide|Monstro|Morto-vivo)\s*(?:\([^)]*\))?\s*(?:Min[úu]sculo|Min[úu]scula|Pequeno|Pequena|M[ée]dio|M[ée]dia|Grande|Enorme|Colossal))/i);
  const inicM = slice.match(/Iniciativa\s*([+\-−–—]\s*\d+)/i);
  const percM = slice.match(/Percep[çc][ãa]o\s*([+\-−–—]\s*\d+)(?:\s*\([^)]*\))?(?:\s*,\s*([^D]+?))?(?=\s*Defesa\s+\d)/i);
  const defLineM = slice.match(/Defesa\s*(\d+)\s*(?:\([^)]*\))?\s*,\s*Fort\s*([+\-−–—]\s*\d+)\s*,\s*Ref\s*([+\-−–—]\s*\d+)\s*,\s*Von\s*([+\-−–—]\s*\d+)(?:\s*,\s*(.+?))?(?=\s*Pontos de Vida)/i);
  const pvM = slice.match(/Pontos de Vida\s*([\d.]+)/i);
  const pmM = slice.match(/Pontos de Mana\s*(\d+)/i);
  const movM = slice.match(/Deslocamento\s*(.+?)(?=\s*(?:Pontos de Mana|Corpo a Corpo|À Distância|For\s+[+\-]?\d|$))/i);

  const startBody = Math.max(
    movM ? movM.index + movM[0].length : 0,
    pmM ? pmM.index + pmM[0].length : 0
  );
  const bodyEnd = forMatch ? forMatch.index : slice.length;
  const body = slice.slice(startBody, bodyEnd).trim();

  const meleeM = body.match(/Corpo a Corpo\s+(.+?)(?=\s*(?:À Distância|[A-ZÀ-Ú][a-zà-úA-ZÀ-Ú\s“”"’\-]+?\s*(?:\([^)]*\))?\s+[A-ZÀ-Ú]|$))/i);
  // Melhor recorte: entre Corpo a Corpo e a primeira frase com ponto final seguida de habilidade
  let melee = '';
  let ranged = '';
  let abilitiesRaw = body;

  const cacIdx = body.search(/Corpo a Corpo\s+/i);
  const distIdx = body.search(/À Distância\s+/i);
  if (cacIdx >= 0) {
    const afterCac = body.slice(cacIdx + 'Corpo a Corpo '.length);
    const dotCac = afterCac.search(/\.\s+(?=[A-ZÀ-ÚÀ-ú“"À])/);
    const nextDist = afterCac.search(/À Distância\s+/i);
    let endCac = dotCac >= 0 ? dotCac + 1 : afterCac.length;
    if (nextDist >= 0 && nextDist < endCac) endCac = nextDist;
    melee = afterCac.slice(0, endCac).replace(/\.$/, '').trim();
    abilitiesRaw = afterCac.slice(endCac).trim();
  }
  if (distIdx >= 0) {
    const src = abilitiesRaw.includes('À Distância') ? abilitiesRaw : body.slice(distIdx);
    const dPos = src.search(/À Distância\s+/i);
    if (dPos >= 0) {
      const afterDist = src.slice(dPos + 'À Distância '.length);
      const dotDist = afterDist.search(/\.\s+(?=[A-ZÀ-Ú“"])/);
      const endDist = dotDist >= 0 ? dotDist + 1 : afterDist.length;
      ranged = afterDist.slice(0, endDist).replace(/\.$/, '').trim();
      abilitiesRaw = afterDist.slice(endDist).trim();
    }
  }

  const skillsM = slice.match(/Per[íi]cias\s+(.+?)(?=\s*(?:Equipamento|Tesouro|$))/i);
  const eqM = slice.match(/Equipamento\s+(.+?)(?=\s*(?:Tesouro|$))/i);

  const attrs = forMatch ? {
    for: normNum(forMatch[1]),
    des: normNum(forMatch[2]),
    con: normNum(forMatch[3]),
    int: normNum(forMatch[4]),
    sab: normNum(forMatch[5]),
    car: normNum(forMatch[6])
  } : null;

  return {
    name: entry.name,
    nd: entry.nd,
    category: entry.category,
    bookPage: entry.bookPage,
    pdfPage: entry.pdfPage,
    matched: found.matched,
    fallback: Boolean(found.fallback),
    typeLine: typeLineM ? typeLineM[1].trim() : '',
    iniciativa: inicM ? normNum(inicM[1]) : 0,
    percepcao: percM ? normNum(percM[1]) : 0,
    sentidos: percM && percM[2] ? percM[2].trim().replace(/,$/, '') : '',
    defesa: defLineM ? normNum(defLineM[1]) : 10,
    fort: defLineM ? normNum(defLineM[2]) : 0,
    ref: defLineM ? normNum(defLineM[3]) : 0,
    von: defLineM ? normNum(defLineM[4]) : 0,
    resistencias: defLineM && defLineM[5] ? defLineM[5].trim() : '',
    pv: pvM ? normNum(pvM[1]) : 0,
    pm: pmM ? normNum(pmM[1]) : 0,
    deslocamento: movM ? movM[1].trim() : '9m (6q)',
    melee,
    ranged,
    abilitiesRaw,
    attrs,
    skillsRaw: skillsM ? skillsM[1].replace(/\.$/, '').trim() : '',
    equipamento: eqM ? eqM[1].replace(/\.$/, '').trim() : '',
    tesouro: tesMatch ? tesMatch[1].trim() : 'Nenhum.',
    loreHint: sanitizeText(found.preText || '').slice(-1400)
  };
}

function main() {
  const data = loadExtracao();
  if (!data) throw new Error('extracao-universal.json.gz ausente para PUB-GUIA-DE-NPCS');
  const pagesByNum = new Map(data.paginas.map((p) => [p.pagina, p.texto_layout || p.texto || '']));
  const p82 = pagesByNum.get(82) || '';
  const entries = parseIndexEntries(p82);
  console.log(`📑 Índice Criaturas por ND (PDF p. 82): ${entries.length} entradas`);

  const parsed = entries.map((e) => parseOneStatblock(e, pagesByNum));
  const problems = [];
  for (const c of parsed) {
    const miss = [];
    if (!c.matched) miss.push('UNMATCHED');
    if (!c.typeLine) miss.push('typeLine');
    if (!c.pv) miss.push('pv=0');
    if (!c.attrs) miss.push('attrs');
    if (c.fallback) miss.push('fallback');
    if (miss.length) problems.push(`${c.name} (p.${c.bookPage}, ND ${c.nd}): ${miss.join(', ')}`);
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
  console.log(`✅ Gravado ${OUT_PATH}: ${parsed.length} NPCs | Problemas p/ revisar: ${problems.length}`);
  for (const pr of problems) console.log(`  ⚠ ${pr}`);
}

if (require.main === module) main();

module.exports = { parseIndexEntries, parseOneStatblock };
