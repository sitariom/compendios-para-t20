const test = require('node:test');
const assert = require('node:assert/strict');

const { contarPaginasComMarcador } = require('./triagem-tipos');

const FICHA = 'kallyagrai do frio\nND 1\nDefesa 16, Fort +11\nPontos de Vida 36';
const PRECO = 'Tabela de Armas\nArma  Dano  Preço\nEspada longa  1d8  15 T$';

test('ator exige ND + Defesa + PV na mesma página', () => {
  assert.deepEqual(contarPaginasComMarcador([{ texto: FICHA }, { texto: 'ND 4' }], 'atores'), {
    paginas_lidas: 2,
    paginas_marcadas: 1
  });
});

test('item exige preço e vocabulário de item na mesma página', () => {
  assert.deepEqual(contarPaginasComMarcador([{ texto: PRECO }, { texto: 'Preço justo, diz o mercador.' }], 'itens'), {
    paginas_lidas: 2,
    paginas_marcadas: 1
  });
});

test('tabela exige instrução de rolagem na página', () => {
  assert.deepEqual(contarPaginasComMarcador([{ texto: 'Role 1d6 e consulte a tabela.' }, { texto: 'Tabela de preços' }], 'tabelas'), {
    paginas_lidas: 2,
    paginas_marcadas: 1
  });
});

test('macro nunca tem marcador impresso', () => {
  assert.deepEqual(contarPaginasComMarcador([{ texto: 'macro de rolagem' }], 'macros'), {
    paginas_lidas: 1,
    paginas_marcadas: 0
  });
});
