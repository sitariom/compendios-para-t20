const test = require('node:test');
const assert = require('node:assert/strict');

const { paginasDeItem } = require('./medir-fila');

test('página com cabeçalho de tabela de item entra na medida', () => {
  const paginas = [
    { pagina: 10, texto: 'EQUIPAMENTOS\nArma\nDano\nPreço\nEspada longa 1d8 T$ 15' },
    { pagina: 11, texto: 'O preço da liberdade é alto, diz o mercador.' }
  ];
  assert.deepEqual(paginasDeItem(paginas), [{ pagina: 10, cabecalhos: 3, valor: true }]);
});

test('preço em valor sozinho também marca a página', () => {
  const paginas = [{ pagina: 7, texto: 'Bálsamo restaurador. Preço T$ 50. Item de uso único.' }];
  assert.equal(paginasDeItem(paginas).length, 1);
});

test('prosa sobre preço e item não marca a página', () => {
  const paginas = [{ pagina: 3, texto: 'Qualquer item tem seu preço, e o preço é sempre alto.' }];
  assert.deepEqual(paginasDeItem(paginas), []);
});
