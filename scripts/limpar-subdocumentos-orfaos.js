#!/usr/bin/env node
/**
 * Remove subdocumentos embutidos ÓRFÃOS dos packs LevelDB.
 *
 * O formato de pack do Foundry guarda documento embutido em chave própria:
 *   !actors.items!<atorId>.<itemId>
 *   !actors.items.effects!<atorId>.<itemId>.<effectId>
 *   !actors.effects!<atorId>.<effectId>
 *   !items.effects!<itemId>.<effectId>
 *
 * Quando um documento principal é movido/removido sem levar essas chaves, o pack fica com
 * milhares de órfãos — foi o que o `npm run audit` acusou em Ameacas_T20 (1.818 chaves) depois
 * das reorganizações do Duelo de Dragões e do acervo legado.
 *
 * Uso:
 *   node scripts/limpar-subdocumentos-orfaos.js            # dry-run em todos os packs
 *   node scripts/limpar-subdocumentos-orfaos.js --apply
 *   node scripts/limpar-subdocumentos-orfaos.js --apply --pack packs/Ameacas_T20
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');

/** Lista os packs LevelDB do repositório (topo de packs/ + packs/legado/<material>/<pack>). */
function listarPacks() {
  const packs = [];
  const base = path.join(ROOT, 'packs');
  for (const entrada of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entrada.isDirectory()) continue;
    const caminho = path.join(base, entrada.name);
    if (entrada.name === 'legado') {
      for (const material of fs.readdirSync(caminho)) {
        const dirMaterial = path.join(caminho, material);
        if (!fs.statSync(dirMaterial).isDirectory()) continue;
        for (const pack of fs.readdirSync(dirMaterial)) {
          const dirPack = path.join(dirMaterial, pack);
          if (fs.existsSync(path.join(dirPack, 'CURRENT'))) packs.push(dirPack);
        }
      }
      continue;
    }
    if (fs.existsSync(path.join(caminho, 'CURRENT'))) packs.push(caminho);
  }
  return packs;
}

/** A chave é embutida? Devolve o id do documento pai, ou null. */
function paiDaChave(chave) {
  const [cabeca, resto] = String(chave).slice(1).split('!');
  if (!resto) return null;
  if (cabeca === 'actors' || cabeca === 'items') return null;
  if (cabeca.startsWith('actors.') || cabeca.startsWith('items.')) return resto.split('.')[0];
  return null;
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const filtro = process.argv.indexOf('--pack');
  const alvo = filtro > -1 ? path.resolve(ROOT, process.argv[filtro + 1]) : null;

  const packs = alvo ? [alvo] : listarPacks();
  let totalOrfaos = 0;

  for (const pack of packs) {
    const db = new ClassicLevel(pack, { valueEncoding: 'json' });
    await db.open();
    const principais = new Set();
    let orfaos = 0;
    try {
      for await (const [chave] of db.iterator()) {
        if (!paiDaChave(chave)) {
          const [cabeca, resto] = String(chave).slice(1).split('!');
          if (cabeca === 'actors' || cabeca === 'items') principais.add(resto);
        }
      }
      for await (const [chave] of db.iterator()) {
        const pai = paiDaChave(chave);
        if (!pai || principais.has(pai)) continue;
        orfaos++;
        if (aplicar) await db.del(chave);
      }
    } finally {
      await db.close();
    }
    if (orfaos) {
      totalOrfaos += orfaos;
      console.log(`${aplicar ? '[apply]' : '[dry-run]'} ${path.relative(ROOT, pack)}: ${orfaos} órfãos`);
    }
  }

  console.log(`total de subdocumentos órfãos: ${totalOrfaos}${aplicar ? ' (removidos)' : ' (dry-run)'}`);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
