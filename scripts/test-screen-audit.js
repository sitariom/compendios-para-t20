#!/usr/bin/env node
/**
 * Testes das regras puras da auditoria de tela (sem Foundry, sem navegador).
 *
 * Uso: node --test scripts/test-screen-audit.js
 */

const test = require('node:test');
const assert = require('node:assert');

const {
  camposAusentes,
  folhas,
  normalizarValor,
  mesmoValor,
  planejarAmostragem,
  tiposDescobertos,
  vereditoAmostra,
  evaluateUniversalLiveIntegrity,
  resumirCobertura
} = require('./lib/screen-audit');

const CANONICOS = {
  Actor: { sistema: ['atributos', 'attributes', 'detalhes', 'dinheiro', 'modificadores', 'pericias', 'resources', 'tracos'] },
  Item: { sistema: ['espacos', 'peso', 'preco', 'equipado'] },
  Playlist: { documento: ['_id', 'name', 'sounds'] }
};

test('camposAusentes aponta chave canônica que falta', () => {
  const doc = { system: { atributos: {}, attributes: {}, detalhes: {}, modificadores: {}, pericias: {}, resources: {}, tracos: {} } };
  assert.deepStrictEqual(camposAusentes(doc, 'Actor', CANONICOS), ['dinheiro']);
});

test('camposAusentes não exige "tipo" de raça nem de classe', () => {
  const canonicos = { Item: { sistema: ['tipo', 'description'], documento: [] } };
  const raca = { type: 'race', system: { description: '' } };
  const classe = { type: 'classe', system: { description: '' } };
  const arma = { type: 'arma', system: { description: '' } };
  assert.deepStrictEqual(camposAusentes(raca, 'Item', canonicos), []);
  assert.deepStrictEqual(camposAusentes(classe, 'Item', canonicos), []);
  assert.deepStrictEqual(camposAusentes(arma, 'Item', canonicos), ['tipo']);
});

test('camposAusentes não exige campos de NPC de uma ameaça complexa (hazard)', () => {
  const canonicos = { Actor: { sistema: ['attributes', 'detalhes', 'pericias', 'tracos'], documento: [] } };
  const hazard = { type: 'hazard', system: { attributes: {}, detalhes: {} } };
  assert.deepStrictEqual(camposAusentes(hazard, 'Actor', canonicos), []);
  const npc = { type: 'npc', system: { attributes: {}, detalhes: {} } };
  assert.deepStrictEqual(camposAusentes(npc, 'Actor', canonicos), ['pericias', 'tracos']);
});

test('camposAusentes ignora tipo sem contrato e documento sem sistema', () => {
  assert.deepStrictEqual(camposAusentes({}, 'Macro', CANONICOS), []);
  assert.deepStrictEqual(camposAusentes({ system: {} }, 'Item', CANONICOS), ['espacos', 'peso', 'preco', 'equipado']);
});

test('camposAusentes confere chaves de documento', () => {
  assert.deepStrictEqual(camposAusentes({ _id: 'a', name: 'b' }, 'Playlist', CANONICOS), ['sounds']);
});

test('folhas achata primitivos com caminho pontuado e respeita profundidade', () => {
  const doc = { a: { b: { c: 1 } }, d: [1, 2], e: true };
  const achadas = folhas(doc).map(([caminho]) => caminho).sort();
  assert.deepStrictEqual(achadas, ['a.b.c', 'd', 'e']);
});

test('normalizarValor trata nulo, booleano, número e array', () => {
  assert.strictEqual(normalizarValor(null), '');
  assert.strictEqual(normalizarValor(true), 'true');
  assert.strictEqual(normalizarValor(23), '23');
  assert.strictEqual(normalizarValor([1, 2]), '1|2');
});

test('mesmoValor aceita número como texto e vírgula decimal', () => {
  assert.ok(mesmoValor(500, '500'));
  assert.ok(mesmoValor(5.5, '5,5'));
  assert.ok(mesmoValor(false, 'false'));
  assert.ok(!mesmoValor(500, '50'));
  assert.ok(!mesmoValor('Cativo', 'Centro Nervoso'));
});

test('planejarAmostragem cobre todos os tipos e é determinística', () => {
  const art = [
    { _id: 'b', tipo: 'Item', subtipo: 'arma', uuid: 'u:b' },
    { _id: 'a', tipo: 'Item', subtipo: 'arma', uuid: 'u:a' },
    { _id: 'c', tipo: 'Actor', subtipo: 'npc', uuid: 'u:c' },
    { _id: 'd', tipo: 'Playlist', subtipo: 'doc', uuid: 'u:d' }
  ];
  const plano = planejarAmostragem(art, { porTipo: 1 });
  assert.deepStrictEqual(plano.map((p) => p.uuid).sort(), ['u:a', 'u:c', 'u:d']);
  const plano2 = planejarAmostragem(art, { porTipo: 1 });
  assert.deepStrictEqual(plano.map((p) => p.uuid), plano2.map((p) => p.uuid));
});

test('planejarAmostragem respeita porTipo e inclui extras sem duplicar', () => {
  const art = [
    { _id: 'a', tipo: 'Item', subtipo: 'arma', uuid: 'u:a' },
    { _id: 'b', tipo: 'Item', subtipo: 'arma', uuid: 'u:b' },
    { _id: 'c', tipo: 'Item', subtipo: 'arma', uuid: 'u:c' }
  ];
  const extras = [{ _id: 'x', tipo: 'Item', subtipo: 'magia', uuid: 'u:x', material_id: 'M' }];
  const plano = planejarAmostragem(art, { porTipo: 2, extras });
  assert.strictEqual(plano.length, 3);
  assert.ok(plano.some((p) => p.uuid === 'u:x'));
  const repetido = planejarAmostragem(art, { porTipo: 3, extras: [{ uuid: 'u:a' }] });
  assert.strictEqual(repetido.length, 3);
});

test('planejarAmostragem filtra por material', () => {
  const art = [
    { _id: 'a', tipo: 'Item', subtipo: 'arma', uuid: 'u:a', material_id: 'M1' },
    { _id: 'b', tipo: 'Item', subtipo: 'arma', uuid: 'u:b', material_id: 'M2' }
  ];
  const plano = planejarAmostragem(art, { materialId: 'M1' });
  assert.deepStrictEqual(plano.map((p) => p.uuid), ['u:a']);
});

test('tiposDescobertos lista o tipo que ficou fora do plano', () => {
  const art = [
    { tipo: 'Playlist', subtipo: 'doc' },
    { tipo: 'Item', subtipo: 'arma' }
  ];
  const descobertos = tiposDescobertos(art, [{ tipo: 'Item', subtipo: 'arma' }]);
  assert.deepStrictEqual(descobertos, ['Playlist:doc']);
});

test('vereditoAmostra reprova por campo ausente, divergência, rolagem ou página vazia', () => {
  const base = { campos: { faltando: [], divergencias: [] }, rolagens: [{ ok: true }] };
  assert.ok(vereditoAmostra(base));
  assert.ok(!vereditoAmostra({ ...base, erro: 'boom' }));
  assert.ok(!vereditoAmostra({ ...base, campos: { faltando: ['system.dinheiro'], divergencias: [] } }));
  assert.ok(!vereditoAmostra({ ...base, campos: { faltando: [], divergencias: [{ campo: 'pv', documento: 500, tela: '50' }] } }));
  assert.ok(!vereditoAmostra({ ...base, rolagens: [{ alvo: 'ataque', ok: false }] }));
  assert.ok(!vereditoAmostra({ ...base, efeitos: { ok: false } }));
  assert.ok(!vereditoAmostra({ ...base, macro: { erro: 'falhou' } }));
  assert.ok(!vereditoAmostra({ ...base, playlist: { sons: 0 } }));
  assert.ok(!vereditoAmostra({ ...base, paginas: [{ nome: 'p1', chars: 0 }] }));
  assert.ok(!vereditoAmostra({ ...base, tabela: { naoSorteados: ['Nada'] } }));
});

test('resumirCobertura conta por tipo e soma aprovadas', () => {
  const plano = [
    { tipo: 'Actor', subtipo: 'npc' },
    { tipo: 'Actor', subtipo: 'npc' },
    { tipo: 'Playlist', subtipo: 'doc' }
  ];
  const resumo = resumirCobertura(plano, [{ ok: true }, { ok: false }, { ok: true }]);
  assert.strictEqual(resumo.amostras_por_tipo['Actor:npc'], 2);
  assert.strictEqual(resumo.amostras_por_tipo['Playlist:doc'], 1);
  assert.strictEqual(resumo.aprovadas, 2);
  assert.strictEqual(resumo.reprovadas, 1);
});

test('evaluateUniversalLiveIntegrity valida todos os subtipos e reprova vereditoAmostra', () => {
  const npcBad = {
    documentName: 'Actor',
    type: 'npc',
    name: 'NPC Ruim',
    system: {
      attributes: { movement: { walk: 9 } },
      tracos: { resistencias: { magia: {} } },
      detalhes: { biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Equipamento Armadura completa.</p>' } }
    },
    effects: [{ changes: [{ key: 'system.tracos.resistencias.medo.bonus', value: '2' }] }]
  };
  const rBad = evaluateUniversalLiveIntegrity(npcBad);
  assert.strictEqual(rBad.ok, false);
  assert.ok(rBad.falhas.some((f) => f.includes('movement.walk')));
  assert.ok(rBad.falhas.some((f) => f.includes('vazamento')));
  assert.ok(rBad.falhas.some((f) => f.includes('magia')));
  assert.ok(rBad.falhas.some((f) => f.includes('medo')));
  assert.strictEqual(vereditoAmostra({ integridade_universal: rBad }), false);

  const eqBad = { documentName: 'Item', type: 'equipamento', name: 'Falsa', img: 'systems/tormenta20/icons/svg/sword.svg', system: { tipo: 'arma' } };
  assert.strictEqual(evaluateUniversalLiveIntegrity(eqBad).ok, false);

  const npcOk = {
    documentName: 'Actor',
    type: 'npc',
    name: 'NPC Limpo',
    system: {
      attributes: { movement: { walk: { base: 9, bonus: [] } } },
      tracos: { resistencias: { dano: { base: 5 } } },
      detalhes: { biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>No combate corpo a corpo se destaca.</p>' } }
    },
    effects: []
  };
  assert.strictEqual(evaluateUniversalLiveIntegrity(npcOk).ok, true);
});
