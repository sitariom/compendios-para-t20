const test = require('node:test');
const assert = require('node:assert/strict');

const { argumentosDeItem, lerCritico, numeroEspacos, descricaoComFonte } = require('./autorar-itens');

const MATERIAL = { id: 'PUB-TESTE', titulo: 'Livro de Teste' };
const ARMA = {
  pagina: 220,
  nome: 'Bastão lúdico',
  categoria: 'Corpo a Corpo — Leves',
  preco: 5,
  dano: '1d6',
  critico: 'x2',
  alcance: '—',
  tipoDano: 'Impacto',
  espacos: '1',
  protecao: null,
  penalidade: 0,
  tipo: 'arma'
};
const ESCUDO = {
  pagina: 226,
  nome: 'Escudo de vime',
  categoria: 'Escudos',
  preco: 15,
  dano: null,
  protecao: '+2',
  penalidade: -2,
  espacos: '2',
  tipo: 'equipamento'
};

test('arma vira buildWeaponItem com dano, crítico e tipo de dano normalizado', () => {
  const { arma, args } = argumentosDeItem(ARMA, MATERIAL);
  assert.equal(arma, true);
  assert.equal(args.dano, '1d6');
  assert.equal(args.tipoDano, 'impacto');
  assert.equal(args.criticoMargem, 20);
  assert.equal(args.criticoMultiplicador, 2);
  assert.equal(args.alcance, '');
  assert.equal(args.preco, 5);
});

test('escudo vira buildArmorItem com defesa, penalidade e isShield', () => {
  const { arma, args } = argumentosDeItem(ESCUDO, MATERIAL);
  assert.equal(arma, false);
  assert.equal(args.isShield, true);
  assert.equal(args.defesa, 2);
  assert.equal(args.penalidade, -2);
  assert.equal(args.espacos, 2);
  assert.equal(args.preco, 15);
});

test('crítico aceita margem, multiplicador e os dois juntos', () => {
  assert.deepEqual(lerCritico('x3'), { criticoMargem: 20, criticoMultiplicador: 3 });
  assert.deepEqual(lerCritico('19'), { criticoMargem: 19, criticoMultiplicador: 2 });
  assert.deepEqual(lerCritico('19/x2'), { criticoMargem: 19, criticoMultiplicador: 2 });
  assert.deepEqual(lerCritico(''), { criticoMargem: 20, criticoMultiplicador: 2 });
});

test('espaços aceitam fração com vírgula', () => {
  assert.equal(numeroEspacos('0,5'), 0.5);
  assert.equal(numeroEspacos('2'), 2);
  assert.equal(numeroEspacos(''), 1);
});

test('descrição sempre cita a fonte e a página', () => {
  const html = descricaoComFonte(ARMA, MATERIAL);
  assert.match(html, /Fonte:/);
  assert.match(html, /Livro de Teste/);
  assert.match(html, /p\. 220/);
  assert.match(html, /Preço T\$ 5/);
});
