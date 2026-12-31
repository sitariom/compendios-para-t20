#!/usr/bin/env node
/**
 * Constrói todos os 183 atores de PUB-BESTIARIO-DE-ARTON:
 *   - 181 criaturas do Apêndice B (ND 1/4 a ND S), com overrides PDF-verificados e Errata p. 190
 *   - 1 variante Chefe Final: Ankhenaten (Chefe Final — Mestra da Fonte) (Baú Secreto, p. 1)
 *   - 1 Perigo Complexo (Actor:hazard): Briga de Taverna (p. 130)
 *
 * Regras estritas (Gates D1–D25):
 *   - Pastas Categoria → ND X (depth 2 <= 3, nunca "Atores").
 *   - Tokens 100% PNGs quadrados em assets/tokens/2mtt/.
 *   - Biografia dupla voz (#800000 citação única + #006400 sem travessão + body >= 180 chars + Fonte).
 *   - `attr.base === attr.value`, `defesa.base + des === defesa.value`, `stripRedundantSpeedText`.
 *   - Armas com perícia `luta`/`pont` marcada `treinado: true` e `chatFlavor` em `<blockquote>`.
 *   - Zero SVG em ícones.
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
  stripRedundantSpeedText,
  buildNpcActor,
  buildHazardActor,
  buildWeaponItem,
  buildItem,
  buildCanonicalBiography
} = require('./helpers');
const { resolveBestiarioToken } = require('./actor-tokens');
const { PARCEIROS_A2 } = require('./items-parceiros-chefes');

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

function ndToNumber(nd) {
  const s = String(nd || '1').trim().toUpperCase();
  if (s === 'S' || s === 'S+') return 21;
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : 0.5;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 1;
}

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

function parseDamageParts(dmgRaw) {
  const s = String(dmgRaw || '1d6').toLowerCase();
  const diceMatch = s.match(/(\d+d\d+(?:\s*[+\-−–]\s*\d+)?)/);
  const baseDice = diceMatch ? diceMatch[1].replace(/[\u2013\u2014\u2212]/g, '-').replace(/\s+/g, '') : '1d6';
  let tipo = 'impacto';
  if (/cort/.test(s)) tipo = 'corte';
  else if (/perf|mord|chifr|ferr|garra|espada|azagaia|flecha|lan[çc]|adaga|funda/.test(s)) tipo = 'perfuracao';
  else if (/trev/.test(s)) tipo = 'trevas';
  else if (/ps[íi]q/.test(s)) tipo = 'psiquico';
  else if (/fogo|cham/.test(s)) tipo = 'fogo';
  else if (/frio|gel/.test(s)) tipo = 'frio';
  else if (/eletr/.test(s)) tipo = 'eletricidade';
  else if (/ácid|acid/.test(s)) tipo = 'acido';
  else if (/luz/.test(s)) tipo = 'luz';
  const critM = s.match(/\b(1[5-9])\s*(?:\/\s*x([2-5]))?/i);
  const multM = s.match(/x([2-5])\b/i);
  const critMargem = critM ? Number(critM[1]) : 20;
  const critMult = critM?.[2] ? Number(critM[2]) : (multM ? Number(multM[1]) : 2);
  return { baseDice, tipo, critMargem, critMult };
}

function parseAttacks(raw, isRanged, actorName, atkAtrBonus) {
  const s = sanitizeText(raw || '');
  if (!s) return [];
  const items = [];
  // Match patterns like "Espada longa +24 (1d8+12, 19/x3)" or "Duas garras +16 (1d8+8)"
  const rx = /([A-ZÀ-Úa-zà-ú0-9'\u2019\- ]{2,42}?)\s*(?:x\d+\s*)?\+\s*(\d+)\s*\(([^)]+)\)/g;
  let m;
  let idx = 0;
  while ((m = rx.exec(s)) !== null && idx < 4) {
    let wName = m[1]
      .replace(/^[\s,.;]+/, '')
      .replace(/^(?:e|ou|mais)\s+/i, '')
      .trim();
    if (!wName || wName.length < 2 || /^(?:mais|com|para|contra)$/i.test(wName)) continue;
    wName = wName.charAt(0).toUpperCase() + wName.slice(1);
    const atkBonus = Number(m[2]);
    const dmgInfo = parseDamageParts(m[3]);
    const skillKey = isRanged ? 'pont' : 'luta';
    const wImg = safeIcon(isRanged ? ICONS.arco : (/mordid/i.test(wName) ? ICONS.mordida : (/espada|gl[áa]dio|cimitarra|machado|gadanho|lan[çc]|adaga|tacape|bord[ãa]o/i.test(wName) ? ICONS.espada : ICONS.garra)));
    const item = buildWeaponItem({
      name: wName,
      img: wImg,
      description: `<p>Ataque ${isRanged ? 'à distância' : 'corpo a corpo'} de ${escapeHtml(actorName)}: <strong>+${atkBonus}</strong> (${escapeHtml(m[3])}).</p>`,
      dano: dmgInfo.baseDice,
      tipoDano: dmgInfo.tipo,
      criticoMargem: dmgInfo.critMargem,
      criticoMultiplicador: dmgInfo.critMult,
      proposito: isRanged ? 'ataque-a-distancia' : 'corpo-a-corpo',
      alcance: isRanged ? 'medium' : ''
    });
    item.system.rolls = [
      {
        name: 'Ataque',
        key: 'ataque0',
        type: 'ataque',
        parts: [['1d20', '', ''], [skillKey, '', ''], [String(0), '', '']],
        adaptavel: '',
        versatil: ''
      },
      {
        name: 'Dano',
        key: 'dano0',
        type: 'dano',
        parts: [[dmgInfo.baseDice, dmgInfo.tipo, '']],
        adaptavel: '',
        versatil: ''
      }
    ];
    item.system.chatFlavor = `<blockquote>${escapeHtml(isRanged ? 'O ar corta com um disparo certeiro vindouro das sombras.' : 'O impacto bruto faz o chão tremer sob os pés dos combatentes.')}</blockquote>`;
    item.system.source = sourceLabel();
    item.effects = [];
    items.push({ doc: item, atkBonus, skillKey, atkAtrBonus });
    idx++;
  }
  return items;
}

function buildNpcBio(entry, typeLabel, subtype, isBoss) {
  const { name, nd, bookPage, loreHint, abilitiesRaw, resistText, tesouroRaw, equipamentoRaw } = entry;
  const srcText = isBoss
    ? 'Tormenta 20 — Bestiário de Arton (JdA), Baú Secreto, p. 1'
    : sourceLabel(bookPage);
  const fullType = subtype ? `${typeLabel} (${subtype})` : typeLabel;
  const cleanQuote = `Quando ${name} surge no horizonte (ND ${nd}), até veteranos experientes seguram a respiração e conferem suas lâminas.`;
  const obs = `Registro de campo referente a ${name.replace(/\u2014/g, '-')}, classificado como ${fullType} de patamar ND ${nd}, catalogado a partir das anotações do Bestiário de Arton.`;
  const rawLore = sanitizeText(loreHint || '').replace(/\u2014/g, ',');
  const lead = rawLore.length >= 90
    ? rawLore.replace(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s+`, 'i'), '')
    : `é uma ameaça do tipo ${fullType} encontrada nos ermos, ruínas e domínios sombrios de Arton, exigindo preparo tático e coordenação entre os membros do grupo (ND ${nd}).`;
  const extras = [
    resistText ? `Resistências e traços especiais: ${sanitizeText(resistText)}.` : '',
    equipamentoRaw ? `Equipamento: ${sanitizeText(equipamentoRaw)}.` : '',
    tesouroRaw ? `Tesouro: ${sanitizeText(tesouroRaw)}.` : '',
    abilitiesRaw ? `Resumo de capacidades: ${sanitizeText(abilitiesRaw).slice(0, 700)}${String(abilitiesRaw).length > 700 ? '…' : ''}` : ''
  ].filter(Boolean);

  return buildCanonicalBiography({
    nome: name,
    citacao: escapeHtml(cleanQuote),
    citacaoAutor: name,
    observador: escapeHtml(obs),
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao: [lead, ...extras].join('\n\n'),
    fonte: escapeHtml(srcText)
  });
}

function buildOneNpc(entry, { isBoss = false } = {}) {
  let typeLabel = entry.typeLabel || 'Monstro';
  let subtype = '';
  for (const [rx, tFix, subFix] of ERRATA_SUBTYPE) {
    if (rx.test(entry.name)) {
      typeLabel = tFix;
      if (subFix) subtype = subFix;
    }
  }
  const ndStr = String(entry.nd || '1').trim();
  const ndNum = ndToNumber(ndStr);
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
  const fort = Number(entry.fort ?? Math.round(ndNum));
  const refl = Number(entry.refl ?? Math.round(ndNum));
  const vont = Number(entry.vont ?? Math.round(ndNum));
  const inic = Number(entry.inic ?? atr.des + Math.floor(ndNum / 2));
  const perc = Number(entry.perc ?? atr.sab + Math.floor(ndNum / 2));
  const mov = parseMovement(entry.movimentoRaw);
  const movNote = stripRedundantSpeedText(entry.movimentoRaw || '');
  const tokRel = resolveBestiarioToken(entry.name, typeLabel);
  const tokImg = T(tokRel);
  const bestMental = Math.max(atr.int, atr.sab, atr.car, 0);
  const cd = pm > 0 ? Math.max(12, 10 + Math.floor(ndNum) + bestMental) : 0;

  const equipText = /saedius caecilianus/i.test(entry.name)
    ? String(entry.equipamentoRaw || '').replace(/(?<!gl[áa]dio\s)\bcerteiro\b/i, 'gládio certeiro')
    : (entry.equipamentoRaw || '');

  const bio = buildNpcBio({ ...entry, equipamentoRaw: equipText }, typeLabel, subtype, isBoss);

  const built = buildNpcActor({
    name: entry.name,
    nd: ndStr,
    img: tokImg,
    tokenTexture: tokImg,
    tamanho: entry.size || 'med',
    tipoMonstro: mapSystemType(typeLabel),
    raca: subtype || typeLabel,
    attributes: {
      pv: { value: pv, max: pv },
      pm: { value: pm, max: pm },
      defesa: { value: defTotal }
    },
    cd,
    atributos: atr,
    resistenciasTexto: entry.resistText || '',
    sentidos: entry.senses || '',
    tesouro: entry.tesouroRaw || '',
    biography: bio
  });

  const doc = built.actorDoc;
  doc._id = detId(`${MATERIAL_ID}:actor:${entry.name}`);
  doc.system.detalhes.source = isBoss ? `${sourceLabel()} (Baú Secreto, p. 1)` : sourceLabel(entry.bookPage);
  doc.system.detalhes.tipo = mapSystemType(typeLabel);
  doc.system.detalhes.raca = subtype || typeLabel;
  doc.system.detalhes.movimento = movNote;
  doc.system.detalhes.biography = { value: bio, public: '' };
  doc.system.attributes.movement = mov;
  doc.prototypeToken.texture.src = tokImg;
  doc.system.attributes.nd = ndStr;
  doc.system.attributes.cd = cd;
  doc.system.attributes.defesa.value = defTotal;
  doc.system.attributes.defesa.base = defTotal - atr.des;
  for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    doc.system.atributos[ak].value = atr[ak];
    doc.system.atributos[ak].base = atr[ak];
  }

  // Ensure skill entries exist & mark saves/inic/perc
  const setSkill = (key, total, treinado = false) => {
    if (!doc.system.pericias[key]) return;
    doc.system.pericias[key].treinado = treinado;
    const baseBonus = Number(doc.system.pericias[key].value || 0) - Number(doc.system.pericias[key].outros || 0);
    doc.system.pericias[key].value = total;
    doc.system.pericias[key].outros = total - baseBonus;
  };
  setSkill('inic', inic, true);
  setSkill('perc', perc, true);
  setSkill('fort', fort, true);
  setSkill('refl', refl, true);
  setSkill('vont', vont, true);
  if (entry.skills && typeof entry.skills === 'object') {
    for (const [sk, val] of Object.entries(entry.skills)) {
      if (Number.isFinite(Number(val))) setSkill(sk, Number(val), true);
    }
  }

  // Embedded weapons
  const melee = parseAttacks(entry.cacRaw, false, entry.name, atr.for);
  const ranged = parseAttacks(entry.distRaw, true, entry.name, atr.des);
  const allAtks = [...melee, ...ranged];
  const embedded = [];
  const itemIds = [];

  for (const a of allAtks) {
    a.doc._id = detId(`${MATERIAL_ID}:actor:${entry.name}:item:${a.doc.name}:${itemIds.length}`);
    setSkill(a.skillKey, a.atkBonus, true);
    itemIds.push(a.doc._id);
    embedded.push({ typePath: '!actors.items!', key: `!actors.items!${doc._id}.${a.doc._id}`, doc: a.doc });
  }

  // Partner trait embedded item (Tabela A-2 parity!)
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
        chatFlavor: '<blockquote>Companheiro leal preparado para acompanhar aventureiros nas jornadas de Arton.</blockquote>',
        tags: ['Bestiário de Arton', 'Parceiro', 'Tabela A-2'],
        source: sourceLabel(pMatch.page)
      }
    });
    pItem._id = detId(`${MATERIAL_ID}:actor:${entry.name}:parceiro`);
    pItem.effects = [];
    itemIds.push(pItem._id);
    embedded.push({ typePath: '!actors.items!', key: `!actors.items!${doc._id}.${pItem._id}`, doc: pItem });
  }

  // Embedded abilities summary power (so abilities & boss traits appear in sheet)
  if (entry.abilitiesRaw && sanitizeText(entry.abilitiesRaw).length > 10) {
    const abItem = buildItem({
      name: isBoss ? 'Traços de Chefe Final (Mestra da Fonte)' : `Habilidades de ${entry.name}`,
      type: 'poder',
      img: safeIcon(isBoss ? ICONS.tormenta : ICONS.monstros),
      description: `<p>${escapeHtml(sanitizeText(entry.abilitiesRaw).slice(0, 1600))}</p>`,
      system: {
        tipo: 'geral',
        subtipo: 'geral',
        ativacao: { execucao: 'passive', custo: 0, qtd: '', condicao: '', especial: '' },
        chatFlavor: '<blockquote>A ameaça revela todo o alcance de suas capacidades especiais em combate.</blockquote>',
        tags: ['Bestiário de Arton', ...(isBoss ? ['Chefe Final'] : [])],
        source: isBoss ? `${sourceLabel()} (Baú Secreto, p. 1)` : sourceLabel(entry.bookPage)
      }
    });
    abItem._id = detId(`${MATERIAL_ID}:actor:${entry.name}:habilidades`);
    abItem.effects = [];
    itemIds.push(abItem._id);
    embedded.push({ typePath: '!actors.items!', key: `!actors.items!${doc._id}.${abItem._id}`, doc: abItem });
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

  const out = [];
  let ankhenatenBase = null;

  for (const raw of parsed) {
    const fix = fixes[raw.name] || {};
    const merged = {
      ...raw,
      ...fix,
      atributos: { ...(raw.atributos || {}), ...(fix.atributos || {}) },
      skills: { ...(raw.skills || {}), ...(fix.skills || {}) }
    };
    if (/^ankhenaten, a rainha de antylia$/i.test(merged.name)) {
      ankhenatenBase = merged;
    }
    out.push(buildOneNpc(merged));
  }

  // Chefe Final variant: Ankhenaten (Baú Secreto, p. 1)
  if (ankhenatenBase) {
    const boss = {
      ...ankhenatenBase,
      name: 'Ankhenaten (Chefe Final — Mestra da Fonte)',
      pv: 1520,
      pm: 171,
      resistText: 'imunidade a atordoamento e efeitos mentais, redução de dano 20, redução de psíquico 10, resistência a magia +5',
      abilitiesRaw: 'Maior que a Morte (imune a morte instantânea enquanto tiver >= 50% PV). ND +2 apenas para XP e tesouro. Fonte de Poder: Labirinto da Mente (Sarcófago dos Condenados, CD 35). Emanação: Vórtice de Mana (PM -1 nos custos, cada inimigo perde 2d4 PM/turno e cada 4 recupera 10 PV dela; Estágios 1–3 Misticismo/Vontade CD 35). ' + (ankhenatenBase.abilitiesRaw || '')
    };
    out.push(buildOneNpc(boss, { isBoss: true }));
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
