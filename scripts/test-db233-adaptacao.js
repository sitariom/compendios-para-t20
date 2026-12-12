#!/usr/bin/env node
/**
 * Testes da adaptação DB-0233 (Ancestral/Ubani + Coração de Aço).
 *
 * Não escreve em packs: valida os construtores puros (ids, faixas da tabela,
 * guardas de fidelidade à fonte) para pegar regressão antes do injetor.
 */

const test = require('node:test');
const assert = require('node:assert');

const {
  buildGlop,
  buildBracoMecanico,
  buildAxel,
  buildKharad,
  buildZipana,
  buildQareenUbaneri,
  buildOrigens,
  buildTabelaNomes,
  NOMES_UBANERI,
  IDS
} = require('./inject-db233');

const ID16 = /^[A-Za-z0-9]{16}$/;

test('todos os ids canônicos têm 16 caracteres alfanuméricos', () => {
  for (const [chave, id] of Object.entries(IDS)) {
    assert.match(id, ID16, `id inválido para ${chave}: ${id}`);
  }
  assert.strictEqual(new Set(Object.values(IDS)).size, Object.keys(IDS).length, 'ids duplicados');
});

test('tabela de nomes cobre 1..100 sem lacuna nem sobreposição', () => {
  const cobertos = [];
  for (const [min, max] of NOMES_UBANERI) {
    assert.ok(min <= max, `faixa invertida ${min}-${max}`);
    for (let i = min; i <= max; i++) cobertos.push(i);
  }
  assert.strictEqual(cobertos.length, 100, 'faixas com sobreposição');
  assert.deepStrictEqual(cobertos, Array.from({ length: 100 }, (_, i) => i + 1));
});

test('atores carregam os números publicados e ids canônicos', () => {
  const glop = buildGlop().actorDoc;
  assert.strictEqual(glop._id, IDS.glop);
  assert.strictEqual(glop.system.attributes.nd, '1/2');
  assert.strictEqual(glop.system.attributes.pv.value, 15);
  assert.strictEqual(glop.system.attributes.defesa.value, 13);
  assert.strictEqual(glop.system.attributes.defesa.base + glop.system.atributos.des.value, 13);

  const braco = buildBracoMecanico().actorDoc;
  assert.strictEqual(braco.system.attributes.defesa.base, 18, 'base = valor - Des (des -2)');
  assert.strictEqual(braco.system.attributes.defesa.base + braco.system.atributos.des.value, 16);

  const axel = buildAxel().actorDoc;
  assert.strictEqual(axel.system.attributes.pv.value, 140);
  assert.strictEqual(axel.system.attributes.defesa.value, 23);

  const kharad = buildKharad().actorDoc;
  assert.strictEqual(kharad.system.attributes.defesa.base + kharad.system.atributos.des.value, 20);
  assert.strictEqual(kharad.system.pericias.vont.value, 16, 'Von +16 publicado');
});

test('biografias seguem o contrato de duas vozes', () => {
  const { errosDeVozes } = require('./validate-spec-conformance');
  for (const build of [buildGlop, buildBracoMecanico, buildAxel, buildKharad]) {
    const ator = build().actorDoc;
    const bio = ator.system.detalhes.biography.value;
    assert.deepStrictEqual(errosDeVozes(bio, ator.name), [], `${ator.name}: ${errosDeVozes(bio, ator.name)}`);
    assert.ok(bio.includes('Grunk Ferroforja, Goblin Escriba'), `${ator.name} sem assinatura de Grunk`);
  }
});

test('zipana reproduz a linha publicada', () => {
  const zipana = buildZipana();
  assert.strictEqual(zipana.type, 'arma');
  assert.strictEqual(zipana.system.dano, '1d4');
  assert.strictEqual(zipana.system.criticoM, 19);
  assert.strictEqual(zipana.system.preco, 500);
  assert.strictEqual(zipana.system.empunhadura, 'leve');
});

test('qareen ubaneri usa o tipo race e os modificadores da variante', () => {
  const qareen = buildQareenUbaneri();
  assert.strictEqual(qareen.type, 'race');
  assert.strictEqual(qareen.system.atributos.sab, 1);
  assert.match(qareen.system.atributosDinamicos.description, /Dois Atributos/);
});

test('quatro origens regionais, todas do tipo origem', () => {
  const origens = buildOrigens();
  assert.strictEqual(origens.length, 4);
  for (const o of origens) {
    assert.strictEqual(o.type, 'poder');
    assert.strictEqual(o.system.tipo, 'origem');
    assert.match(o._id, ID16);
  }
});

test('tabela gera 1d100 com 34 resultados', () => {
  const tabela = buildTabelaNomes();
  assert.strictEqual(tabela.formula, '1d100');
  assert.strictEqual(tabela.results.length, 34);
});
