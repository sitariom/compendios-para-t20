const test = require('node:test');
const assert = require('node:assert/strict');
const { discoverMaterialIdsFromModulePacks, reconcileStatusWithArtifacts } = require('./catalogo-init');

test('discoverMaterialIdsFromModulePacks detecta packs db-* e rt20-* do module.json', () => {
  const ids = discoverMaterialIdsFromModulePacks([
    { name: 'db-0141-tabelas' },
    { name: 'rt20-025-ameacas' },
    { name: 'pub-livro-base-armas' }
  ]);
  assert.deepEqual(ids, ['DB-0141', 'RT20-025']);
});

test('reconcileStatusWithArtifacts evita SEM_CONTEUDO_T20 quando há docs e promove validados', () => {
  assert.equal(
    reconcileStatusWithArtifacts(
      { status: 'SEM_CONTEUDO_T20', auditoria_cega: 'PENDENTE', playwright_status: 'PENDENTE' },
      { total: 2 }
    ),
    'PROCESSADO_VALIDACAO_PENDENTE'
  );
  assert.equal(
    reconcileStatusWithArtifacts(
      { status: 'PROCESSADO_VALIDACAO_PENDENTE', auditoria_cega: 'CONCLUIDA', playwright_status: 'APROVADO' },
      { total: 10 }
    ),
    'PUBLICADO'
  );
});
