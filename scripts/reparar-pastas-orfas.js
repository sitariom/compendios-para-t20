#!/usr/bin/env node
/**
 * Limpa referência a PASTA ÓRFÃ: documento aponta para `folder` que não existe no pack.
 *
 * Pasta é por pack no Foundry — `folder` com ID de outro pack (ou de um pack que perdeu a pasta)
 * deixa o documento numa pasta fantasma, invisível na árvore. A correção segura é soltar a
 * referência (`folder: null`): o documento volta para a raiz do compêndio. Nada de criar pasta
 * vazia para "satisfazer" o ID — isso inventaria estrutura que a fonte não tem.
 *
 * Uso:
 *   node scripts/reparar-pastas-orfas.js              # dry-run em todos os packs
 *   node scripts/reparar-pastas-orfas.js --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');

/** Doutrina do audit: pasta órfã só vale para documento raiz (`!tipo!id`, sem `.`). */
function docsComPastaOrfa(docs, pastas) {
  const orfaos = [];
  for (const { chave, doc } of docs) {
    if (chave.includes('.')) continue;
    if (!doc || !doc.folder) continue;
    if (pastas.has(doc.folder)) continue;
    orfaos.push({ chave, doc });
  }
  return orfaos;
}

async function repararPack(absPath, aplicar) {
  const db = new ClassicLevel(absPath, { valueEncoding: 'json' });
  await db.open();
  try {
    const pastas = new Set();
    const docs = [];
    for await (const [k, v] of db.iterator()) {
      const chave = String(k);
      if (chave.startsWith('!folders!')) {
        if (v && v._id) pastas.add(v._id);
        continue;
      }
      if (chave.startsWith('!')) docs.push({ chave, doc: v });
    }
    const orfaos = docsComPastaOrfa(docs, pastas);
    if (aplicar) {
      for (const { chave, doc } of orfaos) await db.put(chave, { ...doc, folder: null });
    }
    return { orfaos, corrigidos: aplicar ? orfaos.length : 0 };
  } finally {
    await db.close();
  }
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  let total = 0;
  for (const pack of mod.packs || []) {
    const abs = path.join(ROOT, pack.path);
    if (!fs.existsSync(abs)) continue;
    const r = await repararPack(abs, aplicar);
    if (!r.orfaos.length) continue;
    total += aplicar ? r.corrigidos : r.orfaos.length;
    console.log(`${pack.name}: ${aplicar ? r.corrigidos + ' documento(s) solto(s)' : r.orfaos.length + ' com pasta órfã'}`);
    for (const o of r.orfaos.slice(0, 4)) console.log(`   · ${o.doc.name} -> folder ${o.doc.folder}`);
  }
  console.log(`\npastas órfãs ${aplicar ? 'corrigidas' : 'a corrigir'}: ${total}${aplicar ? '' : ' [dry-run]'}`);
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ reparar-pastas-orfas:', erro.message);
    process.exit(1);
  });
}

module.exports = { docsComPastaOrfa, repararPack };
