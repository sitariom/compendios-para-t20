const test = require('node:test');
const assert = require('node:assert/strict');
const { docsComPastaOrfa, pastasVazias } = require('./reparar-pastas-orfas');

test('docsComPastaOrfa detecta apenas documentos raiz com folder inexistente', () => {
  const pastas = new Set(['p1']);
  const docs = [
    { chave: '!actors!a1', doc: { name: 'OK', folder: 'p1' } },
    { chave: '!actors!a2', doc: { name: 'Orfao', folder: 'missing' } },
    { chave: '!actors!a3', doc: { name: 'Raiz', folder: null } },
    { chave: '!actors.items!a1.i1', doc: { name: 'Subdoc', folder: 'missing' } }
  ];
  const r = docsComPastaOrfa(docs, pastas);
  assert.equal(r.length, 1);
  assert.equal(r[0].doc.name, 'Orfao');
});

test('pastasVazias preserva pastas usadas e seus ancestrais e remove ramos vazios', () => {
  const pastasMap = new Map([
    ['rootKeep', { _id: 'rootKeep', name: 'Pai usado', folder: null }],
    ['childUsed', { _id: 'childUsed', name: 'Filho usado', folder: 'rootKeep' }],
    ['childEmpty', { _id: 'childEmpty', name: 'Filho vazio', folder: 'rootKeep' }],
    ['orphanRoot', { _id: 'orphanRoot', name: 'Raiz vazia', folder: null }]
  ]);
  const docs = [
    { chave: '!items!i1', doc: { name: 'Espada', folder: 'childUsed' } }
  ];
  const r = pastasVazias(docs, pastasMap);
  const ids = r.map((x) => x.doc._id).sort();
  assert.deepEqual(ids, ['childEmpty', 'orphanRoot']);
});
