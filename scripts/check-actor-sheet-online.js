#!/usr/bin/env node
/**
 * Conferência de ficha NA TELA: abre o Foundry, entra no mundo e lê do compêndio
 * montado os valores de sistema de atores por nome (PV, Defesa, ND).
 *
 * Serve para provar que a correção feita no pack chegou ao mundo — o gate profundo
 * (`validate-foundry-playwright.js`) valida biografia, token e item, mas não compara
 * número de ficha com o livro. Este script só lê; não altera documento nenhum.
 *
 * Uso:
 *   node scripts/check-actor-sheet-online.js --nomes "Cerise,Anhangá,Assassino do Graath"
 */

const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const { loadEnvFile, ensureFoundryGameReady, launchChromium } = require('./validate-foundry-playwright');

function arg(nome, padrao) {
  const i = process.argv.indexOf(nome);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : padrao;
}

function resolvePlaywright() {
  const tentativas = ['playwright', path.join(ROOT, 'node_modules', 'playwright')];
  for (const alvo of tentativas) {
    try {
      return require(alvo);
    } catch (erro) {
      /* tenta o próximo */
    }
  }
  return null;
}

async function main() {
  loadEnvFile();
  const url = process.env.FOUNDRY_URL;
  const pw = resolvePlaywright();
  if (!url || !pw) {
    console.error('FOUNDRY_URL ausente ou playwright não instalado.');
    process.exit(1);
  }

  const nomes = arg('--nomes', '')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);

  const browser = await launchChromium(pw, true);
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await ensureFoundryGameReady(page, {
      url,
      adminPassword: process.env.FOUNDRY_ADMIN_PASSWORD,
      world: process.env.FOUNDRY_WORLD,
      user: process.env.FOUNDRY_USER,
      password: process.env.FOUNDRY_PASSWORD,
      updateModule: false,
      updateAll: false
    });

    const encontrados = await page.evaluate(async (alvos) => {
      const saida = [];
      for (const pack of game.packs.values()) {
        if (pack.documentName !== 'Actor') continue;
        const indice = await pack.getIndex();
        for (const entrada of indice.values()) {
          const nome = entrada.name;
          if (!alvos.some((a) => a.toLowerCase() === String(nome).toLowerCase())) continue;
          const doc = await pack.getDocument(entrada._id);
          const attrs = (doc.system && doc.system.attributes) || {};
          saida.push({
            pack: pack.collection,
            nome,
            pv: attrs.pv && attrs.pv.value,
            defesa: attrs.defesa && attrs.defesa.value,
            defesaOutros: attrs.defesa && attrs.defesa.outros,
            nd: attrs.nd
          });
        }
      }
      return saida;
    }, nomes);

    console.log(JSON.stringify({ total: encontrados.length, encontrados }, null, 1));
  } finally {
    await browser.close();
  }
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
