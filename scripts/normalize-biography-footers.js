#!/usr/bin/env node
/**
 * Normalizador de rodapé de biografia (`scripts/normalize-biography-footers.js`)
 *
 * Anexa o rodapé canônico `Fonte: <publicação>, p. N` a biografias de `npc` das
 * publicações que já possuem a dupla citação mas não citam a fonte
 * (exigido por `openspec/specs/actors-specification`, requisito modificado em
 * `openspec/changes/enforce-spec-conformance-gates`).
 *
 * Idempotente: atores que já citam `Fonte:` são ignorados.
 *
 * Uso:
 *   node scripts/normalize-biography-footers.js --dry-run
 *   node scripts/normalize-biography-footers.js --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { findStatblock } = require('./validate-spec-conformance');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes');
const MATERIAIS_DIR = path.join(ROOT_DIR, 'catalogo', 'materiais');

const FOOTER_STYLE = 'font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px';

function normName(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadExtraction(materialId) {
  const file = path.join(MATERIAIS_DIR, materialId, 'extracao.json');
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function buildFooter(source, page) {
  const label = page ? `${source}, p. ${page}` : source;
  return `<p style="${FOOTER_STYLE}">Fonte: ${label}</p>`;
}

async function patchPack(packDir, { apply, extraction }) {
  const db = new ClassicLevel(packDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  const updates = [];
  let scanned = 0;

  for await (const [key, value] of db.iterator()) {
    if (!key.startsWith('!actors!')) continue;
    let doc;
    try {
      doc = JSON.parse(value);
    } catch {
      continue;
    }
    if (doc.type !== 'npc') continue;
    scanned++;
    const bio = String(doc.system?.detalhes?.biography?.value || '');
    if (bio.includes('Fonte:')) continue;

    const source = doc.system?.detalhes?.source || 'Tormenta20';
    const block = extraction ? findStatblock(extraction, doc.name) : null;
    const footer = buildFooter(source, block?.page);
    const next = bio.includes('</p>') || bio.includes('</blockquote>') ? bio + footer : `${bio}${footer}`;
    updates.push({ key, name: doc.name, page: block?.page || null, next, doc });
  }

  if (apply) {
    for (const u of updates) {
      await db.put(u.key, JSON.stringify({ ...u.doc, system: { ...u.doc.system, detalhes: { ...u.doc.system.detalhes, biography: { ...(u.doc.system.detalhes.biography || {}), value: u.next } } } }));
    }
  }
  await db.close();
  return { scanned, updates };
}

async function main() {
  const apply = process.argv.includes('--apply');
  const dryRun = !apply;
  let totalScanned = 0;
  let totalPatched = 0;

  console.log('='.repeat(78));
  console.log(`📎 RODAPÉ CANÔNICO DE BIOGRAFIA — ${dryRun ? 'DRY-RUN' : 'APLICANDO'}`);
  console.log('='.repeat(78));

  for (const pub of fs.readdirSync(PUBS_DIR, { withFileTypes: true })) {
    if (!pub.isDirectory()) continue;
    const pubDir = path.join(PUBS_DIR, pub.name);
    const materialId = `PUB-${pub.name.replace(/-/g, '_').toUpperCase()}`;
    const extraction = loadExtraction(materialId) || loadExtraction(guessMaterialId(pub.name));

    for (const pack of fs.readdirSync(pubDir, { withFileTypes: true })) {
      if (!pack.isDirectory()) continue;
      const packDir = path.join(pubDir, pack.name);
      if (!fs.existsSync(path.join(packDir, 'CURRENT'))) continue;
      const { scanned, updates } = await patchPack(packDir, { apply, extraction });
      totalScanned += scanned;
      if (updates.length) {
        totalPatched += updates.length;
        console.log(`  ${apply ? '✓' : '·'} ${pub.name}/${pack.name}: ${updates.length} biografia(s)${dryRun ? ' a corrigir' : ' corrigida(s)'}`);
        for (const u of updates) console.log(`      - ${u.name}${u.page ? ` (p. ${u.page})` : ''}`);
      }
    }
  }

  console.log('-'.repeat(78));
  console.log(`Atores NPC verificados: ${totalScanned} | sem rodapé: ${totalPatched}`);
  if (dryRun && totalPatched > 0) console.log('Rode com --apply para gravar.');
}

/** Alguns slugs não derivam direto do material_id (ex.: ghanor-so-aventuras). */
function guessMaterialId(slug) {
  const map = {
    'ghanor-so-aventuras': 'PUB-GHANOR-SO-AVENTURAS',
    'a-voz-das-mares': 'PUB-VOZ-DAS-MARES',
    'colecao-arton-encartes': 'PUB-COLECAO-ARTON-ENCARTES',
    'encartes-mundos-deuses': 'PUB-ENCARTES-MUNDOS-DOS-DEUSES',
    'faq-123': 'PUB-FAQ-123'
  };
  return map[slug] || `PUB-${slug.replace(/-/g, '_').toUpperCase()}`;
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Erro no normalizador de rodapés:', err);
    process.exit(1);
  });
}

module.exports = { buildFooter };
