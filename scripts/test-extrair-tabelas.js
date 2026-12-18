const test = require('node:test');
const assert = require('node:assert/strict');

const { detectarTabelasNaPagina, detectarListaCorrida, detectarTabelasEmPaginas, normalizarNome } = require('./extrair-tabelas');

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

test('aceita entrada numerada com travessão (`1 – texto`), comum na diagramação', () => {
  const pagina = {
    pagina: 26,
    texto: [
      'TRAPAÇA ESGUINHA',
      'Para todos os demais oponentes, role 1d4 na lista abaixo.',
      '1 – Avatar do Azar. A criatura rola dois dados e usa o menor.',
      '2 – Roubo Essencial. O Esguinho escolhe uma habilidade.',
      '3 – Flor Esguinha. Vinhas floridas brotam sobre o personagem.',
      '4 – O que eu Perdi? A criatura fica confusa.'
    ].join('\n')
  };
  const t = detectarTabelasNaPagina(pagina);
  assert.equal(t.length, 1);
  assert.equal(t[0].itens.length, 4);
  assert.match(t[0].itens[3].texto, /^O que eu Perdi\?/);
});

test('não confunde parágrafo quebrado (`25).`) com a entrada 1 da tabela', () => {
  const pagina = {
    pagina: 26,
    texto: [
      'marca esguinha (Percepção CD',
      '25). Se passar, percebe a marca esguinha e pode alertar.',
      'role 1d4 na lista abaixo.',
      '1 – Avatar do Azar. A criatura rola dois dados e usa o menor.',
      '2 – Roubo Essencial. O Esguinho escolhe uma habilidade.',
      '3 – Flor Esguinha. Vinhas floridas brotam sobre o personagem.',
      '4 – O que eu Perdi? A criatura fica confusa.'
    ].join('\n')
  };
  const t = detectarTabelasNaPagina(pagina);
  assert.equal(t.length, 1);
  assert.equal(t[0].itens.length, 4);
});

test('não engole o cabeçalho da habilidade seguinte na última entrada', () => {
  const pagina = {
    pagina: 161,
    texto: [
      'OLHARES DO TIRANO',
      'Role 1d6 para determinar o olhar.',
      '1) Olhar Enervante. Fica apavorada por 1 rodada.',
      '2) Olhar Cativante. Sofre o efeito básico de Enfeitiçar.',
      '3) Olhar Corrosivo. Sofre 6d12 pontos de dano de ácido.',
      '4) Olhar Debilitante. Fica exausta por 1 rodada.',
      '5) Olhar Energético. Sofre 4d12+4 pontos de dano de essência.',
      '6) Olhar Retardador. Fica paralisada por 1 rodada. Mordida Descendente (Movimento) O tirano faz um ataque de mordida.'
    ].join('\n')
  };
  const t = detectarTabelasNaPagina(pagina);
  assert.equal(t.length, 1);
  assert.doesNotMatch(t[0].itens[5].texto, /Mordida Descendente/);
  assert.match(t[0].itens[5].texto, /paralisada por 1 rodada\.$/);
});

// Tabela partida na virada de página: a p. 1 imprime 1..2 e a p. 2 imprime 3..4. Sozinha, cada
// página falha (N ≠ face); juntas, fecham 1..4 para 1d4. Foi assim que DB-0183, DB-0218 e A
// Libertação de Valkária entregaram tabela de verdade que o extrator recusava.
test('tabela que atravessa a página é remontada pela junção', () => {
  const paginas = [
    {
      pagina: 1,
      texto: [
        'Role 1d4 para determinar o encontro.',
        '1) Dríade moribunda. Uma mulher cambaleia entre as árvores.',
        '2) Ervas curativas. O ambiente esconde tesouros incríveis.'
      ].join('\n')
    },
    {
      pagina: 2,
      texto: [
        '3) Centauro brigão. Um centauro cruza seu caminho.',
        '4) Ataque do javaporco. Tudo parece calmo, porém é ilusão.'
      ].join('\n')
    }
  ];
  const t = detectarTabelasEmPaginas(paginas);
  assert.equal(t.length, 1);
  assert.equal(t[0].formula, '1d4');
  assert.equal(t[0].itens.length, 4);
  assert.deepEqual(t[0].paginas, [1, 2]);
});

test('junção não duplica tabela que já fecha numa página só', () => {
  const pagina = {
    pagina: 1,
    texto: [
      'Role 1d2 para determinar o clima.',
      '1) Sol. O dia amanhece limpo e quente.',
      '2) Chuva. Uma tempestade desaba sobre a estrada.'
    ].join('\n')
  };
  const t = detectarTabelasEmPaginas([pagina, { pagina: 2, texto: 'Texto solto da página seguinte, sem tabela.' }]);
  assert.equal(t.length, 1);
  assert.deepEqual(t[0].paginas, [1]);
});

test('lista corrida: seis entradas inline depois de `Role 1d6:` viram tabela', () => {
  const pg = {
    pagina: 188,
    texto: [
      'No início de cada rodada, você recebe um dos benefícios a seguir, que dura por 1 rodada. Role 1d6:',
      '1) +2 em testes de ataque; 2) +2 em rolagens de dano; 3) +3m de deslocamento; 4) +2 na Defesa; 5)',
      '+2 na margem de ameaça com ataques desarmados;',
      '6) +2 em testes de resistência. Para cada dois outros poderes da distinção, esses bônus aumentam.'
    ].join('\n')
  };
  const [tabela] = detectarListaCorrida(pg);
  assert.ok(tabela, 'tabela detectada');
  assert.equal(tabela.formula, '1d6');
  assert.equal(tabela.itens.length, 6);
  assert.equal(tabela.itens[0].texto, '+2 em testes de ataque');
  assert.equal(tabela.itens[5].texto, '+2 em testes de resistência.');
});

test('lista corrida aceita o separador com travessão (`1 – texto`)', () => {
  const pg = {
    pagina: 69,
    texto: ['Role 1d4 ou escolha uma armadilha entre: 1 – arame farpado;', '2 – fosso camuflado; 3 – rede; 4 – virote.'].join('\n')
  };
  const [tabela] = detectarListaCorrida(pg);
  assert.ok(tabela);
  assert.equal(tabela.formula, '1d4');
  assert.deepEqual(tabela.itens.map((i) => i.texto), ['arame farpado', 'fosso camuflado', 'rede', 'virote.']);
});

test('lista corrida não inventa entrada faltando', () => {
  const pg = { pagina: 1, texto: 'Role 1d6: 1) um; 2) dois; 4) quatro.' };
  assert.deepEqual(detectarListaCorrida(pg), []);
});

test('página com dois marcadores usa a face que fecha a lista', () => {
  const paginas = [
    {
      pagina: 70,
      texto: ['Role 1d8, se o resultado for 1, ocorre um encontro aleatório. Caso não tenha acesso, role 1d6.', '1) um mercador;', '2) dois gorloggs;', '3) outro grupo;', '4) três gnolls;', '5) goblins;', '6) uma estalagem.'].join('\n')
    }
  ];
  const [tabela] = detectarTabelasEmPaginas(paginas);
  assert.ok(tabela, 'tabela detectada no segundo marcador');
  assert.equal(tabela.formula, '1d6');
  assert.equal(tabela.itens.length, 6);
});

test('aceita faixas com "a" (`1 a 4)`) e "ou" com travessão (`1 ou 2 –`)', () => {
  const pag = {
    pagina: 10,
    texto: [
      'Mestre, role 1d6:',
      '1 a 4) Cadáver comum.',
      '5) Guardião das cinzas.',
      '6) Soterrado vagante.'
    ].join('\n')
  };
  const [t1] = detectarTabelasNaPagina(pag);
  assert.ok(t1);
  assert.equal(t1.itens.length, 3);
  assert.deepEqual(t1.itens[0].range, [1, 4]);

  const pagDb = {
    pagina: 29,
    texto: [
      'Role 1d4 ou escolha:',
      '1 ou 2 – Kobolds.',
      '3 – Quatro bandidos.',
      '4 – Dois lobos.'
    ].join('\n')
  };
  const [t2] = detectarTabelasNaPagina(pagDb);
  assert.ok(t2);
  assert.equal(t2.itens.length, 3);
  assert.deepEqual(t2.itens[0].range, [1, 2]);
});
