#!/usr/bin/env node
/**
 * Testes das regras puras do gate de biografia POR TELA.
 * Change: `2026-12-04-playwright-biography-ui-gate`.
 *
 * Não abre navegador: exercita `evaluateBiographyContract` sobre blocos já colhidos do DOM.
 * Uso: node --test scripts/test-playwright-biography.js
 */

const test = require('node:test');
const assert = require('node:assert');

const {
  evaluateBiographyContract,
  normalizarCor,
  normalizarAssinatura,
  ASSINATURA_REPORTE,
  evaluateWorldGuard
} = require('./validate-foundry-playwright.js');

const COR_FALA = 'rgb(128, 0, 0)';
const COR_REPORTE = 'rgb(0, 100, 0)';

function blocoFala(overrides = {}) {
  return {
    cor: COR_FALA,
    texto: 'O tacape é só para começar a conversa, e ela costuma acabar rápido. — Capanga',
    corpo: 'O tacape é só para começar a conversa, e ela costuma acabar rápido.',
    autor: '— Capanga',
    ...overrides
  };
}

function blocoReporte(overrides = {}) {
  return {
    cor: COR_REPORTE,
    texto:
      'Achei o sujeito encostado no beco dos fundadores, contando moedas que não eram dele. ' +
      'Ele me garantiu que só emprestava, mas o sorriso entregava o contrário. — Grunk Ferroforja, Goblin Escriba',
    corpo:
      'Achei o sujeito encostado no beco dos fundadores, contando moedas que não eram dele. ' +
      'Ele me garantiu que só emprestava, mas o sorriso entregava o contrário.',
    autor: '— Grunk Ferroforja, Goblin Escriba',
    ...overrides
  };
}

test('contrato válido é aprovado', () => {
  const r = evaluateBiographyContract({
    actorName: 'Capanga',
    blocks: [blocoFala(), blocoReporte()]
  });
  assert.strictEqual(r.ok, true, `esperava aprovação, falhas: ${r.falhas.join(' | ')}`);
  assert.deepStrictEqual(r.falhas, []);
});

test('cores trocadas reprovam', () => {
  const r = evaluateBiographyContract({
    actorName: 'Capanga',
    blocks: [blocoFala({ cor: COR_REPORTE }), blocoReporte({ cor: COR_FALA })]
  });
  assert.strictEqual(r.ok, false);
  assert.ok(r.falhas.some((f) => /fala do personagem com border-left/.test(f)), r.falhas.join(' | '));
  assert.ok(r.falhas.some((f) => /reporte de Grunk com border-left/.test(f)), r.falhas.join(' | '));
});

test('assinatura variante do observador reprova', () => {
  const r = evaluateBiographyContract({
    actorName: 'Capanga',
    blocks: [
      blocoFala(),
      blocoReporte({ autor: '— Grunk Ferroforja, Goblin Repórter de Campo da Gazeta do Reinado' })
    ]
  });
  assert.strictEqual(r.ok, false);
  assert.ok(
    r.falhas.some((f) => f.includes(ASSINATURA_REPORTE) && /reporte assinado/.test(f)),
    `deveria nomear a assinatura esperada: ${r.falhas.join(' | ')}`
  );
});

test('fala assinada por terceiro reprova', () => {
  const r = evaluateBiographyContract({
    actorName: 'Capanga',
    blocks: [blocoFala({ autor: '— Sir Galahad, o Humilhado' }), blocoReporte()]
  });
  assert.strictEqual(r.ok, false);
  assert.ok(r.falhas.some((f) => /esperado o nome do ator "Capanga"/.test(f)), r.falhas.join(' | '));
});

test('sem blockquote nenhum reprova por aba inacessível', () => {
  const r = evaluateBiographyContract({ actorName: 'Capanga', blocks: [] });
  assert.strictEqual(r.ok, false);
  assert.ok(r.falhas.some((f) => /aba de biografia inacessível/.test(f)), r.falhas.join(' | '));
});

test('três blockquotes reprovam a contagem', () => {
  const r = evaluateBiographyContract({
    actorName: 'Capanga',
    blocks: [blocoFala(), blocoReporte(), blocoFala({ autor: '— Outro' })]
  });
  assert.strictEqual(r.ok, false);
  assert.ok(r.falhas.some((f) => /encontrados 3/.test(f)), r.falhas.join(' | '));
});

test('reporte curto demais reprova', () => {
  const r = evaluateBiographyContract({
    actorName: 'Capanga',
    blocks: [blocoFala(), blocoReporte({ texto: 'Vi o sujeito. — Grunk Ferroforja, Goblin Escriba' })]
  });
  assert.strictEqual(r.ok, false);
  assert.ok(r.falhas.some((f) => /menos de 80 caracteres/.test(f)), r.falhas.join(' | '));
});

test('normalizarCor aceita hex e rgb e normaliza espaços', () => {
  assert.strictEqual(normalizarCor('#800000'), 'rgb(128, 0, 0)');
  assert.strictEqual(normalizarCor('#006400'), 'rgb(0, 100, 0)');
  assert.strictEqual(normalizarCor('RGB(128,0,0)'), 'rgb(128, 0, 0)');
  assert.strictEqual(normalizarCor(''), '');
});

test('normalizarAssinatura remove travessões e espaços extras', () => {
  assert.strictEqual(normalizarAssinatura('— Grunk Ferroforja, Goblin Escriba'), ASSINATURA_REPORTE);
  assert.strictEqual(normalizarAssinatura('–  Capanga  '), 'Capanga');
  assert.strictEqual(normalizarAssinatura(null), '');
});

/* ------------------------------------------------------------------------------------------------
 * Guarda de pré-voo do mundo alvo
 * ---------------------------------------------------------------------------------------------- */

test('guarda recusa quando o servidor serve outro mundo', () => {
  const r = evaluateWorldGuard(
    { ok: true, active: true, world: 'aventuras-casuais' },
    { expectedWorld: 'teste-compendios-para-t20' }
  );
  assert.strictEqual(r.ok, false);
  assert.match(r.motivo, /aventuras-casuais/);
  assert.match(r.motivo, /teste-compendios-para-t20/);
  assert.strictEqual(r.mundoAtivo, 'aventuras-casuais');
});

test('guarda aprova quando o mundo ativo é o esperado', () => {
  const r = evaluateWorldGuard(
    { ok: true, active: true, world: 'teste-compendios-para-t20' },
    { expectedWorld: 'teste-compendios-para-t20' }
  );
  assert.strictEqual(r.ok, true);
});

test('guarda aprova servidor sem mundo ativo e deixa o fluxo iniciar', () => {
  const r = evaluateWorldGuard(
    { ok: true, active: false, world: null },
    { expectedWorld: 'teste-compendios-para-t20' }
  );
  assert.strictEqual(r.ok, true);
  assert.match(r.motivo, /sem mundo ativo/);
});

test('guarda falha fechado quando o status é ilegível', () => {
  const r = evaluateWorldGuard({ ok: false, motivo: 'timeout' }, { expectedWorld: 'teste-compendios-para-t20' });
  assert.strictEqual(r.ok, false);
  assert.match(r.motivo, /não foi possível confirmar/);
});

test('override explícito do operador passa pela guarda', () => {
  const r = evaluateWorldGuard(
    { ok: true, active: true, world: 'aventuras-casuais' },
    { expectedWorld: 'teste-compendios-para-t20', allowMismatch: true }
  );
  assert.strictEqual(r.ok, true);
  assert.match(r.motivo, /override/);
});

test('guarda aprova mundo divergente quando o fluxo vai trocar de mundo', () => {
  const r = evaluateWorldGuard(
    { ok: true, active: true, world: 'aventuras-casuais' },
    { expectedWorld: 'teste-compendios-para-t20', willSwitch: true }
  );
  assert.strictEqual(r.ok, true);
  assert.match(r.motivo, /voltará ao \/setup/);
});

test('guarda recusa mundo divergente quando o fluxo NÃO vai trocar', () => {
  const r = evaluateWorldGuard(
    { ok: true, active: true, world: 'aventuras-casuais' },
    { expectedWorld: 'teste-compendios-para-t20', willSwitch: false }
  );
  assert.strictEqual(r.ok, false);
});

