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

test('macro sem documento é AUSENTE_NA_FONTE: não existe macro impressa', () => {
  const r = veredictoDoTipo(material({}), 'macros', null, null);
  assert.equal(r.veredito, 'AUSENTE_NA_FONTE');
  assert.match(r.prova, /automação de Foundry/);
});

test('triagem sem marcador em páginas lidas prova ausência; com marcador mantém pendente', () => {
  const semMarcador = { id: 'RT20-999', atores: { paginas_lidas: 40, paginas_marcadas: 0 } };
  const r = veredictoDoTipo(material({}), 'atores', null, semMarcador);
  assert.equal(r.veredito, 'AUSENTE_NA_FONTE');
  assert.match(r.prova, /0 de 40 página/);

  const comMarcador = { id: 'RT20-999', atores: { paginas_lidas: 40, paginas_marcadas: 7 } };
  const r2 = veredictoDoTipo(material({}), 'atores', { paginas_t20: 20, diarios: 1 }, comMarcador);
  assert.equal(r2.veredito, 'PENDENTE');
  assert.match(r2.prova, /7 página/);
});

test('triagem sem extração não vira ausência', () => {
  const semExtracao = { atores: { sem_extracao: true } };
  assert.equal(veredictoDoTipo(material({}), 'atores', null, semExtracao).veredito, 'PENDENTE');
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
  // atores, itens e tabelas seguem pendentes; macro nunca é pendente (automação, não impresso)
  assert.equal(a.pendentes, 3);
  assert.equal(a.tipos.macros.veredito, 'AUSENTE_NA_FONTE');
  const resumo = resumir(linhas);
  assert.equal(resumo.porTipo.diarios.CRIADO, 1);
  assert.equal(resumo.pendentes, 2);
});

test('varredura de itens sem sinal em todas as páginas prova ausência', () => {
  const varredura = { material_id: 'RT20-999', conclusao: 'SEM_ITEM', paginas_lidas: 40, paginas_totais: 40 };
  const r = veredictoDoTipo(material({}), 'itens', null, null, null, varredura);
  assert.equal(r.veredito, 'AUSENTE_NA_FONTE');
  assert.match(r.prova, /40 página\(s\) lidas, nenhuma linha com preço de item/);
});

test('varredura de itens com páginas faltando não prova ausência', () => {
  const parcial = { material_id: 'RT20-999', conclusao: 'SEM_ITEM', paginas_lidas: 12, paginas_totais: 40 };
  assert.equal(veredictoDoTipo(material({}), 'itens', null, null, null, parcial).veredito, 'PENDENTE');
});

test('varredura com item na fonte mantém pendente: falta extrator, não ausência', () => {
  const comItem = { material_id: 'RT20-999', conclusao: 'TEM_ITEM', paginas_lidas: 40, paginas_totais: 40 };
  assert.equal(veredictoDoTipo(material({}), 'itens', null, null, null, comItem).veredito, 'PENDENTE');
});

test('varredura de itens não decide outro tipo', () => {
  const varredura = { material_id: 'RT20-999', conclusao: 'SEM_ITEM', paginas_lidas: 40, paginas_totais: 40 };
  assert.equal(veredictoDoTipo(material({}), 'atores', null, null, null, varredura).veredito, 'PENDENTE');
});
