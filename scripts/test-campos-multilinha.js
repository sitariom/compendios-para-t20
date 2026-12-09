#!/usr/bin/env node
/**
 * Testes das duas correções que a Dragon Brasil #207 revelou no recorte de ficha:
 *
 *  1. `campoDeVariasLinhas` — tesouro/ataque/sentidos/deslocamento quebram linha no meio;
 *  2. `reparar-atores-campos` — ator já criado mantém ND velho porque `rodar-atores` só cria.
 */

const test = require('node:test');
const assert = require('node:assert');

const { extrairBloco } = require('./lib/statblock-parser');
const { diferencas, ndLimpo, nivelNumerico, sentidosLimpos } = require('./reparar-atores-campos');

/** Ficha do Arrax como o extrator entrega: nome, tipo e ND vêm em campos separados. */
const FICHA_ARRAX = {
  pagina: 37,
  nome: 'Arrax',
  tipo_linha: 'Monstro (dragão) Grande',
  nd: 'ND 6',
  texto: [
    'Monstro (dragão) Grande',
    'InIcIatIva +11, PercePção +9, faro, visão no ',
    'escuro',
    'Defesa 27, fort +18, ref +12, von +6, fortificação 25%, imunidade a fogo',
    'Pontos De vIDa 240',
    'Deslocamento 12m (8q), voo 24m (16q)',
    'corPo a corPo Mordida x2 +20 (2d6+10, 19) e ',
    'cauda +20 (1d12+5, 19).',
    'soPro (PaDrão) Todas as criaturas em um cone de 12m sofrem 5d12 pontos de dano de fogo.',
    'For 8, Des 6, Con 7, Int –4, Sab 4, Car 5',
    'tesouro 2 peças de osso de dragão (CD 21 ',
    'para extrair, cada peça equivale a um couro ',
    'de dragão, Tormenta20, p. 312).'
  ].join('\n')
};

function textoDoBloco(ficha) {
  const tipoJaNoTexto = String(ficha.texto || '').startsWith(String(ficha.tipo_linha || '\u0000'));
  return [ficha.nome, tipoJaNoTexto ? null : ficha.tipo_linha, ficha.texto, ficha.nd].filter(Boolean).join('\n');
}

test('ataque quebrado em duas linhas é lido inteiro', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_ARRAX), 37);
  assert.strictEqual(bloco.ataquescac, 'Mordida x2 +20 (2d6+10, 19) e cauda +20 (1d12+5, 19).');
});

test('tesouro quebrado em três linhas não para no parêntese', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_ARRAX), 37);
  assert.match(bloco.tesouro, /\(CD 21 para extrair/);
  assert.match(bloco.tesouro, /p\. 312\)\.$/);
});

test('sentidos quebrados viram uma linha só', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_ARRAX), 37);
  assert.strictEqual(bloco.sentidos, 'faro, visão no escuro');
});

test('deslocamento não engole o ataque seguinte', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_ARRAX), 37);
  assert.strictEqual(bloco.deslocamento, '12m (8q), voo 24m (16q)');
});

test('ND de ficha vem do título, não do vizinho de baixo', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_ARRAX), 37);
  assert.strictEqual(bloco.nd, 6);
  assert.strictEqual(ndLimpo(FICHA_ARRAX), '6');
});

test('ND fracionário é preservado como texto', () => {
  assert.strictEqual(ndLimpo({ nd: 'ND 1/2' }), '1/2');
  assert.strictEqual(nivelNumerico('1/2'), 1);
});

test('reparo lista o ND errado e o tesouro cortado do ator antigo', () => {
  const ator = {
    system: {
      attributes: { nd: 14, nivel: { value: 14 }, sentidos: { value: [], custom: 'faro, visão no escuro' } },
      detalhes: { tesouro: '2 peças de osso de dragão (CD 21', ataquescac: 'Mordida x2 +20 (2d6+10, 19) e', ataquesad: '', movimento: '12m (8q), voo 24m (16q)' }
    }
  };
  const bloco = extrairBloco(textoDoBloco(FICHA_ARRAX), 37);
  const lista = diferencas(ator, bloco, FICHA_ARRAX);
  const campos = lista.map((d) => d.campo).sort();
  assert.deepStrictEqual(campos, ['ataquescac', 'nd', 'nivel', 'tesouro']);
  assert.strictEqual(lista.find((d) => d.campo === 'nd').para, '6');
});

test('reparo não apaga campo que o recorte não trouxe', () => {
  const ator = {
    system: {
      attributes: { nd: '1/2', nivel: { value: 1 }, sentidos: { value: [], custom: 'faro, visão na penumbra' } },
      detalhes: { tesouro: 'Nenhum', ataquescac: 'Mordida +8 (1d4+6).', ataquesad: '', movimento: '9m (6q)' }
    }
  };
  const bloco = { sentidos: '', tesouro: 'Nenhum', ataquescac: 'Mordida +8 (1d4+6).', ataquesad: '', deslocamento: '9m (6q)' };
  const lista = diferencas(ator, bloco, { nd: 'ND 1/2' });
  assert.deepStrictEqual(lista, []);
});

test('reparo não troca valor completo por prefixo truncado', () => {
  const ator = {
    system: {
      attributes: { nd: 6, nivel: { value: 6 }, sentidos: { value: [], custom: 'faro, visão no escuro' } },
      detalhes: { tesouro: 'Nenhum', ataquescac: 'Mordida x2 +20 (2d6+10, 19) e cauda +20.', ataquesad: '', movimento: '12m (8q)' }
    }
  };
  const bloco = { sentidos: 'faro, visão no', tesouro: 'Nenhum', ataquescac: 'Mordida x2 +20 (2d6+10, 19) e cauda +20.', ataquesad: '', deslocamento: '12m (8q)' };
  const lista = diferencas(ator, bloco, { nd: 'ND 6' });
  assert.deepStrictEqual(lista, []);
});

/**
 * DB-0203 p.80: a ficha do `Mineiro Meio-Orc` continua no cabeçalho da `Carruagem de Comando
 * Danificada`. Sem cortar na segunda ficha, o parser lia o tipo do vizinho e batizava o ator
 * de "Comando Danificada" com a Defesa e os PV da carruagem.
 */
const FICHA_COM_VIZINHA = {
  pagina: 80,
  nome: 'Mineiro Meio-Orc',
  tipo_linha: 'Humanoide (meio-orc) Médio',
  nd: 'ND 2',
  texto: [
    'Humanoide (meio-orc) Médio ',
    'InIcIatIva +2, PercePção +1 (+3 em subterrâneo), ',
    'visão no escuro',
    'Defesa 10, fort +2, ref +0, von –1',
    'Pontos De vIDa 5',
    'Deslocamento 9m (6q) ',
    'corPo a corPo Arma +7 (1d6+3, x4).',
    'For 3, Des 0, Con 2, Int 0, Sab 1, Car 0',
    'equIPamento Picareta tesouro Nenhum.',
    'Carruagem de ',
    'Comando Danificada',
    'ND 2',
    'Construto Enorme ',
    'InIcIatIva +6, PercePção +4, visão no escuro',
    'Defesa 17, fort +11, ref +7, von +2',
    'Pontos De vIDa 99'
  ].join('\n')
};

test('ficha que continua no cabeçalho da vizinha para no primeiro bloco', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_COM_VIZINHA), 80, 2);
  assert.ok(bloco, 'o bloco do primeiro ator precisa fechar');
  assert.equal(bloco.nome, 'Mineiro Meio-Orc');
  assert.equal(bloco.defesa, 10);
  assert.equal(bloco.pv, 5);
  assert.equal(bloco.tipo, 'hum');
});

test('resistência com travessão (Von –1) é lida como número', () => {
  const bloco = extrairBloco(textoDoBloco(FICHA_COM_VIZINHA), 80, 2);
  assert.ok(bloco);
  assert.equal(bloco.defesa, 10);
});

test('sentidos não engole a linha da Defesa e dos PV', () => {
  const sujo = 'visão no escuro defesa 15, fOrt +5, ref +10, vOn +1 pOntOs de vida 9';
  assert.equal(sentidosLimpos(sujo), 'visão no escuro');
});

test('sentidos sem linha de ficha fica intacto', () => {
  assert.equal(sentidosLimpos('faro, visão na penumbra'), 'faro, visão na penumbra');
  assert.equal(sentidosLimpos(''), '');
});

test('sentidos que só tem lixo de ficha vira vazio, não texto inventado', () => {
  assert.equal(sentidosLimpos('defesa 16, fOrt +11, ref +5'), '');
});
