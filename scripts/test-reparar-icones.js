const test = require('node:test');
const assert = require('node:assert/strict');

const { iconeReparado } = require('./reparar-icones');
const { isVerifiedIconPath } = require('./icon-resolver');

test('troca ícone quebrado do core por ícone verificado', () => {
  const novo = iconeReparado({ img: 'icons/svg/dragon.svg', name: 'Golem de Kallyagrai', type: 'npc' });
  assert.ok(novo);
  assert.notEqual(novo, 'icons/svg/dragon.svg');
  assert.equal(isVerifiedIconPath(novo), true);
});

test('não mexe em ícone já verificado', () => {
  assert.equal(iconeReparado({ img: 'systems/tormenta20/icons/ameacas/colosso-supremo.png', name: 'X', type: 'npc' }), null);
});

test('sem imagem não inventa ícone', () => {
  assert.equal(iconeReparado({ img: '', name: 'X', type: 'npc' }), null);
});

test('caminho sem mapa de remediação fica intocado', () => {
  const caminho = 'tokenizer/npc-images/benthos.avatar.webp?1754615639924';
  assert.equal(iconeReparado({ img: caminho, name: 'Benthos', type: 'npc' }), null);
});
