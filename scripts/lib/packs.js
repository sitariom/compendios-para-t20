#!/usr/bin/env node
/**
 * Resolvedor de pack por material, lendo o `module.json` (fonte autoritativa).
 *
 * A reorganização por publicação tirou o conteúdo de `Ameacas_T20`/`Itens_T20` e levou cada
 * material para `packs/revistas/...`, `packs/livros/...` ou `packs/legado/...`. Script que cita
 * pack legado por nome passa a ler pack vazio — e validador que lê pack vazio "aprova" sem provar
 * nada. Este módulo resolve pelo prefixo do material, sem repetir caminho em cada script.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

function lerModulo() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
}

/** Alias declarados pelo catálogo (material cujo pack não começa com o próprio id). */
function aliasesDe(materialId) {
  try {
    const { PACK_PREFIX_ALIASES } = require('../catalogo-init');
    return PACK_PREFIX_ALIASES[String(materialId).toUpperCase()] || [];
  } catch {
    return [];
  }
}

/** Testa se o nome do pack pertence ao material. `DB-230` e `DB-0230` casam `db-0230-*`. */
function pertenceAoMaterial(nomePack, materialId) {
  const nome = String(nomePack).toLowerCase();
  const base = String(materialId).toLowerCase();
  const db = /^db-0*(\d+)$/.exec(base);
  if (db) return new RegExp(`^db-0*${db[1]}(-|$)`).test(nome);
  if (nome === base || nome.startsWith(`${base}-`)) return true;
  return aliasesDe(materialId).some((alias) => nome === alias || nome.startsWith(`${alias}-`));
}

/**
 * Caminho absoluto do pack do material para um tipo de documento.
 *
 * @param {string} materialId ex.: 'DB-0230', 'RT20-026', 'PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS'
 * @param {'Actor'|'Item'|'JournalEntry'|'RollTable'|'Macro'|'Playlist'} tipo
 * @param {string} [sufixo] desambigua packs do mesmo tipo (ex.: 'ameacas', 'armas', 'poderes')
 * @returns {string|null}
 */
function packDoMaterial(materialId, tipo, sufixo) {
  const mod = lerModulo();
  const candidatos = (mod.packs || []).filter(
    (p) => p.type === tipo && pertenceAoMaterial(p.name, materialId)
  );
  const achado = sufixo ? candidatos.find((p) => p.name.endsWith(`-${sufixo}`)) : candidatos[0];
  return achado ? path.join(ROOT, achado.path) : null;
}

/** Nome do pack (sem caminho), útil em mensagem de erro. */
function nomeDoPack(materialId, tipo, sufixo) {
  const caminho = packDoMaterial(materialId, tipo, sufixo);
  return caminho ? path.basename(caminho) : null;
}

/**
 * Leitura conjunta de todos os packs do material para um tipo (o material agora pode estar
 * dividido em armas/equipamentos/consumiveis/poderes/magias). Devolve a mesma interface usada
 * pelos validadores: `get`, `iterator` (async), `close`.
 */
async function abrirDoMaterial(materialId, tipo, sufixo) {
  const { ClassicLevel } = require('classic-level');
  const mod = lerModulo();
  const defs = (mod.packs || []).filter(
    (p) => p.type === tipo && pertenceAoMaterial(p.name, materialId) && (!sufixo || p.name.endsWith(`-${sufixo}`))
  );
  const dbs = defs.map((d) => new ClassicLevel(path.join(ROOT, d.path), { valueEncoding: 'json' }));
  await Promise.all(dbs.map((db) => db.open()));
  return {
    packs: defs.map((d) => d.name),
    async get(chave) {
      for (const db of dbs) {
        const valor = await db.get(chave).catch(() => undefined);
        if (valor !== undefined) return valor;
      }
      return undefined;
    },
    async *iterator(opcoes = {}) {
      for (const db of dbs) {
        for await (const [chave, valor] of db.iterator(opcoes)) yield [chave, valor];
      }
    },
    /** IDs de pasta realmente presentes nos packs do material (a reorganização não as herdou). */
    async pastas() {
      const ids = new Set();
      for (const db of dbs) {
        for await (const [chave] of db.iterator({ gte: '!folders!', lte: '!folders!￿' })) {
          ids.add(chave.slice('!folders!'.length));
        }
      }
      return ids;
    },
    async close() {
      await Promise.all(dbs.map((db) => db.close().catch(() => {})));
    }
  };
}

module.exports = { packDoMaterial, nomeDoPack, pertenceAoMaterial, abrirDoMaterial };
