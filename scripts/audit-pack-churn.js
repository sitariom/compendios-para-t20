#!/usr/bin/env node
/**
 * Diagnóstico de churn de packs LevelDB (`scripts/audit-pack-churn.js`)
 *
 * Compara o conteúdo lógico de cada pack alterado no working tree com a versão
 * commitada em HEAD. Se o conjunto de chaves e o tamanho de cada documento forem
 * idênticos, a alteração é apenas churn de compactação (`.log`, `.ldb`, `MANIFEST`,
 * `CURRENT`, `LOG`) e não deve entrar em commit.
 *
 * Uso:
 *   node scripts/audit-pack-churn.js             # relatório em JSON no stdout
 *   node scripts/audit-pack-churn.js --json <p>  # grava relatório no caminho <p>
 *
 * Saída: { dir, headKeys, workKeys, identical, status }
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');

function declaredPacks() {
  // Fonte de verdade: packs declarados em module.json (nunca heurística de filesystem,
  // que abriria diretórios-agregadores como se fossem bancos LevelDB).
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  return mod.packs.map((p) => p.path.split(path.sep).join('/')).sort((a, b) => b.length - a.length);
}

function packDirOf(relPath, packs) {
  const match = packs.find((p) => relPath === p || relPath.startsWith(p + '/'));
  return match || null;
}

function changedPackDirs() {
  const status = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
  const packs = declaredPacks();
  const dirs = new Set();
  for (const line of status.split('\n')) {
    const p = line.slice(3).trim().replace(/^"|"$/g, '');
    if (!p.startsWith('packs/')) continue;
    const pack = packDirOf(p, packs);
    if (pack) dirs.add(pack);
  }
  return [...dirs].sort();
}

async function hashPack(dir) {
  const db = new ClassicLevel(dir, { valueEncoding: 'json' });
  await db.open();
  const keys = [];
  for await (const [k, v] of db.iterator()) keys.push(k + '=' + JSON.stringify(v).length);
  await db.close();
  return {
    keys: keys.length,
    hash: crypto.createHash('sha256').update(keys.sort().join('|')).digest('hex').slice(0, 16),
  };
}

async function main() {
  const dirs = changedPackDirs();
  if (!dirs.length) {
    console.log(JSON.stringify({ packs: [], summary: { identical: 0, changed: 0 } }, null, 2));
    return;
  }
  // Worktree destacado em HEAD: cópia fiel e somente leitura do estado commitado.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-churn-'));
  const headWorktree = path.join(tmp, 'head');
  execFileSync('git', ['worktree', 'add', '--detach', '--quiet', headWorktree, 'HEAD'], { cwd: ROOT });

  const report = [];
  for (const dir of dirs) {
    const headDir = path.join(headWorktree, dir);
    if (!fs.existsSync(headDir)) {
      report.push({ dir, status: 'AUSENTE_EM_HEAD' });
      continue;
    }
    const head = await hashPack(headDir);
    const work = await hashPack(path.join(ROOT, dir));
    report.push({
      dir,
      headKeys: head.keys,
      workKeys: work.keys,
      identical: head.hash === work.hash,
      status: head.hash === work.hash ? 'APENAS_CHURN' : 'CONTEUDO_ALTERADO',
    });
  }
  execFileSync('git', ['worktree', 'remove', '--force', headWorktree], { cwd: ROOT });
  fs.rmSync(tmp, { recursive: true, force: true });

  const jsonFlag = process.argv.indexOf('--json');
  const outPath = jsonFlag > -1 ? process.argv[jsonFlag + 1] : null;
  const payload = {
    gerado_em: new Date().toISOString(),
    packs: report,
    resumo: {
      apenas_churn: report.filter((r) => r.status === 'APENAS_CHURN').length,
      conteudo_alterado: report.filter((r) => r.status === 'CONTEUDO_ALTERADO').length,
      ausente_em_head: report.filter((r) => r.status === 'AUSENTE_EM_HEAD').length,
    },
  };
  if (outPath) fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
  console.log(JSON.stringify(payload, null, 2));
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
