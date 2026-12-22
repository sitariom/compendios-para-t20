'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildWeaponAttack, buildNpcActor } = require('./create-entry');
const { validateSpec } = require('./lib/v3-pack-writer');

test('buildWeaponAttack aplica bonusDano, skill, extraDano, criticoM, criticoX e ataques', () => {
  const garras = buildWeaponAttack({
    name: 'Garras',
    proposito: 'corpo-a-corpo',
    ataque: 10,
    skill: 'luta',
    dano: '1d8',
    bonusDano: 4,
    tipoDano: 'corte',
    ataques: 2
  });
  assert.equal(garras.system.dano, '1d8+4');
  assert.equal(garras.system.ataques, 2);
  assert.equal(garras.system.rolls[0].parts[1][0], 'luta');
  assert.equal(garras.system.rolls[1].parts[0][0], '1d8+4');

  const pancada = buildWeaponAttack({
    name: 'Pancada',
    proposito: 'corpo-a-corpo',
    skill: 'luta',
    dano: '2d8',
    bonusDano: 4,
    tipoDano: 'impacto',
    extraDano: [{ formula: '1d6', tipo: 'eletricidade' }],
    criticoM: 19,
    criticoX: 3
  });
  assert.equal(pancada.system.criticoM, 19);
  assert.equal(pancada.system.criticoX, 3);
  assert.equal(pancada.system.rolls.length, 3);
  assert.deepEqual(pancada.system.rolls[2].parts[0], ['1d6', 'eletricidade', '']);

  const arco = buildWeaponAttack({
    name: 'Arco Longo Pungente',
    proposito: 'disparo',
    alcance: 'medium',
    skill: 'pont',
    dano: '1d8',
    bonusDano: 9,
    tipoDano: 'perfuracao',
    criticoX: 3
  });
  assert.equal(arco.system.rolls[0].parts[1][0], 'pont');
  assert.equal(arco.system.rolls[1].parts[0][0], '1d8+9');
  assert.equal(arco.system.criticoX, 3);
});

test('validateSpec exige perícia de ataque treinada no ator NPC', () => {
  const actor = buildNpcActor({
    name: 'Teste Sem Luta',
    nd: '2',
    atributos: { for: 3, des: 1, con: 2, int: 0, sab: 0, car: 0 },
    attributes: { pv: { value: 20, max: 20 }, pm: { value: 0, max: 0 }, defesa: { value: 15 } },
    pericias: { inic: 3, perc: 2 },
    tokenTexture: 'modules/compendios-para-t20/assets/tokens/nerites.png',
    img: 'modules/compendios-para-t20/assets/tokens/nerites.png',
    biography: '<blockquote style="border-left:5px solid #800000">"x"<br /><span>— Teste Sem Luta</span></blockquote><blockquote style="border-left:5px solid #006400">"y"<br /><span>— Grunk Ferroforja, Goblin Escriba</span></blockquote><p style="font-family:Arial">Fonte: Teste</p>',
    items: [buildWeaponAttack({ name: 'Garra', skill: 'luta', dano: '1d6', bonusDano: 2 })]
  });
  const errors = validateSpec({
    id: 'TEST',
    packPrefix: 'test',
    basePath: 'packs/test',
    actors: [actor]
  });
  assert.ok(errors.some((e) => /não marcada como treinada/i.test(e)), `esperava erro de perícia não treinada, obteve: ${errors.join('; ')}`);
});

test('chatFlavor usa fala/onomatopeia sem ponto duplicado e requireImmersiveFlavor valida', () => {
  const { buildSpellItem, buildSpecialPower } = require('./create-entry');
  const w = buildWeaponAttack({
    name: 'Socão',
    skill: 'luta',
    dano: '1d4',
    bonusDano: 2,
    flavorPhrase: 'Devolve o ouro ou engole os dentes!',
    flavorAction: 'O minotauro desfere um cruzado pesado.',
    description: '<p>Corpo a Corpo: Socão +7 (1d4+2).</p>'
  });
  assert.ok(w.system.chatFlavor.includes('Devolve o ouro'));
  assert.ok(!w.system.chatFlavor.includes('</p>. '));

  const p = buildSpecialPower({
    name: 'Sopro do Mar',
    flavorPhrase: 'Fwooooosh!',
    flavorAction: 'Nerites sopra vento congelante.'
  });
  assert.ok(p.system.chatFlavor.includes('Fwooooosh!'));

  const s = buildSpellItem({
    name: 'Explosão de Chamas',
    circulo: 1,
    tipo: 'arc',
    escola: 'evo',
    flavorPhrase: 'Virem cinzas!',
    flavorAction: 'Um cone de fogo varre o chão.'
  });
  assert.ok(s.system.chatFlavor.includes('Virem cinzas!'));
  assert.ok(s.system.chatFlavor.includes('1º Círculo'));
});
