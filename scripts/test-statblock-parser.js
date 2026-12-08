const test = require('node:test');
const assert = require('node:assert/strict');

const { extrairBloco } = require('./lib/statblock-parser');

// Calibração real: o Bestiário do Folclore abreviar a resistência como `For` em vez de `Fort`.
const FOLCLORE = `Abati Caçador
Humanoide (abati) Médio (lacaio)
Defesa 15, For +3, Ref +5, Von +0, imune a condição cego
Pontos de Vida 9
Deslocamento 6m (4q), natação 12m (8q)
Corpo a Corpo Garras +7 (2d6+2 corte) ou lança +7 (2d6+2 perfuração).
For 2, Des 3, Con 2, Int 1, Sab 0, Car 0
ND 1/2`;

// Calibração real: a Dragon Brasil usa travessão (U+2013) no atributo negativo — "Int –4".
const DRAGAO_BRASIL = `Arrax
Monstro (dragão) Grande
InIcIatIva +11, PercePção +9, faro, visão no escuro
Defesa 27, fort +18, ref +12, von +6, redução de dano 10
Pontos de Vida 380
Deslocamento 15m (10q)
For 8, Des 6, Con 7, Int –4, Sab 4, Car 5
ND 14`;

test('linha de resistência aceita `For` além de `Fort` (Bestiário do Folclore)', () => {
  const bloco = extrairBloco(FOLCLORE, 9);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.nome, 'Abati Caçador');
  assert.equal(bloco.defesa, 15);
  assert.equal(bloco.pv, 9);
  assert.equal(bloco.atributos.for, 2);
});

test('atributo negativo com travessão U+2013 é lido como número', () => {
  const bloco = extrairBloco(DRAGAO_BRASIL, 37);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.nome, 'Arrax');
  assert.equal(bloco.atributos.int, -4, 'Int –4 é -4, não ausente');
  assert.equal(bloco.atributos.for, 8);
});

test('bloco sem ND continua recusado (nada é inferido)', () => {
  const semNd = DRAGAO_BRASIL.replace('ND 14', '');
  assert.equal(extrairBloco(semNd, 37), null);
});
