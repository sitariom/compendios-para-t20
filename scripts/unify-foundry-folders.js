#!/usr/bin/env node
/**
 * Sincroniza `core.compendiumConfiguration` no mundo Foundry VTT ao vivo via Playwright
 * para que TODOS os packs de `compendios-para-t20` fiquem exatamente nas `packFolders`
 * definidas em `module.json`, removendo pastas Compendium vazias/órfãs.
 *
 * Uso:
 *   node scripts/unify-foundry-folders.js          # dry-run (mostra diff)
 *   node scripts/unify-foundry-folders.js --apply  # aplica no mundo Foundry ao vivo
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));

const APPLY = process.argv.includes('--apply');

const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 0) continue;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (k && process.env[k] === undefined) process.env[k] = v;
  }
}

function findCachedChromium() {
  const cacheDir = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (!fs.existsSync(cacheDir)) return undefined;
  for (const d of fs.readdirSync(cacheDir).filter((n) => /^chromium-\d+$/.test(n)).sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))) {
    const c = path.join(cacheDir, d, 'chrome-win64', 'chrome.exe');
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function flattenExpected(packFolders) {
  const map = {};
  const walk = (nodes, trail = []) => {
    for (const node of nodes || []) {
      const nextTrail = [...trail, node.name];
      for (const pk of node.packs || []) {
        map[`compendios-para-t20.${pk}`] = nextTrail;
      }
      if (Array.isArray(node.folders)) walk(node.folders, nextTrail);
    }
  };
  walk(packFolders, []);
  return map;
}

(async () => {
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  const expected = flattenExpected(mod.packFolders || []);
  const browser = await chromium.launch({ headless: true, executablePath: findCachedChromium() });
  const page = await browser.newPage();
  try {
    await page.goto(process.env.FOUNDRY_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(900);
      const st = await page.evaluate(() => ({
        ready: Boolean(window.game?.ready),
        auth: location.pathname.includes('/auth'),
        setup: location.pathname.includes('/setup'),
        join: Boolean(document.querySelector('select[name="userid"]'))
      }));
      if (st.ready) break;
      if (st.auth) {
        await page.locator('input[name="adminPassword"]').first().fill(process.env.FOUNDRY_ADMIN_PASSWORD || '');
        await page.locator('form:has(input[name="adminPassword"]) button[type="submit"], button[name="submit"]').first().click();
      } else if (st.setup) {
        await page.evaluate((w) => {
          document.querySelector('[data-action="tab"][data-tab="worlds"]')?.click();
          document.querySelector(`[data-package-id="${w}"] [data-action="worldLaunch"]`)?.click();
        }, process.env.FOUNDRY_WORLD || 'teste-compendios-para-t20');
        await page.waitForTimeout(2500);
      } else if (st.join) {
        const val = await page.evaluate((u) => [...document.querySelector('select[name="userid"]').options].find((o) => o.textContent.trim().toLowerCase() === u.toLowerCase())?.value, process.env.FOUNDRY_USER || 'Gamemaster');
        if (val) await page.locator('select[name="userid"]').selectOption(val);
        if (process.env.FOUNDRY_PASSWORD) await page.locator('input[name="password"]').fill(process.env.FOUNDRY_PASSWORD);
        await page.locator('button[name="join"], button[type="submit"]').first().click();
        await page.waitForFunction(() => Boolean(window.game?.ready), null, { timeout: 120000 });
        break;
      }
    }

    const res = await page.evaluate(async ({ expected, apply }) => {
      const cfg = foundry.utils.deepClone(game.settings.get('core', 'compendiumConfiguration') || {});
      const findOrCreateFolder = async (trail) => {
        let parentId = null;
        for (const name of trail) {
          let existing = [...game.folders.values()].find((f) => f.type === 'Compendium' && f.name === name && (f.folder?.id || null) === parentId);
          if (!existing && apply) {
            existing = await Folder.create({ name, type: 'Compendium', folder: parentId, sorting: 'm' });
          }
          parentId = existing?.id || null;
          if (!parentId && !apply) return null;
        }
        return parentId;
      };

      const moves = [];
      for (const [collection, trail] of Object.entries(expected)) {
        const pack = game.packs.get(collection);
        if (!pack) continue;
        const curFolder = pack.folder;
        const curTrail = [];
        let c = curFolder;
        while (c) { curTrail.unshift(c.name); c = c.folder; }
        const same = curTrail.join(' / ') === trail.join(' / ');
        if (!same) {
          moves.push({ collection, from: curTrail.join(' / ') || '(raiz)', to: trail.join(' / ') });
          if (apply) {
            const targetId = await findOrCreateFolder(trail);
            cfg[collection] = { ...(cfg[collection] || {}), folder: targetId };
            await pack.setFolder(targetId).catch(() => {});
          }
        }
      }

      if (apply && moves.length) {
        await game.settings.set('core', 'compendiumConfiguration', cfg);
      }

      // Detect/delete empty orphan Compendium folders (bottom-up)
      let deleted = 0;
      const orphans = [];
      const hasPackRecursive = (folderId) => {
        if ([...game.packs.values()].some((p) => p.folder?.id === folderId)) return true;
        return [...game.folders.values()].some((f) => f.type === 'Compendium' && f.folder?.id === folderId && hasPackRecursive(f.id));
      };
      for (let pass = 0; pass < 5; pass++) {
        const empties = [...game.folders.values()].filter((f) => f.type === 'Compendium' && !hasPackRecursive(f.id));
        if (!empties.length) break;
        for (const f of empties) {
          orphans.push(f.name);
          if (apply) {
            await f.delete().catch(() => {});
            deleted++;
          }
        }
        if (!apply) break;
      }

      return { apply, movesCount: moves.length, moves, orphanCount: orphans.length, deleted };
    }, { expected, apply: APPLY });

    console.log(JSON.stringify(res, null, 2));
  } finally {
    await browser.close();
  }
})();
