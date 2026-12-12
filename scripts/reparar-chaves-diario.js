#!/usr/bin/env node
/**
 * Repara CHAVE de página de diário com ID fora do padrão do Foundry (16 caracteres).
 *
 * Pack legado trazia `!journal.pages!pubTorreDiario01.pubTorrePag0001` — 15 caracteres. O Foundry
 * não abre documento com ID fora do padrão, e o `audit` conta cada um como erro de integridade.
 * Aqui a página ganha um ID novo de 16 caracteres, a chave é reescrita e o diário pai passa a
 * apontar para o ID novo. Conteúdo da página não é tocado.
 *
 * Uso:
 *   node scripts/reparar-chaves-diario.js              # dry-run em todos os packs de diário
 *   node scripts/reparar-chaves-diario.js --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { generateId } = require('./create-entry');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const TAMANHO_ID = 16;

/** Páginas com ID fora do padrão, a partir das chaves do pack. */
function paginasForaDoPadrao(chaves) {
  const fora = [];
  for (const chave of chaves) {
    const m = /^!journal\.pages!([^.]+)\.(.+)$/.exec(chave);
    if (!m) continue;
    if (m[2].length === TAMANHO_ID) continue;
    fora.push({ chave, diarioId: m[1], paginaId: m[2] });
  }
  return fora;
}

async function repararPack(absPath, aplicar) {
  const db = new ClassicLevel(absPath, { valueEncoding: 'json' });
  await db.open();
  try {
    const chaves = [];
    for await (const [k] of db.iterator()) chaves.push(String(k));
    const fora = paginasForaDoPadrao(chaves);
    if (!fora.length) return { corrigidas: 0, paginas: [] };
    if (!aplicar) return { corrigidas: 0, paginas: fora, previstas: fora.length };

    let corrigidas = 0;
    for (const alvo of fora) {
      const pagina = await db.get(alvo.chave);
      if (!pagina) continue;
      const novoId = generateId();
      const novaChave = `!journal.pages!${alvo.diarioId}.${novoId}`;
      await db.put(novaChave, { ...pagina, _id: novoId });
      await db.del(alvo.chave);
      const chaveDiario = `!journal!${alvo.diarioId}`;
      const diario = await db.get(chaveDiario);
      if (diario && Array.isArray(diario.pages)) {
        diario.pages = diario.pages.map((p) => (p === alvo.paginaId ? novoId : p));
        await db.put(chaveDiario, diario);
      }
      corrigidas++;
    }
    return { corrigidas, paginas: fora };
  } finally {
    await db.close();
  }
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const packs = (mod.packs || []).filter((p) => p.type === 'JournalEntry');
  let total = 0;
  for (const pack of packs) {
    const abs = path.join(ROOT, pack.path);
    if (!fs.existsSync(abs)) continue;
    const r = await repararPack(abs, aplicar);
    if (!r.paginas.length) continue;
    total += aplicar ? r.corrigidas : r.paginas.length;
    console.log(`${pack.name}: ${aplicar ? r.corrigidas + ' corrigida(s)' : r.paginas.length + ' a corrigir'}`);
    for (const p of r.paginas.slice(0, 5)) console.log(`   · ${p.paginaId} (${p.paginaId.length})`);
  }
  console.log(`\npáginas ${aplicar ? 'corrigidas' : 'a corrigir'}: ${total}${aplicar ? '' : ' [dry-run]'}`);
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ reparar-chaves-diario:', erro.message);
    process.exit(1);
  });
}

module.exports = { paginasForaDoPadrao, repararPack };
