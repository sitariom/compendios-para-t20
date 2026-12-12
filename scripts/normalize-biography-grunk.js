#!/usr/bin/env node
/**
 * Normalizador de biografias — contrato de duas vozes (change
 * `2026-12-01-canonical-biography-grunk-field-report`).
 *
 * Contrato:
 *   1. blockquote #800000 → fala do PRÓPRIO personagem, assinada `— <Nome do ator>`;
 *   2. blockquote #006400 → reporte de campo da Gazeta do Reinado, assinado
 *      exatamente `— Grunk Ferroforja, Goblin Escriba`;
 *   3. resto da biografia (parágrafo descritivo + rodapé `Fonte:`) preservado.
 *
 * Conteúdo autoral (quando a fonte não traz fala / o verbete não tem reporte) vem de
 * `scripts/data/biografias-voz-e-reporte.json` (`actorId → { citacao, reporte }`).
 *
 * Testemunhos de terceiros que estavam no bloco do observador são dobrados dentro do
 * reporte de Grunk com atribuição — nada é descartado em silêncio.
 *
 * Uso:
 *   node scripts/normalize-biography-grunk.js --dry-run
 *   node scripts/normalize-biography-grunk.js
 *   node scripts/normalize-biography-grunk.js --pack packs/Ameacas_T20
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data', 'biografias-voz-e-reporte.json');
const SIGN_GRUNK = 'Grunk Ferroforja, Goblin Escriba';
const AUTORES_DE_FONTE = [/^a lenda de ghanor\b/, /^ficha canonica\b/, /^a voz das mares\b/, /^colecao arton\b/, /^encartes?\b/, /\bp\.\s*\d+/];

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const ONLY_PACK = (() => {
  const i = args.indexOf('--pack');
  return i >= 0 ? args[i + 1] : null;
})();

function norm(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function decode(value) {
  return String(value ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&quot;/g, '"')
    .replace(/&laquo;/g, '«')
    .replace(/&raquo;/g, '»')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function toPlain(value) {
  return decode(String(value ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Corpo da fala, sem assinatura, sem aspas de contorno, sem travessão interno. */
function cleanBody(value) {
  let body = toPlain(value);
  const PARES = [
    ['"', '"'],
    ['“', '”'],
    ['«', '»']
  ];
  let mudou = true;
  while (mudou) {
    mudou = false;
    for (const [abre, fecha] of PARES) {
      if (body.length > 2 && body.startsWith(abre) && body.endsWith(fecha)) {
        body = body.slice(abre.length, -fecha.length).trim();
        mudou = true;
      }
    }
  }
  body = body
    .replace(/\s*[—–]\s*(?=\S)/g, ', ')
    .replace(/"/g, '”')
    .replace(/\s+/g, ' ')
    .trim();
  if (!body) return '';
  if (!/[.!?…"'”’]$/.test(body)) body += '.';
  return body;
}

function officialTitle(html) {
  // "…"<br /><span>— Autor</span>
  const parts = String(html).split(/<br\s*\/?>/i);
  if (parts.length < 2) return '';
  const rest = parts.slice(1).join(' ');
  const m = rest.match(/(?:—|&mdash;)\s*([^<]*)/);
  return m ? decode(m[1]).replace(/\s+/g, ' ').trim() : '';
}

function parseBiography(html) {
  const blocks = [];
  const re = /<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi;
  let m;
  while ((m = re.exec(html))) {
    const partes = m[1].split(/<br\s*\/?>/i);
    blocks.push({ body: cleanBody(partes[0] || ''), autor: officialTitle(m[1]), raw: m[0] });
  }
  const rest = html.replace(/<blockquote[^>]*>[\s\S]*?<\/blockquote>/gi, '').trim();
  return { blocks, rest };
}

function bloco(cor, texto, autor) {
  return (
    '<blockquote style="background-color:#f0f0f0;border-left:5px solid ' +
    cor +
    ';padding:10px;margin-bottom:20px;font-style:italic">"' +
    texto +
    '"<br /><span style="font-weight:bold;color:' +
    cor +
    '">— ' +
    autor +
    '</span></blockquote>'
  );
}

function loadAuthored() {
  if (!fs.existsSync(DATA_FILE)) return new Map();
  const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const entries = Array.isArray(raw) ? raw : raw.verbetes || [];
  const map = new Map();
  for (const e of entries) {
    if (!e || !e.id) continue;
    map.set(e.id, {
      nome: e.nome || '',
      citacao: e.citacao ? cleanBody(e.citacao) : '',
      reporte: e.reporte ? cleanBody(e.reporte) : ''
    });
  }
  return map;
}

function isGrunk(autor) {
  return /grunk/i.test(String(autor || ''));
}

function isSourceAuthor(autor) {
  const base = norm(autor);
  if (!base) return false;
  return AUTORES_DE_FONTE.some((re) => re.test(base));
}

const ARTIGOS = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das']);

/**
 * Identidade do ator: nome base (sem artigos iniciais e sem parênteses) + apelidos.
 * `O Mandaloriano (Din Djarin)` → base "mandaloriano", alias ["din djarin"];
 * `Vi (Violet)` → base "vi", alias ["violet"].
 */
function identity(name) {
  const n = norm(name);
  const alias = [...n.matchAll(/\(([^)]+)\)/g)].map((m) => m[1].trim()).filter(Boolean);
  const words = n.replace(/\([^)]*\)/g, ' ').split(' ').filter(Boolean);
  const semArtigo = words.filter((w, i) => i > 0 || !ARTIGOS.has(w));
  return { full: n, base: semArtigo.join(' '), words: semArtigo, alias };
}

function matchesActor(autor, name) {
  const a = norm(autor);
  if (!a) return false;
  const { full, base, words, alias } = identity(name);
  if (!full) return false;
  if (a === full || a === base) return true;
  if (alias.some((t) => t.length >= 3 && a.includes(t))) return true;
  if (words.some((t) => t.length >= 3 && a.includes(t))) return true;
  const first = words[0] || '';
  return first.length >= 2 && a.startsWith(first);
}

/**
 * Normaliza as aspas do material ouvido dentro do reporte de Grunk.
 * Corrige o caso legado em que a aspa de fechamento foi perdida (`… me garantiu: 'texto.`)
 * e converte o par simples em aspas tipográficas, que não colidem com a aspa do blockquote.
 */
function repairTestimonyQuotes(body) {
  return body
    .replace(/’\.(?=\s*$)/, '’')
    .replace(/((?:me garantiu|me contou|me disse)[^:]{0,4}:\s*)'([^']*)'/g, (m, pre, txt) => pre + '‘' + txt.trim() + '’')
    .replace(/((?:me garantiu|me contou|me disse)[^:]{0,4}:\s*)'([^']*)$/, (m, pre, txt) => pre + '‘' + txt.trim() + '’');
}

function foldTestimony(reporte, blocks, name) {
  let report = reporte;
  for (const b of blocks) {
    if (!b.body || b.body.length < 30) continue;
    if (isGrunk(b.autor) || matchesActor(b.autor, name) || isSourceAuthor(b.autor)) continue;
    if (report.includes(b.body.slice(0, 40))) continue;
    const quem = b.autor.replace(/[.,;:\s]+$/, '');
    report += ' ' + (quem ? quem + ' me garantiu' : 'O que apurei nas ruas') + ': ‘' + b.body + '’';
  }
  return report;
}

async function listActorPacks() {
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  return mod.packs.filter((p) => p.type === 'Actor').map((p) => p.path);
}

async function main() {
  const authored = loadAuthored();
  const packs = await listActorPacks();
  const stats = {
    packs: 0,
    atores: 0,
    semBiografia: 0,
    alterados: 0,
    inalterados: 0,
    semCitacao: 0,
    semReporte: 0,
    autorais: 0,
    testemunhosDobrados: 0,
    porPack: {}
  };
  const problems = [];
  const preview = [];

  for (const packRel of packs) {
    if (ONLY_PACK && !packRel.replace(/\\/g, '/').endsWith(ONLY_PACK.replace(/\\/g, '/'))) continue;
    const packDir = path.join(ROOT, packRel);
    if (!fs.existsSync(path.join(packDir, 'CURRENT'))) continue;
    stats.packs++;
    const db = new ClassicLevel(packDir, { keyEncoding: 'utf8', valueEncoding: 'json' });
    await db.open();
    const writes = [];
    for await (const [key, doc] of db.iterator({ gte: '!actors!', lte: '!actors!\uffff' })) {
      if (key.startsWith('!actors.')) continue; // subdocumentos (items/effects)
      if (!doc || typeof doc !== 'object') continue;
      stats.atores++;
      const bio = String(doc.system?.detalhes?.biography?.value || '');
      if (!bio) {
        stats.semBiografia++;
        continue;
      }
      const name = String(doc.name || '').trim();
      const id = doc._id || key.slice('!actors!'.length);
      const auth = authored.get(id);

      const { blocks, rest } = parseBiography(bio);
      const selfBlock = blocks.find((b) => !isGrunk(b.autor) && matchesActor(b.autor, name));
      const grunkBlock = blocks.find((b) => isGrunk(b.autor));

      let citacao = (auth && auth.citacao) || (selfBlock && selfBlock.body) || '';
      let reporte = (auth && auth.reporte) || (grunkBlock && grunkBlock.body) || '';
      if (!citacao) {
        stats.semCitacao++;
        problems.push({ pack: packRel, id, nome: name, motivo: 'sem fala do personagem' });
        continue;
      }
      if (!reporte) {
        stats.semReporte++;
        problems.push({ pack: packRel, id, nome: name, motivo: 'sem reporte de Grunk' });
        continue;
      }
      const antes = reporte;
      reporte = repairTestimonyQuotes(foldTestimony(reporte, blocks, name));
      if (reporte !== antes) stats.testemunhosDobrados++;
      if (auth && (auth.citacao || auth.reporte)) stats.autorais++;

      const next = bloco('#800000', citacao, name) + bloco('#006400', reporte, SIGN_GRUNK) + rest;
      if (next === bio) {
        stats.inalterados++;
        continue;
      }
      stats.alterados++;
      stats.porPack[packRel] = (stats.porPack[packRel] || 0) + 1;
      if (preview.length < 12) {
        let i = 0;
        while (i < Math.min(next.length, bio.length) && next[i] === bio[i]) i++;
        preview.push({
          pack: packRel,
          nome: name,
          at: i,
          antes: bio.slice(Math.max(0, i - 40), i + 90),
          depois: next.slice(Math.max(0, i - 40), i + 90)
        });
      }
      const clone = JSON.parse(JSON.stringify(doc));
      clone.system.detalhes.biography.value = next;
      writes.push({ key, doc: clone });
    }
    if (!DRY_RUN && writes.length) {
      for (const w of writes) await db.put(w.key, w.doc);
    }
    await db.close();
    process.stderr.write(`  ${packRel}: ${writes.length} alterações\n`);
  }

  fs.mkdirSync(path.join(ROOT, '.tmp'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, '.tmp', 'bio-grunk-report.json'), JSON.stringify({ stats, problems }, null, 1));
  console.log('\n=== RESULTADO ===');
  console.log(JSON.stringify({ ...stats, porPack: Object.keys(stats.porPack).length }, null, 1));
  if (problems.length) {
    console.log(`\nAtores sem conteúdo suficiente (${problems.length}):`);
    for (const p of problems.slice(0, 20)) console.log(`  - ${p.pack} :: ${p.nome} (${p.motivo})`);
  }
  if (DRY_RUN) {
    console.log('\n=== PRÉVIA ===');
    for (const p of preview) console.log(`\n--- ${p.pack} :: ${p.nome}\nANTES: ${p.antes}\nDEPOIS: ${p.depois}`);
  }
  console.log(DRY_RUN ? '\n[DRY-RUN] nenhum pack foi gravado.' : '\nPacks gravados.');
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { cleanBody, parseBiography, foldTestimony, repairTestimonyQuotes, bloco, blocoCanonico: bloco, SIGN_GRUNK };
