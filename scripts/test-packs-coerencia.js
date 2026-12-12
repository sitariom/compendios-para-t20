const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

/**
 * O `module.json` é a fonte autoritativa do módulo: pack que existe no disco e não está declarado
 * não é carregado pelo Foundry, e pack declarado sem diretório quebra o carregamento. Esta suíte
 * fecha o buraco que apareceu na F5: o extrator de tabelas gravou 4 packs novos e o `module.json`
 * ficou fora do commit — dados no repositório, packs invisíveis no mundo.
 */

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const PACKS_DIR = path.join(ROOT, 'packs');

const norm = (p) => p.split(path.sep).join('/');

function lerModulo() {
  return JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
}

/** Diretórios de LevelDB sob `packs/` (têm CURRENT na raiz) ou diretórios folha soltos. */
function packsNoDisco(dir = PACKS_DIR, achados = []) {
  const entradas = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory());
  if (entradas.length === 0 && dir !== PACKS_DIR) {
    achados.push(norm(path.relative(ROOT, dir)));
    return achados;
  }
  for (const entrada of entradas) {
    const completo = path.join(dir, entrada.name);
    if (fs.existsSync(path.join(completo, 'CURRENT'))) achados.push(norm(path.relative(ROOT, completo)));
    else packsNoDisco(completo, achados);
  }
  return achados;
}

test('todo pack declarado tem diretório no disco', () => {
  const mod = lerModulo();
  const ausentes = mod.packs.filter((p) => !fs.existsSync(path.join(ROOT, p.path))).map((p) => p.name);
  assert.deepEqual(ausentes, []);
});

test('todo pack no disco está declarado no module.json', () => {
  const mod = lerModulo();
  const declarados = new Set(mod.packs.map((p) => norm(p.path)));
  const orfaos = packsNoDisco().filter((d) => !declarados.has(d));
  assert.deepEqual(orfaos, []);
});

test('nenhum nome de pack se repete', () => {
  const mod = lerModulo();
  const vistos = new Set();
  const repetidos = [];
  for (const p of mod.packs) {
    if (vistos.has(p.name)) repetidos.push(p.name);
    vistos.add(p.name);
  }
  assert.deepEqual(repetidos, []);
});

test('todo pack tem nome, caminho, tipo e sistema', () => {
  const mod = lerModulo();
  const invalidos = mod.packs
    .filter((p) => !p.name || !p.path || !p.type || !p.system)
    .map((p) => p.name || '(sem nome)');
  assert.deepEqual(invalidos, []);
});

test('todo pack declarado está organizado em packFolders', () => {
  const mod = lerModulo();
  const emPastas = new Set();
  const coletar = (folders) => {
    for (const f of folders || []) {
      for (const n of f.packs || []) emPastas.add(n);
      coletar(f.folders);
    }
  };
  coletar(mod.packFolders);
  const fora = mod.packs.map((p) => p.name).filter((n) => !emPastas.has(n));
  assert.deepEqual(fora, []);
  const declarados = new Set(mod.packs.map((p) => p.name));
  const fantasmas = [...emPastas].filter((n) => !declarados.has(n));
  assert.deepEqual(fantasmas, []);
});

test('caminhos da Revista Tormenta 20 usam campanha correta e edicao com 2 dígitos', () => {
  const mod = lerModulo();
  const invalidos = mod.packs
    .filter((p) => p.path.startsWith('packs/revistas/revista-tormenta-20/'))
    .filter((p) => {
      const m = /^packs\/revistas\/revista-tormenta-20\/([^/]+)\/edicao-(\d+)\//.exec(p.path);
      if (!m) return true;
      const [, camp, edStr] = m;
      const num = Number(edStr);
      if (edStr.length < 2) return true;
      if (num <= 20 && camp !== 'duelo-de-dragoes') return true;
      if (num >= 21 && camp !== 'fulgor-dos-deuses') return true;
      return false;
    })
    .map((p) => `${p.name} -> ${p.path}`);
  assert.deepEqual(invalidos, []);
});
