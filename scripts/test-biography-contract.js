#!/usr/bin/env node
/**
 * Regressão do contrato de duas vozes da biografia
 * (change `2026-12-01-canonical-biography-grunk-field-report`).
 *
 * Executa com: node --test scripts/test-biography-contract.js  (npm run test:biography)
 */

const test = require('node:test');
const assert = require('node:assert');

const { errosDeVozes, SIGN_OBSERVADOR } = require('./validate-spec-conformance');
const { bloco, cleanBody, parseBiography, foldTestimony } = require('./normalize-biography-grunk');

const FALA_OK =
  'Eu apago por dever: onde eu passo, fica o silêncio que os deuses pediram. Não caço por fome.';
const REPORTE_OK =
  'Vi o rastro de longe e não me aproximei. O chão ficou mudo, os bichos pararam de cantar e o vento desistiu no meio do caminho. Registro que não é criatura, é veredito.';

function biografia({ nome, fala = FALA_OK, autorFala = null, reporte = REPORTE_OK, autorReporte = SIGN_OBSERVADOR }) {
  return (
    bloco('#800000', fala, autorFala || nome) +
    bloco('#006400', reporte, autorReporte) +
    `<p style="font-family:Arial, sans-serif;line-height:1.6">Texto descritivo.</p><p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555">Fonte: Ameaças de Arton, p. 12</p>`
  );
}

test('biografia conforme não gera erro', () => {
  assert.deepStrictEqual(errosDeVozes(biografia({ nome: 'O Primeiro Devorador' }), 'O Primeiro Devorador'), []);
});

test('assinatura variante do observador é rejeitada', () => {
  const bio = biografia({
    nome: 'Sátiro Arqueiro',
    autorReporte: 'Grunk Ferroforja, Goblin Repórter de Campo da Gazeta do Reinado'
  });
  const erros = errosDeVozes(bio, 'Sátiro Arqueiro');
  assert.strictEqual(erros.length, 1);
  assert.match(erros[0], /assinatura canônica é "Grunk Ferroforja, Goblin Escriba"/);
});

test('observador de terceiro é rejeitado', () => {
  const bio = biografia({ nome: 'Pirata', autorReporte: '"Capitão" Trovão das Marés, Minotauro Gladiador' });
  const erros = errosDeVozes(bio, 'Pirata');
  assert.strictEqual(erros.length, 1);
  assert.match(erros[0], /reporte de campo assinado por/);
});

test('fala do personagem assinada por terceiro é rejeitada', () => {
  const bio = biografia({ nome: 'Eiradaan Nobre', autorFala: 'Sir Galahad, o Humilhado' });
  const erros = errosDeVozes(bio, 'Eiradaan Nobre');
  assert.strictEqual(erros.length, 1);
  assert.match(erros[0], /a assinatura deve ser o próprio nome do ator/);
});

test('reporte que é linha de ficha é insuficiente', () => {
  const bio = biografia({ nome: 'Minotauro Agiota', reporte: 'Humanoide (minotauro) Médio Iniciativa +6.' });
  const erros = errosDeVozes(bio, 'Minotauro Agiota');
  assert.ok(erros.some((e) => /insuficiente/.test(e)));
});

test('travessão dentro do reporte é rejeitado', () => {
  const bio = biografia({
    nome: 'Guarda de Dornbach',
    reporte: 'Cheguei perto do portão e levei um grito na cara — dois guardas, lanças cruzadas. Registro que a vila treina melhor do que aparenta, e que eu voltei inteiro por educação deles.'
  });
  const erros = errosDeVozes(bio, 'Guarda de Dornbach');
  assert.ok(erros.some((e) => /travessão/.test(e)));
});

test('normalizador recompõe biografia legada no contrato', () => {
  const legado =
    '<blockquote style="background-color:#3e2723;border-left:5px solid #795548;padding:10px"><blockquote>' +
    '"Por Yuden! Esmaguem os fracos!"<br /><span style="color:#a1887f">— Chefe Guerreiro Yudeniano</span></blockquote>' +
    '<blockquote style="background-color:#f0f8ff;border-left:5px solid #4682b4;padding:10px">' +
    '"O grito dele parecia que ia derrubar a montanha. O bando se moveu como um só, e eu procurei a vala mais próxima."<br />' +
    '<span style="color:#006400">— Grunk Ferroforja, Goblin Repórter de Campo da Gazeta do Reinado</span></blockquote>' +
    "<p style=\"font-family:Georgia, serif\">O Chefe Guerreiro é uma figura de poder selvagem.</p>";

  const { blocks, rest } = parseBiography(legado);
  const nome = 'Chefe Guerreiro Yudeniano';
  const fala = blocks.find((b) => b.autor.includes('Yudeniano')).body;
  const reporte = foldTestimony(blocks.find((b) => /grunk/i.test(b.autor)).body, blocks, nome);
  const novo = bloco('#800000', fala, nome) + bloco('#006400', reporte, SIGN_OBSERVADOR) + rest;

  assert.deepStrictEqual(errosDeVozes(novo, nome), []);
  assert.match(novo, /font-family:Georgia, serif/, 'o parágrafo descritivo é preservado');
  assert.ok(!novo.includes('Goblin Repórter de Campo'), 'a variante de assinatura é substituída');
});

test('cleanBody remove aspas de contorno e normaliza aspas internas', () => {
  assert.strictEqual(cleanBody('"Texto com "aspas" internas."'), 'Texto com ”aspas” internas.');
  assert.strictEqual(cleanBody('“Texto tipográfico”'), 'Texto tipográfico.');
});
