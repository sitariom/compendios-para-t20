const test = require('node:test');
const assert = require('node:assert/strict');
const { jaTemHandlerAsync, envolverEmAsyncTryCatch } = require('./normalizar-macros-async');

test('jaTemHandlerAsync exige async e try/catch', () => {
  assert.equal(jaTemHandlerAsync('(async () => { try { await x(); } catch (e) {} })();'), true);
  assert.equal(jaTemHandlerAsync('(async () => { await x(); })();'), false);
  assert.equal(jaTemHandlerAsync('try { x(); } catch (e) {}'), false);
});

test('envolverEmAsyncTryCatch produz JavaScript sintaticamente válido e idempotente', () => {
  const original = 'const msg = "ok";\nawait ChatMessage.create({ content: msg });';
  const wrapped = envolverEmAsyncTryCatch(original, 'test-pack');
  assert.doesNotThrow(() => new Function(wrapped));
  assert.equal(jaTemHandlerAsync(wrapped), true);
  assert.equal(envolverEmAsyncTryCatch(wrapped, 'test-pack'), wrapped);
});
