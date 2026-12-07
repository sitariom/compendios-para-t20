const test = require('node:test');
const assert = require('node:assert/strict');

const { veredictoDoTipo, calcularVereditos, resumir } = require('./vereditos');

const material = (contagem, era = 'T20', status = 'PROCESSADO_VALIDACAO_PENDENTE') => ({
  id: 'RT20-999',
  titulo: 'Teste',
  serie: 'Revista Tormenta 20',
  status,
  sistema_era: era,
  contagem
});

test('tipo com documento no pack é CRIADO, independente do digesto', () => {
  const r = veredictoDoTipo(material({ diarios: 3 }), 'diarios', null);
  assert.equal(r.veredito, 'CRIADO');
  assert.match(r.prova, /3 documento/);
});

test('sem documento e sem digesto é PENDENTE (não inventa ausência)', () => {
  assert.equal(veredictoDoTipo(material({ itens: 0 }), 'itens', null).veredito, 'PENDENTE');
});

test('digesto com 0 página T20 prova ausência nos cinco tipos', () => {
  const digest = { paginas_t20: 0, diarios: 0, concluido: true };
  for (const tipo of ['atores', 'itens', 'diarios', 'tabelas', 'macros']) {
    assert.equal(veredictoDoTipo(material({ [tipo]: 0 }, 'INDEFINIDO'), tipo, digest).veredito, 'AUSENTE_NA_FONTE');
  }
});

test('diários sem artigo nas páginas T20 são ausentes na fonte; os outros tipos seguem pendentes', () => {
  const digest = { paginas_t20: 12, diarios: 0, concluido: true };
  assert.equal(veredictoDoTipo(material({}), 'diarios', digest).veredito, 'AUSENTE_NA_FONTE');
  assert.equal(veredictoDoTipo(material({}), 'tabelas', digest).veredito, 'PENDENTE');
});

test('material de Tormenta RPG 3.5 é FORA_DE_ESCOPO, salvo tipo já criado', () => {
  const digest = { paginas_t20: 5, diarios: 2, concluido: true };
  assert.equal(veredictoDoTipo(material({}, 'TORMENTA_RPG_3.5'), 'atores', digest).veredito, 'FORA_DE_ESCOPO');
  assert.equal(veredictoDoTipo(material({ atores: 4 }, 'TORMENTA_RPG_3.5'), 'atores', digest).veredito, 'CRIADO');
});

test('calcularVereditos ignora LEGADO_MANUAL e conta pendências por material', () => {
  const materiais = [
    { ...material({ diarios: 1 }), id: 'A' },
    { ...material({ diarios: 0 }), id: 'B' },
    { ...material({ atores: 5 }, 'INDEFINIDO', 'LEGADO_MANUAL'), id: 'LEGADO-X' }
  ];
  const linhas = calcularVereditos(materiais, './catalogo/materiais');
  assert.equal(linhas.length, 2);
  const a = linhas.find((l) => l.id === 'A');
  assert.equal(a.pendentes, 4);
  const resumo = resumir(linhas);
  assert.equal(resumo.porTipo.diarios.CRIADO, 1);
  assert.equal(resumo.pendentes, 2);
});
