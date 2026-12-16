const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { argumentosDeMercadoria, argumentosDeItem, tipoDeMercadoria, construirDocumento } = require('./autorar-itens');
const { itensDeProsa, itensDeFichaEmLinha, itensDeCatalogoMagico } = require('./extrair-itens-prosa');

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

test('ficha de arma em uma linha: ATIGILI com preço, dano, crítico e tipo', { skip: !fs.existsSync(path.resolve(__dirname, '../catalogo/materiais/DB-0184')) }, () => {
  const itens = itensDeFichaEmLinha('DB-0184');
  const atigili = itens.find((i) => i.nome === 'ATIGILI');
  assert.ok(atigili, 'a ficha do atigili é encontrada');
  assert.equal(atigili.preco, 150);
  assert.equal(atigili.dano, '1d8');
  assert.equal(atigili.critico, '19/x2');
  assert.equal(atigili.tipoDano, 'corte');
  assert.equal(atigili.forma, 'ficha_em_linha');
});

test('arma vinda de prosa continua sendo arma, não mercadoria', () => {
  const item = { nome: 'ATIGILI', categoria: 'ARMA exóTICA', preco: 150, dano: '1d8', critico: '19/x2', tipoDano: 'corte', pagina: 20, descricao: 'Concha afiada.' };
  const alvo = { arma: true, args: argumentosDeItem(item, MATERIAL).args };
  const doc = construirDocumento(alvo, true);
  assert.equal(doc.type, 'arma');
  assert.equal(doc.system.dano, '1d8');
  assert.equal(doc.system.critico.margem, 19);
  assert.equal(doc.system.critico.multiplicador, 2);
});

test('catálogo mágico: Deuses de Arton rende 20 itens com nome, divindade e preço', { skip: !fs.existsSync(path.resolve(__dirname, '../catalogo/materiais/PUB-DEUSES-DE-ARTON')) }, () => {
  const itens = itensDeCatalogoMagico('PUB-DEUSES-DE-ARTON');
  assert.equal(itens.length, 20);
  const coracao = itens.find((i) => i.nome === 'Coração Corrompido');
  assert.ok(coracao);
  assert.equal(coracao.divindade, 'Aharadak');
  assert.equal(coracao.categoria, 'Acessório maior');
  assert.equal(coracao.preco, 45000);
  assert.equal(coracao.pagina, 57);
  assert.match(coracao.descricao_verbatim, /pequeno baú de madeira/);
  const coroa = itens.find((i) => i.nome === 'Coroa de Flores');
  assert.ok(coroa);
  assert.equal(coroa.divindade, 'Allihanna');
  assert.equal(coroa.categoria, 'Acessório menor');
  assert.equal(coroa.preco, 9000);
  // o nome nunca pode ser a prosa anterior (era "Lágrimas de luto do Lauss")
  for (const it of itens) assert.ok(it.nome.length <= 45 && !/\.$/.test(it.nome), `nome limpo: ${it.nome}`);
});

test('categoria mágica vira tipo canônico, e arma sem dano não vira arma', () => {
  assert.equal(tipoDeMercadoria('Acessório menor'), 'acessorio');
  assert.equal(tipoDeMercadoria('Acessório maior'), 'acessorio');
  assert.equal(tipoDeMercadoria('Arma específica menor'), 'equipamento');
});

test('catálogo mágico rejeita sentença editorial e ruído de DB-0226', () => {
  const { nomeDeItemValido } = require('./varrer-itens');
  assert.equal(nomeDeItemValido('também para a sua mesa de jogo!'), false);
  assert.equal(nomeDeItemValido('Coração Corrompido'), true);
});
