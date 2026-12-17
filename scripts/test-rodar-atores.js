#!/usr/bin/env node
/**
 * Contrato do runner da onda de atores.
 *
 * Três invariantes que custaram defeito de verdade:
 *  1. `buildNpcActor` devolve `{ actorDoc, embeddedDocs }` — tratar como documento simples grava
 *     tudo em `!actors!undefined` e um ator sobrescreve o outro;
 *  2. documento sem pasta no pack novo — `buildNpcActor` aponta para a pasta "Dragão Brasil" de
 *     `Ameacas_T20`, que não existe no pack do material, e o audit conta cada um como pasta órfã;
 *  3. sem arte específica no acervo o documento assume `arte_pendente` e fica com placeholder —
 *     nunca com o fallback genérico (colosso para toda ameaça, lynel para toda criatura).
 */

const test = require('node:test');
const assert = require('node:assert');

const { ndLimpo, atorDoBloco, biografiaComFonte } = require('./rodar-atores');

const material = { id: 'PUB-TESTE', titulo: 'Livro de Teste', serie: 'Tormenta 20 — Livros & Aventuras' };

const bloco = {
  nome: 'Criatura Inédita',
  tipo: 'mon',
  tipoPalavra: 'Monstro',
  subtipo: 'teste',
  tamanho: 'med',
  defesa: 20,
  pv: 120,
  pm: 0,
  nd: 5,
  deslocamento: '9m (6q)',
  sentidos: 'visão no escuro',
  tesouro: 'Nenhum',
  atributos: { for: 2, des: 2, con: 2, int: 0, sab: 1, car: 0 },
  ataquescac: 'Mordida +10 (1d8+5)',
  ataquesad: '',
  pericias: { Atletismo: 10 },
  habilidades: [{ nome: 'Faro', execucao: 'passiva', descricao: 'Sente cheiro de sangue.' }]
};

const ficha = { pagina: 42, nome: 'Criatura Inédita', tipo_linha: 'Monstro (teste) Médio', nd: 'ND 5' };

test('ndLimpo extrai a fração do rótulo da ficha', () => {
  assert.equal(ndLimpo({ nd: 'ND 1/2' }), '1/2');
  assert.equal(ndLimpo({ nd: 'ND 14' }), '14');
  assert.equal(ndLimpo({ nd: 'sem rótulo' }), null);
});

test('ator nasce sem pasta e com a página de origem', () => {
  const { actorDoc } = atorDoBloco(bloco, ficha, material);
  assert.equal(actorDoc.folder, null);
  assert.equal(actorDoc.name, 'Criatura Inédita');
  assert.equal(actorDoc.system.attributes.pv.value, 120);
  assert.equal(actorDoc.system.attributes.defesa.value, 20);
  assert.equal(actorDoc.flags.compendios.pagina_origem, 42);
});

test('sem arte específica: usa token 2MTT PNG válido + ícone verificado + arte_pendente declarada', () => {
  const { actorDoc } = atorDoBloco(bloco, ficha, material);
  assert.ok(!String(actorDoc.img).includes('mystery-man'));
  assert.ok(String(actorDoc.prototypeToken.texture.src).endsWith('.png'));
  assert.ok(!String(actorDoc.prototypeToken.texture.src).includes('mystery-man'));
  assert.ok(!String(actorDoc.prototypeToken.texture.src).includes('lynel.png'));
  assert.ok(actorDoc.flags.compendios.arte_pendente, 'deve declarar arte_pendente');
});

test('biografia canônica duas vozes inclui citações e Fonte com página', () => {
  const { actorDoc } = atorDoBloco(bloco, { ...ficha, texto: 'Criatura predadora das cavernas profundas.' }, material);
  const bio = actorDoc.system.detalhes.biography.value;
  assert.match(bio, /border-left:5px solid #800000/);
  assert.match(bio, /border-left:5px solid #006400/);
  assert.match(bio, /Grunk Ferroforja, Goblin Escriba/);
  assert.match(bio, /Fonte: Livro de Teste, p\. 42\./);
});

test('habilidade impressa é preservada, não virou efeito inventado', () => {
  const { actorDoc } = atorDoBloco(bloco, ficha, material);
  const impressas = actorDoc.flags.compendios.habilidades_impressas;
  assert.equal(impressas.length, 1);
  assert.equal(impressas[0].nome, 'Faro');
  assert.deepEqual(actorDoc.flags.compendios.pericias_impressas, { Atletismo: 10 });
});

test('biografia carrega a fonte com a página', () => {
  const bio = biografiaComFonte(material, 42);
  assert.match(bio, /Fonte:<\/strong> Livro de Teste, p\. 42/);
});
