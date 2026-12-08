#!/usr/bin/env node
/**
 * Repara ícones quebrados nos packs declarados (`Actor`/`Item`), usando o mapa de remediação do
 * `icon-resolver` — o mesmo que o contrato de imagem usa para dizer "este caminho é verificável".
 *
 * O gate de tela reprova ator com `<img>` 404 (`icons/svg/dragon.svg` não existe no Foundry 13) e o
 * `audit` conta cada um como aviso. Aqui a troca é só para caminho **verificado**: quando o mapa não
 * conhece o ícone, o documento fica intocado (nada de inventar arte).
 *
 * Uso:
 *   node scripts/reparar-icones.js                 # dry-run em todos os packs
 *   node scripts/reparar-icones.js --material RT20-015 --apply
 *   node scripts/reparar-icones.js --apply         # todos
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { repairBrokenIconPath, isVerifiedIconPath } = require('./icon-resolver');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const TIPOS = new Set(['Actor', 'Item']);

/**
 * Novo caminho de ícone, ou `null` quando não há troca segura.
 * Puro — testável sem tocar em pack.
 */
function iconeReparado(doc) {
  const atual = String(doc?.img || '');
  if (!atual) return null;
  const candidato = repairBrokenIconPath(atual, { name: doc.name, type: doc.type });
  if (!candidato || candidato === atual) return null;
  return isVerifiedIconPath(candidato) ? candidato : null;
}

function packsAlvo(argv) {
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const iMaterial = argv.indexOf('--material');
  const material = iMaterial > -1 ? argv[iMaterial + 1] : null;
  return (mod.packs || []).filter((p) => {
    if (!TIPOS.has(p.type)) return false;
    if (!material) return true;
    const prefixo = material.toLowerCase();
    return p.name === prefixo || p.name.startsWith(`${prefixo}-`) || p.name.startsWith(`${prefixo.replace('db-', 'db-0')}-`);
  });
}

async function repararPack(pack, aplicar, limite) {
  const db = new ClassicLevel(path.join(ROOT, pack.path), { valueEncoding: 'json' });
  await db.open();
  const alterados = [];
  const semMapa = [];
  try {
    const docs = [];
    for await (const [chave, valor] of db.iterator()) {
      const k = String(chave);
      if (!k.startsWith('!actors!') && !k.startsWith('!items!')) continue;
      if (k.slice(k.indexOf('!', 1)).includes('.')) continue; // subdocumento
      docs.push([k, valor]);
    }
    for (const [chave, doc] of docs) {
      if (limite && alterados.length >= limite) break;
      const novo = iconeReparado(doc);
      if (!novo) {
        if (doc.img && !isVerifiedIconPath(doc.img)) semMapa.push(`${doc.name} (${doc.img})`);
        continue;
      }
      doc.img = novo;
      if (aplicar) await db.put(chave, doc);
      alterados.push(doc.name);
    }
  } finally {
    await db.close();
  }
  return { pack: pack.name, alterados, semMapa };
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const iLimite = argv.indexOf('--limite');
  const limite = iLimite > -1 ? Number(argv[iLimite + 1]) : 0;
  const alvos = packsAlvo(argv);
  let total = 0;
  const pendencias = [];
  for (const pack of alvos) {
    const r = await repararPack(pack, aplicar, limite);
    if (r.alterados.length) {
      total += r.alterados.length;
      console.log(`${r.pack}: ${r.alterados.length}${aplicar ? ' corrigido(s)' : ' a corrigir'}`);
    }
    if (r.semMapa.length) pendencias.push(`${r.pack}: ${r.semMapa.length} sem mapa (${r.semMapa.slice(0, 2).join('; ')})`);
  }
  console.log(`\nícones ${aplicar ? 'corrigidos' : 'a corrigir'}: ${total} em ${alvos.length} pack(s) candidato(s)`);
  if (pendencias.length) {
    console.log('sem mapa de remediação (intocados):');
    pendencias.slice(0, 8).forEach((p) => console.log(`  · ${p}`));
  }
}

if (require.main === module) main();

module.exports = { iconeReparado, packsAlvo };
