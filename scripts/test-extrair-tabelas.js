const test = require('node:test');
const assert = require('node:assert/strict');

const { detectarTabelasNaPagina, normalizarNome } = require('./extrair-tabelas');

const PAGINA_DB230 = {
  pagina: 17,
  texto: [
    'NA TUREZA DO PESADELO',
    'Cada soldado do pesadelo foi criado por um dos quatro Mestres do Pesadelo.',
    'Para determinar essa habilidade, role 1d4 para defini-la aleatoriamente.',
    '1) Pesadelo de Desastre. Uma criatura atingida fica confusa.',
    '2) Pesadelo de Fracasso. Perde 1d6 PM e fica esmorecida.',
    '3) Pesadelo de Perseguição. Deve fazer um teste de Vontade.',
    '4) Pesadelo de Morte. Não pode recuperar pontos de vida por 1 rodada.',
    'CEIFADOR DO PESADELO ND 8'
  ].join('\n')
};

test('detecta a tabela quando a face do dado bate com o número de entradas', () => {
  const t = detectarTabelasNaPagina(PAGINA_DB230);
  assert.equal(t.length, 1);
  assert.equal(t[0].formula, '1d4');
  assert.equal(t[0].itens.length, 4);
  assert.deepEqual(t[0].itens[0].range, [1, 1]);
  assert.match(t[0].itens[0].texto, /Pesadelo de Desastre/);
  assert.match(t[0].nome, /NA TUREZA DO PESADELO/);
});

test('não aceita lista numerada sem instrução de rolagem', () => {
  const pagina = {
    pagina: 3,
    texto: ['DICAS DO MESTRE', '1) Use descrições curtas.', '2) Deixe o jogador decidir.', '3) Não mate o grupo sem aviso.'].join('\n')
  };
  assert.equal(detectarTabelasNaPagina(pagina).length, 0);
});

test('não aceita quando a face do dado não bate com as entradas', () => {
  const pagina = {
    pagina: 9,
    texto: ['TABELA DE CLIMA', 'Role 1d6.', '1) Sol.', '2) Chuva.', '3) Neve.'].join('\n')
  };
  assert.equal(detectarTabelasNaPagina(pagina).length, 0);
});

test('não aceita entradas fora de ordem', () => {
  const pagina = {
    pagina: 12,
    texto: ['TABELA QUEBRADA', 'Role 1d3.', '2) Segunda.', '1) Primeira.', '3) Terceira.'].join('\n')
  };
  assert.equal(detectarTabelasNaPagina(pagina).length, 0);
});

test('normaliza cabeçalho com letras espaçadas usando prova no texto da página', () => {
  const texto = 'relacionada à natureza deste Mestre';
  assert.equal(normalizarNome('NA TUREZA DO PESADELO', {}, 17, texto), 'Natureza Do Pesadelo');
  // sem a palavra no corpo, não junta (evita "DOPESADELO")
  assert.equal(normalizarNome('NA TUREZA DO PESADELO', {}, 17, ''), 'Na Tureza Do Pesadelo');
  assert.equal(normalizarNome(null, { titulo: 'Dragão Brasil #230' }, 17), 'Tabela — Dragão Brasil #230, p. 17');
});
