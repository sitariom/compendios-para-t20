const test = require('node:test');
const assert = require('node:assert/strict');

const { extrairPoderesDasPaginas, normalizarVersalete, documentoPoder } = require('./extrair-poderes');

test('normaliza versalete de nomes de poderes e preserva preposições em minúscula', () => {
  assert.equal(normalizarVersalete('FalCão'), 'Falcão');
  assert.equal(normalizarVersalete('TarTaruGa'), 'Tartaruga');
  assert.equal(normalizarVersalete('Herança de Al-Gazara'), 'Herança de Al-Gazara');
});

test('extrai poderes em bullet dentro de seção ativa e ignora listas fora de seção e magias canônicas', () => {
  const paginas = [
    {
      pagina: 17,
      texto: [
        'Atributos',
        '• Força. Potência muscular e capacidade atlética.',
        '• Destreza. Agilidade e coordenação motora.'
      ].join('\n')
    },
    {
      pagina: 27,
      texto: [
        'Poderes de',
        'Aberrante',
        '• Ascético. Você recebe +1 em Sabedoria e +3 PM.',
        '• Metamorfose. Você pode lançar Disfarce Ilusório (CD Car).',
        '• Couro Rochoso. Você recebe +2 em Defesa.',
        '• Ação Oportuna (Reação). Você pode gastar 1 PM para atacar.'
      ].join('\n')
    }
  ];
  const poderes = extrairPoderesDasPaginas(paginas);
  assert.deepEqual(
    poderes.map((p) => ({ nome: p.nome, tipo: p.tipo, execucao: p.execucao, pagina: p.pagina })),
    [
      { nome: 'Ascético', tipo: 'classe', execucao: 'passive', pagina: 27 },
      { nome: 'Couro Rochoso', tipo: 'classe', execucao: 'passive', pagina: 27 },
      { nome: 'Ação Oportuna', tipo: 'classe', execucao: 'reaction', pagina: 27 }
    ]
  );
});

test('documentoPoder garante chatFlavor vazio e fonte/página na descrição', () => {
  const doc = documentoPoder(
    { nome: 'Ascético', tipo: 'classe', execucao: 'passive', descricao: 'Você recebe +1 em Sabedoria e +3 PM.', pagina: 27 },
    { id: 'PUB-GHANOR-RPG', titulo: 'A Lenda de Ghanor RPG' }
  );
  assert.equal(doc.type, 'poder');
  assert.equal(doc.system.tipo, 'classe');
  assert.equal(doc.system.chatFlavor, '');
  assert.match(doc.system.description.value, /A Lenda de Ghanor RPG.*p\. 27/);
});
