#!/usr/bin/env node
/**
 * Auditoria READ-ONLY do acervo legado (5.795 artefatos) pelo mesmo contrato do loop micro.
 *
 * O `catalogo-runner` ignora `LEGADO_MANUAL` na fila; sem medir antes, ligar o legado no loop
 * bloqueia na primeira divergência e não dá para saber o tamanho do problema. Este script roda
 * `evaluateSingleArtifact` em todos os artefatos legado, **sem escrever nada**, e imprime o
 * resumo por código (quantos artefatos, quantas ocorrências, exemplos).
 *
 * Uso:
 *   node scripts/audit-legado-loop.js [--json catalogo/legado-auditoria.json] [--por-tipo 3]
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { discoverPacksFromModuleJson } = require('./pack-discovery');
const { evaluateSingleArtifact } = require('./catalogo-runner');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const ARTEFATOS_PATH = path.join(ROOT, 'catalogo', 'artefatos.json');

let _tmp = null;
const _cache = new Map();

async function abrirPack(packDef) {
  if (!_tmp) _tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-legado-'));
  if (_cache.has(packDef.absPath)) return _cache.get(packDef.absPath);
  const destino = path.join(_tmp, String(_cache.size));
  fs.cpSync(packDef.absPath, destino, { recursive: true });
  const db = new ClassicLevel(destino, { valueEncoding: 'json' });
  await db.open();
  _cache.set(packDef.absPath, db);
  return db;
}

async function fechar() {
  for (const db of _cache.values()) {
    try {
      await db.close();
    } catch {}
  }
  _cache.clear();
  if (_tmp) {
    try {
      fs.rmSync(_tmp, { recursive: true, force: true });
    } catch {}
    _tmp = null;
  }
}

async function carregarRegistro(packDef, art) {
  const db = await abrirPack(packDef);
  const doc = await db.get(`!${packDef.namespace}!${art._id}`).catch(() => null);
  const subDocs = [];
  const subEffects = [];
  if (doc) {
    const faixas = [];
    if (packDef.type === 'Actor') {
      faixas.push(['!actors.items!', subDocs], ['!actors.items.effects!', subEffects]);
    } else if (packDef.type === 'Item') {
      faixas.push(['!items.effects!', subEffects]);
    } else if (packDef.type === 'JournalEntry') {
      faixas.push(['!journal.pages!', subDocs]);
    } else if (packDef.type === 'RollTable') {
      faixas.push(['!tables.results!', subDocs]);
    }
    for (const [prefixo, destino] of faixas) {
      const inicio = `${prefixo}${art._id}.`;
      for await (const [, v] of db.iterator({ gte: inicio, lte: `${inicio}\uffff` })) destino.push(v);
    }
  }
  return { doc, subDocs, subEffects };
}

function parseArgs(argv) {
  const opts = { json: null, porTipo: 3 };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--json' && argv[i + 1]) opts.json = argv[++i];
    else if (argv[i] === '--por-tipo' && argv[i + 1]) opts.porTipo = Number(argv[++i]);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv);
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const artefatosData = JSON.parse(fs.readFileSync(ARTEFATOS_PATH, 'utf8'));
  const packs = discoverPacksFromModuleJson(ROOT);
  const packByName = new Map(packs.map((p) => [p.name, p]));

  const legado = (artefatosData.artefatos || []).filter((a) => a.origem_tipo === 'LEGADO_MANUAL');
  console.log(`Legado: ${legado.length} artefatos em ${new Set(legado.map((a) => a.pack_atual)).size} pack(s).`);

  const porCodigo = new Map();
  const exemplos = new Map();
  const artefatosComDivergencia = [];
  const semPack = new Set();
  let ok = 0;

  for (const art of legado) {
    const packDef = packByName.get(art.pack_atual);
    if (!packDef) {
      semPack.add(art.pack_atual);
      continue;
    }
    const registro = await carregarRegistro(packDef, art);
    const { divergences } = evaluateSingleArtifact(art, registro, catalogo.materiais?.[art.material_id] || {}, false, {});
    if (!divergences.length) {
      ok++;
      continue;
    }
    artefatosComDivergencia.push({ id: art.id, pack: art.pack_atual, codigos: [...new Set(divergences.map((d) => d.code))] });
    for (const d of divergences) {
      porCodigo.set(d.code, (porCodigo.get(d.code) || 0) + 1);
      if (!exemplos.has(d.code)) exemplos.set(d.code, []);
      const lista = exemplos.get(d.code);
      if (lista.length < opts.porTipo) lista.push(`${art.id} — ${d.msg}`);
    }
  }

  await fechar();

  console.log(`\nSem divergência: ${ok}/${legado.length}`);
  console.log(`Com divergência: ${artefatosComDivergencia.length}`);
  if (semPack.size) console.log(`Packs não encontrados em module.json: ${[...semPack].join(', ')}`);

  const ranking = [...porCodigo.entries()].sort((a, b) => b[1] - a[1]);
  console.log('\nDivergências por código:');
  for (const [code, n] of ranking) {
    console.log(`  ${String(n).padStart(5)}  ${code}`);
    for (const ex of exemplos.get(code) || []) console.log(`         · ${ex}`);
  }

  if (opts.json) {
    fs.writeFileSync(
      opts.json,
      JSON.stringify(
        {
          gerado_em: new Date().toISOString(),
          total_legado: legado.length,
          sem_divergencia: ok,
          com_divergencia: artefatosComDivergencia.length,
          por_codigo: Object.fromEntries(ranking),
          artefatos: artefatosComDivergencia
        },
        null,
        2
      ) + '\n',
      'utf8'
    );
    console.log(`\nRelatório salvo em ${opts.json}`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ audit-legado-loop:', err.message);
    process.exit(1);
  });
}
