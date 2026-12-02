#!/usr/bin/env node
/**
 * Regressão do motor de intake do catálogo (change `2026-12-01-catalogo-intake-em-lote`).
 * Executa com: npm run test:intake  (node --test scripts/test-catalogo-intake.js)
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  detectarSecoes,
  detectarAtores,
  detectarTabelas,
  detectarItens,
  dedupe,
  lerExtracao,
  gravarExtracao,
  remapearEra
} = require('./catalogo-intake');
const { preservarCamposDesconhecidos } = require('./catalogo-init');

const paginas = [
  {
    pagina: 1,
    texto: 'CAPÍTULO 1\nA AMEAÇA DAS DUNAS\n\nO deserto esconde coisas antigas.'
  },
  {
    pagina: 2,
    texto: 'LAGARTO PERSEGUIDOR\nMonstro Médio\nND 3\nIniciativa +5, Percepção +4\nDefesa 17, PV 45, PM 0'
  },
  {
    pagina: 3,
    texto: 'Tabela 1-2: Encontros nas dunas\n1d6 Resultado\n1-2 Nada\n3-4 Lagarto\n5-6 Emboscada'
  },
  {
    pagina: 4,
    texto: 'EQUIPAMENTO\nCimitarra larga   T$ 15\nEscudo leve   T$ 7\n'
  }
];

test('detecta seções de capítulo', () => {
  const secoes = detectarSecoes(paginas);
  assert.ok(secoes.some((s) => /CAPÍTULO 1/.test(s.titulo)));
});

test('detecta candidato de Actor em página de statblock', () => {
  const atores = detectarAtores(paginas);
  assert.strictEqual(atores.length, 1);
  assert.strictEqual(atores[0].tipo, 'Actor');
  assert.strictEqual(atores[0].paginas_pdf[0], 2);
  assert.match(atores[0].nome, /LAGARTO|Monstro/i);
});

test('detecta tabela com dados', () => {
  const tabelas = detectarTabelas(paginas);
  assert.strictEqual(tabelas.length, 1);
  assert.strictEqual(tabelas[0].tipo, 'Tabela');
});

test('detecta itens com preço em T$', () => {
  const itens = detectarItens(paginas);
  assert.ok(itens.some((i) => /Cimitarra/.test(i.nome)));
});

test('dedupe remove repetição do mesmo tipo e nome', () => {
  const saida = dedupe([
    { tipo: 'Actor', nome: 'Lagarto Perseguidor', paginas_pdf: [2] },
    { tipo: 'Actor', nome: 'lagarto  perseguidor', paginas_pdf: [5] },
    { tipo: 'Tabela', nome: 'Encontros', paginas_pdf: [3] }
  ]);
  assert.strictEqual(saida.length, 2);
});

test('extração comprimida é lida de volta e o JSON plano é removido', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'intake-'));
  const dados = { material_id: 'TESTE', paginas: [{ pagina: 1, texto: 'x', texto_norm: 'x' }] };
  fs.writeFileSync(path.join(dir, 'extracao.json'), JSON.stringify(dados), 'utf8');
  gravarExtracao(dir, dados, true);
  assert.ok(fs.existsSync(path.join(dir, 'extracao.json.gz')));
  assert.ok(!fs.existsSync(path.join(dir, 'extracao.json')));
  assert.deepStrictEqual(lerExtracao(dir), dados);
  gravarExtracao(dir, dados, false);
  assert.ok(fs.existsSync(path.join(dir, 'extracao.json')));
  assert.deepStrictEqual(lerExtracao(dir), dados);
  fs.rmSync(dir, { recursive: true, force: true });
});
