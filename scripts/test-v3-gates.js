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
    source: 'Teste, p. 1',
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
  okActor.actorDoc.system.detalhes.source = 'Teste, p. 1';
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

test('Gate D6 valida ActiveEffect.origin como UUID canônico de Item e Actor.Item', () => {
  const { checkV3ActiveEffectOrigins } = require('./validate-spec-conformance');
  const aId = detId('T:actor:A');
  const iId = detId('T:item:I');
  const eId1 = detId('T:eff:1');
  const eId2 = detId('T:eff:2');
  const eId3 = detId('T:eff:3');
  const eId4 = detId('T:eff:4');

  const okDocs = [
    { key: `!items.effects!${iId}.${eId1}`, doc: { _id: eId1, origin: `Item.${iId}` } },
    { key: `!actors.items.effects!${aId}.${iId}.${eId2}`, doc: { _id: eId2, origin: `Actor.${aId}.Item.${iId}` } }
  ];
  assert.deepEqual(checkV3ActiveEffectOrigins('TEST', 'pack-ok', okDocs), { checked: 2, bad: 0 });

  const badDocs = [
    { key: `!items.effects!${iId}.${eId3}`, doc: { _id: eId3, origin: 'Item.STALEID000000000' } },
    { key: `!actors.items.effects!${aId}.${iId}.${eId4}`, doc: { _id: eId4, origin: 'Nome Livre' } }
  ];
  const badRes = checkV3ActiveEffectOrigins('TEST', 'pack-bad', badDocs);
  assert.equal(badRes.checked, 2);
  assert.equal(badRes.bad, 2);
});

test('Gate D7 detecta defeitos em efeitos onuse de magias standalone', () => {
  const { checkV3SpellOnUse } = require('./validate-spec-conformance');
  const spId = detId('T:magia:Ok');
  const efOk = detId('T:magia:Ok:eff:1');
  const okDocs = [
    { key: `!items!${spId}`, doc: { _id: spId, name: 'Magia Ok', type: 'magia', system: { aprimoramentos: [{ custo: 0, descricao: 'Truque' }] } } },
    {
      key: `!items.effects!${spId}.${efOk}`,
      doc: {
        _id: efOk,
        name: 'Truque',
        system: { onuse: true },
        flags: { tormenta20: { onuse: true, custo: '0' } },
        changes: [{ key: 'duracao', mode: 5, value: 'instantânea', priority: 0 }]
      }
    }
  ];
  assert.equal(checkV3SpellOnUse('TEST', 'magias-ok', okDocs).bad, 0);

  const spBad = detId('T:magia:Bad');
  const efBad = detId('T:magia:Bad:eff:1');
  const badDocs = [
    { key: `!items!${spBad}`, doc: { _id: spBad, name: 'Magia Ruim', type: 'magia', system: { aprimoramentos: [{ custo: 0 }, { custo: 2 }] } } },
    {
      key: `!items.effects!${spBad}.${efBad}`,
      doc: {
        _id: efBad,
        name: 'Apr Bad',
        system: { onuse: false },
        flags: { tormenta20: { onuse: true, custo: '' } },
        changes: [
          { key: 'system.attibutes.movement.walk', mode: 5, value: '15' },
          { key: 'resistência', mode: 5, value: 'Vontade anula' },
          { key: 'duracao', mode: 5, value: 'in' },
          { key: 'execucao', mode: 5, value: '' },
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '0' }
        ]
      }
    }
  ];
  // 1 (onuse<apr) + 1 (sys!=flag) + 1 (custo vazio) + 5 (changes ruins) = 8 falhas
  assert.equal(checkV3SpellOnUse('TEST', 'magias-bad', badDocs).bad, 8);
});

test('Gate D8 valida taxonomia de poderes e subtipos de geral', () => {
  const { checkV3PowerTaxonomy } = require('./validate-spec-conformance');
  const p1 = detId('T:poder:1');
  const p2 = detId('T:poder:2');
  const p3 = detId('T:poder:3');
  const p4 = detId('T:poder:4');
  const okDocs = [
    { key: `!items!${p1}`, doc: { _id: p1, name: 'Racial', type: 'poder', system: { tipo: 'racial', subtipo: 'elfo' } } },
    { key: `!items!${p2}`, doc: { _id: p2, name: 'Geral', type: 'poder', system: { tipo: 'geral', subtipo: 'combate' } } },
    { key: `!items!${p3}`, doc: { _id: p3, name: 'Condição', type: 'poder', system: { tipo: 'geral', subtipo: 'geral' } } }
  ];
  assert.equal(checkV3PowerTaxonomy('TEST', 'poderes-ok', okDocs).bad, 0);

  const badDocs = [
    { key: `!items!${p4}`, doc: { _id: p4, name: 'Invalido', type: 'poder', system: { tipo: 'poder', subtipo: '' } } },
    { key: `!items!${p1}`, doc: { _id: p1, name: 'SubRuim', type: 'poder', system: { tipo: 'geral', subtipo: 'inventado' } } }
  ];
  assert.equal(checkV3PowerTaxonomy('TEST', 'poderes-bad', badDocs).bad, 2);
});

test('Pastas !folders! determinísticas de PUB-LIVRO-BASICO separam Condições/Doenças e Círculo/Escola', async () => {
  const path = require('node:path');
  const fs = require('node:fs');
  const { withReadOnlyPack } = require('./pack-discovery');
  const podDir = path.resolve('packs/publicacoes/livro-basico/pub-livro-base-poderes');
  const magDir = path.resolve('packs/publicacoes/livro-basico/pub-livro-base-magias');
  if (!fs.existsSync(path.join(podDir, 'CURRENT')) || !fs.existsSync(path.join(magDir, 'CURRENT'))) return;

  const podFolders = [];
  await withReadOnlyPack(podDir, async (db) => {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!folders!')) podFolders.push(JSON.parse(v));
    }
  });
  assert.equal(podFolders.length, 51); // 47 + 4 pastas de Devoções (Maiores/Crenças/Obrigações)
  const condF = podFolders.find((f) => f.name === 'Condições');
  const doenF = podFolders.find((f) => f.name === 'Doenças');
  const origF = podFolders.find((f) => f.name === 'Origens');
  const pOrigF = podFolders.find((f) => f.name === 'Origem');
  assert.ok(condF && doenF && condF._id !== doenF._id, 'Condições e Doenças devem estar em pastas separadas');
  assert.ok(origF && pOrigF && origF._id !== pOrigF._id, 'Origens e poderes exclusivos de Origem devem estar em pastas separadas');

  const magFolders = [];
  await withReadOnlyPack(magDir, async (db) => {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!folders!')) magFolders.push(JSON.parse(v));
    }
  });
  assert.equal(magFolders.length, 45);
  assert.ok(magFolders.some((f) => f.name === '1º Círculo' && f.folder === null));
  assert.ok(magFolders.some((f) => f.name === '5º Círculo' && f.folder === null));

  const amDir = path.resolve('packs/publicacoes/livro-basico/pub-livro-base-ameacas');
  const amFolders = [];
  await withReadOnlyPack(amDir, async (db) => {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!folders!')) amFolders.push(JSON.parse(v));
    }
  });
  assert.equal(amFolders.length, 84);
  const topAm = amFolders.filter((f) => f.folder === null).map((f) => f.name).sort();
  assert.deepEqual(topAm, [
    'Animais',
    'Construtos',
    'Dragões',
    'Duyshidakk',
    'Ermos & Monstros',
    'Humanoides & Bandidos',
    'Mortos-Vivos',
    'Perigos',
    'Perigos Complexos',
    'Puristas',
    'Tormenta & Cultos',
    'Trolls'
  ]);

  const raceDir = path.resolve('packs/publicacoes/livro-basico/pub-livro-base-racas');
  const races = [];
  await withReadOnlyPack(raceDir, async (db) => {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!items!')) races.push(JSON.parse(v));
    }
  });
  assert.equal(races.length, 17);
  const totalGrants = races.reduce((acc, r) => acc + (r.system?.grants?.[0]?.choices?.length || 0), 0);
  assert.equal(totalGrants, 55);
  assert.ok(races.every((r) => r.system?.atributos && typeof r.system.atributos.for === 'number'));

  const podItems = [];
  await withReadOnlyPack(podDir, async (db) => {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!items!')) podItems.push(JSON.parse(v));
    }
  });
  assert.equal(podItems.filter((p) => p.name.startsWith('Origem: ')).length, 35);
  assert.equal(podItems.filter((p) => p.system?.subtipo === 'origem').length, 35);

  const diarDir = path.resolve('packs/publicacoes/livro-basico/pub-livro-base-diarios');
  const journals = [];
  const pages = [];
  await withReadOnlyPack(diarDir, async (db) => {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!journal!')) journals.push(JSON.parse(v));
      else if (k.startsWith('!journal.pages!')) pages.push(JSON.parse(v));
    }
  });
  assert.equal(journals.length, 4);
  assert.equal(pages.length, 29);
  assert.ok(pages.every((pg) => /t20-hub-nav|t20-journal-nav/.test(pg.text?.content || '')), 'Todas as 29 páginas devem ter navegação');
  assert.ok(pages.every((pg) => !/<h3[^>]*>\s*Refer[eê]ncia\s*[—–-]\s*p\.\s*\d+\s*<\/h3>/i.test(pg.text?.content || '')), 'Nenhuma página pode conter dump bruto do PDF');
});

test('Gate D9 bloqueia chaves obsoletas, atributos .value e pv/pm.bonus nus no tormenta20 1.5.015', () => {
  const { checkV3EffectKeys } = require('./validate-spec-conformance');
  const id = detId('T:eff:d9');
  const okDocs = [
    {
      key: `!items.effects!${id}.${id}`,
      doc: { changes: [{ key: 'system.pericias.vont.condi', mode: 3, value: '-2' }, { key: 'system.modificadores.atributos.sab', mode: 2, value: '-2' }, { key: 'system.atributos.for.bonus', mode: 2, value: '1' }, { key: 'system.attributes.pv.bonus.total', mode: 2, value: '3' }] }
    }
  ];
  assert.equal(checkV3EffectKeys('TEST', 'ok', okDocs).bad, 0);

  const badDocs = [
    {
      key: `!items.effects!${id}.${id}`,
      doc: { changes: [{ key: 'system.modificadores.pericias.atr.sab', mode: 2, value: '-2' }, { key: 'system.modificadores.atributos.mentais', mode: 2, value: '-2' }, { key: 'system.atributos.for.value', mode: 2, value: '2' }, { key: 'system.attributes.pv.bonus', mode: 2, value: '3' }, { key: 'system.attributes.pm.bonus', mode: 2, value: '2' }] }
    }
  ];
  assert.equal(checkV3EffectKeys('TEST', 'bad', badDocs).bad, 5);
});

test('Gate D10 valida atributos e grants UUID de Item:race', () => {
  const { checkV3RaceGrants } = require('./validate-spec-conformance');
  const rid = detId('T:race:1');
  const pid = detId('T:poder:1');
  const okDocs = [
    {
      key: `!items!${rid}`,
      doc: {
        name: 'Anão',
        type: 'race',
        system: {
          atributos: { for: 0, des: -1, con: 2, int: 0, sab: 1, car: 0 },
          atributosDinamicos: { value: {}, description: '' },
          grants: [{ title: 'Habilidades', desc: '', type: 'multi', choices: [{ uuid: `Compendium.compendios-para-t20.pub-livro-base-poderes.Item.${pid}` }] }]
        }
      }
    }
  ];
  assert.equal(checkV3RaceGrants('TEST', 'ok', okDocs).bad, 0);

  const badDocs = [
    {
      key: `!items!${rid}`,
      doc: {
        name: 'Invalida',
        type: 'race',
        system: {
          atributos: { for: 'x' },
          grants: [{ choices: [{ uuid: 'uuid-ruim' }] }]
        }
      }
    }
  ];
  assert.equal(checkV3RaceGrants('TEST', 'bad', badDocs).bad, 3);
});

test('Gate D11 bloqueia dump bruto do PDF e marca d\'água em diários não-legado', () => {
  const { checkV3JournalQuality } = require('./validate-spec-conformance');
  const jid = detId('T:j:1');
  const pid = detId('T:p:1');
  const okDocs = [{ key: `!journal.pages!${jid}.${pid}`, doc: { name: 'Limpa', text: { content: '<h1>Guia</h1><p>Conteúdo estruturado.</p>' } } }];
  assert.equal(checkV3JournalQuality('TEST', 'ok', okDocs).bad, 0);

  const badDocs = [{ key: `!journal.pages!${jid}.${pid}`, doc: { name: 'Suja', text: { content: '<h3>Referência — p. 170</h3><p>Felipe Simões de Almeida</p>' } } }];
  assert.equal(checkV3JournalQuality('TEST', 'bad', badDocs).bad, 2);
});

test('Gate D12 valida sincronismo de prefixo PUB-* em module.json', () => {
  const { checkV3PackPrefixSync } = require('./validate-spec-conformance');
  const okMod = {
    packs: [
      { name: 'pub-herois-art-ameacas', path: 'packs/publicacoes/herois-de-arton/pub-herois-art-ameacas' },
      { name: 'pub-herois-art-bases', path: 'packs/publicacoes/herois-de-arton/pub-herois-art-bases' }
    ]
  };
  assert.equal(checkV3PackPrefixSync(okMod).bad, 0);

  const badMod = {
    packs: [
      { name: 'pub-herois-art-ameacas', path: 'packs/publicacoes/herois-de-arton/pub-herois-art-ameacas' },
      { name: 'pub-herois-de-arton-bases', path: 'packs/publicacoes/herois-de-arton/pub-herois-de-arton-bases' }
    ]
  };
  assert.equal(checkV3PackPrefixSync(badMod).bad, 1);
});

test('Gate D13 valida preco, residentes e transfer=false em comodo/mobilia', () => {
  const { checkV3BaseItems } = require('./validate-spec-conformance');
  const cid = detId('T:comodo:1');
  const eid = detId('T:comodo:1:eff');
  const okDocs = [
    { key: `!items!${cid}`, doc: { _id: cid, name: 'Biblioteca', type: 'comodo', system: { preco: 1000, residentes: false } } },
    { key: `!items.effects!${cid}.${eid}`, doc: { _id: eid, transfer: false } }
  ];
  assert.equal(checkV3BaseItems('TEST', 'bases-ok', okDocs).bad, 0);

  const badDocs = [
    { key: `!items!${cid}`, doc: { _id: cid, name: 'Ruim', type: 'comodo', system: { preco: -10, residentes: 'sim' } } },
    { key: `!items.effects!${cid}.${eid}`, doc: { _id: eid, transfer: true } }
  ];
  assert.equal(checkV3BaseItems('TEST', 'bases-bad', badDocs).bad, 3);
});

test('Gate D14 detecta lacunas e sobreposições em faixas de RollTable', () => {
  const { checkV3RollTableIntegrity } = require('./validate-spec-conformance');
  const tid = detId('T:table:1');
  const okDocs = [
    { key: `!tables!${tid}`, doc: { _id: tid, name: 'Ok', formula: '1d6' } },
    { key: `!tables.results!${tid}.${detId('r1')}`, doc: { range: [1, 3] } },
    { key: `!tables.results!${tid}.${detId('r2')}`, doc: { range: [4, 6] } }
  ];
  assert.equal(checkV3RollTableIntegrity('TEST', 'tab-ok', okDocs).bad, 0);

  const gapDocs = [
    { key: `!tables!${tid}`, doc: { _id: tid, name: 'Gap', formula: '1d6' } },
    { key: `!tables.results!${tid}.${detId('r1')}`, doc: { range: [1, 3] } },
    { key: `!tables.results!${tid}.${detId('r2')}`, doc: { range: [5, 6] } }
  ];
  assert.equal(checkV3RollTableIntegrity('TEST', 'tab-gap', gapDocs).bad, 1);

  const ovDocs = [
    { key: `!tables!${tid}`, doc: { _id: tid, name: 'Overlap', formula: '1d6' } },
    { key: `!tables.results!${tid}.${detId('r1')}`, doc: { range: [1, 4] } },
    { key: `!tables.results!${tid}.${detId('r2')}`, doc: { range: [4, 6] } }
  ];
  assert.equal(checkV3RollTableIntegrity('TEST', 'tab-ov', ovDocs).bad, 1);
});

test('v3-pack-writer bloqueia colisão de nome entre tipos e magia com dano sem rolls[]', () => {
  const baseRace = { item: { _id: detId('T:r:X'), name: 'X', type: 'race', img: 'systems/tormenta20/icons/racas/humano.webp', effects: [], system: {} }, effects: [] };
  const basePow = { item: { _id: detId('T:p:X'), name: 'X', type: 'poder', img: 'systems/tormenta20/icons/poderes/combate.webp', effects: [], system: {} }, effects: [] };
  const errs = validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', items: [baseRace, basePow] });
  assert.ok(errs.some((e) => /colisão de nome entre tipos/i.test(e)), `esperava erro de colisão, obteve: ${errs.join('; ')}`);

  const badSpell = {
    item: {
      _id: detId('T:m:Bad'),
      name: 'Magia Dano',
      type: 'magia',
      img: 'systems/tormenta20/icons/magias/bola-de-fogo.webp',
      effects: [],
      system: { description: { value: '<p>O alvo perde 2d6 PV.</p>' }, rolls: [] }
    },
    effects: []
  };
  const spErrs = validateSpec({ id: 'TEST', packPrefix: 'test', basePath: 'packs/test', items: [badSpell] });
  assert.ok(spErrs.some((e) => /system\.rolls\[\] de dano/i.test(e)), `esperava erro de rolls[], obteve: ${spErrs.join('; ')}`);
});

test('Integridade estrutural de PUB-HEROIS-DE-ARTON (13 packs, bases, encantos, distinções, origens, raças e diários)', async () => {
  const path = require('node:path');
  const fs = require('node:fs');
  const { withReadOnlyPack } = require('./pack-discovery');
  const baseDir = path.resolve('packs/publicacoes/herois-de-arton');
  if (!fs.existsSync(path.join(baseDir, 'pub-herois-art-poderes', 'CURRENT'))) return;

  const readDocs = async (rel) => {
    const out = [];
    await withReadOnlyPack(path.join(baseDir, rel), async (db) => {
      for await (const [k, v] of db.iterator()) out.push([k, JSON.parse(v)]);
    });
    return out;
  };

  const amDocs = await readDocs('pub-herois-art-ameacas');
  const actors = amDocs.filter(([k]) => k.startsWith('!actors!')).map(([, d]) => d);
  assert.equal(actors.filter((a) => a.type === 'npc').length, 5);
  assert.equal(actors.filter((a) => a.type === 'bases').length, 15);

  const raceDocs = (await readDocs('pub-herois-art-racas')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(raceDocs.length, 5);
  assert.equal(raceDocs.reduce((s, r) => s + (r.system?.grants?.[0]?.choices?.length || 0), 0), 39);

  const baseItems = (await readDocs('pub-herois-art-bases')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(baseItems.filter((i) => i.type === 'comodo').length, 152);
  assert.equal(baseItems.filter((i) => i.type === 'mobilia').length, 25);

  const equipItems = (await readDocs('pub-herois-art-equipamentos')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(equipItems.filter((i) => i.name.startsWith('Encanto: ')).length, 76);

  const podItems = (await readDocs('pub-herois-art-poderes')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(podItems.filter((p) => p.name.startsWith('Origem: ')).length, 30);
  assert.equal(podItems.filter((p) => p.system?.subtipo === 'origem').length, 30);
  assert.equal(podItems.filter((p) => p.name.startsWith('Distinção: ')).length, 36);
  assert.equal(podItems.filter((p) => p.name.startsWith('Marca da Distinção: ')).length, 36);
  assert.equal(podItems.filter((p) => p.name.startsWith('Faixa Etária: ')).length, 7);
  assert.equal(podItems.filter((p) => p.name.startsWith('Idade: ')).length, 9);
  assert.equal(podItems.filter((p) => p.name.startsWith('Complicação de Idade: ')).length, 19);
  assert.ok(podItems.some((p) => p.name === 'Ás da Cozinha') && podItems.some((p) => p.name === 'Bom de Garfo'));
  assert.ok(podItems.some((p) => p.name === 'Valentia Inata'));

  const tabDocs = await readDocs('pub-herois-art-tabelas');
  assert.equal(tabDocs.filter(([k]) => k.startsWith('!tables!')).length, 44);

  const diarDocs = await readDocs('pub-herois-art-diarios');
  assert.equal(diarDocs.filter(([k]) => k.startsWith('!journal!')).length, 5);
  const pages = diarDocs.filter(([k]) => k.startsWith('!journal.pages!')).map(([, d]) => d);
  assert.equal(pages.length, 27);
  assert.ok(pages.every((pg) => /t20-hub-nav|t20-journal-nav/.test(pg.text?.content || '')));
});

test('Gate D15 valida separação entre Distinção e Marca da Distinção', () => {
  const { checkV3DistinctionSeparation } = require('./validate-spec-conformance');
  const dOk = detId('T:dist:ok');
  const mOk = detId('T:marca:ok');
  const okDocs = [
    { key: `!items!${dOk}`, doc: { _id: dOk, name: 'Distinção: Teste', type: 'poder', system: { description: { value: '<p data-linked-marca="true">Link</p>' } } } },
    { key: `!items!${mOk}`, doc: { _id: mOk, name: 'Marca da Distinção: Marca Teste', type: 'poder', system: { tipo: 'geral', subtipo: 'distincao' } } }
  ];
  assert.equal(checkV3DistinctionSeparation('TEST', 'dist-ok', okDocs).bad, 0);

  const dBad = detId('T:dist:bad');
  const eBad = detId('T:dist:bad:eff');
  const mBad = detId('T:marca:bad');
  const badDocs = [
    { key: `!items!${dBad}`, doc: { _id: dBad, name: 'Distinção: Ruim', type: 'poder', system: { description: { value: '<h3>Marca da Distinção</h3>' } } } },
    { key: `!items.effects!${dBad}.${eBad}`, doc: { _id: eBad } },
    { key: `!items!${mBad}`, doc: { _id: mBad, name: 'Marca da Distinção: Ruim', type: 'poder', system: { tipo: 'geral', subtipo: 'geral' } } }
  ];
  // 3 erros em Distinção (efeito + heading embutido + sem link) + 1 em Marca (subtipo != distincao) = 4
  assert.equal(checkV3DistinctionSeparation('TEST', 'dist-bad', badDocs).bad, 4);
});

test('Gate D16 valida efeitos em comodo/mobilia e regras de Tipo de Base', () => {
  const { checkV3BaseAndDomainCoverage } = require('./validate-spec-conformance');
  const cOk = detId('T:base:ok');
  const eOk = detId('T:base:ok:eff');
  const okDocs = [
    { key: `!items!${cOk}`, doc: { _id: cOk, name: 'Centro de Poder', type: 'comodo', system: { preco: 0, tags: ['Base', 'Tipo de Base', 'Não Ocupa Limite'] } } },
    { key: `!items.effects!${cOk}.${eOk}`, doc: { _id: eOk, transfer: false } }
  ];
  assert.equal(checkV3BaseAndDomainCoverage('TEST', 'base-ok', okDocs).bad, 0);

  const cBad = detId('T:base:bad');
  const badDocs = [
    { key: `!items!${cBad}`, doc: { _id: cBad, name: 'Tipo Ruim', type: 'comodo', system: { preco: 1000, tags: ['Tipo de Base'] } } }
  ];
  // sem efeito + preco/tag inválidos = 2
  assert.equal(checkV3BaseAndDomainCoverage('TEST', 'base-bad', badDocs).bad, 2);
});

test('Gate D17 e v3-pack-writer bloqueiam ícones SVG, Idades fora de geral/geral e atributos .value', () => {
  const { checkV3AgesAndIcons } = require('./validate-spec-conformance');
  const iOk = detId('T:age:ok');
  const okDocs = [
    { key: `!items!${iOk}`, doc: { _id: iOk, name: 'Faixa Etária: Jovem (18–24 anos)', type: 'poder', img: 'systems/tormenta20/icons/itens/gerais/traje-de-viajante.webp', system: { tipo: 'geral', subtipo: 'geral' } } }
  ];
  assert.equal(checkV3AgesAndIcons('TEST', 'age-ok', okDocs).bad, 0);

  const iBad = detId('T:age:bad');
  const badDocs = [
    { key: `!items!${iBad}`, doc: { _id: iBad, name: 'Idade: Ruim', type: 'poder', img: 'systems/tormenta20/icons/svg/sword.svg', system: { tipo: 'geral', subtipo: 'destino' } } }
  ];
  assert.equal(checkV3AgesAndIcons('TEST', 'age-bad', badDocs).bad, 2);

  const writerErrs = validateSpec({
    id: 'TEST',
    packPrefix: 'test',
    basePath: 'packs/test',
    items: [
      {
        item: {
          _id: detId('T:w:svg'),
          name: 'Distinção: Falha',
          type: 'poder',
          img: 'systems/tormenta20/icons/svg/sword.svg',
          effects: [],
          system: { description: { value: '<p>Sem link</p>' } }
        },
        effects: [
          {
            _id: detId('T:w:eff'),
            type: 'base',
            changes: [{ key: 'system.atributos.for.value', mode: 2, value: '1' }]
          }
        ]
      }
    ]
  });
  assert.ok(writerErrs.some((e) => /system\.atributos\.<atr>\.bonus/i.test(e)));
  assert.ok(writerErrs.some((e) => /ícone genérico SVG/i.test(e)));
  assert.ok(writerErrs.some((e) => /resumo de Distinção não pode conter ActiveEffects/i.test(e)));
  assert.ok(writerErrs.some((e) => /data-linked-marca/i.test(e)));
});

test('Gate D18 e v3-pack-writer bloqueiam resistencia inválida em magia embutida, travessão no reporte e ClassicLevel direto em packs/legado', () => {
  const fs = require('fs');
  const path = require('path');
  const ROOT = path.resolve(__dirname, '..');
  const { checkV3NpcSpellResistencia } = require('./validate-spec-conformance');

  const aId = detId('T:d18:actor');
  const mOk = detId('T:d18:magia-ok');
  const mBad = detId('T:d18:magia-bad');
  assert.equal(checkV3NpcSpellResistencia('TEST', 'd18-ok', [
    { key: `!actors.items!${aId}.${mOk}`, doc: { _id: mOk, name: 'Luz', type: 'magia', system: { resistencia: { pericia: '', atributo: 'sab', txt: 'Vontade anula (veja texto)' } } } }
  ]).bad, 0);
  assert.equal(checkV3NpcSpellResistencia('TEST', 'd18-bad', [
    { key: `!actors.items!${aId}.${mBad}`, doc: { _id: mBad, name: 'Relâmpago', type: 'magia', system: { resistencia: { pericia: 'refl', atributo: '', txt: '' } } } }
  ]).bad, 2);

  // Rule 13 static check: nenhum script em scripts/deuses-de-arton ou scripts/herois-de-arton abre ClassicLevel direto
  for (const dir of ['scripts/deuses-de-arton', 'scripts/herois-de-arton']) {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) continue;
    for (const f of fs.readdirSync(full).filter((n) => n.endsWith('.js'))) {
      const src = fs.readFileSync(path.join(full, f), 'utf8');
      assert.ok(!/new\s+ClassicLevel\s*\(/.test(src), `Rule 13 violada em ${dir}/${f}: use withReadOnlyPack()`);
    }
  }

  // Travessão no 2º blockquote (reporte de campo) bloqueado no validateSpec
  const pericias = {};
  for (let i = 0; i < 34; i++) pericias[`p${i}`] = { treinado: true, value: 0 };
  const errArr = validateSpec({
    id: 'TEST',
    packPrefix: 'test',
    basePath: 'packs/test',
    actors: [{
      actorDoc: {
        _id: detId('T:d18:npc'),
        name: 'Teste NPC',
        type: 'npc',
        img: 'modules/compendios-para-t20/assets/tokens/2mtt/angel1.png',
        prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/angel1.png' } },
        items: [],
        system: {
          atributos: { des: { value: 0 } },
          attributes: { nd: '1', defesa: { base: 10, value: 10 }, movement: { walk: { base: 9 }, burrow: { base: 0 }, climb: { base: 0 }, fly: { base: 0 }, swim: { base: 0 } } },
          pericias,
          detalhes: {
            biography: {
              value: '<blockquote style="color:#800000">"Fala curta."</blockquote><p>' + 'Lore detalhado '.repeat(20) + '</p><blockquote style="color:#006400">"Não discuta — corra!"</blockquote><p>Fonte: Teste</p>'
            }
          }
        }
      },
      embeddedDocs: []
    }]
  });
  assert.ok(errArr.some((e) => /travessão/i.test(e)));
});

test('Integridade estrutural de PUB-DEUSES-DE-ARTON (10 packs, 79 atores/perigos, Frade, 36 Fundamentalistas, 23 Distinções, 22 Suraggel, 29 magias)', async () => {
  const fs = require('fs');
  const path = require('path');
  const ROOT = path.resolve(__dirname, '..');
  const { withReadOnlyPack } = require('./pack-discovery');
  const base = path.join(ROOT, 'packs', 'publicacoes', 'deuses-de-arton');
  const packDirs = fs.readdirSync(base).filter((d) => fs.statSync(path.join(base, d)).isDirectory()).sort();
  assert.equal(packDirs.length, 10, `esperados 10 packs, encontrados: ${packDirs.join(', ')}`);

  let actors = 0, hazards = 0, classes = 0, spells = 0, tables = 0, journals = 0, macros = 0;
  let dists = 0, marcas = 0, suraggel = 0, fund = 0, svgItems = 0, badEffKeys = 0;
  let hasFrade = false, hasProtecao = false, hasColera = false;

  for (const p of packDirs) {
    await withReadOnlyPack(path.join(base, p), async (db) => {
      for await (const [k, raw] of db.iterator()) {
        const doc = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (k.startsWith('!actors!')) {
          if (doc.type === 'hazard') hazards++;
          else actors++;
        } else if (k.startsWith('!items!')) {
          if (String(doc.img || '').includes('icons/svg/')) svgItems++;
          if (doc.type === 'classe') { classes++; if (doc.name === 'Frade') hasFrade = true; }
          if (doc.type === 'magia') spells++;
          if (doc.type === 'poder') {
            if (doc.name.startsWith('Distinção: ')) dists++;
            if (doc.name.startsWith('Marca da Distinção: ')) marcas++;
            if (doc.system?.tipo === 'racial' && doc.system?.subtipo === 'suraggel') suraggel++;
            if (doc.name.startsWith('Fundamentalista: ')) fund++;
            if (doc.name === 'Proteção Sagrada') hasProtecao = true;
            if (doc.name === 'Cólera Divina') hasColera = true;
          }
        } else if (k.startsWith('!items.effects!') || k.startsWith('!actors.items.effects!')) {
          for (const ch of doc.changes || []) {
            const ck = String(ch?.key || '');
            if (/^system\.atributos\.(for|des|con|int|sab|car)\.value$/i.test(ck) || /^system\.attributes\.(pv|pm)\.bonus$/i.test(ck)) badEffKeys++;
          }
        } else if (k.startsWith('!tables!')) tables++;
        else if (k.startsWith('!journal!')) journals++;
        else if (k.startsWith('!macros!')) macros++;
      }
    });
  }

  assert.equal(actors, 76);
  assert.equal(hazards, 3);
  assert.equal(classes, 1);
  assert.ok(hasFrade && hasProtecao && hasColera);
  assert.equal(dists, 23);
  assert.equal(marcas, 23);
  assert.equal(suraggel, 22);
  assert.equal(fund, 36);
  assert.equal(spells, 29);
  assert.equal(tables, 12);
  assert.equal(journals, 7);
  assert.equal(macros, 8);
  assert.equal(svgItems, 0);
  assert.equal(badEffKeys, 0);
});

test('Gate D19 bloqueia attr.base!=value, cd=0 em conjuradores e citações duplicadas entre NPCs', () => {
  const { checkV3ActorAttrAndCdIntegrity } = require('./validate-spec-conformance');
  const a1 = detId('T:d19:a1');
  const a2 = detId('T:d19:a2');
  const m1 = detId('T:d19:m1');
  const bad = checkV3ActorAttrAndCdIntegrity('TEST', 'd19-bad', [
    { key: `!actors!${a1}`, doc: { _id: a1, name: 'NPC A', type: 'npc', system: { atributos: { for: { base: 5, value: 0 }, des: { base: 1, value: 1 } }, attributes: { cd: 0 }, detalhes: { biography: { value: '<blockquote>"Mesma fala!"</blockquote>' } } } } },
    { key: `!actors!${a2}`, doc: { _id: a2, name: 'NPC B', type: 'npc', system: { atributos: { for: { base: 2, value: 2 }, des: { base: 1, value: 1 } }, attributes: { cd: 20 }, detalhes: { biography: { value: '<blockquote>"Mesma fala!"</blockquote>' } } } } },
    { key: `!actors.items!${a1}.${m1}`, doc: { _id: m1, name: 'Luz', type: 'magia' } }
  ]);
  // attr desincronizado + cd<=0 + citação duplicada = 3
  assert.equal(bad.bad, 3);
});

test('Gate D20 valida paridade bidirecional entre traços Parceiro/Montaria/Familiar e poderes standalone', () => {
  const { checkV3PartnerBidirectionalParity } = require('./validate-spec-conformance');
  const a1 = detId('T:d20:a1');
  const p1 = detId('T:d20:p1');
  const s1 = detId('T:d20:s1');

  const bad = checkV3PartnerBidirectionalParity(
    'TEST',
    'd20-bad',
    [
      { key: `!actors!${a1}`, doc: { _id: a1, name: 'Grifo Dourado', type: 'npc' } },
      { key: `!actors.items!${a1}.${p1}`, doc: { _id: p1, name: 'Montaria (Grifo Dourado)', type: 'poder' } }
    ],
    [
      { key: `!items!${s1}`, doc: { _id: s1, name: 'Montaria: Outro Animal', type: 'poder', system: { tipo: 'geral', subtipo: 'geral' } } }
    ]
  );
  assert.equal(bad.bad, 1);

  const okRes = checkV3PartnerBidirectionalParity(
    'TEST',
    'd20-ok',
    [
      { key: `!actors!${a1}`, doc: { _id: a1, name: 'Grifo Dourado', type: 'npc' } },
      { key: `!actors.items!${a1}.${p1}`, doc: { _id: p1, name: 'Montaria (Grifo Dourado)', type: 'poder' } }
    ],
    [
      { key: `!items!${s1}`, doc: { _id: s1, name: 'Montaria: Grifo Dourado', type: 'poder', system: { tipo: 'geral', subtipo: 'geral' } } }
    ]
  );
  assert.equal(okRes.bad, 0);
});

test('Gate D21 bloqueia pastas com profundidade > 3 e rolls type="ataque" com soma dupla', () => {
  const { checkV3FolderMaxDepthAndAttackRolls } = require('./validate-spec-conformance');
  const f1 = detId('T:d21:f1');
  const f2 = detId('T:d21:f2');
  const f3 = detId('T:d21:f3');
  const f4 = detId('T:d21:f4');
  const a1 = detId('T:d21:a1');
  const p1 = detId('T:d21:p1');
  const p2 = detId('T:d21:p2');

  const bad = checkV3FolderMaxDepthAndAttackRolls('TEST', 'd21-bad', [
    { key: `!folders!${f1}`, doc: { _id: f1, name: 'Geral', folder: null } },
    { key: `!folders!${f2}`, doc: { _id: f2, name: 'Geral', folder: f1 } },
    { key: `!folders!${f3}`, doc: { _id: f3, name: 'Devoções', folder: f2 } },
    { key: `!folders!${f4}`, doc: { _id: f4, name: 'Deuses Maiores', folder: f3 } },
    { key: `!actors.items!${a1}.${p1}`, doc: { _id: p1, name: 'Agarrar (Braço)', type: 'poder', system: { rolls: [{ name: 'Agarrar', type: 'ataque', parts: [['1d20', ''], ['', ''], ['75', '']] }] } } }
  ]);
  assert.equal(bad.bad, 2);

  const okRes = checkV3FolderMaxDepthAndAttackRolls('TEST', 'd21-ok', [
    { key: `!folders!${f1}`, doc: { _id: f1, name: 'Geral', folder: null } },
    { key: `!folders!${f3}`, doc: { _id: f3, name: 'Devoções', folder: f1 } },
    { key: `!folders!${f4}`, doc: { _id: f4, name: 'Deuses Maiores', folder: f3 } },
    { key: `!actors.items!${a1}.${p2}`, doc: { _id: p2, name: 'Agarrar (Braço)', type: 'poder', system: { rolls: [{ name: 'Agarrar', type: 'formula', parts: [['1d20+75', '', '']] }] } } }
  ]);
  assert.equal(okRes.bad, 0);
});

test('Gate D22 bloqueia saves zerados (all-3 ND>=4 e >=2 ND>=2 PV>1) e v3-pack-writer exige atributosDinamicos.description em Item:race', () => {
  const { checkV3NpcSaveSanity } = require('./validate-spec-conformance');
  const aBad = detId('T:d22:bad');
  const aPartialBad = detId('T:d22:partial');
  const aMinionOk = detId('T:d22:minion');
  const aOk = detId('T:d22:ok');
  const badRes = checkV3NpcSaveSanity('TEST', 'd22-bad', [
    {
      key: `!actors!${aBad}`,
      doc: {
        _id: aBad,
        name: 'Dragão Sem Saves',
        type: 'npc',
        system: {
          attributes: { nd: '15', pv: { max: 400 } },
          pericias: {
            fort: { treinado: false, outros: 0 },
            refl: { treinado: false, outros: 0 },
            vont: { treinado: false, outros: 0 }
          }
        }
      }
    }
  ]);
  assert.equal(badRes.bad, 1);

  const partialRes = checkV3NpcSaveSanity('TEST', 'd22-partial', [
    {
      key: `!actors!${aPartialBad}`,
      doc: {
        _id: aPartialBad,
        name: 'Elemental Parcialmente Zerado',
        type: 'npc',
        system: {
          attributes: { nd: '2', pv: { max: 21 } },
          pericias: {
            fort: { treinado: false, outros: 0 },
            refl: { treinado: false, outros: 0 },
            vont: { treinado: true, outros: 2 }
          }
        }
      }
    }
  ]);
  assert.equal(partialRes.bad, 1);

  const minionRes = checkV3NpcSaveSanity('TEST', 'd22-minion', [
    {
      key: `!actors!${aMinionOk}`,
      doc: {
        _id: aMinionOk,
        name: 'Ninhada Invocada (PV 1)',
        type: 'npc',
        system: {
          attributes: { nd: '2', pv: { max: 1 } },
          pericias: {
            fort: { treinado: false, outros: 0 },
            refl: { treinado: false, outros: 0 },
            vont: { treinado: false, outros: 0 }
          }
        }
      }
    }
  ]);
  assert.equal(minionRes.bad, 0);

  const okRes = checkV3NpcSaveSanity('TEST', 'd22-ok', [
    {
      key: `!actors!${aOk}`,
      doc: {
        _id: aOk,
        name: 'Dragão Correto',
        type: 'npc',
        system: {
          attributes: { nd: '15', pv: { max: 400 } },
          pericias: {
            fort: { treinado: true, outros: 10 },
            refl: { treinado: false, outros: 0 },
            vont: { treinado: true, outros: 8 }
          }
        }
      }
    }
  ]);
  assert.equal(okRes.bad, 0);

  const writerErrs = validateSpec({
    id: 'TEST',
    packPrefix: 'test',
    basePath: 'packs/test',
    items: [
      {
        item: {
          _id: detId('T:d22:race'),
          name: 'Raça Sem Descrição Dinâmica',
          type: 'race',
          img: 'systems/tormenta20/icons/racas/humano.webp',
          effects: [],
          system: { atributosDinamicos: { qtd: 1, valor: 1 }, grants: ['Compendium.x.y.z'] }
        },
        effects: []
      }
    ]
  });
  assert.ok(writerErrs.some((e) => /atributosDinamicos/i.test(e)));
  assert.ok(writerErrs.some((e) => /grants\[\]/i.test(e)));
});

test('Gate D23 bloqueia duplicatas exatas e semânticas de atores (mesmo radical/ND/PV/Def)', () => {
  const { checkV3NoDuplicateActors } = require('./validate-spec-conformance');
  const id1 = detId('T:d23:a1');
  const id2 = detId('T:d23:a2');
  const id3 = detId('T:d23:a3');
  const dupRes = checkV3NoDuplicateActors('TEST', 'd23-dup', [
    { key: `!actors!${id1}`, doc: { _id: id1, name: 'Enxame Estirge', type: 'npc', system: { attributes: { nd: '5', pv: { max: 40 }, defesa: { value: 23 } } } } },
    { key: `!actors!${id2}`, doc: { _id: id2, name: 'Enxame de Estirges', type: 'npc', system: { attributes: { nd: '5', pv: { max: 40 }, defesa: { value: 23 } } } } }
  ]);
  assert.equal(dupRes.bad, 1);

  const okRes = checkV3NoDuplicateActors('TEST', 'd23-ok', [
    { key: `!actors!${id1}`, doc: { _id: id1, name: 'Oxxdon', type: 'npc', system: { attributes: { nd: '2', pv: { max: 72 }, defesa: { value: 20 } } } } },
    { key: `!actors!${id3}`, doc: { _id: id3, name: 'Oxxdon Imenso', type: 'npc', system: { attributes: { nd: '10', pv: { max: 400 }, defesa: { value: 36 } } } } }
  ]);
  assert.equal(okRes.bad, 0);

  const wErrs = validateSpec({
    id: 'TEST',
    packPrefix: 'test',
    basePath: 'packs/test',
    actors: [
      { actorDoc: { _id: id1, name: 'Enxame Estirge', type: 'npc', img: 'modules/compendios-para-t20/assets/tokens/2mtt/swarmofinsects.png', prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/swarmofinsects.png' } }, items: [], system: { attributes: { nd: '5', pv: { max: 40 }, defesa: { base: 23, value: 23 }, movement: { walk: 9, burrow: 0, climb: 0, fly: 0, swim: 0 } }, atributos: { for: { base: 0, value: 0 }, des: { base: 0, value: 0 }, con: { base: 0, value: 0 }, int: { base: 0, value: 0 }, sab: { base: 0, value: 0 }, car: { base: 0, value: 0 } }, pericias: {} } }, embeddedDocs: [] },
      { actorDoc: { _id: id2, name: 'Enxame de Estirges', type: 'npc', img: 'modules/compendios-para-t20/assets/tokens/2mtt/swarmofinsects.png', prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/swarmofinsects.png' } }, items: [], system: { attributes: { nd: '5', pv: { max: 40 }, defesa: { base: 23, value: 23 }, movement: { walk: 9, burrow: 0, climb: 0, fly: 0, swim: 0 } }, atributos: { for: { base: 0, value: 0 }, des: { base: 0, value: 0 }, con: { base: 0, value: 0 }, int: { base: 0, value: 0 }, sab: { base: 0, value: 0 }, car: { base: 0, value: 0 } }, pericias: {} } }, embeddedDocs: [] }
    ]
  });
  assert.ok(wErrs.some((e) => /Gate D23/i.test(e)));
});

test('Gate D24 valida higiene de tokens 2MTT, incompatibilidade nome×token e pastas Categoria→ND', () => {
  const { checkV3ActorTokenHygiene } = require('./validate-spec-conformance');
  const fRoot = detId('T:d24:root');
  const fNd = detId('T:d24:nd');
  const a1 = detId('T:d24:a1');
  const a2 = detId('T:d24:a2');
  const a3 = detId('T:d24:a3');
  const badRes = checkV3ActorTokenHygiene('PUB-AMEACAS-DE-ARTON', 'test-ameacas', [
    { key: `!folders!${fRoot}`, doc: { _id: fRoot, name: 'Atores', folder: null } },
    { key: `!folders!${fNd}`, doc: { _id: fNd, name: 'ND 5', folder: fRoot } },
    { key: `!actors!${a1}`, doc: { _id: a1, name: 'Dragão Jovem do Ocaso', type: 'npc', folder: fNd, prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/demonchurl.png' } } } },
    { key: `!actors!${a2}`, doc: { _id: a2, name: 'Cavalo de Guerra', type: 'npc', folder: null, prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/ginete-de-troll-purista.png' } } } },
    { key: `!actors!${a3}`, doc: { _id: a3, name: 'Gambá', type: 'npc', folder: null, prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/wolf1.png' } } } }
  ]);
  // a1: pasta Atores + dragão×demonchurl (2); a2: fora 2mtt + equino×troll (2); a3: bad aspect wolf1 (1) = 5
  assert.equal(badRes.bad, 5);

  const fCat = detId('T:d24:cat');
  const okRes = checkV3ActorTokenHygiene('PUB-AMEACAS-DE-ARTON', 'test-ameacas-ok', [
    { key: `!folders!${fCat}`, doc: { _id: fCat, name: 'Dragões', folder: null } },
    { key: `!folders!${fNd}`, doc: { _id: fNd, name: 'ND 7', folder: fCat } },
    { key: `!actors!${a1}`, doc: { _id: a1, name: 'Dragão Jovem do Ocaso', type: 'npc', folder: fNd, prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/teendragon1.png' } } } }
  ]);
  assert.equal(okRes.bad, 0);

  // Writer-time Gate D24 parity + buildHazardActor tokenImg + stripRedundantSpeedText
  const { buildHazardActor } = require('./create-entry');
  const { stripRedundantSpeedText } = require('./lib/d24-token-rules');
  const hazTok = 'modules/compendios-para-t20/assets/tokens/2mtt/koboldbarbarian2.png';
  const haz = buildHazardActor({ name: 'Teste Perigo', nd: '5', img: hazTok, tokenImg: hazTok, goal: 'G', effects: 'E', actions: 'A' });
  assert.equal(haz.actorDoc.prototypeToken.texture.src, hazTok);
  assert.equal(stripRedundantSpeedText('9m (6q), voo 18m (12q)'), '');
  assert.equal(stripRedundantSpeedText('9m (6q), sem redução por terreno difícil natural'), 'sem redução por terreno difícil natural');
  const wErrs = validateSpec({
    id: 'PUB-AMEACAS-DE-ARTON',
    packPrefix: 'pub-ameacas-art',
    basePath: 'packs/publicacoes/ameacas-de-arton',
    actors: [
      {
        folderPath: ['Atores', 'ND 5'],
        actorDoc: { _id: a1, name: 'Dragão Teste', type: 'npc', img: 'modules/compendios-para-t20/assets/tokens/2mtt/goblinrogue6.png', prototypeToken: { texture: { src: 'modules/compendios-para-t20/assets/tokens/2mtt/goblinrogue6.png' } }, items: [], system: { attributes: { nd: '5', pv: { max: 40 }, defesa: { base: 20, value: 20 }, movement: { walk: 9, burrow: 0, climb: 0, fly: 0, swim: 0 } }, atributos: { for: { base: 0, value: 0 }, des: { base: 0, value: 0 }, con: { base: 0, value: 0 }, int: { base: 0, value: 0 }, sab: { base: 0, value: 0 }, car: { base: 0, value: 0 } }, pericias: {} } },
        embeddedDocs: []
      }
    ]
  });
  assert.ok(wErrs.some((e) => /Gate D24: dragão com token não-dracônico/.test(e)));
  assert.ok(wErrs.some((e) => /Gate D24: NPC ainda está na pasta genérica "Atores"/.test(e)));
});

test('Integridade estrutural de PUB-AMEACAS-DE-ARTON (11 packs, 492 atores/perigos, 9 magias, 29 raças, 69 parceiros, 32 tabelas, 6 diários)', async () => {
  const pathMod = require('path');
  const { withReadOnlyPack } = require('./pack-discovery');
  const base = pathMod.join(__dirname, '..', 'packs', 'publicacoes', 'ameacas-de-arton');
  const readDocs = async (packName) => withReadOnlyPack(pathMod.join(base, packName), async (db) => {
    const out = [];
    for await (const [k, raw] of db.iterator()) {
      out.push([k, typeof raw === 'string' ? JSON.parse(raw) : raw]);
    }
    return out;
  });

  const actorDocs = await readDocs('pub-ameacas-art-ameacas');
  const npcs = actorDocs.filter(([k, d]) => k.startsWith('!actors!') && d.type === 'npc').map(([, d]) => d);
  const hazards = actorDocs.filter(([k, d]) => k.startsWith('!actors!') && d.type === 'hazard').map(([, d]) => d);
  const folders = actorDocs.filter(([k]) => k.startsWith('!folders!')).map(([, d]) => d);
  assert.equal(npcs.length, 436);
  assert.equal(hazards.length, 56);
  assert.ok(folders.some((f) => f.name === 'Dragões' && !f.folder));
  assert.ok(!folders.some((f) => f.name === 'Atores' && !f.folder));
  assert.ok(npcs.every((a) => String(a.prototypeToken?.texture?.src || '').includes('/assets/tokens/2mtt/')));
  assert.ok(hazards.every((h) => String(h.prototypeToken?.texture?.src || '').includes('/assets/tokens/2mtt/')));
  assert.ok(hazards.some((h) => h.name === 'Vagalhão Kobold'));
  assert.ok(npcs.some((a) => a.name === 'Enxame de Estirges'));
  assert.ok(!npcs.some((a) => a.name === 'Enxame Estirge'));
  assert.ok(npcs.some((a) => a.name === 'Górgona Matriarca'));
  assert.ok(npcs.some((a) => a.name === 'Oxxdon'));
  assert.ok(npcs.some((a) => a.name === 'Avatar de Kallyadranoch'));
  assert.ok(npcs.some((a) => a.name === 'Goblin de Sombreiro'));
  assert.ok(npcs.some((a) => a.name === 'Líder Goblin de Sombreiro'));
  assert.ok(!npcs.some((a) => /Sombrero/i.test(a.name)));
  const sckhar = npcs.find((a) => a.name === 'Sckhar, Dragão-Rei do Fogo');
  assert.equal(sckhar.system.pericias.fort.value, 38);
  assert.equal(sckhar.system.pericias.refl.value, 25);
  assert.equal(sckhar.system.pericias.vont.value, 33);
  const ferren = npcs.find((a) => a.name === 'Arquilich Ferren Asloth');
  assert.equal(ferren.system.pericias.fort.value, 31);
  assert.equal(ferren.system.pericias.refl.value, 27);
  assert.equal(ferren.system.pericias.vont.value, 39);
  const tSarana = npcs.find((a) => a.name === 'Totem de Sarana');
  assert.equal(tSarana.system.attributes.defesa.value, 34);
  assert.equal(tSarana.system.pericias.fort.value, 10);
  assert.equal(tSarana.system.pericias.vont.value, 24);
  const tSerp = npcs.find((a) => a.name === 'Totem da Divina Serpente');
  assert.equal(tSerp.system.attributes.defesa.value, 42);
  assert.equal(tSerp.system.pericias.fort.value, 27);
  assert.equal(tSerp.system.pericias.vont.value, 15);
  const tPai = npcs.find((a) => a.name === 'Totem do Pai-de-Tudo');
  assert.equal(tPai.system.attributes.defesa.value, 41);
  assert.equal(tPai.system.pericias.refl.value, 10);
  const tRei = npcs.find((a) => a.name === 'Totem do Rei-Tirano');
  assert.equal(tRei.system.attributes.defesa.value, 50);
  assert.equal(tRei.system.pericias.fort.value, 28);
  const vRainha = npcs.find((a) => a.name === 'Voracis Rainha');
  assert.equal(vRainha.system.attributes.defesa.value, 41);
  assert.equal(vRainha.system.pericias.refl.value, 24);
  const tigre = npcs.find((a) => a.name === 'Tigre-de-Hyninn Primordial');
  assert.equal(tigre.system.attributes.defesa.value, 42);
  const ocaso = npcs.find((a) => a.name === 'Dragão Jovem do Ocaso');
  assert.equal(ocaso.system.pericias.perc.value, 12);
  assert.equal(ocaso.system.pericias.vont.value, 15);

  const magiaDocs = await readDocs('pub-ameacas-art-magias');
  const magias = magiaDocs.filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(magias.length, 9);
  const cm = magias.find((m) => m.name === 'Conjurar Monstro (Ameaças de Arton)');
  assert.ok(cm);
  assert.equal(cm.system.aprimoramentos.length, 14);
  const cmv = magias.find((m) => m.name === 'Conjurar Mortos-vivos (Ameaças de Arton)');
  assert.ok(cmv);
  assert.equal(cmv.system.aprimoramentos.length, 7);

  const raceDocs = (await readDocs('pub-ameacas-art-racas')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(raceDocs.length, 29);
  assert.ok(raceDocs.every((r) => typeof r.system?.atributosDinamicos?.description === 'string'));
  assert.ok(raceDocs.every((r) => Array.isArray(r.system?.grants) && r.system.grants[0]?.choices?.length > 0));

  const podDocs = (await readDocs('pub-ameacas-art-poderes')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(podDocs.filter((p) => /^(Parceiro|Montaria|Familiar): /.test(p.name)).length, 69);

  const tabDocs = await readDocs('pub-ameacas-art-tabelas');
  assert.equal(tabDocs.filter(([k]) => k.startsWith('!tables!')).length, 32);

  const diarDocs = await readDocs('pub-ameacas-art-diarios');
  assert.equal(diarDocs.filter(([k]) => k.startsWith('!journal!')).length, 6);
  const macDocs = await readDocs('pub-ameacas-art-macros');
  assert.equal(macDocs.filter(([k]) => k.startsWith('!macros!')).length, 8);

  const lbBase = pathMod.join(__dirname, '..', 'packs', 'publicacoes', 'livro-basico');
  const lbDocs = await withReadOnlyPack(pathMod.join(lbBase, 'pub-livro-base-ameacas'), async (db) => {
    const out = [];
    for await (const [k, raw] of db.iterator()) {
      out.push([k, typeof raw === 'string' ? JSON.parse(raw) : raw]);
    }
    return out;
  });
  const lbFolders = lbDocs.filter(([k]) => k.startsWith('!folders!')).map(([, d]) => d);
  assert.ok(lbFolders.some((f) => f.name === 'Dragões' && !f.folder));
  assert.ok(lbFolders.some((f) => f.name === 'Tormenta & Cultos' && !f.folder));
  assert.ok(!lbFolders.some((f) => f.name === 'Atores' && !f.folder));
});

test('Integridade estrutural de PUB-ATLAS-DE-ARTON (9 packs, 5 perigos, 66 origens, 10 parceiros, 3 regras, 14 itens, 6 tabelas, 7 diários, 5 macros)', async () => {
  const pathMod = require('path');
  const { withReadOnlyPack } = require('./pack-discovery');
  const base = pathMod.join(__dirname, '..', 'packs', 'publicacoes', 'atlas-de-arton');
  const readDocs = async (packName) => withReadOnlyPack(pathMod.join(base, packName), async (db) => {
    const out = [];
    for await (const [k, raw] of db.iterator()) {
      out.push([k, typeof raw === 'string' ? JSON.parse(raw) : raw]);
    }
    return out;
  });

  const actorDocs = await readDocs('pub-atlas-art-ameacas');
  const hazards = actorDocs.filter(([k, d]) => k.startsWith('!actors!') && d.type === 'hazard').map(([, d]) => d);
  const aFolders = actorDocs.filter(([k]) => k.startsWith('!folders!')).map(([, d]) => d);
  assert.equal(hazards.length, 5);
  assert.ok(hazards.every((h) => String(h.prototypeToken?.texture?.src || '').includes('/assets/tokens/2mtt/')));
  assert.ok(aFolders.some((f) => f.name === 'Perigos Regionais' && !f.folder));
  assert.ok(!aFolders.some((f) => f.name === 'Atores' && !f.folder));

  const podDocs = await readDocs('pub-atlas-art-poderes');
  const poderes = podDocs.filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  const pFolders = podDocs.filter(([k]) => k.startsWith('!folders!')).map(([, d]) => d);
  assert.equal(poderes.length, 80);
  assert.equal(poderes.filter((p) => p.name.startsWith('Origem: ')).length, 66);
  assert.equal(poderes.filter((p) => p.name.startsWith('Parceiro: Alikunhá ')).length, 6);
  assert.equal(poderes.filter((p) => p.name.startsWith('Parceiro: ')).length, 10);
  assert.equal(poderes.filter((p) => p.name.startsWith('Regra: ')).length, 3);
  assert.ok(poderes.some((p) => p.name === 'Presente de Wynlla'), 'Presente de Wynlla (PDF p. 113) deve existir em pub-atlas-art-poderes');
  assert.ok(poderes.every((p) => !String(p.img || '').includes('icons/svg/')));
  assert.ok(pFolders.some((f) => f.name === 'Origens Regionais' && !f.folder));

  const armas = (await readDocs('pub-atlas-art-armas')).filter(([k]) => k.startsWith('!items!'));
  const equips = (await readDocs('pub-atlas-art-equipamentos')).filter(([k]) => k.startsWith('!items!'));
  const cons = (await readDocs('pub-atlas-art-consumiveis')).filter(([k]) => k.startsWith('!items!'));
  const tes = (await readDocs('pub-atlas-art-tesouros')).filter(([k]) => k.startsWith('!items!'));
  assert.equal(armas.length, 1);
  assert.equal(equips.length, 8);
  assert.equal(tes.length, 1);
  assert.ok([...armas, ...equips, ...cons, ...tes].every(([, d]) => !String(d.img || '').includes('icons/svg/')));

  const tabDocs = (await readDocs('pub-atlas-art-tabelas')).filter(([k]) => k.startsWith('!tables!'));
  const diarDocs = (await readDocs('pub-atlas-art-diarios')).filter(([k]) => k.startsWith('!journal!'));
  const macDocs = (await readDocs('pub-atlas-art-macros')).filter(([k]) => k.startsWith('!macros!'));
  assert.equal(tabDocs.length, 6);
  assert.equal(diarDocs.length, 7);
  assert.equal(macDocs.length, 5);
  assert.equal(cons.length, 4);
  const macCons = cons.map(([, d]) => d).find((d) => d.name === 'Macarrão de Caravana');
  assert.equal(macCons.system.preco, 5);
  assert.ok(cons.some(([, d]) => d.name === 'Assado Deheoni' && d.system.preco === 10));
  assert.ok(cons.some(([, d]) => d.name === 'Buquê de Thantalla' && d.system.preco === 150));
  assert.ok(cons.some(([, d]) => d.name === 'Treckod' && d.system.preco === 50));

  const fxByParent = new Map();
  for (const [k, d] of podDocs) {
    if (!k.startsWith('!items.effects!')) continue;
    const pid = k.slice('!items.effects!'.length).split('.')[0];
    if (!fxByParent.has(pid)) fxByParent.set(pid, []);
    fxByParent.get(pid).push(d);
  }
  const cativo = poderes.find((p) => p.name === 'Origem: Cativo das Fadas');
  const cativoKeys = (fxByParent.get(cativo._id) || []).flatMap((e) => (e.changes || []).map((c) => `${c.key}=${c.value}`));
  assert.ok(cativoKeys.includes('system.modificadores.pericias.resistencia=2'));
  assert.ok(cativoKeys.includes('system.attributes.pv.bonus.total=@nivel'));
});

test('Gate D25 bloqueia chaves inexistentes em tracos.resistencias (crash res.bonus), AEs ausentes e Defesa condicional sempre ativa', () => {
  const { checkV3OriginEffects } = require('./validate-spec-conformance');
  const i1 = detId('T:d25:cativo');
  const i2 = detId('T:d25:legion');
  const e2 = detId('T:d25:e2');
  const eCrash = detId('T:d25:crash');
  const badRes = checkV3OriginEffects('PUB-ATLAS-DE-ARTON', 'test-poderes', [
    { key: `!items!${i1}`, doc: { _id: i1, name: 'Origem: Teste Fada', type: 'poder', system: { subtipo: 'origem', description: { value: '<p>Resistência a magia +2 e +1 PV por nível.</p>' } } } },
    { key: `!items.effects!${i1}.${eCrash}`, doc: { _id: eCrash, name: 'Crash', disabled: true, changes: [{ key: 'system.tracos.resistencias.magia.bonus', value: '2' }] } },
    { key: `!items!${i2}`, doc: { _id: i2, name: 'Origem: Teste Escudo', type: 'poder', system: { subtipo: 'origem', description: { value: '<p>Empunhando escudo pesado, recebe +1 na Defesa.</p>' } } } },
    { key: `!items.effects!${i2}.${e2}`, doc: { _id: e2, name: 'Defesa Condicional', disabled: false, changes: [{ key: 'system.attributes.defesa.bonus', value: '1' }] } }
  ]);
  // i1: invalid tracos.resistencias.magia.bonus + miss +1 PV/nv + miss modificadores.pericias.resistencia (3); i2: always-on Def (1) = 4
  assert.equal(badRes.bad, 4);

  const okRes = checkV3OriginEffects('PUB-ATLAS-DE-ARTON', 'test-poderes-ok', [
    { key: `!items!${i1}`, doc: { _id: i1, name: 'Origem: Teste Fada', type: 'poder', system: { subtipo: 'origem', description: { value: '<p>Resistência a magia +2 e +1 PV por nível.</p>' } } } },
    { key: `!items.effects!${i1}.${e2}`, doc: { _id: e2, name: 'Fada', disabled: true, changes: [{ key: 'system.modificadores.pericias.resistencia', value: '2' }, { key: 'system.attributes.pv.bonus.total', value: '@nivel' }] } }
  ]);
  assert.equal(okRes.bad, 0);
});

test('Integridade estrutural de PUB-BESTIARIO-DE-ARTON (11 packs, 187 atores/perigo, 7 raças, 108 poderes, 2 magias, 3 armas, 3 equip, 7 cons, 23 tes, 10 tab, 7 diários, 7 macros, Errata p. 190)', async () => {
  const pathMod = require('path');
  const { withReadOnlyPack } = require('./pack-discovery');
  const base = pathMod.join(__dirname, '..', 'packs', 'publicacoes', 'bestiario-de-arton');
  const readDocs = async (packName) => withReadOnlyPack(pathMod.join(base, packName), async (db) => {
    const out = [];
    for await (const [k, raw] of db.iterator()) {
      out.push([k, typeof raw === 'string' ? JSON.parse(raw) : raw]);
    }
    return out;
  });

  const actorDocs = await readDocs('pub-best-art-ameacas');
  const npcs = actorDocs.filter(([k, d]) => k.startsWith('!actors!') && d.type === 'npc').map(([, d]) => d);
  const hazards = actorDocs.filter(([k, d]) => k.startsWith('!actors!') && d.type === 'hazard').map(([, d]) => d);
  const aFolders = actorDocs.filter(([k]) => k.startsWith('!folders!')).map(([, d]) => d);
  const embeddedWeapons = actorDocs.filter(([k, d]) => k.startsWith('!actors.items!') && d.type === 'arma').map(([, d]) => d);
  assert.equal(npcs.length, 186);
  assert.equal(hazards.length, 1);
  assert.ok(npcs.every((a) => String(a.prototypeToken?.texture?.src || '').includes('/assets/tokens/2mtt/')));
  assert.ok(!aFolders.some((f) => f.name === 'Atores' && !f.folder));
  assert.ok(!embeddedWeapons.some((w) => /^(e|ou|mais)\s+/i.test(w.name)), 'Nenhuma arma embutida deve iniciar com E/Ou/Mais');
  const boss = npcs.find((a) => a.name === 'Ankhenaten (Chefe Final — Mestra da Fonte)');
  assert.ok(boss);
  assert.equal(boss.system.attributes.pv.max, 1520);
  assert.equal(boss.system.attributes.pm.max, 171);
  const rodro = npcs.find((a) => a.name === 'Rodrocentar');
  assert.ok(rodro && /Âmbar dourado/i.test(rodro.system.detalhes.tesouro || ''));
  const rodroMordida = actorDocs.find(([k, d]) => k.startsWith(`!actors.items!${rodro._id}.`) && d.name === 'Mordida')?.[1];
  assert.ok(rodroMordida && /6d20\+90/.test(rodroMordida.system?.description?.value || ''));
  const saedius = npcs.find((a) => a.name === 'Saedius Caecilianus');
  assert.ok(saedius && !/gl[áa]dio\s+gl[áa]dio/i.test(saedius.system?.detalhes?.biography?.value || ''));
  const loboB = npcs.find((a) => a.name === 'Lobisomem Bárbaro');
  const loboF = npcs.find((a) => a.name === 'Lobisomem Fidalgo');
  assert.ok(loboB && actorDocs.filter(([k, d]) => k.startsWith(`!actors.items!${loboB._id}.`) && d.type === 'arma').length >= 3);
  assert.ok(loboF && actorDocs.filter(([k, d]) => k.startsWith(`!actors.items!${loboF._id}.`) && d.type === 'arma').length >= 3);
  // Perícias canônicas (Regra 4: outros = target - meionivel - atr - treino)
  assert.equal(loboB.system.pericias.fort.value, 17);
  assert.equal(loboB.system.pericias.fort.outros, 8);
  assert.equal(loboB.system.pericias.refl.value, 11);
  assert.equal(loboB.system.pericias.refl.outros, 6);
  // Poderes atômicos (zero blob), magias embutidas e resistências estruturadas
  const blobCount = actorDocs.filter(([k, d]) => k.startsWith('!actors.items!') && d.type === 'poder' && /^Habilidades\s+de\s+/i.test(d.name)).length;
  assert.equal(blobCount, 0, 'ZERO poderes blob "Habilidades de <Nome>"');
  const rawMagiasCount = actorDocs.filter(([k, d]) => k.startsWith('!actors.items!') && d.type === 'poder' && /^Magias$/i.test(d.name)).length;
  assert.equal(rawMagiasCount, 0, 'ZERO poderes dump "Magias"');
  assert.ok(actorDocs.filter(([k, d]) => k.startsWith('!actors.items!') && d.type === 'magia').length >= 10, 'Conjuradores devem possuir magias embutidas');
  assert.ok(npcs.filter((a) => Object.values(a.system?.tracos?.resistencias || {}).some((r) => Number(r?.base || 0) > 0 || r?.imunidade || r?.vulnerabilidade)).length >= 80);
  assert.ok(npcs.every((a) => typeof a.system?.attributes?.movement?.walk?.base === 'number'), 'Todos os NPCs devem ter movement.walk.base canônico');
  assert.ok(!embeddedWeapons.some((w) => w.system?.proposito === 'ataque-a-distancia'));
  assert.ok(!embeddedWeapons.some((w) => w.system?.empunhadura === 'uma-mao'));
  assert.ok(!npcs.some((a) => /surge no horizonte \(ND\s|N[ãa]o confunda o sil[êe]ncio de|Um sobrevivente jurou me pagar uma caneca/i.test(a.system?.detalhes?.biography?.value || '')));
  // Regressões críticas corrigidas do PDF (2 colunas, xN, habilidades perdidas)
  const bhargaal = npcs.find((a) => a.name === 'Bhargaal');
  const bhItems = actorDocs.filter(([k]) => k.startsWith(`!actors.items!${bhargaal._id}.`)).map(([, d]) => d);
  assert.ok(bhItems.some((i) => i.name === 'Congelar as Trevas'), 'Bhargaal deve possuir Congelar as Trevas');
  assert.equal(bhItems.find((i) => i.name === 'Espada de sombras')?.system?.ataques, 3);
  const fera = npcs.find((a) => a.name === 'Fera-da-Desgraça');
  assert.ok(actorDocs.some(([k, d]) => k.startsWith(`!actors.items!${fera._id}.`) && /^Rogar Maldição\b/.test(d.name)), 'Fera-da-Desgraça deve possuir Rogar Maldição');
  const megapeia = npcs.find((a) => a.name === 'Megapeia');
  const megaItems = actorDocs.filter(([k]) => k.startsWith(`!actors.items!${megapeia._id}.`)).map(([, d]) => d);
  assert.ok(megaItems.some((i) => i.name === 'Atropelamento'));
  assert.ok(!megaItems.some((i) => /Nagah/i.test(i.name)), 'Megapeia não pode conter vazamento de Nagah Pugilista');
  // Pesadelos completos (Judara, 4 Mestres conhecidos + genérico, Pesadelo Primordial, caudas independentes) + Rhayrachay + Javali limpo
  for (const mName of ['Mestre do Pesadelo', 'Arquean, Mestre do Pesadelo do Desastre', 'Zulfahar, Mestre do Pesadelo do Fracasso', 'Daennya, Mestra do Pesadelo da Perseguição', 'Tolzir, Mestre do Pesadelo da Morte']) {
    const mAct = npcs.find((a) => a.name === mName);
    assert.ok(mAct, `Mestre ausente: ${mName}`);
    const mItems = actorDocs.filter(([k]) => k.startsWith(`!actors.items!${mAct._id}.`)).map(([, d]) => d);
    assert.ok(mItems.some((i) => i.name === 'Pesadelo Primordial'), `${mName} deve ter Pesadelo Primordial`);
    for (const tail of ['Cauda-espinho', 'Cauda-ferrão', 'Cauda-lâmina', 'Cauda-tentáculo']) {
      assert.ok(mItems.some((i) => i.type === 'poder' && i.name === tail), `${mName} deve ter poder ${tail}`);
      assert.ok(mItems.some((i) => i.type === 'arma' && i.name === tail), `${mName} deve ter arma ${tail}`);
    }
  }
  const judara = npcs.find((a) => a.name === 'Judara, Soberana dos Pesadelos');
  const jItems = actorDocs.filter(([k]) => k.startsWith(`!actors.items!${judara._id}.`)).map(([, d]) => d);
  assert.ok(jItems.some((i) => i.name === 'Epítome do Pesadelo'));
  assert.ok(jItems.some((i) => i.name === 'Vilã Modular'));
  assert.equal(jItems.filter((i) => i.name.startsWith('Parte: ')).length, 3);
  assert.equal(jItems.filter((i) => i.name.startsWith('Pesadelo de ')).length, 4);
  const rhay = npcs.find((a) => a.name === 'Rhayrachay');
  assert.ok(actorDocs.some(([k, d]) => k.startsWith(`!actors.items!${rhay._id}.`) && d.name === 'Sopro'));
  const javali = npcs.find((a) => a.name === 'Javali');
  assert.ok(!/Per[íi]cias\s+Atletismo|Equipamento\s+Armadura/i.test(javali.system?.detalhes?.biography?.value || ''));
  // Errata p. 190 spot-checks
  assert.equal(npcs.find((a) => a.name === 'Grifilho').system.detalhes.tipo, 'ani');
  assert.equal(npcs.find((a) => a.name === 'Nogg').system.detalhes.tipo, 'con');
  assert.equal(npcs.find((a) => a.name === 'Salamandra Plebeia').system.detalhes.tipo, 'esp');
  assert.ok(npcs.find((a) => a.name === 'Khelk’kar Bruto').system.detalhes.raca.includes('khelk'));

  const races = (await readDocs('pub-best-art-racas')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(races.length, 7);
  assert.equal(races.find((r) => r.name === 'Manotauro').system.atributos.sab, -1);
  assert.ok(races.find((r) => r.name === 'Vampiro').system.atributosDinamicos.description.includes('+1 em dois'));
  assert.ok(races.every((r) => Array.isArray(r.system?.grants) && r.system.grants[0]?.choices?.length > 0));

  const magias = (await readDocs('pub-best-art-magias')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(magias.length, 2);
  assert.equal(magias.find((m) => m.name === 'Megalon').system.escola, 'tra');
  assert.equal(magias.find((m) => m.name === 'Conjurar Noggs').system.escola, 'con');

  const poderes = (await readDocs('pub-best-art-poderes')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(poderes.length, 108);
  assert.ok(poderes.some((p) => p.name === 'Pesadelo Primordial'));
  assert.equal(poderes.filter((p) => /^Pesadelo de (Desastre|Fracasso|Perseguição|Morte)$/.test(p.name)).length, 4);
  const parceiros = poderes.filter((p) => p.name.startsWith('Parceiro: '));
  assert.equal(parceiros.length, 26);
  assert.ok(parceiros.every((p) => Array.isArray(p.effects) && p.effects.length > 0), 'Todos os 26 Parceiros devem ter ActiveEffects');
  assert.ok(/montaria \(pequeno\)/i.test(poderes.find((p) => p.name === 'Parceiro: Chacal').system.description.value));
  assert.equal(poderes.filter((p) => p.name.startsWith('Bênção Vampírica: ')).length, 11);
  assert.ok(poderes.some((p) => p.name === 'Alma da Fornalha (Poder de Raça)'));
  assert.equal(poderes.filter((p) => p.name.startsWith('Chassi de Golem: ')).length, 2);
  assert.equal(poderes.filter((p) => p.name.startsWith('Fonte de Poder: ')).length, 6);
  assert.equal(poderes.filter((p) => p.name.startsWith('Emanação: ')).length, 4);
  assert.equal(poderes.filter((p) => p.name.startsWith('Parte Modular: ')).length, 12);
  assert.ok(poderes.some((p) => p.name === 'Controlar Licantropia' && p.system.subtipo === 'destino'));
  assert.equal(poderes.filter((p) => p.name.includes('(Lobisomem)')).length, 7);

  const armas = (await readDocs('pub-best-art-armas')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(armas.length, 3);
  assert.ok(armas.some((w) => w.name === 'Machado de Lenha'));
  assert.ok(armas.some((w) => w.name === 'Gládio'));
  assert.ok(armas.some((w) => w.name.startsWith('Arma Quebradiça')));

  const equip = (await readDocs('pub-best-art-equipamentos')).filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(equip.length, 3);
  assert.ok(equip.some((e) => e.name === 'Amuleto de Neruíte'));

  assert.equal((await readDocs('pub-best-art-consumiveis')).filter(([k]) => k.startsWith('!items!')).length, 7);
  assert.equal((await readDocs('pub-best-art-tesouros')).filter(([k]) => k.startsWith('!items!')).length, 24);
  assert.equal((await readDocs('pub-best-art-tabelas')).filter(([k]) => k.startsWith('!tables!')).length, 12);
  assert.equal((await readDocs('pub-best-art-diarios')).filter(([k]) => k.startsWith('!journal!')).length, 7);
  assert.equal((await readDocs('pub-best-art-macros')).filter(([k]) => k.startsWith('!macros!')).length, 7);

  // Regressões v3.9.1: race grants UUID reais, Roca + Ninho de Roca, Príncipe Centauro completo
  const validPowerIds = new Set(poderes.map((p) => p._id));
  for (const r of races) {
    for (const g of r.system?.grants || []) {
      for (const ch of g?.choices || []) {
        const pid = String(ch.uuid || '').split('.').pop();
        assert.ok(validPowerIds.has(pid), `Race "${r.name}" grant UUID quebrado: ${ch.uuid}`);
      }
    }
  }
  const roca = npcs.find((a) => a.name === 'Roca');
  assert.ok(roca && !/catalogad[ao] no Besti/i.test(roca.system.detalhes.biography.value), 'Roca deve ter lore real do PDF');
  const pc = npcs.find((a) => a.name === 'Príncipe Centauro');
  assert.ok(pc && pc.system.atributos.int.value === 0 && pc.system.atributos.car.value === 1, 'Príncipe Centauro Int=0, Car=1');
  assert.equal(pc.system.pericias.sobr.value, 22);
  assert.ok(!/Pistoleiro mec/i.test(pc.system.detalhes.biography.value), 'Príncipe Centauro sem vazamento de Pistoleiro mecânico');
  const pcItems = actorDocs.filter(([k]) => k.startsWith(`!actors.items!${pc._id}.`)).map(([, d]) => d);
  assert.ok(pcItems.some((i) => i.type === 'magia' && i.name === 'Coluna de Chamas'), 'Príncipe Centauro deve possuir magias');
  assert.ok(pcItems.some((i) => i.name === 'Medo de Altura'), 'Príncipe Centauro deve possuir Medo de Altura');
});

test('Gate D26 bloqueia conjunções em nomes de arma, palavras duplicadas, ícones quebrados e multiforma sem arma', () => {
  const { checkPackD26Hygiene } = require('./lib/d26-hygiene-rules');
  const { scanPdfPages } = require('./audit-pdf-completeness');

  const badDocs = [
    { key: '!actors!a1', doc: { _id: 'a1', type: 'npc', name: 'Saedius Teste', system: { detalhes: { biography: { value: '<p>Equipamento: gládio gládio certeiro.</p>' } } } } },
    { key: '!actors!a2', doc: { _id: 'a2', type: 'npc', name: 'Lobisomem Teste', system: { detalhes: { biography: { value: '<p>Mudança de Forma: Forma Híbrida.</p>' } } } } },
    { key: '!actors.items!a1.w1', doc: { _id: 'w1', type: 'arma', name: 'E chifres' } },
    { key: '!tables!t1', doc: { _id: 't1', name: 'Tabela Teste', img: 'systems/tormenta20/icons/poderes/concedidos-morte.webp' } }
  ];
  const errs = checkPackD26Hygiene(badDocs, { strict: true });
  assert.ok(errs.some((e) => e.message.includes('conjunção/pontuação')));
  assert.ok(errs.some((e) => e.message.includes('gládio gládio')));
  assert.ok(errs.some((e) => e.message.includes('não verificado/quebrado')));
  assert.ok(errs.some((e) => e.message.includes('multiforma')));

  const scan = scanPdfPages([{
    pagina: 1,
    texto: 'Controlar Licantropia (Poder de Destino)\nCorpo a Corpo Conforme sua forma.\nTesouro: CD 32 para extrair.\nMaterial Especial T$ 300 0,5 espaço\nTabela 1: Poderes de Raça\nErrata: Bestiário de Arton\nFor 7, Des 2, Con 4, Int -5\nDefesa 52, Fort +30\nEspada de sombras x3 +52 (4d12+10)'
  }]);
  assert.equal(scan.extractablePages.length, 1);
  assert.equal(scan.itemSpecPages.length, 1);
  assert.equal(scan.parentheticalDefs.length, 1);
  assert.equal(scan.multiFormPages.length, 1);
  assert.equal(scan.swappedColPages.length, 1);
  assert.equal(scan.multiHitWeapons.length, 1);
  assert.equal(scan.specialSubsystems.length, 1);
  assert.ok(scan.tables.some(([id]) => id === '1'));
});

test('Gate D27 bloqueia poder blob/lixo, empunhadura uma-mao, proposito inválido, voz genérica, movement plano, parceiro sem AE, equipado=true e custo>0 passivo', () => {
  const { checkPackD27Fidelity } = require('./lib/d27-actor-fidelity-rules');
  const bad = [
    { key: '!actors.items!a1.p1', doc: { type: 'poder', name: 'Habilidades de Teste' } },
    { key: '!actors.items!a1.p2', doc: { type: 'poder', name: 'Deslocamento' } },
    { key: '!actors.items!a1.w1', doc: { type: 'arma', name: 'Arco Teste', system: { proposito: 'ataque-a-distancia', empunhadura: 'uma-mao' } } },
    { key: '!actors!a1', doc: { type: 'npc', name: 'NPC Teste', system: { attributes: { movement: { walk: 9 } }, detalhes: { resistencias: 'redução de fogo 10', biography: { value: '<p>surge no horizonte (ND 5) Registro de campo referente a NPC Teste</p>' } }, tracos: { resistencias: {} } } } },
    { key: '!items!p2', doc: { type: 'poder', name: 'Poder Teste', system: { ativacao: { custo: 2, execucao: 'passive' } } } },
    { key: '!items!p3', doc: { type: 'poder', name: 'Parceiro: Teste Sem AE', effects: [] } },
    { key: '!items!e1', doc: { type: 'equipamento', name: 'Arma Falsa', system: { tipo: 'arma', equipado: true } } }
  ];
  const errs = checkPackD27Fidelity(bad, { strict: true });
  assert.ok(errs.some((e) => e.message.includes('blob')));
  assert.ok(errs.some((e) => e.message.includes('inválido/truncado')));
  assert.ok(errs.some((e) => e.message.includes('proposito')));
  assert.ok(errs.some((e) => e.message.includes('uma-mao')));
  assert.ok(errs.some((e) => e.message.includes('movement.walk')));
  assert.ok(errs.some((e) => e.message.includes('genérica')));
  assert.ok(errs.some((e) => e.message.includes('genérico')));
  assert.ok(errs.some((e) => e.message.includes('não está estruturado')));
  assert.ok(errs.some((e) => e.message.includes('execucao="passive"')));
  assert.ok(errs.some((e) => e.message.includes('Parceiro sem ActiveEffects')));
  assert.ok(errs.some((e) => e.message.includes('equipado=true')));
  assert.ok(errs.some((e) => e.message.includes('system.tipo="arma"')));
});

test('Gate D28 bloqueia vazamento de statblock na biografia e títulos corrompidos de poderes', () => {
  const { checkPackD27Fidelity } = require('./lib/d27-actor-fidelity-rules');
  const leakedBio = [
    '<blockquote style="border-left:5px solid #800000">"Fala única."</blockquote>',
    '<blockquote style="border-left:5px solid #006400">"Reporte único."</blockquote>',
    '<p>Descrição inicial. Perícias Atletismo +9, Furtividade +4. Equipamento Armadura de couro.</p>',
    '<p>Fonte: Bestiário de Arton, p. 10</p>'
  ].join('');
  const bad = [
    { key: '!actors!a1', doc: { type: 'npc', name: 'Javali Teste', system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { resistencias: '', biography: { value: leakedBio } } } } },
    { key: '!actors.items!a1.p1', doc: { type: 'poder', name: 'Aspecto de Aspecto de Megalokk' } },
    { key: '!actors.items!a1.p2', doc: { type: 'poder', name: 'Elfa-do-gelo Elfa-do-gelo' } },
    { key: '!actors.items!a1.p3', doc: { type: 'poder', name: 'Traço Especial (• Cauda)' } },
    { key: '!actors.items!a1.p4', doc: { type: 'poder', name: 'Pesadelo de' } }
  ];
  const errs = checkPackD27Fidelity(bad, { strict: true });
  assert.ok(errs.some((e) => e.message.includes('Gate D28') && e.message.includes('Perícias')), 'Deve bloquear vazamento de Perícias na bio');
  assert.ok(errs.filter((e) => e.message.includes('título corrompido')).length === 4, 'Deve bloquear os 4 títulos corrompidos');
});

test('Gate D29 valida todos os subtipos (npc, hazard, arma, equipamento, consumivel, tesouro, magia, poder, classe, race, comodo) sem falso positivo', () => {
  const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');
  const okProse = [
    {
      key: '!actors!a0',
      doc: {
        type: 'npc',
        name: 'Guerreiro Teste',
        system: {
          attributes: { movement: { walk: { base: 9, bonus: [] } } },
          tracos: { resistencias: { dano: { base: 5 } } },
          detalhes: { source: 'Teste, p. 1', biography: { value: '<blockquote>"Lute!"</blockquote><blockquote>"Relato."</blockquote><p>No combate corpo a corpo se destaca pela bravura.</p><p>Fonte: Teste, p. 1</p>' } }
        }
      }
    },
    { key: '!items!c1', doc: { type: 'classe', name: 'Frade Teste', system: { pvPorNivel: 3, pmPorNivel: 6 } } }
  ];
  assert.equal(checkUniversalPackRules(okProse, { strict: true }).length, 0, 'Prosa "combate corpo a corpo se" não deve gerar falso positivo');

  const badDocs = [
    { key: '!actors!a1', doc: { type: 'npc', name: 'NPC Plano', system: { attributes: { movement: { walk: 9 } }, tracos: { resistencias: { magia: {} } }, detalhes: { biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Perícias Atletismo +9.</p>' } } } } },
    { key: '!actors!h1', doc: { type: 'hazard', name: 'Perigo Vazio', system: { detalhes: {} } } },
    { key: '!items!w1', doc: { type: 'arma', name: 'E Espada', system: { proposito: 'ataque-a-distancia', empunhadura: 'uma-mao', dano: '', preco: -1, espacos: 1 } } },
    { key: '!items!e1', doc: { type: 'equipamento', name: 'Eq Ruim', system: { tipo: 'arma', preco: 10, espacos: 1 } } },
    { key: '!items!cn1', doc: { type: 'consumivel', name: 'Poção Zero', system: { preco: -5, qtd: 0, espacos: 1 } } },
    { key: '!items!t1', doc: { type: 'tesouro', name: 'Gema', system: { preco: 100, espacos: 0, description: { value: '' } } } },
    { key: '!items!m1', doc: { type: 'magia', name: 'Magia Inválida', system: { circulo: 9, tipo: 'xyz', escola: 'zzz' } } },
    { key: '!actors.items!a1.p1', doc: { type: 'poder', name: 'Prece de' } },
    { key: '!items!cl1', doc: { type: 'classe', name: 'Classe Inválida', system: {} } },
    { key: '!items!r1', doc: { type: 'race', name: 'Raça Inválida', system: {} } },
    { key: '!items!cm1', doc: { type: 'comodo', name: 'Cômodo Negativo', system: { preco: -10 } } }
  ];
  const errs = checkUniversalPackRules(badDocs, { strict: true }).filter((i) => i.severity === 'error');
  for (const tag of ['[npc]', '[hazard]', '[arma]', '[equipamento]', '[consumivel]', '[tesouro]', '[magia]', '[poder]', '[classe]', '[race]', '[comodo]']) {
    assert.ok(errs.some((e) => e.message.includes(tag)), `Gate D29 deve reportar erro para ${tag}`);
  }
});

test('stripRedundantSpeedText preserva vírgula decimal e inferDamageAndHealRolls infere rolagens canônicas sem falsos positivos', () => {
  const { stripRedundantSpeedText } = require('./lib/d24-token-rules');
  const { inferDamageAndHealRolls } = require('./lib/d29-universal-schema-rules');

  assert.equal(stripRedundantSpeedText('1,5m (1q), natação 3m (2q)'), '');
  assert.equal(stripRedundantSpeedText('9m (6q), sem redução por terreno difícil'), 'sem redução por terreno difícil');
  assert.equal(stripRedundantSpeedText('6m (4q), voo 12m (8q)'), '');

  const heal = inferDamageAndHealRolls({ type: 'consumivel', name: 'Poção', system: { description: { value: '<p>Cura 2d8+2 PV.</p>' } } });
  assert.equal(heal.length, 1);
  assert.equal(heal[0].parts[0][0], '2d8+2');
  assert.equal(heal[0].parts[0][1], 'curapv');

  const pmRec = inferDamageAndHealRolls({ type: 'consumivel', name: 'Essência de mana', system: { description: { value: '<p>Você recupera 1d4 pontos de mana.</p>' } } });
  assert.equal(pmRec.length, 1);
  assert.equal(pmRec[0].parts[0][1], 'curapm');

  const poison = inferDamageAndHealRolls({ type: 'consumivel', name: 'Peçonha comum', system: { description: { value: '<p>A vítima perde 1d12 pontos de vida.</p>' } } });
  assert.equal(poison.length, 1);
  assert.equal(poison[0].parts[0][1], 'perda');

  const pmLoss = inferDamageAndHealRolls({ type: 'poder', name: 'Pesadelo de Fracasso', system: { description: { value: '<p>A criatura perde 1d6 PM.</p>' } } });
  assert.equal(pmLoss.length, 1);
  assert.equal(pmLoss[0].type, 'formula');

  const fire = inferDamageAndHealRolls({ type: 'consumivel', name: 'Bomba', system: { description: { value: '<p>Criaturas sofrem 6d6 pontos de dano de fogo.</p>' } } });
  assert.equal(fire.length, 1);
  assert.equal(fire[0].parts[0][1], 'fogo');

  // Negativos: Parceiro, redução de dano de queda, duração em dias, invocação
  assert.equal(inferDamageAndHealRolls({ type: 'poder', name: 'Parceiro: Grifilho', system: { description: { value: '<p>Causa 2d6 pontos de dano de fogo.</p>' } } }).length, 0);
  assert.equal(inferDamageAndHealRolls({ type: 'consumivel', name: 'Baga Celeste Cozida', system: { description: { value: '<p>O dano de queda que você sofre é reduzido em –1d6.</p>' } } }).length, 0);
  assert.equal(inferDamageAndHealRolls({ type: 'poder', name: 'Filactério', system: { description: { value: '<p>Retorna recuperado em 1d10 dias.</p>' } } }).length, 0);
  assert.equal(inferDamageAndHealRolls({ type: 'poder', name: 'Crias', system: { description: { value: '<p>Cospe 2d6 serpentes em alcance curto.</p>' } } }).length, 0);
});

test('Gate D30 valida integridade integral de magias e efeitos onuse (aprimoramentos + description)', () => {
  const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');
  const badSpell = [
    {
      key: '!items!sp1',
      doc: {
        _id: 'sp1',
        type: 'magia',
        name: 'Conjurar Teste',
        system: {
          circulo: 2, tipo: 'arc', escola: 'con',
          aprimoramentos: [],
          description: { value: '<p>Efeito base.</p><p><strong>+2 PM:</strong> aumenta em +1.</p>' }
        }
      }
    },
    {
      key: '!items.effects!sp1.ef1',
      doc: { _id: 'ef1', name: '+2 PM: +1', description: '', flags: { tormenta20: { onuse: true, custo: '2', tormenta20: { aumenta: true } } } }
    },
    {
      key: '!items!cn2',
      doc: { _id: 'cn2', type: 'consumivel', name: 'Poção Sem Roll', system: { preco: 30, qtd: 1, espacos: 0.5, description: { value: '<p>Cura 2d8+2 PV.</p>' }, rolls: [] } }
    },
    {
      key: '!actors!aNoSrc',
      doc: {
        _id: 'aNoSrc', type: 'npc', name: 'NPC Sem Fonte',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: '', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Texto limpo.</p>' } } }
      }
    }
  ];
  const errs = checkUniversalPackRules(badSpell, { strict: true });
  assert.ok(errs.some((e) => e.message.includes('Gate D30') && e.message.includes('aprimoramentos está vazio')));
  assert.ok(errs.some((e) => e.message.includes('Gate D30') && e.message.includes('sem e.description')));
  assert.ok(errs.some((e) => e.message.includes('Gate D30') && e.message.includes('aninhado')));
  assert.ok(errs.some((e) => e.message.includes('Gate D30') && e.message.includes('[consumivel]')));
  assert.ok(errs.some((e) => e.message.includes('Gate D30') && e.message.includes('source ausente')));
});

test('Gate D31 bloqueia biografia boilerplate e vazamento de habilidades/parceiros', () => {
  const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');
  const bad = [
    {
      key: '!actors!b1',
      doc: {
        _id: 'b1', type: 'npc', name: 'Roca Teste',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: 'T', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Roca é uma ameaça do tipo Animal catalogada no Bestiário de Arton (ND 11).</p>' } } }
      }
    },
    {
      key: '!actors!b2',
      doc: {
        _id: 'b2', type: 'npc', name: 'Centauro Teste',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: 'T', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Agarrar Aprimorado (Livre) Cauda teste.</p>' } } }
      }
    }
  ];
  const errs = checkUniversalPackRules(bad, { strict: true });
  assert.ok(errs.some((e) => e.message.includes('Gate D31') && e.message.includes('boilerplate')));
  assert.ok(errs.some((e) => e.message.includes('Gate D31') && e.message.includes('vazamento')));
});

test('Gate D31 bloqueia tesouro truncado, validateSpec bloqueia race grant UUID quebrado e audit:pdf v5 detecta Tesouro Especial', async () => {
  const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');
  const { scanPdfPages } = require('./audit-pdf-completeness');
  const { withReadOnlyPack } = require('./pack-discovery');
  const path = require('path');

  // 1. Tesouro truncado em ponto de milhar ou parêntese aberto
  const truncErrs = checkUniversalPackRules([
    {
      key: '!actors!t1',
      doc: {
        _id: 't1', type: 'npc', name: 'Truncado Milhar',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: 'T', tesouro: 'Lascas (CD 31, vale T$ 4.', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Lore limpa.</p>' } } }
      }
    }
  ], { strict: true });
  assert.ok(truncErrs.some((e) => e.message.includes('Gate D31') && e.message.includes('tesouro truncado')));

  // 2. Write-time Gate D10 v2 em validateSpec
  const raceId = detId('T:d10v2:race');
  const podId = detId('T:d10v2:poder-real');
  const badUuid = `Compendium.compendios-para-t20.test-poderes.Item.${detId('T:d10v2:errado')}`;
  const raceErrs = validateSpec({
    id: 'TEST-D10V2',
    packPrefix: 'test',
    basePath: 'packs/test',
    items: [
      {
        item: {
          _id: podId, name: 'Poder Real', type: 'poder',
          img: 'systems/tormenta20/icons/poderes/gerais/combate.webp',
          effects: [],
          system: { tipo: 'racial', subtipo: 'elfo', ativacao: { execucao: 'passive', custo: 0 }, description: { value: '<p>Ok.</p>' } }
        },
        effects: []
      },
      {
        item: {
          _id: raceId, name: 'Raça Teste', type: 'race',
          img: 'systems/tormenta20/icons/racas/elfo.webp',
          effects: [],
          system: {
            atributosDinamicos: { value: {}, description: '' },
            grants: [{ title: 'Habilidades', desc: '', type: 'items', choices: [{ uuid: badUuid }] }]
          }
        },
        effects: []
      }
    ]
  });
  assert.ok(raceErrs.some((e) => e.includes('Gate D10 v2') && e.includes('grant UUID inexistente')));

  // 3. audit:pdf v5 detecta Tesouro Especial (veja ...)
  const pdfRep = scanPdfPages([{ pagina: 153, texto: 'Roca ND 11\nTesouro Especial (veja Ninho de Rocas).\n' }]);
  assert.equal(pdfRep.specialTreasures.length, 1);
  assert.match(pdfRep.specialTreasures[0].text, /Ninho de Rocas/i);

  // 4. Regressão real em PUB-BESTIARIO-DE-ARTON (navios fantasmas pp. 125/127 + 4 tesouros)
  const amDir = path.resolve(__dirname, '..', 'packs/publicacoes/bestiario-de-arton/pub-best-art-ameacas');
  const byName = new Map();
  await withReadOnlyPack(amDir, async (db) => {
    for await (const [k, raw] of db.iterator()) {
      if (!k.startsWith('!actors!')) continue;
      const d = JSON.parse(raw);
      byName.set(d.name, d);
    }
  });
  const vel = byName.get('Veleiro de Piratas Condenados');
  assert.equal(vel.system.atributos.des.value, 2);
  assert.equal(vel.system.atributos.con.value, 3);
  assert.equal(vel.system.atributos.int.value, 3);
  assert.equal(vel.system.atributos.car.value, 6);
  assert.equal(vel.system.attributes.defesa.base, 46);
  assert.equal(vel.system.pericias.inti.value, 21);
  assert.equal(vel.system.pericias.pilo.value, 25);

  const prof = byName.get('O Profano');
  assert.equal(prof.system.atributos.des.value, 1);
  assert.equal(prof.system.atributos.con.value, 4);
  assert.equal(prof.system.atributos.sab.value, 3);
  assert.equal(prof.system.atributos.car.value, 8);
  assert.equal(prof.system.attributes.defesa.base, 62);
  assert.equal(prof.system.pericias.inic.value, 17);
  assert.equal(prof.system.pericias.perc.value, 21);
  assert.equal(prof.system.pericias.inti.value, 26);
  assert.equal(prof.system.pericias.pilo.value, 30);

  for (const [nm, expected] of [
    ['Pistoleiro Mecânico', 'T$ 1.000'],
    ['Campeão de Mitral', 'T$ 4.000'],
    ['Lagarto-de-Megalon', 'T$ 2.560'],
    ['Mecanófago', 'T$ 3.000']
  ]) {
    assert.ok(String(byName.get(nm)?.system?.detalhes?.tesouro || '').includes(expected), `${nm} deve conter ${expected}`);
  }
});

test('Gate D25 bloqueia chaves inválidas em !actors.items.effects! e Gate D31 bloqueia sentidos.custom/poder embutido vazado', () => {
  const { checkV3OriginEffects } = require('./validate-spec-conformance');
  const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');
  const aId = detId('T:d25emb:a');
  const iId = detId('T:d25emb:i');
  const eId = detId('T:d25emb:e');
  const d25Res = checkV3OriginEffects('PUB-AMEACAS-DE-ARTON', 'test-ameacas', [
    {
      key: `!actors.items.effects!${aId}.${iId}.${eId}`,
      doc: { _id: eId, name: 'Determinação Primal', changes: [{ key: 'system.tracos.resistencias.magia.bonus', mode: 2, value: '5' }] }
    }
  ]);
  assert.equal(d25Res.bad, 1);

  const d31Errs = checkUniversalPackRules([
    {
      key: '!actors!s1',
      doc: {
        _id: 's1', type: 'npc', name: 'Centauro Sentidos Vazados',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } }, sentidos: { custom: 'Defesa 53, Fort +30, Ref +16' } }, detalhes: { source: 'T', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Lore limpa.</p>' } } }
      }
    },
    {
      key: '!actors.items!s1.p1',
      doc: { _id: 'p1', type: 'poder', name: 'Poder Com Rodapé', system: { description: { value: '<p>Texto válido. 173 Criaturas 174</p>' } } }
    }
  ], { strict: true });
  assert.ok(d31Errs.some((e) => e.message.includes('sentidos.custom')));
  assert.ok(d31Errs.some((e) => e.message.includes('poder embutido')));

  // Gate D31 v3: bullets/PM/fragmentos de regra (Mestre da Feitiçaria Rubra, Falso Vidente)
  const v3Errs = checkUniversalPackRules([
    {
      key: '!actors!r1',
      doc: {
        _id: 'r1', type: 'npc', name: 'Mestre Rubro Teste',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: 'T', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>• Flecha Ácida (Padrão, 4 PM) causa 4d6 pontos de dano.</p>' } } }
      }
    },
    {
      key: '!actors!r2',
      doc: {
        _id: 'r2', type: 'npc', name: 'Falso Vidente Teste',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: 'T', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>º ou 2º círculo são vendidos com 20% de desconto.</p>' } } }
      }
    },
    {
      key: '!actors!r3',
      doc: {
        _id: 'r3', type: 'npc', name: 'Saqueador Teste',
        system: { attributes: { movement: { walk: { base: 9, bonus: [] } } }, detalhes: { source: 'T', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Salamandra plebeia Salamandra plebeia guerreiros das Sanguinárias.</p>' } } }
      }
    },
    {
      key: '!items!a1',
      doc: {
        _id: 'a1', type: 'equipamento', name: 'Armadura Penalidade Positiva',
        system: { tipo: 'pesada', preco: 100, espacos: 5, armadura: { value: 6, penalidade: 5, maxAtr: 4 } }
      }
    }
  ], { strict: true });
  assert.ok(v3Errs.filter((e) => e.message.includes('bloco de regra')).length >= 2);
  assert.ok(v3Errs.some((e) => e.message.includes('cabeçalho duplicado')));
  assert.ok(v3Errs.some((e) => e.message.includes('armadura.penalidade')));

  // Regressão splitAtomicAbilities: glifo PDF ". e " (Catóblepa -> Olhar Letal) e pontuação em título (Anão Brigão -> Parô, Paró!)
  const { splitAtomicAbilities } = require('./bestiario-de-arton/parse-bestiario-utils');
  const catNames = splitAtomicAbilities('Mugido Enganador (Movimento) Atrai criaturas em 30m. Encantamento. e Olhar Letal No início do turno, teste de Reflexos.', 'Catóblepa', 'Muuu.').map((i) => i.name);
  assert.ok(catNames.includes('Mugido Enganador') && catNames.includes('Olhar Letal'), `Catóblepa split falhou: ${catNames}`);
  const anaoNames = splitAtomicAbilities('Puxar Briga (Completa) Incita uma briga na taverna. Uma vez por cena. Parô, Paró! (Reação) Finge rendição dramática.', 'Anão Brigão', 'Ei!').map((i) => i.name);
  assert.ok(anaoNames.includes('Puxar Briga') && anaoNames.includes('Parô, Paró!'), `Anão Brigão split falhou: ${anaoNames}`);
});

test('Integridade estrutural de PUB-GUIA-DE-NPCS (9 packs, 97 atores, 43 itens, 7 tabelas, 6 diários, 6 macros), small-caps universal e Gate D32', async () => {
  const pathMod = require('path');
  const { withReadOnlyPack } = require('./pack-discovery');
  const { normalizeSmallCaps, detectSmallCapsLeak } = require('./lib/smallcaps-normalizer');
  const { checkUniversalPackRules } = require('./lib/d29-universal-schema-rules');

  const norm = normalizeSmallCaps('Defesa66, fort+22, ref+36, von+30 Vontade PontosDe vIDa2.400 corPoa corPoMordida À DIstâncIaArco for 0, Des –1, con 1, Int 1, sab 1, car 4');
  assert.ok(norm.includes('Defesa 66') && norm.includes('Vontade') && !norm.includes('Von tade') && norm.includes('Pontos de Vida 2.400') && norm.includes('Corpo a Corpo') && norm.includes('À Distância') && norm.includes('For 0, Des –1'));
  assert.equal(detectSmallCapsLeak('Vontade 15 e Defesas do Templo'), null);
  assert.ok(detectSmallCapsLeak('InIcIatIva +10'));

  const d32Errs = checkUniversalPackRules([
    {
      key: '!actors!g1',
      doc: { _id: 'g1', type: 'npc', name: 'Teste D32', system: { attributes: { movement: { walk: { base: 6, bonus: [] } } }, detalhes: { source: 'T', movimento: '6m (4q) Povo de Arton', biography: { value: '<blockquote>"a"</blockquote><blockquote>"b"</blockquote><p>Lore limpa.</p>' } } } }
    },
    {
      key: '!actors.items!g1.p1',
      doc: { _id: 'p1', type: 'poder', name: 'À DIstâncIa Arco', system: { ativacao: { execucao: 'passive', custo: 0 }, description: { value: '<p>InIcIatIva +10</p>' } } }
    }
  ], { strict: true });
  assert.ok(d32Errs.some((e) => e.message.includes('Gate D32') && e.message.includes('cabeçalho corrido')));
  assert.ok(d32Errs.some((e) => e.message.includes('Gate D32') && e.message.includes('small-caps')));

  const base = pathMod.join(__dirname, '..', 'packs', 'publicacoes', 'guia-de-npcs');
  const readDocs = async (pn) => withReadOnlyPack(pathMod.join(base, pn), async (db) => {
    const out = [];
    for await (const [k, raw] of db.iterator()) out.push([k, typeof raw === 'string' ? JSON.parse(raw) : raw]);
    return out;
  });

  const actorDocs = await readDocs('pub-guia-npcs-ameacas');
  const actors = actorDocs.filter(([k, d]) => k.startsWith('!actors!') && d.type === 'npc').map(([, d]) => d);
  assert.equal(actors.length, 97);
  assert.ok(actors.every((a) => String(a.prototypeToken?.texture?.src || '').includes('/assets/tokens/2mtt/')));
  for (const minion of ['Guarda-Costas de Elite', 'Sapo de Batalha', 'Capanga da Irmandade', 'Capanga (Mercador Desonesto)']) {
    assert.ok(actors.some((a) => a.name === minion), `Lacaio ausente: ${minion}`);
  }

  const podDocs = await readDocs('pub-guia-npcs-poderes');
  const poderes = podDocs.filter(([k]) => k.startsWith('!items!')).map(([, d]) => d);
  assert.equal(poderes.length, 18);
  assert.equal(poderes.filter((p) => p.system?.subtipo === 'concedido').length, 4);
  assert.ok(poderes.some((p) => p.name === 'Ginete Altivo'), 'Ginete Altivo (Hippion, p. 20) ausente');
  assert.ok(poderes.some((p) => p.name === 'Salto Anurídeo'), 'Salto Anurídeo (Inghlblhpholtsgt, p. 23) ausente');
  assert.equal(poderes.filter((p) => /^(Parceiro|Montaria):/.test(p.name)).length, 8);
  assert.equal(poderes.filter((p) => p.name.startsWith('Truque Mercenário:')).length, 6);

  const magDocs = await readDocs('pub-guia-npcs-magias');
  assert.equal(magDocs.filter(([k]) => k.startsWith('!items!')).length, 1);
  assert.ok(magDocs.some(([k, d]) => k.startsWith('!items.effects!') && d.flags?.tormenta20?.onuse && String(d.description || '').trim().length > 10));

  const armas = (await readDocs('pub-guia-npcs-armas')).filter(([k]) => k.startsWith('!items!'));
  const equips = (await readDocs('pub-guia-npcs-equipamentos')).filter(([k]) => k.startsWith('!items!'));
  const tes = (await readDocs('pub-guia-npcs-tesouros')).filter(([k]) => k.startsWith('!items!'));
  assert.equal(armas.length, 13);
  assert.ok(armas.some(([, d]) => d.name === 'Pistola-Tambor' && d.system?.preco === 2100));
  assert.equal(equips.length, 9);
  assert.equal(tes.length, 2);
  assert.ok(equips.every(([, d]) => d.system?.equipado === false && Number(d.system?.armadura?.penalidade || 0) <= 0));

  assert.equal((await readDocs('pub-guia-npcs-tabelas')).filter(([k]) => k.startsWith('!tables!')).length, 7);
  assert.equal((await readDocs('pub-guia-npcs-diarios')).filter(([k]) => k.startsWith('!journal!')).length, 6);
  assert.equal((await readDocs('pub-guia-npcs-macros')).filter(([k]) => k.startsWith('!macros!')).length, 6);
});
