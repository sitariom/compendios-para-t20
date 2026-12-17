const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const { extrairMagias } = require('./lib/spell-parser');
const { carregarTipografiaGhanor, extrairMagiasGhanorTipografia, limparTituloGhanor } = require('./lib/ghanor-spells');
const { findSpell, resolveSpellKey } = require('./spell-library');

const ROOT = path.resolve(__dirname, '..');

test('resolve aliases artonianos JdA e escolas corrigidas no índice canônico', () => {
  assert.equal(resolveSpellKey('Relâmpago Flamejante de Reynard'), 'relampago flamejante');
  assert.equal(resolveSpellKey('Soco de Arsenal'), 'soco do mestre');
  assert.equal(resolveSpellKey('Lágrimas de Wynna'), 'lagrimas da deusa da magia');
  assert.equal(resolveSpellKey('Cólera de Azgher'), 'colera do deus-sol');
  assert.equal(findSpell('Alterar Destino')?.escola, 'adv');
  assert.equal(findSpell('Buraco Negro')?.escola, 'con');
  assert.equal(findSpell('Globo de Invulnerabilidade')?.circulo, 3);
  assert.equal(findSpell('Invulnerabilidade')?.circulo, 5);
});

test('extrai títulos multilinha (2 e 3 linhas) sem vazar linhas do próximo título', () => {
  const paginas = [
    {
      pagina: 209,
      texto: [
        'Magia',
        'Refúgio',
        'Arcana 2 (Abjuração)',
        'Execução: completa; Alcance: toque; Duração: permanente.',
        'Cria uma cúpula protetora.',
        'Relâmpago',
        'Flamejante',
        'de Reynard',
        'Arcana 4 (Evocação)',
        'Execução: padrão; Alcance: médio; Duração: sustentada.',
        'Você dispara rajadas alternadas.',
        '203'
      ].join('\n')
    }
  ];
  const { magias, rejeitadas } = extrairMagias(paginas);
  assert.equal(rejeitadas.length, 0);
  assert.deepEqual(magias.map((m) => m.nome), ['Refúgio', 'Relâmpago Flamejante']);
  assert.equal(magias[0].descricao, 'Cria uma cúpula protetora.');
  assert.equal(magias[1].descricao, 'Você dispara rajadas alternadas.');
});

test('prioriza Globo de Invulnerabilidade (3º círculo) antes de colidir em Invulnerabilidade (5º)', () => {
  const paginas = [
    {
      pagina: 200,
      texto: [
        'Globo de',
        'Invulnerabilidade',
        'Arcana 3 (Abjuração)',
        'Execução: padrão; Alcance: pessoal; Alvo: você; Duração: cena.',
        'Você é envolvido por uma esfera imóvel e brilhante.'
      ].join('\n')
    }
  ];
  const { magias, rejeitadas } = extrairMagias(paginas);
  assert.equal(rejeitadas.length, 0);
  assert.equal(magias.length, 1);
  assert.equal(magias[0].nome, 'Globo de Invulnerabilidade');
  assert.equal(magias[0].circulo, 3);
});

test('corta seção posterior quando não há próxima magia (Guia de NPCs)', () => {
  const paginas = [
    {
      pagina: 19,
      texto: [
        'Preparação de Batalha',
        'Universal 2 (Convocação)',
        'Execução: padrão; Alcance: toque; Duração: permanente até ser descarregada.',
        'A magia é lançada sobre até dois itens que você possua.',
        'Liberdade Irrestrita',
        '(Poder Concedido)',
        'Texto de outro bloco.'
      ].join('\n')
    }
  ];
  const { magias, rejeitadas } = extrairMagias(paginas);
  assert.equal(rejeitadas.length, 0);
  assert.equal(magias.length, 1);
  assert.equal(magias[0].nome, 'Preparação de Batalha');
  assert.equal(magias[0].descricao, 'A magia é lançada sobre até dois itens que você possua.');
});

test('PUB-LIVRO-BASICO extrai todas as 198 magias com 0 rejeições', () => {
  const gzPath = path.join(ROOT, 'catalogo', 'materiais', 'PUB-LIVRO-BASICO', 'extracao.json.gz');
  const ext = JSON.parse(zlib.gunzipSync(fs.readFileSync(gzPath)).toString('utf8'));
  const { magias, rejeitadas } = extrairMagias(ext.paginas);
  assert.equal(rejeitadas.length, 0);
  assert.equal(magias.length, 198);
});

test('extrai magias inéditas de suplementos e tolera OCR em Dura ção / 4+ linhas de campos', () => {
  const db233 = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'catalogo/materiais/DB-0233/extracao.json.gz'))).toString('utf8'));
  const r233 = extrairMagias(db233.paginas);
  assert.equal(r233.rejeitadas.length, 0);
  assert.deepEqual(r233.magias.map((m) => m.nome), ['Controlar Ar']);

  for (const [id, esperado] of [
    ['PUB-DEUSES-DE-ARTON', 29],
    ['PUB-HEROIS-DE-ARTON', 22],
    ['PUB-AMEACAS-DE-ARTON', 7],
    ['PUB-BESTIARIO-DE-ARTON', 2],
    ['PUB-GHANOR-RPG', 3]
  ]) {
    const ext = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, `catalogo/materiais/${id}/extracao.json.gz`))).toString('utf8'));
    const res = extrairMagias(ext.paginas, { aceitarSuplemento: true });
    assert.equal(res.rejeitadas.length, 0, `${id} rejeições`);
    assert.equal(res.magias.length, esperado, `${id} total`);
  }
});

test('PUB-GHANOR-RPG extrai todas as 190 magias em 3 colunas via tipografia sem rejeições', () => {
  assert.equal(limparTituloGhanor('Banquetedos Heróis'), 'Banquete dos Heróis');
  assert.equal(limparTituloGhanor('anulara luz'), 'Anular a Luz');
  const tip = carregarTipografiaGhanor('PUB-GHANOR-RPG');
  const res = extrairMagiasGhanorTipografia(tip);
  assert.equal(res.rejeitadas.length, 0);
  assert.equal(res.magias.length, 190);
});
