#!/usr/bin/env node
/**
 * Auditor reutilizável de completude de PDF × packs v3 (read-only via `withReadOnlyPack()`).
 * Previne regressões em futuros processamentos de PDFs verificando:
 *   1. Sidebars de aprimoramento de magias existentes (`+X PM:`, `usando a magia`, `novos aprimoramentos`)
 *   2. Quadros/regras/itens fora do apêndice (`Efeitos em Jogo`, `Em termos de jogo`, `Preço: T$`, `teste estendido`, `perigo complexo`)
 *   3. Definições parentéticas / ocultas (`(Poder de ...)`, `(Material Especial)`, `T$ + Espaço`, `CD X para extrair`, `Errata`, `Personagens <Tipo>`)
 *   4. NPCs multiforma (`Corpo a Corpo: Conforme sua forma`) que enganam parsers regex
 *   5. Páginas com texto reduzido (`< 80` chars — mapas, capas ou falhas de OCR)
 *   6. Inventário de tabelas (`Tabela X-Y`, `Tabela A-Z` e `Tabela N:`)
 *   7. Higiene de tokens 2MTT (D24), pastas genéricas `Atores`, movimento redundante e higiene D26
 *
 * Uso:
 *   node scripts/audit-pdf-completeness.js --material PUB-AMEACAS-DE-ARTON [--strict]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { withReadOnlyPack } = require('./pack-discovery');
const { D24_STRICT_MATERIALS, checkActorTokenRules } = require('./lib/d24-token-rules');
const { D27_STRICT_MATERIALS, checkPackD27Fidelity } = require('./lib/d27-actor-fidelity-rules');
const { detectSmallCapsLeak } = require('./lib/smallcaps-normalizer');

const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const matIdx = argv.indexOf('--material');
  return {
    material: matIdx >= 0 ? argv[matIdx + 1] : null,
    strict: argv.includes('--strict')
  };
}

function resolveActorPackDir(materialId) {
  const slugMap = {
    'PUB-AMEACAS-DE-ARTON': 'packs/publicacoes/ameacas-de-arton/pub-ameacas-art-ameacas',
    'PUB-ATLAS-DE-ARTON': 'packs/publicacoes/atlas-de-arton/pub-atlas-art-ameacas',
    'PUB-BESTIARIO-DE-ARTON': 'packs/publicacoes/bestiario-de-arton/pub-best-art-ameacas',
    'PUB-LIVRO-BASICO': 'packs/publicacoes/livro-basico/pub-livro-base-ameacas',
    'PUB-DEUSES-DE-ARTON': 'packs/publicacoes/deuses-de-arton/pub-deuses-art-ameacas',
    'PUB-HEROIS-DE-ARTON': 'packs/publicacoes/herois-de-arton/pub-herois-art-ameacas',
    'PUB-GUIA-DE-NPCS': 'packs/publicacoes/guia-de-npcs/pub-guia-npcs-ameacas',
    'PUB-VOZ-DAS-MARES': 'packs/publicacoes/a-voz-das-mares/pub-voz-mares-ameacas'
  };
  if (slugMap[materialId]) return path.join(ROOT, slugMap[materialId]);
  const pubs = path.join(ROOT, 'packs', 'publicacoes');
  if (!fs.existsSync(pubs)) return null;
  const needle = materialId.toLowerCase().replace(/^pub-/, '').replace(/-/g, '');
  for (const dir of fs.readdirSync(pubs)) {
    if (dir.replace(/-/g, '').includes(needle)) {
      const sub = path.join(pubs, dir);
      const am = fs.readdirSync(sub).find((d) => d.endsWith('-ameacas') && fs.existsSync(path.join(sub, d, 'CURRENT')));
      if (am) return path.join(sub, am);
    }
  }
  return null;
}

function scanPdfPages(pages) {
  const spellSidebars = [];
  const gameEffectPages = [];
  const lowTextPages = [];
  const extractablePages = [];
  const itemSpecPages = [];
  const parentheticalDefs = [];
  const multiFormPages = [];
  const swappedColPages = [];
  const multiHitWeapons = [];
  const specialSubsystems = [];
  const specialTreasures = [];
  const newSpells = [];
  const tables = new Map();
  for (const p of pages) {
    const txt = String(p.texto || '');
    const flat = txt.replace(/\r?\n/g, ' ');
    const pNum = p.pagina ?? '?';
    if (txt.trim().length < 80) {
      lowTextPages.push(pNum);
    }
    const iDef = flat.search(/Defesa\s+\d+/i);
    const iFor = flat.search(/For\s+[+\-−–—\d]+\s*,\s*Des\s+[+\-−–—\d]+\s*,\s*Con/i);
    if (iFor >= 0 && iDef >= 0 && iFor < iDef) {
      swappedColPages.push(pNum);
    }
    for (const wm of flat.matchAll(/([A-Za-zÀ-ú'’\- ]{2,35})\s+x([2-6])\s+\+\d+/gi)) {
      multiHitWeapons.push({ pdfPage: pNum, label: `${wm[1].trim()} x${wm[2]}` });
    }
    if (/(?:usando a magia|novos aprimoramentos|adicione a ela os\s+seguintes aprimoramentos)/i.test(txt) || /\+\d+\s*PM\s*(?:\([^)]+\))?\s*:/.test(txt)) {
      const pmCount = (txt.match(/\+\d+\s*PM\s*(?:\([^)]+\))?\s*:/.g) || []).length;
      if (pmCount > 0) spellSidebars.push({ pdfPage: pNum, pmBlocks: pmCount });
    }
    const effectMatches = txt.match(/\b(?:Efeitos\s+em\s+Jogo|Em\s+termos\s+de\s+jogo|Pre[çc]o:\s*T\$|teste\s+estendido|perigo\s+complexo|Benef[íi]cio\.)\b/gi) || [];
    if (effectMatches.length > 0) {
      gameEffectPages.push({
        pdfPage: pNum,
        hits: [...new Set(effectMatches.map((m) => m.replace(/\s+/g, ' ').trim()))]
      });
    }
    const extMatches = txt.match(/CD\s*\d+\s*para\s+extrair/gi) || [];
    if (extMatches.length > 0) {
      extractablePages.push({ pdfPage: pNum, count: extMatches.length });
    }
    if (/\b(?:Material\s+especial|Catalisador|Alimenta[çc][ãa]o|Acess[óo]rio\s+(?:menor|m[ée]dio|maior)|Arma\s+(?:Simples|Marcial|Ex[óo]tica))\b/i.test(txt) && /(?:T\$\s*\d|\d+(?:[.,]\d+)?\s*[Ee]spa[çc]os?)/i.test(txt)) {
      itemSpecPages.push(pNum);
    }
    const parenMatches = txt.match(/[^\n]{2,55}\((?:Poder\s+de\s+[^)]+|Material\s+Especial|Veneno|Catalisador|Acess[óo]rio[^)]*)\)/gi) || [];
    if (parenMatches.length > 0) {
      parentheticalDefs.push({ pdfPage: pNum, defs: parenMatches.map((s) => s.trim().replace(/\s+/g, ' ')) });
    }
    if (/Corpo\s+a\s+Corpo\s+Conforme/i.test(txt)) {
      multiFormPages.push(pNum);
    }
    const subMatches = txt.match(/\b(?:Errata:|Ba[úu]\s+Secreto|Personagens\s+(?:Licantropos|Vampiros|Lobisomens|Golens))/gi) || [];
    if (subMatches.length > 0) {
      specialSubsystems.push({ pdfPage: pNum, hits: [...new Set(subMatches.map((s) => s.replace(/\s+/g, ' ').trim()))] });
    }
    for (const nm of txt.matchAll(/Nova\s+Magia:\s*([^\n]{3,45})/gi)) {
      const sName = nm[1].replace(/\(.*$/, '').trim();
      if (sName.length >= 3 && !/^(arcana|divina|universal|execu[çc][ãa]o|p\.?\s*\d)/i.test(sName)) {
        newSpells.push({ pdfPage: pNum, name: sName });
      }
    }
    for (const st of flat.matchAll(/Tesouro\s+((?:[^.]|\.(?=\d)){0,120}(?:especial|veja|tabela)(?:[^.]|\.(?=\d))*\.?)/gi)) {
      specialTreasures.push({ pdfPage: pNum, text: st[1].replace(/\s+/g, ' ').trim() });
    }
    for (const m of txt.matchAll(/Tabela\s+(\d+-\d+|[A-D]-\d+|\d+(?=:))\b/gi)) {
      const id = m[1].toUpperCase();
      if (!tables.has(id)) tables.set(id, pNum);
    }
  }
  return {
    spellSidebars,
    gameEffectPages,
    lowTextPages,
    extractablePages,
    itemSpecPages,
    parentheticalDefs,
    multiFormPages,
    swappedColPages,
    multiHitWeapons,
    specialSubsystems,
    specialTreasures,
    newSpells,
    tables: [...tables.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  };
}

async function auditMaterial(materialId, { strict = false } = {}) {
  const matDir = path.join(ROOT, 'catalogo', 'materiais', materialId);
  const univGzPath = path.join(matDir, 'extracao-universal.json.gz');
  const gzPath = path.join(matDir, 'extracao.json.gz');
  const jsonPath = path.join(matDir, 'extracao.json');
  let pages = [];
  let sourceLabel = '(nenhuma extração)';
  if (fs.existsSync(univGzPath)) {
    const raw = JSON.parse(zlib.gunzipSync(fs.readFileSync(univGzPath)).toString('utf8'));
    pages = raw.paginas || [];
    sourceLabel = 'extracao-universal.json.gz';
  } else if (fs.existsSync(gzPath)) {
    const raw = JSON.parse(zlib.gunzipSync(fs.readFileSync(gzPath)).toString('utf8'));
    pages = raw.paginas || [];
    sourceLabel = 'extracao.json.gz';
  } else if (fs.existsSync(jsonPath)) {
    const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    pages = raw.paginas || [];
    sourceLabel = 'extracao.json';
  }

  const pdfReport = scanPdfPages(pages);
  console.log(`=== Auditoria de Completude PDF: ${materialId} (${pages.length} páginas — ${sourceLabel}) ===`);
  console.log(`  Páginas com aprimoramentos "+X PM:" / sidebars de magia: ${pdfReport.spellSidebars.length}`);
  for (const s of pdfReport.spellSidebars) {
    console.log(`    • PDF p.${s.pdfPage} (${s.pmBlocks} blocos +X PM)`);
  }
  console.log(`  Tabelas referenciadas (Tabela X-Y / A-D): ${pdfReport.tables.length} (${pdfReport.tables.map(([id]) => id).join(', ')})`);
  console.log(`  Páginas com texto reduzido (<80 chars, mapas/capas/OCR): ${pdfReport.lowTextPages.length}`);
  const nonAppendixEffects = pdfReport.gameEffectPages.filter((e) => !e.hits.every((h) => /^benef[íi]cio\.$/i.test(h)));
  console.log(`  Páginas com quadros/regras/itens ("Efeitos em Jogo", "Preço: T$", "teste estendido", "perigo complexo"): ${nonAppendixEffects.length}`);
  for (const e of nonAppendixEffects.slice(0, 15)) {
    console.log(`    • PDF p.${e.pdfPage} (${e.hits.join(', ')})`);
  }
  console.log(`  Reagentes extraíveis ("CD X para extrair"): ${pdfReport.extractablePages.length} páginas | Itens c/ tipo+preço/espaço: ${pdfReport.itemSpecPages.length} páginas (${pdfReport.itemSpecPages.join(', ') || 'nenhuma'})`);
  console.log(`  Definições parentéticas "(Poder de / Material / Veneno / Catalisador / Acessório)": ${pdfReport.parentheticalDefs.length} páginas`);
  for (const d of pdfReport.parentheticalDefs) {
    console.log(`    • PDF p.${d.pdfPage}: ${d.defs.join(' | ')}`);
  }
  if (pdfReport.multiFormPages.length) {
    console.log(`  ⚠ NPCs multiforma ("Corpo a Corpo Conforme"): PDF pp. ${pdfReport.multiFormPages.join(', ')}`);
  }
  if (pdfReport.swappedColPages.length) {
    console.log(`  ⚠ Páginas 2-colunas invertidas (For/Des antes de Defesa): ${pdfReport.swappedColPages.length} (${pdfReport.swappedColPages.join(', ')})`);
  }
  if (pdfReport.multiHitWeapons.length) {
    console.log(`  Armas multi-ataque (xN antes de +atk): ${pdfReport.multiHitWeapons.length}`);
  }
  if (pdfReport.specialSubsystems.length) {
    console.log(`  Subsistemas especiais / Errata / Encartes: ${pdfReport.specialSubsystems.map((s) => `p.${s.pdfPage}(${s.hits.join('/')})`).join(', ')}`);
  }
  if (pdfReport.newSpells.length) {
    console.log(`  "Nova Magia:" detectadas no PDF: ${pdfReport.newSpells.map((s) => `${s.name} (p.${s.pdfPage})`).join(', ')}`);
  }
  if (pdfReport.specialTreasures.length) {
    console.log(`  Tesouros especiais / referências ("veja ..."): ${pdfReport.specialTreasures.length}`);
    for (const st of pdfReport.specialTreasures) {
      console.log(`    • PDF p.${st.pdfPage}: ${st.text}`);
    }
  }

  const packDir = resolveActorPackDir(materialId);
  const issues = [];
  if (packDir && fs.existsSync(packDir)) {
    const docs = await withReadOnlyPack(packDir, async (db) => {
      const out = [];
      for await (const [k, raw] of db.iterator()) out.push([k, typeof raw === 'string' ? JSON.parse(raw) : raw]);
      return out;
    });
    const folders = new Map(docs.filter(([k]) => k.startsWith('!folders!')).map(([, d]) => [d._id, d]));
    const actors = docs.filter(([k]) => k.startsWith('!actors!')).map(([, d]) => d);
    const isStrictMat = D24_STRICT_MATERIALS.has(materialId);
    let redundantMov = 0;
    let genericAtores = 0;
    for (const a of actors) {
      if (a.type !== 'npc' && a.type !== 'hazard') continue;
      for (const msg of checkActorTokenRules(a.name, a.prototypeToken?.texture?.src, { strict: isStrictMat })) {
        issues.push(`${a.name}: ${msg}`);
      }
      if (isStrictMat && a.type === 'npc' && a.folder) {
        let cur = folders.get(a.folder);
        while (cur && cur.folder) cur = folders.get(cur.folder);
        if (cur && cur.name.trim().toLowerCase() === 'atores') {
          genericAtores++;
          issues.push(`${a.name}: pasta genérica "Atores"`);
        }
      }
      if (a.type === 'npc' && /\b\d+m\s*\(\d+q\)/i.test(String(a.system?.detalhes?.movimento || ''))) {
        redundantMov++;
      }
    }
    const isStrictD27 = D27_STRICT_MATERIALS.has(materialId);
    const d27Errs = checkPackD27Fidelity(docs.map(([key, doc]) => ({ key, doc })), { strict: isStrictD27 });
    for (const e of d27Errs) issues.push(`${e.where}: ${e.message}`);
    // audit:pdf v7: detecta glifos `. e [A-Z]`, cabeçalhos-sombra duplicados, ações fundidas, vazamentos small-caps e `Traço Especial (`
    let dotEGlyphs = 0;
    let dupShadowHeaders = 0;
    let fusedPowerActions = 0;
    let smallCapsLeaks = 0;
    let tracoEspecialCount = 0;
    for (const [k, d] of docs) {
      if (k.startsWith('!actors!') && d.type === 'npc') {
        const body = String(d.system?.detalhes?.biography?.value || '').replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (/([A-ZÀ-Ú][a-zà-ú]+(?:\s+[a-zà-ú]+){1,2})\s+\1\b/.test(body)) {
          dupShadowHeaders++;
          issues.push(`${d.name}: cabeçalho-sombra duplicado na biografia`);
        }
        if (detectSmallCapsLeak(d.system?.detalhes?.movimento || '')) smallCapsLeaks++;
      } else if (k.startsWith('!actors.items!') && d.type === 'poder') {
        const desc = String(d.system?.description?.value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (/([.!?])\s+e\s+[A-ZÀ-Ú][a-zà-ú]+/.test(desc)) dotEGlyphs++;
        if (/^Tra[çc]o\s+Especial\s*\(/i.test(String(d.name || ''))) tracoEspecialCount++;
        if (detectSmallCapsLeak(d.name || '') || detectSmallCapsLeak(desc)) smallCapsLeaks++;
        const fm = desc.match(/[A-ZÀ-Ú][a-zà-úA-ZÀ-Ú,!\- ]{2,35}\((?:Padr[ãa]o|Movimento|Livre|Completa|Rea[çc][ãa]o)(?:,\s*\+?\d+\s*PM)?\)/);
        if (fm && !/Sub-op[çc][ãa]o de|Recarga \(movimento\)/i.test(desc.slice(Math.max(0, fm.index - 12), fm.index + fm[0].length))) {
          fusedPowerActions++;
        }
      }
    }
    console.log(`  Pack de atores: ${actors.length} atores | issues D24/D27/D31/D32: ${issues.length} | dupShadowHeaders: ${dupShadowHeaders} | dotEGlyphs: ${dotEGlyphs} | smallCapsLeaks: ${smallCapsLeaks} | tracoEspecial: ${tracoEspecialCount} | fusedPowerActions: ${fusedPowerActions} | pasta "Atores": ${genericAtores} | detalhes.movimento redundante: ${redundantMov}`);
    for (const i of issues.slice(0, 20)) console.log(`    ❌ ${i}`);
  } else {
    console.log('  Pack de atores: (não encontrado)');
  }

  if (strict && issues.length > 0) {
    process.exitCode = 1;
  }
  return { materialId, pages: pages.length, pdfReport, issues };
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.material) {
    console.error('Uso: node scripts/audit-pdf-completeness.js --material <PUB-ID> [--strict]');
    process.exit(1);
  }
  auditMaterial(args.material, { strict: args.strict }).catch((err) => {
    console.error('❌ Erro:', err.message);
    process.exit(1);
  });
}

module.exports = { scanPdfPages, auditMaterial };
