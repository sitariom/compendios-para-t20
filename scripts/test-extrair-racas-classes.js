const test = require('node:test');
const assert = require('node:assert/strict');

const {
  extrairRacasEClasses,
  parseAtributosRaca,
  parseCaracteristicasClasse
} = require('./extrair-racas-classes');

test('parseAtributosRaca extrai bônus fixos, penalidades e escolhas dinâmicas', () => {
  const anao = parseAtributosRaca('Constituição +2, Sabedoria +1, Destreza –1. Visão no Escuro...');
  assert.deepEqual(anao.atributos, { for: 0, des: -1, con: 2, int: 0, sab: 1, car: 0 });

  const humano = parseAtributosRaca('+1 em Três Atributos Diferentes. Versátil...');
  assert.deepEqual(humano.atributos, { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 });
  assert.match(humano.atributosDinamicos.description, /\+1 em Três Atributos/i);
});

test('parseCaracteristicasClasse extrai PV/PM por nível e aplica fallback em variantes', () => {
  const frade = parseCaracteristicasClasse('Frade', 'Um frade começa com 12 pontos de vida + Constituição e ganha 3 PV por nível. 5 PM por nível.');
  assert.equal(frade.pvPorNivel, 3);
  assert.equal(frade.pmPorNivel, 5);

  const variante = parseCaracteristicasClasse('Machado de Pedra', 'Variante de Bárbaro...');
  assert.equal(variante.pvPorNivel, 6);
  assert.equal(variante.pmPorNivel, 3);
});

test('extrairRacasEClasses extrai raças e classes reais dos livros-base e suplementos', () => {
  const lb = extrairRacasEClasses('PUB-LIVRO-BASICO');
  assert.equal(lb.racas.length, 17);
  assert.equal(lb.classes.length, 14);

  const ha = extrairRacasEClasses('PUB-HEROIS-DE-ARTON');
  assert.equal(ha.racas.length, 5);
  assert.equal(ha.classes.length, 15);

  const aa = extrairRacasEClasses('PUB-AMEACAS-DE-ARTON');
  assert.ok(aa.racas.length >= 21, `esperadas >=21 raças em AA, obtidas ${aa.racas.length}`);
});
