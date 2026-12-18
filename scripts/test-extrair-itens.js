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

test('isola tabela Item | Preço | Espaços em 2 colunas sem vazar prosa entre colunas', () => {
  const pagina2Col = {
    pagina: 162,
    linhas: [
      {
        y: 81,
        celulas: [
          { x: 60, texto: 'Item' },
          { x: 179, texto: 'Preço' },
          { x: 225, texto: 'Espaços' },
          { x: 298, texto: 'Item' },
          { x: 417, texto: 'Preço' },
          { x: 463, texto: 'Espaços' }
        ]
      },
      {
        y: 96,
        celulas: [
          { x: 112, texto: 'Equipamento' },
          { x: 167, texto: 'de' },
          { x: 179, texto: 'Aventura' },
          { x: 355, texto: 'Vestuário' },
          { x: 394, texto: '(continuação)' }
        ]
      },
      {
        y: 111,
        celulas: [
          { x: 60, texto: 'Água' },
          { x: 80, texto: 'benta' },
          { x: 186, texto: 'T$' },
          { x: 197, texto: '10' },
          { x: 241, texto: '0,5' },
          { x: 298, texto: 'Chapéu' },
          { x: 328, texto: 'arcano' },
          { x: 424, texto: 'T$' },
          { x: 435, texto: '50' },
          { x: 482, texto: '1' }
        ]
      },
      {
        y: 126,
        celulas: [
          { x: 60, texto: 'Mochila' },
          { x: 188, texto: 'T$' },
          { x: 199, texto: '2' },
          { x: 243, texto: '—' },
          { x: 309, texto: 'Prosa' },
          { x: 340, texto: 'solta' },
          { x: 380, texto: 'sem.' }
        ]
      }
    ]
  };
  const itens = itensDePagina(pagina2Col);
  assert.equal(itens.length, 3);
  assert.deepEqual(
    itens.map((i) => ({ nome: i.nome, categoria: i.categoria, preco: i.preco, espacos: i.espacos, tipo: i.tipo })),
    [
      { nome: 'Água benta', categoria: 'Equipamento de Aventura', preco: 10, espacos: '0,5', tipo: 'mercadoria' },
      { nome: 'Mochila', categoria: 'Equipamento de Aventura', preco: 2, espacos: '0', tipo: 'mercadoria' },
      { nome: 'Chapéu arcano', categoria: 'Vestuário', preco: 50, espacos: '1', tipo: 'mercadoria' }
    ]
  );
});

test('isola tabela em coluna única da prosa na coluna vizinha e limpa grupo após sub-itens', () => {
  const paginaUnica = {
    pagina: 130,
    linhas: [
      { y: 84, celulas: [{ x: 88, texto: 'Item' }, { x: 204, texto: 'Preço' }, { x: 242, texto: 'Espaços' }] },
      { y: 99, celulas: [{ x: 135, texto: 'serviços' }] },
      { y: 114, celulas: [{ x: 88, texto: 'Condução' }] },
      { y: 129, celulas: [{ x: 105, texto: 'terrestre' }, { x: 209, texto: '0,1' }, { x: 221, texto: 'PP' }, { x: 247, texto: '—' }] },
      { y: 144, celulas: [{ x: 88, texto: 'Curandeiro' }, { x: 209, texto: '5' }, { x: 221, texto: 'PP' }, { x: 247, texto: '—' }, { x: 306, texto: 'texto' }, { x: 340, texto: 'vizinho' }] }
    ]
  };
  const itens = itensDePagina(paginaUnica);
  assert.equal(itens.length, 2);
  assert.equal(itens[0].nome, 'Condução — terrestre');
  assert.equal(itens[0].moeda, 'PP');
  assert.equal(itens[1].nome, 'Curandeiro');
});

test('lida com cabeçalho Item centralizado e nomes quebrados ao redor da linha de preço', () => {
  const paginaQuebrada = {
    pagina: 52,
    linhas: [
      {
        y: 84,
        celulas: [
          { x: 98, texto: 'Item' },
          { x: 178, texto: 'Preço' },
          { x: 227, texto: 'Espaços' },
          { x: 335, texto: 'Item' },
          { x: 413, texto: 'Preço' },
          { x: 464, texto: 'Espaços' }
        ]
      },
      { y: 117, celulas: [{ x: 54, texto: 'Carcaça' }, { x: 85, texto: 'do' }, { x: 292, texto: 'Manto' }, { x: 320, texto: 'pesado' }, { x: 416, texto: 'T$' }, { x: 427, texto: '10' }, { x: 479, texto: '1' }] },
      { y: 123, celulas: [{ x: 183, texto: 'T$' }, { x: 194, texto: '150' }, { x: 244, texto: '1' }] },
      { y: 129, celulas: [{ x: 54, texto: 'predador' }, { x: 90, texto: 'primal' }] }
    ]
  };
  const itens = itensDePagina(paginaQuebrada);
  assert.equal(itens.length, 2);
  assert.equal(itens[0].nome, 'Carcaça do predador primal');
  assert.equal(itens[0].preco, 150);
  assert.equal(itens[1].nome, 'Manto pesado');
});
