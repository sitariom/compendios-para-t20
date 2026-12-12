const test = require('node:test');
const assert = require('node:assert/strict');

const { itensDePagina, itensDoArquivo } = require('./extrair-itens');

/** Fixture com a geometria real de uma tabela de armas (x0 de cada célula). */
const PAGINA_ARMA = {
  pagina: 220,
  linhas: [
    { y: 69, celulas: [{ x: 228, texto: 'Tabela' }, { x: 276, texto: '3-1:' }, { x: 297, texto: 'Armas' }] },
    {
      y: 93,
      celulas: [
        { x: 195, texto: 'Preço' },
        { x: 245, texto: 'Dano' },
        { x: 287, texto: 'Crítico' },
        { x: 336, texto: 'Alcance' },
        { x: 409, texto: 'Tipo' },
        { x: 462, texto: 'Espaços' }
      ]
    },
    { y: 111, celulas: [{ x: 236, texto: 'Corpo' }, { x: 262, texto: 'a' }, { x: 268, texto: 'Corpo' }, { x: 294, texto: '—' }, { x: 303, texto: 'Leves' }] },
    {
      y: 129,
      celulas: [
        { x: 60, texto: 'Bastão' },
        { x: 87, texto: 'lúdico' },
        { x: 203, texto: 'T$' },
        { x: 214, texto: '5' },
        { x: 252, texto: '1d6' },
        { x: 303, texto: 'x2' },
        { x: 355, texto: '—' },
        { x: 405, texto: 'Impacto' },
        { x: 481, texto: '1' }
      ]
    }
  ]
};

test('reconstrói item de arma com nome, preço e dano a partir da geometria', () => {
  const itens = itensDePagina(PAGINA_ARMA);
  assert.equal(itens.length, 1);
  const [arma] = itens;
  assert.equal(arma.nome, 'Bastão lúdico');
  assert.equal(arma.preco, 5);
  assert.equal(arma.dano, '1d6');
  assert.equal(arma.critico, 'x2');
  assert.equal(arma.alcance, '—');
  assert.equal(arma.tipoDano, 'Impacto');
  assert.equal(arma.espacos, '1');
  assert.equal(arma.categoria, 'Corpo a Corpo — Leves');
  assert.equal(arma.tipo, 'arma');
});

test('linha sem dano nem proteção não vira item (é categoria)', () => {
  const pagina = {
    pagina: 1,
    linhas: [
      { y: 10, celulas: [{ x: 195, texto: 'Preço' }, { x: 245, texto: 'Dano' }] },
      { y: 30, celulas: [{ x: 60, texto: 'Armas' }, { x: 100, texto: 'Simples' }] }
    ]
  };
  assert.deepEqual(itensDePagina(pagina), []);
});

test('página sem cabeçalho de preço e dano não é tabela de item', () => {
  const pagina = { pagina: 2, linhas: [{ y: 10, celulas: [{ x: 60, texto: 'Texto' }, { x: 100, texto: 'qualquer' }] }] };
  assert.deepEqual(itensDePagina(pagina), []);
});

test('itensDoArquivo soma páginas e lista páginas com cabeçalho sem item', () => {
  const vazia = {
    pagina: 3,
    linhas: [
      { y: 10, celulas: [{ x: 195, texto: 'Preço' }, { x: 245, texto: 'Dano' }] },
      { y: 30, celulas: [{ x: 60, texto: 'Somente' }, { x: 100, texto: 'título' }] }
    ]
  };
  const { itens, rejeitadas } = itensDoArquivo({ paginas: [PAGINA_ARMA, vazia] });
  assert.equal(itens.length, 1);
  assert.deepEqual(rejeitadas, [3]);
});
