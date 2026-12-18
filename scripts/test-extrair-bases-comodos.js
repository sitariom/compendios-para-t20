const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const {
  parsearBasesHerois,
  parsearBasesDb0211,
  construirDocumentoPropriedade,
  construirDocumentoBase
} = require('./extrair-bases-comodos');

function carregarPaginas(id, min, max) {
  const dir = path.join(__dirname, '..', 'catalogo', 'materiais', id);
  const tip = ['tipografia-t20.json.gz', 'tipografia.json.gz']
    .map((f) => path.join(dir, f))
    .find((p) => fs.existsSync(p));
  const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(tip)).toString('utf8'));
  return (d.paginas || [])
    .filter((p) => p.pagina >= min && p.pagina <= max)
    .map((p) => ({
      pagina: p.pagina,
      linhas: (p.linhas || []).map((l) => ({
        txt: String(l.txt || '').trim(),
        clr: String(l.clr || '').toLowerCase(),
        sz: Number(l.sz || 0),
        f: String(l.f || '')
      })).filter((l) => l.txt)
    }));
}

test('parsearBasesHerois extrai cômodos, mobílias e tipos de bases filtrando quadros laterais', () => {
  const paginas = [
    {
      pagina: 247,
      linhas: [
        { txt: 'Centro de Poder. Os residentes recebem +1 PM.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Reformando a Base', clr: '#f8d97a', sz: 13, f: 'SourceSansPro-Bold' },
        { txt: 'Texto da caixa lateral que deve ser ignorado.', clr: '#ffffff', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Fortificação. Recebe +5 em segurança.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Móvel. Deslocamento 12m.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Porte', clr: '#423d79', sz: 21, f: 'Tormenta20-Regular' }
      ]
    },
    {
      pagina: 248,
      linhas: [
        { txt: 'Adega. O efeito de preparado aumenta em +1 por dado.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Biblioteca. Os residentes recebem +1 em Conhecimento.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' }
      ]
    },
    {
      pagina: 252,
      linhas: [
        { txt: 'Armadura Decorativa. +1 na Defesa. Preço T$ 2.000.', clr: '#423d79', sz: 9.5, f: 'IowanOldStyle-Bold' },
        { txt: 'Obra de Arte. Pintura única.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Tesouro ou Mobília?', clr: '#f8d97a', sz: 13, f: 'SourceSansPro-Bold' },
        { txt: 'Conteúdo da caixa lateral ignorado.', clr: '#ffffff', sz: 9.5, f: 'IowanOldStyle-Roman' },
        { txt: 'Cura PM. Preço T$ 2.000.', clr: '#000000', sz: 9.5, f: 'IowanOldStyle-Roman' }
      ]
    }
  ];

  const { bases, items } = parsearBasesHerois(paginas);
  assert.equal(bases.length, 6);
  assert.equal(bases.find((b) => b.tipo === 'Fortificação').seguranca, 5);
  assert.equal(bases.find((b) => b.tipo === 'Móvel').moveWalk, 12);

  const adega = items.find((i) => i.name === 'Adega');
  assert.equal(adega.type, 'comodo');
  assert.equal(adega.preco, 1000);
  assert.equal(adega.residentes, true);

  const obra = items.find((i) => i.name === 'Obra de Arte');
  assert.equal(obra.type, 'mobilia');
  assert.equal(obra.preco, 2000);
  assert.equal(obra.residentes, false);
  assert.doesNotMatch(obra.description, /Conteúdo da caixa lateral/);
});

test('parsearBasesHerois extrai todos os 41 cômodos, 25 mobílias e 6 bases do PDF real', () => {
  const paginas = carregarPaginas('PUB-HEROIS-DE-ARTON', 246, 253);
  const { bases, items } = parsearBasesHerois(paginas);
  const comodos = items.filter((i) => i.type === 'comodo');
  const mobilias = items.filter((i) => i.type === 'mobilia');
  assert.equal(comodos.length, 41);
  assert.equal(mobilias.length, 25);
  assert.equal(bases.length, 6);
  assert.equal(mobilias.find((m) => m.name === 'Gárgula Animada').preco, 10000);
});

test('parsearBasesDb0211 extrai 25 cômodos, 10 mobílias e Torre dos Libertadores com 4 itens embutidos', () => {
  const paginas = carregarPaginas('DB-0211', 69, 75);
  const { bases, items } = parsearBasesDb0211(paginas);
  const comodos = items.filter((i) => i.type === 'comodo');
  const mobilias = items.filter((i) => i.type === 'mobilia');

  assert.equal(comodos.length, 25);
  assert.equal(mobilias.length, 10);
  assert.equal(comodos.find((c) => c.name === 'Academia').preco, 750);
  assert.equal(comodos.find((c) => c.name === 'Cristal Dimensional').preco, 0);
  assert.equal(mobilias.find((m) => m.name === 'Armadura Decorativa').preco, 5000);

  assert.equal(bases.length, 1);
  assert.equal(bases[0].name, 'Torre dos Libertadores');
  assert.equal(bases[0].porte, 'gra');
  assert.equal(bases[0].rooms, 16);
  assert.equal(bases[0].seguranca, 17);
  assert.equal(bases[0].items.length, 4);

  const built = construirDocumentoBase(bases[0], { titulo: 'Dragão Brasil #211' });
  assert.equal(built.actorDoc.type, 'bases');
  assert.equal(built.actorDoc.system.porte, 'gra');
  assert.equal(built.actorDoc.system.rooms, 16);
  assert.equal(built.actorDoc.system.seguranca.total, 17);
  assert.equal(built.actorDoc.items.length, 4);
  assert.equal(built.embeddedDocs.length, 4);
  assert.match(built.actorDoc.prototypeToken.texture.src, /\.png$/);
  assert.match(built.actorDoc.system.detalhes.biography.value, /Fonte: Dragão Brasil #211/);

  const propDoc = construirDocumentoPropriedade(comodos[0], { titulo: 'Dragão Brasil #211' });
  assert.equal(propDoc.type, 'comodo');
  assert.equal(propDoc.system.residentes, true);
  assert.match(propDoc.system.description.value, /Fonte: Dragão Brasil #211/);
});
