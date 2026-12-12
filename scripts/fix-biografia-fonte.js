#!/usr/bin/env node
/**
 * Rodapé `Fonte:` nas biografias de ator (`scripts/fix-biografia-fonte.js`)
 *
 * O contrato de biografia exige o rodapé `Fonte:` na aba de biografia. Atores de legado
 * frequentemente têm o texto sem o rodapé. Aqui o rodapé é acrescentado a partir do mapa
 * `catalogo/materiais/<ID>/mapa_pdf_artefatos.json` (material + `paginas_pdf`), sem tocar em
 * qualquer outro trecho da biografia.
 *
 * Uso:
 *   node scripts/fix-biografia-fonte.js             # simula
 *   node scripts/fix-biografia-fonte.js --apply     # grava
 *   node scripts/fix-biografia-fonte.js --pack packs/revistas/dragao-brasil/edicao-226/db-0226-ameacas
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const PACKS_DIR = path.join(ROOT, 'packs');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo', 'materiais');

function packsDe(dir, saida = []) {
  let entradas;
  try {
    entradas = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return saida;
  }
  if (entradas.some((e) => e.name === 'CURRENT')) {
    saida.push(dir);
    return saida;
  }
  for (const e of entradas) if (e.isDirectory()) packsDe(path.join(dir, e.name), saida);
  return saida;
}

/** material_id + páginas por `artefato_id` (actor:<material>:<id>). */
function carregarMapaDeFontes() {
  const fontes = new Map();
  let materiais = [];
  try {
    materiais = fs.readdirSync(MATERIAIS_DIR, { withFileTypes: true }).filter((e) => e.isDirectory());
  } catch {
    return { fontes, titulos: new Map() };
  }
  const titulos = new Map();
  try {
    const catalogo = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo', 'catalogo.json'), 'utf8'));
    for (const [id, mat] of Object.entries(catalogo.materiais || {})) titulos.set(id, mat.titulo || id);
  } catch {
    /* sem catálogo: usa o id */
  }
  for (const dir of materiais) {
    const mapaPath = path.join(MATERIAIS_DIR, dir.name, 'mapa_pdf_artefatos.json');
    if (!fs.existsSync(mapaPath)) continue;
    let mapa;
    try {
      mapa = JSON.parse(fs.readFileSync(mapaPath, 'utf8'));
    } catch {
      continue;
    }
    const materialId = mapa.material_id || dir.name;
    for (const art of mapa.artefatos || []) {
      const paginas = Array.isArray(art.paginas_pdf) ? art.paginas_pdf : [];
      if (!paginas.length) continue;
      fontes.set(art.artefato_id, {
        materialId,
        titulo: titulos.get(materialId) || materialId,
        paginas
      });
    }
  }
  return { fontes, titulos };
}

function paginasLegiveis(paginas) {
  const lista = [...new Set(paginas)].sort((a, b) => a - b);
  if (!lista.length) return '';
  if (lista.length === 1) return `p. ${lista[0]}`;
  const consecutivas = lista.every((n, i) => i === 0 || n === lista[i - 1] + 1);
  if (consecutivas) return `p. ${lista[0]}–${lista[lista.length - 1]}`;
  return `p. ${lista.join(', ')}`;
}

function rodapeDe(fonte) {
  const paginas = paginasLegiveis(fonte.paginas);
  return `<p><em>Fonte: ${fonte.titulo}${paginas ? `, ${paginas}` : ''}.</em></p>`;
}

/** Deduz o material pelo nome do pack: db-0226-ameacas → DB-0226; rt20-021-ameacas → RT20-021. */
function materialDoPack(rel) {
  const nome = path.basename(rel);
  const db = nome.match(/^db-(\d{3,4})/i);
  if (db) return `DB-${db[1]}`;
  const rt = nome.match(/^rt20-(\d{3,4})/i);
  if (rt) return `RT20-${rt[1]}`;
  return null;
}

async function processarPack(dir, fontes, aplicar) {
  const rel = path.relative(ROOT, dir).replace(/\\/g, '/');
  const db = new ClassicLevel(dir, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  const mudancas = [];
  const escritas = [];
  for await (const [key, doc] of db.iterator({ gte: '!actors!', lt: '!actors!~' })) {
    if (!doc || typeof doc !== 'object') continue;
    const bio = doc.system?.detalhes?.biography ?? doc.system?.detalhes?.biografia;
    const valor = typeof bio === 'string' ? bio : bio?.value;
    if (!valor || typeof valor !== 'string') continue;
    if (/Fonte:/.test(valor)) continue;
    const materialId =
      (doc.flags?.compendiosParaT20?.material_id) || materialDoPack(rel) || null;
    const chave = materialId ? `actor:${materialId.toLowerCase()}:${doc._id}` : null;
    const fonte = (chave && fontes.get(chave)) || null;
    if (process.env.DEBUG_BIO) {
      console.log('  [debug]', doc.name, '| chave:', chave, '| fonte:', Boolean(fonte), '| temFonte:', /Fonte:/.test(valor));
    }
    if (!fonte) continue;
    const novo = `${valor.trimEnd()}${rodapeDe(fonte)}`;
    const campo = doc.system.detalhes.biography !== undefined ? 'biography' : 'biografia';
    if (typeof doc.system.detalhes[campo] === 'string') doc.system.detalhes[campo] = novo;
    else doc.system.detalhes[campo].value = novo;
    escritas.push([key, doc]);
    mudancas.push({ pack: rel, nome: doc.name, material: fonte.materialId, paginas: fonte.paginas });
  }
  if (aplicar) for (const [key, doc] of escritas) await db.put(key, doc);
  await db.close();
  return mudancas;
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const packArg = process.argv.indexOf('--pack');
  const alvo = packArg >= 0 ? process.argv[packArg + 1] : null;
  const { fontes } = carregarMapaDeFontes();
  console.log(`mapa de fontes: ${fontes.size} artefatos com página | modo: ${aplicar ? 'APLICAR' : 'simular'}`);

  const packs = alvo ? [path.resolve(alvo)] : packsDe(PACKS_DIR).sort();
  const mudancas = [];
  for (const dir of packs) {
    mudancas.push(...(await processarPack(dir, fontes, aplicar)));
  }
  const porMaterial = {};
  for (const m of mudancas) porMaterial[m.material] = (porMaterial[m.material] || 0) + 1;
  console.log('='.repeat(78));
  console.log(`atores com rodapé Fonte: acrescentado: ${mudancas.length}`);
  for (const [mat, n] of Object.entries(porMaterial)) console.log(`  ${mat}: ${n}`);
  if (!mudancas.length) console.log('nada a fazer (todos já têm rodapé ou não estão no mapa).');
  if (!aplicar) console.log('\n(simulação: nada gravado; use --apply)');
}

main().catch((e) => {
  console.error('falha:', e);
  process.exit(1);
});
