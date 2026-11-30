#!/usr/bin/env node
/**
 * Motor Compartilhado de Revalidação & Migração de Acervo Legado (`T20_valido`)
 *
 * Responsabilidades:
 * - Ler documentos raiz + subdocumentos (!actors.items!, !actors.items.effects!,
 *   !actors.effects!, !items.effects!, !journal.pages!, !tables.results!) dos packs legados
 * - Preservar _id canônico de 16 caracteres (ou normalizar gerando mapa @UUID)
 * - Revalidar atores/itens/diários/tabelas/macros contra DataModels Tormenta20 v13/v14
 * - Substituir placeholders (mystery-man.svg, icons/svg/*, tokenizer/*) por tokens 2MTT
 *   exclusivos e ícones verificados de scripts/valid-system-icons.json
 * - Remover do pack legado somente documentos migrados (e pastas vazias exclusivas)
 * - Reescrever eventuais referências @UUID[...] em todos os packs declarados em module.json
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { discoverPacksFromModuleJson, TYPE_TO_NAMESPACE } = require('./pack-discovery');
const { resolveIcon, isVerifiedIconPath, repairBrokenIconPath } = require('./icon-resolver');
const {
  ALL_SKILLS,
  buildActiveEffect,
  getTokenDimension,
  normalizeAlcance,
  normalizeDamageType,
  normalizeDuracao,
  normalizeExecucao,
  normalizeRolls,
  syncActorEquipmentItems
} = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');
const VALID_STATS_AUTHOR = 'kL8nfmJOQTqjeU2x';

function ensure16Id(rawId, seedPrefix = 'id') {
  if (rawId && /^[a-zA-Z0-9]{16}$/.test(rawId)) return rawId;
  const cleaned = String(rawId || '').replace(/[^a-zA-Z0-9]/g, '');
  if (cleaned.length >= 16) return cleaned.slice(0, 16);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = `${seedPrefix}${cleaned}`.replace(/[^a-zA-Z0-9]/g, '');
  let h = 2166136261;
  for (const ch of String(rawId || seedPrefix)) {
    h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  }
  while (out.length < 16) {
    h = Math.imul(h ^ 0x9e3779b9, 1664525) >>> 0;
    out += chars.charAt(h % chars.length);
  }
  return out.slice(0, 16);
}

function buildFolderChainMap(foldersMap) {
  const pathCache = new Map();
  function resolvePath(folderId) {
    if (!folderId || !foldersMap.has(folderId)) return '';
    if (pathCache.has(folderId)) return pathCache.get(folderId);
    const chain = [];
    const seen = new Set();
    let cur = folderId;
    while (cur && foldersMap.has(cur) && !seen.has(cur)) {
      seen.add(cur);
      const f = foldersMap.get(cur);
      chain.unshift(f.name);
      cur = f.folder;
    }
    const str = chain.join(' / ');
    pathCache.set(folderId, str);
    return str;
  }
  return resolvePath;
}

/**
 * Lê registros de um pack legado filtrando por IDs ou caminho de pasta.
 */
async function extractFromLegacyPack(packName, { ids = null, folderRegex = null, nameRegex = null } = {}) {
  const packPath = path.join(ROOT_DIR, 'packs', packName);
  if (!fs.existsSync(packPath)) return [];

  const idSet = ids ? new Set(ids) : null;
  const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
  await db.open();

  const folders = new Map();
  const roots = new Map();
  const subDocsByRoot = new Map();
  const subEffectsByRoot = new Map();
  const actorEffectsByRoot = new Map();

  try {
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!folders!')) {
        if (v?._id) folders.set(v._id, v);
      } else if (/^![a-z]+![^.!]+$/.test(k)) {
        const id = v?._id || k.split('!').pop();
        roots.set(id, { key: k, val: v });
      } else if (k.startsWith('!actors.items.effects!')) {
        const rootId = (k.split('!')[2] || '').split('.')[0];
        if (!subEffectsByRoot.has(rootId)) subEffectsByRoot.set(rootId, []);
        subEffectsByRoot.get(rootId).push({ key: k, val: v });
      } else if (k.startsWith('!actors.effects!')) {
        const rootId = (k.split('!')[2] || '').split('.')[0];
        if (!actorEffectsByRoot.has(rootId)) actorEffectsByRoot.set(rootId, []);
        actorEffectsByRoot.get(rootId).push({ key: k, val: v });
      } else if (k.includes('.')) {
        const rootId = (k.split('!')[2] || '').split('.')[0];
        if (!subDocsByRoot.has(rootId)) subDocsByRoot.set(rootId, []);
        subDocsByRoot.get(rootId).push({ key: k, val: v });
      }
    }
  } finally {
    await db.close();
  }

  const getFolderPath = buildFolderChainMap(folders);
  const results = [];

  for (const [id, entry] of roots.entries()) {
    const fPath = getFolderPath(entry.val.folder);
    const matchId = idSet ? idSet.has(id) : true;
    const matchFolder = folderRegex ? folderRegex.test(fPath) : true;
    const matchName = nameRegex ? nameRegex.test(entry.val.name || '') : true;
    if (!matchId || !matchFolder || !matchName) continue;

    results.push({
      _id: id,
      sourcePack: packName,
      folderPath: fPath || '(raiz)',
      doc: entry.val,
      subDocs: (subDocsByRoot.get(id) || []).map(x => x.val),
      subEffects: (subEffectsByRoot.get(id) || []).map(x => ({
        ...x.val,
        _itemIdFromKey: (x.key.split('!')[2] || '').split('.')[1] || null
      })),
      actorEffects: (actorEffectsByRoot.get(id) || []).map(x => x.val)
    });
  }

  return results;
}

function normalizeActiveEffect(eff, fallbackImg, origin) {
  const effImg = eff.img && !String(eff.img).startsWith('icons/svg/') && isVerifiedIconPath(eff.img)
    ? eff.img
    : fallbackImg;
  const base = buildActiveEffect({
    id: ensure16Id(eff._id, 'ef'),
    name: eff.name || 'Efeito',
    img: effImg,
    origin: eff.origin || origin,
    changes: Array.isArray(eff.changes) ? eff.changes : [],
    transfer: eff.transfer !== undefined ? eff.transfer : true,
    disabled: Boolean(eff.disabled),
    duration: eff.duration
  });
  return {
    ...base,
    description: eff.description || base.description || ''
  };
}

function normalizeEmbeddedItem(rawItem, isNpc = true) {
  const id = ensure16Id(rawItem._id, 'it');
  const sys = JSON.parse(JSON.stringify(rawItem.system || {}));
  let img = rawItem.img;
  if (!isVerifiedIconPath(img)) {
    img = repairBrokenIconPath(resolveIcon({
      name: rawItem.name,
      type: rawItem.type,
      subType: sys.tipo || sys.subtipo,
      currentImg: img
    }), { name: rawItem.name, type: rawItem.type });
  }

  // Limpa campos inválidos para DataModel v13+v14
  if (rawItem.type === 'equipamento') {
    if (isNpc) sys.equipado = false;
    if (sys.equipado2 && !['hand', 'body', 'both'].includes(sys.equipado2.type)) {
      sys.equipado2.type = /escudo|simbolo|símbolo|broquel/i.test(rawItem.name || '') ? 'hand' : 'body';
    }
  }
  if (rawItem.type === 'consumivel' && sys.tipo !== undefined) {
    const valid = new Set(['', 'ammo', 'scroll', 'alchemy', 'potion', 'material', 'food']);
    if (!valid.has(sys.tipo)) {
      sys.tipo = /bala|flecha|virote|pedra/i.test(rawItem.name || '') ? 'ammo' : 'alchemy';
    }
  }
  if (rawItem.type === 'arma') {
    if (['m', 'km'].includes(sys.alcance)) sys.alcance = 'spec';
    if (sys.proposito && !['corpo-a-corpo', 'arremesso', 'disparo'].includes(sys.proposito)) {
      sys.proposito = sys.alcance && sys.alcance !== 'none' ? 'disparo' : 'corpo-a-corpo';
    }
  }
  if (rawItem.type === 'poder') {
    const validPoder = new Set(['ability', 'classe', 'concedido', 'geral', 'origem', 'racial', 'distincao', 'complicacao']);
    if (!validPoder.has(sys.tipo)) sys.tipo = 'ability';
  }
  if (rawItem.type === 'magia') {
    const validTipo = new Set(['arc', 'div', 'uni', 'eng', 'sim']);
    const validEscola = new Set(['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra']);
    if (!validTipo.has(sys.tipo)) sys.tipo = 'arc';
    if (!validEscola.has(sys.escola)) sys.escola = 'evo';
  }

  for (const tf of ['tags', 'rolltags', 'automationtags']) {
    if (Array.isArray(sys[tf])) {
      sys[tf] = sys[tf].filter(t => typeof t === 'string' && t.trim() !== '');
    }
  }

  if (sys.ativacao && sys.ativacao.execucao !== undefined) {
    sys.ativacao.execucao = normalizeExecucao(sys.ativacao.execucao);
  }
  if (sys.duracao !== undefined) {
    sys.duracao = normalizeDuracao(sys.duracao);
  }
  if (sys.alcance !== undefined) {
    sys.alcance = normalizeAlcance(sys.alcance);
  }
  if (Array.isArray(sys.rolls)) {
    // Armas a distância usam a perícia `pont` como padrão no teste de ataque;
    // normalizeRolls já garante perícia canônica em parts[1][0] e tipo de dano válido.
    const rangedWeapon = rawItem.type === 'arma'
      && sys.alcance !== undefined
      && !['', 'none', 'self', 'touch'].includes(String(sys.alcance).toLowerCase());
    sys.rolls = normalizeRolls(sys.rolls, { skill: rangedWeapon ? 'pont' : 'luta' });
  }

  return {
    ...rawItem,
    _id: id,
    img,
    folder: null,
    system: sys,
    effects: Array.isArray(rawItem.effects) ? rawItem.effects.map(e => typeof e === 'string' ? ensure16Id(e, 'ef') : ensure16Id(e?._id, 'ef')) : [],
    _stats: {
      ...(rawItem._stats || {}),
      coreVersion: '13.351',
      systemId: 'tormenta20',
      systemVersion: '1.5.015',
      lastModifiedBy: VALID_STATS_AUTHOR
    }
  };
}

/**
 * Revalida completamente um ator legado (NPC ou Hazard) mantendo seu _id original
 * e aplicando calibrações explícitas do PDF oficial.
 */
function revalidateLegacyActor(bundle, overrides = {}) {
  const actor = JSON.parse(JSON.stringify(bundle.doc));
  const actorId = ensure16Id(overrides._id || actor._id, 'ac');
  const sys = actor.system || {};

  // 1. Token 2MTT & imagem obrigatória
  const tokenSrc = overrides.tokenPath || actor.img;
  const tamanhoKey = overrides.tamanho || sys.tracos?.tamanho || 'med';
  const dim = getTokenDimension(tamanhoKey);

  actor._id = actorId;
  actor.name = overrides.name || actor.name;
  actor.img = tokenSrc;
  actor.folder = null;
  actor.prototypeToken = {
    ...(actor.prototypeToken || {}),
    name: actor.name,
    width: dim,
    height: dim,
    texture: {
      ...(actor.prototypeToken?.texture || {}),
      src: tokenSrc
    }
  };
  actor._stats = {
    ...(actor._stats || {}),
    coreVersion: '13.351',
    systemId: 'tormenta20',
    systemVersion: '1.5.015',
    modifiedTime: Date.now(),
    lastModifiedBy: VALID_STATS_AUTHOR
  };

  // 2. Atributos mínimos válidos em v14 (min: -5)
  sys.atributos = sys.atributos || {};
  for (const atr of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    const rawVal = overrides.atributos?.[atr] ?? sys.atributos[atr]?.value ?? 0;
    const clamped = rawVal === null || rawVal === undefined ? -5 : Math.max(-5, Number(rawVal));
    sys.atributos[atr] = {
      ...(sys.atributos[atr] || { bonus: 0, base: 0 }),
      value: clamped,
      base: clamped
    };
  }

  // 3. Defesa dinâmica base = value - des
  sys.attributes = sys.attributes || {};
  const desVal = sys.atributos.des.value;
  const defVal = overrides.defesa ?? sys.attributes.defesa?.value ?? 10;
  sys.attributes.defesa = {
    ...(sys.attributes.defesa || { atributo: 'des', pda: 0, outros: 0, condi: 0, bonus: [] }),
    atributo: 'des',
    value: defVal,
    base: defVal - desVal
  };
  if (overrides.cd !== undefined) sys.attributes.cd = overrides.cd;
  if (overrides.nd !== undefined) sys.attributes.nd = String(overrides.nd);
  if (overrides.pv !== undefined) {
    sys.attributes.pv = { value: overrides.pv, min: 0, max: overrides.pv, temp: 0 };
  }
  if (overrides.pm !== undefined) {
    sys.attributes.pm = { value: overrides.pm, min: 0, max: overrides.pm, temp: 0 };
  }
  if (!sys.attributes.movement) sys.attributes.movement = {};

  // 4. 34/34 Perícias canônicas com nobr.atributo = 'int'
  const origSkills = sys.pericias || {};
  const cleanSkills = {};
  const ndStr = String(sys.attributes.nd || '1/2');
  const ndNum = ndStr === '1/2' ? 0.5 : (ndStr === '1/4' ? 0.25 : Number(ndStr) || 1);
  const halfLevel = Math.floor(Math.max(1, ndNum) / 2);
  const stdKeys = new Set(ALL_SKILLS.map(s => s.key));

  for (const skDef of ALL_SKILLS) {
    const abbr = skDef.key;
    const cur = origSkills[abbr] || {};
    const atr = abbr === 'nobr' ? 'int' : (skDef.atributo || cur.atributo);
    const total = overrides.skills?.[abbr] ?? cur.value;
    const atrVal = sys.atributos[atr]?.value ?? 0;
    const outros = total !== undefined ? (total - halfLevel - atrVal) : (cur.outros ?? 0);
    cleanSkills[abbr] = {
      ...cur,
      value: total !== undefined ? total : (halfLevel + atrVal + (cur.outros ?? 0)),
      atributo: atr,
      outros,
      treinado: cur.treinado !== undefined ? Boolean(cur.treinado) : false,
      st: Boolean(skDef.st),
      pda: Boolean(skDef.pda),
      size: Boolean(skDef.size),
      bonus: Array.isArray(cur.bonus) ? cur.bonus : [],
      custom: Boolean(cur.custom),
      condi: cur.condi ?? 0,
      label: skDef.nome,
      nome: skDef.nome
    };
  }
  for (const [k, v] of Object.entries(origSkills)) {
    if (!stdKeys.has(k) && v?.custom) cleanSkills[k] = v;
  }
  if (overrides.customSkills) {
    for (const [k, v] of Object.entries(overrides.customSkills)) {
      cleanSkills[k] = v;
    }
  }
  sys.pericias = cleanSkills;

  // 5. Detalhes, resistências e equipamentos
  sys.detalhes = sys.detalhes || {};
  if (overrides.tipo) sys.detalhes.tipo = overrides.tipo;
  if (overrides.raca !== undefined) sys.detalhes.raca = overrides.raca;
  if (overrides.equipamento !== undefined) sys.detalhes.equipamento = overrides.equipamento;
  if (overrides.resistencias !== undefined) sys.detalhes.resistencias = overrides.resistencias;
  else if (!sys.detalhes.resistencias) sys.detalhes.resistencias = 'Nenhuma';
  if (overrides.tesouro !== undefined) sys.detalhes.tesouro = overrides.tesouro;
  if (overrides.source !== undefined) sys.detalhes.source = overrides.source;

  if (overrides.tracos) {
    sys.tracos = { ...(sys.tracos || {}), ...overrides.tracos };
  }
  if (!sys.resources) sys.resources = { primary: { value: 0, max: 0 }, secondary: { value: 0, max: 0 } };
  if (!sys.dinheiro) sys.dinheiro = { tl: 0, to: 0, tp: 0, tc: 0 };

  actor.system = sys;

  // 6. Normalizar subdocumentos existentes + aplicar overrides/substituições
  const itemOverridesById = new Map();
  const itemOverridesByKey = new Map();
  for (const rep of (overrides.replaceOrAddItems || [])) {
    if (rep._id) itemOverridesById.set(rep._id, rep);
    const typeKey = `${String(rep.name).toLowerCase()}::${rep.type || ''}`;
    itemOverridesByKey.set(typeKey, rep);
    if (!itemOverridesByKey.has(String(rep.name).toLowerCase())) {
      itemOverridesByKey.set(String(rep.name).toLowerCase(), rep);
    }
  }

  const normalizedItems = [];
  const subEffectsOut = [];
  const legacyEffByItemId = new Map();

  for (const eff of (bundle.subEffects || [])) {
    const originParts = String(eff.origin || '').split('.');
    const itemId = eff._itemIdFromKey || (originParts.length >= 2 ? originParts[originParts.length - 1] : null);
    if (itemId) {
      if (!legacyEffByItemId.has(itemId)) legacyEffByItemId.set(itemId, []);
      legacyEffByItemId.get(itemId).push(eff);
    }
  }

  const handledIds = new Set();
  const handledTypeKeys = new Set();
  for (const rawItem of (bundle.subDocs || [])) {
    const keyLower = String(rawItem.name || '').toLowerCase();
    const typeKey = `${keyLower}::${rawItem.type || ''}`;
    const overrideItem = (rawItem._id && itemOverridesById.get(rawItem._id))
      || itemOverridesByKey.get(typeKey)
      || (itemOverridesByKey.get(keyLower)?.type === rawItem.type ? itemOverridesByKey.get(keyLower) : null);

    let finalItem = overrideItem
      ? normalizeEmbeddedItem({ ...overrideItem, _id: rawItem._id || overrideItem._id }, actor.type === 'npc')
      : normalizeEmbeddedItem(rawItem, actor.type === 'npc');

    handledIds.add(finalItem._id);
    handledTypeKeys.add(`${String(finalItem.name || '').toLowerCase()}::${finalItem.type || ''}`);

    // Preserva/normaliza efeitos do subitem
    const effSources = overrideItem?.rawEffects || legacyEffByItemId.get(rawItem._id) || [];
    const effIds = [];
    for (const rawEff of effSources) {
      const effDoc = normalizeActiveEffect(rawEff, finalItem.img, `Item.${finalItem._id}`);
      effIds.push(effDoc._id);
      subEffectsOut.push({ itemId: finalItem._id, effect: effDoc });
    }
    finalItem.effects = effIds;
    normalizedItems.push(finalItem);
  }

  // Adiciona novos subitens declarados em replaceOrAddItems que não existiam no legado
  for (const rep of (overrides.replaceOrAddItems || [])) {
    const typeKey = `${String(rep.name || '').toLowerCase()}::${rep.type || ''}`;
    if ((rep._id && handledIds.has(rep._id)) || handledTypeKeys.has(typeKey)) continue;
    const finalItem = normalizeEmbeddedItem(rep, actor.type === 'npc');
    const effIds = [];
    for (const rawEff of (rep.rawEffects || [])) {
      const effDoc = normalizeActiveEffect(rawEff, finalItem.img, `Item.${finalItem._id}`);
      effIds.push(effDoc._id);
      subEffectsOut.push({ itemId: finalItem._id, effect: effDoc });
    }
    finalItem.effects = effIds;
    handledIds.add(finalItem._id);
    handledTypeKeys.add(typeKey);
    normalizedItems.push(finalItem);
  }

  // Instancia equipamentos ausentes da linha detalhes.equipamento
  if (actor.type === 'npc' && sys.detalhes?.equipamento) {
    actor.items = normalizedItems.map(i => i._id);
    syncActorEquipmentItems(actor, normalizedItems);
    for (let i = 0; i < normalizedItems.length; i++) {
      normalizedItems[i] = normalizeEmbeddedItem(normalizedItems[i], true);
    }
  }

  // Deduplica por _id para garantir paridade exata com !actors.items! no LevelDB
  const dedupedItems = [];
  const seenItemIds = new Set();
  for (const it of normalizedItems) {
    if (seenItemIds.has(it._id)) continue;
    seenItemIds.add(it._id);
    dedupedItems.push(it);
  }

  actor.items = dedupedItems.map(i => i._id);
  const actorEffectsOut = (bundle.actorEffects || []).map(eff =>
    normalizeActiveEffect(eff, actor.img, `Actor.${actorId}`)
  );
  actor.effects = actorEffectsOut.map(e => e._id);

  return {
    actor,
    subDocs: dedupedItems,
    subEffects: subEffectsOut,
    actorEffects: actorEffectsOut
  };
}

function collectUuidRefs(val, outSet) {
  const txt = JSON.stringify(val);
  for (const m of txt.matchAll(/Compendium\.compendios-para-t20\.[A-Za-z0-9_-]+\.(?:Actor|Item|JournalEntry|RollTable|Macro|Playlist)\.[A-Za-z0-9]{16}/g)) {
    outSet.add(m[0]);
  }
}

/**
 * Grava pacotes hierárquicos destino, remove apenas os documentos migrados dos packs legados
 * e reescreve todos os @UUID[...] afetados em todos os packs declarados em module.json.
 */
async function commitHierarchicalAndPurgeLegacy({
  packsToWrite, // [{ absPath, type, docs: [...] }]
  legacyPurges, // [{ sourcePack, ids: [...], docType }]
  uuidMap       // Map<oldUuid, newUuid>
}) {
  // 1. Grava cada pack hierárquico destino
  for (const p of packsToWrite) {
    fs.mkdirSync(p.absPath, { recursive: true });
    const db = new ClassicLevel(p.absPath, { valueEncoding: 'json' });
    await db.open();
    const ns = TYPE_TO_NAMESPACE[p.type];
    try {
      const subPrefixes = ['actors.items', 'actors.items.effects', 'actors.effects', 'items.effects', 'journal.pages', 'tables.results'];
      for (const entry of p.entries) {
        const rid = entry.root._id;
        for (const sp of subPrefixes) {
          for await (const [oldK] of db.iterator({ gte: `!${sp}!${rid}.`, lte: `!${sp}!${rid}.\uffff` })) {
            await db.del(oldK);
          }
        }
        await db.put(`!${ns}!${rid}`, entry.root);
        for (const sub of (entry.subEntries || [])) {
          await db.put(sub.key, sub.val);
        }
      }
    } finally {
      await db.close();
    }
  }

  // 2. Remove do pack legado apenas os documentos migrados (e pastas que ficaram vazias)
  const purgesByPack = new Map();
  for (const lp of (legacyPurges || [])) {
    if (!purgesByPack.has(lp.sourcePack)) purgesByPack.set(lp.sourcePack, new Set());
    for (const id of lp.ids) purgesByPack.get(lp.sourcePack).add(id);
  }

  for (const [packName, idSet] of purgesByPack.entries()) {
    if (idSet.size === 0) continue;
    const packPath = path.join(ROOT_DIR, 'packs', packName);
    if (!fs.existsSync(packPath)) continue;

    const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
    await db.open();
    const ops = [];
    const remainingFolderCounts = new Map();
    const touchedFolders = new Set();
    const allFolders = new Map();

    try {
      for await (const [k, v] of db.iterator()) {
        if (k.startsWith('!folders!')) {
          if (v?._id) allFolders.set(v._id, v);
          continue;
        }
        const rootId = k.includes('.') ? (k.split('!')[2] || '').split('.')[0] : (v?._id || k.split('!').pop());
        if (idSet.has(rootId)) {
          ops.push({ type: 'del', key: k });
          if (!k.includes('.') && v?.folder) touchedFolders.add(v.folder);
        } else if (!k.includes('.') && v?.folder) {
          remainingFolderCounts.set(v.folder, (remainingFolderCounts.get(v.folder) || 0) + 1);
        }
      }

      // Remove apenas pastas que tinham documentos migrados e ficaram completamente vazias (e sem subpastas ocupadas)
      for (const folderId of touchedFolders) {
        const hasDocs = (remainingFolderCounts.get(folderId) || 0) > 0;
        const hasChildFolders = [...allFolders.values()].some(f => f.folder === folderId);
        if (!hasDocs && !hasChildFolders && allFolders.has(folderId)) {
          ops.push({ type: 'del', key: `!folders!${folderId}` });
        }
      }

      if (ops.length > 0) await db.batch(ops);
    } finally {
      await db.close();
    }
  }

  // 3. Reescreve @UUIDs em todos os packs declarados em module.json se houve mudança de pack/ID
  let totalRewrites = 0;
  if (uuidMap && uuidMap.size > 0) {
    const allPacks = discoverPacksFromModuleJson(ROOT_DIR);
    for (const p of allPacks) {
      if (!fs.existsSync(p.absPath)) continue;
      const db = new ClassicLevel(p.absPath, { valueEncoding: 'json' });
      await db.open();
      const ops = [];
      try {
        for await (const [k, v] of db.iterator()) {
          if (k.startsWith('!folders!')) continue;
          const refs = new Set();
          collectUuidRefs(v, refs);
          let matched = false;
          for (const r of refs) {
            if (uuidMap.has(r)) {
              matched = true;
              break;
            }
          }
          if (!matched) continue;
          let txt = JSON.stringify(v);
          for (const [oldU, newU] of uuidMap.entries()) {
            if (txt.includes(oldU)) {
              const parts = txt.split(oldU);
              totalRewrites += parts.length - 1;
              txt = parts.join(newU);
            }
          }
          ops.push({ type: 'put', key: k, value: JSON.parse(txt) });
        }
        if (ops.length > 0) await db.batch(ops);
      } finally {
        await db.close();
      }
    }
  }

  return totalRewrites;
}

module.exports = {
  ensure16Id,
  extractFromLegacyPack,
  revalidateLegacyActor,
  normalizeEmbeddedItem,
  normalizeActiveEffect,
  commitHierarchicalAndPurgeLegacy,
  VALID_STATS_AUTHOR
};
