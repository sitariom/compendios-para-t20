const test = require('node:test');
const assert = require('node:assert/strict');
const { rewriteUuidLinks, buildCanonicalExpurgoOnirico } = require('./reorganizar-restos-raiz');

test('rewriteUuidLinks normaliza referências antigas de DB-0228 para db-0228-ameacas', () => {
  const html =
    '<p>Encontro: @UUID[Compendium.compendios-para-t20.Ameacas_T20.Actor.slark_db228]{Slark} e ' +
    '@UUID[Compendium.compendios-para-t20.Ameacas_T20.Actor.desabamento_tuncis_db228]{Desabamento}.</p>';
  const out = rewriteUuidLinks(html);
  assert.ok(out.includes('db-0228-ameacas.Actor.vvsdGwGzTR1mQSVX'));
  assert.ok(out.includes('db-0228-ameacas.Actor.Wcz6S9LS4zAXCRZg'));
  assert.ok(!out.includes('Ameacas_T20'));
});

test('buildCanonicalExpurgoOnirico gera hazard completo de DB-0226 com ID canônico', () => {
  const doc = buildCanonicalExpurgoOnirico();
  assert.equal(doc._id, 'Ju7GOVk38BMGXdoY');
  assert.equal(doc.type, 'hazard');
  assert.equal(doc.system.attributes.nd, '4');
  assert.equal(doc.folder, null);
  assert.ok(doc.system.detalhes.goal.includes('Sylvana'));
  assert.ok(doc.system.detalhes.effects.includes('Fonte: Dragão Brasil #226'));
  assert.ok(doc.system.detalhes.actions.includes('Atacar Come-Sonhos'));
});
