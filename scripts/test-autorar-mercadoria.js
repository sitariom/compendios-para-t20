const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { argumentosDeMercadoria, tipoDeMercadoria, construirDocumento } = require('./autorar-itens');
const { itensDeProsa } = require('./extrair-itens-prosa');

const MATERIAL = { id: 'PUB-UMA-VISITA-A-VECTORA', titulo: 'Uma Visita a Vectora' };

test('categoria impressa vira tipo canônico do sistema', () => {
  assert.equal(tipoDeMercadoria('Catalisador'), 'esoterico');
  assert.equal(tipoDeMercadoria('Equipamento de aventura'), 'equipamento');
  assert.equal(tipoDeMercadoria('Acessório'), 'acessorio');
  assert.equal(tipoDeMercadoria('Item Mágico'), 'acessorio');
  assert.equal(tipoDeMercadoria('Serviço'), 'equipamento');
  assert.equal(tipoDeMercadoria('categoria inventada'), 'equipamento');
});

test('mercadoria não vira arma nem armadura: sem dano e sem defesa inventada', () => {
  const item = { nome: 'Mapa Planar', categoria: 'Catalisador', preco: 300, espacos: 0.5, descricao: 'Este pedaço de pergaminho rasgado.', pagina: 27 };
  const alvo = argumentosDeMercadoria(item, MATERIAL);
  assert.equal(alvo.type, 'equipamento');
  assert.equal(alvo.system.tipo, 'esoterico');
  assert.equal(alvo.system.preco, 300);
  assert.equal(alvo.system.espacos, 0.5);
  assert.equal(alvo.system.defesa, undefined, 'defesa não existe em mercadoria');
  assert.match(alvo.description, /Fonte:/);
  assert.match(alvo.description, /Uma Visita a Vectora/);
  assert.match(alvo.description, /p\. 27/);
  assert.match(alvo.description, /pergaminho rasgado/);
});

test('construirDocumento usa buildItem para mercadoria e preserva o nome', () => {
  const alvo = { arma: false, args: argumentosDeMercadoria({ nome: 'Nuvem Engarrafada', categoria: 'Catalisador', preco: 300, espacos: 0, pagina: 28 }, MATERIAL) };
  const doc = construirDocumento(alvo, true);
  assert.equal(doc.name, 'Nuvem Engarrafada');
  assert.equal(doc.type, 'equipamento');
  assert.equal(doc.system.tipo, 'esoterico');
  assert.ok(doc._id);
});

test('extração de prosa real: 15 itens de Uma Visita a Vectora com nome, preço e página', { skip: !fs.existsSync(path.resolve(__dirname, '../catalogo/materiais/PUB-UMA-VISITA-A-VECTORA')) }, () => {
  const { itens } = itensDeProsa('PUB-UMA-VISITA-A-VECTORA');
  assert.equal(itens.length, 15);
  const mapa = itens.find((i) => i.nome === 'Mapa Planar');
  assert.ok(mapa);
  assert.equal(mapa.categoria, 'Catalisador');
  assert.equal(mapa.preco, 300);
  assert.equal(mapa.espacos, 0.5);
  assert.equal(mapa.pagina, 27);
  assert.match(mapa.descricao_verbatim, /caminhos entre Arton/);
  for (const it of itens) {
    assert.ok(it.nome.length > 2, 'nome presente');
    assert.ok(it.preco > 0, `preço de ${it.nome}`);
    assert.ok(it.pagina > 0, `página de ${it.nome}`);
  }
});
