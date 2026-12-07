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

/** Lista os packs LevelDB do repositório a partir do `module.json` (fonte autoritativa).
 *
 * A varredura de diretório só alcançava o nível de `packs/` e por isso ignorava
 * `packs/revistas/...`, `packs/livros/...` e `packs/publicacoes/...` — foi onde ficaram os 4
 * resultados órfãos de `db-0196-tabelas`.
 */
function listarPacks() {
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  const packs = new Set();
  for (const def of mod.packs || []) {
    const abs = path.join(ROOT, def.path || '');
    if (fs.existsSync(path.join(abs, 'CURRENT'))) packs.add(abs);
  }
  return [...packs];
}

/** A chave é embutida? Devolve o id do documento pai, ou null. */
function paiDaChave(chave) {
  const [cabeca, resto] = String(chave).slice(1).split('!');
  if (!resto) return null;
  if (cabeca === 'actors' || cabeca === 'items' || cabeca === 'tables') return null;
  if (cabeca.startsWith('actors.') || cabeca.startsWith('items.') || cabeca === 'tables.results') {
    return resto.split('.')[0];
  }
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
          if (cabeca === 'actors' || cabeca === 'items' || cabeca === 'tables') principais.add(resto);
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
