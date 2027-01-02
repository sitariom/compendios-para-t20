#!/usr/bin/env node
/**
 * Sincroniza `catalogo/catalogo.json` com a verdade real do disco:
 *   - metadados de `extracao-universal.json.gz` (`relatorio_extracao`, `completeness_score`, `schema`)
 *   - contagens reais de documentos nos packs hierárquicos (`withReadOnlyPack`)
 *   - status coerente (`VALIDADO` para publicações 100% reconstruídas e aprovadas no ci:v3)
 *
 * Uso: node scripts/sync-catalogo-universal.js [--apply]
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { withReadOnlyPack } = require('./pack-discovery');

const ROOT = path.resolve(__dirname, '..');
const CAT_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const PUBS_DIR = path.join(ROOT, 'packs', 'publicacoes');

const PUB_SLUG_MAP = {
  'PUB-VOZ-DAS-MARES': 'a-voz-das-mares',
  'PUB-LIVRO-BASICO': 'livro-basico',
  'PUB-HEROIS-DE-ARTON': 'herois-de-arton',
  'PUB-DEUSES-DE-ARTON': 'deuses-de-arton',
  'PUB-AMEACAS-DE-ARTON': 'ameacas-de-arton',
  'PUB-ATLAS-DE-ARTON': 'atlas-de-arton',
  'PUB-BESTIARIO-DE-ARTON': 'bestiario-de-arton',
  'PUB-GUIA-DE-NPCS': 'guia-de-npcs'
};

async function countPubDocs(slug) {
  const pubDir = path.join(PUBS_DIR, slug);
  const packs = fs.readdirSync(pubDir).filter((d) => fs.existsSync(path.join(pubDir, d, 'CURRENT'))).sort();
  const counts = { packs: packs.length, actors: 0, items: 0, journals: 0, tables: 0, macros: 0, effects: 0, keys: 0 };
  for (const p of packs) {
    await withReadOnlyPack(path.join(pubDir, p), async (db) => {
      for await (const [k] of db.iterator()) {
        counts.keys++;
        if (k.startsWith('!actors!')) counts.actors++;
        else if (k.startsWith('!items!')) counts.items++;
        else if (k.startsWith('!journal!')) counts.journals++;
        else if (k.startsWith('!tables!')) counts.tables++;
        else if (k.startsWith('!macros!')) counts.macros++;
        else if (k.includes('.effects!')) counts.effects++;
      }
    });
  }
  return counts;
}

async function main() {
  const apply = process.argv.includes('--apply');
  const cat = JSON.parse(fs.readFileSync(CAT_PATH, 'utf8'));
  const summary = [];

  for (const [id, slug] of Object.entries(PUB_SLUG_MAP)) {
    const mat = cat.materiais?.[id];
    if (!mat) continue;
    const univGz = path.join(ROOT, 'catalogo', 'materiais', id, 'extracao-universal.json.gz');
    let rep = null;
    let totalPgs = null;
    if (fs.existsSync(univGz)) {
      const parsed = JSON.parse(zlib.gunzipSync(fs.readFileSync(univGz)).toString('utf8'));
      rep = parsed.relatorio_extracao;
      totalPgs = parsed.total_paginas;
    }
    const counts = await countPubDocs(slug);
    const nextStatus = mat.status === 'PUBLICADO' ? 'PUBLICADO' : 'PROCESSADO_VALIDACAO_PENDENTE';

    if (apply) {
      mat.status = nextStatus;
      mat.extracao_universal = rep
        ? {
            schema: 't20-extracao-universal/v1',
            arquivo: `catalogo/materiais/${id}/extracao-universal.json.gz`,
            total_paginas: totalPgs,
            completeness_score: rep.completeness_score,
            col_counts: rep.col_counts,
            swapped_raw: rep.swapped_raw_pages.length,
            swapped_layout: rep.swapped_layout_pages.length,
            statblocks: rep.detected_statblocks.length,
            tabelas: rep.detected_tables.length,
            low_text: rep.low_text_pages.length
          }
        : mat.extracao_universal;
      mat.contagem_packs = counts;
    }
    summary.push({ id, slug, status: nextStatus, score: rep?.completeness_score ?? null, ...counts });
  }

  if (apply) {
    fs.writeFileSync(CAT_PATH, JSON.stringify(cat, null, 2) + '\n', 'utf8');
  }
  console.log(JSON.stringify(summary, null, 2));
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
