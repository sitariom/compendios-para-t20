#!/usr/bin/env node
/**
 * Remove documentos de um pack por ID (lista explícita) — limpeza de casca de extração.
 *
 * Casca é ator que nasceu sem ficha: nome repetido ou fragmento de frase, sem ND/PV/Defesa, ícone
 * `mystery-man` e biografia só com o rodapé `Fonte:`. Não é conteúdo: é sedimento de uma extração
 * antiga que confundiu a linha de tipo com o nome da criatura.
 *
 * Remove a chave raiz e os subdocumentos (`!actors.items!<id>.<sub>`), senão o `audit` acusa
 * subdocumento órfão.
 *
 * Uso:
 *   node scripts/remover-documentos.js --pack packs/... --ids id1,id2 [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

/** Chaves a apagar para os ids dados: raiz + subdocumentos do mesmo dono. */
function chavesDoAlvo(chaves, ids) {
  const alvo = new Set(ids);
  return chaves.filter((chave) => {
    const m = /^!actors!([^.]+)$/.exec(chave);
    if (m) return alvo.has(m[1]);
    const sub = /^!actors\.[^.]+!([^.]+)\./.exec(chave);
    return Boolean(sub && alvo.has(sub[1]));
  });
}

async function main() {
  const argv = process.argv.slice(2);
  const iPack = argv.indexOf('--pack');
  const iIds = argv.indexOf('--ids');
  const aplicar = argv.includes('--apply');
  if (iPack < 0 || iIds < 0) {
    console.error('uso: node scripts/remover-documentos.js --pack <dir> --ids id1,id2 [--apply]');
    process.exit(1);
  }
  const packPath = path.resolve(argv[iPack + 1]);
  const ids = argv[iIds + 1].split(',').map((s) => s.trim()).filter(Boolean);
  const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
  await db.open();
  try {
    const chaves = [];
    for await (const [k, v] of db.iterator()) {
      chaves.push(String(k));
      if (String(k).startsWith('!actors!') && ids.includes(v._id)) {
        const bio = String(v.system?.detalhes?.biography?.value || '').replace(/<[^>]+>/g, '').trim();
        console.log(`· ${v._id} "${v.name}" — bio: ${bio.slice(0, 60)}`);
      }
    }
    const apagar = chavesDoAlvo(chaves, ids);
    console.log(`\nchaves a apagar: ${apagar.length}${aplicar ? '' : ' [dry-run]'}`);
    if (aplicar) for (const chave of apagar) await db.del(chave);
  } finally {
    await db.close();
  }
  console.log(`${ids.length} id(s) ${aplicar ? 'removido(s)' : 'conferido(s)'}`);
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ remover-documentos:', erro.message);
    process.exit(1);
  });
}

module.exports = { chavesDoAlvo };
