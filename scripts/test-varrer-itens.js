const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { classificarPagina, varrerMaterial } = require('./varrer-itens');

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

test('três ou mais valores em TO na página é TABELA_PRECOS', () => {
  const r = classificarPagina(pagina(['Adaga 2 TO', 'Espada Longa 15 TO', 'Montante 50 TO', 'Cota de Malha 300 TO'].join('\n')));
  assert.equal(r.classe, 'TABELA_PRECOS');
  assert.equal(r.valores_em_to, 4);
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
