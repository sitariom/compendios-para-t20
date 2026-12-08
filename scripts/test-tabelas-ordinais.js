const test = require('node:test');
const assert = require('node:assert/strict');

const { tabelasDosBlocos, detectarTabelasOrdinais } = require('./tabelas-ordinais');

// Calibração real: A Lenda de Ghanor — O Livro das Buscas p. 36 imprime a caixa
// `1D10 / ENCONTRO` com um resultado por bloco. O bloco da linha 5 chega com o número no MEIO
// (`Se assusta quando um galho se` / `5` / `quebra e cai...`), porque a diagramação quebra a linha
// antes do rótulo.
const bloco = (linhas, coluna = 0) => ({ linhas, coluna });

test('tabela ordinal com um bloco por resultado, inclusive com o número no meio', () => {
  const blocos = [
    bloco(['1D4', 'ENCONTRO']),
    bloco(['1', 'Estamos sendo observados!']),
    bloco(['2', 'Sir Zendgraff']),
    bloco(['Se assusta quando um galho se', '3', 'quebra e cai ao lado']),
    bloco(['4', 'A dama do açude'])
  ];
  const [tabela] = tabelasDosBlocos(blocos, 36);
  assert.equal(tabela.formula, '1d4');
  assert.equal(tabela.nome, 'ENCONTRO');
  assert.equal(tabela.itens.length, 4);
  assert.deepEqual(tabela.itens[2].range, [3, 3]);
  assert.equal(tabela.itens[2].texto, 'Se assusta quando um galho se quebra e cai ao lado');
});

test('faixa cobre dois resultados e a cobertura precisa fechar 1..face', () => {
  const blocos = [
    bloco(['1D10', 'ENCONTRO']),
    bloco(['1-2', 'Local de ataque']),
    bloco(['3-4', 'Garotos perdidos']),
    bloco(['5-6', 'Armadilha de caça']),
    bloco(['7', 'Malditas aranhas']),
    bloco(['8', 'Diabo da guarda']),
    bloco(['9', 'Necrófagos']),
    bloco(['10', 'Tia Margret'])
  ];
  const [tabela] = tabelasDosBlocos(blocos, 52);
  assert.equal(tabela.itens.length, 7);
  assert.deepEqual(
    tabela.itens.map((i) => i.range),
    [
      [1, 2],
      [3, 4],
      [5, 6],
      [7, 7],
      [8, 8],
      [9, 9],
      [10, 10]
    ]
  );
});

test('cobertura incompleta não vira tabela', () => {
  const blocos = [bloco(['1D10', 'ENCONTRO']), bloco(['1', 'Um']), bloco(['2', 'Dois']), bloco(['4', 'Quatro'])];
  assert.deepEqual(tabelasDosBlocos(blocos, 1), []);
});

test('cabeçalho com mais de uma coluna fica de fora (sairia embaralhado)', () => {
  const blocos = [
    bloco(['1D8', 'NOME', 'RAÇA', 'TRAÇO FÍSICO']),
    bloco(['1', 'musculosa', 'humana', 'Clementine'])
  ];
  assert.deepEqual(tabelasDosBlocos(blocos, 87), []);
});

test('material sem blocos extraídos não inventa tabela', () => {
  assert.deepEqual(detectarTabelasOrdinais('MATERIAL-QUE-NAO-EXISTE'), []);
});

test('Livro das Buscas rende as cinco tabelas de caixa impressas', () => {
  const tabelas = detectarTabelasOrdinais('PUB-GHANOR-LIVRO-DAS-BUSCAS');
  const em = (pagina) => tabelas.filter((t) => t.pagina === pagina);
  const grupo = tabelas.find((t) => t.nome === 'O GRUPO...');
  assert.equal(tabelas.length, 5);
  assert.equal(grupo.itens.length, 10, 'a caixa O GRUPO... convive com a tabela de encontros na p.36');
  assert.equal(em(52)[0].itens.length, 7, 'faixas 1-2 / 3-4 / 5-6 e singulares');
  assert.equal(em(62)[0].itens.length, 9);
  assert.equal(em(83)[0].formula, '1d6');
  assert.equal(em(83)[0].itens.at(-1).range[0], 5, 'última faixa cobre 5-6');
  assert.deepEqual(grupo.itens.map((i) => i.texto).slice(0, 3), [
    'Vê arbustos se mexendo',
    'Tem o vislumbre de um rosto pálido com olhos completamente negros',
    'Nota pegadas de um animal quadrúpede que se transformam nas de um bípede'
  ]);
});
