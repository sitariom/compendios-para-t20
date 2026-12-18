#!/usr/bin/env node
/**
 * Shared helpers for writing canonical Tormenta20 v13/v14 documents into
 * hierarchical ClassicLevel packs (`packs/revistas/...`).
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const {
  buildItem,
  buildNpcActor,
  buildHazardActor,
  buildActiveEffect
} = require('./create-entry');
const { repairBrokenIconPath } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');

const STATS_HEADER = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

async function openHierarchicalPack(relPath) {
  const fullPath = path.join(ROOT_DIR, relPath);
  fs.mkdirSync(fullPath, { recursive: true });
  const db = new ClassicLevel(fullPath, { valueEncoding: 'json' });
  await db.open();
  return db;
}

async function saveNpcToPack(db, t) {
  const built = buildNpcActor({
    id: t.id,
    name: t.name,
    folder: null,
    nd: t.nd,
    cd: t.attributes.cd,
    papel: t.papel,
    tipoMonstro: t.tipoMonstro,
    raca: t.raca,
    tamanho: t.tamanho,
    deslocamento: t.deslocamento,
    sentidos: t.sentidos,
    tesouro: t.tesouro,
    atributos: t.atributos,
    attributes: t.attributes,
    resistencias: t.resistencias,
    resistenciasTexto: t.resistenciasTexto,
    pericias: t.pericias,
    items: t.items,
    ataquescac: t.ataquescac || '',
    ataquesad: t.ataquesad || '',
    equipamento: t.equipamento || '',
    tokenTexture: t.tokenTexture,
    biography: t.biography,
    source: t.source
  });
  built.actorDoc.img = t.img;
  built.actorDoc.folder = null;
  if (t.source) {
    built.actorDoc.system.detalhes.source = t.source;
  }

  for await (const [oldKey] of db.iterator({ gte: `!actors.items!${t.id}.`, lte: `!actors.items!${t.id}.\uffff` })) {
    await db.del(oldKey);
  }
  for await (const [oldEffKey] of db.iterator({ gte: `!actors.items.effects!${t.id}.`, lte: `!actors.items.effects!${t.id}.\uffff` })) {
    await db.del(oldEffKey);
  }

  await db.put(`!actors!${built.actorDoc._id}`, built.actorDoc);
  for (const ed of built.embeddedDocs) {
    await db.put(ed.key, ed.doc);
  }
  return built.embeddedDocs.length;
}

async function saveHazardToPack(db, hz) {
  const built = buildHazardActor({
    name: hz.name,
    nd: hz.nd,
    img: hz.img,
    folder: null,
    goal: hz.goal,
    effects: hz.effects,
    actions: hz.actions
  });
  built.actorDoc._id = hz.id;
  built.actorDoc.img = hz.img;
  built.actorDoc.folder = null;
  built.actorDoc.prototypeToken.texture.src = hz.token;
  if (hz.source) {
    built.actorDoc.system.detalhes = built.actorDoc.system.detalhes || {};
    built.actorDoc.system.detalhes.source = hz.source;
  }
  await db.put(`!actors!${hz.id}`, built.actorDoc);
}

async function saveItemToPack(db, def) {
  let rawEffects = def.rawEffects || def.effects || [];
  if (def.type === 'magia' && rawEffects.length === 0) {
    try {
      const { findSpell } = require('./spell-library');
      const canon = findSpell(def.name);
      if (canon && Array.isArray(canon.effects) && canon.effects.length > 0) {
        rawEffects = canon.effects;
      }
    } catch {
      // Índice ausente
    }
  }
  const effectIds = [];

  for await (const [oldEffKey] of db.iterator({ gte: `!items.effects!${def._id}.`, lte: `!items.effects!${def._id}.\uffff` })) {
    await db.del(oldEffKey);
  }

  const safeImg = repairBrokenIconPath(def.img, { name: def.name, type: def.type });
  for (const eff of rawEffects) {
    const effImg = repairBrokenIconPath(eff.img || safeImg, { name: eff.name || def.name, type: def.type });
    const effDoc = buildActiveEffect({
      id: eff._id,
      name: eff.name,
      img: effImg,
      origin: `Item.${def._id}`,
      changes: eff.changes || [],
      duration: eff.duration || undefined,
      description: eff.description || '',
      statuses: eff.statuses || [],
      flags: eff.flags || {},
      transfer: eff.transfer !== undefined ? eff.transfer : true,
      disabled: eff.disabled !== undefined ? eff.disabled : false
    });
    effectIds.push(effDoc._id);
    await db.put(`!items.effects!${def._id}.${effDoc._id}`, effDoc);
  }

  const built = buildItem({
    name: def.name,
    type: def.type,
    img: safeImg,
    description: def.description,
    folder: null,
    system: def.system,
    rolls: def.rolls || []
  });
  built._id = def._id;
  built.img = safeImg;
  built.folder = null;
  built.effects = effectIds;
  built._stats = STATS_HEADER;

  if (def.extraSystem) {
    Object.assign(built.system, def.extraSystem);
  }

  await db.put(`!items!${def._id}`, built);
}

async function saveJournalToPack(db, j) {
  const pages = j.pages.map((p, idx) => ({
    _id: p._id,
    name: p.name,
    type: 'text',
    sort: (idx + 1) * 100000,
    ownership: { default: -1 },
    title: { show: true, level: 1 },
    image: {},
    video: { controls: true, volume: 0.5 },
    src: null,
    system: {},
    text: { format: 1, content: p.content },
    flags: {},
    _stats: STATS_HEADER
  }));

  const journalDoc = {
    _id: j._id,
    name: j.name,
    folder: null,
    sort: j.sort || 100000,
    pages: pages.map(p => p._id),
    ownership: { default: 0 },
    flags: {},
    _stats: STATS_HEADER
  };

  for await (const [oldPageKey] of db.iterator({ gte: `!journal.pages!${j._id}.`, lte: `!journal.pages!${j._id}.\uffff` })) {
    await db.del(oldPageKey);
  }
  await db.put(`!journal!${j._id}`, journalDoc);
  for (const p of pages) {
    await db.put(`!journal.pages!${j._id}.${p._id}`, { ...p, _dbKey: `!journal.pages!${j._id}.${p._id}` });
  }
}

async function saveTableToPack(db, t) {
  for await (const [oldResKey] of db.iterator({ gte: `!tables.results!${t.id}.`, lte: `!tables.results!${t.id}.\uffff` })) {
    await db.del(oldResKey);
  }

  const tableDoc = {
    _id: t.id,
    name: t.name,
    folder: null,
    sort: t.sort || 100000,
    formula: t.formula,
    img: t.img,
    description: t.description,
    results: t.results.map(r => r.id),
    replacement: true,
    displayRoll: true,
    flags: {},
    _stats: STATS_HEADER
  };

  await db.put(`!tables!${t.id}`, tableDoc);
  for (const r of t.results) {
    await db.put(`!tables.results!${t.id}.${r.id}`, {
      _id: r.id,
      _dbKey: `!tables.results!${t.id}.${r.id}`,
      type: 'text',
      name: r.name,
      text: r.text,
      description: r.text,
      img: r.img || 'icons/svg/d20-black.svg',
      weight: r.weight || 1,
      range: r.range,
      drawn: false,
      flags: {},
      _stats: STATS_HEADER
    });
  }
}

async function saveMacroToPack(db, m) {
  const macroDoc = {
    _id: m._id,
    name: m.name,
    type: 'script',
    folder: null,
    sort: m.sort || 100000,
    img: m.img,
    scope: 'global',
    command: m.command,
    author: 'kL8nfmJOQTqjeU2x',
    ownership: { default: 2 },
    flags: {},
    _stats: STATS_HEADER
  };
  await db.put(`!macros!${m._id}`, macroDoc);
}

module.exports = {
  STATS_HEADER,
  openHierarchicalPack,
  saveNpcToPack,
  saveHazardToPack,
  saveItemToPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
};
