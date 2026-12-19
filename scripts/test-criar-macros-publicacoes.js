const test = require('node:test');
const assert = require('node:assert/strict');
const {
  deterministicId,
  buildRt20025MacroCommand,
  buildBasePanelMacroCommand,
  buildPublicationExplorerMacroCommand,
  buildMacroSpecs
} = require('./criar-macros-publicacoes');

test('deterministicId gera IDs Foundry válidos de 16 caracteres alfanuméricos', () => {
  const idA = deterministicId('pub-herois-art-macros:base');
  const idB = deterministicId('pub-herois-art-macros:base');
  assert.equal(idA, idB);
  assert.match(idA, /^[A-Za-z0-9]{16}$/);
});

test('macros geradas contêm tratamento de erro async e guardas defensivas', () => {
  const cmds = [
    buildRt20025MacroCommand(),
    buildBasePanelMacroCommand({ titulo: 'Heróis de Arton', ameacasPack: 'pub-herois-art-ameacas', basesPack: 'pub-herois-art-bases' }),
    buildPublicationExplorerMacroCommand({ id: 'PUB-ATLAS-DE-ARTON', titulo: 'Atlas de Arton', prefix: 'pub-atlas-art' })
  ];
  for (const cmd of cmds) {
    assert.ok(cmd.includes('async () =>'), 'deve executar dentro de bloco async');
    assert.ok(cmd.includes('try {') && cmd.includes('catch (err)'), 'deve capturar exceções sem quebrar Foundry');
    assert.ok(cmd.includes('ui.notifications'), 'deve emitir notificações amigáveis');
  }
});

test('buildMacroSpecs não sobrescreve packs de macros já existentes', () => {
  const specs = buildMacroSpecs({
    packs: [
      { name: 'rt20-026-macros', path: 'packs/x', type: 'Macro' },
      { name: 'pub-faq-123-macros', path: 'packs/publicacoes/faq-123/pub-faq-123-macros', type: 'Macro' }
    ]
  });
  assert.ok(!specs.some((s) => s.packName === 'pub-faq-123-macros'));
  assert.ok(specs.some((s) => s.packName === 'rt20-025-macros'));
  assert.ok(specs.some((s) => s.packName === 'db-0211-macros'));
  assert.ok(specs.some((s) => s.packName === 'pub-herois-art-macros'));
});
