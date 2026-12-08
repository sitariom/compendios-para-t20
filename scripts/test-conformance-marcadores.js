#!/usr/bin/env node
/**
 * O gate B2 exige quatro marcadores na biografia canônica. Um deles é o parágrafo descritivo em
 * Arial, e a comparação era `bio.includes('font-family:Arial')` — string literal, sem espaço.
 *
 * Em 49 atores o HTML estava CERTO (`font-family: Arial, sans-serif`), com espaço depois dos
 * dois-pontos, e o gate reprovava. Pior: a mensagem ("falta parágrafo descritivo Arial") mandava
 * reescrever uma biografia que já estava no padrão.
 */

const test = require('node:test');
const assert = require('node:assert');

const { BIO_MARKERS } = require('./validate-spec-conformance');

const arial = BIO_MARKERS.find((m) => m.label.includes('Arial'));

function passa(html) {
  return arial.padrao ? arial.padrao.test(html) : html.includes(arial.needle);
}

test('aceita font-family:Arial sem espaço', () => {
  assert.ok(passa('<p style="font-family:Arial, sans-serif">texto</p>'));
});

test('aceita font-family: Arial com espaço depois dos dois-pontos', () => {
  assert.ok(passa('<p style="font-family: Arial, sans-serif; line-height: 1.6;">texto</p>'));
});

test('aceita Arial entre aspas', () => {
  assert.ok(passa("<p style=\"font-family: 'Arial', sans-serif\">texto</p>"));
});

test('recusa parágrafo sem Arial', () => {
  assert.ok(!passa('<p style="font-family:Georgia, serif">texto</p>'));
});

test('recusa biografia só com o rodapé Fonte', () => {
  assert.ok(!passa('<p><strong>Fonte:</strong> Dragão Brasil #226, p. 72.</p>'));
});
