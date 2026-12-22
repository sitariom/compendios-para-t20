const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizarTitulo } = require('./normalizar-titulos-diarios');

test('normaliza rubricas espaçadas da Dragão Brasil', () => {
  assert.equal(
    normalizarTitulo('db-0166-diarios', 'soU8f9OWEqzzUT50', 'C A V E R N A D O S A B E R — Dragão Brasil #166, p. 40–43'),
    'Caverna do Saber — Dragão Brasil #166, p. 40–43'
  );
  assert.equal(
    normalizarTitulo('db-0187-diarios', 'Mh3X4ORpvY829WNF', 'T O O L B O X — Dragão Brasil #187, p. 59–67'),
    'Toolbox — Dragão Brasil #187, p. 59–67'
  );
  assert.equal(
    normalizarTitulo('db-0183-diarios', 'qyGuhJ4BqqSbS1qI', 'A D A P T A Ç Ã O — Dragão Brasil #183, p. 23–32'),
    'Adaptação — Dragão Brasil #183, p. 23–32'
  );
});

test('corrige títulos corrompidos de db-0228 e pub-atlas-art', () => {
  assert.equal(
    normalizarTitulo('db-0228-diarios', 'LFF0y5yBJLHjfEKc', 'SIRDERITE SIRDERITE — Dragão Brasil #228, p. 86–88'),
    'Fabula Ultima: Sirderite — Dragão Brasil #228, p. 86–88'
  );
  assert.equal(
    normalizarTitulo('pub-atlas-art-diarios', 'jShYoaw3jf3KKFaa', 'O R EINO C A P I TA L — Atlas de Arton, p. 55–64'),
    'O Reino Capital — Atlas de Arton, p. 55–64'
  );
  assert.equal(
    normalizarTitulo('pub-ameacas-art-diarios', '2cDb5fF820xKh1Tn', 'ND  — Ameaças de Arton, p. 414–423'),
    'Apêndices A–C: Raças, Parceiros & Índices de Criaturas — Ameaças de Arton, p. 414–423'
  );
});

test('preserva títulos já limpos sem alteração', () => {
  const limpo = 'CONFRARIA DOURADA — Dragão Brasil #228, p. 10–19';
  assert.equal(normalizarTitulo('db-0228-diarios', '43xvMvyCflxnJam3', limpo), limpo);
});
