#!/usr/bin/env node
/**
 * Diff lógico de um pack LevelDB (`scripts/diff-pack-content.js`)
 *
 * Compara os documentos de um pack entre HEAD (worktree destacado, somente leitura)
 * e o working tree, listando _id adicionados, removidos e alterados.
 *
 * Uso:
 *   node scripts/diff-pack-content.js packs/Itens_T20
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');

async function readPack(dir) {
  const db = new ClassicLevel(dir, { valueEncoding: 'json' });
  await db.open();
  const docs = new Map();
  for await (const [k, v] of db.iterator()) docs.set(k, v);
  await db.close();
  return docs;
}

function summarize(v) {
  return { name: v?.name, type: v?.type, updated: v?._stats?.modifiedTime, keys: v && typeof v === 'object' ? Object.keys(v).length : 0 };
}

async function main() {
  const target = process.argv[2];
  if (!target) {
    console.error('uso: node scripts/diff-pack-content.js <caminho-do-pack>');
    process.exit(2);
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-diff-'));
  const wt = path.join(tmp, 'head');
  execFileSync('git', ['worktree', 'add', '--detach', '--quiet', wt, 'HEAD'], { cwd: ROOT });
  const head = await readPack(path.join(wt, target));
  execFileSync('git', ['worktree', 'remove', '--force', wt], { cwd: ROOT });
  fs.rmSync(tmp, { recursive: true, force: true });
  const work = await readPack(path.join(ROOT, target));

  const added = [...work.keys()].filter((k) => !head.has(k));
  const removed = [...head.keys()].filter((k) => !work.has(k));
  const changed = [...work.keys()].filter((k) => head.has(k) && JSON.stringify(head.get(k)) !== JSON.stringify(work.get(k)));

  const out = {
    pack: target,
    headDocs: head.size,
    workDocs: work.size,
    added: added.map((k) => ({ key: k, ...summarize(work.get(k)) })),
    removed: removed.map((k) => ({ key: k, ...summarize(head.get(k)) })),
    changed: changed.map((k) => ({ key: k, ...summarize(work.get(k)), head: summarize(head.get(k)) })),
  };
  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
