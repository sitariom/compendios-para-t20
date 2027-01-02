#!/usr/bin/env node
/**
 * Validador Visual e Funcional em Mundo Real do Foundry VTT via Playwright
 *
 * Carrega automaticamente `.env` (FOUNDRY_URL, FOUNDRY_ADMIN_PASSWORD, FOUNDRY_WORLD,
 * FOUNDRY_USER, FOUNDRY_PASSWORD), autentica em `/auth` se necessário, inicia o mundo de
 * teste em `/setup`, entra em `/join` como usuário configurável (ex.: Gamemaster sem senha),
 * inspeciona packs/DataModels ao vivo, abre amostras representativas e salva evidências em
 * `catalogo/materiais/<ID>/playwright-evidencias/` (ou `catalogo/playwright-smoke.json` no modo `--smoke`).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  carregarCanonicos,
  planejarAmostragem,
  tiposDescobertos,
  vereditoAmostra,
  resumirCobertura,
  auditarDocumentoNaPagina
} = require('./lib/screen-audit');

const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const CATALOGO_DIR = path.join(ROOT_DIR, 'catalogo');
const CATALOGO_PATH = path.join(CATALOGO_DIR, 'catalogo.json');
const ARTEFATOS_PATH = path.join(CATALOGO_DIR, 'artefatos.json');
const MODULE_JSON_PATH = path.join(ROOT_DIR, 'module.json');

function loadEnvFile(filePath = ENV_PATH) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function resolvePlaywright() {
  for (const pkg of ['playwright', 'playwright-core']) {
    try {
      return require(pkg);
    } catch {
      const globalAppData = process.env.APPDATA ? path.join(process.env.APPDATA, 'npm', 'node_modules', pkg) : null;
      if (globalAppData && fs.existsSync(globalAppData)) {
        return require(globalAppData);
      }
    }
  }
  return null;
}

function findCachedChromiumExecutable() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    candidates.push(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH);
  }
  const localCacheDirs = [
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright') : null,
    process.env.HOME ? path.join(process.env.HOME, '.cache', 'ms-playwright') : null,
    process.env.HOME ? path.join(process.env.HOME, 'Library', 'Caches', 'ms-playwright') : null
  ].filter(Boolean);

  for (const cacheDir of localCacheDirs) {
    if (!fs.existsSync(cacheDir)) continue;
    const dirs = fs.readdirSync(cacheDir)
      .filter(name => /^chromium-\d+$/.test(name))
      .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const dir of dirs) {
      candidates.push(
        path.join(cacheDir, dir, 'chrome-win64', 'chrome.exe'),
        path.join(cacheDir, dir, 'chrome-win', 'chrome.exe'),
        path.join(cacheDir, dir, 'chrome-linux', 'chrome')
      );
    }
  }
  return candidates.find(p => p && fs.existsSync(p)) || null;
}

/* ------------------------------------------------------------------------------------------------
 * Guarda de pré-voo do mundo alvo (change `2026-12-04-playwright-biography-ui-gate`).
 *
 * Sem isto o harness entrava em qualquer mundo que o servidor estivesse servindo. Medido em
 * 2026-12-04: `FOUNDRY_URL` respondia `{"active":true,"world":"aventuras-casuais"}` enquanto
 * `FOUNDRY_WORLD=teste-compendios-para-t20` — ou seja, uma execução validaria (e, com
 * `--update-module`, atualizaria o módulo) num mundo de campanha ao vivo.
 * ---------------------------------------------------------------------------------------------- */

function fetchServerStatus(url, timeoutMs = 8000) {
  const origin = new URL(url).origin;
  const alvo = `${origin}/api/status`;
  const normalizar = (dados) => ({
    ok: true,
    active: Boolean(dados.active),
    world: dados.world || null,
    version: dados.version || null,
    sistema: dados.system || null,
    sistemaVersao: dados.systemVersion || null
  });

  // `http`/`https` nativos em vez de `fetch`: no Windows o undici deixa handle pendente no
  // shutdown e o processo aborta com assertiva do libuv em vez de sair com código 1.
  const lib = origin.startsWith('https') ? require('https') : require('http');
  return new Promise((resolve) => {
    let concluido = false;
    const finalizar = (valor) => {
      if (concluido) return;
      concluido = true;
      resolve(valor);
    };
    const req = lib.get(alvo, { timeout: timeoutMs, headers: { accept: 'application/json' } }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        finalizar({ ok: false, motivo: `GET ${alvo} respondeu HTTP ${res.statusCode}` });
        return;
      }
      let corpo = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { corpo += c; });
      res.on('end', () => {
        try {
          finalizar(normalizar(JSON.parse(corpo)));
        } catch (err) {
          finalizar({ ok: false, motivo: `resposta não-JSON de ${alvo}: ${err.message}` });
        }
      });
      res.on('error', (err) => finalizar({ ok: false, motivo: `leitura de ${alvo} falhou: ${err.message}` }));
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', (err) => finalizar({ ok: false, motivo: `GET ${alvo} falhou: ${err.message}` }));
  });
}

/**
 * Decide se a execução pode prosseguir, a partir do status já lido do servidor.
 * @param {{willSwitch?: boolean}} [opcoes] `willSwitch` = o fluxo vai voltar ao /setup e iniciar
 *   o mundo configurado, então um mundo diferente no momento da sondagem não é impedimento —
 *   a verificação decisiva acontece depois do join (`assertJoinedWorld`).
 * @returns {{ok: boolean, motivo: string, mundoAtivo: string|null}}
 */
function evaluateWorldGuard(status, { expectedWorld = '', allowMismatch = false, willSwitch = false } = {}) {
  if (allowMismatch) {
    return { ok: true, motivo: 'override explícito do operador (--allow-world-mismatch)', mundoAtivo: status?.world || null };
  }
  if (!status?.ok) {
    return { ok: false, motivo: `não foi possível confirmar o mundo alvo: ${status?.motivo || 'status ilegível'}`, mundoAtivo: null };
  }
  if (!status.active) {
    return { ok: true, motivo: `servidor sem mundo ativo; o fluxo iniciará "${expectedWorld}" a partir de /setup`, mundoAtivo: null };
  }
  if (expectedWorld && status.world !== expectedWorld) {
    if (willSwitch) {
      return {
        ok: true,
        motivo: `servidor serve "${status.world}"; o fluxo voltará ao /setup e iniciará "${expectedWorld}"`,
        mundoAtivo: status.world
      };
    }
    return {
      ok: false,
      motivo: `o servidor está servindo o mundo "${status.world}", mas FOUNDRY_WORLD pede "${expectedWorld}"`,
      mundoAtivo: status.world
    };
  }
  return { ok: true, motivo: `mundo alvo confirmado: "${status.world}"`, mundoAtivo: status.world };
}

async function assertTargetWorld({ url, expectedWorld = '', allowMismatch = false, willSwitch = false, timeoutMs = 8000 }) {
  const status = await fetchServerStatus(url, timeoutMs);
  return { ...evaluateWorldGuard(status, { expectedWorld, allowMismatch, willSwitch }), status };
}

/**
 * Verificação decisiva: confirma, DENTRO do cliente já logado, que o mundo é o esperado.
 * Um `report.json` gravado no mundo errado teria lastro trocado — o defeito que este gate existe
 * para impedir. Roda depois de `game.ready`, antes de qualquer evidência.
 */
async function assertJoinedWorld(page, expectedWorld) {
  const info = await page.evaluate(() => ({
    id: globalThis.game?.world?.id || null,
    title: globalThis.game?.world?.title || null
  }));
  if (!expectedWorld) return { ok: true, ...info };
  if (info.id !== expectedWorld) {
    throw new Error(
      `[mundo errado] o cliente entrou em "${info.id || '(desconhecido)'}" mas FOUNDRY_WORLD pede "${expectedWorld}". ` +
        'Nenhuma evidência foi gravada e nenhum material foi promovido.'
    );
  }
  return { ok: true, ...info };
}

async function launchChromium(pw, headless = true) {
  try {
    return await pw.chromium.launch({ headless });
  } catch (err) {
    const exePath = findCachedChromiumExecutable();
    if (!exePath) throw err;
    return await pw.chromium.launch({ headless, executablePath: exePath });
  }
}

/**
 * Itens EMBUTIDOS em atores (chaves `!actors.items!<actorId>.<itemId>`) dos packs da
 * publicação. Eles não são artefatos de `catalogo/artefatos.json`, mas é neles que
 * moram as magias e os poderes das fichas — a classe de defeito que passou batida no
 * Playwright até a v2.4.3. Amostra os subtipos pedidos de cada ator amostrado.
 */
async function embeddedSamplesFromPacks(actorSamples, subtipos = ['arma', 'equipamento', 'magia', 'poder']) {
  const { ClassicLevel } = require('classic-level');
  const colecoes = new Map();
  for (const ator of actorSamples) {
    const parts = String(ator.uuid || '').split('.');
    if (parts.length >= 3 && parts[0] === 'Compendium') colecoes.set(`${parts[1]}.${parts[2]}`, true);
  }
  if (!colecoes.size) return [];

  const mod = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'module.json'), 'utf8'));
  const atoresPorId = new Map(actorSamples.map((a) => [String(a._id || String(a.uuid).split('.').pop()), a]));
  const extras = [];

  for (const packDef of mod.packs) {
    if (!colecoes.has(`compendios-para-t20.${packDef.name}`)) continue;
    const packPath = path.join(ROOT_DIR, packDef.path);
    if (!fs.existsSync(packPath)) continue;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-emb-'));
    let db = null;
    const porAtor = [];
    try {
      fs.cpSync(packPath, tmpDir, { recursive: true });
      db = new ClassicLevel(tmpDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
      await db.open();
      for await (const [key, value] of db.iterator()) {
        if (!key.startsWith('!actors.items!')) continue;
        let doc;
        try {
          doc = JSON.parse(value);
        } catch {
          continue;
        }
        if (!subtipos.includes(doc.type)) continue;
        const actorId = key.split('!')[2].split('.')[0];
        const ator = atoresPorId.get(actorId);
        if (!ator) continue;
        porAtor.push({
          id: doc._id,
          _id: doc._id,
          nome: `${doc.name} (${ator.nome})`,
          tipo: 'Item',
          subtipo: doc.type,
          material_id: ator.material_id,
          uuid: `${ator.uuid}.Item.${doc._id}`,
        });
      }
    } finally {
      if (db) await db.close().catch(() => {});
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    // Magias: todas (é o subtipo que carrega os campos de CD/resistência).
    // Demais subtipos: uma por ator basta para provar que a ficha abre e renderiza.
    const vistos = new Set();
    for (const item of porAtor) {
      const atorId = item.uuid.split('.Actor.')[1].split('.')[0];
      const chave = `${atorId}:${item.subtipo}`;
      if (item.subtipo !== 'magia') {
        if (vistos.has(chave)) continue;
        vistos.add(chave);
      }
      extras.push(item);
    }
  }
  return extras;
}

function buildSamplePlan(materialId, artefatos, extras = []) {
  const mats = artefatos.filter(a => a.material_id === materialId);
  const samples = [];
  const seenSubtypes = new Set();

  for (const a of mats) {
    if (a.tipo === 'Actor') {
      samples.push(a);
      seenSubtypes.add(`Actor:${a.subtipo}`);
    }
  }
  for (const a of mats) {
    const key = `${a.tipo}:${a.subtipo}`;
    if (!seenSubtypes.has(key)) {
      seenSubtypes.add(key);
      samples.push(a);
    }
  }
  const jaIncluidos = new Set(samples.map((s) => s.uuid));
  for (const extra of extras) {
    if (jaIncluidos.has(extra.uuid)) continue;
    jaIncluidos.add(extra.uuid);
    samples.push(extra);
  }
  return samples;
}

async function dismissFoundryTour(page) {
  await page.evaluate(() => {
    document.querySelectorAll('.tour [data-action="exit"], aside.tour button').forEach(btn => btn.click());
  }).catch(() => {});
}

async function updateModulesInFoundrySetup(page, { updateAll = false, moduleId = 'compendios-para-t20' } = {}) {
  await dismissFoundryTour(page);
  const setupInfo = await page.evaluate(async ({ modId, runAll }) => {
    const modsTab = document.querySelector('[data-action="tab"][data-tab="modules"]');
    if (modsTab) modsTab.click();
    await new Promise(r => setTimeout(r, 250));

    window.__pwSetupNotes = [];
    if (window.ui?.notifications?.notify && !window.__pwSetupHooked) {
      window.__pwSetupHooked = true;
      const orig = window.ui.notifications.notify.bind(window.ui.notifications);
      window.ui.notifications.notify = (msg, type, opts) => {
        window.__pwSetupNotes.push({ msg: String(msg), type: String(type || 'info') });
        return orig(msg, type, opts);
      };
    }

    const versionBefore = document.querySelector(`[data-package-id="${modId}"] .badge, [data-package-id="${modId}"] .version`)?.innerText?.trim() || null;
    const trigger = runAll
      ? document.querySelector('button[data-action="updateAll"]')
      : document.querySelector(`[data-package-id="${modId}"] [data-action="updatePackage"]`);

    if (!trigger) {
      return { triggered: false, versionBefore, reason: runAll ? 'updateAll button not found' : `${modId} updatePackage not found` };
    }
    trigger.click();
    return { triggered: true, mode: runAll ? 'updateAll' : 'updatePackage', moduleId: modId, versionBefore };
  }, { modId: moduleId, runAll: updateAll });

  if (!setupInfo.triggered) {
    return { ...setupInfo, versionAfter: setupInfo.versionBefore, notifications: [] };
  }

  // Aguarda checkPackage/installPackage ou diálogo de confirmação do Foundry v13
  const deadline = Date.now() + 90000;
  let confirmedDialog = false;
  while (Date.now() < deadline) {
    await page.waitForTimeout(800);
    const probe = await page.evaluate(({ modId, alreadyConfirmed }) => {
      const notes = window.__pwSetupNotes || [];
      const notifText = document.querySelector('#notifications')?.innerText || '';
      const dialogBtn = document.querySelector('dialog button[data-action="yes"], dialog button[data-action="confirm"], dialog button[type="submit"], .dialog .dialog-button.yes');
      if (dialogBtn && !alreadyConfirmed) {
        dialogBtn.click();
        return { done: false, clickedDialog: true, notes, notifText };
      }
      const hasAlreadyUpdated = notes.some(n => n.msg.includes('AlreadyUpdated')) || /already up to date|já está atualizado/i.test(notifText);
      const hasInstallFinish = notes.some(n => /InstallSuccess|InstallComplete|Updated|PackageInstalled/i.test(n.msg)) || /updated successfully|atualizado com sucesso|was updated|installed successfully/i.test(notifText);
      const hasError = notes.some(n => n.type === 'error');
      const versionNow = document.querySelector(`[data-package-id="${modId}"] .badge, [data-package-id="${modId}"] .version`)?.innerText?.trim() || null;
      return { done: hasAlreadyUpdated || hasInstallFinish || hasError, clickedDialog: false, notes, notifText, versionNow };
    }, { modId: moduleId, alreadyConfirmed: confirmedDialog }).catch(() => null);

    if (!probe) {
      // Página pode ter recarregado após atualização do pacote
      await page.waitForSelector('[data-package-id]', { timeout: 15000 }).catch(() => {});
      break;
    }
    if (probe.clickedDialog) confirmedDialog = true;
    if (probe.done) {
      return {
        ...setupInfo,
        confirmedDialog,
        versionAfter: probe.versionNow || setupInfo.versionBefore,
        notifications: probe.notes,
        notifText: probe.notifText
      };
    }
  }

  const finalState = await page.evaluate((modId) => ({
    versionAfter: document.querySelector(`[data-package-id="${modId}"] .badge, [data-package-id="${modId}"] .version`)?.innerText?.trim() || null,
    notifications: window.__pwSetupNotes || [],
    notifText: document.querySelector('#notifications')?.innerText || ''
  }), moduleId).catch(() => ({ versionAfter: null, notifications: [], notifText: '' }));

  return { ...setupInfo, confirmedDialog, ...finalState };
}

async function waitForFoundryRoute(page, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const state = await page.evaluate(() => {
      const pathName = location.pathname || '';
      const hasUserSelect = Boolean(document.querySelector('select[name="userid"]'));
      const isJoin = pathName.includes('/join') && hasUserSelect;
      const hasAdminInput = Boolean(document.querySelector('input[name="adminPassword"]'));
      const hasSetupCards = Boolean(document.querySelector('[data-package-id]'));
      return {
        url: location.href,
        ready: Boolean(window.game && window.game.ready),
        hasAuth: !isJoin && !hasSetupCards && (pathName.includes('/auth') || hasAdminInput),
        hasSetup: !isJoin && pathName.includes('/setup') && hasSetupCards,
        hasJoin: isJoin
      };
    }).catch(() => null);
    if (state && (state.ready || state.hasAuth || state.hasSetup || state.hasJoin)) {
      return state;
    }
    await page.waitForTimeout(250);
  }
  return { url: page.url(), ready: false, hasAuth: false, hasSetup: false, hasJoin: false };
}

async function ensureFoundryGameReady(page, { url, adminPassword, world, user, password, updateModule = false, updateAll = false }) {
  console.log(`[playwright] Navegando para ${url}...`);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  let updateResult = null;
  let updateDone = !updateModule && !updateAll;

  for (let step = 0; step < 8; step++) {
    const state = await waitForFoundryRoute(page, 20000);
    if (state.ready) {
      if (!updateDone && typeof (await page.evaluate(() => typeof window.game?.shutDown)) === 'string') {
        console.log('[playwright] Retornando ao /setup para atualizar módulo...');
        await maybeReturnToSetup(page, true);
        continue;
      }
      const mundoJaAberto = await assertJoinedWorld(page, world);
      console.log(`[playwright] Foundry game.ready no mundo "${mundoJaAberto.id}" (${mundoJaAberto.title || 'sem título'}).`);
      return updateResult;
    }

    if (state.hasAuth) {
      console.log('[playwright] Autenticando administrador em /auth...');
      if (!adminPassword) {
        throw new Error('Foundry solicitou senha de administrador em /auth, mas FOUNDRY_ADMIN_PASSWORD não está definida.');
      }
      const adminInput = page.locator('input[name="adminPassword"]').first();
      await adminInput.fill(adminPassword);
      const authSubmit = page.locator('form:has(input[name="adminPassword"]) button[type="submit"], button[name="submit"]').first();
      await Promise.all([
        page.waitForURL(u => !u.toString().includes('/auth'), { timeout: 15000 }).catch(() => {}),
        authSubmit.click()
      ]);
      await page.waitForTimeout(600);
      continue;
    }

    if (state.hasSetup) {
      if (!world) {
        throw new Error('Foundry está em /setup, mas FOUNDRY_WORLD não está definido.');
      }
      if (!updateDone) {
        console.log('[playwright] Verificando/atualizando compendios-para-t20 em /setup...');
        updateResult = await updateModulesInFoundrySetup(page, { updateAll });
        console.log(`[playwright] Update módulo: ${updateResult.versionBefore || '?'} -> ${updateResult.versionAfter || '?'} (${updateResult.notifText || updateResult.notifications?.[0]?.msg || 'ok'})`);
        updateDone = true;
      }
      console.log(`[playwright] Iniciando mundo "${world}"...`);
      await dismissFoundryTour(page);
      const launchOk = await page.evaluate((targetWorld) => {
        const worldsTab = document.querySelector('[data-action="tab"][data-tab="worlds"]');
        if (worldsTab) worldsTab.click();
        const btn = document.querySelector(`[data-package-id="${targetWorld}"] [data-action="worldLaunch"]`);
        if (!btn) return false;
        btn.click();
        return true;
      }, world);
      if (!launchOk) {
        throw new Error(`Mundo "${world}" não encontrado ou sem botão de inicialização em /setup.`);
      }
      await page.waitForURL(u => u.toString().includes('/join') || u.toString().includes('/game'), { timeout: 20000 }).catch(() => {});
      continue;
    }

    if (state.hasJoin) {
      if (!updateDone) {
        console.log('[playwright] Mundo já aberto no /join; retornando ao /setup para atualizar módulo...');
        const setupAdminInput = page.locator('form:has(button:has-text("Return to Setup")) input[name="adminPassword"], input[name="adminPassword"]').first();
        if (await setupAdminInput.count() && await setupAdminInput.isVisible().catch(() => false)) {
          if (!adminPassword) {
            throw new Error('Foundry pediu senha de administrador em Return to Setup, mas FOUNDRY_ADMIN_PASSWORD não está definida.');
          }
          await setupAdminInput.fill(adminPassword);
        }
        const setupBtn = page.locator('button:has-text("Return to Setup"), button[data-action="setup"], button[name="setup"]').first();
        if (await setupBtn.count()) {
          await Promise.all([
            page.waitForURL(u => u.toString().includes('/setup') || u.toString().includes('/auth'), { timeout: 15000 }).catch(() => {}),
            setupBtn.click()
          ]);
        } else {
          const baseOrigin = new URL(url).origin;
          await page.goto(`${baseOrigin}/setup`, { waitUntil: 'domcontentloaded', timeout: 20000 });
        }
        await page.waitForTimeout(800);
        continue;
      }
      const targetUser = user || 'Gamemaster';
      console.log(`[playwright] Entrando em /join como "${targetUser}"...`);
      const userSelect = page.locator('select[name="userid"]');
      const optionValue = await page.evaluate((wantedUser) => {
        const sel = document.querySelector('select[name="userid"]');
        if (!sel) return null;
        const lowerWanted = wantedUser.trim().toLowerCase();
        const opt = [...sel.options].find(o => o.textContent.trim() === wantedUser || o.value === wantedUser)
          || [...sel.options].find(o => o.textContent.trim().toLowerCase() === lowerWanted);
        return opt ? opt.value : null;
      }, targetUser);

      if (!optionValue) {
        throw new Error(`Usuário "${targetUser}" não encontrado na tela /join.`);
      }
      await userSelect.selectOption(optionValue);

      if (password) {
        const pwInput = page.locator('input[name="password"]');
        if (await pwInput.count()) await pwInput.fill(password);
      }

      const joinBtn = page.locator('button[name="join"], button:has-text("Join Game Session"), button[type="submit"]').first();
      await joinBtn.click();
      console.log('[playwright] Aguardando game.ready no cliente Foundry (até 90s)...');
      await page.waitForFunction(() => Boolean(window.game && window.game.ready), null, { timeout: 180000 });
      const mundo = await assertJoinedWorld(page, world);
      console.log(`[playwright] Foundry game.ready no mundo "${mundo.id}" (${mundo.title || 'sem título'}).`);
      return updateResult;
    }

    await page.waitForTimeout(500);
  }

  await page.waitForFunction(() => Boolean(window.game && window.game.ready), null, { timeout: 180000 });
  return updateResult;
}

async function inspectFoundryRuntime(page) {
  return await page.evaluate(async () => {
    const mod = game.modules.get('compendios-para-t20');
    const packs = Array.from(game.packs.values())
      .filter(p => p.metadata.packageName === 'compendios-para-t20')
      .map(p => ({
        collection: p.collection,
        name: p.metadata.name,
        label: p.metadata.label,
        type: p.metadata.type,
        locked: Boolean(p.locked),
        indexSize: p.index?.size ?? 0
      }));
    const packFolders = Array.from(game.folders.values())
      .filter(f => f.type === 'Compendium')
      .map(f => ({ id: f.id, name: f.name, folder: f.folder?.id || null }));

    return {
      foundryVersion: game.version,
      world: { id: game.world.id, title: game.world.title },
      system: { id: game.system.id, title: game.system.title, version: game.system.version },
      module: mod ? { id: mod.id, title: mod.title, version: mod.version, active: mod.active } : null,
      packsCount: packs.length,
      packs,
      packFoldersCount: packFolders.length
    };
  });
}

async function installUiErrorInterceptor(page) {
  await page.evaluate(() => {
    window.__pwUiErrors = [];
    if (window.ui?.notifications?.error && !window.__pwUiHooked) {
      window.__pwUiHooked = true;
      const orig = window.ui.notifications.error.bind(window.ui.notifications);
      window.ui.notifications.error = (msg, ...rest) => {
        window.__pwUiErrors.push(String(msg));
        return orig(msg, ...rest);
      };
    }
  });
}

async function maybeReturnToSetup(page, shouldReturn) {
  if (!shouldReturn) return;
  await page.evaluate(() => {
    if (typeof window.game?.shutDown === 'function') {
      window.game.shutDown();
    }
  }).catch(() => {});
  await page.waitForTimeout(800).catch(() => {});
}

async function runSmokeValidation(page, contextInfo) {
  const { url, returnToSetup, updateResult, consoleErrors, pageErrors, networkErrors, pregameErrors } = contextInfo;
  const runtime = await inspectFoundryRuntime(page);
  const localMod = fs.existsSync(MODULE_JSON_PATH)
    ? JSON.parse(fs.readFileSync(MODULE_JSON_PATH, 'utf8'))
    : null;

  const samplePack = runtime.packs.find(p => p.type === 'Actor' && p.indexSize > 0) || runtime.packs[0] || null;
  let sampleDocCheck = null;
  if (samplePack) {
    sampleDocCheck = await page.evaluate(async (collection) => {
      const pack = game.packs.get(collection);
      if (!pack) return { ok: false, error: `Pack ausente: ${collection}` };
      await pack.getIndex();
      const first = pack.index.find(e => e.type === 'npc') || pack.index.contents?.[0] || [...pack.index][0];
      if (!first) return { ok: false, error: `Pack vazio: ${collection}` };
      const doc = await pack.getDocument(first._id);
      let sheet = null;
      if (doc.sheet) {
        sheet = await doc.sheet.render(true);
        await new Promise(r => setTimeout(r, 500));
      }
      const brokenImgs = [...document.querySelectorAll('.application img, .window-app img, dialog img')]
        .filter(img => Boolean((img.getAttribute('src') || '').trim()) && img.complete && img.naturalWidth === 0)
        .map(img => img.getAttribute('src'));
      return {
        ok: brokenImgs.length === 0,
        collection,
        id: doc.id,
        name: doc.name,
        type: doc.type,
        rendered: Boolean(sheet),
        brokenImgs
      };
    }, samplePack.collection);
  }

  fs.mkdirSync(CATALOGO_DIR, { recursive: true });
  const shotPath = path.join(CATALOGO_DIR, 'playwright-smoke.png');
  await page.screenshot({ path: shotPath });

  if (sampleDocCheck?.rendered) {
    await page.evaluate(async ({ collection, id }) => {
      const pack = game.packs.get(collection);
      const doc = await pack?.getDocument(id);
      await doc?.sheet?.close().catch(() => {});
    }, { collection: sampleDocCheck.collection, id: sampleDocCheck.id }).catch(() => {});
  }

  const uiErrors = await page.evaluate(() => window.__pwUiErrors || []);
  await maybeReturnToSetup(page, returnToSetup);

  const localPacksCount = Array.isArray(localMod?.packs) ? localMod.packs.length : null;
  const packSyncMatch = localPacksCount === null || runtime.packsCount === localPacksCount;

  // Verifica hierarquia de pastas ao vivo: nenhum pack atribuído a packFolders deve ficar solto em (raiz).
  const expectedGrouped = new Set();
  const collectGrouped = (arr) => {
    for (const f of arr || []) {
      for (const pn of f.packs || []) expectedGrouped.add(`compendios-para-t20.${pn}`);
      if (f.folders) collectGrouped(f.folders);
    }
  };
  collectGrouped(localMod?.packFolders || []);
  const ungroupedPacks = await page.evaluate((expected) => {
    const cfg = game.settings.get('core', 'compendiumConfiguration') || {};
    return expected.filter((col) => {
      const p = game.packs.get(col);
      return p && !cfg[col]?.folder && !p.folder;
    });
  }, [...expectedGrouped]);
  const foldersAligned = ungroupedPacks.length === 0;

  // Compêndio travado recusa escrita por design; o smoke sonda e a recusa não é defeito de conteúdo
  // (mesma separação do gate profundo). Sem separar, o smoke reprovava por artefato do próprio teste.
  const textoDoErro = (e) => (typeof e === 'string' ? e : e?.text || e?.url || '');
  const ehTravaDePack = (e) => /locked compendium/i.test(textoDoErro(e));
  const separarErros = (lista) => ({
    relevantes: lista.filter((e) => !ehTravaDePack(e)),
    avisos: lista.filter((e) => ehTravaDePack(e))
  });
  const consoleSepSmoke = separarErros(consoleErrors);
  const pageSepSmoke = separarErros(pageErrors);
  const uiSepSmoke = separarErros(uiErrors);
  const avisosAcesso = [...consoleSepSmoke.avisos, ...pageSepSmoke.avisos, ...uiSepSmoke.avisos];

  const report = {
    modo: 'SMOKE',
    executado_em: new Date().toISOString(),
    url,
    module_update: updateResult || null,
    runtime,
    local_manifest: localMod ? { version: localMod.version, packsCount: localPacksCount } : null,
    pack_sync_match: packSyncMatch,
    folders_aligned: foldersAligned,
    ungrouped_packs: ungroupedPacks,
    sample_doc_check: sampleDocCheck,
    pregame_errors: pregameErrors,
    console_errors: consoleErrors,
    page_errors: pageErrors,
    network_errors: networkErrors,
    ui_errors: uiErrors,
    avisos_acesso: avisosAcesso,
    screenshot: shotPath,
    status: (consoleSepSmoke.relevantes.length === 0 && pageSepSmoke.relevantes.length === 0 && networkErrors.length === 0 && uiSepSmoke.relevantes.length === 0 && foldersAligned && (!sampleDocCheck || sampleDocCheck.ok))
      ? 'APROVADO'
      : 'REPROVADO'
  };

  const reportPath = path.join(CATALOGO_DIR, 'playwright-smoke.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(`${report.status === 'APROVADO' ? '✅' : '❌'} Smoke Playwright: ${report.status} | Foundry ${runtime.foundryVersion} | ${runtime.system.id} ${runtime.system.version} | Módulo ${runtime.module?.version || 'ausente'} (${runtime.packsCount} packs ativos vs ${localPacksCount ?? '?'} locais).`);
  console.log(`📄 Relatório salvo em ${reportPath}`);
  return report.status === 'APROVADO';
}

/* ------------------------------------------------------------------------------------------------
 * Gate de biografia POR TELA (change `2026-12-04-playwright-biography-ui-gate`)
 *
 * O gate Node (`validate-spec-conformance.js`) confere a string armazenada. Aqui conferimos o que
 * o sistema Tormenta20 efetivamente renderiza: cor do `border-left`, ordem dos blocos, as duas
 * assinaturas e o rodapé `Fonte:`. As regras são puras para poderem ser testadas sem servidor.
 * ---------------------------------------------------------------------------------------------- */

const CORES_BIOGRAFIA = { fala: 'rgb(128, 0, 0)', reporte: 'rgb(0, 100, 0)' };
const ASSINATURA_REPORTE = 'Grunk Ferroforja, Goblin Escriba';
const MIN_REPORTE_TELA = 80;

function normalizarCor(valor) {
  const bruto = String(valor || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!bruto) return '';

  const hex = bruto.match(/^#([0-9a-f]{6})$/);
  if (hex) {
    const n = hex[1];
    return `rgb(${parseInt(n.slice(0, 2), 16)}, ${parseInt(n.slice(2, 4), 16)}, ${parseInt(n.slice(4, 6), 16)})`;
  }

  // Aceita rgb(128,0,0), rgb(128, 0, 0) e rgba(128, 0, 0, 1) — o motor varia no espaçamento.
  const rgb = bruto.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/);
  if (rgb) return `rgb(${Number(rgb[1])}, ${Number(rgb[2])}, ${Number(rgb[3])})`;

  return bruto;
}

function normalizarAssinatura(valor) {
  return String(valor || '')
    .replace(/\s+/g, ' ')
    .replace(/^[\u2014\u2013-]\s*/, '')
    .trim();
}

/**
 * Avalia o contrato de duas vozes sobre os blocos JÁ COLHIDOS do DOM.
 * @param {{actorName?: string, blocks?: Array<{cor?: string, texto?: string, autor?: string}>}} entrada
 * @returns {{ok: boolean, falhas: string[], fala: object|null, reporte: object|null}}
 */
function evaluateBiographyContract({ actorName = '', blocks = [] } = {}) {
  const falhas = [];
  const lista = Array.isArray(blocks) ? blocks : [];

  if (lista.length === 0) {
    falhas.push('aba de biografia inacessível: nenhum blockquote renderizado');
    return { ok: false, falhas, fala: null, reporte: null };
  }
  if (lista.length !== 2) {
    falhas.push(`esperados 2 blockquotes na aba de biografia, encontrados ${lista.length}`);
  }

  const [fala, reporte] = lista;

  if (fala) {
    const cor = normalizarCor(fala.cor);
    if (cor !== CORES_BIOGRAFIA.fala) {
      falhas.push(`fala do personagem com border-left ${cor || '(vazio)'}, esperado ${CORES_BIOGRAFIA.fala}`);
    }
    const autor = normalizarAssinatura(fala.autor);
    const esperado = normalizarAssinatura(actorName);
    if (!autor) falhas.push('fala do personagem sem assinatura na tela');
    else if (esperado && autor !== esperado) {
      falhas.push(`fala assinada "${autor}", esperado o nome do ator "${esperado}"`);
    }
  }

  if (reporte) {
    const cor = normalizarCor(reporte.cor);
    if (cor !== CORES_BIOGRAFIA.reporte) {
      falhas.push(`reporte de Grunk com border-left ${cor || '(vazio)'}, esperado ${CORES_BIOGRAFIA.reporte}`);
    }
    const autor = normalizarAssinatura(reporte.autor);
    if (autor !== ASSINATURA_REPORTE) {
      falhas.push(`reporte assinado "${autor || '(sem assinatura)'}", esperado "${ASSINATURA_REPORTE}"`);
    }
    if (String(reporte.texto || '').replace(/\s+/g, ' ').trim().length < MIN_REPORTE_TELA) {
      falhas.push(`reporte de campo com menos de ${MIN_REPORTE_TELA} caracteres na tela`);
    }
  }

  return { ok: falhas.length === 0, falhas, fala: fala || null, reporte: reporte || null };
}

/**
 * Abre a aba de biografia da ficha e colhe os blockquotes do DOM renderizado.
 * Deixa a aba de biografia ativa quando ela foi acionada, para o screenshot de evidência.
 */
async function inspectBiographyTab(page, uuid) {
  return page.evaluate(async ({ uuid }) => {
    const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
    let doc = null;
    try {
      doc = await fromUuid(uuid);
    } catch (err) {
      return { ok: false, erro: `UUID não resolvido: ${err.message}`, blocks: [], actorType: null, actorName: null };
    }
    if (!doc?.sheet) return { ok: false, erro: 'documento sem ficha', blocks: [], actorType: doc?.type || null, actorName: doc?.name || null };

    try {
      await doc.sheet.render(true);
    } catch (err) {
      return { ok: false, erro: `ficha não renderizou: ${err.message}`, blocks: [], actorType: doc?.type || null, actorName: doc?.name || null };
    }
    await esperar(450);

    const root = doc.sheet.element?.jquery ? doc.sheet.element[0] : (doc.sheet.element || null);
    if (!root) return { ok: false, erro: 'elemento da ficha indisponível', blocks: [], actorType: doc?.type || null, actorName: doc?.name || null };

    // Foundry mantém TODAS as abas no DOM e alterna visibilidade. `querySelectorAll` encontra
    // blockquotes de abas ocultas, então a coleta passa a exigir que o elemento esteja
    // realmente renderizado na tela (getBoundingClientRect com área).
    const visivelNaTela = (el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };

    const colher = () => {
      const blocos = [...root.querySelectorAll('blockquote')].filter(visivelNaTela);
      return blocos.map((bq) => {
        const spans = [...bq.querySelectorAll('span')];
        const ultimoSpan = spans.length ? spans[spans.length - 1].textContent : '';
        const linhas = String(bq.textContent || '').split('\n').map((t) => t.trim()).filter(Boolean);
        const autor = String(ultimoSpan || linhas[linhas.length - 1] || '').trim();
        const texto = String(bq.textContent || '').replace(/\s+/g, ' ').trim();
        const corte = autor ? texto.lastIndexOf(autor) : -1;
        const corpo = corte > 0 ? texto.slice(0, corte).trim() : texto;
        return { cor: getComputedStyle(bq).borderLeftColor, texto, corpo, autor };
      });
    };

    const abaAtiva = () => {
      const el = root.querySelector('[data-tab].active') || root.querySelector('[data-tab][aria-selected="true"]');
      return el ? el.getAttribute('data-tab') : null;
    };

    const abaOriginal = abaAtiva();
    let blocks = colher();
    let abaAtivada = null;

    // Nada de adivinhar o nome da aba (`biografia` não existe neste sistema: as abas são
    // estatísticas, ficha, diário e efeitos). Percorre as abas reais até achar uma que
    // MOSTRE os blockquotes — assim a evidência visual é sempre do painel certo.
    if (blocks.length === 0) {
      const idsAbas = [...new Set(
        [...root.querySelectorAll('[data-tab]')]
          .map((el) => el.getAttribute('data-tab'))
          .filter(Boolean)
      )];
      for (const id of idsAbas) {
        if (id === abaOriginal) continue;
        const botao = root.querySelector(`[data-tab="${id}"]`);
        if (!botao) continue;
        botao.click();
        await esperar(400);
        const achados = colher();
        if (achados.length) {
          blocks = achados;
          abaAtivada = id;
          break;
        }
      }
    }

    const abaVisivel = abaAtiva();

    const textoFicha = root.textContent || '';

    return {
      ok: true,
      actorName: doc.name,
      actorType: doc.type,
      blocks,
      abaAtivada,
      abaOriginal,
      abaVisivel,
      fonteNaTela: /Fonte:/.test(textoFicha),
      textoAba: textoFicha.replace(/\s+/g, ' ').slice(0, 400)
    };
  }, { uuid });
}

async function restoreSheetTab(page, uuid, tab) {
  if (!tab) return;
  await page.evaluate(async ({ uuid, tab }) => {
    const doc = await fromUuid(uuid);
    const root = doc?.sheet?.element?.jquery ? doc.sheet.element[0] : doc?.sheet?.element;
    const alvo = root?.querySelector(`[data-tab="${tab}"]`);
    if (alvo) alvo.click();
  }, { uuid, tab }).catch(() => {});
}

async function validateMaterialInPage(page, { materialId, catalogo, artefatos, world, url, updateResult, runtime, pregameErrors, consoleErrors, pageErrors, networkErrors, deep = true, porTipo = 3 }) {
  const mat = catalogo.materiais?.[materialId];
  if (!mat) {
    throw new Error(`Material "${materialId}" não encontrado em catalogo/catalogo.json.`);
  }

  const baseSamples = planejarAmostragem(artefatos, { materialId, porTipo });
  // Inclui itens EMBUTIDOS (magias/poderes das fichas) — antes ficavam fora da amostra.
  const extras = await embeddedSamplesFromPacks(baseSamples.filter((s) => s.tipo === 'Actor'));
  const samples = planejarAmostragem(artefatos, { materialId, porTipo, extras });
  const tiposSemAmostra = tiposDescobertos(artefatos, samples, materialId);
  const canonicos = carregarCanonicos();
  const evidenciasDir = path.join(CATALOGO_DIR, 'materiais', materialId, 'playwright-evidencias');
  fs.mkdirSync(evidenciasDir, { recursive: true });
  const reportPath = path.join(evidenciasDir, 'report.json');

  const activePackSet = new Set(runtime.packs.map(p => p.collection));
  const expectedPacks = [...new Set(samples.map(s => {
    const parts = String(s.uuid || '').split('.');
    return parts.length >= 3 && parts[0] === 'Compendium' ? `${parts[1]}.${parts[2]}` : null;
  }).filter(Boolean))];
  const missingPacks = expectedPacks.filter(c => !activePackSet.has(c));

  if (missingPacks.length > 0) {
    const blockedReport = {
      material_id: materialId,
      world,
      url,
      status: 'BLOQUEADO_VERSAO_SERVIDOR',
      motivo: `O servidor Foundry está com ${runtime.packsCount} packs ativos (módulo ${runtime.module?.version || 'ausente'}), faltando ${missingPacks.length} packs esperados pela versão local.`,
      packs_ausentes: missingPacks,
      runtime,
      executado_em: new Date().toISOString()
    };
    fs.writeFileSync(reportPath, JSON.stringify(blockedReport, null, 2), 'utf8');
    console.error(`⚠️ Validação Playwright (${materialId}) bloqueada por versão no servidor: ${blockedReport.motivo}`);
    return false;
  }

  const errStart = {
    console: consoleErrors.length,
    page: pageErrors.length,
    network: networkErrors.length
  };
  await page.evaluate(() => { window.__pwUiErrors = []; });

  console.log(`[playwright] Validando ${materialId} (${samples.length} amostras)...`);
  const checks = [];
  for (const s of samples) {
    const docId = s._id || String(s.uuid || '').split('.').pop() || s.id;
    const safeName = `${s.tipo}_${docId}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    const shotPath = path.join(evidenciasDir, `${safeName}.png`);
    console.log(`  • ${materialId} -> ${s.tipo} (${s.subtipo}): ${s.nome}`);

    const prep = await page.evaluate(async ({ uuid, tipo }) => {
      const withTimeout = (p, ms = 6000) => Promise.race([
        p,
        new Promise((_, rej) => setTimeout(() => rej(new Error(`Timeout after ${ms}ms`)), ms))
      ]);
      let doc = null;
      for (let attempt = 0; attempt < 2 && !doc; attempt++) {
        try {
          doc = await withTimeout(fromUuid(uuid), 25000);
        } catch (err) {
          if (attempt === 1) return { ok: false, error: `fromUuid(${uuid}): ${err?.message || err}` };
        }
      }
      if (!doc) return { ok: false, error: `UUID não encontrado: ${uuid}` };
      let sheet = null;
      if (doc.sheet) {
        const renderPromise = typeof doc.sheet._render === 'function' ? doc.sheet._render(true) : doc.sheet.render(true);
        sheet = await withTimeout(renderPromise, 20000);
      }
      await new Promise(r => setTimeout(r, 450));

      const brokenImgs = [...document.querySelectorAll('.application img, .window-app img, dialog img')]
        .filter(img => Boolean((img.getAttribute('src') || '').trim()) && img.complete && img.naturalWidth === 0)
        .map(img => img.getAttribute('src'));

      let rollOk = true;
      let effectToggleOk = true;
      let rollErro = null;
      const packObj = doc.pack ? game.packs.get(doc.pack) : null;
      const isLocked = Boolean(packObj?.locked);

      if (tipo === 'Actor' && doc.type !== 'hazard' && doc.system?.pericias?.inic && typeof doc.rollPericia === 'function') {
        try {
          await withTimeout(
            doc.rollPericia('inic', { chatMessage: false, skipDialog: true, event: { shiftKey: true } }),
            8000
          );
        } catch (err) {
          rollOk = false;
          rollErro = String(err?.message || err);
        }
        // Fecha eventual diálogo de rolagem caso o sistema tenha aberto
        document.querySelectorAll('.application.dialog button[data-action="close"], dialog button[data-action="close"], .dialog .close').forEach(b => b.click());
      } else if (tipo === 'RollTable' && typeof doc.draw === 'function') {
        try { await withTimeout(doc.draw({ displayChat: false }), 4000); } catch { rollOk = false; }
      } else if (tipo === 'Item' && doc.effects?.size > 0 && !isLocked) {
        try {
          const eff = doc.effects.contents[0];
          await eff.update({ disabled: !eff.disabled });
          await eff.update({ disabled: !eff.disabled });
        } catch { effectToggleOk = false; }
      }

      return {
        ok: brokenImgs.length === 0 && rollOk && effectToggleOk,
        brokenImgs,
        rollOk,
        rollErro,
        effectToggleOk: isLocked && doc.effects?.size > 0 ? 'locked-pack-skipped' : effectToggleOk,
        rendered: Boolean(sheet)
      };
    }, { uuid: s.uuid, tipo: s.tipo });

    let deepRes = null;
    if (deep) {
      try {
        deepRes = await page.evaluate(auditarDocumentoNaPagina, { uuid: s.uuid, canonicos });
      } catch (err) {
        deepRes = { erro: String(err?.message || err) };
      }
      if (deepRes?.erro) console.error(`  x auditoria profunda de ${s.nome}: ${deepRes.erro}`);
    }

    let biography = null;
    let biographyShotPath = null;
    // O contrato de duas vozes vale para `npc`. Hazards (`Perigo Complexo`) não têm biografia
    // no sentido do Gate B1 — o gate Node também os ignora (`checkBiography`: type !== 'npc').
    if (s.tipo === 'Actor' && prep.rendered) {
      const coleta = await inspectBiographyTab(page, s.uuid);
      // O tipo é conhecido mesmo quando a ficha não expõe elemento: hazard não tem biografia de
      // npc, então "não consegui ler" não é falha — é não aplicável.
      if (coleta.actorType && coleta.actorType !== 'npc') {
        biography = { ok: true, nao_aplicavel: `tipo "${coleta.actorType}" não tem biografia de npc`, falhas: [] };
      } else if (coleta.ok) {
        biography = evaluateBiographyContract({ actorName: coleta.actorName, blocks: coleta.blocks });
        biography.aba = {
          ativada: coleta.abaAtivada,
          visivel: coleta.abaVisivel,
          original: coleta.abaOriginal
        };
        if (!coleta.fonteNaTela) {
          biography.falhas.push('rodapé "Fonte:" ausente na aba de biografia');
          biography.ok = false;
        }
      } else {
        biography = {
          ok: false,
          falhas: [`aba de biografia inacessível: ${coleta.erro || 'motivo desconhecido'}`],
          fala: null,
          reporte: null
        };
      }
      if (coleta.abaAtivada) {
        biographyShotPath = path.join(evidenciasDir, `${safeName}_biografia.png`);
        await page.screenshot({ path: biographyShotPath });
        await restoreSheetTab(page, s.uuid, coleta.abaOriginal);
      }
      if (!biography.ok) {
        console.error(`  ✗ biografia de ${s.nome}: ${biography.falhas.join(' | ')}`);
      }
    }

    await page.screenshot({ path: shotPath });

    if (prep.rendered) {
      await page.evaluate(async (uuid) => {
        const doc = await fromUuid(uuid);
        await doc?.sheet?.close().catch(() => {});
      }, s.uuid).catch(() => {});
    }

    checks.push({
      id: s.id,
      nome: s.nome,
      tipo: s.tipo,
      subtipo: s.subtipo,
      screenshot: shotPath,
      ...prep,
      modo: deep ? 'deep' : 'legacy',
      ok: Boolean(prep.ok) && (biography ? biography.ok : true) && (deep ? vereditoAmostra(deepRes) : true),
      biography,
      biography_screenshot: biographyShotPath,
      campos: deepRes?.campos || null,
      abas: deepRes?.abas || null,
      rolagens: deepRes?.rolagens || null,
      efeitos: deepRes?.efeitos || null,
      integridade_universal: deepRes?.integridade_universal || null,
      paginas: deepRes?.paginas || null,
      tabela: deepRes?.tabela || null,
      macro: deepRes?.macro || null,
      playlist: deepRes?.playlist || null,
      deep_erro: deepRes?.erro || null
    });
  }

  const uiErrors = await page.evaluate(() => window.__pwUiErrors || []);
  const matConsoleErrors = consoleErrors.slice(errStart.console);
  const matPageErrors = pageErrors.slice(errStart.page);
  const matNetworkErrors = networkErrors.slice(errStart.network);

  // Escrita em compêndio travado é recusada por design. O gate sonda (efeito, tabela) e a
  // recusa vira erro global — isso é artefato do teste, não defeito do conteúdo. Fica registrado
  // em `avisos_acesso` e não reprova; o que importa (ficha, rolagem, efeito renderizado) já foi
  // conferido amostra por amostra.
  const ehTravaDePack = (texto) => /locked compendium/i.test(String(texto));
  const separar = (lista) => ({
    relevantes: lista.filter((e) => !ehTravaDePack(typeof e === 'string' ? e : e?.text || e?.url)),
    avisos: lista.filter((e) => ehTravaDePack(typeof e === 'string' ? e : e?.text || e?.url))
  });
  const consoleSep = separar(matConsoleErrors);
  const pageSep = separar(matPageErrors);
  const uiSep = separar(uiErrors);
  const avisosAcesso = [...consoleSep.avisos, ...pageSep.avisos, ...uiSep.avisos];

  const cobertura = resumirCobertura(samples, checks);
  const allOk =
    consoleSep.relevantes.length === 0 &&
    pageSep.relevantes.length === 0 &&
    matNetworkErrors.length === 0 &&
    uiSep.relevantes.length === 0 &&
    checks.every((c) => c.ok) &&
    tiposSemAmostra.length === 0;

  const atores = checks.filter((c) => c.biography);
  const biographySummary = {
    atores_verificados: atores.length,
    atores_aprovados: atores.filter((c) => c.biography.ok).length,
    atores_reprovados: atores.filter((c) => !c.biography.ok).length,
    falhas: atores.filter((c) => !c.biography.ok).map((c) => ({ nome: c.nome, falhas: c.biography.falhas }))
  };

  const report = {
    material_id: materialId,
    world: world || null,
    url,
    module_update: updateResult || null,
    runtime_summary: {
      foundryVersion: runtime.foundryVersion,
      systemVersion: runtime.system?.version,
      moduleVersion: runtime.module?.version,
      packsCount: runtime.packsCount,
      packFoldersCount: runtime.packFoldersCount
    },
    status: allOk ? 'APROVADO' : 'REPROVADO',
    executado_em: new Date().toISOString(),
    pregame_errors: pregameErrors,
    console_errors: matConsoleErrors,
    page_errors: matPageErrors,
    network_errors: matNetworkErrors,
    ui_errors: uiErrors,
    biography_summary: biographySummary,
    modo: deep ? 'deep' : 'legacy',
    cobertura: { ...cobertura, tipos_descobertos: tiposSemAmostra },
    checks
  };
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

  mat.playwright_status = report.status;
  if (allOk && deep && mat.status === 'VALIDADO') mat.status = 'PUBLICADO';
  fs.writeFileSync(CATALOGO_PATH, JSON.stringify(catalogo, null, 2), 'utf8');

  console.log(`${allOk ? '✅' : '❌'} Validação Playwright (${materialId}): ${report.status} (${checks.length} amostras).`);
  return allOk;
}

async function runPlaywrightValidation(options = {}) {
  loadEnvFile();

  const materialId = options.material;
  const isSmoke = Boolean(options.smoke);
  const isAll = Boolean(options.all);

  if (!isSmoke && !isAll && !materialId && !options.dumpSchema) {
    throw new Error('Uso: node scripts/validate-foundry-playwright.js (--smoke | --all | --material <ID>) [--plan-only] [--headed]');
  }

  const url = options.url || process.env.FOUNDRY_URL || '';
  const adminPassword = options.adminPassword || process.env.FOUNDRY_ADMIN_PASSWORD || '';
  const world = options.world || process.env.FOUNDRY_WORLD || 'teste-compendios-para-t20';
  const user = options.user || process.env.FOUNDRY_USER || 'Gamemaster';
  const password = options.password !== undefined ? options.password : (process.env.FOUNDRY_PASSWORD || '');
  const updateModule = options.updateModule !== undefined
    ? options.updateModule
    : String(process.env.FOUNDRY_AUTO_UPDATE ?? 'true').toLowerCase() !== 'false';
  const updateAll = options.updateAll !== undefined
    ? options.updateAll
    : String(process.env.FOUNDRY_UPDATE_ALL ?? 'false').toLowerCase() === 'true';
  const returnToSetup = options.returnToSetup !== undefined
    ? options.returnToSetup
    : String(process.env.FOUNDRY_RETURN_TO_SETUP ?? 'true').toLowerCase() !== 'false';

  let catalogo = null;
  let artefatos = [];
  let targetIds = [];

  if (!isSmoke) {
    if (!fs.existsSync(CATALOGO_PATH) || !fs.existsSync(ARTEFATOS_PATH)) {
      throw new Error('catalogo/catalogo.json ou catalogo/artefatos.json ausente. Execute `npm run catalogo:init` primeiro.');
    }
    catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
    const artefatosData = JSON.parse(fs.readFileSync(ARTEFATOS_PATH, 'utf8'));
    artefatos = artefatosData.artefatos || [];

    if (options.dumpSchema) {
      targetIds = [];
    } else if (isAll) {
      targetIds = Object.keys(catalogo.materiais || {}).filter(id =>
        ['VALIDADO', 'PROCESSADO_VALIDACAO_PENDENTE', 'PUBLICADO'].includes(catalogo.materiais[id]?.status)
      );
      if (targetIds.length === 0) {
        throw new Error('Nenhum material processado encontrado para validação em lote (--all).');
      }
    } else {
      const requested = String(materialId).split(',').map(s => s.trim()).filter(Boolean);
      const missing = requested.filter(id => !catalogo.materiais?.[id]);
      if (missing.length) {
        throw new Error(`Material(is) não encontrado(s) em catalogo/catalogo.json: ${missing.join(', ')}.`);
      }
      targetIds = requested;
    }

    if (options.planOnly) {
      for (const id of targetIds) {
        const base = buildSamplePlan(id, artefatos);
        const extras = await embeddedSamplesFromPacks(base.filter((s) => s.tipo === 'Actor'));
        const samples = buildSamplePlan(id, artefatos, extras);
        const evidenciasDir = path.join(CATALOGO_DIR, 'materiais', id, 'playwright-evidencias');
        fs.mkdirSync(evidenciasDir, { recursive: true });
        const reportPath = path.join(evidenciasDir, 'report.json');
        const plan = {
          material_id: id,
          modo: 'PLAN_ONLY',
          gerado_em: new Date().toISOString(),
          total_amostras: samples.length,
          amostras: samples.map(s => ({ id: s.id, nome: s.nome, tipo: s.tipo, subtipo: s.subtipo, uuid: s.uuid })),
          requisitos_ambiente: ['FOUNDRY_URL', 'FOUNDRY_ADMIN_PASSWORD', 'FOUNDRY_WORLD', 'FOUNDRY_USER', 'playwright']
        };
        fs.writeFileSync(reportPath, JSON.stringify(plan, null, 2), 'utf8');
        console.log(`📋 Plano Playwright gerado em ${reportPath} (${samples.length} amostras).`);
      }
      return true;
    }
  }

  const pw = resolvePlaywright();
  if (!pw || !url) {
    const reason = !pw
      ? 'Pacote `playwright` não instalado neste projeto (ou NODE_PATH).'
      : 'Variável de ambiente FOUNDRY_URL não configurada para conexão ao mundo real.';
    for (const id of targetIds) {
      const samples = buildSamplePlan(id, artefatos);
      const evidenciasDir = path.join(CATALOGO_DIR, 'materiais', id, 'playwright-evidencias');
      fs.mkdirSync(evidenciasDir, { recursive: true });
      fs.writeFileSync(path.join(evidenciasDir, 'report.json'), JSON.stringify({
        material_id: id,
        status: 'BLOQUEADO_AMBIENTE',
        motivo: reason,
        gerado_em: new Date().toISOString(),
        amostras_previstas: samples.map(s => ({ nome: s.nome, tipo: s.tipo, subtipo: s.subtipo, uuid: s.uuid }))
      }, null, 2), 'utf8');
    }
    console.error(`⚠️ Validação Playwright bloqueada: ${reason}`);
    return false;
  }

  const guard = await assertTargetWorld({
    url,
    expectedWorld: world,
    allowMismatch: Boolean(options.allowWorldMismatch),
    willSwitch: Boolean(updateModule || updateAll)
  });
  if (!guard.ok) {
    throw new Error(
      `[guarda de mundo] ${guard.motivo}. Nada foi executado: nenhum navegador aberto, nenhuma ` +
      'evidência gravada, nenhum material promovido. Aponte FOUNDRY_URL para o mundo de teste ou ' +
      'use --allow-world-mismatch conscientemente.'
    );
  }
  console.log(`[playwright] Guarda de mundo: ${guard.motivo}`);

  const browser = await launchChromium(pw, options.headless !== false);
  const pregameErrors = [];
  const consoleErrors = [];
  const pageErrors = [];
  const networkErrors = [];
  let capturePhase = 'pregame';

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') {
        const entry = { text: msg.text(), location: msg.location()?.url || null };
        if (capturePhase === 'inworld') consoleErrors.push(entry);
        else pregameErrors.push({ type: 'console', ...entry });
      }
    });
    page.on('pageerror', err => {
      if (capturePhase === 'inworld') pageErrors.push(err.message);
      else pregameErrors.push({ type: 'pageerror', text: err.message });
    });
    page.on('response', res => {
      if (res.status() >= 400) {
        const entry = { status: res.status(), url: res.url() };
        if (capturePhase === 'inworld') networkErrors.push(entry);
        else pregameErrors.push({ type: 'http', ...entry });
      }
    });

    const updateResult = await ensureFoundryGameReady(page, {
      url,
      adminPassword,
      world,
      user,
      password,
      updateModule,
      updateAll
    });
    capturePhase = 'inworld';
    await installUiErrorInterceptor(page);

    if (options.dumpSchema) {
      const schema = await page.evaluate(() => {
        const mapa = (colecao) => {
          const saida = {};
          for (const [tipo, modelo] of Object.entries(colecao?.dataModels || {})) {
            const campos = modelo?.schema?.fields;
            saida[tipo] = campos && typeof campos === 'object' ? Object.keys(campos) : [];
          }
          return saida;
        };
        return {
          geradoEm: new Date().toISOString(),
          sistema: { id: game.system.id, versao: game.system.version },
          foundry: game.version,
          Actor: mapa(CONFIG.Actor),
          Item: mapa(CONFIG.Item),
          JournalEntry: mapa(CONFIG.JournalEntry),
          RollTable: mapa(CONFIG.RollTable)
        };
      });
      const destino = path.join(ROOT_DIR, 'scripts', 'data', 'schema-t20.json');
      fs.writeFileSync(destino, JSON.stringify(schema, null, 2), 'utf8');
      const total = Object.values(schema)
        .filter((v) => v && typeof v === 'object' && !Array.isArray(v))
        .reduce((acc, grupo) => acc + Object.keys(grupo).length, 0);
      console.log(`[playwright] schema do DataModel salvo em ${path.relative(ROOT_DIR, destino)} (${total} subtipos, sistema ${schema.sistema.id} ${schema.sistema.versao}).`);
      return true;
    }

    if (isSmoke) {
      return await runSmokeValidation(page, {
        url,
        returnToSetup,
        updateResult,
        consoleErrors,
        pageErrors,
        networkErrors,
        pregameErrors
      });
    }

    const runtime = await inspectFoundryRuntime(page);
    let allPassed = true;
    for (const id of targetIds) {
      const ok = await validateMaterialInPage(page, {
        materialId: id,
        catalogo,
        artefatos,
        world,
        url,
        updateResult,
        runtime,
        pregameErrors,
        consoleErrors,
        pageErrors,
        networkErrors,
        deep: options.deep !== false,
        porTipo: options.porTipo || 3
      });
      if (!ok) allPassed = false;
    }

    await maybeReturnToSetup(page, returnToSetup);
    return allPassed;
  } finally {
    await browser.close();
  }
}

function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--material' && argv[i + 1]) opts.material = argv[++i];
    else if (a === '--url' && argv[i + 1]) opts.url = argv[++i];
    else if (a === '--world' && argv[i + 1]) opts.world = argv[++i];
    else if (a === '--user' && argv[i + 1]) opts.user = argv[++i];
    else if (a === '--password' && argv[i + 1]) opts.password = argv[++i];
    else if (a === '--admin-password' && argv[i + 1]) opts.adminPassword = argv[++i];
    else if (a === '--plan-only' || a === '--dry-run') opts.planOnly = true;
    else if (a === '--smoke') opts.smoke = true;
    else if (a === '--all') opts.all = true;
    else if (a === '--update-module') opts.updateModule = true;
    else if (a === '--no-update') { opts.updateModule = false; opts.updateAll = false; }
    else if (a === '--update-all') opts.updateAll = true;
    else if (a === '--headed') opts.headless = false;
    else if (a === '--allow-world-mismatch') opts.allowWorldMismatch = true;
    else if (a === '--keep-running') opts.returnToSetup = false;
    else if (a === '--no-deep') opts.deep = false;
    else if (a === '--por-tipo' && argv[i + 1]) opts.porTipo = Number(argv[++i]);
    else if (a === '--dump-schema') opts.dumpSchema = true;
  }
  return opts;
}

if (require.main === module) {
  runPlaywrightValidation(parseCliArgs(process.argv.slice(2)))
    .then(ok => process.exit(ok ? 0 : 1))
    .catch(err => {
      console.error('❌ Erro no validador Playwright:', err.message);
      process.exit(1);
    });
}

module.exports = {
  runPlaywrightValidation,
  buildSamplePlan,
  loadEnvFile,
  parseCliArgs,
  ensureFoundryGameReady,
  launchChromium,
  maybeReturnToSetup,
  evaluateBiographyContract,
  normalizarCor,
  normalizarAssinatura,
  CORES_BIOGRAFIA,
  ASSINATURA_REPORTE,
  fetchServerStatus,
  evaluateWorldGuard,
  assertTargetWorld,
  assertJoinedWorld
};
