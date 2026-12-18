const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const {
  extrairOrigensAtlas,
  extrairDeusesMenoresConcedidos,
  extrairValkariaPoderes,
  extrairLivroBasicoCap8,
  extrairHeroisItensMagicos,
  extrairAmeacasExtras,
  extrairSkyfallMateriais,
  extrairComplementosPub
} = require('./lib/pub-avancado');
const { isCanonicalSpell } = require('./spell-library');

const ROOT = path.resolve(__dirname, '..');
const loadTip = (id) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'catalogo/materiais', id, 'tipografia.json.gz')))).paginas;
const loadLay = (id) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'catalogo/materiais', id, 'extracao-layout.json.gz')))).paginas;

test('PUB-ATLAS-DE-ARTON extrai Origens Regionais sem ruído e sem truncamento', () => {
  const origens = extrairOrigensAtlas(loadTip('PUB-ATLAS-DE-ARTON'));
  assert.ok(origens.length >= 25, `esperado >=25 origens, obtido ${origens.length}`);
  assert.ok(origens.some(o => o.nome === 'Agricultor Sambur' && o.origin === 'Sambúrdia'));
  assert.ok(origens.some(o => /Amazona de Hippion/i.test(o.nome)));
  assert.ok(origens.every(o => !o.descricao.endsWith('...')));
});

test('PUB-GUIA-DE-DEUSES-MENORES extrai Poderes Concedidos sem colidir com magias canônicas', () => {
  const poderes = extrairDeusesMenoresConcedidos(loadTip('PUB-GUIA-DE-DEUSES-MENORES'));
  assert.ok(poderes.length >= 30, `esperado >=30 poderes concedidos, obtido ${poderes.length}`);
  assert.ok(poderes.some(p => p.nome === 'Espírito da Alcateia'));
  assert.ok(poderes.some(p => p.nome === 'Liberdade das Montanhas'));
  assert.ok(poderes.every(p => !isCanonicalSpell(p.nome)));
});

test('PUB-A-LIBERTACAO-DE-VALKARIA extrai Deuses Antigos, Distinções, Criação dos Deuses e Escolhido dos Deuses', () => {
  const poderes = extrairValkariaPoderes(loadTip('PUB-A-LIBERTACAO-DE-VALKARIA'));
  assert.ok(poderes.some(p => p.tipo === 'concedido'));
  assert.ok(poderes.some(p => p.tipo === 'distincao'));
  assert.ok(poderes.some(p => p.tipo === 'origem' && p.nome === 'Criação dos Deuses'));
  assert.ok(poderes.some(p => p.nome === 'Escolhido dos Deuses'));
  assert.ok(poderes.some(p => p.nome === 'Escolhido de Valkaria' && !/Obras Divinas/.test(p.descricao)));
  const lena = poderes.find(p => p.nome === 'Escolhido de Lena');
  assert.ok(lena && !/Obras Divinas/.test(lena.descricao) && /transferir até 5 pontos/.test(lena.descricao));
});

test('PUB-LIVRO-BASICO Cap. 8 extrai tabelas 1d100, armas/armaduras específicas, poções e acessórios', () => {
  const cap8 = extrairLivroBasicoCap8(loadTip('PUB-LIVRO-BASICO'));
  assert.ok(cap8.tabelas.length >= 12, `esperado >=12 tabelas Cap.8, obtido ${cap8.tabelas.length}`);
  assert.ok(cap8.armasEsp.some(a => /Azagaia dos Relâmpagos/i.test(a.nome) && a.preco === 30000));
  assert.ok(cap8.equipsEsp.some(e => /Cota Élfica/i.test(e.nome) && e.preco === 30000));
  assert.ok(cap8.equipsEsp.some(e => /Anel do Sustento/i.test(e.nome) && e.preco === 3000));
  assert.ok(cap8.pocoes.length >= 35, `esperado >=35 poções, obtido ${cap8.pocoes.length}`);
  assert.ok(cap8.artefatos.length >= 4, `esperado >=4 artefatos, obtido ${cap8.artefatos.length}`);
});

test('PUB-HEROIS-DE-ARTON extrai armas, armaduras, escudos, esotéricos e acessórios específicos', () => {
  const her = extrairHeroisItensMagicos(loadTip('PUB-HEROIS-DE-ARTON'));
  assert.ok(her.armas.some(a => /Florete do Vendaval/i.test(a.nome) && a.preco === 27000));
  assert.ok(her.equips.some(e => /Cajado das Marés/i.test(e.nome) && e.preco === 27000));
  assert.ok(her.equips.some(e => /Algibeira Mordedora/i.test(e.nome) && e.preco === 1000));
});

test('PUB-AMEACAS-DE-ARTON extrai Armadura de Quitina, Parceiros, Materiais Especiais e Itens Mágicos', () => {
  const am = extrairAmeacasExtras(loadTip('PUB-AMEACAS-DE-ARTON'));
  assert.ok(am.armadurasTabela.some(a => a.nome === 'Armadura de Quitina' && a.preco === 350 && a.defesa === 7));
  assert.ok(am.parceiros.length >= 8);
  assert.ok(am.materiais.length >= 5);
  assert.ok(am.magicos.some(m => /Pistola Demoníaca/i.test(m.nome) && m.isArma));
});

test('PUB-SKYFALL-RPG extrai os 6 materiais especiais de p. 47 sem embaralhar colunas', () => {
  const mats = extrairSkyfallMateriais(loadTip('PUB-SKYFALL-RPG'));
  assert.equal(mats.length, 6);
  const nacar = mats.find(m => m.rawNome === 'Nácar');
  assert.ok(nacar && /PM reduzido em/.test(nacar.descricao) && !/Magmatita/.test(nacar.descricao));
});

test('Complementos PUB-* extraem armas, equipamentos, poderes e tabelas salváveis com fidelidade', () => {
  const comp = extrairComplementosPub({ getTipografia: loadTip, getLayout: loadLay });
  const esp = comp['PUB-DUELO-DE-DRAGOES'].armas.find(a => a.nome === 'Espada Enigma');
  assert.ok(esp && esp.preco === 750 && !/Marlinor é um puxa-saco/.test(esp.descricao));
  assert.ok(comp['PUB-DUELO-DE-DRAGOES'].armas.some(a => a.nome === 'Arpão' && a.preco === 30));
  assert.ok(comp['PUB-DUELO-DE-DRAGOES'].equipamentos.some(e => e.nome === 'Cetro do Poder Usurpado' && e.preco === 9000));
  assert.ok(comp['PUB-DUELO-DE-DRAGOES'].poderes.some(p => p.nome === 'Método Zaratt'));
  assert.ok(comp['PUB-DUELO-DE-DRAGOES'].poderes.some(p => p.nome === 'Enigma da Espada'));
  assert.ok(comp['PUB-SO-AVENTURAS-T20'].armas.some(a => a.nome === 'Gládio' && a.preco === 12));
  assert.ok(comp['PUB-SO-AVENTURAS-T20'].armas.some(a => a.nome === 'Presa de Serpente' && a.preco === 1000));
  assert.ok(comp['PUB-GUERRA-ARTONIANA'].armas.some(a => a.nome === 'Doutrinadora'));
  assert.ok(comp['PUB-GUERRA-ARTONIANA'].equipamentos.some(e => e.nome === 'Cabana do Mago'));
  assert.ok(comp['PUB-FIM-DOS-TEMPOS-2'].poderes.some(p => p.nome === 'Procrastinação Criativa'));
  assert.equal(comp['PUB-FIM-DOS-TEMPOS-2'].tabelas[0].resultados.length, 6);
  assert.equal(comp['PUB-A-LIBERTACAO-DE-VALKARIA'].tabelas[0].resultados.length, 20);
  assert.equal(comp['PUB-CORACAO-DE-RUBI'].tabelas[0].resultados.length, 11);
  assert.equal(comp['PUB-GHANOR-LIVRO-DAS-BUSCAS'].tabelas[0].resultados.length, 3);
});
