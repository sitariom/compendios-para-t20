const test = require('node:test');
const assert = require('node:assert/strict');

const { marcadores, agruparCapitulos, paginaAproveitavel } = require('./digest-runner');

const pad = (s) => `${s}\n${'Texto complementar suficiente para passar no filtro mínimo de 200 caracteres da página aproveitável de Dragão Brasil. '.repeat(3)}`;

test('marcadores e agruparCapitulos aceitam itens esotéricos e distinções T20 com "X PM" sem legado', () => {
  const pag = {
    pagina: 25,
    texto: pad('Itens Esotéricos\nMedalhão de Prata. Diminui o custo de magias de alcance pessoal em -1 PM.\nCatalisador: gaste 2 PM para aumentar a CD em +2 (CD 20).')
  };
  assert.equal(paginaAproveitavel(pag.texto).entra, true);
  const m = marcadores(pag.texto);
  assert.equal(m.legado, 0);
  assert.ok(m.t20regra >= 2);
  const caps = agruparCapitulos([{ ...pag, entra: true, ...m }], 'INDEFINIDO');
  assert.equal(caps.length, 1);
});

test('marcadores e agruparCapitulos rejeitam páginas de 3DeT Victory mesmo com "1 PM"', () => {
  const pag = {
    pagina: 35,
    texto: pad('Pés Leves. Gaste 1 PM para trocar uma ação por dois movimentos. Insultar: Faça um teste de Poder (Influência) contra a Resistência do alvo: ele terá Perda no próximo teste.')
  };
  const m = marcadores(pag.texto);
  assert.ok(m.legado >= 2);
  const caps = agruparCapitulos([{ ...pag, entra: true, ...m }], 'INDEFINIDO');
  assert.equal(caps.length, 0);
});

test('marcadores reconhecem statblock T20 completo por Pontos de Vida + Deslocamento em metros/quadrados', () => {
  const pag = {
    pagina: 80,
    texto: pad('Bando de Boguns\nConstruto Médio\nIniciativa +3, Percepção +6\nDefesa 20, fort +3, ref +12, von +6\nPontos de Vida 13\nDeslocamento 6m (4q)')
  };
  const m = marcadores(pag.texto);
  assert.ok(m.t20 >= 2);
  assert.equal(m.legado, 0);
});
