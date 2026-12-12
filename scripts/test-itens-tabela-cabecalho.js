const test = require('node:test');
const assert = require('node:assert/strict');

const { itensDaTabela, itensDeTabelaCabecalho } = require('./extrair-itens-prosa');

// Calibração real: SO-Aventuras p. 142 imprime a "Tabela 6-3: Itens das Caçadoras" com três
// colunas em linhas consecutivas — nome, `T$ n` e espaços. A seção da tabela (Armadura,
// Vestuário, Ferramentas, Alquímicos - Preparados, Outros) é a categoria impressa.
const SO_AVENTURAS = 'PUB-SO-AVENTURAS-T20';

const TABELA = [
  'Tabela 6-3: Itens das Caçadoras',
  'Item',
  'Preço',
  'Espaços',
  'Armadura',
  'Veste de teia de aranha',
  'T$3.000',
  '2',
  'Alquímicos - Preparados',
  'Bálsamo de drogadora',
  'T$ 250',
  '0,5',
  'Óleo de besouro',
  'T$ 50',
  '0,5',
  'Outros',
  'Fígado de Lagarto',
  'T$ 30.000',
  '—',
  'Aventura Seis'
];

test('tabela com cabeçalho Item/Preço/Espaços pareia nome, preço e espaços por linha', () => {
  const itens = itensDaTabela(TABELA, 142);
  assert.equal(itens.length, 4, 'as quatro linhas da tabela, nem o rodapé nem o título');
  assert.deepEqual(
    itens.map((i) => [i.nome, i.preco, i.espacos, i.categoria]),
    [
      ['Veste de teia de aranha', 3000, 2, 'Armadura'],
      ['Bálsamo de drogadora', 250, 0.5, 'Alquímicos - Preparados'],
      ['Óleo de besouro', 50, 0.5, 'Alquímicos - Preparados'],
      ['Fígado de Lagarto', 30000, 0, 'Outros']
    ]
  );
  assert.equal(itens[0].pagina, 142);
  assert.equal(itens[3].prova, 'Fígado de Lagarto · T$ 30.000 · —', 'a prova guarda o travessão como a fonte imprime');
  assert.ok(itens.every((i) => i.forma === 'tabela_cabecalho'));
});

test('linha sem a célula de Espaços não vira item (0 espaço seria invenção)', () => {
  const semEspacos = ['Item', 'Preço', 'Espaços', 'Ferramentas', 'Corda de teia de aranha', 'T$ 100'];
  assert.deepEqual(itensDaTabela(semEspacos, 1), []);
});

test('preço solto sem nome acima não vira item', () => {
  const semNome = ['Item', 'Preço', 'Espaços', 'T$ 100', '1'];
  assert.deepEqual(itensDaTabela(semNome, 1), []);
});

test('cabeçalho incompleto não abre tabela', () => {
  assert.deepEqual(itensDaTabela(['Item', 'Espaços', 'Luva', 'T$ 10', '1'], 1), []);
});

test('SO-Aventuras p. 142 rende os sete itens das Caçadoras com descrição verbatim', () => {
  const itens = itensDeTabelaCabecalho(SO_AVENTURAS);
  assert.equal(itens.length, 7, 'sete linhas impressas na Tabela 6-3');
  const porNome = new Map(itens.map((i) => [i.nome, i]));
  assert.equal(porNome.get('Veste de teia de aranha').espacos, 2);
  assert.equal(porNome.get('Garra feroz').preco, 20);
  assert.equal(porNome.get('Fígado de Lagarto').preco, 30000);
  assert.equal(porNome.get('Pó azul').espacos, 0.5);
  // A prosa da mesma página fecha a ficha: preço e espaços vêm da tabela, a regra de uso da prosa.
  assert.match(porNome.get('Bálsamo de drogadora').descricao_verbatim, /cura 4d6\+4 PV/);
  assert.match(porNome.get('Fígado de Lagarto').descricao_verbatim, /aumenta a Força do personagem em \+1/);
  assert.match(porNome.get('Veste de teia de aranha').descricao_verbatim, /Defesa \+4/);
  assert.ok(itens.every((i) => i.descricao_verbatim.length > 20), 'nenhum item entra sem a descrição da fonte');
});

test('material fora do acervo não inventa item', () => {
  assert.deepEqual(itensDeTabelaCabecalho('MATERIAL-QUE-NAO-EXISTE'), []);
});
