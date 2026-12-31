#!/usr/bin/env node
/**
 * Constrói todos os 183 atores canônicos de PUB-BESTIARIO-DE-ARTON (v3.8.0):
 *   - 181 criaturas do Apêndice B (ND 1/4 a ND S), com overrides PDF-verificados e Errata p. 190
 *   - 1 variante Chefe Final: Ankhenaten (Chefe Final — Mestra da Fonte) (Baú Secreto, p. 1)
 *   - 1 Perigo Complexo (Actor:hazard): Briga de Taverna (p. 130)
 *
 * Total conformidade com OpenSpec (Regras 1–44, Gates D1–D27) & `tormenta20 1.5.015`:
 *   - Perícias: `outros = target - meionivel - atr - (treinado ? treino : 0)` (Regra 4)
 *   - Resistências & Imunidades estruturadas em `system.tracos.resistencias` (13 chaves) + `ic.value`
 *   - Armas via `buildWeaponAttack()` c/ `bonusDano`, `extraDano`, `ataques`, `proposito` (`corpo-a-corpo`/`disparo`/`arremesso`)
 *   - Habilidades atômicas individuais (`Item:poder`) — ZERO blobs `"Habilidades de <Nome>"`
 *   - Magias canônicas embutidas (`Item:magia`) via `spell-library.js` (Gate D18 limpo)
 *   - Biografias dupla voz 100% únicas (#800000 + #006400 sem travessão + lore completa do PDF + Fonte:)
 *   - Pastas `<Categoria> → ND X` (`depth 2 <= 3`) e tokens PNG quadrados `2mtt/` (Gate D24 estrito)
 */

const fs = require('fs');
const path = require('path');
const {
  ICONS,
  safeIcon,
  T,
  detId,
  sanitizeText,
  escapeHtml,
  sourceLabel,
  loadExtracao,
  stripRedundantSpeedText,
  buildNpcActor,
  buildHazardActor,
  buildItem,
  buildCanonicalBiography
} = require('./helpers');
const { resolveBestiarioToken } = require('./actor-tokens');
const { PARCEIROS_A2 } = require('./items-parceiros-chefes');
const {
  ndToNumber,
  treinoByNd,
  calcNpcSkill,
  parseResistancesAndIc,
  parseAttacksCanonical,
  splitAtomicAbilities,
  extractEmbeddedSpells,
  extractCompleteLore,
  makeFlavorHtml
} = require('./parse-bestiario-utils');
const { getActorVoice } = require('./actor-voices');

const MATERIAL_ID = 'PUB-BESTIARIO-DE-ARTON';

const ERRATA_SUBTYPE = [
  [/^grifilho$/i, 'Animal', ''],
  [/^nogg$/i, 'Construto', ''],
  [/^khelk['’]kar/i, 'Monstro', 'khelk’kar'],
  [/^l[âa]mia|^ankhenaten/i, 'Monstro', 'lâmia'],
  [/^salamandra/i, 'Espírito', 'salamandra']
];

const PARCEIRO_BY_NAME = new Map(
  PARCEIROS_A2.map((p) => [p.name.toLowerCase().replace(/[’']/g, "'"), p])
);

const INTRINSIC_SKILLS = new Set(['inic', 'perc', 'fort', 'refl', 'vont']);

function parseMovement(raw) {
  const s = String(raw || '9m').toLowerCase();
  const grab = (rx) => {
    const m = s.match(rx);
    return m ? Number(String(m[1]).replace(',', '.')) : 0;
  };
  const walkMatch = s.match(/(?:^|[,;]\s*)(\d+(?:[.,]\d+)?)\s*m/);
  const walk = walkMatch ? Number(String(walkMatch[1]).replace(',', '.')) : 0;
  return {
    walk: walk || (grab(/voo|nata|escala|escava/) ? 0 : 9),
    burrow: grab(/escava(?:ção|r)?\s*(\d+(?:[.,]\d+)?)\s*m/),
    climb: grab(/escala(?:da|r)?\s*(\d+(?:[.,]\d+)?)\s*m/),
    fly: grab(/vo(?:o|ar)\s*(\d+(?:[.,]\d+)?)\s*m/),
    swim: grab(/nata(?:ção|r)\s*(\d+(?:[.,]\d+)?)\s*m/)
  };
}

function resolveCategory(name, typeLabel, isBoss = false) {
  if (isBoss) return 'Chefes Finais';
  const t = String(typeLabel || 'Monstro').toLowerCase();
  if (/animal/.test(t)) return 'Animais';
  if (/construto/.test(t)) return 'Construtos & Engenhômatos';
  if (/esp[íi]rito/.test(t)) return 'Espíritos & Aspectos';
  if (/humanoide/.test(t)) return 'Humanoides';
  if (/morto/.test(t)) return 'Mortos-Vivos';
  return 'Monstros';
}

function mapSystemType(typeLabel) {
  const t = String(typeLabel || 'Monstro').toLowerCase();
  if (/animal/.test(t)) return 'ani';
  if (/construto/.test(t)) return 'con';
  if (/esp[íi]rito/.test(t)) return 'esp';
  if (/humanoide/.test(t)) return 'hum';
  if (/morto/.test(t)) return 'mor';
  return 'mon';
}

function buildOneNpc(entry, pagesByNum, { isBoss = false } = {}) {
  let typeLabel = entry.typeLabel || 'Monstro';
  let subtype = '';
  for (const [rx, tFix, subFix] of ERRATA_SUBTYPE) {
    if (rx.test(entry.name)) {
      typeLabel = tFix;
      if (subFix) subtype = subFix;
    }
  }
  const sysType = mapSystemType(typeLabel);
  const ndStr = String(entry.nd || '1').trim();
  const ndNum = ndToNumber(ndStr);
  const meionivel = Math.floor(ndNum / 2);
  const treino = treinoByNd(ndNum);

  const atr = {
    for: Number(entry.atributos?.for ?? 2),
    des: Number(entry.atributos?.des ?? 1),
    con: Number(entry.atributos?.con ?? 2),
    int: Number(entry.atributos?.int ?? -2),
    sab: Number(entry.atributos?.sab ?? 0),
    car: Number(entry.atributos?.car ?? -1)
  };
  const defTotal = Number(entry.def ?? Math.max(12, 12 + Math.round(ndNum * 2)));
  const pv = Math.max(1, Number(entry.pv ?? Math.round(10 + ndNum * 15)));
  const pm = Math.max(0, Number(entry.pm ?? 0));
  const fort = Number(entry.fort ?? Math.round(meionivel + atr.con + treino));
  const refl = Number(entry.refl ?? Math.round(meionivel + atr.des + treino));
  const vont = Number(entry.vont ?? Math.round(meionivel + atr.sab + treino));
  const inic = Number(entry.inic ?? (meionivel + atr.des + treino));
  const perc = Number(entry.perc ?? (meionivel + atr.sab + treino));
  const mov = parseMovement(entry.movimentoRaw);
  const movNote = stripRedundantSpeedText(entry.movimentoRaw || '');
  const tokRel = resolveBestiarioToken(entry.name, typeLabel);
  const tokImg = T(tokRel);

  const casterAtr = (atr.int >= atr.sab && atr.int >= atr.car)
    ? 'int'
    : (atr.sab >= atr.car ? 'sab' : 'car');
  const bestMental = Math.max(atr.int, atr.sab, atr.car, 0);

  // Tenta extrair a CD real do texto das habilidades; fallback canônico para conjuradores
  const cdTextM = String(entry.abilitiesRaw || '').match(/\bCD\s+(\d{2})\b/);
  const cd = cdTextM ? Number(cdTextM[1]) : (pm > 0 ? Math.max(12, 10 + Math.floor(ndNum) + bestMental) : 0);

  // Resistências e Imunidades estruturadas + verbatim
  const resistTextClean = sanitizeText(entry.resistText || '');
  const { resistencias: resistStruct, icValue } = parseResistancesAndIc(resistTextClean);

  const equipText = /saedius caecilianus/i.test(entry.name)
    ? String(entry.equipamentoRaw || '').replace(/(?<!gl[áa]dio\s)\bcerteiro\b/i, 'gládio certeiro')
    : (entry.equipamentoRaw || '');

  // Dupla voz 100% única + lore completa re-extraída do PDF (ZERO statblock dump)
  const { quote, obs } = getActorVoice(entry, typeLabel, sysType, subtype);
  const loreText = extractCompleteLore(entry, pagesByNum) ||
    `${entry.name} é uma ameaça do tipo ${subtype ? `${typeLabel} (${subtype})` : typeLabel} descrita no Bestiário de Arton (ND ${ndStr}), conhecida por desafiar aventureiros com sua presença marcante e estilo próprio de combate em Arton.`;
  const srcText = isBoss
    ? 'Tormenta 20 — Bestiário de Arton (JdA), Baú Secreto, p. 1'
    : sourceLabel(entry.bookPage);

  const bio = buildCanonicalBiography({
    nome: entry.name,
    citacao: escapeHtml(quote),
    citacaoAutor: entry.name,
    observador: escapeHtml(obs),
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao: loreText,
    fonte: escapeHtml(srcText)
  });

  const built = buildNpcActor({
    name: entry.name,
    nd: ndStr,
    img: tokImg,
    tokenTexture: tokImg,
    tamanho: entry.size || 'med',
    tipoMonstro: sysType,
    raca: subtype || typeLabel,
    attributes: {
      pv: { value: pv, max: pv },
      pm: { value: pm, max: pm },
      defesa: { value: defTotal }
    },
    cd,
    atributos: atr,
    resistenciasTexto: resistTextClean,
    sentidos: entry.senses || '',
    tesouro: entry.tesouroRaw || 'Nenhum',
    equipamento: sanitizeText(equipText),
    biography: bio
  });

  const doc = built.actorDoc;
  doc._id = detId(`${MATERIAL_ID}:actor:${entry.name}`);
  doc.system.detalhes.source = srcText;
  doc.system.detalhes.tipo = sysType;
  doc.system.detalhes.raca = subtype || typeLabel;
  doc.system.detalhes.movimento = movNote;
  doc.system.detalhes.resistencias = resistTextClean;
  doc.system.detalhes.equipamento = sanitizeText(equipText);
  doc.system.detalhes.biography = { value: bio, public: '' };
  doc.system.attributes.movement = mov;
  doc.prototypeToken.texture.src = tokImg;
  doc.system.attributes.nd = ndStr;
  doc.system.attributes.cd = cd;
  doc.system.attributes.defesa.value = defTotal;
  doc.system.attributes.defesa.base = defTotal - atr.des;
  doc.system.attributes.defesa.outros = 0;

  for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    doc.system.atributos[ak].value = atr[ak];
    doc.system.atributos[ak].base = atr[ak];
  }

  // Resistências e imunidades estruturadas (13 chaves oficiais, Gate D25 limpo)
  doc.system.tracos.resistencias = resistStruct;
  doc.system.tracos.ic = {
    value: icValue,
    custom: ''
  };

  // Armas embutidas canônicas (`buildWeaponAttack`)
  const melee = parseAttacksCanonical(entry.cacRaw, false, entry.name, quote);
  const ranged = parseAttacksCanonical(entry.distRaw, true, entry.name, quote);
  const allAtks = [...melee, ...ranged];

  // Perícias canônicas (Regra 4: outros = target - meionivel - atr - treino)
  const trainedSkillTargets = new Map();
  trainedSkillTargets.set('inic', inic);
  trainedSkillTargets.set('perc', perc);
  trainedSkillTargets.set('fort', fort);
  trainedSkillTargets.set('refl', refl);
  trainedSkillTargets.set('vont', vont);
  for (const a of allAtks) {
    trainedSkillTargets.set(a.skillKey, a.atkBonus);
  }
  if (entry.skills && typeof entry.skills === 'object') {
    for (const [sk, val] of Object.entries(entry.skills)) {
      if (Number.isFinite(Number(val))) trainedSkillTargets.set(sk, Number(val));
    }
  }

  for (const [sk, skObj] of Object.entries(doc.system.pericias || {})) {
    if (!skObj || typeof skObj !== 'object') continue;
    const atrKey = skObj.atributo || 'des';
    const atrVal = Number(doc.system.atributos?.[atrKey]?.value ?? 0);
    if (trainedSkillTargets.has(sk)) {
      const calc = calcNpcSkill(trainedSkillTargets.get(sk), meionivel, atrVal, true, treino);
      skObj.treinado = true;
      skObj.value = calc.value;
      skObj.outros = calc.outros;
    } else if (INTRINSIC_SKILLS.has(sk)) {
      const calc = calcNpcSkill(skObj.value ?? (meionivel + atrVal + treino), meionivel, atrVal, true, treino);
      skObj.treinado = true;
      skObj.value = calc.value;
      skObj.outros = calc.outros;
    } else {
      skObj.treinado = false;
      skObj.outros = 0;
      skObj.value = meionivel + atrVal;
    }
  }

  const embedded = [];
  const itemIds = [];
  const addEmbedded = (itemDoc, keySuffix, rawEffects = []) => {
    itemDoc._id = detId(`${MATERIAL_ID}:actor:${entry.name}:item:${keySuffix}:${itemIds.length}`);
    const effIds = [];
    for (const ef of rawEffects) {
      const effId = detId(`${MATERIAL_ID}:actor:${entry.name}:eff:${itemDoc._id}:${ef.name}:${effIds.length}`);
      ef._id = effId;
      ef.origin = `Actor.${doc._id}.Item.${itemDoc._id}`;
      effIds.push(effId);
      embedded.push({
        typePath: '!actors.items.effects!',
        key: `!actors.items.effects!${doc._id}.${itemDoc._id}.${effId}`,
        doc: ef
      });
    }
    itemDoc.effects = effIds;
    itemIds.push(itemDoc._id);
    embedded.push({ typePath: '!actors.items!', key: `!actors.items!${doc._id}.${itemDoc._id}`, doc: itemDoc });
  };

  for (const a of allAtks) {
    a.doc.system.source = srcText;
    addEmbedded(a.doc, a.doc.name);
  }

  // Traço Parceiro / Montaria / Familiar (paridade bidirecional Gate D20)
  const pMatch = PARCEIRO_BY_NAME.get(entry.name.toLowerCase().replace(/[’']/g, "'"));
  if (pMatch) {
    const pItem = buildItem({
      name: `Parceiro: ${pMatch.name}`,
      type: 'poder',
      img: safeIcon(pMatch.img, ICONS.natureza),
      description: pMatch.desc,
      system: {
        tipo: 'geral',
        subtipo: 'geral',
        ativacao: { execucao: 'passive', custo: 0, qtd: '', condicao: '', especial: '' },
        chatFlavor: makeFlavorHtml(quote, `${entry.name} oferece seus benefícios como parceiro.`),
        tags: ['Bestiário de Arton', 'Parceiro', 'Tabela A-2'],
        source: sourceLabel(pMatch.page)
      }
    });
    addEmbedded(pItem, 'parceiro');
  }

  // Habilidades atômicas individuais (ZERO blob "Habilidades de <Nome>")
  const atomicPowers = splitAtomicAbilities(entry.abilitiesRaw, entry.name, quote);
  for (const pDoc of atomicPowers) {
    pDoc.system.source = srcText;
    addEmbedded(pDoc, `poder:${pDoc.name}`);
  }

  // Magias canônicas embutidas via spell-library.js (Gate D18 limpo + ActiveEffects/onuse)
  const embeddedSpells = extractEmbeddedSpells(entry.abilitiesRaw, entry.name, casterAtr, quote);
  for (const { doc: sDoc, effects: sEffects } of embeddedSpells) {
    sDoc.system.source = srcText;
    addEmbedded(sDoc, `magia:${sDoc.name}`, sEffects);
  }

  doc.items = itemIds;
  const cat = resolveCategory(entry.name, typeLabel, isBoss);
  return {
    actorDoc: doc,
    embeddedDocs: embedded,
    folderPath: [cat, `ND ${ndStr}`]
  };
}

function buildActors() {
  const parsed = JSON.parse(fs.readFileSync(path.join(__dirname, 'parsed-creatures.json'), 'utf8'));
  const fixes = JSON.parse(fs.readFileSync(path.join(__dirname, 'verified-fixes.json'), 'utf8'));
  const extracao = loadExtracao();
  const pagesByNum = new Map((extracao?.paginas || []).map((p) => [p.pagina, p.texto || '']));

  const out = [];
  let ankhenatenBase = null;

  for (const raw of parsed) {
    const fix = fixes[raw.name] || {};
    const merged = {
      ...raw,
      ...fix,
      atributos: { ...(raw.atributos || {}), ...(fix.atributos || {}) },
      skills: fix.replaceSkills ? { ...(fix.skills || {}) } : { ...(raw.skills || {}), ...(fix.skills || {}) }
    };
    if (/^ankhenaten, a rainha de antylia$/i.test(merged.name)) {
      ankhenatenBase = merged;
    }
    out.push(buildOneNpc(merged, pagesByNum));
  }

  // Chefe Final variant: Ankhenaten (Baú Secreto, p. 1)
  if (ankhenatenBase) {
    const boss = {
      ...ankhenatenBase,
      name: 'Ankhenaten (Chefe Final — Mestra da Fonte)',
      pv: 1520,
      pm: 171,
      resistText: 'imunidade a atordoamento e efeitos mentais, redução de dano 20, redução de psíquico 10, resistência a magia +5',
      abilitiesRaw: 'Maior que a Morte A rainha é imune a efeitos de morte instantânea enquanto estiver acima de metade dos PV. Fonte de Poder: Labirinto da Mente O Sarcófago dos Condenados (CD 35, 3 sucessos em Diplomacia ou Intuição) sustenta o poder mental da rainha. Emanação: Vórtice de Mana (Livre) O custo em PM das habilidades de Ankhenaten é reduzido em –1 e cada personagem perde 2d4 PM no início do turno dela (cada 4 recupera 10 PV). Estágios 1–3 exigem Misticismo ou Vontade (CD 35). ' + (ankhenatenBase.abilitiesRaw || '')
    };
    out.push(buildOneNpc(boss, pagesByNum, { isBoss: true }));
  }

  // Hazard: Briga de Taverna (p. 130)
  const hazardTok = T(resolveBestiarioToken('Anão Brigão', 'Humanoide'));
  const hazardBuilt = buildHazardActor({
    name: 'Briga de Taverna',
    nd: '2',
    img: hazardTok,
    tokenImg: hazardTok,
    goal: '<p>Conter a confusão incitada pelo <em>Anão Brigão</em> na taverna antes que o grupo seja desacordado e saqueado.</p>',
    effects: '<p>A briga funciona como um <strong>teste estendido em grupo de Luta (CD 20, 5 sucessos)</strong>. Para cada falha, todos os personagens sofrem <strong>1d4 pontos de dano de impacto não letal</strong> e o anão usa <em>Soco Larápio</em> (rouba 1d8+5 T$, Percepção CD 16 evita). Em falha total, o grupo desperta 1d4 horas depois em um beco qualquer. Variante: se usar <em>Ameaças de Arton</em> (p. 363), substitua pelo perigo complexo completo.</p>',
    actions: '<p><strong>Encerrar a Briga:</strong> teste estendido de Luta (CD 20, 5 sucessos).<br/><strong>Proteger os Bolsos:</strong> Percepção (CD 16) contra <em>Soco Larápio</em>.</p>'
  });
  hazardBuilt.actorDoc._id = detId(`${MATERIAL_ID}:actor:Briga de Taverna`);
  hazardBuilt.actorDoc.system.detalhes.source = sourceLabel(130);
  out.push({
    actorDoc: hazardBuilt.actorDoc,
    embeddedDocs: [],
    folderPath: ['Perigos', 'ND 2']
  });

  return out;
}

module.exports = buildActors;
