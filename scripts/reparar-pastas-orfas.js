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
 *   node scripts/reparar-pastas-orfas.js                     # dry-run em todos os packs (docs com pasta órfã)
 *   node scripts/reparar-pastas-orfas.js --apply
 *   node scripts/reparar-pastas-orfas.js --limpar-vazias     # dry-run: detecta pastas vazias órfãs
 *   node scripts/reparar-pastas-orfas.js --limpar-vazias --apply
 */

const fs = require('fs');
const os = require('os');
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

/** Pastas vazias: nenhuma árvore de documentos raiz referencia a pasta ou qualquer descendente. */
function pastasVazias(docs, pastasMap) {
  const usadas = new Set();
  for (const { chave, doc } of docs) {
    if (chave.includes('.')) continue;
    if (doc && doc.folder && pastasMap.has(doc.folder)) usadas.add(doc.folder);
  }
  const manter = new Set(usadas);
  let mudou = true;
  while (mudou) {
    mudou = false;
    for (const fid of [...manter]) {
      const pai = pastasMap.get(fid)?.folder;
      if (pai && pastasMap.has(pai) && !manter.has(pai)) {
        manter.add(pai);
        mudou = true;
      }
    }
  }
  const vazias = [];
  for (const [fid, folderDoc] of pastasMap.entries()) {
    if (!manter.has(fid)) vazias.push({ chave: `!folders!${fid}`, doc: folderDoc });
  }
  return vazias;
}

async function repararPack(absPath, aplicar, { limparVazias = false } = {}) {
  const precisaEscrita = aplicar;
  const tmpDir = precisaEscrita ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'rep-fld-'));
  const targetDir = precisaEscrita ? absPath : tmpDir;
  let db = null;
  try {
    if (!precisaEscrita) fs.cpSync(absPath, tmpDir, { recursive: true });
    db = new ClassicLevel(targetDir, { valueEncoding: 'json' });
    await db.open();
    const pastas = new Set();
    const pastasMap = new Map();
    const docs = [];
    for await (const [k, v] of db.iterator()) {
      const chave = String(k);
      if (chave.startsWith('!folders!')) {
        if (v && v._id) {
          pastas.add(v._id);
          pastasMap.set(v._id, v);
        }
        continue;
      }
      if (chave.startsWith('!')) docs.push({ chave, doc: v });
    }
    const orfaos = docsComPastaOrfa(docs, pastas);
    const vazias = limparVazias ? pastasVazias(docs, pastasMap) : [];
    if (aplicar) {
      for (const { chave, doc } of orfaos) await db.put(chave, { ...doc, folder: null });
      for (const { chave } of vazias) await db.del(chave);
    }
    return {
      orfaos,
      vazias,
      corrigidos: aplicar ? orfaos.length : 0,
      removidas: aplicar ? vazias.length : 0
    };
  } finally {
    if (db) await db.close().catch(() => {});
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const limparVazias = process.argv.includes('--limpar-vazias');
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  let total = 0;
  let totalVazias = 0;
  for (const pack of mod.packs || []) {
    const abs = path.join(ROOT, pack.path);
    if (!fs.existsSync(abs)) continue;
    const r = await repararPack(abs, aplicar, { limparVazias });
    if (r.orfaos.length) {
      total += aplicar ? r.corrigidos : r.orfaos.length;
      console.log(`${pack.name}: ${aplicar ? r.corrigidos + ' documento(s) solto(s)' : r.orfaos.length + ' com pasta órfã'}`);
      for (const o of r.orfaos.slice(0, 4)) console.log(`   · ${o.doc.name} -> folder ${o.doc.folder}`);
    }
    if (r.vazias.length) {
      totalVazias += aplicar ? r.removidas : r.vazias.length;
      console.log(`${pack.name}: ${aplicar ? r.removidas + ' pasta(s) vazia(s) removida(s)' : r.vazias.length + ' pasta(s) vazia(s) órfã(s)'}`);
      for (const v of r.vazias.slice(0, 4)) console.log(`   · [folder] ${v.doc.name} (${v.doc._id})`);
    }
  }
  console.log(`\npastas órfãs ${aplicar ? 'corrigidas' : 'a corrigir'}: ${total}${aplicar ? '' : ' [dry-run]'}`);
  if (limparVazias) {
    console.log(`pastas vazias ${aplicar ? 'removidas' : 'a remover'}: ${totalVazias}${aplicar ? '' : ' [dry-run]'}`);
  }
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ reparar-pastas-orfas:', erro.message);
    process.exit(1);
  });
}

module.exports = { docsComPastaOrfa, pastasVazias, repararPack };
