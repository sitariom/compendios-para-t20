'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildNpcActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildCanonicalBiography
} = require('./create-entry');
const { validateSpec, detId } = require('./lib/v3-pack-writer');

const TOK = 'modules/compendios-para-t20/assets/tokens/nerites.png';
const LONG_LORE = 'é uma guerreira antiga dos mares do sul que abandonou seu posto quando a coroa caiu em mãos corruptas. Desde então patrulha as ruínas submersas protegendo relíquias perdidas de Oceano e guiando devotos leais por entre as marés traiçoeiras.';

function makeValidNpc(overrides = {}) {
  return buildNpcActor({
    name: 'Guardiã Teste',
    nd: '1/2',
    atributos: { for: 2, des: 2, con: 2, int: 0, sab: 1, car: 0 },
    attributes: { pv: { value: 20, max: 20 }, pm: { value: 10, max: 10 }, defesa: { value: 16 } },
    pericias: { luta: 7, inic: 4, perc: 3, fort: 4, refl: 4, vont: 3 },
    tokenTexture: TOK,
    img: TOK,
    biography: buildCanonicalBiography({
      nome: 'Guardiã Teste',
      citacao: 'Nenhum intruso cruza esta soleira!',
      citacaoAutor: 'Guardiã Teste',
      observador: 'Anotei cada passo dela entre as pedras molhadas e o cheiro forte de salitre que anunciava sua presença antes do combate.',
      observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
      descricao: LONG_LORE,
      fonte: 'Teste, p. 1'
    }),
    items: [
      buildWeaponAttack({
        name: 'Tridente',
        skill: 'luta',
        dano: '1d8',
        bonusDano: 2,
        tipoDano: 'perfuracao',
        flavorPhrase: 'Pelas ondas!',
        flavorAction: 'A guardiã avança com um giro preciso.'
      }),
      buildSpecialPower({
        name: 'Grito das Marés',
        execucao: 'action',
        flavorPhrase: 'Recuem, invasores!',
        flavorAction: 'A voz ecoa entre os pilares submersos.'
      }),
      buildSpellItem({
        name: 'Escudo da Fé',
        circulo: 1,
        tipo: 'div',
        escola: 'abj',
        flavorPhrase: 'Oceano me protege!',
        flavorAction: 'Um brilho azulado envolve a guerreira.'
      })
    ],
    ...overrides
  });
}

test('v3-pack-writer exige chatFlavor imersivo e biografia >= 180 chars por padrão', () => {
  const okActor = makeValidNpc();
  okActor.actorDoc._id = detId('TEST:actor:Guardiã Teste');
  assert.deepEqual(
    validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', actors: [okActor] }),
    []
  );

  // Sem fala em chatFlavor
  const badFlavor = makeValidNpc({
    items: [buildWeaponAttack({ name: 'Tridente', skill: 'luta', dano: '1d8', bonusDano: 2 })]
  });
  badFlavor.actorDoc._id = detId('TEST:actor:BadFlavor');
  const errFlavor = validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', actors: [badFlavor] });
  assert.ok(errFlavor.some((e) => /chatFlavor/i.test(e)), `esperava erro de chatFlavor, obteve: ${errFlavor.join('; ')}`);

  // Eco do nome do item
  const echoFlavor = makeValidNpc({
    items: [buildWeaponAttack({ name: 'Tridente', skill: 'luta', dano: '1d8', bonusDano: 2, flavorPhrase: 'Tridente!' })]
  });
  echoFlavor.actorDoc._id = detId('TEST:actor:Echo');
  const errEcho = validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', actors: [echoFlavor] });
  assert.ok(errEcho.some((e) => /repetir apenas o nome/i.test(e)), `esperava erro de eco, obteve: ${errEcho.join('; ')}`);

  // Biografia curta demais
  const shortBio = makeValidNpc({
    biography: buildCanonicalBiography({
      nome: 'Guardiã Teste',
      citacao: 'Nenhum intruso!',
      citacaoAutor: 'Guardiã Teste',
      observador: 'Anotei cada passo dela entre as pedras molhadas e o cheiro forte de salitre que anunciava sua presença antes do combate.',
      observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
      descricao: 'Usa tridente e armadura.',
      fonte: 'Teste, p. 1'
    })
  });
  shortBio.actorDoc._id = detId('TEST:actor:ShortBio');
  const errBio = validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', actors: [shortBio] });
  assert.ok(errBio.some((e) => /biografia muito curta/i.test(e)), `esperava erro de bio curta, obteve: ${errBio.join('; ')}`);
});

test('detId é estável e buildCanonicalBiography suporta múltiplos parágrafos', () => {
  assert.equal(detId('PUB-X:actor:Nerites'), detId('PUB-X:actor:Nerites'));
  assert.match(detId('PUB-X:actor:Nerites'), /^[a-zA-Z0-9]{16}$/);
  const bio = buildCanonicalBiography({
    nome: 'Nerites',
    citacao: 'Fala!',
    citacaoAutor: 'Nerites',
    observador: 'Texto de campo longo o suficiente para cumprir o mínimo de oitenta caracteres do contrato canônico.',
    observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
    descricao: 'Primeiro parágrafo.\n\nSegundo parágrafo.',
    fonte: 'Fonte, p. 1'
  });
  assert.ok(bio.includes('Primeiro parágrafo.</p><p'));
  assert.ok(bio.includes('Segundo parágrafo.</p>'));
});

test('Gate D5 detecta tipo incompatível em @UUID de diário não-legado', async () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { ClassicLevel } = require('classic-level');
  const { checkV3JournalUuidLinks } = require('./validate-spec-conformance');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-d5-'));
  try {
    const jRel = 'packs/publicacoes/teste/pub-teste-diarios';
    const aRel = 'packs/publicacoes/teste/pub-teste-ameacas';
    fs.mkdirSync(path.join(tmp, jRel), { recursive: true });
    fs.mkdirSync(path.join(tmp, aRel), { recursive: true });

    const targetId = detId('TESTE:actor:Alvo');
    const jId = detId('TESTE:journal:Diario');
    const pId = detId('TESTE:journal:Diario:page:P1');

    const aDb = new ClassicLevel(path.join(tmp, aRel), { valueEncoding: 'json' });
    await aDb.open();
    await aDb.put(`!actors!${targetId}`, { _id: targetId, name: 'Alvo', type: 'npc' });
    await aDb.close();

    const jDb = new ClassicLevel(path.join(tmp, jRel), { valueEncoding: 'json' });
    await jDb.open();
    await jDb.put(`!journal.pages!${jId}.${pId}`, {
      _id: pId,
      name: 'P1',
      text: { content: `@UUID[Compendium.compendios-para-t20.pub-teste-ameacas.Item.${targetId}]{Errado}` }
    });
    await jDb.close();

    const modJson = {
      packs: [
        { name: 'pub-teste-ameacas', type: 'Actor', path: aRel },
        { name: 'pub-teste-diarios', type: 'JournalEntry', path: jRel }
      ]
    };
    const res = await checkV3JournalUuidLinks(modJson, { wantedMaterial: 'PUB-TESTE', rootDir: tmp });
    assert.equal(res.journalPacks, 1);
    assert.equal(res.checkedLinks, 1);
    assert.equal(res.errors, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
