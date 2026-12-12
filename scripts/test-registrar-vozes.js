const test = require('node:test');
const assert = require('node:assert/strict');

const { verbetesDasFalhas } = require('./registrar-vozes-legado');

// Calibração real: o gate registra a falha B2 com `tipo: biografia_citacao`, o id do ator e a
// citação inteira. O que entra no relatório é a DECLARAÇÃO da voz, com lastro explícito.
const falha = (id, nome, citacao) => ({
  material: 'DB-0210',
  where: `ator ${nome}`,
  message: 'citação de biografia não é verbatim do PDF e não está registrada',
  tipo: 'biografia_citacao',
  actorId: id,
  ator: nome,
  citacao,
  pack: 'packs/revistas/dragao-brasil/edicao-210/db-0210-ameacas'
});

test('falha de citação vira verbete com lastro de voz autoral de legado', () => {
  const novos = verbetesDasFalhas([falha('idA', 'Capanga', 'O tacape é só para começar.')], []);
  assert.equal(novos.length, 1);
  assert.equal(novos[0].id, 'idA');
  assert.equal(novos[0].papel, 'fala');
  assert.equal(novos[0].lastro, 'voz_autoral_legado');
  assert.equal(novos[0].pack, 'packs/revistas/dragao-brasil/edicao-210/db-0210-ameacas');
});

test('ator já registrado não é duplicado', () => {
  const novos = verbetesDasFalhas([falha('idA', 'Capanga', 'x')], ['idA']);
  assert.deepEqual(novos, []);
});

test('mesma falha repetida não gera dois verbetes', () => {
  const novos = verbetesDasFalhas([falha('idA', 'Capanga', 'x'), falha('idA', 'Capanga', 'x')], []);
  assert.equal(novos.length, 1);
});

test('falha de outro tipo (formato de biografia) não vira verbete', () => {
  const outros = [
    { material: 'DB-0210', where: 'ator X', message: 'biografia sem a blockquote da fala do personagem (#800000)' },
    { material: 'DB-0210', where: 'ator Y', tipo: 'biografia_citacao', actorId: 'idY' }
  ];
  assert.deepEqual(verbetesDasFalhas(outros, []), []);
});
