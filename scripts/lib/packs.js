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

function resolverPython() {
  if (process.env.PYTHON_BIN) return process.env.PYTHON_BIN;
  const anaconda = 'C:\\Users\\simoe\\anaconda3\\python.exe';
  if (fs.existsSync(anaconda)) return anaconda;
  return 'python';
}

function rt20Info(edicao) {
  const n = Number(edicao);
  const pad = String(n).padStart(2, '0');
  const isDuelo = n >= 1 && n <= 20;
  return {
    numero: n,
    edPad: pad,
    campanhaSlug: isDuelo ? 'duelo-de-dragoes' : 'fulgor-dos-deuses',
    campanhaNome: isDuelo ? 'Duelo de Dragões' : 'Fúlgor dos Deuses'
  };
}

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
  // `new ClassicLevel(<caminho inexistente>)` **cria** um LevelDB vazio — foi assim que um script de
  // inspeção gerou `packs/revistas/.../edicao-026/rt20-026-poderes` órfão, semeador de falso verde.
  // Melhor falhar alto do que inventar pack.
  for (const d of defs) {
    const caminho = path.join(ROOT, d.path);
    if (!fs.existsSync(path.join(caminho, 'CURRENT'))) {
      throw new Error(`Pack declarado sem LevelDB no disco: ${d.path} (material ${materialId}/${tipo})`);
    }
  }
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

/**
 * Registra o pack no `module.json` (lista de packs + pasta do módulo).
 *
 * Gravar pack é operação de duas partes: diretório no disco **e** declaração. Faltar a declaração
 * deixa o conteúdo invisível no Foundry — foi o defeito do commit das tabelas, hoje coberto por
 * `scripts/test-packs-coerencia.js`.
 *
 * @param {object} mod conteúdo do module.json (mutado)
 * @param {{packName:string, label:string, packPath:string, type:string, folderRaiz:string, folderNome:string}} destino
 * @returns {boolean} true quando algo mudou
 */
function registrarPack(mod, destino) {
  let mudou = false;
  mod.packs = mod.packs || [];
  if (!mod.packs.some((p) => p.name === destino.packName)) {
    mod.packs.push({
      name: destino.packName,
      label: destino.label,
      path: destino.packPath,
      type: destino.type,
      system: 'tormenta20'
    });
    mod.packs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    mudou = true;
  }
  mod.packFolders = mod.packFolders || [];
  let raiz = mod.packFolders.find((f) => f.name === destino.folderRaiz);
  if (!raiz) {
    raiz = { name: destino.folderRaiz, sorting: 'a', packs: [], folders: [] };
    mod.packFolders.push(raiz);
    mudou = true;
  }
  raiz.folders = raiz.folders || [];
  let container = raiz;
  if (destino.folderCampanha) {
    let camp = raiz.folders.find((f) => f.name === destino.folderCampanha);
    if (!camp) {
      camp = { name: destino.folderCampanha, sorting: 'm', packs: [], folders: [] };
      raiz.folders.push(camp);
      mudou = true;
    }
    camp.folders = camp.folders || [];
    container = camp;
  }
  let pasta = container.folders.find((f) => f.name === destino.folderNome);
  if (!pasta) {
    pasta = { name: destino.folderNome, sorting: 'm', packs: [] };
    container.folders.push(pasta);
    mudou = true;
  }
  if (!pasta.packs.includes(destino.packName)) {
    pasta.packs.push(destino.packName);
    mudou = true;
  }
  return mudou;
}

module.exports = {
  packDoMaterial,
  nomeDoPack,
  pertenceAoMaterial,
  abrirDoMaterial,
  registrarPack,
  resolverPython,
  rt20Info
};
