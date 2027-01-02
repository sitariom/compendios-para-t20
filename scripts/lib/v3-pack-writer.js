#!/usr/bin/env node
/**
 * Motor Canônico v3.0.0 de Validação e Gravação de Compêndios Tormenta20 (Foundry v13 / T20 v1.5.015).
 *
 * Princípios:
 *  - Zero regex heurístico para extração: recebe especificações declarativas lidas diretamente do PDF.
 *  - Zero token aleatório por hash: exige token 2-Minute Tabletop válido existente em `assets/tokens/`.
 *  - Zero ActiveEffect inline: sempre grava subdocumentos em `!items.effects!` e `!actors.items.effects!`.
 *  - Zero item de ator omitido: cada ataque, equipamento, poder e magia vira subdocumento em `!actors.items!`.
 *  - Zero flavor text inventado em poderes (`chatFlavor` vazio quando não houver citação da fonte).
 *  - Zero CD numérica dentro de `magia` (a CD vive em `actor.system.attributes.cd`).
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { registrarPack } = require('./packs');
const { isVerifiedIconPath } = require('../icon-resolver');
const { buildRollTable, buildJournalEntry, buildMacro } = require('../create-entry');
const { D24_STRICT_MATERIALS, checkActorTokenRules, stripRedundantSpeedText } = require('./d24-token-rules');
const { D25_STRICT_MATERIALS, checkOriginAndResistanceEffects } = require('./d25-origin-rules');
const { D27_STRICT_MATERIALS } = require('./d27-actor-fidelity-rules');
const { checkUniversalPackRules, inferDamageAndHealRolls } = require('./d29-universal-schema-rules');

const ROOT = path.resolve(__dirname, '..', '..');
const MODULE_PATH = path.join(ROOT, 'module.json');

const DOC_TYPE_TO_SLUG = {
  Actor: () => 'ameacas',
  JournalEntry: () => 'diarios',
  RollTable: () => 'tabelas',
  Macro: () => 'macros',
  Item: (subtype) => {
    const map = {
      arma: 'armas',
      armadura: 'equipamentos',
      equipamento: 'equipamentos',
      consumivel: 'consumiveis',
      poder: 'poderes',
      magia: 'magias',
      tesouro: 'tesouros',
      classe: 'classes',
      race: 'racas',
      comodo: 'bases',
      mobilia: 'bases'
    };
    return map[subtype] || 'itens';
  }
};

const SLUG_LABELS = {
  ameacas: 'Ameaças',
  armas: 'Armas',
  equipamentos: 'Equipamentos',
  consumiveis: 'Consumíveis',
  poderes: 'Poderes',
  magias: 'Magias',
  tesouros: 'Tesouros',
  classes: 'Classes',
  racas: 'Raças',
  bases: 'Domínios & Bases',
  itens: 'Itens',
  diarios: 'Diários',
  tabelas: 'Tabelas',
  macros: 'Macros'
};

function detId(seed) {
  const digest = crypto.createHash('sha256').update(String(seed)).digest();
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < 16; i++) out += alpha[digest[i] % alpha.length];
  return out;
}

function assertLocalModuleAsset(relFoundryPath, ctx) {
  const prefix = 'modules/compendios-para-t20/';
  if (!String(relFoundryPath || '').startsWith(prefix)) {
    throw new Error(`[${ctx}] Token deve vir de ${prefix}assets/tokens/: "${relFoundryPath}"`);
  }
  const disk = path.join(ROOT, relFoundryPath.slice(prefix.length));
  if (!fs.existsSync(disk)) {
    throw new Error(`[${ctx}] Token inexistente no disco: ${disk}`);
  }
}

function assertIconOk(img, ctx) {
  if (!img || /mystery-man\.svg|item-bag\.svg/i.test(img)) {
    throw new Error(`[${ctx}] Placeholder proibido em img: "${img}"`);
  }
  if (img.startsWith('modules/compendios-para-t20/')) {
    assertLocalModuleAsset(img, ctx);
    return;
  }
  if (!isVerifiedIconPath(img)) {
    throw new Error(`[${ctx}] Ícone não verificado no sistema Tormenta20: "${img}"`);
  }
}

function assignDeterministicSubIds(materialId, scope, actorOrItemDoc, embedded) {
  actorOrItemDoc._id = detId(`${materialId}:${scope}:${actorOrItemDoc.name}`);

  for (const e of embedded) {
    if (e.key.includes('.items!') && !e.key.includes('.effects!')) {
      const itemId = detId(`${materialId}:actor:${actorOrItemDoc.name}:item:${e.doc.type}:${e.doc.name}`);
      e._oldId = e.doc._id;
      e.doc._id = itemId;
    }
  }
  const idMap = new Map(embedded.filter((e) => e._oldId).map((e) => [e._oldId, e.doc._id]));
  if (Array.isArray(actorOrItemDoc.items)) {
    actorOrItemDoc.items = actorOrItemDoc.items.map((id) => idMap.get(id) || id);
  }
  for (const e of embedded) {
    if (e.typePath === '!actors.items!') {
      e.key = `!actors.items!${actorOrItemDoc._id}.${e.doc._id}`;
    } else if (e.typePath === '!actors.items.effects!') {
      const parts = e.key.split('!')[2].split('.');
      const newItemId = idMap.get(parts[1]) || parts[1];
      const newEffId = detId(`${materialId}:actor:${actorOrItemDoc.name}:eff:${newItemId}:${e.doc.name}`);
      e._oldEffId = e.doc._id;
      e.doc._id = newEffId;
      e.doc.origin = `Actor.${actorOrItemDoc._id}.Item.${newItemId}`;
      e.key = `!actors.items.effects!${actorOrItemDoc._id}.${newItemId}.${newEffId}`;
      const parentItem = embedded.find((x) => x.typePath === '!actors.items!' && x.doc._id === newItemId);
      if (parentItem && Array.isArray(parentItem.doc.effects)) {
        parentItem.doc.effects = parentItem.doc.effects.map((x) => (x === e._oldEffId ? newEffId : x));
      }
    }
  }
  for (const e of embedded) {
    delete e._oldId;
    delete e._oldEffId;
  }
}

function validateSpec(spec) {
  const errors = [];
  const check = (cond, msg) => { if (!cond) errors.push(msg); };

  check(spec.id && spec.packPrefix && spec.basePath, 'Metadados obrigatórios: id, packPrefix, basePath');

  const seenNpcQuotes = new Map();
  const seenActorExact = new Map();
  const seenActorStemSig = new Map();
  const actorStemNorm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w && !['de', 'da', 'do', 'dos', 'das', 'e', 'o', 'a'].includes(w))
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w))
    .join(' ');
  for (const a of spec.actors || []) {
    const doc = a.actorDoc || a.actor || a;
    const emb = a.embeddedDocs || a.embedded || [];
    const ctx = `${spec.id}/Actor:${doc.name}`;
    const exactKey = `${doc.type}:${String(doc.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()}`;
    if (seenActorExact.has(exactKey)) {
      errors.push(`[${ctx}] ator duplicado por nome normalizado com "${seenActorExact.get(exactKey)}" (Gate D23)`);
    } else {
      seenActorExact.set(exactKey, doc.name);
    }
    if (doc.type === 'npc') {
      const pvMax = Number(doc.system?.attributes?.pv?.max ?? -1);
      const defVal = Number(doc.system?.attributes?.defesa?.value ?? -1);
      const ndKey = String(doc.system?.attributes?.nd ?? '').trim().toUpperCase();
      const stem = actorStemNorm(doc.name);
      if (stem && pvMax > 0 && defVal > 0) {
        const sig = `${stem}|${ndKey}|${pvMax}|${defVal}`;
        if (seenActorStemSig.has(sig) && seenActorStemSig.get(sig) !== doc.name) {
          errors.push(`[${ctx}] provável duplicata semântica (mesmo radical/ND/PV/Def) de "${seenActorStemSig.get(sig)}" (Gate D23)`);
        } else {
          seenActorStemSig.set(sig, doc.name);
        }
      }
    }
    try { assertLocalModuleAsset(doc.prototypeToken?.texture?.src, ctx); } catch (e) { errors.push(e.message); }
    try { assertIconOk(doc.img, ctx); } catch (e) { errors.push(e.message); }
    if (doc.type === 'npc' || doc.type === 'hazard') {
      const strictD24 = D24_STRICT_MATERIALS.has(spec.id);
      for (const d24Msg of checkActorTokenRules(doc.name, doc.prototypeToken?.texture?.src, { strict: strictD24 })) {
        errors.push(`[${ctx}] ${d24Msg}`);
      }
      if (strictD24 && doc.type === 'npc' && Array.isArray(a.folderPath) && a.folderPath[0] && String(a.folderPath[0]).trim().toLowerCase() === 'atores') {
        errors.push(`[${ctx}] Gate D24: NPC ainda está na pasta genérica "Atores" — exige categoria temática do livro → ND X`);
      }
    }
    check(/^[a-zA-Z0-9]{16}$/.test(doc._id || ''), `[${ctx}] _id inválido: ${doc._id}`);
    const ndVal = String(doc.system?.attributes?.nd ?? '').trim();
    check(!/^0[.,]\d+$/.test(ndVal), `[${ctx}] ND menor que 1 deve usar fração (ex.: "1/2", "1/4"), recebido: "${ndVal}"`);

    if (doc.type === 'npc') {
      for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
        const ao = doc.system?.atributos?.[ak];
        if (ao && ao.base !== undefined && ao.value !== undefined) {
          check(Number(ao.base) === Number(ao.value), `[${ctx}] atributo "${ak}" dessincronizado (base=${ao.base} ≠ value=${ao.value})`);
        }
      }
      const bio = doc.system?.detalhes?.biography?.value || '';
      check(bio.includes('#800000') && bio.includes('#006400') && /Fonte:/i.test(bio), `[${ctx}] biografia sem contrato dupla voz + Fonte`);
      const firstBq = bio.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
      if (firstBq) {
        const qNorm = firstBq[1].split(/<br\s*\/?>/i)[0].replace(/<[^>]+>/g, '').replace(/^[\s"\u201c\u201d]+|[\s"\u201c\u201d]+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (qNorm.length > 0) {
          const prevOwner = seenNpcQuotes.get(qNorm);
          if (prevOwner && prevOwner !== doc.name) {
            errors.push(`[${ctx}] citação da biografia duplicada com "${prevOwner}"`);
          } else {
            seenNpcQuotes.set(qNorm, doc.name);
          }
        }
      }
      const hasEmbeddedSpells = emb.some((e) => e.typePath === '!actors.items!' && e.doc?.type === 'magia');
      if (hasEmbeddedSpells) {
        check(Number(doc.system?.attributes?.cd || 0) > 0, `[${ctx}] NPC com magias embutidas exige attributes.cd > 0`);
      }
      const des = Number(doc.system?.atributos?.des?.value ?? 0);
      const def = doc.system?.attributes?.defesa;
      check(def && Number(def.base) + des === Number(def.value), `[${ctx}] defesa incoerente (${def?.base}+${des}!=${def?.value})`);
      check(Object.keys(doc.system?.pericias || {}).length >= 34, `[${ctx}] < 34 perícias`);
      const mov = doc.system?.attributes?.movement;
      check(mov && ['walk', 'burrow', 'climb', 'fly', 'swim'].every((k) => mov[k] !== undefined), `[${ctx}] movimento incompleto`);
      if (D27_STRICT_MATERIALS.has(spec.id)) {
        check(typeof mov?.walk === 'object' && mov.walk !== null && typeof mov.walk.base === 'number', `[${ctx}] Gate D27: movement.walk deve ser objeto { base: number, bonus: [] }`);
      }
      check(Array.isArray(doc.items) && doc.items.every((x) => typeof x === 'string'), `[${ctx}] actor.items deve conter apenas IDs string`);

      const subItems = emb.filter((e) => e.typePath === '!actors.items!');
      for (const si of subItems) {
        const sc = `${ctx}/Item:${si.doc.name}`;
        try { assertIconOk(si.doc.img, sc); } catch (e) { errors.push(e.message); }
        check(Array.isArray(si.doc.effects) && si.doc.effects.every((x) => typeof x === 'string'), `[${sc}] effects deve conter apenas IDs`);
        if (si.doc.type === 'equipamento') {
          check(si.doc.system?.equipado === false, `[${sc}] equipamento em NPC deve ter equipado=false`);
        }
        if (si.doc.type === 'magia') {
          const txt = `${si.doc.system?.resistencia?.txt || ''} ${si.doc.system?.description?.value || ''}`;
          check(!/\bCD\s*\d+/i.test(txt), `[${sc}] magia não pode conter CD numérica`);
          check(Number(si.doc.system?.circulo) >= 1 && Number(si.doc.system?.circulo) <= 5, `[${sc}] círculo inválido`);
          check(['arc', 'div', 'uni'].includes(si.doc.system?.tipo), `[${sc}] tipo de magia inválido`);
          check(['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(si.doc.system?.escola), `[${sc}] escola inválida`);
          const resPer = String(si.doc.system?.resistencia?.pericia ?? '');
          const resAtr = String(si.doc.system?.resistencia?.atributo ?? '');
          check(resPer === '', `[${sc}] magia embutida: resistencia.pericia deve ser vazio (recebido "${resPer}")`);
          check(['int', 'sab', 'car'].includes(resAtr), `[${sc}] magia embutida: resistencia.atributo deve ser int|sab|car (recebido "${resAtr}")`);
        }
        if (si.doc.type === 'arma') {
          const atkRolls = (si.doc.system?.rolls || []).filter((r) => r.type === 'ataque');
          check(atkRolls.length > 0, `[${sc}] arma sem rolagem de ataque`);
          for (const rAtk of atkRolls) {
            const p1 = rAtk.parts?.[1]?.[0];
            check(['luta', 'pont'].includes(p1), `[${sc}] parts[1][0] inválido: "${p1}"`);
            const skillObj = doc.system?.pericias?.[p1];
            check(Boolean(skillObj && skillObj.treinado === true), `[${sc}] perícia de ataque "${p1}" não marcada como treinada no ator (verifique bônus de ataque!)`);
          }
        }
        if (si.doc.type === 'poder') {
          for (const r of si.doc.system?.rolls || []) {
            if (r?.type === 'ataque') {
              const p1 = String(r.parts?.[1]?.[0] || '').trim();
              const bVal = Number(r.parts?.[2]?.[0] || 0);
              check(Boolean(p1) || bVal === 0, `[${sc}] poder roll "${r.name || 'ataque'}" com type="ataque", parts[1] vazio e bônus ${bVal} causa soma dupla com @luta`);
            }
          }
        }
        if (spec.requireImmersiveFlavor !== false && ['arma', 'poder', 'magia'].includes(si.doc.type)) {
          const cf = String(si.doc.system?.chatFlavor || '');
          const bq = cf.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
          const quoteText = bq ? bq[1].replace(/<[^>]+>/g, '').replace(/^[\s"\u201c\u201d]+|[\s"\u201c\u201d]+$/g, '').trim() : '';
          const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u00c0-\u017f]+/g, ' ').trim();
          check(Boolean(quoteText), `[${sc}] chatFlavor sem fala/onomatopeia em <blockquote>`);
          check(!quoteText || norm(quoteText) !== norm(si.doc.name), `[${sc}] chatFlavor não pode repetir apenas o nome do item ("${quoteText}")`);
          check(!/<\/p>\.\s/i.test(cf), `[${sc}] chatFlavor com pontuação duplicada "</p>. "`);
        }
      }
      if (spec.requireImmersiveFlavor !== false) {
        const bodyOnly = bio
          .replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '')
          .replace(/<p[^>]*>\s*Fonte:[\s\S]*?<\/p>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        check(bodyOnly.length >= 180, `[${ctx}] biografia muito curta (${bodyOnly.length} chars; mínimo 180 chars de história/background)`);
        const obsBq = [...bio.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi)][1];
        if (obsBq) {
          const obsBody = obsBq[1].split(/<br\s*\/?>/i)[0].replace(/<[^>]+>/g, ' ');
          check(!/\u2014/.test(obsBody), `[${ctx}] reporte de campo (2ª blockquote) não pode conter travessão "—"`);
        }
      }
    } else if (doc.type === 'hazard') {
      const det = doc.system?.detalhes || {};
      check(Boolean(det.goal && det.effects && det.actions), `[${ctx}] hazard sem goal/effects/actions`);
    }
  }

  for (const it of spec.items || []) {
    const doc = it.item || it;
    const effs = it.effects || [];
    const ctx = `${spec.id}/Item:${doc.name}`;
    try { assertIconOk(doc.img, ctx); } catch (e) { errors.push(e.message); }
    check(/^[a-zA-Z0-9]{16}$/.test(doc._id || ''), `[${ctx}] _id inválido: ${doc._id}`);
    const ndVal = String(doc.system?.attributes?.nd ?? '').trim();
    check(!/^0[.,]\d+$/.test(ndVal), `[${ctx}] ND menor que 1 deve usar fração (ex.: "1/2", "1/4"), recebido: "${ndVal}"`);
    check(Array.isArray(doc.effects) && doc.effects.every((x) => typeof x === 'string'), `[${ctx}] item.effects deve conter apenas IDs string`);
    if (effs.length > 0) {
      check(effs.every((ef) => ef.type === 'base' && /^[a-zA-Z0-9]{16}$/.test(ef._id)), `[${ctx}] ActiveEffect fora do BaseEffect DataModel`);
      for (const ef of effs) {
        for (const ch of ef.changes || []) {
          const ck = String(ch?.key || '');
          check(!/^system\.atributos\.(for|des|con|int|sab|car)\.value$/i.test(ck), `[${ctx}] ActiveEffect "${ef.name}" usa "${ck}" — use system.atributos.<atr>.bonus no tormenta20 1.5.015`);
          check(!/^system\.attributes\.(pv|pm)\.bonus$/i.test(ck), `[${ctx}] ActiveEffect "${ef.name}" usa "${ck}" — use ${ck}.total no tormenta20 1.5.015 (objeto {nivel,nivelPar,nivelImpar,total})`);
        }
      }
    }
    check(!String(doc.img || '').includes('icons/svg/'), `[${ctx}] ícone genérico SVG não permitido em item v3 ("${doc.img}")`);
    if (doc.type === 'poder' || doc.type === 'equipamento' || doc.type === 'arma' || doc.type === 'consumivel' || doc.type === 'tesouro' || doc.type === 'magia') {
      const strictD25 = D25_STRICT_MATERIALS.has(spec.id);
      for (const d25Msg of checkOriginAndResistanceEffects(doc, effs, { strictCoverage: strictD25 })) {
        errors.push(`[${ctx}] ${d25Msg}`);
      }
    }
    if (doc.type === 'poder' && String(doc.name || '').startsWith('Distinção: ')) {
      check(effs.length === 0, `[${ctx}] resumo de Distinção não pode conter ActiveEffects (mova para Marca da Distinção)`);
      check(String(doc.system?.description?.value || '').includes('data-linked-marca'), `[${ctx}] resumo de Distinção deve linkar Marca da Distinção via data-linked-marca`);
    }
    if (doc.type === 'poder') {
      check(!String(doc.system?.chatFlavor || '').includes('Habilidade especial ativada!'), `[${ctx}] chatFlavor inventado`);
    }
    if (doc.type === 'magia') {
      const txt = `${doc.system?.resistencia?.txt || ''} ${doc.system?.description?.value || ''}`;
      check(!/\bCD\s*\d+/i.test(txt), `[${ctx}] magia não pode conter CD numérica`);
      const desc = String(doc.system?.description?.value || '');
      const hasDmgDice = /(?:perde|sofre|causa|dano\s+de)[^.<]{0,40}\b\d+d\d+\b/i.test(desc);
      if (hasDmgDice) {
        const hasRoll = Array.isArray(doc.system?.rolls) && doc.system.rolls.some((r) => r && r.type === 'dano');
        check(hasRoll, `[${ctx}] magia cita dano/perda em dados na descrição mas não possui system.rolls[] de dano`);
      }
    }
    const cleanDesc = String(doc.system?.description?.value || '').replace(/<[^>]+>/g, '').trim();
    check(!/\.\.\.$/.test(cleanDesc), `[${ctx}] descrição terminando em "..." ASCII (use "…" Unicode para reticências literárias)`);
    if (doc.type === 'race') {
      const dyn = doc.system?.atributosDinamicos;
      check(dyn && typeof dyn === 'object' && typeof dyn.description === 'string', `[${ctx}] raça exige system.atributosDinamicos={ value: {}, description: "..." } (Gate D10/D22)`);
      for (const g of doc.system?.grants || []) {
        check(g && typeof g === 'object' && Array.isArray(g.choices), `[${ctx}] raça grants[] deve conter objetos { title, desc, type, choices: [{ uuid }] }`);
      }
    }
  }

  // Gate D10 v2 (write-time): valida que UUIDs de grants[] de Item:race apontando para packs do próprio material existam em spec.items
  if (Array.isArray(spec.items) && spec.items.length > 0 && spec.packPrefix) {
    const ownItemIds = new Map();
    for (const it of spec.items) {
      const d = it.item || it;
      if (!d || !d._id) continue;
      const slug = DOC_TYPE_TO_SLUG.Item(d.type);
      const pn = `${spec.packPrefix}-${slug}`;
      if (!ownItemIds.has(pn)) ownItemIds.set(pn, new Set());
      ownItemIds.get(pn).add(d._id);
    }
    const ownUuidRx = new RegExp(`^Compendium\\.compendios-para-t20\\.(${spec.packPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-[a-z0-9-]+)\\.Item\\.([a-zA-Z0-9]{16})$`);
    for (const it of spec.items) {
      const d = it.item || it;
      if (!d || d.type !== 'race') continue;
      for (const g of d.system?.grants || []) {
        for (const ch of g?.choices || []) {
          const u = String(ch?.uuid || '');
          const m = u.match(ownUuidRx);
          if (!m) continue;
          const set = ownItemIds.get(m[1]);
          if (set && !set.has(m[2])) {
            errors.push(`[${spec.id}/Item:${d.name}] grant UUID inexistente em ${m[1]}: "${u}" (Gate D10 v2 — verifique detId(':item:poder:'))`);
          }
        }
      }
    }
  }

  // Unicidade de nome entre tipos de itens standalone (necessária para {{item:Nome}} unívoco nos diários)
  const seenItemNames = new Map();
  for (const it of spec.items || []) {
    const doc = it.item || it;
    if (!doc?.name) continue;
    const prevType = seenItemNames.get(doc.name);
    if (prevType) {
      errors.push(`[${spec.id}/Item:${doc.name}] colisão de nome entre tipos (${prevType} × ${doc.type}) — desambigue para links {{item:...}} unívocos`);
    } else {
      seenItemNames.set(doc.name, doc.type);
    }
  }

  for (const m of spec.macros || []) {
    const ctx = `${spec.id}/Macro:${m.name}`;
    if (m.type === 'script') {
      check(/\basync\b/.test(m.command) && /\btry\s*\{/.test(m.command), `[${ctx}] macro sem wrapper async try/catch`);
      try { new Function(m.command); } catch (e) { errors.push(`[${ctx}] erro de sintaxe JS: ${e.message}`); }
    }
  }

  // Gate D29: contrato universal multi-tipo (atores + todos os subtipos de item) + Gate D25 em !actors.items.effects!
  const d29Docs = [];
  for (const a of spec.actors || []) {
    const doc = a.actorDoc || a.actor || a;
    d29Docs.push({ key: `!actors!${doc._id || 'x'}`, doc });
    for (const si of (a.embeddedDocs || a.embedded || [])) {
      if (si.typePath === '!actors.items!') {
        d29Docs.push({ key: `!actors.items!${doc._id || 'x'}.${si.doc?._id || 'y'}`, doc: si.doc });
      } else if (si.typePath === '!actors.items.effects!' && si.doc) {
        for (const msg of checkOriginAndResistanceEffects({ name: si.doc.name || 'efeito', type: 'poder' }, [si.doc], { strictCoverage: false })) {
          errors.push(`[${spec.id}/${doc.name}/AE:${si.doc.name}] ${msg}`);
        }
      }
    }
  }
  for (const it of spec.items || []) {
    const doc = it.item || it;
    const itemId = doc._id || 'x';
    d29Docs.push({ key: `!items!${itemId}`, doc });
    for (const ef of (it.effects || [])) {
      d29Docs.push({ key: `!items.effects!${itemId}.${ef._id || 'e'}`, doc: ef });
    }
  }
  for (const iss of checkUniversalPackRules(d29Docs, { strict: true })) {
    if (iss.severity === 'error') errors.push(`[${spec.id}/${iss.where}] ${iss.message}`);
  }

  return errors;
}

async function writePack(packDir, entries) {
  if (fs.existsSync(packDir)) fs.rmSync(packDir, { recursive: true, force: true });
  fs.mkdirSync(packDir, { recursive: true });
  const db = new ClassicLevel(packDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  try {
    const batch = db.batch();
    for (const [k, v] of entries) {
      batch.put(k, JSON.stringify(v));
    }
    await batch.write();
  } finally {
    await db.close();
  }
}

async function buildAndWriteMaterial(spec, { apply = false } = {}) {
  const buckets = new Map();
  const folderCaches = new Map();
  const nowMs = Date.now();
  const push = (docType, subtype, key, doc) => {
    const slug = DOC_TYPE_TO_SLUG[docType](subtype);
    if (!buckets.has(slug)) buckets.set(slug, { docType, entries: [] });
    buckets.get(slug).entries.push([key, doc]);
  };
  const ensureFolderPath = (docType, subtype, pathArr) => {
    if (!Array.isArray(pathArr) || pathArr.length === 0) return null;
    if (pathArr.length > 3) {
      throw new Error(`[${spec.id}] folderPath excede CONST.FOLDER_MAX_DEPTH=3 do Foundry VTT: ${JSON.stringify(pathArr)}`);
    }
    const slug = DOC_TYPE_TO_SLUG[docType](subtype);
    const packName = `${spec.packPrefix}-${slug}`;
    if (!folderCaches.has(slug)) folderCaches.set(slug, new Map());
    const cache = folderCaches.get(slug);
    let parentId = null;
    const acc = [];
    for (const rawName of pathArr) {
      const name = String(rawName || '').trim();
      if (!name) continue;
      acc.push(name);
      const cacheKey = acc.join('/');
      if (cache.has(cacheKey)) {
        parentId = cache.get(cacheKey);
        continue;
      }
      const fid = detId(`${spec.id}:folder:${packName}:${cacheKey}`);
      cache.set(cacheKey, fid);
      const folderDoc = {
        type: docType,
        folder: parentId,
        name,
        color: null,
        sorting: 'a',
        _id: fid,
        description: '',
        sort: 0,
        flags: {},
        _stats: {
          compendiumSource: null,
          duplicateSource: null,
          exportSource: null,
          coreVersion: '13.351',
          systemId: 'tormenta20',
          systemVersion: '1.5.015',
          createdTime: nowMs,
          modifiedTime: nowMs,
          lastModifiedBy: 'kL8nfmJOQTqjeU2x'
        }
      };
      push(docType, subtype, `!folders!${fid}`, folderDoc);
      parentId = fid;
    }
    return parentId;
  };
  const resolveDocFolder = (docType, doc, entry) => {
    if (Array.isArray(entry?.folderPath) && entry.folderPath.length > 0) {
      return ensureFolderPath(docType, doc.type, entry.folderPath);
    }
    if (typeof spec.folderResolver === 'function') {
      const res = spec.folderResolver(docType, doc, entry);
      if (Array.isArray(res) && res.length > 0) {
        return ensureFolderPath(docType, doc.type, res);
      }
    }
    return null;
  };

  // Actors (NPCs & Hazards)
  for (const entry of spec.actors || []) {
    const doc = entry.actorDoc || entry.actor || entry;
    const embedded = entry.embeddedDocs || entry.embedded || [];
    doc.system = doc.system || {};
    doc.system.detalhes = doc.system.detalhes || {};
    if (!String(doc.system.detalhes.source || '').trim() && spec.titulo) {
      doc.system.detalhes.source = spec.titulo;
    }
    if (doc.type === 'npc' && doc.system.detalhes.movimento) {
      doc.system.detalhes.movimento = stripRedundantSpeedText(doc.system.detalhes.movimento);
    }
    for (const sub of embedded) {
      if (sub.typePath === '!actors.items!' && sub.doc?.type === 'poder') {
        const curRolls = Array.isArray(sub.doc.system?.rolls) ? sub.doc.system.rolls : [];
        if (curRolls.length === 0) {
          const inferred = inferDamageAndHealRolls(sub.doc);
          if (inferred.length > 0) {
            sub.doc.system = sub.doc.system || {};
            sub.doc.system.rolls = inferred;
          }
        }
      }
    }
    doc.folder = resolveDocFolder('Actor', doc, entry);
    assignDeterministicSubIds(spec.id, 'actor', doc, embedded);
    push('Actor', doc.type, `!actors!${doc._id}`, doc);
    for (const sub of embedded) {
      push('Actor', doc.type, sub.key, sub.doc);
    }
  }

  // Standalone Items + Effects
  for (const entry of spec.items || []) {
    const doc = entry.item;
    const effs = entry.effects || [];
    if (doc.type === 'equipamento' && doc.system) {
      doc.system.equipado = false;
    }
    if (doc.type === 'consumivel') {
      const curRolls = Array.isArray(doc.system?.rolls) ? doc.system.rolls : [];
      if (curRolls.length === 0) {
        const inferred = inferDamageAndHealRolls(doc);
        if (inferred.length > 0) {
          doc.system = doc.system || {};
          doc.system.rolls = inferred;
        }
      }
    }
    doc.folder = resolveDocFolder('Item', doc, entry);
    doc._id = detId(`${spec.id}:item:${doc.type}:${doc.name}`);
    const effIds = [];
    for (const ef of effs) {
      ef._id = detId(`${spec.id}:item:${doc.type}:${doc.name}:eff:${ef.name}`);
      ef.origin = `Item.${doc._id}`;
      effIds.push(ef._id);
      push('Item', doc.type, `!items.effects!${doc._id}.${ef._id}`, ef);
    }
    doc.effects = effIds;
    push('Item', doc.type, `!items!${doc._id}`, doc);
  }

  // Journals
  for (const jSpec of spec.journals || []) {
    const normPages = (jSpec.pages || []).map((p) => ({
      ...p,
      title: p.title ?? p.name,
      text: String(p.text ?? p.content ?? '')
    }));
    const journalDoc = buildJournalEntry({ ...jSpec, pages: normPages, folder: null });
    const rawPages = Array.isArray(journalDoc.pages) ? journalDoc.pages : [];
    journalDoc._id = detId(`${spec.id}:journal:${journalDoc.name}`);
    const pageIds = [];
    for (const p of rawPages) {
      if (typeof p === 'string') { pageIds.push(p); continue; }
      const pid = detId(`${spec.id}:journal:${journalDoc.name}:page:${p.name}`);
      pageIds.push(pid);
      p._id = pid;
      push('JournalEntry', 'doc', `!journal.pages!${journalDoc._id}.${pid}`, p);
    }
    journalDoc.pages = pageIds;
    push('JournalEntry', 'doc', `!journal!${journalDoc._id}`, journalDoc);
  }

  // RollTables
  for (const tSpec of spec.tables || []) {
    const tableDoc = buildRollTable({ ...tSpec, folder: null });
    const rawResults = Array.isArray(tableDoc.results) ? tableDoc.results : [];
    tableDoc._id = detId(`${spec.id}:table:${tableDoc.name}`);
    const resIds = [];
    for (const r of rawResults) {
      if (typeof r === 'string') { resIds.push(r); continue; }
      const rid = detId(`${spec.id}:table:${tableDoc.name}:res:${r.range?.join('-')}:${r.text || r.name}`);
      resIds.push(rid);
      r._id = rid;
      push('RollTable', 'doc', `!tables.results!${tableDoc._id}.${rid}`, r);
    }
    tableDoc.results = resIds;
    push('RollTable', 'doc', `!tables!${tableDoc._id}`, tableDoc);
  }

  // Macros
  for (const mSpec of spec.macros || []) {
    const mDoc = buildMacro({ ...mSpec, folder: null });
    mDoc._id = detId(`${spec.id}:macro:${mDoc.name}`);
    push('Macro', mDoc.type, `!macros!${mDoc._id}`, mDoc);
  }

  // Resolve placeholders {{actor|item|table|macro|journal:Nome[|Label]}} → @UUID[Compendium.compendios-para-t20.<pack>.<DocType>.<id>]{Label}
  const refIndex = new Map();
  const registerRef = (kind, docName, packName, docType, id) => {
    refIndex.set(`${kind}:${docName}`, { uuid: `Compendium.compendios-para-t20.${packName}.${docType}.${id}`, docName, kind });
  };
  for (const entry of spec.actors || []) {
    const doc = entry.actorDoc || entry.actor || entry;
    registerRef('actor', doc.name, `${spec.packPrefix}-ameacas`, 'Actor', doc._id);
  }
  for (const entry of spec.items || []) {
    const doc = entry.item;
    const slug = DOC_TYPE_TO_SLUG.Item(doc.type);
    registerRef('item', doc.name, `${spec.packPrefix}-${slug}`, 'Item', doc._id);
  }
  for (const [slug, { docType, entries }] of buckets.entries()) {
    const packName = `${spec.packPrefix}-${slug}`;
    for (const [k, doc] of entries) {
      if (k.startsWith('!tables!')) registerRef('table', doc.name, packName, docType, doc._id);
      if (k.startsWith('!macros!')) registerRef('macro', doc.name, packName, docType, doc._id);
      if (k.startsWith('!journal!')) registerRef('journal', doc.name, packName, docType, doc._id);
    }
  }

  const unresolvedRefs = [];
  const referencedKeys = new Set();
  const resolveJournalTokens = (html) => String(html || '').replace(
    /\{\{(actor|item|table|macro|journal):([^}|]+?)(?:\|([^}]+?))?\}\}/g,
    (_, kind, rawName, rawLabel) => {
      const name = rawName.trim();
      const key = `${kind}:${name}`;
      const hit = refIndex.get(key);
      if (!hit) {
        unresolvedRefs.push(key);
        return rawLabel ? rawLabel.trim() : name;
      }
      referencedKeys.add(key);
      const label = (rawLabel || name).trim();
      return `@UUID[${hit.uuid}]{${label}}`;
    }
  );

  for (const [slug, { entries }] of buckets.entries()) {
    if (slug !== 'diarios') continue;
    for (const [k, doc] of entries) {
      if (k.startsWith('!journal.pages!') && doc.text && typeof doc.text.content === 'string') {
        doc.text.content = resolveJournalTokens(doc.text.content);
      }
    }
  }

  const errors = validateSpec(spec);
  for (const missing of unresolvedRefs) {
    errors.push(`[${spec.id}/Journal] referência não resolvida: {{${missing}}}`);
  }
  if (spec.requireFullJournalLinks !== false) {
    for (const [key] of refIndex.entries()) {
      if (key.startsWith('journal:')) continue;
      if (!referencedKeys.has(key)) {
        errors.push(`[${spec.id}/Journal] documento não linkado no diário: ${key}`);
      }
    }
  }
  if (errors.length > 0) {
    throw new Error(`Falha de validação em ${spec.id} (${errors.length} erro(s)):\n  - ${errors.join('\n  - ')}`);
  }

  const summary = { id: spec.id, apply, packs: {} };
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));

  for (const [slug, { docType, entries }] of buckets.entries()) {
    const packName = `${spec.packPrefix}-${slug}`;
    const packPath = `${spec.basePath}/${packName}`;
    const label = `${SLUG_LABELS[slug] || slug} (${spec.tituloCurto || spec.titulo})`;
    summary.packs[packName] = entries.length;

    if (apply) {
      await writePack(path.join(ROOT, packPath), entries);
      registrarPack(mod, {
        packName,
        label,
        packPath,
        type: docType,
        folderRaiz: spec.folderRaiz,
        folderCampanha: spec.folderCampanha || undefined,
        folderNome: spec.folderNome
      });
    }
  }

  if (apply) {
    mod.packs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n');
  }

  return summary;
}

module.exports = { detId, validateSpec, buildAndWriteMaterial, writePack };
