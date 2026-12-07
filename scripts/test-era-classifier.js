const test = require('node:test');
const assert = require('node:assert/strict');

const { classificarEra, classificarEraDoMaterial, materialT20PorDefinicao } = require('./era-classifier');

/** Página mínima no formato do extrator. */
const pag = (texto) => ({ pagina: 1, texto });

const FICHA_T20 = [
  'kallyagrai do frio',
  'ND 1',
  'Iniciativa +3, Percepção +1, visão no escuro',
  'Defesa 16, Fort +11, Ref +5, Von +0; imunidade a frio',
  'Pontos de Vida 36',
  'Deslocamento 9m (6q)'
].join('\n');

const FICHA_LEGADO = [
  'Criatura Exemplo',
  'CA 24 (+8 natural, +6 destreza)',
  'LB; PV 120',
  'For 26, Des 14, Con 22'
].join('\n');

test('evidência textual: ficha Tormenta20 isolada ainda dá INDEFINIDO (limite é de material)', () => {
  const r = classificarEra([pag(FICHA_T20)]);
  assert.equal(r.era, 'INDEFINIDO');
  assert.equal(r.evidencias.t20 > 0, true);
});

test('evidência textual: Tormenta RPG 3.5 é reconhecido', () => {
  const paginas = Array.from({ length: 8 }, () => pag(FICHA_LEGADO));
  assert.equal(classificarEra(paginas).era, 'TORMENTA_RPG_3.5');
});

test('série Revista Tormenta 20 é T20 por definição do catálogo', () => {
  const material = { id: 'RT20-001', serie: 'Revista Tormenta 20', arquivo_fonte: 'C:/x/Duelo_de_dragoes/Revista Tormenta20 #1.pdf' };
  const r = classificarEraDoMaterial([pag(FICHA_T20)], material);
  assert.equal(r.era, 'T20');
  assert.equal(r.origem, 'serie');
  assert.equal(materialT20PorDefinicao(material), true);
});

test('pasta T20_valido continua sendo prova de catálogo', () => {
  const material = { id: 'PUB-X', serie: 'Tormenta 20 — Livros & Aventuras', arquivo_fonte: 'C:/t20/T20_valido/livro.pdf' };
  assert.equal(materialT20PorDefinicao(material), true);
  assert.equal(classificarEraDoMaterial([], material).era, 'T20');
});

test('Dragão Brasil NÃO herda o prior: régua de revista mista continua valendo', () => {
  const material = { id: 'DB-0112', serie: 'Dragão Brasil', arquivo_fonte: 'C:/t20/dragao_brasil/Edicoes_Completas/Dragao_Brasil_112.pdf' };
  assert.equal(materialT20PorDefinicao(material), false);
  const paginas = Array.from({ length: 8 }, () => pag(FICHA_LEGADO));
  const r = classificarEraDoMaterial(paginas, material);
  assert.equal(r.era, 'TORMENTA_RPG_3.5');
  assert.equal(r.origem, 'texto');
});

test('Dragão Brasil com assinatura Tormenta20 forte é T20 pela evidência', () => {
  const material = { id: 'DB-0230', serie: 'Dragão Brasil', arquivo_fonte: 'C:/x/Dragao_Brasil_230.pdf' };
  const paginas = Array.from({ length: 5 }, () => pag(`${FICHA_T20}\nDefesa 18, Fort +9, Ref +7, Von +5\nPontos de Vida 90\nPM 12`));
  const r = classificarEraDoMaterial(paginas, material);
  assert.equal(r.era, 'T20');
  assert.equal(r.origem, 'texto');
});
