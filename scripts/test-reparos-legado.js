const test = require('node:test');
const assert = require('node:assert/strict');

const { paginasForaDoPadrao } = require('./reparar-chaves-diario');
const { docsComPastaOrfa } = require('./reparar-pastas-orfas');

// Calibração real: pub-torre-pesadelos-diarios trazia páginas com ID de 15 caracteres
// (`pubTorrePag0001`) e o Foundry não abre documento fora do padrão de 16.
test('página de diário com ID fora do padrão é detectada', () => {
  const chaves = [
    '!journal!pubTorreDiario01',
    '!journal.pages!pubTorreDiario01.pubTorrePag0001',
    '!journal.pages!pubTorreDiario01.ABCDEFGHIJKLMNOP',
    '!tables!ABCDEFGHIJKLMNOP'
  ];
  const fora = paginasForaDoPadrao(chaves);
  assert.equal(fora.length, 1);
  assert.equal(fora[0].paginaId, 'pubTorrePag0001');
  assert.equal(fora[0].diarioId, 'pubTorreDiario01');
});

test('página com ID de 16 caracteres não é tocada', () => {
  assert.deepEqual(paginasForaDoPadrao(['!journal.pages!a.ABCDEFGHIJKLMNOP']), []);
});

// Calibração real: rt20-026-ameacas e rt20-026-equipamentos apontavam para pastas que não existem
// no pack (`n591wfGB7keSNe7I`, `fldItensFolder26`) — documento em pasta fantasma.
test('documento com pasta inexistente no pack é órfão', () => {
  const docs = [
    { chave: '!actors!AAAABBBBCCCCDDDD', doc: { name: 'Tigre', folder: 'n591wfGB7keSNe7I' } },
    { chave: '!actors!EEEEFFFFGGGGHHHH', doc: { name: 'Na pasta', folder: 'fldExistente12345' } },
    { chave: '!actors!IIIIJJJJKKKKLLLL', doc: { name: 'Sem pasta', folder: null } }
  ];
  const pastas = new Set(['fldExistente12345']);
  const orfaos = docsComPastaOrfa(docs, pastas);
  assert.equal(orfaos.length, 1);
  assert.equal(orfaos[0].doc.name, 'Tigre');
});

test('subdocumento (chave com ponto) não entra na conta de pasta órfã', () => {
  const docs = [{ chave: '!journal.pages!AAAABBBBCCCCDDDD.paginaXXXXXXXX', doc: { folder: 'sumiu' } }];
  assert.deepEqual(docsComPastaOrfa(docs, new Set()), []);
});
