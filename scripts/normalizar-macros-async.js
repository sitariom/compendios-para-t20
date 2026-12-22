#!/usr/bin/env node
/**
 * Garante conformidade das macros não-legado (`pub-*-macros` e `rt20-*-macros`) com
 * `openspec/specs/macros-specification/spec.md`:
 *  - bloco `(async () => { try { ... } catch (err) { ... } })()`
 *  - notificação defensiva `ui.notifications?.error(...)` sem derrubar a UI
 *
 * Não altera `Macros_T20` (acervo legado manual).
 *
 * Uso:
 *   node scripts/normalizar-macros-async.js --dry-run
 *   node scripts/normalizar-macros-async.js --apply
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');

function jaTemHandlerAsync(command) {
  const src = String(command || '');
  return /\basync\b/.test(src) && /\btry\s*\{/.test(src);
}

function envolverEmAsyncTryCatch(command, label) {
  const raw = String(command || '');
  if (jaTemHandlerAsync(raw)) return raw;
  const src = raw.trimEnd();
  if (!src) return raw;
  const identado = src
    .split(/\r?\n/)
    .map((line) => (line.length ? `    ${line}` : ''))
    .join('\n');
  const safeLabel = JSON.stringify(String(label || 'macro'));
  return `(async () => {\n  try {\n${identado}\n  } catch (err) {\n    console.error("[compendios-para-t20] Erro na macro " + ${safeLabel} + ":", err);\n    ui.notifications?.error("Erro na macro " + ${safeLabel} + ": " + (err?.message || err));\n  }\n})();\n`;
}

async function processar({ apply = false } = {}) {
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const alteradas = [];

  for (const pk of mod.packs || []) {
    if (pk.type !== 'Macro') continue;
    if (pk.name === 'Macros_T20') continue;

    const absPath = path.join(ROOT, pk.path);
    if (!fs.existsSync(absPath)) continue;

    const tmpDir = apply ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'norm-mac-'));
    const targetDir = apply ? absPath : tmpDir;
    let db = null;
    try {
      if (!apply) fs.cpSync(absPath, tmpDir, { recursive: true });
      db = new ClassicLevel(targetDir, { valueEncoding: 'json' });
      await db.open();
      const updates = [];
      for await (const [k, v] of db.iterator()) {
        if (!k.startsWith('!macros!')) continue;
        if (v.type !== 'script') continue;
        if (jaTemHandlerAsync(v.command)) continue;
        const novoCmd = envolverEmAsyncTryCatch(v.command, pk.name);
        // Garante sintaxe JavaScript válida antes de gravar
        new Function(novoCmd);
        updates.push([k, { ...v, command: novoCmd }]);
        alteradas.push({ pack: pk.name, id: v._id, name: v.name });
      }
      if (apply && updates.length > 0) {
        const batch = db.batch();
        for (const [k, doc] of updates) batch.put(k, doc);
        await batch.write();
      }
    } finally {
      if (db) await db.close().catch(() => {});
      if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  return alteradas;
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  processar({ apply })
    .then((alteradas) => {
      console.log(`${apply ? 'APLICADO' : 'DRY-RUN'}: ${alteradas.length} macro(s) envolvida(s) em async try/catch.`);
      for (const a of alteradas) {
        console.log(`  [${a.pack}] ${a.id}: ${a.name}`);
      }
    })
    .catch((err) => {
      console.error('❌ Erro em normalizar-macros-async:', err);
      process.exit(1);
    });
}

module.exports = { jaTemHandlerAsync, envolverEmAsyncTryCatch, processar };
