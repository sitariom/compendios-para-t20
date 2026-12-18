#!/usr/bin/env node
/**
 * Suíte de Validação Estrita de Conformidade:
 * Fúlgor dos Deuses — Edição 25 (RT20-025)
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { ALL_SKILLS } = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');
const ED25_DIR = path.join(ROOT_DIR, 'packs', 'revistas', 'revista-tormenta-20', 'fulgor-dos-deuses', 'edicao-25');

let checks = 0;
let errors = 0;
function assert(cond, msg) {
  checks++;
  if (!cond) { console.error(`  ❌ ERRO: ${msg}`); errors++; }
}

async function dumpPack(sub) {
  const src = path.join(ED25_DIR, sub);
  assert(fs.existsSync(path.join(src, 'CURRENT')), `Pack ${sub} existe em edicao-25/`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't20-rt25-'));
  fs.cpSync(src, tmp, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
  const db = new ClassicLevel(tmp, { valueEncoding: 'json' });
  await db.open();
  const entries = [];
  for await (const [k, v] of db.iterator()) entries.push({ key: k, doc: v });
  await db.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  return entries;
}

async function main() {
  console.log('\n🛡️  VALIDAÇÃO GERAL DE CONFORMIDADE — FÚLGOR DOS DEUSES (EDIÇÃO 25)');
  const actors = (await dumpPack('rt20-025-ameacas')).filter(e => e.key.startsWith('!actors!') && !e.key.includes('.'));
  const npcs = actors.filter(e => e.doc.type === 'npc');
  const hazards = actors.filter(e => e.doc.type === 'hazard');
  assert(npcs.length === 7, `7 NPCs esperados em rt20-025-ameacas (obtido: ${npcs.length})`);
  for (const { doc: h } of hazards) {
    assert(/^[a-zA-Z0-9]{16}$/.test(h._id), `_id 16 chars em hazard ${h.name}`);
    assert(h.system?.attributes?.nd !== undefined, `hazard ${h.name} possui ND`);
    assert(Boolean(h.system?.detalhes?.goal || h.system?.detalhes?.effects || h.system?.detalhes?.actions), `hazard ${h.name} possui detalhes`);
  }
  const expectedNames = [
    "Ceret'th",
    "Proles de Ceret'th",
    'Golem de Tharun-Kel',
    'Thorgan Punho de Bronze',
    'Selisse, a Voz de Ferro',
    'Irina Volensk',
    'Kaellarem'
  ];
  for (const nome of expectedNames) {
    const entry = actors.find(a => a.doc.name === nome);
    assert(Boolean(entry), `Ator "${nome}" presente`);
    if (!entry) continue;
    const d = entry.doc;
    assert(/^[a-zA-Z0-9]{16}$/.test(d._id), `_id 16 chars em ${nome}`);
    const def = d.system?.attributes?.defesa;
    const des = d.system?.atributos?.des?.value || 0;
    assert(def && def.base + des === def.value, `Defesa base + Des = value em ${nome}`);
    assert(Object.keys(d.system?.pericias || {}).length >= ALL_SKILLS.length, `>= 34 perícias em ${nome}`);
    const tok = d.prototypeToken?.texture?.src || '';
    assert(tok.includes('assets/tokens/') && fs.existsSync(path.join(ROOT_DIR, tok.replace('modules/compendios-para-t20/', ''))), `Token 2MTT válido em ${nome}`);
  }

  const diarios = (await dumpPack('rt20-025-diarios')).filter(e => e.key.startsWith('!journal!') && !e.key.includes('.'));
  assert(diarios.length === 3, `3 diários esperados em rt20-025-diarios (obtido: ${diarios.length})`);

  const tabelas = (await dumpPack('rt20-025-tabelas')).filter(e => e.key.startsWith('!tables!') && !e.key.includes('.'));
  assert(tabelas.length === 1, `1 tabela esperada em rt20-025-tabelas (obtido: ${tabelas.length})`);

  console.log(`\nValidação RT20 #25 concluída: ${checks} checagens | ${errors} erros`);
  if (errors > 0) process.exit(1);
}

main().catch(err => { console.error(err); process.exit(1); });
