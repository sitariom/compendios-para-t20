#!/usr/bin/env node
/**
 * Contrato do runner da onda de itens.
 *
 * O runner não decide o que é item — quem decide é `extrair-itens.js`, por coluna reconstruída.
 * Aqui se protege a única escolha que o runner faz: **quais páginas mandar para a geometria**.
 *
 * Marcar página a mais custa tempo de PDF; marcar de menos perde item. Por isso a regra é frouxa de
 * propósito: `Preço` **e** (`Dano` ou `Proteção`/`Defesa`) na mesma página. A aceitação continua
 * estrita na camada de baixo (preço com valor **e** dano/proteção na mesma linha visual).
 */

const test = require('node:test');
const assert = require('node:assert');

const { paginasCandidatas, lerContagem } = require('./rodar-itens');

test('página com Preço e Dano é candidata', () => {
  assert.deepEqual(paginasCandidatas([{ pagina: 150, texto: 'Arma Dano Preço Espaços' }]), [150]);
});

test('página com Preço e Proteção é candidata (armadura)', () => {
  assert.deepEqual(paginasCandidatas([{ pagina: 159, texto: 'Armadura Proteção Preço' }]), [159]);
});

test('página só com preço em prosa não é candidata', () => {
  assert.deepEqual(paginasCandidatas([{ pagina: 12, texto: 'O preço da vitória é alto.' }]), []);
});

test('página só com dano em prosa não é candidata', () => {
  assert.deepEqual(paginasCandidatas([{ pagina: 13, texto: 'O ataque causa dano terrível.' }]), []);
});

test('só as páginas candidatas, na ordem do documento', () => {
  const paginas = [
    { pagina: 1, texto: 'texto solto' },
    { pagina: 2, texto: 'Preço Dano' },
    { pagina: 3, texto: 'outro texto' },
    { pagina: 4, texto: 'Preço Proteção' }
  ];
  assert.deepEqual(paginasCandidatas(paginas), [2, 4]);
});

test('lerContagem soma as duas linhas (armas e equipamentos) e a linha de gravados', () => {
  const saida = [
    'PUB-X · armas: 40 extraído(s), 38 novo(s), 2 já no pack (pub-x-armas)',
    'PUB-X · equipamentos: 12 extraído(s), 12 novo(s), 0 já no pack (pub-x-equipamentos)',
    'itens gravados: 50'
  ].join('\n');
  assert.deepEqual(lerContagem(saida), { extraidos: 52, novos: 50, gravados: 50 });
});
