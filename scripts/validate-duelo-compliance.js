#!/usr/bin/env node
/**
 * Validação SDD de Conformidade: Duelo de Dragões (RT20-001 a RT20-020).
 * Lê packs via cópia temporária sem LOCK (`abrirDoMaterial` / temp-copy) para zero mutação.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const EXPECTED_TABLES = { '02': 1, '07': 1, '08': 3, '12': 2, '14': 1, '16': 2 };

let checks = 0;
let errors = 0;
function assert(cond, msg) {
  checks++;
  if (!cond) {
    console.error(`  ❌ ERRO: ${msg}`);
    errors++;
  }
}

async function readPackDocs(packDir) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'val-duelo-'));
  try {
    fs.cpSync(packDir, tmpDir, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
    const db = new ClassicLevel(tmpDir, { valueEncoding: 'json' });
    await db.open();
    const entries = [];
    for await (const [k, v] of db.iterator()) entries.push([k, v]);
    await db.close();
    return entries;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  console.log('=== VALIDAÇÃO DE CONFORMIDADE — DUELO DE DRAGÕES (RT20-001 A RT20-020) ===');

  let totalActors = 0;
  let totalSubItems = 0;
  let totalJournals = 0;
  let totalTables = 0;

  for (let i = 1; i <= 20; i++) {
    const ed = String(i).padStart(2, '0');
    const mat = `RT20-0${ed}`;
    const base = path.join(ROOT, 'packs/revistas/revista-tormenta-20/duelo-de-dragoes', `edicao-${ed}`);

    // 1. Ameaças
    const ameacasDir = path.join(base, `rt20-0${ed}-ameacas`);
    assert(fs.existsSync(path.join(ameacasDir, 'CURRENT')), `${mat}: pack de ameaças existe`);
    if (fs.existsSync(path.join(ameacasDir, 'CURRENT'))) {
      const entries = await readPackDocs(ameacasDir);
      const actors = entries.filter(([k]) => k.startsWith('!actors!')).map(([, v]) => v);
      const subItems = entries.filter(([k]) => k.startsWith('!actors.items!'));
      totalActors += actors.length;
      totalSubItems += subItems.length;
      assert(actors.length > 0, `${mat}: possui atores (${actors.length})`);
      assert(subItems.length > 0, `${mat}: possui itens/ataques/habilidades embutidos (${subItems.length})`);

      const names = new Set();
      for (const a of actors) {
        const norm = a.name.toLowerCase().trim();
        assert(!names.has(norm), `${mat}/${a.name}: sem duplicidade na edição`);
        names.add(norm);

        const tok = a.prototypeToken?.texture?.src || '';
        assert(tok.includes('assets/tokens/') && tok.endsWith('.png'), `${mat}/${a.name}: token PNG 2MTT (${tok})`);

        if (a.type === 'hazard') {
          const det = a.system?.detalhes || {};
          assert(a.system?.attributes?.nd !== undefined && a.system?.attributes?.nd !== null, `${mat}/${a.name}: hazard com ND`);
          assert(Boolean(det.goal || det.effects || det.actions), `${mat}/${a.name}: hazard com detalhes`);
          assert(/Fonte:/i.test([det.goal, det.effects, det.actions].join(' ')), `${mat}/${a.name}: hazard cita Fonte`);
          continue;
        }

        const skills = Object.keys(a.system?.pericias || {}).length;
        assert(skills >= 34, `${mat}/${a.name}: >= 34 perícias (${skills})`);

        const des = Number(a.system?.atributos?.des?.value ?? a.system?.atributos?.des?.base ?? 0);
        const def = a.system?.attributes?.defesa;
        assert(def && Number(def.base) + des === Number(def.value), `${mat}/${a.name}: Defesa coerente (${def?.base}+${des}=${def?.value})`);

        const img = a.img || '';
        assert(img.includes('assets/tokens/') && img.endsWith('.png'), `${mat}/${a.name}: retrato PNG 2MTT (${img})`);

        const bio = a.system?.detalhes?.biography?.value || a.system?.detalhes?.biografia?.value || '';
        assert(bio.includes('#800000') && bio.includes('#006400') && /Fonte:/i.test(bio), `${mat}/${a.name}: biografia canônica com dupla voz e Fonte`);
      }
    }

    // 2. Diários
    const diariosDir = path.join(base, `rt20-0${ed}-diarios`);
    assert(fs.existsSync(path.join(diariosDir, 'CURRENT')), `${mat}: pack de diários existe`);
    if (fs.existsSync(path.join(diariosDir, 'CURRENT'))) {
      const entries = await readPackDocs(diariosDir);
      const journals = entries.filter(([k]) => k.startsWith('!journal!') && !k.includes('.pages!'));
      const pages = entries.filter(([k]) => k.startsWith('!journal.pages!'));
      totalJournals += journals.length;
      assert(journals.length > 0 && pages.length > 0, `${mat}: possui diários (${journals.length}) e páginas (${pages.length})`);
    }

    // 3. Tabelas (edições com tabelas comprovadas no PDF)
    if (EXPECTED_TABLES[ed]) {
      const tabDir = path.join(base, `rt20-0${ed}-tabelas`);
      assert(fs.existsSync(path.join(tabDir, 'CURRENT')), `${mat}: pack de tabelas existe`);
      if (fs.existsSync(path.join(tabDir, 'CURRENT'))) {
        const entries = await readPackDocs(tabDir);
        const tabs = entries.filter(([k]) => k.startsWith('!tables!') && !k.includes('.results!'));
        const res = entries.filter(([k]) => k.startsWith('!tables.results!'));
        totalTables += tabs.length;
        assert(tabs.length === EXPECTED_TABLES[ed], `${mat}: ${tabs.length}/${EXPECTED_TABLES[ed]} tabelas`);
        assert(res.length >= tabs.length * 4, `${mat}: ${res.length} resultados de tabela`);
      }
    }
  }

  console.log(`\nResumo Duelo (20 edições): ${totalActors} atores | ${totalSubItems} sub-itens | ${totalJournals} diários | ${totalTables} tabelas`);
  console.log(`Total de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
