#!/usr/bin/env node
/**
 * Injeção Canônica com Texto Integral Verbatim do PDF — DB #233
 * Packs hierárquicos sob packs/revistas/dragao-brasil/edicao-233/
 *
 * Lê diretamente `catalogo/materiais/DB-0233/extracao.json.gz` garantindo que nenhum
 * texto seja resumido ou parafraseado, e acopla ActiveEffects canônicos (BaseEffect)
 * em todas as magias e poderes/origens/linhagens com modificadores numéricos.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { openHierarchicalPack, saveItemToPack } = require('./hierarchical-pack-utils');
const { findSpell } = require('./spell-library');

const ROOT = path.resolve(__dirname, '..');
const EXTRACAO_PATH = path.join(ROOT, 'catalogo', 'materiais', 'DB-0233', 'extracao.json.gz');
const BASE_PACK = 'packs/revistas/dragao-brasil/edicao-233';
const SOURCE_DB233 = 'Dragão Brasil #233';

function pId(prefix, n) {
  return `${prefix}${String(n).padStart(16 - prefix.length, '0')}`;
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function loadDb233Pages() {
  if (!fs.existsSync(EXTRACAO_PATH)) {
    throw new Error(`Extração ausente: ${EXTRACAO_PATH}`);
  }
  const data = JSON.parse(zlib.gunzipSync(fs.readFileSync(EXTRACAO_PATH)).toString('utf8'));
  return new Map((data.paginas || []).map((p) => [p.pagina, String(p.texto || '')]));
}

function cleanPageText(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u00ad/g, '')
    .replace(/([a-záéíóúâêôãõç])-\s*\n\s*([a-záéíóúâêôãõç])/gi, '$1$2')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^\d{1,3}$/.test(l))
    .join('\n');
}

function getRangeText(pages, start, end) {
  const parts = [];
  for (let p = start; p <= end; p++) parts.push(cleanPageText(pages.get(p)));
  return parts.join('\n');
}

function toParagraphs(rawText, fontePg) {
  const joined = String(rawText || '')
    .replace(/([a-záéíóúâêôãõç])-\s*\n\s*([a-záéíóúâêôãõç])/gi, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  if (!joined) return `<p><em>Fonte: ${SOURCE_DB233}${fontePg ? `, p. ${fontePg}` : ''}.</em></p>`;
  return `<p>${escapeHtml(joined)}</p><p><em>Fonte: ${SOURCE_DB233}${fontePg ? `, p. ${fontePg}` : ''}.</em></p>`;
}

function parseBulletMap(pages) {
  const txt = getRangeText(pages, 25, 32);
  const re = /(?:^|\n)[ \s]*•\s*([^.\n]{2,55})\.\s*([\s\S]*?)(?=\n[ \s]*•\s*|\n(?:[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ ]{4,}\.|GUIAS ELEMENTAIS|TABELA:|Elemento\nEnergia|$))/g;
  const map = new Map();
  let m;
  while ((m = re.exec(txt)) !== null) {
    const title = m[1].trim();
    const body = m[2].replace(/\s+/g, ' ').trim();
    map.set(title.toLowerCase(), `${title}. ${body}`);
  }
  return map;
}

function extractBetween(text, startRe, endRe) {
  const ms = startRe.exec(text);
  if (!ms) return '';
  const tail = text.slice(ms.index);
  if (!endRe) return tail.trim();
  const sub = tail.slice(ms[0].length);
  const me = endRe.exec(sub);
  return (me ? ms[0] + sub.slice(0, me.index) : tail).trim();
}

const ICONS = {
  agua: 'systems/tormenta20/icons/magias/controlar-agua.webp',
  ar: 'systems/tormenta20/icons/magias/controlar-clima.webp',
  fogo: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
  luz: 'systems/tormenta20/icons/magias/luz.webp',
  terra: 'systems/tormenta20/icons/magias/controlar-terra.webp',
  trevas: 'systems/tormenta20/icons/magias/escuridao.webp',
  trovao: 'systems/tormenta20/icons/magias/relampago.webp',
  lamina: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  zipana: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  qareen: 'systems/tormenta20/icons/racas/qareen.webp',
  mistico: 'systems/tormenta20/icons/classes/arcanista.webp',
  poder: 'systems/tormenta20/icons/poderes/classes/conjuradores/alta-arcana.webp',
  origem: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
  distincao: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  parceiro: 'systems/tormenta20/icons/classes/inventor.webp'
};

async function injectItems() {
  console.log('\n--- Injetando Itens, Raça, Classe, Magia e Poderes da DB #233 (Texto Integral) ---');
  const pages = loadDb233Pages();
  const bulletMap = parseBulletMap(pages);

  // =========================================================================
  // 1. ARMA: ZIPANA → db-0233-equipamentos (pack registrado em module.json)
  // =========================================================================
  const p21 = cleanPageText(pages.get(21));
  const zipanaBody = extractBetween(p21, /NOVA ARMA:\s*ZIPANA/i, /\nVERDUGO DA MORTE|\n[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{4,}\n|$/)
    .replace(/^NOVA ARMA:\s*ZIPANA\s*/i, '')
    .replace(/^Arma Marcial Leve[^\n]*\n/i, '')
    .trim();
  const equipDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-equipamentos`);
  await saveItemToPack(equipDb, {
    _id: 'db233Zipana00001',
    name: 'Zipana',
    type: 'arma',
    img: ICONS.zipana,
    description: `<p><em>Arma Marcial Leve • T$ 500 • Dano 1d4 • Crítico 19 • 1 Espaço • Corte</em></p>${toParagraphs(zipanaBody, 21)}`,
    system: {
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'corte',
      criticoM: 19,
      criticoX: 2,
      alcance: 'short',
      preco: 500,
      espacos: 1,
      equipado: false,
      proficiencia: 'marcial',
      proposito: 'corpo-a-corpo',
      source: SOURCE_DB233,
      tags: ['arma', 'ubani', 'zipana', 'marcial']
    },
    rolls: [
      { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['0', '', '']], versatil: '' },
      { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d4', 'corte', ''], ['for', '', '']], versatil: '' }
    ]
  });
  console.log('✓ Arma "Zipana" salva com texto integral em db-0233-equipamentos.');
  await equipDb.close();

  // =========================================================================
  // 2. RAÇA: QAREEN UBANERI → db-0233-racas
  // =========================================================================
  const p17 = cleanPageText(pages.get(17));
  const qareenBlock = extractBetween(p17, /Por influência de Kallyadranoch/i, /•\s*Água\./i).replace(/•\s*Água\.$/, '').trim();
  const linNames = ['Água', 'Ar', 'Fogo', 'Luz', 'Terra', 'Trevas'];
  const linListHtml = linNames.map((n) => {
    const bullet = extractBetween(p17, new RegExp(`•\\s*${n}\\.`, 'i'), /•\s*(?:Ar|Fogo|Luz|Terra|Trevas)\.|FROTA FANTASMA/i).replace(/\s+/g, ' ').trim();
    return `<li>${escapeHtml(bullet.replace(/^•\s*/, ''))}</li>`;
  }).join('');
  const racasDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-racas`);
  await saveItemToPack(racasDb, {
    _id: 'i8233QareenUbanA',
    name: 'Qareen Ubaneri',
    type: 'race',
    img: ICONS.qareen,
    description: `<p><em>Raça Variante — Fonte: ${SOURCE_DB233}, p. 17.</em></p><p>${escapeHtml(qareenBlock.replace(/\s+/g, ' '))}</p><ul>${linListHtml}</ul>`,
    system: {
      source: SOURCE_DB233,
      tags: ['Qareen', 'Variante', 'Ubani']
    },
    extraSystem: {
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 1, car: 0 },
      atributosDinamicos: { value: ['for', 'des', 'con', 'int', 'sab', 'car'], description: '+1 em Dois Atributos Diferentes' }
    }
  });
  console.log('✓ Raça "Qareen Ubaneri" salva com texto integral em db-0233-racas.');
  await racasDb.close();

  // =========================================================================
  // 3. CLASSE: MÍSTICO → db-0233-classes
  // =========================================================================
  const p22_25 = getRangeText(pages, 22, 25);
  const mistLore = extractBetween(p22_25, /Os elementos primordiais existiam/i, /\nDITAMES\b/).replace(/\s+/g, ' ').trim();
  const ditamesTxt = extractBetween(p22_25, /DITAMES\n/i, /\nCOMBATE ELEMENTAL\./).replace(/\s+/g, ' ').trim();
  const caracTxt = extractBetween(p22_25, /PONTOS DE VIDA\./i, /\nHABILIDADES DE CLASSE\b/).replace(/\s+/g, ' ').trim();
  const classesDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-classes`);
  await saveItemToPack(classesDb, {
    _id: 'i8233ClasseMisti',
    name: 'Místico',
    type: 'classe',
    img: ICONS.mistico,
    description: `<p><strong>Nova Classe Básica (${SOURCE_DB233}, pp. 22–32)</strong></p>
<p>${escapeHtml(mistLore)}</p>
<p><strong>Características de Classe:</strong> ${escapeHtml(caracTxt)}</p>
<p><strong>Ditames:</strong> ${escapeHtml(ditamesTxt.replace(/^DITAMES\s*/i, ''))}</p>
<p><em>Fonte: ${SOURCE_DB233}, pp. 22–25.</em></p>`,
    system: {
      source: SOURCE_DB233,
      tags: ['Classe', 'Místico', 'Ubani']
    },
    extraSystem: {
      niveis: 20,
      pvPorNivel: 4,
      pmPorNivel: 4,
      inicial: true,
      pericias: { inatas: 'mist,vont', numero: 4 }
    }
  });
  console.log('✓ Classe "Místico" salva com texto integral em db-0233-classes.');
  await classesDb.close();

  // =========================================================================
  // 4. MAGIA: CONTROLAR AR → db-0233-magias (texto integral p. 33 + effects canônicos)
  // =========================================================================
  const p33 = cleanPageText(pages.get(33))
    .replace(/^NOVA\s*\n\s*MAGIA\s*/gim, '')
    .replace(/^CONTROLAR AR\s*\n/i, '')
    .replace(/DIVINA 2 \(TRANSMUTAÇÃO\)\s*\n/i, '')
    .replace(/\nNOVA\s*\n\s*MAGIA\s*/gi, '\n')
    .trim();
  const mCampos = /Execução:[\s\S]*?Resistência:\s*[^.]*\./i.exec(p33);
  const camposStr = mCampos ? mCampos[0].replace(/\s+/g, ' ').trim() : 'Execução: padrão; Alcance: médio; Área: veja texto; Duração: cena; Resistência: veja texto.';
  const corpoCorpo = (mCampos ? p33.slice(mCampos.index + mCampos[0].length) : p33)
    .replace(/Nunca foi tão fácil tirar[\s\S]*$/i, '')
    .trim();
  const pControlarBody = extractBetween(corpoCorpo, /Você pode controlar/i, /\nAscender:/i).replace(/\s+/g, ' ').trim();
  const pAscender = extractBetween(corpoCorpo, /Ascender:/i, /\nSopro:/i).replace(/\s+/g, ' ').trim();
  const pSopro = extractBetween(corpoCorpo, /Sopro:/i, /\nVento:/i).replace(/\s+/g, ' ').trim();
  const pVento = extractBetween(corpoCorpo, /Vento:/i, /\n\+2 PM:/i).replace(/\s+/g, ' ').trim();
  const pAprim = corpoCorpo.slice(corpoCorpo.indexOf('+2 PM:')).replace(/\s+/g, ' ').trim();

  const canonControlarAr = findSpell('Controlar Ar');
  const magiasDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-magias`);
  await saveItemToPack(magiasDb, {
    _id: 'i8233ControlarAr',
    name: 'Controlar Ar',
    type: 'magia',
    img: ICONS.ar,
    description: `<p><strong>Divina 2 (Transmutação)</strong> — ${escapeHtml(camposStr)}</p>
<p>${escapeHtml(pControlarBody)}</p>
<p><strong>Ascender:</strong> ${escapeHtml(pAscender.replace(/^Ascender:\s*/i, ''))}</p>
<p><strong>Sopro:</strong> ${escapeHtml(pSopro.replace(/^Sopro:\s*/i, ''))}</p>
<p><strong>Vento:</strong> ${escapeHtml(pVento.replace(/^Vento:\s*/i, ''))}</p>
<p><strong>+2 PM:</strong> ${escapeHtml(pAprim.replace(/^\+2 PM:\s*/i, ''))}</p>
<p><em>Fonte: ${SOURCE_DB233}, p. 33.</em></p>`,
    rolls: canonControlarAr?.rolls || [],
    rawEffects: canonControlarAr?.effects || [],
    system: {
      circulo: 2,
      tipo: 'div',
      escola: 'tra',
      ativacao: { execucao: 'action', custo: 3 },
      alcance: 'medium',
      area: 'veja texto',
      duracao: { value: 0, units: 'scene' },
      resistencia: { pericia: '', atributo: 'sab', txt: 'veja texto' },
      source: SOURCE_DB233,
      tags: ['magia', 'divina', 'transmutacao', 'ubani']
    }
  });
  console.log(`✓ Magia "Controlar Ar" salva com texto integral (p. 33) e ${canonControlarAr?.effects?.length || 0} ActiveEffects.`);
  await magiasDb.close();

  // =========================================================================
  // 5. PODERES, ORIGENS, LINHAGENS, GUIAS, DISTINÇÕES E KHARAD → db-0233-poderes
  // =========================================================================
  const pwDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-poderes`);
  let totalPowers = 0;

  // 5.1 4 Origens Regionais de Ubani (pp. 20-21)
  const p20_21 = getRangeText(pages, 20, 21);
  const origSpecs = [
    {
      _id: 'i8233OrigAjudant',
      name: 'Origem: Ajudante Nato (Ubani)',
      start: /AJUDANTE NATO\n/,
      end: /\nBORI ENREDADO\b/,
      pg: 20,
      rawEffects: []
    },
    {
      _id: 'i8233OrigBoriEnr',
      name: 'Origem: Bori Enredado (Ubani)',
      start: /BORI ENREDADO\n/,
      end: /\nCELEBRANTE DA VIDA\b/,
      pg: 20,
      rawEffects: [
        {
          _id: 'e8233BoriEnredAA',
          name: 'Bori Enredado (+3 PM, +2 Misticismo)',
          changes: [
            { key: 'system.attributes.pm.bonus', mode: 2, value: '3', priority: 20 },
            { key: 'system.pericias.mist.bonus', mode: 2, value: '2', priority: 20 }
          ]
        }
      ]
    },
    {
      _id: 'i8233OrigCelebra',
      name: 'Origem: Celebrante da Vida (Ubani)',
      start: /CELEBRANTE DA VIDA\n/,
      end: /\nNOVA ARMA:/,
      pg: 20,
      rawEffects: []
    },
    {
      _id: 'i8233OrigVerdugo',
      name: 'Origem: Verdugo da Morte (Ubani)',
      start: /VERDUGO DA MORTE\n/,
      end: /\nAs dracoferas|\n$/,
      pg: 21,
      rawEffects: []
    }
  ];
  for (const o of origSpecs) {
    const raw = extractBetween(p20_21, o.start, o.end);
    await saveItemToPack(pwDb, {
      _id: o._id,
      name: o.name,
      type: 'poder',
      img: ICONS.origem,
      description: toParagraphs(raw, o.pg),
      rawEffects: o.rawEffects,
      system: { type: 'poder', tipo: 'origem', source: SOURCE_DB233, tags: ['origem', 'ubani'] }
    });
    totalPowers++;
  }

  // 5.2 6 Linhagens Kipane (p. 17)
  const linhagens = [
    ['Água', 'acro', ICONS.agua, 'e8233KipAguaAAAA'],
    ['Ar', 'perc', ICONS.ar, 'e8233KipArAAAAAA'],
    ['Fogo', 'dipl', ICONS.fogo, 'e8233KipFogoAAAA'],
    ['Luz', 'cava', ICONS.luz, 'e8233KipLuzAAAAA'],
    ['Terra', 'atle', ICONS.terra, 'e8233KipTerraAAA'],
    ['Trevas', 'furt', ICONS.trevas, 'e8233KipTrevasAA']
  ];
  for (let i = 0; i < linhagens.length; i++) {
    const [elem, skKey, img, effId] = linhagens[i];
    const bullet = extractBetween(p17, new RegExp(`•\\s*${elem}\\.`, 'i'), /•\s*(?:Ar|Fogo|Luz|Terra|Trevas)\.|FROTA FANTASMA/i).replace(/^•\s*/, '').trim();
    await saveItemToPack(pwDb, {
      _id: pId('i8233Kip', i + 1),
      name: `Linhagem Kipane: ${elem}`,
      type: 'poder',
      img,
      description: toParagraphs(bullet, 17),
      rawEffects: [
        {
          _id: effId,
          name: `Linhagem Kipane (${elem})`,
          changes: [{ key: `system.pericias.${skKey}.bonus`, mode: 2, value: '2', priority: 20 }]
        }
      ],
      system: { type: 'poder', tipo: 'racial', source: SOURCE_DB233, tags: ['qareen', 'ubani', 'kipane'] }
    });
    totalPowers++;
  }

  // 5.3 9 Habilidades de Classe do Místico (pp. 24–29)
  const p24_29 = getRangeText(pages, 24, 29);
  const habSpecs = [
    ['Afinidade Elemental', 'passive', 0, ICONS.mistico, /AFINIDADE ELEMENTAL\./, /\nO M[IÍ]STICO\b|\nEscolha|\nL[IÍ]NGUA/, 25, []],
    ['Magias (Místico)', 'passive', 0, ICONS.poder, /MAGIAS\.\s*Você pode lançar/, /\nPONTOS DE VIDA\./, 24, []],
    ['Combate Elemental', 'free', 1, ICONS.fogo, /COMBATE ELEMENTAL\./, /\nMAGIAS\./, 24, []],
    ['Língua Primordial', 'passive', 0, ICONS.ar, /LÍNGUA PRIMORDIAL\./, /\nPODER DE MÍSTICO\./, 25, [{ _id: 'e8233LinguaPrimA', name: 'Língua Primordial (+5 Car c/ espíritos elementais)', disabled: true, changes: [{ key: 'system.pericias.dipl.bonus', mode: 2, value: '5', priority: 20 }, { key: 'system.pericias.enga.bonus', mode: 2, value: '5', priority: 20 }, { key: 'system.pericias.inti.bonus', mode: 2, value: '5', priority: 20 }] }]],
    ['Moldar Elemento', 'move', 0, ICONS.terra, /MOLDAR ELEMENTO\./, /\nTRADIÇÃO ORAL\./, 29, []],
    ['Tradição Oral', 'free', 1, ICONS.origem, /TRADIÇÃO ORAL\./, /\nSEXTO SENTIDO\./, 29, []],
    ['Sexto Sentido', 'passive', 0, ICONS.luz, /SEXTO SENTIDO\./, /\nAFINIDADE EVOLUÍDA:/, 29, []],
    ['Afinidade Evoluída', 'passive', 0, ICONS.poder, /AFINIDADE EVOLUÍDA:/, /\nCOMUNHÃO SUPREMA\./, 29, []],
    ['Comunhão Suprema', 'move', 0, ICONS.mistico, /COMUNHÃO SUPREMA\./, /\n•\s*Supernova|\nGUIAS|$|\nAssim como/, 29, []]
  ];
  for (let idx = 0; idx < habSpecs.length; idx++) {
    const [name, execucao, custo, img, startRe, endRe, pg, rawEffects] = habSpecs[idx];
    let raw = extractBetween(p24_29, startRe, endRe);
    if (name === 'Afinidade Elemental') {
      const alt = extractBetween(p24_29, /AFINIDADE ELEMENTAL\./, /\nAFINIDADE|\n[A-ZÁÉÍÓÚ]{5,}\./);
      if (alt.length > raw.length) raw = alt;
    }
    await saveItemToPack(pwDb, {
      _id: pId('i8233MisHab', idx + 1),
      name,
      type: 'poder',
      img,
      description: toParagraphs(raw || name, pg),
      rawEffects,
      system: { type: 'poder', tipo: 'classe', ativacao: { execucao, custo }, source: SOURCE_DB233, tags: ['mistico', 'classe'] }
    });
    totalPowers++;
  }

  // 5.4 46 Poderes de Místico (pp. 26–29)
  const poderSpecs = [
    ['Absorver Elemento', 'move', 0, ICONS.poder, 'absorver elemento'],
    ['Afinidade Maior', 'passive', 0, ICONS.poder, 'afinidade maior'],
    ['Andar pelas Paredes', 'passive', 0, ICONS.terra, 'andar pelas paredes'],
    ['Armadura Rochosa', 'move', 1, ICONS.terra, 'armadura rochosa', [{ _id: 'e8233ArmRochosaA', name: 'Armadura Rochosa (toggle)', disabled: true, changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '5', priority: 20 }] }]],
    ['Aumento de Atributo (Místico)', 'passive', 0, ICONS.poder, 'aumento de atributo'],
    ['Auréola Celeste', 'move', 1, ICONS.luz, 'auréola celeste'],
    ['Busca Mágica', 'special', 0, ICONS.poder, 'busca mágica'],
    ['Contramágica Elemental', 'reaction', 0, ICONS.poder, 'contramágica elemental'],
    ['Contramágica Poderosa', 'reaction', 0, ICONS.poder, 'contramágica poderosa'],
    ['Corpo Elemental', 'move', 0, ICONS.poder, 'corpo elemental'],
    ['Ditame Absoluto', 'passive', 0, ICONS.poder, 'ditame absoluto'],
    ['Ditame do Breu', 'passive', 0, ICONS.trevas, 'ditame do breu'],
    ['Ditame das Brumas', 'passive', 0, ICONS.agua, 'ditame das brumas'],
    ['Ditame das Chamas', 'passive', 0, ICONS.fogo, 'ditame das chamas'],
    ['Ditame da Chuva', 'passive', 0, ICONS.agua, 'ditame da chuva'],
    ['Ditame do Crepúsculo', 'passive', 0, ICONS.trevas, 'ditame do crepúsculo'],
    ['Ditame da Cura', 'passive', 0, ICONS.luz, 'ditame da cura'],
    ['Ditame do Espadachim', 'passive', 0, ICONS.lamina, 'ditame do espadachim'],
    ['Ditame da Manhã', 'passive', 0, ICONS.luz, 'ditame da manhã'],
    ['Ditame da Montanha', 'passive', 0, ICONS.terra, 'ditame da montanha'],
    ['Ditame dos Portais', 'passive', 0, ICONS.poder, 'ditame dos portais'],
    ['Ditame da Profecia', 'passive', 0, ICONS.luz, 'ditame da profecia'],
    ['Ditame dos Ventos', 'passive', 0, ICONS.ar, 'ditame dos ventos'],
    ['Disparo em Linha', 'free', 2, ICONS.trovao, 'disparo em linha'],
    ['Disparo Elemental', 'passive', 0, ICONS.ar, 'disparo elemental'],
    ['Elemento Indomável', 'free', 5, ICONS.poder, 'elemento indomável'],
    ['Elemento Penetrante', 'free', 1, ICONS.poder, 'elemento penetrante'],
    ['Elemento Poderoso', 'free', 1, ICONS.poder, 'elemento poderoso'],
    ['Empuxo', 'passive', 0, ICONS.agua, 'empuxo'],
    ['Escavadeira', 'passive', 0, ICONS.terra, 'escavadeira'],
    ['Estabilidade Terrena', 'passive', 0, ICONS.terra, 'estabilidade terrena'],
    ['Escudo Elemental', 'free', 0, ICONS.poder, 'escudo elemental'],
    ['Familiar Elemental', 'passive', 0, ICONS.mistico, 'familiar elemental'],
    ['Flagelo Elemental', 'passive', 0, ICONS.fogo, 'flagelo elemental'],
    ['Frenesi Elemental', 'free', 2, ICONS.trovao, 'frenesi elemental'],
    ['Hidratação', 'free', 1, ICONS.agua, 'hidratação'],
    ['Oito Nuvens', 'move', 1, ICONS.ar, 'oito nuvens'],
    ['Pacto Cooperativo', 'free', 0, ICONS.mistico, 'pacto cooperativo'],
    ['Pacto Elemental', 'passive', 0, ICONS.mistico, 'pacto elemental'],
    ['Pacto Hábil', 'passive', 0, ICONS.mistico, 'pacto hábil'],
    ['Perícia Mística', 'passive', 0, ICONS.poder, 'perícia mística'],
    ['Propulsão', 'free', 1, ICONS.ar, 'propulsão', [{ _id: 'e8233PropulsaoAA', name: 'Propulsão (Voo 12m)', disabled: true, changes: [{ key: 'system.attributes.movement.fly', mode: 4, value: '12', priority: 20 }] }]],
    ['Resistência Tenebrosa', 'free', 1, ICONS.trevas, 'resistência tenebrosa'],
    ['Supernova', 'free', 0, ICONS.fogo, 'supernova'],
    ['Sustento Primordial', 'passive', 0, ICONS.terra, 'sustento primordial'],
    ['Visão Noturna', 'passive', 0, ICONS.trevas, 'visão noturna']
  ];
  for (let i = 0; i < poderSpecs.length; i++) {
    const [name, execucao, custo, img, key, rawEffects] = poderSpecs[i];
    const verbatim = bulletMap.get(key);
    if (!verbatim) throw new Error(`Poder DB-0233 não encontrado no PDF: ${name}`);
    await saveItemToPack(pwDb, {
      _id: pId('i8233MisPod', i + 1),
      name,
      type: 'poder',
      img,
      description: toParagraphs(verbatim, '26–29'),
      rawEffects: rawEffects || [],
      system: { type: 'poder', tipo: 'classe', ativacao: { execucao, custo }, source: SOURCE_DB233, tags: ['mistico', 'poder'] }
    });
    totalPowers++;
  }

  // 5.5 6 Guias Elementais (pp. 30–32)
  const p31_32 = getRangeText(pages, 31, 32);
  const guias = [
    ['Água', ICONS.agua, 'ÁGUA', 'AR'],
    ['Ar', ICONS.ar, 'AR', 'FOGO'],
    ['Fogo', ICONS.fogo, 'FOGO', 'LUZ'],
    ['Luz', ICONS.luz, 'LUZ', 'TERRA'],
    ['Terra', ICONS.terra, 'TERRA', 'TREVAS'],
    ['Trevas', ICONS.trevas, 'TREVAS', 'Elemento']
  ];
  for (let i = 0; i < guias.length; i++) {
    const [elem, img, head, nextHead] = guias[i];
    const sec = extractBetween(p31_32, new RegExp(`\\n${head}\\n`), new RegExp(`\\n${nextHead}(?:\\n|$)`));
    const cleaned = sec.replace(new RegExp(`^${head}\\s*`), '').trim();
    await saveItemToPack(pwDb, {
      _id: pId('i8233GuiaEl', i + 1),
      name: `Guia Elemental: ${elem}`,
      type: 'poder',
      img,
      description: toParagraphs(cleaned, '31–32'),
      system: { type: 'poder', tipo: 'classe', subtipo: 'parceiro', ativacao: { execucao: 'move', custo: 2 }, source: SOURCE_DB233, tags: ['mistico', 'guia-elemental', 'parceiro'] }
    });
    totalPowers++;
  }

  // 5.6 3 Distinções: 3 Marcas + 15 Poderes (pp. 34–43)
  const p34_43 = getRangeText(pages, 34, 43);
  const distSpecs = [
    ['Marca: Comunhão Elétrica (Gêmeo do Trovão)', 'passive', 0, ICONS.trovao, /COMUNHÃO ELÉTRICA\n/, /\nPODERES DA DISTINÇÃO\n/, 35, [{ _id: 'e8233ComEletrica', name: 'Comunhão Elétrica (RD Eletricidade 10)', changes: [{ key: 'system.tracos.resistencias.eletricidade.bonus', mode: 2, value: '10', priority: 20 }] }]],
    ['Dínamo Vivo', 'move', 1, ICONS.trovao, /DÍNAMO VIVO\n/, /\nATRAÇÃO E REPULSÃO\n/, 35, []],
    ['Atração e Repulsão', 'move', 1, ICONS.trovao, /ATRAÇÃO E REPULSÃO\n/, /\nESCUDO CINTILANTE\n/, 37, []],
    ['Escudo Cintilante', 'free', 1, ICONS.trovao, /ESCUDO CINTILANTE\n/, /\nSALTO TROVEJANTE\n/, 37, []],
    ['Salto Trovejante', 'free', 1, ICONS.trovao, /SALTO TROVEJANTE\n/, /\nSUPER CHOQUE\n/, 37, []],
    ['Super Choque', 'free', 0, ICONS.trovao, /SUPER CHOQUE\n/, /\nRETALHADOR PANZAJIRI\b|\nOs ubaneri/, 37, []],
    ['Marca: Instinto Assassino (Retalhador Panzajiri)', 'passive', 0, ICONS.trevas, /INSTINTO ASSASSINO\n/, /\nPODERES DA DISTINÇÃO\n/, 40, [{ _id: 'e8233InstAssassA', name: 'Instinto Assassino (+2 Furtividade)', changes: [{ key: 'system.pericias.furt.bonus', mode: 2, value: '2', priority: 20 }] }]],
    ['Talho Tenebroso', 'free', 1, ICONS.trevas, /TALHO TENEBROSO\n/, /\nARDIL DA LÂMINA\n/, 40, []],
    ['Ardil da Lâmina', 'passive', 0, ICONS.trevas, /ARDIL DA LÂMINA\n/, /\nCORTAR ALMAS\n/, 40, []],
    ['Cortar Almas', 'passive', 0, ICONS.trevas, /CORTAR ALMAS\n/, /\nMORTALHA AFIADA\n/, 40, []],
    ['Mortalha Afiada', 'reaction', 1, ICONS.trevas, /MORTALHA AFIADA\n/, /\nPASSO INSTANTÂNEO\n/, 40, []],
    ['Passo Instantâneo', 'free', 1, ICONS.lamina, /PASSO INSTANTÂNEO\n/, /\nSENHOR DAS CHAMAS\b/, 40, [{ _id: 'e8233PassoInstan', name: 'Passo Instantâneo (+2 Acrobacia, +3m)', changes: [{ key: 'system.pericias.acro.bonus', mode: 2, value: '2', priority: 20 }, { key: 'system.attributes.movement.walk', mode: 2, value: '3', priority: 20 }] }]],
    ['Marca: Abraço da Chama (Senhor das Chamas)', 'passive', 0, ICONS.fogo, /ABRAÇO DA CHAMA\n/, /\nPODERES DA DISTINÇÃO\n/, 41, [{ _id: 'e8233AbracoChama', name: 'Abraço da Chama (RD Fogo 10)', changes: [{ key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '10', priority: 20 }] }]],
    ['Labaredas', 'free', 1, ICONS.fogo, /LABAREDAS\n/, /\nCONTOS NAS CINZAS\n/, 43, []],
    ['Contos nas Cinzas', 'passive', 0, ICONS.fogo, /CONTOS NAS CINZAS\n/, /\nEM CHAMAS\n/, 43, []],
    ['Em Chamas', 'move', 2, ICONS.fogo, /EM CHAMAS\n/, /\nMOLDAR FOGO\n/, 43, [{ _id: 'e8233EmChamasVoo', name: 'Em Chamas (toggle)', disabled: true, changes: [{ key: 'system.attributes.movement.fly', mode: 4, value: '9', priority: 20 }] }]],
    ['Moldar Fogo', 'passive', 0, ICONS.fogo, /MOLDAR FOGO\n/, /\nOBLITERAR\n/, 43, []],
    ['Obliterar', 'free', 1, ICONS.fogo, /OBLITERAR\n/, null, 43, []]
  ];
  for (let i = 0; i < distSpecs.length; i++) {
    const [name, execucao, custo, img, startRe, endRe, pg, rawEffects] = distSpecs[i];
    const raw = extractBetween(p34_43, startRe, endRe);
    if (!raw || raw.length < 40) throw new Error(`Distinção DB-0233 incompleta no PDF: ${name}`);
    await saveItemToPack(pwDb, {
      _id: pId('i8233Dist', i + 1),
      name,
      type: 'poder',
      img,
      description: toParagraphs(raw, pg),
      rawEffects,
      system: { type: 'poder', tipo: 'distincao', ativacao: { execucao, custo }, source: SOURCE_DB233, tags: ['distincao', 'ubani'] }
    });
    totalPowers++;
  }

  // 5.7 Parceiro: Kharad (p. 52 verbatim)
  const p52 = cleanPageText(pages.get(52));
  const kharadRaw = extractBetween(p52, /Kharad é um parceiro especial/, /\nPara analisar o portão/);
  await saveItemToPack(pwDb, {
    _id: 'i8233ParcKharadA',
    name: 'Parceiro: Kharad (Especial — Coração de Aço)',
    type: 'poder',
    img: ICONS.parceiro,
    description: toParagraphs(kharadRaw, 52),
    rolls: [{ name: 'Descarga Elétrica', key: 'dano0', type: 'dano', parts: [['2d6', 'eletricidade', '']] }],
    rawEffects: [
      {
        _id: 'e8233ParcKharadE',
        name: 'Parceiro: Kharad (+5 Mecanismos)',
        changes: [{ key: 'system.pericias.ladi.bonus', mode: 2, value: '5', priority: 20 }]
      }
    ],
    system: { type: 'poder', tipo: 'geral', subtipo: 'parceiro', ativacao: { execucao: 'free', custo: 0 }, source: SOURCE_DB233, tags: ['parceiro', 'coracao-de-aco'] }
  });
  totalPowers++;

  console.log(`✓ ${totalPowers} itens de db-0233-poderes salvos com texto integral.`);
  await pwDb.close();
}

if (require.main === module) {
  injectItems().catch((err) => {
    console.error('❌ Erro ao injetar itens DB #233:', err);
    process.exit(1);
  });
}

module.exports = { injectItems };
