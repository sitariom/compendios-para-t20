const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { classificarPagina, varrerMaterial, entradasDeLoja, nomeDeItemValido } = require('./varrer-itens');

const pagina = (texto, n = 1) => ({ pagina: n, texto });

test('caixa de arma com preço e dano em linhas quebradas é FICHA', () => {
  // Calibração: DB-0114 p. 49, "O Sabre de Luz" — o preço fica na primeira linha e o dano na
  // segunda; exigir tudo na mesma linha perdia a caixa inteira.
  const pg = pagina(
    [
      'mente por estar com medo ou destruir uma aldeia até a',
      'Arma Exótica de Uma Mão • Preço 3.000 TO',
      '• Dano 2d6 • Crítico 19-20/x3 • Peso 0,5kg',
      '• Tipo essência'
    ].join('\n'),
    49
  );
  const r = classificarPagina(pg);
  assert.equal(r.classe, 'FICHA');
  assert.match(r.prova, /Preço 3\.000 TO/);
  assert.match(r.prova, /Dano 2d6/);
});

test('preço com peso e sem combate é ITEM_SIMPLES (equipamento)', () => {
  const r = classificarPagina(pagina('Corda • Preço 1 TO • Peso 2kg'));
  assert.equal(r.classe, 'ITEM_SIMPLES');
});

test('armadura com proteção e sem dado de dano é FICHA', () => {
  const r = classificarPagina(pagina(['Armadura Pesada • Preço 1.500 TO', '• Proteção +6 • Peso 15kg'].join('\n')));
  assert.equal(r.classe, 'FICHA');
});

test('item em prosa de loja com categoria e preço é ENTRADA_DE_LOJA', () => {
  // Calibração: PUB-UMA-VISITA-A-VECTORA p. 27, verbatim do PDF (com a hifenização de coluna).
  const linhas = [
    'Mapa Planar. Este pedaço de pergaminho ras-',
    'gado mostra caminhos entre Arton e outros planos de',
    'existência. Olhar para essas rotas enquanto lança uma',
    'magia de convocação aumenta a CD para resistir a ela',
    'em +2 e todos os seus efeitos numéricos variáveis em',
    '+1 por dado. Catalisador, T$ 300, 0,5 espaço.'
  ];
  const r = classificarPagina(pagina(linhas.join('\n'), 27));
  assert.equal(r.classe, 'ENTRADA_DE_LOJA');
  assert.equal(r.itens, 1);

  const achatado = linhas.join('\n').replace(/-\s*\n\s*/g, '').replace(/\s*\n\s*/g, ' ');
  const [item] = entradasDeLoja(achatado);
  assert.equal(item.nome, 'Mapa Planar');
  assert.equal(item.categoria, 'Catalisador');
  assert.equal(item.preco, '300');
  assert.equal(item.espaco, '0,5');
  assert.match(item.descricao, /pergaminho/);
});

test('tabela com cabeçalho Preço + Dano e três valores é TABELA_DE_ARMAS', () => {
  const r = classificarPagina(
    pagina(
      ['Arma Preço Dano Crítico Peso', 'Adaga T$ 2 1d4 19/x2 0,5kg', 'Espada Longa T$ 15 1d8 19/x2 1,5kg', 'Montante T$ 50 2d6 20/x3 3kg'].join('\n')
    )
  );
  assert.equal(r.classe, 'TABELA_DE_ARMAS');
  assert.equal(r.valores_em_to, 3);
});

test('valores em TO sem nome nem categoria são VALORES_SOLTOS, não item', () => {
  // Calibração: DB-0174 p. 24 — "Recompensa pequena (em torno de T$3.000)" é prêmio, não item.
  const r = classificarPagina(
    pagina(
      [
        'Recompensa pequena (em torno de T$3.000).',
        'Recompensa moderada (em torno de T$20.000).',
        'Recompensa grande (acima de T$150.000).'
      ].join('\n')
    )
  );
  assert.equal(r.classe, 'VALORES_SOLTOS');
});

test('abertura de seção não vira nome de item', () => {
  // Calibração: PUB-UMA-VISITA-A-VECTORA p. 33 — a frase "Mas Vectora tem um submundo —
  // literalmente." abria a seção e terminava virando item pelo padrão da cauda.
  const linhas = ['Mas Vectora tem um submundo —', 'literalmente. A cidade é feita de camadas. Equipamento de aventura, T$ 300, 0,5 espaço.'];
  const achatado = linhas.join(String.fromCharCode(10));
  assert.deepEqual(entradasDeLoja(achatado), []);
  assert.equal(nomeDeItemValido('Mas Vectora tem um submundo — literalmente'), false);
  assert.equal(nomeDeItemValido('Maldição Mental Engarrafada'), true);
});

test('preço em prosa não é item: não entra nos achados', () => {
  const r = classificarPagina(pagina('a magia pode cobrar um preço elevado por seu uso, e uma perda é interessante'));
  assert.equal(r, null);
});

test('página sem preço nenhum não é item', () => {
  assert.equal(classificarPagina(pagina('O dragão ataca com garras e mordida.')), null);
});

test('varredura de material real encontra a caixa de item do DB-0114', { skip: !fs.existsSync(path.resolve(__dirname, '../catalogo/materiais/DB-0114')) }, () => {
  const r = varrerMaterial('DB-0114');
  assert.equal(r.conclusao, 'TEM_ITEM');
  assert.equal(r.paginas_lidas, r.paginas_totais);
  const p49 = r.achados.find((a) => a.pagina === 49);
  assert.ok(p49, 'a página 49 tem a caixa do sabre de luz');
  assert.equal(p49.classe, 'FICHA');
});

test('varredura de material real conta os 15 itens de loja de Uma Visita a Vectora', { skip: !fs.existsSync(path.resolve(__dirname, '../catalogo/materiais/PUB-UMA-VISITA-A-VECTORA')) }, () => {
  const r = varrerMaterial('PUB-UMA-VISITA-A-VECTORA');
  assert.equal(r.conclusao, 'TEM_ITEM');
  assert.equal(r.classes.ENTRADA_DE_LOJA, 6, 'seis páginas com entrada de loja');
  const totalItens = r.achados.reduce((soma, a) => soma + Number(a.itens || 0), 0);
  assert.equal(totalItens, 15, 'quinze itens com nome, categoria e preço');
  const p27 = r.achados.find((a) => a.pagina === 27);
  assert.ok(p27);
  assert.match(p27.prova, /Equipamento de aventura, T\$ 1\.000, 0,5 espaço\. \(\+4\)/);
});
