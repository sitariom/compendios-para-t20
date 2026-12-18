#!/usr/bin/env node
/**
 * AVRL Runner — Motor Iterativo de Auditoria, Validação e Auto-Correção
 *
 * Funcionalidades:
 * 1. Loop Multi-Iterativo com Retry e Auto-Remediação (até maxRetries ou 100% de conformidade)
 * 2. Hooks de Ciclo de Vida pós-criação/mutação para Atores, Itens, Diários, Tabelas e Macros
 * 3. Detecção e Auto-Reparo de:
 *    - Tokens 2MTT transparentes e dimensões de grid
 *    - Defesa Base Dinâmica (defesa.base = valor - destreza)
 *    - 34 Perícias calibradas com value e outros
 *    - ActiveEffects em itens e poderes com modificadores numéricos
 *    - Propósito de armas (disparo, arremesso, corpo-a-corpo)
 *    - Subdocumentos ClassicLevel intactos
 * 4. Validação e sincronização contínua com CodeGraph e src/packs/
 */

const { ClassicLevel } = require('classic-level');
const path = require('path');
const fs = require('fs');
const { resolveToken, resolveIcon, isVerifiedIconPath, repairBrokenIconPath } = require('./icon-resolver');
const { discoverPacksFromModuleJson } = require('./pack-discovery');
const { isCanonicalSpell, canonicalSpellFields, findSpell, findSupplementSpell } = require('./spell-library');
const {
  ALL_SKILLS,
  generateId,
  getTokenDimension,
  normalizeDamageType,
  normalizeExecucao,
  normalizeDuracao,
  normalizeAlcance,
  normalizeEffectChangeKey,
  syncActorEquipmentItems,
  buildActiveEffect
} = require('./create-entry');

const ROOT_DIR = path.resolve(__dirname, '..');
const PACKS_DIR = path.join(ROOT_DIR, 'packs');

const MONITORED_FOLDERS = new Set([
  'wfWApuyngzFm4KOP', // Dragão Brasil
  'n591wfGB7keSNe7I', // Fullgor dos Deuses
  'fldItensFolder26',
  'fldDiariosFold26',
  'fldTabelasFold26',
  'fldFolderMacro26'
]);

const DB_226_229_ACTOR_IDS = new Set([
  '6jcy63pS6TLhCoHm', // Lynel (DB #226)
  'AOuINuG6UNmsJTIL', // Tyrant (DB #226)
  '7UyOrY1k439sFonD', // Espectro do Pesadelo (DB #226)
  'KnUyjOaSBfGcl48v', // Oxxdon (DB #226)
  'Ju7GOVk38BMGXdoY', // Expurgo Onírico (DB #226)
  'XEdZUz2ETKvxvjZH', // Enxame de Armas (DB #227)
  'ZB0VONjuE8XS5gmH', // Tropa de Mortos (DB #227)
  'po00j60czLdn1eu5', // Inumano (DB #227)
  'NS5u871jRBLCe1CA', // Ankthyr (DB #228)
  'S115R6Jr8xEcOQBq', // Enxame Cáustico (DB #228)
  'vvsdGwGzTR1mQSVX', // Slark (DB #228)
  'Wcz6S9LS4zAXCRZg'  // Desabamento dos Túneis (DB #228)
]);

const CREATED_ITEM_IDS = (() => {
  const ids = new Set();
  const scriptsDir = __dirname;
  try {
    for (const f of fs.readdirSync(scriptsDir)) {
      if (!/^(inject|rebuild)-(db22[6-9]|db23[0-9]|fullgor|pub-).*\.js$/.test(f)) continue;
      const txt = fs.readFileSync(path.join(scriptsDir, f), 'utf8');
      for (const m of txt.matchAll(/['"]([a-zA-Z0-9]{16})['"]/g)) {
        ids.add(m[1]);
      }
    }
  } catch {}
  return ids;
})();

const VALID_EXECUCAO = new Set(['passive', 'action', 'move', 'full', 'reaction', 'free', 'minute', 'hour', 'day', 'special']);
const VALID_TIME_UNITS = new Set(['inst', 'scene', 'turn', 'round', 'sust', 'minute', 'hour', 'day', 'month', 'year', 'perm', 'special']);
const VALID_DIST_UNITS = new Set(['none', 'self', 'touch', 'short', 'medium', 'long', 'spec', 'any', 'm', 'km']);
const VALID_POWER_TYPES = new Set(['ability', 'classe', 'concedido', 'geral', 'origem', 'racial', 'distincao', 'complicacao']);
const VALID_BASE_PORTES = new Set(['min', 'mod', 'bas', 'for', 'gra', 'sup']);
const BASE_PORTE_ROOMS = { min: 0, mod: 3, bas: 6, for: 9, gra: 12, sup: 15 };
const BASE_PORTE_ALIASES = { peq: 'mod', med: 'bas', eno: 'gra', col: 'sup' };
const PUB_ALIASES = {
  'pub-ameacas-art': 'PUB-AMEACAS-DE-ARTON',
  'pub-atlas-art': 'PUB-ATLAS-DE-ARTON',
  'pub-best-art': 'PUB-BESTIARIO-DE-ARTON',
  'pub-col-arton': 'PUB-COLECAO-ARTON-ENCARTES',
  'pub-cor-rubi': 'PUB-CORACAO-DE-RUBI',
  'pub-deuses-art': 'PUB-DEUSES-DE-ARTON',
  'pub-deuses-men': 'PUB-GUIA-DE-DEUSES-MENORES',
  'pub-duelo-drag': 'PUB-DUELO-DE-DRAGOES',
  'pub-enc-deuses': 'PUB-ENCARTES-MUNDOS-DOS-DEUSES',
  'pub-faq-123': 'PUB-FAQ-123',
  'pub-fdt-arco1': 'PUB-FIM-DOS-TEMPOS-1',
  'pub-fdt-arco2': 'PUB-FIM-DOS-TEMPOS-2',
  'pub-folclore': 'PUB-BESTIARIO-FOLCLORE',
  'pub-fullgor': 'PUB-FULLGOR-DOS-DEUSES',
  'pub-gha-av': 'PUB-GHANOR-SO-AVENTURAS',
  'pub-gha-buscas': 'PUB-GHANOR-LIVRO-DAS-BUSCAS',
  'pub-ghanor-rpg': 'PUB-GHANOR-RPG',
  'pub-guerra-art': 'PUB-GUERRA-ARTONIANA',
  'pub-guia-npcs': 'PUB-GUIA-DE-NPCS',
  'pub-lib-valk': 'PUB-A-LIBERTACAO-DE-VALKARIA',
  'pub-livro-base': 'PUB-LIVRO-BASICO',
  'pub-skyfall': 'PUB-SKYFALL-RPG',
  'pub-so-av': 'PUB-SO-AVENTURAS-T20',
  'pub-torre-pesadelos': 'PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS',
  'pub-vis-vectora': 'PUB-UMA-VISITA-A-VECTORA',
  'pub-voz-mares': 'PUB-VOZ-DAS-MARES'
};
const ACCENTED_DAMAGE_TYPES = new Set(['perfuração', 'ácido', 'essência', 'psíquico', 'elétrico']);

function isCreatedActor(actorDoc) {
  const id = actorDoc?._id || '';
  return STRICT_ACTOR_IDS.has(id)
    || DB_226_229_ACTOR_IDS.has(id)
    || CREATED_ITEM_IDS.has(id)
    || actorDoc?.folder === 'n591wfGB7keSNe7I'
    || id.startsWith('gq8')
    || id.startsWith('fld');
}

function isCreatedItem(itemDoc) {
  const id = itemDoc?._id || '';
  const src = itemDoc?.system?.source || '';
  return CREATED_ITEM_IDS.has(id)
    || id.startsWith('gq8')
    || id.startsWith('fld')
    || id.startsWith('i8231')
    || id.startsWith('i8232')
    || itemDoc?.folder === 'fldItensFolder26'
    || /22[6-9]|23[0-9]|F[úu]lgor|Fullgor/i.test(src);
}

function toValidAlnum16Id(rawId) {
  if (rawId && /^[a-zA-Z0-9]{16}$/.test(rawId)) return rawId;
  const cleaned = String(rawId || '').replace(/[^a-zA-Z0-9]/g, '');
  if (cleaned.length >= 16) return cleaned.slice(0, 16);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let res = `eff${cleaned}`;
  let seed = 0;
  for (let i = 0; i < String(rawId || '').length; i++) {
    seed = (seed * 31 + String(rawId).charCodeAt(i)) >>> 0;
  }
  while (res.length < 16) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    res += chars.charAt(seed % chars.length);
  }
  return res.slice(0, 16);
}

function normalizeActiveEffectDoc(eff, fallbackImg = 'systems/tormenta20/icons/svg/skills.svg', fallbackOrigin = '') {
  let modified = false;
  const anomalies = [];

  if (!eff.type) {
    eff.type = 'base';
    modified = true;
  }
  if (!eff.img && eff.icon) {
    eff.img = eff.icon;
    modified = true;
  }
  if (!eff.img || String(eff.img).includes('mystery-man') || !isVerifiedIconPath(eff.img)) {
    const candidateFallback = (fallbackImg && isVerifiedIconPath(fallbackImg))
      ? fallbackImg
      : 'systems/tormenta20/icons/svg/skills.svg';
    const fixedEffImg = !eff.img || String(eff.img).includes('mystery-man')
      ? candidateFallback
      : repairBrokenIconPath(eff.img, { name: eff.name, type: 'poder' });
    if (fixedEffImg !== eff.img) {
      eff.img = fixedEffImg;
      anomalies.push(`ActiveEffect "${eff.name}" ícone reparado: ${fixedEffImg}`);
      modified = true;
    }
  }
  if (eff.icon && !isVerifiedIconPath(eff.icon)) {
    eff.icon = eff.img;
    modified = true;
  }
  if (eff.origin === undefined) {
    eff.origin = fallbackOrigin;
    modified = true;
  }
  if (eff._stats && eff._stats.lastModifiedBy && !/^[a-zA-Z0-9]{16}$/.test(eff._stats.lastModifiedBy)) {
    eff._stats.lastModifiedBy = 'kL8nfmJOQTqjeU2x';
    modified = true;
  }
  if (!eff.system || !eff.system.abilityUse || !eff.system.aura || !eff.system.upgrade) {
    const slug = (eff.name || 'effect').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'effect';
    eff.system = {
      identifier: eff.system?.identifier || slug,
      targets: Array.isArray(eff.system?.targets) ? eff.system.targets : ['self'],
      status: eff.system?.status ?? null,
      onuse: Boolean(eff.system?.onuse ?? eff.flags?.tormenta20?.onuse),
      abilityUse: {
        description: eff.system?.abilityUse?.description || eff.description || eff.name || '',
        automatic: Boolean(eff.system?.abilityUse?.automatic),
        aumenta: Boolean(eff.system?.abilityUse?.aumenta),
        custo: eff.system?.abilityUse?.custo ?? eff.flags?.tormenta20?.custo ?? null,
        names: Array.isArray(eff.system?.abilityUse?.names) ? eff.system.abilityUse.names : [],
        types: Array.isArray(eff.system?.abilityUse?.types) ? eff.system.abilityUse.types : ['self']
      },
      aura: {
        isAura: Boolean(eff.system?.aura?.isAura),
        range: Number(eff.system?.aura?.range || 0),
        behaviors: eff.system?.aura?.behaviors ?? null
      },
      upgrade: {
        type: eff.system?.upgrade?.type ?? null,
        itemType: Array.isArray(eff.system?.upgrade?.itemType) ? eff.system.upgrade.itemType : []
      }
    };
    anomalies.push(`ActiveEffect "${eff.name}" atualizado para schema BaseEffect`);
    modified = true;
  }
  if (Array.isArray(eff.changes)) {
    const isOnUse = Boolean(eff.flags?.tormenta20?.onuse || eff.system?.onuse);
    for (const c of eff.changes) {
      if (c.key === 'system.attributes.ataque.margem') {
        const mag = Math.abs(Number(c.value) || 1);
        c.key = 'criticoM';
        c.value = String(-mag);
        eff.system.onuse = true;
        eff.system.abilityUse.types = ['attack'];
        eff.flags = eff.flags || {};
        eff.flags.tormenta20 = { ...(eff.flags.tormenta20 || {}), onuse: true, attack: true };
        anomalies.push(`ActiveEffect "${eff.name}" convertido para onuse criticoM (${c.value})`);
        modified = true;
      } else {
        const fixedKey = normalizeEffectChangeKey(c.key, { onuse: isOnUse });
        if (fixedKey !== c.key) {
          anomalies.push(`ActiveEffect "${eff.name}" key "${c.key}" -> "${fixedKey}"`);
          c.key = fixedKey;
          modified = true;
        }
      }
    }
  }
  return { eff, modified, anomalies };
}

const VALID_CONSUMABLE_TYPES = new Set(['', 'ammo', 'scroll', 'alchemy', 'potion', 'material', 'food']);
const CONSUMABLE_TYPE_MAP = {
  veneno: 'alchemy',
  alquimico: 'alchemy',
  'alquímico': 'alchemy',
  preparado: 'alchemy',
  municao: 'ammo',
  'munição': 'ammo',
  recurso: 'potion',
  pocao: 'potion',
  'poção': 'potion',
  alimentacao: 'food',
  'alimentação': 'food',
  comida: 'food',
  pergaminho: 'scroll',
  material: 'material',
  outro: '',
  servico: '',
  'serviço': '',
  equipamento: ''
};
const SPELL_TYPE_FIX = { arcana: 'arc', arcano: 'arc', divina: 'div', divino: 'div', universal: 'uni' };
const SPELL_SCHOOL_FIX = {
  abjuracao: 'abj', 'abjuração': 'abj',
  adivinhacao: 'adv', 'adivinhação': 'adv',
  convocacao: 'con', 'convocação': 'con',
  encantamento: 'enc',
  evocacao: 'evo', 'evocação': 'evo',
  ilusao: 'ilu', 'ilusão': 'ilu',
  necromancia: 'nec',
  transmutacao: 'tra', 'transmutação': 'tra'
};

function normalizeDualV13V14ItemFields(doc) {
  const anomalies = [];
  let modified = false;
  if (!doc || !doc.system) return { modified, anomalies };

  if (doc.type === 'consumivel') {
    const rawTipo = doc.system.tipo ?? '';
    const lowTipo = String(rawTipo).toLowerCase().trim();
    if (!VALID_CONSUMABLE_TYPES.has(rawTipo)) {
      const mapped = Object.prototype.hasOwnProperty.call(CONSUMABLE_TYPE_MAP, lowTipo)
        ? CONSUMABLE_TYPE_MAP[lowTipo]
        : '';
      if (!doc.system.subtipo && rawTipo) {
        doc.system.subtipo = lowTipo;
      }
      doc.system.tipo = mapped;
      anomalies.push(`Consumível "${doc.name}" tipo "${rawTipo}" -> "${mapped}" (compatibilidade v14)`);
      modified = true;
    }
  }

  if (doc.type === 'equipamento') {
    const curSlot = doc.system.equipado2?.type;
    if (!['hand', 'body', 'both'].includes(curSlot)) {
      const lowTipo = String(doc.system.tipo || '').toLowerCase();
      const targetSlot = ['escudo', 'ferramenta', 'esoterico', 'simbolo', 'instrumento', 'foco', 'cajado'].includes(lowTipo) ? 'hand' : 'body';
      doc.system.equipado2 = doc.system.equipado2 || { slot: 0, type: targetSlot };
      doc.system.equipado2.type = targetSlot;
      anomalies.push(`Equipamento "${doc.name}" equipado2.type definido para "${targetSlot}"`);
      modified = true;
    }
  }

  if (doc.type === 'magia') {
    const tLow = String(doc.system.tipo || '').toLowerCase().trim();
    if (SPELL_TYPE_FIX[tLow]) {
      doc.system.tipo = SPELL_TYPE_FIX[tLow];
      anomalies.push(`Magia "${doc.name}" tipo "${tLow}" -> "${doc.system.tipo}"`);
      modified = true;
    }
    const eLow = String(doc.system.escola || '').toLowerCase().trim();
    if (SPELL_SCHOOL_FIX[eLow]) {
      doc.system.escola = SPELL_SCHOOL_FIX[eLow];
      anomalies.push(`Magia "${doc.name}" escola "${eLow}" -> "${doc.system.escola}"`);
      modified = true;
    }
  }

  for (const tf of ['tags', 'rolltags', 'automationtags']) {
    if (Array.isArray(doc.system[tf]) && doc.system[tf].some(t => typeof t !== 'string' || t.trim() === '')) {
      doc.system[tf] = doc.system[tf].filter(t => typeof t === 'string' && t.trim() !== '');
      anomalies.push(`Limpos itens vazios em ${tf} de "${doc.name}"`);
      modified = true;
    }
  }

  if (doc.type === 'comodo' || doc.type === 'mobilia') {
    if (!Number.isFinite(Number(doc.system.preco)) || Number(doc.system.preco) < 0) {
      doc.system.preco = 0;
      anomalies.push(`${doc.type} "${doc.name}" preco normalizado para 0`);
      modified = true;
    }
    if (typeof doc.system.residentes !== 'boolean') {
      doc.system.residentes = doc.type === 'comodo';
      anomalies.push(`${doc.type} "${doc.name}" residentes normalizado para ${doc.system.residentes}`);
      modified = true;
    }
    if (doc.system.source === undefined) {
      doc.system.source = 'Tormenta20';
      modified = true;
    }
  }

  return { modified, anomalies };
}

function normalizeItemSystemSchema(doc, { strictRolls = false } = {}) {
  const anomalies = [];
  let modified = false;
  doc.system = doc.system || {};

  // 1. RollData.type e tipos de dano sem acentos
  if (Array.isArray(doc.system.rolls)) {
    for (const r of doc.system.rolls) {
      if (r.type === 'cura') {
        r.type = 'dano';
        if (Array.isArray(r.parts) && r.parts[0] && (!r.parts[0][1] || r.parts[0][1] === 'cura')) {
          r.parts[0][1] = 'curapv';
        }
        anomalies.push(`Rolagem de "${doc.name}" corrigida de type="cura" para type="dano" (curapv)`);
        modified = true;
      } else if (r.type && !['ataque', 'dano', 'formula'].includes(r.type)) {
        r.type = 'dano';
        anomalies.push(`Rolagem de "${doc.name}" normalizada para type="dano"`);
        modified = true;
      }
      if (Array.isArray(r.parts)) {
        for (const p of r.parts) {
          if (p[1] && ACCENTED_DAMAGE_TYPES.has(String(p[1]).toLowerCase())) {
            const fixedDmg = normalizeDamageType(p[1]);
            anomalies.push(`Dano de "${doc.name}" normalizado: "${p[1]}" -> "${fixedDmg}"`);
            p[1] = fixedDmg;
            modified = true;
          }
        }
      }
    }
  }

  // 2. ativacao.execucao (T20.abilityActivationTypes)
  const curExec = doc.system.ativacao?.execucao;
  if (curExec && !VALID_EXECUCAO.has(curExec)) {
    const fixedExec = normalizeExecucao(curExec);
    doc.system.ativacao.execucao = fixedExec;
    anomalies.push(`"${doc.name}" execucao "${curExec}" -> "${fixedExec}"`);
    modified = true;
  }

  // 3. duracao.units (T20.timePeriods)
  const curUnit = doc.system.duracao?.units;
  if (curUnit && !VALID_TIME_UNITS.has(curUnit)) {
    const fixedDur = normalizeDuracao(curUnit);
    doc.system.duracao = { ...(doc.system.duracao || {}), ...fixedDur };
    anomalies.push(`"${doc.name}" duracao.units "${curUnit}" -> "${fixedDur.units}"`);
    modified = true;
  }

  // 4. alcance e range.units (T20.distanceUnits)
  const curAlc = doc.system.alcance;
  if (doc.type === 'arma' && ['m', 'km'].includes(curAlc)) {
    doc.system.alcance = 'spec';
    anomalies.push(`Arma "${doc.name}" alcance "${curAlc}" -> "spec" (WeaponData não possui system.range)`);
    modified = true;
  } else if (curAlc && !VALID_DIST_UNITS.has(curAlc)) {
    const fixedAlc = doc.type === 'arma' && ['m', 'km'].includes(normalizeAlcance(curAlc)) ? 'spec' : normalizeAlcance(curAlc);
    doc.system.alcance = fixedAlc;
    if (doc.system.range) doc.system.range.units = fixedAlc;
    anomalies.push(`"${doc.name}" alcance "${curAlc}" -> "${fixedAlc}"`);
    modified = true;
  }
  const curRangeUnits = doc.system.range?.units;
  if (curRangeUnits && !VALID_DIST_UNITS.has(curRangeUnits)) {
    const fixedRangeUnits = normalizeAlcance(curRangeUnits);
    doc.system.range.units = fixedRangeUnits;
    anomalies.push(`"${doc.name}" range.units "${curRangeUnits}" -> "${fixedRangeUnits}"`);
    modified = true;
  }

  // 5. Poder: system.tipo deve estar em T20.powerType
  if (doc.type === 'poder' && doc.system.tipo && !VALID_POWER_TYPES.has(doc.system.tipo)) {
    const powerTypeMap = { raca: 'racial', 'raça': 'racial', poder: 'geral' };
    const fixedTipo = powerTypeMap[doc.system.tipo] || 'geral';
    anomalies.push(`Poder "${doc.name}" tipo "${doc.system.tipo}" -> "${fixedTipo}"`);
    doc.system.tipo = fixedTipo;
    modified = true;
  }

  // 6. Arma: equipado numérico (0|1|2) e tipoDano sem acento
  if (doc.type === 'arma') {
    if (typeof doc.system.equipado === 'boolean') {
      doc.system.equipado = doc.system.equipado ? 1 : 0;
      anomalies.push(`Arma "${doc.name}" equipado boolean -> numérico`);
      modified = true;
    }
    if (doc.system.tipoDano && ACCENTED_DAMAGE_TYPES.has(String(doc.system.tipoDano).toLowerCase())) {
      doc.system.tipoDano = normalizeDamageType(doc.system.tipoDano);
      modified = true;
    }
  }

  // 6b. Compatibilidade estrita Foundry v13 + v14 (ConsumableData, EquipmentData, SpellData, SetField tags)
  const v14Res = normalizeDualV13V14ItemFields(doc);
  if (v14Res.modified) {
    anomalies.push(...v14Res.anomalies);
    modified = true;
  }

  // 7. Regra genérica estrita: magia/poder que cita dados de dano ou cura na descrição precisa de rolls[]
  if (strictRolls && ['magia', 'poder'].includes(doc.type) && (!Array.isArray(doc.system.rolls) || doc.system.rolls.length === 0)) {
    const plain = (doc.system.description?.value || '').replace(/<[^>]+>/g, ' ');
    const dice = plain.match(/(\d+d\d+(?:\s*\+\s*\d+)?)\s*(?:pontos\s+de\s+)?(?:dano\s+(?:de\s+)?)?(ácido|acido|corte|eletricidade|essência|essencia|fogo|frio|impacto|luz|psíquico|psiquico|perfuração|perfuracao|trevas)/i);
    const heal = plain.match(/cura\s+(\d+d\d+(?:\s*\+\s*\d+)?)\s*PV/i);
    if (heal) {
      doc.system.rolls = [{ name: 'Cura', key: 'dano0', type: 'dano', parts: [[heal[1].replace(/\s+/g, ''), 'curapv', '']], versatil: '', adaptavel: '' }];
      anomalies.push(`${doc.type} "${doc.name}" sem rolagem: gerada cura ${heal[1]} a partir da descrição`);
      modified = true;
    } else if (dice) {
      const dt = normalizeDamageType(dice[2]);
      doc.system.rolls = [{ name: `Dano de ${dice[2]}`, key: 'dano0', type: 'dano', parts: [[dice[1].replace(/\s+/g, ''), dt, '']], versatil: '', adaptavel: '' }];
      anomalies.push(`${doc.type} "${doc.name}" sem rolagem: gerado dano ${dice[1]} ${dt} a partir da descrição`);
      modified = true;
    }
  }

  return { doc, modified, anomalies };
}

const MONITORED_CDS = {
  'asmithar martelo mudo': 18,
  'xellmaras a ladra acorrentada': 24,
  'gangue de hyninn deturpada': 20,
  'sacerdote de hyninn deturpado': 20,
  'tigre de hyninn deturpado': 17,
  'aco selvagem': 22,
  'cassiella semi fullgori': 24,
  'cassiella fullgori': 26,
  'enxame trog': 20,
  'troggore': 17,
  'bando troggore': 17,
  'urrash das sombras frias': 22,
  'liriavel forma de quimera': 26,
  'rashid fullgori': 30,
  'elanor lumen velho': 28,
  'daliria de marah': 28,
  'devoto de marah fullgori': 22,
  'coral branco': 30,
  'isco do fullgor': 33,
  'jardineiro dourado': 33,
  'lisandra deturpada': 35,
  'eucharion do fullgor': 37
};

const MONITORED_EQUIPAMENTOS = {
  // DB #227
  'lynel': 'Arco de guerra (Heróis de Arton, p. 216) e um entre: alabarda atroz maciça, machado de guerra atroz maciço, tacape atroz maciço ou espada bastarda atroz maciça e escudo pesado reforçado.',
  'inumano': 'Azagaia x3, escudo pesado, espada longa, meia armadura.',
  'tropa de mortos': 'Escudo pesado, espada longa.',
  // DB #230
  'lanceiro onirico': 'Brunea, escudo pesado, lança.',
  'ginete onirico': 'Arco curto, escudo pesado, flechas x20, gibão de peles, lança de cavalaria.',
  'sargento onirico': 'Cota de malha, escudo pesado, espada bastarda maciça.',
  'tenente onirico': 'Escudo pesado, espada bastarda maciça, meia armadura macabra.',
  'nocnam mur o pesadelo amalgamado': 'Escudo pesado reforçado, espada bastarda maciça formidável aumentada, meia armadura macabra fortificada.',
  'sacerdote caido': 'Brunea, foice.',
  'arzak': 'Adaga x6, couro batido ajustado, kum’shrak* eviscerador.',
  'gaardak': 'Azagaia x10, gibão de peles.',
  // DB #231
  'cacador de condenados': 'Armadura de couro batido, cimitarra, foice, maça, machadinha.',
  'ressecado saqueador': 'Arco curto, armadura de couro batido, cimitarra, escudo leve, flechas x20.',
  'ressecado lider': 'Arco curto, cimitarra, couraça, escudo leve, flechas x20.',
  'bianco': 'Camisa bufante, estojo de disfarces.',
  'morrise': 'Chicote cruel equilibrado, traje da corte macabro.',
  // DB #232
  'lobisomem predador urbano': 'Adaga x2, capa esvoaçante, gázua.',
  'lobisomem cacador de recompensas': 'Besta leve, capa pesada, couraça, lança, virotes x20.',
  'licantropo rato comedor de restos': 'Adaga x3, armadura de couro.',
  'licantropo rato infiltrador veterano': 'Arco longo, armadura de couro, corrente de espinhos precisa, manto camuflado (urbano), pó do desaparecimento.',
  'licantropo onca pirata de rio': 'Balas x20, bandana aprimorada, cimitarra, pistola.',
  'licantropo texugo furioso': 'Gibão de peles, machado de guerra.',
  'licantropo texugo servo da noite': 'Armadura de couro, clava, símbolo sagrado de Tenebra, terra de cemitério x3.',
  'licantropo selako farejador de sangue': 'Azagaia x3, lança.',
  'licantropo selako terror dos mares': 'Azagaia x3, couraça de lanajuste sob medida (veja Ameaças de Arton, p. 400), tridente maciço.',
  'ginete de troll purista': 'Escudo pesado, lança, meia armadura.',
  // Fúlgor #25 e anteriores (RT20 #25)
  'acolito da pureza divina': 'Escudo leve, martelo de guerra, meia armadura, símbolo sagrado.',
  'cultista da pureza divina': 'Brunea, martelo de guerra.',
  'espiao purista': 'Adaga, armadura de couro, dose de peçonha comum x6, estojo de disfarces aprimorado, gazua.',
  'cicatriz de keenn': 'Azagaia x6, espada longa, machado de batalha.',
  'guardiao das cinzas': 'Cota de malha reforçada e um entre: lança montada, machado de guerra, montante ou maça cruel e escudo pesado.',
  'irina volensk': 'Baga-de-fogo x5, cetro elemental (fogo), essência de mana x5.',
  'kaellarem': 'Arco longo pungente, couro batido reforçado, flechas x20, poção de Curar Ferimentos (2d8+2 PV) x2.',
  'selisse a voz de ferro': 'Cota de malha reforçada, escudo leve, essência de mana x3, maça aumentada maciça, símbolo sagrado.',
  'thorgan punho de bronze': 'Meia armadura reforçada, escudo pesado espinhoso, espada curta cruel, poção de Curar Ferimentos (2d8+2 PV) x2.',
  'carvarel enfraquecido': 'Machado de guerra cruel',
  'carvarel fullgori': 'Machado de guerra cruel',
  'avatar da promessa': 'Promessa das Cinzas',
  'protetor de keenn': 'Lança de mitral.',
  'protetor fullgori': 'Braço-lança',
  // Fúlgor #26 (RT20 #26)
  'asmithar martelo mudo': 'Armamento sagrado, instrumentos de Ofício (armeiro) aprimorados, meia-armadura.',
  'xellmaras a ladra acorrentada': 'Cimitarra x2, gazua aprimorada.',
  'gangue de hyninn deturpada': 'Adaga x8, gazua x8.',
  'sacerdote de hyninn deturpado': 'Adaga, gazua, símbolo sagrado de Hyninn.',
  // Fúlgor #27 (RT20 #27)
  'cassiella semi fullgori': 'Armadura completa delicada selada, escudo pesado reforçado, espada longa pungente.',
  'cassiella fullgori': 'Armadura completa delicada selada, escudo pesado reforçado, espada longa pungente.',
  'troggore': 'Lança.',
  'bando troggore': 'Lança x1d6.',
  'urrash das sombras frias': 'Lança, símbolo sagrado de Tenebra.',
  // Fúlgor #30 (RT20 #30)
  'elanor lumen velho': 'Manto eclesiástico aprimorado, símbolo sagrado de Marah.',
  'daliria de marah': 'Camisa bufante aprimorada, símbolo sagrado de Marah.',
  // Fúlgor #31 (RT20 #31)
  'lisandra deturpada': 'Símbolo sagrado de Allihanna.',
  // Fúlgor #32 (RT20 #32)
  'vigia da devolucao': 'Armadura completa reforçada, mangual equilibrado, símbolo sagrado de Eucharion.',
  'lysenne de eucharion': 'Armadura completa delicada de mitral, espada longa precisa de mitral x2, símbolo sagrado de Eucharion.'
};

/**
 * Atores cujas magias/poderes passam pelas regras estritas de schema e rolagem.
 * Escopo deliberadamente restrito: conteúdo oficial antigo não deve ser reescrito
 * por heurística (a primeira versão desta regra alterou 988 subdocumentos de ~267 atores).
 * Para incluir uma nova edição, adicione seus IDs aqui.
 */
const STRICT_ACTOR_IDS = new Set([
  'C6JxlK5xzXU8PYuK', 'gaMGB2dL8R0Rv2mY', 'wbA5Rt8dqRkHQWdC', '4Chz9YQv6oC4R5gs', '6lKAcCvfQj9FReP7', 'E8hgaWNdM2kqv4oo', // Ed. 26
  'fld27CassiellaSe', 'fld27CassiellaFu', 'fld27EnxameTrogA', 'fld27TroggoreAAA', 'fld27BandoTroggA', 'fld27UrrashSombr', // Ed. 27
  'fld28LiriavelQui', 'fld28RashidFullg', // Ed. 28
  'fld30ElanorLumVA', 'fld30DaliriaMara', 'fld30DevotoMarah', 'fld30CoralBranco', // Ed. 30
  'fld31IscoFullgor', 'fld31JardineiroD', 'fld31LisandraDet', // Ed. 31
  'fld32TurbaEnfure', 'fld32VigiaDevolu', 'fld32LysenneEuch', 'fld32EucharionFu', // Ed. 32
  'fld021GorloggRan', 'fld021CicatrizKe', 'fld021GuardiaoCi', 'fld021ProtetorKe', 'fld021ProtetorFu', // Ed. 21
  'fld022SlarkMedio', 'fld022SlarkFullg', 'fld022AvatarProm', // Ed. 22
  'fld023CarvEnfraq', 'fld023CarvFullgo', 'fld023CultPurist', 'fld023EspiPurist', 'fld023AcolPurist', 'fld023IdoloFullg', // Ed. 23
  'fld24EmissariaDe', 'fld24ZumbisFullg', 'fld24CriancaSolo', // Ed. 24
  'fld33ProboPatrul', 'fld33KluncBarbar' // Ed. 33
]);

/**
 * 1. HOOKS DE CICLO DE VIDA (Pós-criação e Pré-persistência)
 */

function hookValidateAndRemediateActor(actorDoc, embeddedDocs = [], forceIconVerify = false) {
  if (actorDoc.type === 'bases') {
    const anomalies = [];
    let modified = false;
    actorDoc.system = actorDoc.system || {};
    const rawPorte = String(actorDoc.system.porte || 'bas');
    const fixedPorte = BASE_PORTE_ALIASES[rawPorte] || (VALID_BASE_PORTES.has(rawPorte) ? rawPorte : 'bas');
    if (fixedPorte !== actorDoc.system.porte) {
      actorDoc.system.porte = fixedPorte;
      anomalies.push(`Base "${actorDoc.name}" porte "${rawPorte}" -> "${fixedPorte}"`);
      modified = true;
    }
    if (!Number.isFinite(Number(actorDoc.system.rooms)) || Number(actorDoc.system.rooms) < 0) {
      actorDoc.system.rooms = BASE_PORTE_ROOMS[fixedPorte] ?? 6;
      anomalies.push(`Base "${actorDoc.name}" rooms inicializado para ${actorDoc.system.rooms}`);
      modified = true;
    }
    actorDoc.system.seguranca = actorDoc.system.seguranca || { base: 0, bonus: 0, total: 0 };
    const segBase = Number(actorDoc.system.seguranca.base || 0);
    const segBonus = Number(actorDoc.system.seguranca.bonus || 0);
    if (Number(actorDoc.system.seguranca.total) !== segBase + segBonus) {
      actorDoc.system.seguranca.base = segBase;
      actorDoc.system.seguranca.bonus = segBonus;
      actorDoc.system.seguranca.total = segBase + segBonus;
      anomalies.push(`Base "${actorDoc.name}" seguranca.total recalculado para ${segBase + segBonus}`);
      modified = true;
    }
    if (!Array.isArray(actorDoc.system.residentes)) {
      actorDoc.system.residentes = [];
      modified = true;
    }
    if (!actorDoc.system.attributes?.movement) {
      actorDoc.system.attributes = actorDoc.system.attributes || {};
      actorDoc.system.attributes.movement = {
        walk: { base: 0, bonus: [] },
        climb: { base: 0, bonus: [] },
        burrow: { base: 0, bonus: [] },
        swim: { base: 0, bonus: [] },
        fly: { base: 0, bonus: [] },
        hover: false,
        tags: [],
        unit: 'm'
      };
      modified = true;
    }
    const tok = actorDoc.prototypeToken?.texture?.src || '';
    if (!tok || tok.includes('mystery-man') || !tok.endsWith('.png')) {
      actorDoc.prototypeToken = actorDoc.prototypeToken || {};
      actorDoc.prototypeToken.texture = actorDoc.prototypeToken.texture || {};
      actorDoc.prototypeToken.texture.src = resolveToken({ name: actorDoc.name });
      anomalies.push(`Base "${actorDoc.name}" token corrigido para 2MTT`);
      modified = true;
    }
    if (!actorDoc.img || String(actorDoc.img).includes('mystery-man') || !isVerifiedIconPath(actorDoc.img)) {
      actorDoc.img = resolveIcon({ name: actorDoc.name, type: 'bases' });
      modified = true;
    }
    for (const sub of embeddedDocs) {
      const subRes = normalizeDualV13V14ItemFields(sub);
      if (subRes.modified) {
        anomalies.push(...subRes.anomalies);
        modified = true;
      }
      if (!sub.img || String(sub.img).includes('mystery-man') || !isVerifiedIconPath(sub.img)) {
        sub.img = resolveIcon({ name: sub.name, type: sub.type });
        modified = true;
      }
    }
    return { actorDoc, embeddedDocs, extractedItemEffects: [], modified, anomalies };
  }

  if (actorDoc.type === 'hazard') {
    const anomalies = [];
    let modified = false;
    actorDoc.system = actorDoc.system || {};
    actorDoc.system.attributes = actorDoc.system.attributes || {};
    if (actorDoc.system.attributes.nd === undefined || actorDoc.system.attributes.nd === null) {
      actorDoc.system.attributes.nd = '';
      anomalies.push(`Hazard "${actorDoc.name}" nd inicializado para ""`);
      modified = true;
    } else if (typeof actorDoc.system.attributes.nd !== 'string') {
      actorDoc.system.attributes.nd = String(actorDoc.system.attributes.nd);
      modified = true;
    }
    actorDoc.system.detalhes = actorDoc.system.detalhes || {};
    for (const f of ['actions', 'effects', 'goal']) {
      if (actorDoc.system.detalhes[f] === undefined) {
        actorDoc.system.detalhes[f] = '';
        modified = true;
      }
    }
    const tok = actorDoc.prototypeToken?.texture?.src || '';
    if (forceIconVerify && (!tok || tok.includes('mystery-man') || !tok.endsWith('.png'))) {
      actorDoc.prototypeToken = actorDoc.prototypeToken || {};
      actorDoc.prototypeToken.texture = actorDoc.prototypeToken.texture || {};
      actorDoc.prototypeToken.texture.src = resolveToken({ name: actorDoc.name });
      anomalies.push(`Hazard "${actorDoc.name}" token corrigido para 2MTT`);
      modified = true;
    }
    if (!actorDoc.img || String(actorDoc.img).includes('mystery-man') || !isVerifiedIconPath(actorDoc.img)) {
      actorDoc.img = resolveIcon({ name: actorDoc.name, type: 'hazard' });
      modified = true;
    }
    return { actorDoc, embeddedDocs, extractedItemEffects: [], modified, anomalies };
  }

  if (actorDoc.type !== 'npc') {
    return { actorDoc, embeddedDocs, modified: false, anomalies: [] };
  }
  const strict = STRICT_ACTOR_IDS.has(actorDoc._id);
  const created = isCreatedActor(actorDoc);

  // Focar rigor nos atores das pastas monitoradas ou novos
  const isMonitored = (actorDoc.folder && MONITORED_FOLDERS.has(actorDoc.folder)) || created;
  const anomalies = [];
  let modified = false;
  const extractedItemEffects = [];

  // A. Token 2MTT + imagem de ficha + dimensões sincronizadas com tamanho
  const currentToken = actorDoc.prototypeToken?.texture?.src || '';
  if (isMonitored && (!currentToken || currentToken.includes('mystery-man') || !currentToken.endsWith('.png'))) {
    const fixedToken = resolveToken({ name: actorDoc.name });
    actorDoc.prototypeToken = actorDoc.prototypeToken || {};
    actorDoc.prototypeToken.texture = actorDoc.prototypeToken.texture || {};
    actorDoc.prototypeToken.texture.src = fixedToken;
    anomalies.push(`Token corrigido para 2MTT: ${fixedToken}`);
    modified = true;
  }
  const artePendente = Boolean(actorDoc.flags?.compendios?.arte_pendente);
  if ((created || (forceIconVerify && !artePendente)) && (!actorDoc.img || String(actorDoc.img).includes('mystery-man') || !isVerifiedIconPath(actorDoc.img))) {
    const fixedImg = repairBrokenIconPath(actorDoc.img, { name: actorDoc.name, type: 'npc' });
    if (fixedImg !== actorDoc.img) {
      actorDoc.img = fixedImg;
      anomalies.push(`Imagem da ficha resolvida: ${actorDoc.img}`);
      modified = true;
    }
  }
  if (created && actorDoc.system?.detalhes?.tamanho) {
    const expectedDim = getTokenDimension(actorDoc.system.detalhes.tamanho);
    if (actorDoc.prototypeToken && (actorDoc.prototypeToken.width !== expectedDim || actorDoc.prototypeToken.height !== expectedDim)) {
      actorDoc.prototypeToken.width = expectedDim;
      actorDoc.prototypeToken.height = expectedDim;
      anomalies.push(`Dimensão do token sincronizada para ${expectedDim}x${expectedDim}`);
      modified = true;
    }
  }

  // B. Defesa Base Dinâmica
  if (actorDoc.system?.attributes?.defesa && typeof actorDoc.system.attributes.defesa === 'object') {
    const desMod = actorDoc.system?.atributos?.des?.value ?? 0;
    const defVal = actorDoc.system.attributes.defesa.value ?? 15;
    const defBase = actorDoc.system.attributes.defesa.base;
    if (defBase === undefined || (defBase + desMod !== defVal)) {
      actorDoc.system.attributes.defesa.base = defVal - desMod;
      anomalies.push(`Defesa base dinâmica corrigida para ${defVal - desMod} (${defVal} - ${desMod})`);
      modified = true;
    }
  }

  // B2. Completar 34 perícias, corrigir Nobreza (int), e garantir dinheiro/resources (atores criados)
  if (created) {
    actorDoc.system = actorDoc.system || {};
    const ndRaw = actorDoc.system?.attributes?.nd || '1';
    let ndNum = Number(ndRaw) || 1;
    if (ndRaw === '1/2') ndNum = 0.5;
    else if (ndRaw === '1/4') ndNum = 0.25;
    const meionivel = Math.floor(ndNum / 2);
    let treino = 2;
    if (ndNum >= 15) treino = 6;
    else if (ndNum >= 7) treino = 4;
    const atrs = actorDoc.system.atributos || {};
    actorDoc.system.pericias = actorDoc.system.pericias || {};
    let addedSkills = 0;
    for (const sk of ALL_SKILLS) {
      if (!actorDoc.system.pericias[sk.key]) {
        const atrMod = atrs[sk.atributo]?.value ?? 0;
        actorDoc.system.pericias[sk.key] = {
          atributo: sk.atributo,
          treinado: false,
          st: Boolean(sk.st),
          pda: Boolean(sk.pda),
          size: Boolean(sk.size),
          value: meionivel + atrMod,
          outros: 0,
          condi: 0,
          bonus: [],
          custom: false,
          label: sk.nome,
          nome: sk.nome
        };
        addedSkills++;
      }
    }
    if (addedSkills > 0) {
      anomalies.push(`Preenchidas ${addedSkills} perícias faltantes (total 34)`);
      modified = true;
    }
    const nobr = actorDoc.system.pericias.nobr;
    if (nobr && nobr.atributo !== 'int') {
      const intMod = atrs.int?.value ?? 0;
      nobr.atributo = 'int';
      nobr.st = true;
      nobr.outros = Number(nobr.value || 0) - meionivel - intMod - (nobr.treinado ? treino : 0);
      anomalies.push('Perícia Nobreza (nobr) corrigida para atributo "int" (JdA)');
      modified = true;
    }
    if (!actorDoc.system.dinheiro) {
      actorDoc.system.dinheiro = { tc: 0, tp: 0, to: 0, tl: 0 };
      anomalies.push('Adicionado system.dinheiro padrão');
      modified = true;
    }
    if (!actorDoc.system.resources) {
      actorDoc.system.resources = {
        primary: { value: 0, max: 0, label: 'Recurso 1' },
        secondary: { value: 0, max: 0, label: 'Recurso 2' },
        tertiary: { value: 0, max: 0, label: 'Recurso 3' },
        deathsave: { value: 0, max: 3, label: 'Testes de Morte' },
        shadow: { value: 0, max: 5, label: 'Sombra' },
        catarse: { value: 0, max: 3, label: 'Catarse' }
      };
      anomalies.push('Adicionado system.resources padrão');
      modified = true;
    }
  }

  // C. Validação e calibração de CD oficial do statblock
  const normName = (actorDoc.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (MONITORED_CDS[normName] !== undefined) {
    const expectedCd = MONITORED_CDS[normName];
    if (actorDoc.system?.attributes?.cd !== expectedCd) {
      actorDoc.system = actorDoc.system || {};
      actorDoc.system.attributes = actorDoc.system.attributes || {};
      actorDoc.system.attributes.cd = expectedCd;
      anomalies.push(`CD do ator corrigida para ${expectedCd} (conforme PDF oficial)`);
      modified = true;
    }
  }

  // C2. Calibração oficial da linha Equipamento (PDF)
  if (MONITORED_EQUIPAMENTOS[normName] !== undefined) {
    const expectedEq = MONITORED_EQUIPAMENTOS[normName];
    actorDoc.system = actorDoc.system || {};
    actorDoc.system.detalhes = actorDoc.system.detalhes || {};
    if (actorDoc.system.detalhes.equipamento !== expectedEq) {
      actorDoc.system.detalhes.equipamento = expectedEq;
      anomalies.push('Linha detalhes.equipamento preenchida conforme PDF oficial');
      modified = true;
    }
  }

  // D. Validação de rolagens e schemas em itens embutidos (todos os atores criados/adaptados)
  // e extração estrutural de efeitos inline para subdocumentos ClassicLevel
  for (const doc of embeddedDocs) {
    if (Array.isArray(doc.effects) && doc.effects.some(e => typeof e === 'object' && e !== null)) {
      const effIds = [];
      for (const e of doc.effects) {
        if (typeof e === 'string') {
          effIds.push(e);
        } else if (e && typeof e === 'object') {
          const eid = (e._id && /^[a-zA-Z0-9]{16}$/.test(e._id)) ? e._id : generateId();
          e._id = eid;
          normalizeActiveEffectDoc(e, doc.img, `Actor.${actorDoc._id}.Item.${doc._id}`);
          effIds.push(eid);
          extractedItemEffects.push({ itemId: doc._id, eff: e });
        }
      }
      doc.effects = effIds;
      anomalies.push(`Extraídos efeitos inline de "${doc.name}" para subdocumentos`);
      modified = true;
    } else if (doc.type === 'magia' && (!Array.isArray(doc.effects) || doc.effects.length === 0)) {
      const canon = findSpell(doc.name);
      if (canon && Array.isArray(canon.effects) && canon.effects.length > 0) {
        const effIds = [];
        const effOrigin = `Actor.${actorDoc._id}.Item.${doc._id}`;
        for (const ce of canon.effects) {
          const eid = (ce._id && /^[a-zA-Z0-9]{16}$/.test(ce._id)) ? ce._id : generateId();
          const cloned = {
            ...JSON.parse(JSON.stringify(ce)),
            _id: eid,
            origin: effOrigin
          };
          normalizeActiveEffectDoc(cloned, doc.img, effOrigin);
          effIds.push(eid);
          extractedItemEffects.push({ itemId: doc._id, eff: cloned });
        }
        doc.effects = effIds;
        anomalies.push(`Injetados ${effIds.length} ActiveEffects canônicos na magia embutida "${doc.name}"`);
        modified = true;
      }
    }
  }

  for (const doc of embeddedDocs) {
    const v14Sub = normalizeDualV13V14ItemFields(doc);
    if (v14Sub.modified) {
      anomalies.push(...v14Sub.anomalies);
      modified = true;
    }
  }

  for (const doc of ((created || forceIconVerify) ? embeddedDocs : [])) {
    if (!doc.img || String(doc.img).includes('mystery-man') || doc.img === 'icons/svg/item-bag.svg') {
      doc.img = resolveIcon({ name: doc.name, type: doc.type });
      anomalies.push(`Ícone do item "${doc.name}" resolvido para ${doc.img}`);
      modified = true;
    }
    if (doc.type === 'magia') {
      const nomeMagia = (doc.name || '').toLowerCase();
      doc.system = doc.system || {};
      const rolls = doc.system.rolls || [];
      if (strict && rolls.length === 0) {
        if (nomeMagia.includes('curar ferimentos')) {
          const m = (doc.system.description?.value || '').match(/(\d+d\d+\+\d+)/i);
          const formula = m ? m[1] : '5d8+5';
          doc.system.rolls = [{ name: 'Cura', key: 'dano0', type: 'dano', parts: [[formula, 'curapv', '']], versatil: '', adaptavel: '' }];
          anomalies.push(`Magia "${doc.name}" auto-configurada com rolagem de cura: ${formula}`);
          modified = true;
        } else if (nomeMagia.includes('infligir ferimentos')) {
          const m = (doc.system.description?.value || '').match(/(\d+d\d+\+\d+)/i);
          const formula = m ? m[1] : '4d8+4';
          doc.system.rolls = [{ name: 'Dano de Trevas', key: 'dano0', type: 'dano', parts: [[formula, 'trevas', '']], versatil: '', adaptavel: '' }];
          anomalies.push(`Magia "${doc.name}" auto-configurada com rolagem de dano: ${formula}`);
          modified = true;
        } else if (nomeMagia.includes('despedacar') || nomeMagia.includes('despedaçar')) {
          const m = (doc.system.description?.value || '').match(/(\d+d\d+\+\d+)/i);
          const formula = m ? m[1] : '2d8+4';
          doc.system.rolls = [{ name: 'Dano de Impacto', key: 'dano0', type: 'dano', parts: [[formula, 'impacto', '']], versatil: '', adaptavel: '' }];
          anomalies.push(`Magia "${doc.name}" auto-configurada com rolagem de dano: ${formula}`);
          modified = true;
        } else if (nomeMagia.includes('toque vampirico') || nomeMagia.includes('toque vampírico')) {
          const m = (doc.system.description?.value || '').match(/(\d+d\d+)/i);
          const formula = m ? m[1] : '8d6';
          doc.system.rolls = [{ name: 'Dano de Trevas', key: 'dano0', type: 'dano', parts: [[formula, 'trevas', '']], versatil: '', adaptavel: '' }];
          anomalies.push(`Magia "${doc.name}" auto-configurada com rolagem de dano: ${formula}`);
          modified = true;
        } else if (nomeMagia.includes('arma espiritual')) {
          const m = (doc.system.description?.value || '').match(/(\d+d\d+)/i);
          const formula = m ? m[1] : '2d6';
          doc.system.rolls = [{ name: 'Contra-Ataque', key: 'dano0', type: 'dano', parts: [[formula, 'perfuracao', '']], versatil: '', adaptavel: '' }];
          anomalies.push(`Magia "${doc.name}" auto-configurada com rolagem de dano: ${formula}`);
          modified = true;
        }
      }
    }

    const normRes = normalizeItemSystemSchema(doc, { strictRolls: strict });
    if (normRes.modified) {
      anomalies.push(...normRes.anomalies);
      modified = true;
    }
    if ((created || forceIconVerify) && (!doc.img || !isVerifiedIconPath(doc.img))) {
      const fixedSubImg = repairBrokenIconPath(doc.img, { name: doc.name, type: doc.type });
      if (fixedSubImg !== doc.img) {
        doc.img = fixedSubImg;
        anomalies.push(`Ícone do subitem "${doc.name}" reparado: ${fixedSubImg}`);
        modified = true;
      }
    }
  }

  // E. Armas com propósito canônico
  for (const doc of embeddedDocs) {
    if (doc.type === 'arma') {
      const prop = doc.system?.proposito;
      const nome = (doc.name || '').toLowerCase();
      if (!prop || prop === 'tiro') {
        if (nome.includes('arco') || nome.includes('besta') || nome.includes('pistola') || nome.includes('espinhos')) {
          doc.system.proposito = 'disparo';
          doc.system.tipo = 'disparo';
          anomalies.push(`Arma "${doc.name}" corrigida para proposito: "disparo"`);
          modified = true;
        } else if (nome.includes('arremesso') || nome.includes('azagaia') || nome.includes('dardo')) {
          doc.system.proposito = 'arremesso';
          anomalies.push(`Arma "${doc.name}" corrigida para proposito: "arremesso"`);
          modified = true;
        } else {
          doc.system.proposito = 'corpo-a-corpo';
          doc.system.tipo = 'corpo-a-corpo';
          anomalies.push(`Arma "${doc.name}" corrigida para proposito: "corpo-a-corpo"`);
          modified = true;
        }
      }
    }
  }

  // F. Resistências texto não-vazio (apenas para criação; não mutar silenciosamente atores existentes)
  if (created && !actorDoc.system?.detalhes?.resistencias) {
    actorDoc.system = actorDoc.system || {};
    actorDoc.system.detalhes = actorDoc.system.detalhes || {};
    actorDoc.system.detalhes.resistencias = 'Nenhuma';
    anomalies.push('detalhes.resistencias inicializado para "Nenhuma"');
    modified = true;
  }

  // G. Sincronização automática de equipamentos listados em detalhes.equipamento -> itens reais no ator
  if (created) {
    const eqSync = syncActorEquipmentItems(actorDoc, embeddedDocs);
    if (eqSync.modified) {
      anomalies.push(...eqSync.anomalies);
      modified = true;
    }
  }

  return { actorDoc, embeddedDocs, extractedItemEffects, modified, anomalies };
}

const SKILL_LABEL_MAP = [
  ['acrobacia', 'acro'], ['adestramento', 'ades'], ['atletismo', 'atle'], ['atuação', 'atua'],
  ['cavalgar', 'cava'], ['conhecimento', 'conh'], ['cura', 'cura'], ['diplomacia', 'dipl'],
  ['enganação', 'enga'], ['fortitude', 'fort'], ['furtividade', 'furt'], ['guerra', 'guer'],
  ['iniciativa', 'inic'], ['intimidação', 'inti'], ['intuição', 'intu'], ['investigação', 'inve'],
  ['jogatina', 'joga'], ['ladinagem', 'ladi'], ['luta', 'luta'], ['misticismo', 'mist'],
  ['nobreza', 'nobr'], ['percepção', 'perc'], ['pilotagem', 'pilo'], ['pontaria', 'pont'],
  ['reflexos', 'refl'], ['religião', 'reli'], ['sobrevivência', 'sobr'], ['vontade', 'vont']
];

const ATTR_LABEL_MAP = [
  ['força', 'for'], ['destreza', 'des'], ['constituição', 'con'],
  ['inteligência', 'int'], ['sabedoria', 'sab'], ['carisma', 'car']
];

function extractDeterministicBonusChanges(descHtml) {
  const plain = String(descHtml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  const changes = [];
  const seen = new Set();
  const addChange = (key, value) => {
    if (seen.has(key)) return;
    seen.add(key);
    changes.push({ key, mode: 2, value: String(value), priority: 20 });
  };

  for (const rawSent of plain.split(/[.;]/)) {
    const s = rawSent.trim();
    if (!s || /\bgastar\s+\+?\d+\s*pm\b|\bpor\s+1\s+rodada\b|\bat[ée]\s+o\s+fim\s+da\s+cena\b|\bcontra\s+(?:esse|o|uma?)\b/i.test(s)) continue;

    const mDef = s.match(/\+(\d+)\s+(?:na|de|em)\s+defesa/);
    if (mDef) addChange('system.attributes.defesa.bonus', mDef[1]);

    const mAtk = s.match(/\+(\d+)\s+(?:em\s+testes\s+de\s+ataque|no\s+ataque|em\s+ataque)/);
    if (mAtk) addChange('system.modificadores.ataque.geral', mAtk[1]);

    const mRd = s.match(/(?:\brd|redu[çc][ãa]o\s+de\s+dano)\s+(\d+)(?!\s*(?:contra|de\s+[a-záéíóú]+))/);
    if (mRd) addChange('system.tracos.resistencias.dano.bonus', mRd[1]);

    const mRes = s.match(/\+(\d+)\s+(?:em\s+testes\s+de\s+resist[êe]ncia|em\s+resist[êe]ncias)/);
    if (mRes) addChange('system.modificadores.pericias.resistencia', mRes[1]);

    const mPerGeral = s.match(/\+(\d+)\s+(?:em\s+testes\s+de\s+per[íi]cia|em\s+per[íi]cias)/);
    if (mPerGeral) addChange('system.modificadores.pericias.geral', mPerGeral[1]);

    for (const [label, code] of ATTR_LABEL_MAP) {
      const mAtr = s.match(new RegExp(`recebe\\s+\\+(\\d+)\\s+em\\s+${label}\\b`));
      if (mAtr) addChange(`system.atributos.${code}.bonus`, mAtr[1]);
    }
    for (const [label, code] of SKILL_LABEL_MAP) {
      const mSk = s.match(new RegExp(`\\+(\\d+)\\s+em\\s+(?:testes\\s+de\\s+)?${label}(?!\\s+para\\b)`));
      if (mSk) addChange(`system.pericias.${code}.bonus`, mSk[1]);
    }
  }
  return changes;
}

function hookValidateAndRemediateItem(itemDoc, embeddedEffects = []) {
  const anomalies = [];
  let modified = false;
  const created = isCreatedItem(itemDoc);

  // A. Ícone padrão e reparo de caminhos inválidos em itens criados
  if (!itemDoc.img || itemDoc.img.includes('mystery-man') || itemDoc.img === 'icons/svg/item-bag.svg' || (created && !isVerifiedIconPath(itemDoc.img))) {
    const fixedImg = repairBrokenIconPath(itemDoc.img, { name: itemDoc.name, type: itemDoc.type });
    if (fixedImg !== itemDoc.img) {
      itemDoc.img = fixedImg;
      anomalies.push(`Ícone resolvido para: ${itemDoc.img}`);
      modified = true;
    }
  }

  // A2. Normalização determinística de schema para itens criados/adaptados e correções seguras
  const v14Item = normalizeDualV13V14ItemFields(itemDoc);
  if (v14Item.modified) {
    anomalies.push(...v14Item.anomalies);
    modified = true;
  }

  if (created) {
    const normRes = normalizeItemSystemSchema(itemDoc, { strictRolls: false });
    if (normRes.modified) {
      anomalies.push(...normRes.anomalies);
      modified = true;
    }
  } else if (Array.isArray(itemDoc.system?.rolls)) {
    // Mesmo em itens legados, eliminar acentos inválidos e type="cura" em RollData
    for (const r of itemDoc.system.rolls) {
      if (r.type === 'cura') {
        r.type = 'dano';
        if (Array.isArray(r.parts) && r.parts[0] && (!r.parts[0][1] || r.parts[0][1] === 'cura')) r.parts[0][1] = 'curapv';
        anomalies.push(`Rolagem de "${itemDoc.name}" corrigida de type="cura" para "dano"`);
        modified = true;
      }
      if (Array.isArray(r.parts)) {
        for (const p of r.parts) {
          if (p[1] && ACCENTED_DAMAGE_TYPES.has(String(p[1]).toLowerCase())) {
            p[1] = normalizeDamageType(p[1]);
            anomalies.push(`Tipo de dano normalizado em "${itemDoc.name}"`);
            modified = true;
          }
        }
      }
    }
  }

  // B. Detecção e auto-injeção de ActiveEffects para bônus mecânicos (BaseEffect T20)
  const desc = (itemDoc.system?.description?.value || '').toLowerCase();
  const effects = itemDoc.effects || [];

  if (effects.length === 0 && embeddedEffects.length > 0) {
    itemDoc.effects = embeddedEffects.map(e => e._id);
    anomalies.push(`Sincronizado array effects com ${embeddedEffects.length} subdocumentos existentes`);
    modified = true;
  } else if (itemDoc.type === 'magia' && effects.length === 0 && embeddedEffects.length === 0) {
    const canon = findSpell(itemDoc.name) || findSupplementSpell(itemDoc.name);
    if (canon && Array.isArray(canon.effects) && canon.effects.length > 0) {
      const origin = `Item.${itemDoc._id}`;
      const ids = [];
      for (const ce of canon.effects) {
        const eid = (ce._id && /^[a-zA-Z0-9]{16}$/.test(ce._id)) ? ce._id : generateId();
        const cloned = {
          ...JSON.parse(JSON.stringify(ce)),
          _id: eid,
          origin
        };
        normalizeActiveEffectDoc(cloned, itemDoc.img, origin);
        embeddedEffects.push(cloned);
        ids.push(eid);
      }
      itemDoc.effects = ids;
      anomalies.push(`Restaurados ${ids.length} ActiveEffects canônicos na magia "${itemDoc.name}"`);
      modified = true;
    }
  } else if (effects.length === 0 && embeddedEffects.length === 0) {
    const changes = extractDeterministicBonusChanges(desc);

    if (changes.length > 0) {
      // Preserva prefixo canônico de edição (fld24, db231, rt024, duel01...) em 16 caracteres
      const mPref = String(itemDoc._id || '').match(/^(fld\d{2}|db\d{3}|rt\d{3}|duel\d+)/);
      const effId = mPref
        ? `${mPref[1]}Auto${itemDoc._id.slice(mPref[1].length).padEnd(10, '0').slice(0, Math.max(0, 10 - mPref[1].length))}01`.slice(0, 16)
        : `effAuto${itemDoc._id.slice(0, 7)}01`;
      const effDoc = buildActiveEffect({
        id: effId,
        name: itemDoc.name,
        img: itemDoc.img,
        origin: `Item.${itemDoc._id}`,
        changes,
        transfer: true
      });
      embeddedEffects.push(effDoc);
      itemDoc.effects = [effId];
      anomalies.push(`Auto-configurado ActiveEffect BaseEffect com ${changes.length} modificadores`);
      modified = true;
    }
  }

  // C. Normalização BaseEffect e chaves canônicas nos efeitos existentes
  for (const eff of embeddedEffects) {
    if (created || (eff._id && eff._id.startsWith('effAuto')) || !isVerifiedIconPath(eff.img) || (eff.changes || []).some(c => /^system\.skills\./.test(c.key))) {
      const resEff = normalizeActiveEffectDoc(eff, itemDoc.img, `Item.${itemDoc._id}`);
      if (resEff.modified) {
        anomalies.push(...resEff.anomalies);
        modified = true;
      }
    }
  }

  // D. Classificação canônica magia × poder (openspec/changes/enforce-spec-conformance-gates)
  //    Um `poder` cujo nome é magia canônica do Tormenta20 é reconvertido para `magia`
  //    com o schema de SpellData preenchido a partir do índice do sistema.
  if (itemDoc.type === 'poder' && isCanonicalSpell(itemDoc.name)) {
    const canon = canonicalSpellFields(itemDoc.name);
    const sys = itemDoc.system || (itemDoc.system = {});
    itemDoc.type = 'magia';
    if (!Number.isInteger(Number(sys.circulo)) || Number(sys.circulo) < 1) sys.circulo = canon.circulo;
    if (!['arc', 'div', 'uni'].includes(String(sys.tipo))) sys.tipo = canon.tipo;
    if (!['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(String(sys.escola))) sys.escola = canon.escola;
    if (!sys.alcance) sys.alcance = canon.alcance;
    if (!sys.alvo) sys.alvo = canon.alvo;
    if (!sys.area) sys.area = canon.area;
    if (!sys.duracao || typeof sys.duracao !== 'object') sys.duracao = canon.duracao;
    if (!sys.resistencia || typeof sys.resistencia !== 'object') {
      sys.resistencia = {
        pericia: canon.resistenciaPericia || '',
        atributo: canon.resistenciaAtributo || '',
        bonus: 0,
        txt: canon.resistencia || ''
      };
    }
    if (!Array.isArray(sys.aprimoramentos)) sys.aprimoramentos = [];
    if (sys.preparada === undefined) sys.preparada = true;
    if ((!Array.isArray(sys.rolls) || sys.rolls.length === 0) && Array.isArray(canon.rolls)) {
      sys.rolls = canon.rolls.filter((r) => r.type === 'dano').map((r, i) => ({
        name: r.name || 'Dano',
        key: `dano${i}`,
        type: 'dano',
        parts: r.parts,
        versatil: '',
        adaptavel: ''
      }));
    }
    anomalies.push(`Classificação corrigida: "${itemDoc.name}" era poder e é magia canônica (${canon.circulo}º círculo/${canon.escola})`);
    modified = true;
  }

  return { itemDoc, embeddedEffects, modified, anomalies };
}

function hookValidateAndRemediateJournal(journalDoc, pages = []) {
  let modified = false;
  const anomalies = [];

  if (journalDoc.ownership?.default !== -1) {
    journalDoc.ownership = journalDoc.ownership || {};
    journalDoc.ownership.default = -1;
    anomalies.push('Ownership default corrigido para -1 (herança)');
    modified = true;
  }

  for (const page of pages) {
    if (page.ownership?.default !== -1) {
      page.ownership = page.ownership || {};
      page.ownership.default = -1;
      modified = true;
    }
  }

  return { journalDoc, pages, modified, anomalies };
}

function hookValidateAndRemediateTable(tableDoc, results = [], isHierarchical = false) {
  let modified = false;
  const anomalies = [];

  if (isHierarchical && (!tableDoc.img || !isVerifiedIconPath(tableDoc.img))) {
    const fixedTImg = repairBrokenIconPath(tableDoc.img, { name: tableDoc.name, type: 'equipamento' });
    if (fixedTImg !== tableDoc.img) {
      tableDoc.img = fixedTImg;
      anomalies.push(`Ícone da tabela reparado: ${fixedTImg}`);
      modified = true;
    }
  }

  for (const res of results) {
    if (!res.name || res.name.trim() === '') {
      res.name = (res.text || 'Resultado').slice(0, 30);
      anomalies.push(`Resultado de tabela com nome preenchido: "${res.name}"`);
      modified = true;
    }
    if (isHierarchical && res.img && !isVerifiedIconPath(res.img)) {
      const fixedRImg = repairBrokenIconPath(res.img, { name: res.name || tableDoc.name, type: 'poder' });
      if (fixedRImg !== res.img) {
        res.img = fixedRImg;
        anomalies.push(`Ícone de resultado "${res.name}" reparado: ${fixedRImg}`);
        modified = true;
      }
    }
  }

  return { tableDoc, results, modified, anomalies };
}

function hookValidateAndRemediateMacro(macroDoc) {
  let modified = false;
  const anomalies = [];

  if (!macroDoc.type) {
    macroDoc.type = 'script';
    modified = true;
  }
  if (!macroDoc.img || macroDoc.img.includes('mystery-man') || !isVerifiedIconPath(macroDoc.img)) {
    const fixedMImg = repairBrokenIconPath(macroDoc.img, { name: macroDoc.name, type: 'macro' });
    if (fixedMImg !== macroDoc.img) {
      macroDoc.img = fixedMImg;
      anomalies.push(`Ícone de macro resolvido para ${fixedMImg}`);
      modified = true;
    }
  }

  return { macroDoc, modified, anomalies };
}

/**
 * 2. EXECUÇÃO DO LOOP AVRL ITERATIVO COM AUTO-REMEDIAÇÃO
 */
async function runAvrlIteration(iterNum, options = {}) {
  const { fix = true } = options;
  console.log(`\n================================================================================`);
  console.log(`🔄 ITERAÇÃO AVRL #${iterNum} (Auditoria, Validação e Auto-Correção)`);
  console.log(`================================================================================`);

  let iterationErrors = 0;
  let iterationFixes = 0;

  // A. Auditoria Estrutural Dinâmica dos Packs declarados em module.json
  const packs = discoverPacksFromModuleJson(ROOT_DIR);
  for (const packDef of packs) {
    const pack = packDef.name;
    const packPath = packDef.absPath;
    if (!fs.existsSync(packPath)) continue;

    const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
    await db.open();

    const folders = new Set();
    const docKeys = [];
    const rootDocsById = new Map();
    const actorItemsByKey = new Map();
    const subDocEntries = [];

    for await (const [key, val] of db.iterator()) {
      if (key.startsWith('!folders!')) {
        folders.add(val._id || key.split('!').pop());
        if (val._stats && val._stats.lastModifiedBy && !/^[a-zA-Z0-9]{16}$/.test(val._stats.lastModifiedBy)) {
          if (fix) {
            val._stats.lastModifiedBy = 'kL8nfmJOQTqjeU2x';
            await db.put(key, val);
            iterationFixes++;
            console.log(`  ➔ [${pack}] Pasta "${val.name}" [${val._id}] corrigido _stats.lastModifiedBy para ID canônico.`);
          } else {
            iterationErrors++;
          }
        }
      } else if (key.includes('.')) {
        subDocEntries.push({ key, val });
        if (key.startsWith('!actors.items!')) {
          const idChain = key.split('!')[2];
          actorItemsByKey.set(idChain, val);
        }
      } else {
        const rootId = val?._id || key.split('!').pop();
        rootDocsById.set(rootId, val);
        docKeys.push({ key, val });
      }
    }

    // Limpeza global de subdocumentos órfãos (sem pai ou ausentes do array de IDs do pai)
    for (const { key, val } of subDocEntries) {
      const parts = key.split('!');
      const ns = parts[1];
      const chain = (parts[2] || '').split('.');
      const parentId = chain[0];
      const subId = chain[1];
      const effId = chain[2];
      const parent = rootDocsById.get(parentId);
      let isOrphan = !parent;
      if (!isOrphan) {
        if (ns === 'actors.items' && Array.isArray(parent.items) && parent.items.every(x => typeof x === 'string') && !parent.items.includes(subId)) {
          isOrphan = true;
        } else if (ns === 'actors.items.effects') {
          const parentItem = actorItemsByKey.get(`${parentId}.${subId}`);
          if (!parentItem) {
            isOrphan = true;
          } else if (Array.isArray(parentItem.effects) && parentItem.effects.every(x => typeof x === 'string') && !parentItem.effects.includes(effId)) {
            isOrphan = true;
          }
        } else if (ns === 'actors.effects' && Array.isArray(parent.effects) && parent.effects.every(x => typeof x === 'string') && !parent.effects.includes(subId)) {
          isOrphan = true;
        } else if (ns === 'items.effects' && Array.isArray(parent.effects) && parent.effects.every(x => typeof x === 'string') && !parent.effects.includes(subId)) {
          isOrphan = true;
        } else if (ns === 'tables.results' && Array.isArray(parent.results) && parent.results.every(x => typeof x === 'string') && !parent.results.includes(subId)) {
          isOrphan = true;
        } else if (ns === 'journal.pages' && Array.isArray(parent.pages) && parent.pages.every(x => typeof x === 'string') && !parent.pages.includes(subId)) {
          isOrphan = true;
        }
      }
      if (isOrphan) {
        if (fix) {
          await db.del(key);
          iterationFixes++;
          console.log(`  ➔ [${pack}] Expurgado subdocumento órfão "${val?.name || subId}" [${key}].`);
        } else {
          iterationErrors++;
        }
      }
    }

    for (const { key, val } of docKeys) {
      if (!val || typeof val !== 'object') {
        console.error(`  ❌ [${pack}] Valor inválido para chave: ${key}`);
        iterationErrors++;
        continue;
      }

      // Validação e auto-reparo de _stats.lastModifiedBy (DocumentIdField de 16 caracteres)
      if (val._stats && val._stats.lastModifiedBy && !/^[a-zA-Z0-9]{16}$/.test(val._stats.lastModifiedBy)) {
        if (fix) {
          val._stats.lastModifiedBy = 'kL8nfmJOQTqjeU2x';
          await db.put(key, val);
          iterationFixes++;
          console.log(`  ➔ [${pack}] Doc "${val.name || key}" corrigido _stats.lastModifiedBy para ID canônico.`);
        } else {
          iterationErrors++;
        }
      }

      // Validação de Folder Órfã
      if (val.folder && !folders.has(val.folder)) {
        console.warn(`  ⚠️ [${pack}] Documento "${val.name}" [${val._id}] com pasta órfã: ${val.folder}`);
        if (fix) {
          val.folder = null;
          await db.put(key, val);
          iterationFixes++;
          console.log(`    ➔ Auto-corrigido: pasta definida para null.`);
        } else {
          iterationErrors++;
        }
      }

      // Remediação em Packs de Atores (Ameacas_T20 ou packs hierárquicos *-ameacas)
      if (packDef.type === 'Actor' && key.startsWith('!actors!') && !key.includes('.items')) {
        const subDocs = [];
        for await (const [, v] of db.iterator({ gte: `!actors.items!${val._id}.`, lte: `!actors.items!${val._id}.\uffff` })) {
          subDocs.push(v);
        }

        const res = hookValidateAndRemediateActor(val, subDocs, !packDef.isLegacyRoot);
        if (res.modified && fix) {
          await db.put(key, res.actorDoc);
          for (const sd of res.embeddedDocs) {
            await db.put(`!actors.items!${val._id}.${sd._id}`, sd);
          }
          for (const ex of (res.extractedItemEffects || [])) {
            await db.put(`!actors.items.effects!${val._id}.${ex.itemId}.${ex.eff._id}`, ex.eff);
          }
          iterationFixes += res.anomalies.length;
          console.log(`  ➔ Ator "${val.name}" auto-remediado (${res.anomalies.join('; ')}).`);
        }

        // Normalizar efeitos embutidos do ator e dos itens do ator (BaseEffect + keys canônicas + ícones)
        if (isCreatedActor(val) || !packDef.isLegacyRoot) {
          for await (const [effKey, effDoc] of db.iterator({ gte: `!actors.items.effects!${val._id}.`, lte: `!actors.items.effects!${val._id}.\uffff` })) {
            const resEff = normalizeActiveEffectDoc(effDoc, val.img, `Actor.${val._id}`);
            if (resEff.modified && fix) {
              await db.put(effKey, resEff.eff);
              iterationFixes += resEff.anomalies.length || 1;
              if (resEff.anomalies.length) console.log(`  ➔ Efeito em "${val.name}" auto-remediado (${resEff.anomalies.join('; ')}).`);
            }
          }
          for await (const [effKey, effDoc] of db.iterator({ gte: `!actors.effects!${val._id}.`, lte: `!actors.effects!${val._id}.\uffff` })) {
            const resEff = normalizeActiveEffectDoc(effDoc, val.img, `Actor.${val._id}`);
            if (resEff.modified && fix) {
              await db.put(effKey, resEff.eff);
              iterationFixes += resEff.anomalies.length || 1;
              if (resEff.anomalies.length) console.log(`  ➔ Efeito direto em "${val.name}" auto-remediado (${resEff.anomalies.join('; ')}).`);
            }
          }
        }
      }

      // Remediação em Packs de Itens (Itens_T20 ou packs hierárquicos *-armas/equipamentos/poderes/magias/etc.)
      if (packDef.type === 'Item' && key.startsWith('!items!') && !key.includes('.effects')) {
        const subEffs = [];
        const effKeysToFix = [];
        const createdItem = isCreatedItem(val);
        for await (const [effKey, v] of db.iterator({ gte: `!items.effects!${val._id}.`, lte: `!items.effects!${val._id}.\uffff` })) {
          // Migrar effAuto de 17 chars ou IDs de itens criados com caracteres fora de [a-zA-Z0-9]{16}
          if (v && v._id && ((v._id.startsWith('effAuto') && v._id.length !== 16) || (createdItem && !/^[a-zA-Z0-9]{16}$/.test(v._id)))) {
            effKeysToFix.push({ oldKey: effKey, eff: v });
          } else {
            subEffs.push(v);
          }
        }

        if (effKeysToFix.length > 0 && fix) {
          for (const { oldKey, eff } of effKeysToFix) {
            const newId = eff._id.startsWith('effAuto')
              ? `effAuto${val._id.slice(0, 7)}01`
              : toValidAlnum16Id(eff._id);
            await db.del(oldKey);
            const oldId = eff._id;
            eff._id = newId;
            if (Array.isArray(val.effects)) {
              val.effects = val.effects.map(id => (id === oldId ? newId : id));
            }
            subEffs.push(eff);
            await db.put(`!items.effects!${val._id}.${newId}`, eff);
            await db.put(key, val);
            iterationFixes++;
            console.log(`  ➔ [${pack}] Migrado ID de efeito "${oldId}" -> "${newId}" em "${val.name}".`);
          }
        }

        const res = hookValidateAndRemediateItem(val, subEffs);
        if (res.modified && fix) {
          await db.put(key, res.itemDoc);
          for (const eff of res.embeddedEffects) {
            await db.put(`!items.effects!${val._id}.${eff._id}`, eff);
          }
          iterationFixes += res.anomalies.length;
          console.log(`  ➔ Item "${val.name}" auto-remediado (${res.anomalies.join('; ')}).`);
        }
      }

      // Remediação em Packs de Diários
      if (packDef.type === 'JournalEntry' && key.startsWith('!journal!') && !key.includes('.pages')) {
        const pages = [];
        for await (const [, v] of db.iterator({ gte: `!journal.pages!${val._id}.`, lte: `!journal.pages!${val._id}.\uffff` })) {
          pages.push(v);
        }
        const res = hookValidateAndRemediateJournal(val, pages);
        if (res.modified && fix) {
          await db.put(key, res.journalDoc);
          for (const p of res.pages) {
            await db.put(`!journal.pages!${val._id}.${p._id}`, p);
          }
          iterationFixes++;
        }
      }

      // Remediação em Packs de Tabelas
      if (packDef.type === 'RollTable' && key.startsWith('!tables!') && !key.includes('.results')) {
        const results = [];
        for await (const [, v] of db.iterator({ gte: `!tables.results!${val._id}.`, lte: `!tables.results!${val._id}.\uffff` })) {
          results.push(v);
        }
        const res = hookValidateAndRemediateTable(val, results, !packDef.isLegacyRoot);
        if (res.modified && fix) {
          await db.put(key, res.tableDoc);
          for (const r of res.results) {
            await db.put(`!tables.results!${val._id}.${r._id}`, r);
          }
          iterationFixes += res.anomalies.length;
        }
      }

      // Remediação em Packs de Macros
      if (packDef.type === 'Macro' && key.startsWith('!macros!')) {
        const res = hookValidateAndRemediateMacro(val);
        if (res.modified && fix) {
          await db.put(key, res.macroDoc);
          iterationFixes += res.anomalies.length;
        }
      }
    }

    await db.close();
  }

  return { iterationErrors, iterationFixes };
}

/**
 * 3. EXECUTOR PRINCIPAL DO LOOP COM MULTI-RETRY
 */
async function runAvrlLoop(options = {}) {
  const maxRetries = options.maxRetries || 5;
  const fix = options.fix !== false;

  console.log('================================================================================');
  console.log(`🛡️  INICIANDO PIPELINE AVRL (LOOP MULTI-ITERAÇÃO ATÉ CONVERGÊNCIA 100%)`);
  console.log(`   Configuração: maxRetries=${maxRetries}, autoFix=${fix}`);
  console.log('================================================================================');

  let converged = false;
  let finalIteration = 0;

  for (let i = 1; i <= maxRetries; i++) {
    finalIteration = i;
    const { iterationErrors, iterationFixes } = await runAvrlIteration(i, { fix });

    console.log(`\nResumo da Iteração #${i}:`);
    console.log(`  • Erros encontrados: ${iterationErrors}`);
    console.log(`  • Correções aplicadas: ${iterationFixes}`);

    if (iterationErrors === 0 && iterationFixes === 0) {
      converged = true;
      console.log(`\n🎉 CONVERGÊNCIA ATINGIDA na Iteração #${i}! Todos os documentos estão 100% íntegros e canônicos!`);
      break;
    }

    if (i < maxRetries && iterationFixes > 0) {
      console.log(`\nRepetindo ciclo AVRL para validar e certificar as correções aplicadas...`);
    }
  }

  if (!converged) {
    console.warn(`\n⚠️ Limite de ${maxRetries} iterações atingido sem convergência total.`);
    return false;
  }

  console.log('\n================================================================================');
  console.log(`✅ PIPELINE AVRL CONCLUÍDO COM SUCESSO ABSOLUTO (Iterações: ${finalIteration}/${maxRetries})`);
  console.log('================================================================================\n');
  return true;
}

if (require.main === module) {
  runAvrlLoop().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(err => {
    console.error('❌ Falha fatal no pipeline AVRL:', err);
    process.exit(1);
  });
}

module.exports = {
  runAvrlLoop,
  runAvrlIteration,
  PUB_ALIASES,
  MONITORED_CDS,
  MONITORED_EQUIPAMENTOS,
  STRICT_ACTOR_IDS,
  hookValidateAndRemediateActor,
  hookValidateAndRemediateItem,
  hookValidateAndRemediateJournal,
  hookValidateAndRemediateTable,
  hookValidateAndRemediateMacro
};
