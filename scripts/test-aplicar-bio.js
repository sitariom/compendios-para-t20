#!/usr/bin/env node
/**
 * Regressão do aplicador de biografias autorais: a bio montada para um ator novo precisa passar no
 * MESMO contrato do gate (`errosDeVozes`), senão o lote entra e o `validate:conformance` reprova
 * depois — que foi exatamente o que aconteceu no piloto do Anão Infectado.
 *
 * Executa com: node --test scripts/test-aplicar-bio.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const { montarBio } = require('./aplicar-bio-autoral');
const { errosDeVozes } = require('./validate-spec-conformance');

const VERBETE = {
  nome: 'Criatura de Teste',
  fala: 'Eu só queria atravessar a estrada sem que ninguém apontasse uma tocha para mim.',
  reporte:
    'A criatura parou na beira do caminho e esperou a caravana passar inteira antes de seguir. Não rosnou uma vez. Registro para quem achar que todo monstro ataca primeiro.',
  descricao: 'Monstro Médio, ND 3, Defesa 18 e 40 pontos de vida.',
  fonte: 'Dragão Brasil #000, p. 1.'
};

test('bio montada fecha o contrato de duas vozes do gate', () => {
  assert.deepStrictEqual(errosDeVozes(montarBio(VERBETE), VERBETE.nome), []);
});

test('bio traz as duas blockquotes, o parágrafo Arial e o rodapé Fonte', () => {
  const bio = montarBio(VERBETE);
  assert.match(bio, /#800000/, 'fala do personagem');
  assert.match(bio, /#006400/, 'reporte de Grunk');
  assert.match(bio, /font-family:Arial/, 'parágrafo descritivo');
  assert.match(bio, /Fonte: Dragão Brasil #000, p\. 1\./);
});

test('reporte sem assinatura canônica é recusado pelo gate', () => {
  const bio = montarBio(VERBETE).replace('Grunk Ferroforja, Goblin Escriba', 'Grunk Ferroforja, Repórter');
  assert.ok(errosDeVozes(bio, VERBETE.nome).length > 0, 'o gate precisa recusar a variante');
});
