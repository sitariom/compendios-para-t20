const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeAtaqueRoll, validateAtaqueRoll } = require('./reparar-ataque-rolls');

test('mantém rolagem canônica inalterada', () => {
  const roll = {
    name: 'Ataque',
    key: 'ataque0',
    type: 'ataque',
    parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']]
  };
  assert.equal(validateAtaqueRoll(roll), null);
  const res = normalizeAtaqueRoll(roll);
  assert.equal(res.changed, false);
});

test('corrige bônus numérico colocado no slot da perícia (Mão na Boca)', () => {
  const roll = {
    name: 'Manobra Agarrar (Amordaçar)',
    key: 'ataque1',
    type: 'ataque',
    parts: [['1d20', '', ''], ['27', '', '']]
  };
  assert.ok(validateAtaqueRoll(roll));
  const res = normalizeAtaqueRoll(roll);
  assert.equal(res.changed, true);
  assert.deepEqual(res.roll.parts, [['1d20', '', ''], ['', '', ''], ['27', '', '']]);
  assert.equal(validateAtaqueRoll(res.roll), null);
});

test('normaliza alias "pontaria" e "ponta" para "pont"', () => {
  for (const alias of ['pontaria', 'ponta']) {
    const roll = {
      name: 'Ataque',
      key: 'ataque0',
      type: 'ataque',
      parts: [['1d20', '', ''], [alias, '', ''], ['2', '', '']]
    };
    const res = normalizeAtaqueRoll(roll);
    assert.equal(res.changed, true);
    assert.deepEqual(res.roll.parts, [['1d20', '', ''], ['pont', '', ''], ['2', '', '']]);
    assert.equal(validateAtaqueRoll(res.roll), null);
  }
});

test('separa dado+bônus em parts[0] com apenas 1 entrada', () => {
  const roll = {
    name: 'Ataque',
    key: 'ataque0',
    type: 'ataque',
    parts: [['1d20+18', '', '']]
  };
  const res = normalizeAtaqueRoll(roll);
  assert.equal(res.changed, true);
  assert.deepEqual(res.roll.parts, [['1d20', '', ''], ['', '', ''], ['18', '', '']]);
  assert.equal(validateAtaqueRoll(res.roll), null);
});

test('move perícia colocada em parts[0][1] para parts[1][0]', () => {
  const roll = {
    name: 'Ataque',
    key: 'ataque0',
    type: 'ataque',
    parts: [['1d20', 'pont', '']]
  };
  const res = normalizeAtaqueRoll(roll);
  assert.equal(res.changed, true);
  assert.deepEqual(res.roll.parts, [['1d20', '', ''], ['pont', '', ''], ['', '', '']]);
  assert.equal(validateAtaqueRoll(res.roll), null);
});
