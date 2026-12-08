#!/usr/bin/env node
/**
 * Contrato da varredura de tabelas.
 *
 * A varredura existe para responder, com o texto na mão, a pergunta que trava 54 vereditos:
 * "esta página manda rolar um dado — ela imprime uma tabela ou só fala dela em prosa?".
 * As três classes precisam ser distinguíveis sem olhar o PDF:
 *
 *   PROSA         — instrução de rolagem sem nenhuma entrada numerada depois dela;
 *   LISTA_PARCIAL — entradas 1..N contíguas, mas N ≠ face do dado (tabela partida entre páginas);
 *   LISTA_QUEBRADA— entradas numeradas fora da sequência 1..N;
 *   TABELA        — as três provas do extrator fecham (dado + 1..N + N = face);
 *   null          — página sem instrução de rolagem.
 */

const test = require('node:test');
const assert = require('node:assert');

const { classificarPagina, trechoDaProva } = require('./varrer-tabelas');

const pg = (texto) => ({ pagina: 7, texto });

test('página sem instrução de rolagem devolve null', () => {
  assert.equal(classificarPagina(pg('A floresta range. Nada aqui manda rolar dado.')), null);
});

test('rolagem em prosa, sem entradas, é PROSA', () => {
  const ev = classificarPagina(
    pg(['O mestre pode pedir que os jogadores rolem 1d6.', 'O resultado é narrado livremente, sem tabela impressa.'].join('\n'))
  );
  assert.equal(ev.classe, 'PROSA');
  assert.equal(ev.face, 6);
  assert.deepEqual(ev.entradas, []);
});

test('entradas 1..N com N = face é TABELA', () => {
  const ev = classificarPagina(
    pg(
      [
        'Humor do camponês',
        'Role 1d4 para determinar o humor.',
        '1) Feliz. O camponês está bem-humorado e oferece água.',
        '2) Assustado. Ele gagueja e olha para os lados.',
        '3) Desconfiado. Ele pede que os heróis se identifiquem.',
        '4) Furioso. Ele exige que os heróis saiam imediatamente.'
      ].join('\n')
    )
  );
  assert.equal(ev.classe, 'TABELA');
  assert.equal(ev.face, 4);
  assert.deepEqual(ev.entradas, [1, 4]);
});

test('entradas 1..N com N menor que a face é LISTA_PARCIAL', () => {
  const ev = classificarPagina(
    pg(
      [
        'Role 1d6 para determinar o tesouro.',
        '1) Uma espada enferrujada esquecida no baú.',
        '2) Um punhado de moedas de prata antigas.'
      ].join('\n')
    )
  );
  assert.equal(ev.classe, 'LISTA_PARCIAL');
  assert.equal(ev.face, 6);
  assert.deepEqual(ev.entradas, [1, 2]);
});

test('entradas fora de 1..N é LISTA_QUEBRADA', () => {
  const ev = classificarPagina(
    pg(
      [
        'Role 1d10 para determinar o encontro.',
        '3) Um bando de goblins famintos.',
        '4) Um lobo gigante ferido.'
      ].join('\n')
    )
  );
  assert.equal(ev.classe, 'LISTA_QUEBRADA');
  assert.deepEqual(ev.entradas, [3, 4]);
});

test('prova é o recorte verbatim em volta da rolagem', () => {
  const linhas = ['antes', 'Role 1d6 para determinar.', 'depois 1', 'depois 2'];
  const prova = trechoDaProva(linhas, 1);
  assert.match(prova, /Role 1d6 para determinar/);
  assert.match(prova, /antes/);
});
