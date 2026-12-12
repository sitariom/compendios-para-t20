#!/usr/bin/env node
/**
 * Contrato do normalizador de atores.
 *
 * O que este teste protege:
 *  - `periciasNormalizadas` só age quando falta perícia e devolve as 34 do contrato;
 *  - `treinadasDe` preserva o valor de ficha das perícias treinadas (o normalizador não pode
 *    inventar treino nem perder o que o documento já tinha);
 *  - `arteAplicada` é o predicado da dívida de arte: placeholder em `img` ou token SVG/mystery-man
 *    significa arte **não** aplicada, e é isso que autoriza (e exige) a marca
 *    `flags.compendios.arte_pendente`. Quando os dois estão específicos, a dívida não existe.
 */

const test = require('node:test');
const assert = require('node:assert');

const { periciasNormalizadas, treinadasDe, arteAplicada } = require('./normalizar-atores');

const TOKEN_OK = 'modules/compendios-para-t20/assets/tokens/goblin.png';
const ICONE_OK = 'modules/compendios-para-t20/assets/icons/ameacas/goblin.webp';

function ator(over = {}) {
  return {
    name: 'Goblin',
    img: ICONE_OK,
    prototypeToken: { texture: { src: TOKEN_OK } },
    system: { attributes: { nd: 1 }, atributos: { for: { value: 0 } }, pericias: {} },
    ...over
  };
}

test('arteAplicada: img e token específicos', () => {
  assert.equal(arteAplicada(ator()), true);
});

test('arteAplicada: imagem placeholder derruba a arte', () => {
  assert.equal(arteAplicada(ator({ img: 'icons/svg/mystery-man.svg' })), false);
  assert.equal(arteAplicada(ator({ img: '' })), false);
  assert.equal(arteAplicada(ator({ img: '/assets/placeholder-token.png' })), false);
});

test('arteAplicada: token SVG ou ausente derruba a arte', () => {
  assert.equal(arteAplicada(ator({ prototypeToken: { texture: { src: 'icons/svg/mystery-man.svg' } } })), false);
  assert.equal(arteAplicada(ator({ prototypeToken: {} })), false);
  assert.equal(arteAplicada(ator({ prototypeToken: undefined })), false);
});

test('treinadasDe: preserva o valor só das treinadas', () => {
  const a = ator({
    system: {
      pericias: {
        luta: { value: 7, treinado: true },
        atletismo: { value: 3, treinado: false }
      }
    }
  });
  assert.deepEqual(treinadasDe(a), { luta: 7 });
});

test('periciasNormalizadas: já completo devolve null (idempotente)', () => {
  const pericias = {};
  for (let i = 0; i < 34; i++) pericias[`p${i}`] = { value: 0, treinado: false };
  assert.equal(periciasNormalizadas(ator({ system: { pericias } })), null);
});

test('periciasNormalizadas: incompleto devolve as 34 com a treinada preservada', () => {
  const a = ator({
    system: {
      attributes: { nd: 1 },
      atributos: { for: { value: 2 }, des: { value: 1 }, con: { value: 1 }, int: { value: 0 }, sab: { value: 0 }, car: { value: 0 } },
      pericias: { luta: { value: 9, treinado: true } }
    }
  });
  const r = periciasNormalizadas(a);
  assert.equal(Object.keys(r).length, 34);
  assert.equal(r.luta.treinado, true);
  assert.equal(r.luta.value, 9);
});
