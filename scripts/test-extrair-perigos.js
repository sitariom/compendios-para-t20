const test = require('node:test');
const assert = require('node:assert/strict');
const { extrairPerigosDasPaginas, construirDocumentoPerigo } = require('./extrair-perigos');

test('extrairPerigosDasPaginas extrai perigo complexo padrão e ignora tutorial com pontos', () => {
  const paginas = [
    {
      pagina: 326,
      texto: [
        'Perigos complexos',
        'Nome e ND. O nome e o nível de desafio.',
        'Objetivo. Esta linha resume o objetivo.',
        'Efeito. O que o perigo causa.'
      ].join('\n')
    },
    {
      pagina: 327,
      texto: [
        'Sala Esmagadora',
        'ND 9',
        'Explorando uma masmorra, os personagens caem em uma armadilha.',
        'Objetivo Abrir a porta e sair da sala ou desabilitar o mecanismo.',
        'Efeito Quando o grupo entra na sala, as paredes começam a se fechar.',
        'Ações',
        'Forçar Porta (Atletismo CD 25) O personagem força a saída.',
        'Desarmar (Ladinagem CD 25) Desativa o mecanismo.'
      ].join('\n')
    }
  ];

  const perigos = extrairPerigosDasPaginas(paginas);
  assert.equal(perigos.length, 1);
  assert.equal(perigos[0].nome, 'Sala Esmagadora');
  assert.equal(perigos[0].nd, '9');
  assert.match(perigos[0].goal, /Abrir a porta/);
  assert.match(perigos[0].effects, /paredes começam/);
  assert.match(perigos[0].actions, /Forçar Porta/);

  const doc = construirDocumentoPerigo(perigos[0], { titulo: 'Livro Básico', id: 'PUB-LIVRO-BASICO' });
  assert.equal(doc.type, 'hazard');
  assert.equal(doc.system.attributes.nd, '9');
  assert.match(doc.prototypeToken.texture.src, /\.png$/);
  assert.match(doc.system.detalhes.actions, /Fonte:/);
});

test('extrairPerigosDasPaginas suporta ND após Objetivo (formato Coração de Rubi)', () => {
  const paginas = [
    {
      pagina: 54,
      texto: [
        'Travessia dos Papa-Dim',
        'objetIvo Cruzar a floresta sem ser devorado.',
        'ND 14',
        'efeIto O grupo deve acumular cinco sucessos.',
        'Guiar (Sobrevivência CD 30) Abre caminho seguro.'
      ].join('\n')
    }
  ];

  const perigos = extrairPerigosDasPaginas(paginas);
  assert.equal(perigos.length, 1);
  assert.equal(perigos[0].nome, 'Travessia dos Papa-Dim');
  assert.equal(perigos[0].nd, '14');
  assert.match(perigos[0].actions, /Guiar \(Sobrevivência CD 30\)/);
});

test('extrairPerigosDasPaginas preserva Golem/Tempestade/Jornada sem quebrar sílabas e normaliza Ghanor', () => {
  const paginas = [
    {
      pagina: 10,
      texto: [
        'Golem Caído',
        'ND 2',
        'Objetivo Desativar o núcleo.',
        'Efeito O golem emite choques.',
        'Tempestade de Areia',
        'ND 5',
        'Objetivo Sobreviver.',
        'Efeito Ventos cortantes.',
        'inUndaçãono navio',
        'ND 1',
        'Objetivo Bombear a água.',
        'Efeito O porão alaga.'
      ].join('\n')
    }
  ];
  const perigos = extrairPerigosDasPaginas(paginas);
  assert.deepEqual(perigos.map((p) => p.nome), ['Golem Caído', 'Tempestade de Areia', 'Inundação no Navio']);
});
