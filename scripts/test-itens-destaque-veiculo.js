const test = require('node:test');
const assert = require('node:assert/strict');

const { itensDeDestaque, itensDeVeiculo, nomeDeVeiculoValido } = require('./extrair-itens-prosa');

// Calibração real:
//  - Coração de Rubi p. 61: nome do item em `IowanOldStyle-Black`, corpo em `IowanOldStyle-Roman`,
//    ficha em prosa `Acessório menor; preço T$ 3.000.` (ponto e vírgula, não vírgula).
//  - Guerra Artoniana p. 139: navio com nome em run-in bold (`Prosciutto Del Mare. O famoso...`) e
//    ficha `Veículo Enorme, ..., preço: T$ 12.000.` — dois-pontos no preço.
test('destaque tipográfico vira item só quando a ficha em prosa fecha o trecho', () => {
  const itens = itensDeDestaque('PUB-CORACAO-DE-RUBI');
  const nomes = itens.map((i) => i.nome);
  assert.ok(nomes.includes('Pingente da Sereia Adormecida'), 'nome em IowanOldStyle-Black');
  assert.ok(nomes.includes('Cálices Encantados de Mulk'));
  assert.ok(nomes.includes('Adaga do Último Suspiro'));
  const pingente = itens.find((i) => i.nome === 'Pingente da Sereia Adormecida');
  assert.equal(pingente.preco, 3000, 'ficha com ponto e vírgula: `Acessório menor; preço T$ 3.000.`');
  assert.equal(pingente.categoria, 'Acessório menor');
  assert.match(pingente.descricao_verbatim, /Uma pérola enorme e brilhante/);
  // Linha de ficha em negrito (`Perícias Guerra +21, Intuição +19.`) não é nome de item.
  assert.ok(itens.every((i) => !/\d/.test(i.nome)), 'nenhum nome com dígito');
});

test('veículo entra pela ficha com dois-pontos e nome por destaque ou retrocesso', () => {
  const itens = itensDeVeiculo('PUB-GUERRA-ARTONIANA');
  const porNome = new Map(itens.map((i) => [i.nome, i]));
  assert.equal(porNome.get('Prosciutto Del Mare').preco, 12000, 'nome em negrito');
  assert.equal(porNome.get('Caronte').preco, 25000, 'nome em parágrafo comum, achado por retrocesso');
  assert.equal(porNome.get('Navio Que Nós Compramos Barato').preco, 1500);
  assert.equal(porNome.get('Caronte').categoria, 'Veículo Enorme');
  assert.match(porNome.get('Caronte').descricao_verbatim, /O famoso navio de Draco Mandíbula/);
});

test('nome de veículo rejeita frase de prosa e aceita nome próprio', () => {
  assert.equal(nomeDeVeiculoValido('Caronte'), true);
  assert.equal(nomeDeVeiculoValido('Prosciutto Del Mare'), true);
  assert.equal(nomeDeVeiculoValido('É equipado com dois canhões (veja a seguir)'), false);
  assert.equal(nomeDeVeiculoValido('Feita de madeira reforçada'), false);
  assert.equal(nomeDeVeiculoValido('Navio 3'), false, 'nome com dígito não entra');
});

test('material fora do acervo não inventa item por destaque nem por veículo', () => {
  assert.deepEqual(itensDeDestaque('MATERIAL-QUE-NAO-EXISTE'), []);
  assert.deepEqual(itensDeVeiculo('MATERIAL-QUE-NAO-EXISTE'), []);
});
