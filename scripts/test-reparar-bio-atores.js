#!/usr/bin/env node
/**
 * Testes do reparo de biografia legada (`scripts/reparar-bio-atores.js`).
 *
 * O gate de conformidade exige duas coisas que o legado errava:
 *   • assinatura da fala (#800000) igual ao nome EXATO do ator;
 *   • rodapé `Fonte: <publicação>, p. N.`.
 *
 * As funções testadas são puras: nenhuma abre pack.
 */

const test = require('node:test');
const assert = require('node:assert');

const { corrigirAssinatura, comRodapeFonte, repararBio, montarRodape } = require('./reparar-bio-atores');

const BIO_ACO = [
  '<blockquote style="border-left:5px solid #800000">',
  '"ARMA... SEM MÃO. FOGO... SEM DEUS."<br /><span>— O Aço Selvagem</span>',
  '</blockquote>',
  '<blockquote style="border-left:5px solid #006400">',
  '"A forja expeliu uma onda de metal fervente que não escorreu: levantou-se!"<br /><span>— Grunk Ferroforja, Goblin Escriba</span>',
  '</blockquote>',
  '<p style="font-family:Arial, sans-serif">Descrição.</p>'
].join('');

test('assinatura da fala é corrigida para o nome exato do ator', () => {
  const bio = corrigirAssinatura(BIO_ACO, 'Aço Selvagem');
  assert.match(bio, /— Aço Selvagem<\/span>/);
  assert.doesNotMatch(bio, /O Aço Selvagem/);
});

test('correção de assinatura não toca no reporte de Grunk', () => {
  const bio = corrigirAssinatura(BIO_ACO, 'Aço Selvagem');
  assert.match(bio, /— Grunk Ferroforja, Goblin Escriba<\/span>/);
});

test('assinatura já correta devolve o texto byte a byte', () => {
  const certo = corrigirAssinatura(BIO_ACO, 'Aço Selvagem');
  assert.strictEqual(corrigirAssinatura(certo, 'Aço Selvagem'), certo);
  assert.strictEqual(corrigirAssinatura(BIO_ACO, 'O Aço Selvagem'), BIO_ACO);
});

test('Xellmaras recebe o nome completo do ator, e não o apelido do PDF', () => {
  const bio = BIO_ACO.replace(/— O Aço Selvagem/, '— Xellmaras');
  assert.match(corrigirAssinatura(bio, 'Xellmaras, a Ladra Acorrentada'), /— Xellmaras, a Ladra Acorrentada<\/span>/);
});

test('rodapé Fonte é anexado quando falta', () => {
  const bio = comRodapeFonte(BIO_ACO, 'Fúlgor dos Deuses — Edição 26: Forja da Vingança, p. 21');
  assert.match(bio, /Fonte: Fúlgor dos Deuses — Edição 26: Forja da Vingança, p\. 21\.<\/p>$/);
});

test('rodapé idempotente: biografia que já cita Fonte não ganha outro', () => {
  const bio = comRodapeFonte(BIO_ACO, 'Dragão Brasil #230, p. 12');
  assert.strictEqual(comRodapeFonte(bio, 'Dragão Brasil #230, p. 12'), bio);
});

test('sem página conhecida o rodapé usa só a publicação, nunca número inventado', () => {
  assert.match(montarRodape('Revista Tormenta 20 #26'), /Fonte: Revista Tormenta 20 #26\.<\/p>/);
  assert.doesNotMatch(montarRodape('Revista Tormenta 20 #26'), /p\./);
});

test('fonte vazia não inventa rodapé', () => {
  assert.strictEqual(comRodapeFonte(BIO_ACO, ''), BIO_ACO);
});

test('repararBio aplica assinatura e rodapé numa passada', () => {
  const bio = repararBio(BIO_ACO, { nome: 'Aço Selvagem', fonte: 'Fúlgor dos Deuses, p. 21' });
  assert.match(bio, /— Aço Selvagem<\/span>/);
  assert.match(bio, /Fonte: Fúlgor dos Deuses, p\. 21\.<\/p>$/);
});
