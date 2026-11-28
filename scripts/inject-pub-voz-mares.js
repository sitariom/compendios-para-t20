#!/usr/bin/env node
/**
 * Injetor e Revalidador Canônico: A Voz das Marés (PUB-VOZ-DAS-MARES)
 *
 * 1. Revalida e migra os 8 atores legados de LEGADO-VOZ-DAS-MARES (Ameacas_T20),
 *    preservando seus _id originais, atualizando para tokens 2MTT PNG, 34/34 perícias,
 *    ícones verificados de valid-system-icons.json, Int -5 em Lacedon Lacerado,
 *    balas x10 em Kobold Patrulheiro e Símbolo Sagrado de Oceano em Nerites.
 * 2. Cria o Perigo Complexo "Sala de Mangue (Perigo Complexo ND 1)" (p. 12-13).
 * 3. Cria os itens da aventura em packs segregados por subtipo (armas, equipamentos,
 *    consumiveis, tesouros), além do diário completo, 3 tabelas e macro interativa.
 * 4. Remove as 8 cópias antigas de Ameacas_T20 e reescreve eventuais @UUIDs.
 */

const fs = require('fs');
const path = require('path');
const {
  buildActiveEffect,
  buildItem,
  buildHazardActor
} = require('./create-entry');
const {
  extractFromLegacyPack,
  revalidateLegacyActor,
  commitHierarchicalAndPurgeLegacy,
  VALID_STATS_AUTHOR
} = require('./legacy-revalidator');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_PACKS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'a-voz-das-mares');
const SOURCE_REF = 'Kit Introdutório de Tormenta20 — A Voz das Marés';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: VALID_STATS_AUTHOR
};

const LEGACY_ACTOR_IDS = [
  '2BmrArallXxZUgPR', // Minotauro Agiota
  '4G73juhBKoLBCKaD', // Lacedon Lacerado
  'NwYa6TWEc2vbjkZs', // Canceronte Filhote
  'Og81NruQOj2Z0Huo', // Seguidor de Nerites
  'ZLEu4zaPuBFhLFj7', // Nerites
  'ibK1Kdj9vZTj7q9N', // Kobold Patrulheiro
  'vSx6ZihEZ6Aw8OT8', // Gali-Gali
  'wcLwUURAQA1o8akm'  // Capanga de Deenar
];

const ICON = {
  socao: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  valentao: 'systems/tormenta20/icons/poderes/combate.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  lacerado: 'systems/tormenta20/icons/magias/condicao.webp',
  paralisia: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  autotomia: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  quebrarTudo: 'systems/tormenta20/icons/poderes/ameacas/quebrar-tudo.webp',
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  tridente: 'systems/tormenta20/icons/itens/equipamentos/tridente.webp',
  funda: 'systems/tormenta20/icons/itens/equipamentos/funda.webp',
  balas: 'systems/tormenta20/icons/itens/equipamentos/balas.webp',
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  armaduraAcolchoada: 'systems/tormenta20/icons/itens/equipamentos/armadura-acolchoada.webp',
  armaduraCouro: 'systems/tormenta20/icons/itens/equipamentos/armadura-couro.webp',
  gibaoEscamas: 'systems/tormenta20/icons/itens/equipamentos/couro-batido.webp',
  cotaMalha: 'systems/tormenta20/icons/itens/equipamentos/cota-malha.webp',
  couraca: 'systems/tormenta20/icons/itens/equipamentos/couraca.webp',
  simboloOceano: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  criaAguas: 'systems/tormenta20/icons/magias/controlar-agua.webp',
  dependenciaAgua: 'systems/tormenta20/icons/itens/gerais/agua-benta.webp',
  cacadorSubmarino: 'systems/tormenta20/icons/poderes/ameacas/faro.webp',
  soproMar: 'systems/tormenta20/icons/poderes/ameacas/sopro.webp',
  ataquePesado: 'systems/tormenta20/icons/poderes/combate.webp',
  pesteOportunista: 'systems/tormenta20/icons/ameacas/convocacoes/enxame-de-pestes.webp',
  valentaoMarinho: 'systems/tormenta20/icons/poderes/combate.webp',
  mangueHazard: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  balsamo: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
  essenciaMana: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  oleoBaleia: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  pocaoCura: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
  colarVozMares: 'systems/tormenta20/icons/itens/itens-magicos/colar-guardiao.webp',
  dadoNimb: 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp',
  braceleteOuro: 'systems/tormenta20/icons/itens/itens-magicos/bracelete-ouro.webp',
  perolaNegra: 'systems/tormenta20/icons/itens/itens-magicos/amuleto.webp',
  tabela: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  macro: 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp'
};

function makeSubItem(id, name, type, img, description, system, rawEffects = []) {
  const built = buildItem({ name, type, img, description, system, rolls: system?.rolls || [] });
  built._id = id;
  built.img = img;
  built.folder = null;
  built._stats = statsHeader;
  return { ...built, rawEffects };
}

function getActorOverrides(existingById) {
  return {
    '2BmrArallXxZUgPR': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/minotauro-agiota.png',
      resistencias: 'Nenhuma',
      equipamento: '',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('2BmrArallXxZUgPR')?.subDocs.find(i => i.name === 'Socão'), img: ICON.socao },
        { ...existingById.get('2BmrArallXxZUgPR')?.subDocs.find(i => i.name === 'Chifres'), img: ICON.chifres },
        { ...existingById.get('2BmrArallXxZUgPR')?.subDocs.find(i => i.name === 'Valentão'), img: ICON.valentao }
      ]
    },
    '4G73juhBKoLBCKaD': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/lacedon-lacerado.png',
      atributos: { for: 1, des: 2, con: 0, int: -5, sab: 1, car: 0 }, // Int — no PDF p. 19
      resistencias: 'Nenhuma',
      equipamento: '',
      cd: 13,
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('4G73juhBKoLBCKaD')?.subDocs.find(i => i.name === 'Garra'), img: ICON.garra },
        { ...existingById.get('4G73juhBKoLBCKaD')?.subDocs.find(i => i.name === 'Mordida'), img: ICON.mordida },
        { ...existingById.get('4G73juhBKoLBCKaD')?.subDocs.find(i => i.name === 'Lacerado'), img: ICON.lacerado },
        { ...existingById.get('4G73juhBKoLBCKaD')?.subDocs.find(i => i.name === 'Paralisia'), img: ICON.paralisia }
      ]
    },
    'NwYa6TWEc2vbjkZs': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/canceronte-filhote.png',
      tamanho: 'gra',
      resistencias: 'Nenhuma',
      equipamento: '',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('NwYa6TWEc2vbjkZs')?.subDocs.find(i => i.name === 'Garras'), img: ICON.garra },
        { ...existingById.get('NwYa6TWEc2vbjkZs')?.subDocs.find(i => i.name === 'Autotomia'), img: ICON.autotomia },
        { ...existingById.get('NwYa6TWEc2vbjkZs')?.subDocs.find(i => i.name === 'Quebrar Tudo!'), img: ICON.quebrarTudo }
      ]
    },
    'Og81NruQOj2Z0Huo': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/seguidor-de-nerites.png',
      resistencias: 'Nenhuma',
      equipamento: 'Armadura acolchoada, Lança x2',
      source: SOURCE_REF,
      replaceOrAddItems: [
        {
          ...existingById.get('Og81NruQOj2Z0Huo')?.subDocs.find(i => i.name === 'Lança'),
          img: ICON.lanca,
          system: {
            ...existingById.get('Og81NruQOj2Z0Huo')?.subDocs.find(i => i.name === 'Lança')?.system,
            qtd: 2
          }
        },
        { ...existingById.get('Og81NruQOj2Z0Huo')?.subDocs.find(i => i.name === 'Armadura Acolchoada'), img: ICON.armaduraAcolchoada },
        { ...existingById.get('Og81NruQOj2Z0Huo')?.subDocs.find(i => i.name === 'Cria das Águas'), img: ICON.criaAguas },
        { ...existingById.get('Og81NruQOj2Z0Huo')?.subDocs.find(i => i.name === 'Caçador Submarino'), img: ICON.cacadorSubmarino },
        { ...existingById.get('Og81NruQOj2Z0Huo')?.subDocs.find(i => i.name === 'Dependência de Água'), img: ICON.dependenciaAgua }
      ]
    },
    'ZLEu4zaPuBFhLFj7': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/nerites.png',
      resistencias: 'Nenhuma',
      equipamento: 'Gibão de escamas, símbolo sagrado de Oceano, tridente',
      cd: 14,
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('ZLEu4zaPuBFhLFj7')?.subDocs.find(i => i.name === 'Tridente'), img: ICON.tridente },
        { ...existingById.get('ZLEu4zaPuBFhLFj7')?.subDocs.find(i => i.name === 'Gibão de Escamas'), img: ICON.gibaoEscamas },
        { ...existingById.get('ZLEu4zaPuBFhLFj7')?.subDocs.find(i => i.name === 'Ataque Pesado'), img: ICON.ataquePesado },
        { ...existingById.get('ZLEu4zaPuBFhLFj7')?.subDocs.find(i => i.name === 'Cria das Águas'), img: ICON.criaAguas },
        { ...existingById.get('ZLEu4zaPuBFhLFj7')?.subDocs.find(i => i.name === 'Sopro do Mar'), img: ICON.soproMar },
        { ...existingById.get('ZLEu4zaPuBFhLFj7')?.subDocs.find(i => i.name === 'Dependência de Água'), img: ICON.dependenciaAgua }
      ]
    },
    'ibK1Kdj9vZTj7q9N': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/kobold-patrulheiro.png',
      tamanho: 'peq',
      resistencias: 'Nenhuma',
      equipamento: 'Armadura de couro, balas x10, funda, lança',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('ibK1Kdj9vZTj7q9N')?.subDocs.find(i => i.name === 'Lança'), img: ICON.lanca },
        { ...existingById.get('ibK1Kdj9vZTj7q9N')?.subDocs.find(i => i.name === 'Funda'), img: ICON.funda },
        { ...existingById.get('ibK1Kdj9vZTj7q9N')?.subDocs.find(i => i.name === 'Armadura de Couro'), img: ICON.armaduraCouro },
        { ...existingById.get('ibK1Kdj9vZTj7q9N')?.subDocs.find(i => i.name === 'Peste Oportunista'), img: ICON.pesteOportunista }
      ]
    },
    'vSx6ZihEZ6Aw8OT8': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/gali-gali.png',
      tamanho: 'min',
      resistencias: 'Nenhuma',
      equipamento: '',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('vSx6ZihEZ6Aw8OT8')?.subDocs.find(i => i.name === 'Mordida'), img: ICON.mordida }
      ]
    },
    'wcLwUURAQA1o8akm': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/capanga-de-deenar.png',
      resistencias: 'Nenhuma',
      equipamento: 'Lança',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...existingById.get('wcLwUURAQA1o8akm')?.subDocs.find(i => i.name === 'Lança'), img: ICON.lanca },
        { ...existingById.get('wcLwUURAQA1o8akm')?.subDocs.find(i => i.name === 'Cria das Águas'), img: ICON.criaAguas },
        { ...existingById.get('wcLwUURAQA1o8akm')?.subDocs.find(i => i.name === 'Valentão Marinho'), img: ICON.valentaoMarinho },
        { ...existingById.get('wcLwUURAQA1o8akm')?.subDocs.find(i => i.name === 'Dependência de Água'), img: ICON.dependenciaAgua }
      ]
    }
  };
}

async function run() {
  console.log('================================================================================');
  console.log('🌊 PROCESSANDO PUBLICAÇÃO #1 (T20_valido): A VOZ DAS MARÉS (PUB-VOZ-DAS-MARES)');
  console.log('================================================================================');

  // 1. Ler os 8 atores legados de Ameacas_T20 (ou já migrados em pub-voz-mares-ameacas se re-run)
  let legacyBundles = await extractFromLegacyPack('Ameacas_T20', { ids: LEGACY_ACTOR_IDS });
  let migratingFromLegacy = legacyBundles.length > 0;
  if (legacyBundles.length === 0) {
    legacyBundles = await extractFromLegacyPack('publicacoes/a-voz-das-mares/pub-voz-mares-ameacas', { ids: LEGACY_ACTOR_IDS });
  }
  if (legacyBundles.length !== LEGACY_ACTOR_IDS.length) {
    throw new Error(`Esperado ${LEGACY_ACTOR_IDS.length} atores de A Voz das Marés, encontrado ${legacyBundles.length}.`);
  }

  const byId = new Map(legacyBundles.map(b => [b._id, b]));
  const overridesMap = getActorOverrides(byId);

  const actorEntries = [];
  const uuidMap = new Map();

  for (const id of LEGACY_ACTOR_IDS) {
    const bundle = byId.get(id);
    const reval = revalidateLegacyActor(bundle, overridesMap[id]);
    const subEntries = [];
    for (const sd of reval.subDocs) {
      subEntries.push({ key: `!actors.items!${reval.actor._id}.${sd._id}`, val: sd });
    }
    for (const se of reval.subEffects) {
      subEntries.push({ key: `!actors.items.effects!${reval.actor._id}.${se.itemId}.${se.effect._id}`, val: se.effect });
    }
    for (const ae of reval.actorEffects) {
      subEntries.push({ key: `!actors.effects!${reval.actor._id}.${ae._id}`, val: ae });
    }
    actorEntries.push({ root: reval.actor, subEntries });

    if (migratingFromLegacy) {
      uuidMap.set(
        `Compendium.compendios-para-t20.Ameacas_T20.Actor.${id}`,
        `Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.${id}`
      );
    }
    console.log(`✓ Revalidado ator legado "${reval.actor.name}" (${id}) com ${reval.subDocs.length} subitens e ${Object.keys(reval.actor.system.pericias).length} perícias.`);
  }

  // 2. Perigo Complexo: Sala de Mangue (ND 1) (PDF p. 12-13)
  const mangueBuilt = buildHazardActor({
    name: 'Sala de Mangue (Perigo Complexo ND 1)',
    nd: '1',
    img: ICON.mangueHazard,
    goal: 'Atravessar a sala enlameada acumulando três sucessos antes de ficar atolado.',
    effects: '<p>Para atravessar, cada personagem precisa acumular <strong>3 sucessos</strong>. Para cada falha, o personagem afunda no lamaçal; ao acumular 3 falhas, precisa fazer um teste de <strong>Vontade (CD 14)</strong> para não ficar <em>abalado</em> pelo medo de morrer sufocado. Após a 4ª falha, não afunda mais, mas não consegue se mover sozinho e necessita da ajuda de um aliado.</p>',
    actions: '<ul><li><strong>Correr (Atletismo CD 15):</strong> Tenta correr pela lama antes de afundar. Sucesso por 10+ ou 20 natural conta como 2 sucessos (usa modificadores de corrida; pode substituir por Cavalgar ou Pilotagem).</li><li><strong>Equilibrar-se (Acrobacia CD 13):</strong> Usa escombros da sala para avançar sem afundar. Sucesso por 10+ ou 20 natural conta como 2 sucessos.</li><li><strong>Procurar Rota (Percepção CD 15):</strong> Analisa o terreno em busca de rota de fuga. Sucesso garante +5 nos testes para Correr e Equilibrar-se durante o perigo; falha dentro da sala faz afundar.</li><li><strong>Puxar Outro (Atletismo CD 20):</strong> Carrega aliado próximo (máx. 1 sucesso de diferença), contando 1 sucesso para ambos (+5 com corda ou vara de 3m). Falha faz ambos afundarem.</li></ul>'
  });
  const mangueId = 'pubVozMangueND01';
  mangueBuilt.actorDoc._id = mangueId;
  mangueBuilt.actorDoc.folder = null;
  mangueBuilt.actorDoc.prototypeToken.texture.src = ICON.mangueHazard;
  mangueBuilt.actorDoc._stats = statsHeader;
  mangueBuilt.actorDoc.system.detalhes.source = SOURCE_REF;
  actorEntries.push({ root: mangueBuilt.actorDoc, subEntries: [] });
  console.log(`✓ Perigo Complexo "Sala de Mangue (Perigo Complexo ND 1)" preparado.`);

  // 3. Itens da Aventura segregados por subtipo (PDF p. 9, 10, 14, 15)
  const armorItemEntries = [
    makeSubItem('pubVozEspadaLong', 'Espada Longa', 'arma', ICON.espadaLonga,
      '<p>Arma típica de soldados e guerreiros, esta espada de dois gumes tem lâmina reta medindo entre 80 cm e 1 m. Arma marcial: corpo a corpo, uma mão, 1d8, corte, crítico 19/x2. T$ 15.</p>',
      {
        tipoUso: 'sim', proposito: 'corpo-a-corpo', empunhadura: 'uma', alcance: 'none', preco: 15, espacos: 1, criticoM: 19, criticoX: 2, source: SOURCE_REF,
        rolls: [
          { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', '']] },
          { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8', 'corte', '']] }
        ]
      }),
    makeSubItem('pubVozEspadaCert', 'Espada Longa Certeira', 'arma', ICON.espadaLonga,
      '<p>Espada longa com melhoria <strong>certeira</strong> (+1 em testes de ataque), obtida como recompensa na Tabela 2-1 (resultado 9) da casa azul na Velha Malpetrim.</p>',
      {
        tipoUso: 'sim', proposito: 'corpo-a-corpo', empunhadura: 'uma', alcance: 'none', preco: 315, espacos: 1, criticoM: 19, criticoX: 2, source: SOURCE_REF,
        rolls: [
          { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['1', '', 'Certeira']] },
          { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8', 'corte', '']] }
        ]
      }),
    makeSubItem('pubVozLancaSimp1', 'Lança (A Voz das Marés)', 'arma', ICON.lanca,
      '<p>Qualquer arma feita com uma haste de madeira e uma ponta afiada, natural ou metálica. Pode ser arremessada em alcance curto. Arma simples: corpo a corpo, uma mão, 1d6, perfuração, crítico 20/x2. T$ 2.</p>',
      {
        tipoUso: 'sim', proposito: 'corpo-a-corpo', empunhadura: 'uma', alcance: 'short', preco: 2, espacos: 1, criticoM: 20, criticoX: 2, source: SOURCE_REF,
        rolls: [
          { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', '']] },
          { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6', 'perfuracao', '']] }
        ]
      }),
    makeSubItem('pubVozLancaCerte', 'Lança Certeira', 'arma', ICON.lanca,
      '<p>Lança aprimorada que fornece <strong>+1 em testes de ataque</strong>, encontrada entre os pertences dos capangas de Deenar na Velha Malpetrim (p. 10).</p>',
      {
        tipoUso: 'sim', proposito: 'corpo-a-corpo', empunhadura: 'uma', alcance: 'short', preco: 302, espacos: 1, criticoM: 20, criticoX: 2, source: SOURCE_REF,
        rolls: [
          { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['1', '', 'Certeira']] },
          { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6', 'perfuracao', '']] }
        ]
      })
  ];

  const equipItems = [
    makeSubItem('pubVozCotaMalha1', 'Cota de Malha', 'equipamento', ICON.cotaMalha,
      '<p>Longa veste de anéis metálicos interligados, formando uma malha flexível e resistente até os joelhos. Armadura pesada: Defesa +6, penalidade de armadura –2. T$ 150.</p>',
      { tipo: 'pesada', armadura: { value: 6, penalidade: -2, maxAtr: 2 }, equipado2: { slot: 0, type: 'body' }, espacos: 4, preco: 150, source: SOURCE_REF }),
    makeSubItem('pubVozCouraca001', 'Couraça', 'equipamento', ICON.couraca,
      '<p>Placa metálica que protege o peito e as costas sobre um casaco de couro. No Kit Introdutório (p. 9): Defesa +5, penalidade de armadura –4. T$ 500.</p>',
      { tipo: 'pesada', armadura: { value: 5, penalidade: -4, maxAtr: 2 }, equipado2: { slot: 0, type: 'body' }, espacos: 2, preco: 500, source: SOURCE_REF }),
    makeSubItem('pubVozCouracaRef', 'Couraça Reforçada', 'equipamento', ICON.couraca,
      '<p>Couraça com melhoria <strong>reforçada</strong>: fornece +1 na Defesa (total +6) e aumenta a penalidade de armadura em –1 (total –5). Tabela 2-1 (resultado 10).</p>',
      { tipo: 'pesada', armadura: { value: 6, penalidade: -5, maxAtr: 2 }, equipado2: { slot: 0, type: 'body' }, espacos: 2, preco: 800, source: SOURCE_REF }),
    makeSubItem('pubVozColarOceno', 'Voz das Marés (Cordão de Pérolas de Oceano)', 'equipamento', ICON.colarVozMares,
      '<p>Símbolo sagrado e relíquia de Oceano, o Deus dos Mares: um cordão de pérolas com uma concha enfeitada de pingente que emana energia divina. Roubado de um templo de Oceano pelo pai de Takifugo e venerado por Nerites na Área 6.</p>',
      { tipo: 'esoterico', equipado2: { slot: 0, type: 'hand' }, espacos: 0.5, preco: 0, source: SOURCE_REF }),
    makeSubItem('pubVozDadoNimb01', 'Dado de Nimb (Estalagem do Macaco Caolho)', 'equipamento', ICON.dadoNimb,
      '<p>Amuleto relacionado a Nimb encontrado nas ruínas da Estalagem do Macaco Caolho Empalhado (Tabela 1-2, resultado 6). O portador pode usá-lo para receber <strong>+2 em um único teste</strong> (desaparece após o uso). Devotos de Khalmyr e paladinos sofrem <strong>–2</strong> ao tentar usá-lo.</p>',
      {
        tipo: 'acessorio', equipado2: { slot: 0, type: 'hand' }, espacos: 0.5, preco: 0, source: SOURCE_REF,
        ativacao: { execucao: 'free', custo: 0, qtd: '1', condicao: 'Consome o dado após 1 teste', special: '' },
        rolls: [{ name: 'Bônus / Penalidade de Nimb', key: 'formula0', type: 'formula', parts: [['+2', '', '(+2 ou -2 p/ Khalmyr/Paladino)']] }]
      })
  ];

  const consumableItems = [
    makeSubItem('pubVozBalsamo001', 'Bálsamo Restaurador', 'consumivel', ICON.balsamo,
      '<p>Pasta verde e fedorenta feita de ervas medicinais. Usá-la é uma ação completa e recupera <strong>2d4</strong> pontos de vida. T$ 10.</p>',
      {
        tipo: 'alchemy', ativacao: { execucao: 'full', custo: 0, qtd: '', condicao: '', special: '' }, espacos: 0.5, preco: 10, source: SOURCE_REF,
        rolls: [{ name: 'Cura', key: 'cura0', type: 'dano', parts: [['2d4', 'curapv', '']] }]
      }),
    makeSubItem('pubVozEssenciaM1', 'Essência de Mana (A Voz das Marés)', 'consumivel', ICON.essenciaMana,
      '<p>Poção feita de ervas raras e compostos alquímicos que recupera energia pessoal. Beber a essência de mana é uma ação padrão e recupera <strong>1d4</strong> pontos de mana. T$ 50.</p>',
      {
        tipo: 'potion', ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' }, espacos: 0.5, preco: 50, source: SOURCE_REF,
        rolls: [{ name: 'Recuperar PM', key: 'pm0', type: 'formula', parts: [['1d4', '', 'PM']] }]
      }),
    makeSubItem('pubVozOleoBalei1', 'Óleo de Baleia', 'consumivel', ICON.oleoBaleia,
      '<p>Preparado alquímico destilado da gordura de baleia pelos elfos-do-mar. Usar uma ação padrão para aplicar o óleo em uma arma ou pacote de munições permite ignorar as penalidades de combate submerso até o fim da cena. T$ 30.</p>',
      {
        tipo: 'alchemy', ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' }, duracao: { value: 1, units: 'scene', special: '' }, espacos: 0.5, preco: 30, source: SOURCE_REF
      }),
    makeSubItem('pubVozPocaoCura1', 'Poção de Curar Ferimentos (A Voz das Marés)', 'consumivel', ICON.pocaoCura,
      '<p>Poção mágica que recupera ferimentos instantaneamente. Bebê-la é uma ação padrão e recupera <strong>2d8+2</strong> pontos de vida. T$ 30.</p>',
      {
        tipo: 'potion', ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' }, espacos: 0.5, preco: 30, source: SOURCE_REF,
        rolls: [{ name: 'Cura', key: 'cura0', type: 'dano', parts: [['2d8+2', 'curapv', '']] }]
      })
  ];

  const treasureItems = [
    makeSubItem('pubVozBraceletO1', 'Braceletes de Ouro (Capangas de Deenar)', 'tesouro', ICON.braceleteOuro,
      '<p>Par de braceletes de ouro encontrados entre os pertences dos capangas de Deenar nas ruínas da Velha Malpetrim (p. 10). Valor: T$ 25.</p>',
      { espacos: 0.5, preco: 25, qtd: 1, source: SOURCE_REF }),
    makeSubItem('pubVozPerolaNeg1', 'Pérola Negra (Nerites)', 'tesouro', ICON.perolaNegra,
      '<p>Pérola negra oferecida por Nerites (duas unidades no total, valor de T$ 140 cada) caso o grupo aceite negociar pacificamente e deixar seu povo em paz (p. 15, 18).</p>',
      { espacos: 0.1, preco: 140, qtd: 2, source: SOURCE_REF })
  ];

  const toSubEntries = (items, pfx) => items.map(it => {
    const sub = [];
    for (let i = 0; i < (it.rawEffects || []).length; i++) {
      const eff = buildActiveEffect({
        id: it.rawEffects[i]._id,
        name: it.rawEffects[i].name,
        img: it.img,
        origin: `Item.${it._id}`,
        changes: it.rawEffects[i].changes || []
      });
      sub.push({ key: `!items.effects!${it._id}.${eff._id}`, val: eff });
    }
    const clean = { ...it };
    delete clean.rawEffects;
    return { root: clean, subEntries: sub };
  });

  // 4. Diário Completo da Aventura
  const journalId = 'pubVozDiarioMain';
  const pages = [
    {
      _id: 'pubVozPg01Intro1',
      name: '1. Introdução & Resumo da Aventura',
      type: 'text',
      sort: 100000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<p><strong>A Voz das Marés</strong> é a aventura introdutória do <em>Kit Introdutório de Tormenta20</em> para personagens de nível 1.</p>
<p>Tudo começa em <strong>Nova Malpetrim</strong>, na taverna <em>O Polvo Canhoto</em>, durante o concurso de comidas apimentadas do taverneiro Mighel. Após uma confusão com @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.2BmrArallXxZUgPR]{Minotauros Agiotas}, os heróis escapam ou são soltos da guarda pelo misterioso elfo-do-mar <strong>Takifugo</strong>, que oferece <strong>T$ 400</strong> e frascos de @UUID[Compendium.compendios-para-t20.pub-voz-mares-consumiveis.Item.pubVozOleoBalei1]{Óleo de Baleia} para recuperarem o colar @UUID[Compendium.compendios-para-t20.pub-voz-mares-equipamentos.Item.pubVozColarOceno]{Voz das Marés} nas ruínas submersas da Velha Malpetrim.</p>`
      }
    },
    {
      _id: 'pubVozPg02Parte1',
      name: '2. Parte 1: Ardidos como Pimenta & Cenas 1–2',
      type: 'text',
      sort: 200000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<h2>Cena 1: Recepção Calorosa (O Polvo Canhoto)</h2>
<ul><li><strong>Concurso de Pimentas:</strong> Fortitude <strong>CD 12</strong> (camarão), <strong>CD 15</strong> (ostra) e <strong>CD 17</strong> (champom). Prêmio: T$ 50. 1ª falha deixa <em>frustrado</em>; 2ª falha desqualifica.</li><li><strong>Briga de Taverna:</strong> 4x @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.2BmrArallXxZUgPR]{Minotauro Agiota}.</li></ul>
<h2>Cena 2: Contatos Imediatos de Réu Primário</h2>
<ul><li><strong>Fuga da Guarda:</strong> 3 testes de Atletismo (CD 12), 2 sucessos escapam.</li><li><strong>Takifugo:</strong> Intuição CD 18 revela reserva; Investigação CD 20 descobre vínculo com Deenar Dhanariatis e que o colar é símbolo sagrado de Oceano.</li></ul>`
      }
    },
    {
      _id: 'pubVozPg03Cena03',
      name: '3. Parte 1: Cena 3 — Velha Malpetrim & Ar Molhado',
      type: 'text',
      sort: 300000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<h2>Cena 3: Caminhos da Velha Malpetrim</h2>
<p>Teste estendido de <strong>Sobrevivência CD 15</strong> (5 sucessos antes de 3 falhas). A cada 2 testes, role na @UUID[Compendium.compendios-para-t20.pub-voz-mares-tabelas.RollTable.pubVozTab11Encon]{Tabela 1-1: Encontros no Caminho}:</p>
<ol><li>1d4+1 @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.vSx6ZihEZ6Aw8OT8]{Gali-Gali}</li><li>2x @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.ibK1Kdj9vZTj7q9N]{Kobold Patrulheiro} (Percepção CD 14)</li><li>4x @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.wcLwUURAQA1o8akm]{Capanga de Deenar} (@UUID[Compendium.compendios-para-t20.pub-voz-mares-armas.Item.pubVozLancaCerte]{Lança Certeira}, @UUID[Compendium.compendios-para-t20.pub-voz-mares-tesouros.Item.pubVozBraceletO1]{Braceletes de Ouro})</li><li>O Fantasma do Macaco Caolho → role @UUID[Compendium.compendios-para-t20.pub-voz-mares-tabelas.RollTable.pubVozTab12Event]{Tabela 1-2: Eventos Estranhos}</li><li>Desabamentos (Percepção CD 15; Atletismo/Acrobacia CD 17 ou 2d6 impacto, Reflexos CD 18 reduz metade)</li><li>Onda / Ar Molhado (Reflexos CD 20)</li></ol>
<p><strong>Ar Molhado:</strong> permite respirar e falar embaixo d'água; magias de fogo falham mas gastam PM. Submerso: –2 ataque, –5 Percepção, natação via Atletismo, camuflagem e cobertura leves.</p>`
      }
    },
    {
      _id: 'pubVozPg04P2A1A3',
      name: '4. Parte 2: Áreas 1 a 3 (Mansão Azul)',
      type: 'text',
      sort: 400000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<p>Ao descansar no telhado antes de entrar na mansão, os personagens alcançam o <strong>nível 2</strong>.</p>
<ul><li><strong>Área 1 — Entrada:</strong> 2x @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.Og81NruQOj2Z0Huo]{Seguidor de Nerites} (Investigação CD 18 encontra tesouro na @UUID[Compendium.compendios-para-t20.pub-voz-mares-tabelas.RollTable.pubVozTab21Recom]{Tabela 2-1}).</li>
<li><strong>Área 2 — Salão de Entrada:</strong> @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.pubVozMangueND01]{Sala de Mangue (Perigo Complexo ND 1)}.</li>
<li><strong>Área 2.1 — Casa de Banho:</strong> @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.4G73juhBKoLBCKaD]{Lacedon Lacerado} + 1 tesouro na Tabela 2-1.</li>
<li><strong>Área 3 — Cozinha:</strong> @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.NwYa6TWEc2vbjkZs]{Canceronte Filhote} (pacífico salvo agredido), chave da Área 5, túnel oculto (Investigação CD 15) para Área 6.</li></ul>`
      }
    },
    {
      _id: 'pubVozPg05P2A4A6',
      name: '5. Parte 2: Áreas 4 a 6 & Confronto Final',
      type: 'text',
      sort: 500000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<ul><li><strong>Área 4 — Quarto:</strong> Armários (Investigação CD 17 → 1 tesouro) e baú trancado (Força/Ladinagem CD 20) com 4 @UUID[Compendium.compendios-para-t20.pub-voz-mares-consumiveis.Item.pubVozPocaoCura1]{Poções de Curar Ferimentos} e 1d4+1 @UUID[Compendium.compendios-para-t20.pub-voz-mares-consumiveis.Item.pubVozEssenciaM1]{Essências de Mana}.</li>
<li><strong>Área 5 — Corredor Eletrizante:</strong> Porta Força/Ladinagem CD 25 (ou chave da Área 3). Percepção/Sobrevivência CD 13 detecta enguias; Acrobacia/Atletismo CD 15 (3 sucessos, 1d6 eletricidade/falha; atravessar direto causa 6d6 eletricidade).</li>
<li><strong>Área 6 — Templo Improvisado:</strong> @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.ZLEu4zaPuBFhLFj7]{Nerites} + 4x @UUID[Compendium.compendios-para-t20.pub-voz-mares-ameacas.Actor.Og81NruQOj2Z0Huo]{Seguidor de Nerites}, sorvedouro oculto (Percepção CD 15 / Atletismo CD 15), 2 tesouros (Investigação CD 18) e o colar @UUID[Compendium.compendios-para-t20.pub-voz-mares-equipamentos.Item.pubVozColarOceno]{Voz das Marés}.</li></ul>`
      }
    },
    {
      _id: 'pubVozPg06Epilog',
      name: '6. Epílogo, Negociação & Ganchos',
      type: 'text',
      sort: 600000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<p><strong>Vilão? Eu?</strong> Testes de Diplomacia opostos à Vontade de Nerites podem abrir diálogo sobre Takifugo e Deenar Dhanariatis; ela oferece 2x @UUID[Compendium.compendios-para-t20.pub-voz-mares-tesouros.Item.pubVozPerolaNeg1]{Pérolas Negras} (T$ 140 cada) pela paz de seu povo.</p>
<p><strong>Epílogo:</strong> Entregar o colar rende T$ 400 de Takifugo, gerando ganchos em Altrim, represálias de Deenar e túneis desconhecidos sob a Velha Malpetrim.</p>`
      }
    }
  ].map(p => ({ ...p, _stats: statsHeader }));

  const journalDoc = {
    _id: journalId,
    name: 'A Voz das Marés — Aventura Completa (Kit Introdutório)',
    img: ICON.colarVozMares,
    folder: null,
    ownership: { default: -1 },
    pages: pages.map(p => p._id),
    _stats: statsHeader
  };

  // 5. Tabelas de Rolagem
  const buildResult = (id, range, text, documentCollection = null, documentId = null, img = ICON.tabela) => ({
    _id: id,
    type: documentId ? 'pack' : 'text',
    weight: 1,
    range,
    drawn: false,
    name: text.replace(/<[^>]+>/g, '').slice(0, 80),
    description: text,
    documentCollection: documentCollection || '',
    documentId: documentId || '',
    img,
    flags: {},
    _stats: statsHeader
  });

  const tables = [
    {
      root: {
        _id: 'pubVozTab11Encon',
        name: 'Tabela 1-1: Encontros no Caminho (A Voz das Marés)',
        img: ICON.tabela,
        folder: null,
        description: '<p>Role 1d6 a cada dois testes de Sobrevivência na travessia das ruínas da Velha Malpetrim (p. 9–11).</p>',
        formula: '1d6',
        replacement: true,
        displayRoll: true,
        results: ['pubVozT11R000001', 'pubVozT11R000002', 'pubVozT11R000003', 'pubVozT11R000004', 'pubVozT11R000005', 'pubVozT11R000006'],
        _stats: statsHeader
      },
      results: [
        buildResult('pubVozT11R000001', [1, 1], '1. Dinossauros foragidos (1d4+1 Gali-gali)', 'compendios-para-t20.pub-voz-mares-ameacas', 'vSx6ZihEZ6Aw8OT8'),
        buildResult('pubVozT11R000002', [2, 2], '2. Patrulha kobold (2x Kobold patrulheiro)', 'compendios-para-t20.pub-voz-mares-ameacas', 'ibK1Kdj9vZTj7q9N'),
        buildResult('pubVozT11R000003', [3, 3], '3. Capangas de Deenar (4x Capanga de Deenar)', 'compendios-para-t20.pub-voz-mares-ameacas', 'wcLwUURAQA1o8akm'),
        buildResult('pubVozT11R000004', [4, 4], '4. O fantasma do Macaco Caolho (role Tabela 1-2: Eventos Estranhos)'),
        buildResult('pubVozT11R000005', [5, 5], '5. Desabamentos (Percepção CD 15; Atletismo/Acrobacia CD 17 ou 2d6 impacto, Ref CD 18 metade)'),
        buildResult('pubVozT11R000006', [6, 6], '6. Nada? Nada (Onda gigante — Reflexos CD 20 ou submerso em área de Ar Molhado)')
      ]
    },
    {
      root: {
        _id: 'pubVozTab12Event',
        name: 'Tabela 1-2: Eventos Estranhos (A Voz das Marés)',
        img: ICON.dadoNimb,
        folder: null,
        description: '<p>Auspícios do Macaco Caolho Empalhado para quem acreditar no presságio (1d6, p. 10).</p>',
        formula: '1d6',
        replacement: true,
        displayRoll: true,
        results: ['pubVozT12R000001', 'pubVozT12R000002', 'pubVozT12R000003', 'pubVozT12R000004'],
        _stats: statsHeader
      },
      results: [
        buildResult('pubVozT12R000001', [1, 2], 'T$ 1d6+1 desaparecem da bolsa do personagem.'),
        buildResult('pubVozT12R000002', [3, 4], 'Nada acontece.'),
        buildResult('pubVozT12R000003', [5, 5], 'Encontra 1d4 essências de mana e 1d6 bálsamos restauradores entre as ruínas.'),
        buildResult('pubVozT12R000004', [6, 6], 'Encontra o Dado de Nimb (+2 em 1 teste único; –2 para devotos de Khalmyr/paladinos).', 'compendios-para-t20.pub-voz-mares-equipamentos', 'pubVozDadoNimb01')
      ]
    },
    {
      root: {
        _id: 'pubVozTab21Recom',
        name: 'Tabela 2-1: Recompensas da Casa (A Voz das Marés)',
        img: ICON.braceleteOuro,
        folder: null,
        description: '<p>Tesouros perdidos encontrados nas salas da casa azul na Velha Malpetrim (1d10, p. 13).</p>',
        formula: '1d10',
        replacement: true,
        displayRoll: true,
        results: Array.from({ length: 10 }, (_, i) => `pubVozT21R${String(i + 1).padStart(6, '0')}`),
        _stats: statsHeader
      },
      results: [
        buildResult('pubVozT21R000001', [1, 1], 'T$ 10'),
        buildResult('pubVozT21R000002', [2, 2], '1d4-1 bálsamos restauradores', 'compendios-para-t20.pub-voz-mares-consumiveis', 'pubVozBalsamo001'),
        buildResult('pubVozT21R000003', [3, 3], '1d10 x 10 T$'),
        buildResult('pubVozT21R000004', [4, 4], '1 essência de mana', 'compendios-para-t20.pub-voz-mares-consumiveis', 'pubVozEssenciaM1'),
        buildResult('pubVozT21R000005', [5, 5], 'Uma espada longa', 'compendios-para-t20.pub-voz-mares-armas', 'pubVozEspadaLong'),
        buildResult('pubVozT21R000006', [6, 6], 'Uma cota de malha', 'compendios-para-t20.pub-voz-mares-equipamentos', 'pubVozCotaMalha1'),
        buildResult('pubVozT21R000007', [7, 7], '1d4+1 bálsamos restauradores', 'compendios-para-t20.pub-voz-mares-consumiveis', 'pubVozBalsamo001'),
        buildResult('pubVozT21R000008', [8, 8], '1d4 essências de mana', 'compendios-para-t20.pub-voz-mares-consumiveis', 'pubVozEssenciaM1'),
        buildResult('pubVozT21R000009', [9, 9], 'Uma espada longa certeira (+1 em testes de ataque)', 'compendios-para-t20.pub-voz-mares-armas', 'pubVozEspadaCert'),
        buildResult('pubVozT21R000010', [10, 10], 'Uma couraça reforçada (+1 na Defesa, penalidade de armadura em -1)', 'compendios-para-t20.pub-voz-mares-equipamentos', 'pubVozCouracaRef')
      ]
    }
  ];

  // 6. Macro Interativa v12-v14
  const macroCommand = `/**
 * Rastreador: A Voz das Marés — Teste Estendido, Sala de Mangue & Ar Molhado
 */
const FLAG_KEY = "vozMaresProgresso";
const state = game.user.getFlag("world", FLAG_KEY) || { survSuc: 0, survFail: 0, mangueSuc: 0, mangueFail: 0 };

async function saveAndNotify(next, summary) {
  await game.user.setFlag("world", FLAG_KEY, next);
  ChatMessage.create({ content: summary });
}

const content = \`
  <form>
    <p><strong>A Voz das Marés — Rastreador de Aventura</strong></p>
    <p>Sobrevivência nas Ruínas (CD 15, meta 5/3): <strong>\${state.survSuc} sucessos / \${state.survFail} falhas</strong></p>
    <p>Sala de Mangue ND 1 (meta 3/4): <strong>\${state.mangueSuc} sucessos / \${state.mangueFail} falhas</strong></p>
    <hr/>
    <p><small><strong>Ar Molhado:</strong> –2 ataque, –5 Percepção, magias de fogo falham (gastam PM). Óleo de Baleia remove penalidades de combate na cena.</small></p>
  </form>
\`;

if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "Rastreador — A Voz das Marés" },
    content,
    buttons: [
      { action: "survSuc", label: "+1 Sucesso Ruínas", callback: () => saveAndNotify({ ...state, survSuc: Math.min(5, state.survSuc + 1) }, "<p><strong>Ruínas:</strong> +1 Sucesso em Sobrevivência (CD 15).</p>") },
      { action: "survFail", label: "+1 Falha Ruínas", callback: () => saveAndNotify({ ...state, survFail: Math.min(3, state.survFail + 1) }, "<p><strong>Ruínas:</strong> +1 Falha em Sobrevivência.</p>") },
      { action: "mangueSuc", label: "+1 Sucesso Mangue", callback: () => saveAndNotify({ ...state, mangueSuc: Math.min(3, state.mangueSuc + 1) }, "<p><strong>Sala de Mangue:</strong> +1 Sucesso.</p>") },
      { action: "mangueFail", label: "+1 Falha Mangue", callback: () => saveAndNotify({ ...state, mangueFail: Math.min(4, state.mangueFail + 1) }, "<p><strong>Sala de Mangue:</strong> +1 Falha (3 falhas = Vontade CD 14 ou abalado; 4 falhas = atolado).</p>") },
      { action: "enguias", label: "Enguias (1d6 Elétrico)", callback: async () => { const r = await new Roll("1d6").evaluate(); await r.toMessage({ flavor: "Corredor Eletrizante — Dano de Eletricidade (6d6 se atravessar direto)" }); } },
      { action: "reset", label: "Zerar", callback: () => saveAndNotify({ survSuc: 0, survFail: 0, mangueSuc: 0, mangueFail: 0 }, "<p><em>Rastreador de A Voz das Marés zerado.</em></p>") }
    ]
  });
} else {
  new Dialog({
    title: "Rastreador — A Voz das Marés",
    content,
    buttons: {
      enguias: { label: "Enguias (1d6)", callback: async () => { const r = await new Roll("1d6").evaluate(); await r.toMessage({ flavor: "Corredor Eletrizante" }); } }
    }
  }).render(true);
}`;

  const macroDoc = {
    _id: 'pubVozMacroTrack',
    name: 'Rastreador: Teste Estendido, Sala de Mangue & Ar Molhado (A Voz das Marés)',
    type: 'script',
    author: VALID_STATS_AUTHOR,
    img: ICON.macro,
    scope: 'global',
    command: macroCommand,
    folder: null,
    ownership: { default: 0 },
    _stats: statsHeader
  };

  // 7. Commit hierárquico + remoção das cópias antigas em Ameacas_T20 + reescrita @UUID
  const totalRewrites = await commitHierarchicalAndPurgeLegacy({
    packsToWrite: [
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-ameacas'), type: 'Actor', entries: actorEntries },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-armas'), type: 'Item', entries: toSubEntries(armorItemEntries) },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-equipamentos'), type: 'Item', entries: toSubEntries(equipItems) },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-consumiveis'), type: 'Item', entries: toSubEntries(consumableItems) },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-tesouros'), type: 'Item', entries: toSubEntries(treasureItems) },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-diarios'), type: 'JournalEntry', entries: [{ root: journalDoc, subEntries: pages.map(p => ({ key: `!journal.pages!${journalId}.${p._id}`, val: p })) }] },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-tabelas'), type: 'RollTable', entries: tables.map(t => ({ root: t.root, subEntries: t.results.map(r => ({ key: `!tables.results!${t.root._id}.${r._id}`, val: r })) })) },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-voz-mares-macros'), type: 'Macro', entries: [{ root: macroDoc, subEntries: [] }] }
    ],
    legacyPurges: migratingFromLegacy ? [{ sourcePack: 'Ameacas_T20', ids: LEGACY_ACTOR_IDS, docType: 'Actor' }] : [],
    uuidMap
  });

  console.log(`\n🎉 PUB-VOZ-DAS-MARES injetado com sucesso! (Reescritas @UUID: ${totalRewrites}, legado migrado: ${migratingFromLegacy ? LEGACY_ACTOR_IDS.length : 0})`);
}

if (require.main === module) {
  run().catch(err => {
    console.error('❌ Falha em inject-pub-voz-mares:', err);
    process.exit(1);
  });
}
