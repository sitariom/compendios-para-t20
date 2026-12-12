const test = require('node:test');
const assert = require('node:assert/strict');

const { desversalete, itensDeCaixaDeArma } = require('./extrair-itens-prosa');

// Calibração real: DB-0123 p. 49 imprime a caixa do hoopak em versalete, e o extrator entrega
// "aRma: hooPaK" — a primeira letra é caixa alta e o resto é versalete. Gravar "hooPaK" no pack
// seria nome torto; a leitura fiel é Title Case.
test('desversalete devolve Title Case só para a palavra em versalete', () => {
  assert.equal(desversalete('hooPaK'), 'Hoopak');
  assert.equal(desversalete('aRma'), 'Arma');
  assert.equal(desversalete('Cajado das Matas'), 'Cajado das Matas', 'nome já bem grafado passa intacto');
  assert.equal(desversalete('de'), 'de', 'palavra minúscula normal não é tocada');
});

test('caixa de arma sem material no acervo não inventa item', () => {
  // `itensDeCaixaDeArma` lê a extração do material: sem arquivo, devolve lista vazia — nunca um
  // item de exemplo. É o contrato que impede item fantasma.
  assert.deepEqual(itensDeCaixaDeArma('MATERIAL-QUE-NAO-EXISTE'), []);
});
