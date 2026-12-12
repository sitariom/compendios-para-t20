const test = require('node:test');
const assert = require('node:assert/strict');

const { bioComFonte, rodapeFonte } = require('./completar-fonte-atores');

const MATERIAL = { titulo: 'Duelo de Dragões — Edição 5' };

test('acrescenta rodapé com a página que o documento declara', () => {
  const bio = '<p>Biografia</p>';
  const nova = bioComFonte(bio, MATERIAL, 20);
  assert.ok(nova.startsWith(bio));
  assert.match(nova, /Fonte: Duelo de Dragões — Edição 5, p\. 20\./);
  assert.match(rodapeFonte(MATERIAL, 20), /style="font-family:Arial/);
});

test('não toca biografia que já tem Fonte', () => {
  assert.equal(bioComFonte('<p>Fonte: outra, p. 3.</p>', MATERIAL, 20), null);
});

test('sem página de origem não inventa rodapé', () => {
  assert.equal(bioComFonte('<p>Biografia</p>', MATERIAL, null), null);
  assert.equal(bioComFonte('<p>Biografia</p>', MATERIAL, 0), null);
  assert.equal(bioComFonte('<p>Biografia</p>', MATERIAL, 'vinte'), null);
});
