#!/usr/bin/env node
/**
 * Regressão do recorte de ficha da Dragon Brasil (#207, #157, #201).
 *
 * A ficha de revista é uma caixa com duas colunas internas: o cabeçalho (tipo, Iniciativa, Defesa)
 * numa e o corpo (PV, ataques, atributos, tesouro) na outra. Esses testes rodam o extrator de
 * verdade nos PDFs e conferem os quatro casos que já quebraram:
 *
 *   • Vermax  — corpo na coluna vizinha ACIMA da `Defesa` (o atacado ficava vazio);
 *   • Haku    — PV na coluna vizinha 220pt acima da `Defesa` (a ficha era recusada);
 *   • Vidente — atributos na coluna vizinha (ficha recusada, ator não nascia);
 *   • Dreamfyre — ficha que continua na página seguinte (perdia PV quando a costura trazia o
 *                 tesouro antes da junção).
 *
 * Os PDFs vivem no acervo local (`T20/dragao_brasil/Edicoes_Completas`), fora do repositório: se o
 * arquivo não estiver na máquina, o teste é PULADO — nunca aprovado por omissão.
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { resolverPython } = require('./lib/packs');

const RAIZ = path.resolve(__dirname, '..');
const ACERVO = process.env.ACERVO_DRAGAO_BRASIL
  || path.join(os.homedir(), 'OneDrive', 'Documentos', 't20', 'T20', 'dragao_brasil', 'Edicoes_Completas');

function extrair(numero) {
  const pdf = path.join(ACERVO, `Dragao_Brasil_${numero}.pdf`);
  if (!fs.existsSync(pdf)) return null;
  const saida = path.join(os.tmpdir(), `db-${numero}-${process.pid}.json`);
  execFileSync(resolverPython(), [path.join(RAIZ, 'scripts', 'extract-statblocks.py'), pdf, '--out', saida], {
    cwd: RAIZ,
    encoding: 'utf8',
    stdio: ['ignore', 'ignore', 'pipe']
  });
  const dados = JSON.parse(fs.readFileSync(saida, 'utf8'));
  fs.rmSync(saida, { force: true });
  return dados;
}

function ficha(dados, nome) {
  return (dados?.fichas || []).find((f) => f.nome === nome);
}

const db207 = extrair(207);
const db157 = extrair(157);
const db201 = extrair(201);
const semAcervo = !db207 && !db157 && !db201;

test('Vermax: ataque e tesouro vêm da coluna vizinha acima da Defesa', { skip: !db207 && 'PDF de DB-0207 ausente' }, () => {
  const v = ficha(db207, 'Vermax');
  assert.ok(v, 'ficha do Vermax não foi encontrada');
  assert.match(v.texto, /Mordida x2 \+16/);
  assert.match(v.texto, /tesouro Padrão e 2 peças de osso de dragão/);
  assert.strictEqual(v.nd, 'ND 4');
});

test('Vermax não herda o tesouro do Vhagar, que fica na MESMA coluna', { skip: !db207 && 'PDF de DB-0207 ausente' }, () => {
  const v = ficha(db207, 'Vermax');
  assert.doesNotMatch(v.texto, /8 peças de osso de dragão/);
});

test('Dreamfyre: ficha que continua na página seguinte mantém os 700 PV', { skip: !db207 && 'PDF de DB-0207 ausente' }, () => {
  const d = ficha(db207, 'Dreamfyre');
  assert.match(d.texto, /Pontos De vIDa 700/);
  assert.match(d.texto, /Sacrifício \(Reação\)|sacrIfícIo \(reação\)/i);
});

test('Haku: PV e ataques vivem na coluna vizinha', { skip: !db201 && 'PDF de DB-0201 ausente' }, () => {
  const h = ficha(db201, 'Haku');
  assert.ok(h, 'ficha do Haku não foi encontrada');
  assert.match(h.texto, /Pontos De vIDa 360/);
  assert.match(h.texto, /Mordida \+29/);
});

test('Vidente Mercenário: atributos na coluna vizinha fecham a ficha', { skip: !db157 && 'PDF de DB-0157 ausente' }, () => {
  const v = ficha(db157, 'Vidente Mercenário');
  assert.ok(v, 'ficha do Vidente não foi encontrada');
  assert.deepStrictEqual(v.faltando, []);
  assert.match(v.texto, /for 10, Des 18, con 16, Int 20/);
});

test('nenhuma ficha dos três números fica sem PV', { skip: semAcervo && 'acervo local ausente' }, () => {
  for (const [numero, dados] of [[207, db207], [157, db157], [201, db201]]) {
    if (!dados) continue;
    const semPv = dados.fichas.filter((f) => f.faltando.includes('PV')).map((f) => `${numero}:${f.nome}`);
    assert.deepStrictEqual(semPv, [], `fichas sem PV: ${semPv.join(', ')}`);
  }
});
