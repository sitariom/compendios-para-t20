const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeNd, parseNdNumeric, buildNpcActor, buildHazardActor } = require('./create-entry');
const { validateSpec } = require('./lib/v3-pack-writer');

test('normalizeNd converte decimais < 1 em frações canônicas', () => {
  assert.equal(normalizeNd('0.5'), '1/2');
  assert.equal(normalizeNd(0.5), '1/2');
  assert.equal(normalizeNd('0,5'), '1/2');
  assert.equal(normalizeNd('0.25'), '1/4');
  assert.equal(normalizeNd(0.25), '1/4');
  assert.equal(normalizeNd('0.125'), '1/8');
  assert.equal(normalizeNd('0.167'), '1/6');
  assert.equal(normalizeNd('1/2'), '1/2');
  assert.equal(normalizeNd('1/4'), '1/4');
  assert.equal(normalizeNd('ND 1/2'), '1/2');
  assert.equal(normalizeNd('2'), '2');
  assert.equal(normalizeNd('s+'), 'S+');
});

test('parseNdNumeric resolve frações e S/S+ corretamente', () => {
  assert.equal(parseNdNumeric('1/2'), 0.5);
  assert.equal(parseNdNumeric('1/4'), 0.25);
  assert.equal(parseNdNumeric('1/8'), 0.125);
  assert.equal(parseNdNumeric('5'), 5);
  assert.equal(parseNdNumeric('S+'), 20);
});

test('buildNpcActor e buildHazardActor gravam ND fracionário', () => {
  const { actorDoc: npc } = buildNpcActor({
    name: 'Teste 1/2',
    nd: '0.5',
    tokenTexture: 'modules/compendios-para-t20/assets/tokens/nerites.png',
    img: 'modules/compendios-para-t20/assets/tokens/nerites.png'
  });
  assert.equal(npc.system.attributes.nd, '1/2');
  assert.equal(npc.system.attributes.meionivel, 0);

  const { actorDoc: hz } = buildHazardActor({
    name: 'Perigo 1/4',
    nd: 0.25,
    tokenTexture: 'modules/compendios-para-t20/assets/tokens/2mtt/swamptrapper1.png',
    img: 'modules/compendios-para-t20/assets/tokens/2mtt/swamptrapper1.png',
    goal: 'Objetivo',
    effects: 'Efeito',
    actions: '<li>Ação</li>'
  });
  assert.equal(hz.system.attributes.nd, '1/4');
});

test('validateSpec rejeita ND decimal < 1', () => {
  const { actorDoc: hz } = buildHazardActor({
    name: 'Ruim',
    nd: '1',
    tokenTexture: 'modules/compendios-para-t20/assets/tokens/2mtt/swamptrapper1.png',
    img: 'modules/compendios-para-t20/assets/tokens/2mtt/swamptrapper1.png',
    goal: 'Objetivo',
    effects: 'Efeito',
    actions: '<li>Ação</li>'
  });
  hz.system.attributes.nd = '0.5';
  const errs = validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', actors: [{ actorDoc: hz, embeddedDocs: [] }] });
  assert.ok(errs.some((e) => e.includes('deve usar fração')));
});
