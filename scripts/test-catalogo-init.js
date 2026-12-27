const test = require('node:test');
const assert = require('node:assert/strict');
const {
  discoverMaterialIdsFromModulePacks,
  hasActivePackForMaterial,
  mergePdfStat,
  isPassingV3PlaywrightReport,
  reconcileStatusWithArtifacts
} = require('./catalogo-init');

test('discoverMaterialIdsFromModulePacks detecta packs db-* e rt20-* do module.json', () => {
  const ids = discoverMaterialIdsFromModulePacks([
    { name: 'db-0141-tabelas' },
    { name: 'rt20-025-ameacas' },
    { name: 'pub-livro-base-armas' }
  ]);
  assert.deepEqual(ids, ['DB-0141', 'RT20-025']);
});

test('hasActivePackForMaterial reconhece apenas materiais com pack no module.json', () => {
  const packs = new Set(['pub-voz-mares-ameacas', 'rt20-025-diarios']);
  assert.equal(hasActivePackForMaterial(packs, ['pub-voz-mares-']), true);
  assert.equal(hasActivePackForMaterial(packs, ['rt20-025-']), true);
  assert.equal(hasActivePackForMaterial(packs, ['db-0233-']), false);
  assert.equal(hasActivePackForMaterial(packs, ['pub-faq-123-']), false);
});

test('mergePdfStat preserva tamanho/data válidos quando stat retorna 0 bytes ou falha', () => {
  const prev = { tamanho_bytes: 80021405, modificado_em: '2026-10-14T17:25:13.000Z' };
  const stubStat = { size: 0, mtime: new Date('2009-04-22T19:24:48.000Z') };
  const realStat = { size: 123456, mtime: new Date('2026-12-20T10:00:00.000Z') };

  assert.deepEqual(mergePdfStat(prev, stubStat), prev);
  assert.deepEqual(mergePdfStat(prev, null), prev);
  assert.deepEqual(mergePdfStat(null, stubStat), null);
  assert.deepEqual(mergePdfStat(prev, realStat), {
    tamanho_bytes: 123456,
    modificado_em: '2026-12-20T10:00:00.000Z'
  });
});

test('isPassingV3PlaywrightReport aprova apenas relatório v3.x sem erros', () => {
  const okReport = {
    moduleVersion: '3.1.0',
    errors: [],
    pageErrors: [],
    actors: { total: 9, sheetsOpened: 9, decimalNds: [], attackErrors: [], bioErrors: [], flavorErrors: [], effectFailures: [] },
    items: { total: 20, sheetsOpened: 20, effectFailures: [] },
    tables: { errors: [] },
    macros: { errors: [] },
    journals: { brokenLinks: [] },
    mediaCheck: { broken: [] }
  };
  assert.equal(isPassingV3PlaywrightReport(okReport), true);
  assert.equal(isPassingV3PlaywrightReport({ ...okReport, moduleVersion: '2.10.0' }), false);
  assert.equal(isPassingV3PlaywrightReport({ ...okReport, journals: { brokenLinks: ['x'] } }), false);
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
