const test = require('node:test');
const assert = require('node:assert/strict');

const { extrairBloco } = require('./lib/statblock-parser');

// Calibração real: o Bestiário do Folclore abreviar a resistência como `For` em vez de `Fort`.
const FOLCLORE = `Abati Caçador
Humanoide (abati) Médio (lacaio)
Defesa 15, For +3, Ref +5, Von +0, imune a condição cego
Pontos de Vida 9
Deslocamento 6m (4q), natação 12m (8q)
Corpo a Corpo Garras +7 (2d6+2 corte) ou lança +7 (2d6+2 perfuração).
For 2, Des 3, Con 2, Int 1, Sab 0, Car 0
ND 1/2`;

// Calibração real: a Dragon Brasil usa travessão (U+2013) no atributo negativo — "Int –4".
const DRAGAO_BRASIL = `Arrax
Monstro (dragão) Grande
InIcIatIva +11, PercePção +9, faro, visão no escuro
Defesa 27, fort +18, ref +12, von +6, redução de dano 10
Pontos de Vida 380
Deslocamento 15m (10q)
For 8, Des 6, Con 7, Int –4, Sab 4, Car 5
ND 14`;

test('linha de resistência aceita `For` além de `Fort` (Bestiário do Folclore)', () => {
  const bloco = extrairBloco(FOLCLORE, 9);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.nome, 'Abati Caçador');
  assert.equal(bloco.defesa, 15);
  assert.equal(bloco.pv, 9);
  assert.equal(bloco.atributos.for, 2);
});

test('atributo negativo com travessão U+2013 é lido como número', () => {
  const bloco = extrairBloco(DRAGAO_BRASIL, 37);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.nome, 'Arrax');
  assert.equal(bloco.atributos.int, -4, 'Int –4 é -4, não ausente');
  assert.equal(bloco.atributos.for, 8);
});

test('bloco sem ND continua recusado (nada é inferido)', () => {
  const semNd = DRAGAO_BRASIL.replace('ND 14', '');
  assert.equal(extrairBloco(semNd, 37), null);
});

// Calibração real: as Breves Jornadas (DB-0191/0218/0225) separam a Defesa das resistências
// com PONTO E VÍRGULA — "Defesa 15; Fort +4, Ref +8, Von +1". O parser exigia vírgula e
// recusava a ficha inteira: 14 edições ficaram sem ator e a ausência foi lida como "não é T20".
const BREVES_JORNADAS = `Magatixa
Monstro 2, Minúsculo
Defesa 15; Fort +4, Ref +8, Von +1
Pontos de Vida 22
For 8, Des 20, Con 12, Int 14, Sab 10, Car 12
ND 1/2`;

test('Defesa separada por ponto e vírgula é aceita (Breves Jornadas)', () => {
  const bloco = extrairBloco(BREVES_JORNADAS, 35);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.nome, 'Magatixa');
  assert.equal(bloco.defesa, 15);
  assert.equal(bloco.pv, 22);
  assert.equal(bloco.atributos.des, 20);
});

test('tamanho Minúsculo é lido como `min`, não como Médio por omissão', () => {
  const bloco = extrairBloco(BREVES_JORNADAS, 35);
  assert.equal(bloco.tamanho, 'min');
});

test('tamanhos além de Médio: Miúdo continua `min` e Imenso vira `enor`', () => {
  const miudo = extrairBloco(BREVES_JORNADAS.replace('Minúsculo', 'Miúdo'), 35);
  assert.ok(miudo, 'Miúdo continua aceito');
  assert.equal(miudo.tamanho, 'min');
  const imenso = extrairBloco(BREVES_JORNADAS.replace('Minúsculo', 'Imenso'), 35);
  assert.ok(imenso, 'Imenso aceito');
  assert.equal(imenso.tamanho, 'enor');
});

// Calibração real: o colosso não tem Inteligência e a ficha imprime `Int —`. Exigir dígito
// derrubava a linha dos seis atributos — 35 fichas de Ameaças de Arton nasciam incompletas.
const SEM_INTELIGENCIA = `Colosso Supremo
Construto 20, Colossal
Defesa 46, Fort +31, Ref +19, Von +20
Pontos de Vida 675
For 40, Des 8, Con 30, Int —, Sab 10, Car 1
ND 14`;

test('atributo impresso como travessão (`Int —`) vale 0 e fica declarado', () => {
  const bloco = extrairBloco(SEM_INTELIGENCIA, 39);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.atributos.int, 0);
  assert.deepStrictEqual(bloco.atributosTravessao, ['int'], 'o zero é impresso, não medido');
  assert.equal(bloco.tamanho, 'col');
});

test('ficha sem travessão não declara travessão', () => {
  const bloco = extrairBloco(SEM_INTELIGENCIA.replace('Int —', 'Int 2'), 39);
  assert.deepStrictEqual(bloco.atributosTravessao, []);
  assert.equal(bloco.atributos.int, 2);
});

// Calibração real: DB-0178 imprime o tipo como `raça tamanho`, sem nível e sem vírgula
// ("Minotauro Médio", "Elfo Médio"). Sem essa terceira forma, 3 páginas com marcador de ator
// ficavam sem nenhuma ficha.
const RACA_TAMANHO = `Soldado Minotauro
Minotauro Médio
Defesa 16, Fort +5, Ref +2, Von +0
Pontos de Vida 8
For 17, Des 12, Con 14, Int 9, Sab 8, Car 9
ND 1/3`;

test('tipo `raça tamanho` (sem nível, sem vírgula) é aceito', () => {
  const bloco = extrairBloco(RACA_TAMANHO, 31);
  assert.ok(bloco, 'bloco fechado');
  assert.equal(bloco.nome, 'Soldado Minotauro');
  assert.equal(bloco.tamanho, 'med');
  assert.equal(bloco.defesa, 16);
});
