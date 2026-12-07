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

/** Diretórios de LevelDB sob `packs/` (têm CURRENT na raiz). */
function packsNoDisco(dir = PACKS_DIR, achados = []) {
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const completo = path.join(dir, entrada.name);
    if (!entrada.isDirectory()) continue;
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
