#!/usr/bin/env node
/**
 * Repara rolagens `type: "ataque"` cujo array `parts` quebra `ItemT20.getAttackToHit()` no Foundry VTT
 * (Tormenta20 1.5.015 espera `parts.length >= 2` com `parts[1][0]` sendo chave de perícia válida ou `""`).
 *
 * Uso:
 *   node scripts/reparar-ataque-rolls.js --dry-run
 *   node scripts/reparar-ataque-rolls.js --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const PACKS_DIR = path.join(ROOT, 'packs');

const SKILLS_VALIDAS = new Set([
  '',
  'acro', 'ades', 'atle', 'atua', 'cava', 'conh', 'cura', 'dipl',
  'enga', 'fort', 'furt', 'guer', 'inic', 'inti', 'intu', 'inve',
  'joga', 'ladi', 'luta', 'mist', 'nobr', 'ofic', 'perc', 'pilo',
  'pont', 'refl', 'reli', 'sobr', 'vont',
  'ofi0', 'ofi1', 'ofi2', 'ofi3', 'ofi4', 'ofi5', 'ofi6', 'ofi7', 'ofi8', 'ofi9'
]);

const SKILL_ALIASES = new Map([
  ['pontaria', 'pont'],
  ['ponta', 'pont'],
  ['misticismo', 'mist'],
  ['atletismo', 'atle'],
  ['acrobacia', 'acro'],
  ['furtividade', 'furt'],
  ['iniciativa', 'inic'],
  ['intimidacao', 'inti'],
  ['intimidação', 'inti'],
  ['percepcao', 'perc'],
  ['percepção', 'perc'],
  ['fortitude', 'fort'],
  ['reflexos', 'refl'],
  ['vontade', 'vont']
]);

function normalizeSkillKey(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (SKILLS_VALIDAS.has(s)) return { ok: true, key: s };
  if (SKILL_ALIASES.has(s)) return { ok: true, key: SKILL_ALIASES.get(s) };
  return { ok: false, key: s };
}

function validateAtaqueRoll(roll) {
  if (!roll || roll.type !== 'ataque') return null;
  if (!Array.isArray(roll.parts) || roll.parts.length < 2) {
    return `rolagem "${roll.name || roll.key || 'ataque'}" tem parts com menos de 2 entradas`;
  }
  const p1 = roll.parts[1]?.[0];
  const key = p1 === undefined || p1 === null ? '' : String(p1);
  if (!SKILLS_VALIDAS.has(key)) {
    return `rolagem "${roll.name || roll.key || 'ataque'}" usa perícia inválida "${key}" em parts[1][0]`;
  }
  return null;
}

function normalizePart(part) {
  const arr = Array.isArray(part) ? part : [String(part ?? ''), '', ''];
  return [String(arr[0] ?? ''), String(arr[1] ?? ''), String(arr[2] ?? '')];
}

function normalizeAtaqueRoll(roll) {
  if (!roll || roll.type !== 'ataque') return { changed: false, roll };
  if (validateAtaqueRoll(roll) === null) return { changed: false, roll };

  const rawParts = Array.isArray(roll.parts) ? roll.parts.map(normalizePart) : [];
  let dice = rawParts[0]?.[0] || '1d20';
  let skill = '';
  let bonus = '';

  // Se parts[0][0] trouxe dado + bônus junto (ex.: "1d20+18" ou "1d20-2")
  const diceMatch = dice.match(/^(\d*d\d+)\s*([+-]\s*\d+)$/i);
  if (diceMatch) {
    dice = diceMatch[1];
    bonus = diceMatch[2].replace(/\s+/g, '').replace(/^\+/, '');
  }

  // Se alguém colocou chave de perícia no segundo elemento de parts[0] (ex.: ["1d20", "pont", ""])
  const p0Extra = rawParts[0]?.[1];
  if (p0Extra) {
    const alias0 = normalizeSkillKey(p0Extra);
    if (alias0.ok && alias0.key) skill = alias0.key;
  }

  if (rawParts.length >= 2) {
    const p1Val = rawParts[1][0];
    const p1Skill = normalizeSkillKey(p1Val);
    if (p1Skill.ok) {
      skill = p1Skill.key || skill;
      const p2Val = rawParts[2]?.[0] || '';
      if (p2Val && p2Val !== '0') bonus = p2Val;
      else if (!bonus && p2Val === '0') bonus = '0';
    } else if (/^[+-]?\d+$/.test(String(p1Val).trim())) {
      // Caso clássico: bônus numérico foi gravado no slot da perícia parts[1][0]
      bonus = String(p1Val).trim().replace(/^\+/, '');
    } else {
      const p2Val = rawParts[2]?.[0] || '';
      if (p2Val && /^[+-]?\d+$/.test(p2Val.trim())) bonus = p2Val.trim();
    }
  }

  const normalized = {
    ...roll,
    parts: [
      [dice, '', ''],
      [skill, '', ''],
      [bonus, '', '']
    ]
  };
  return { changed: true, roll: normalized };
}

function findPacks(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (fs.existsSync(path.join(full, 'CURRENT'))) out.push(full);
    else findPacks(full, out);
  }
  return out;
}

async function run({ apply = false } = {}) {
  const packs = findPacks(PACKS_DIR);
  let totalFixed = 0;
  let packsModified = 0;

  for (const packPath of packs) {
    const db = new ClassicLevel(packPath, { valueEncoding: 'json', createIfMissing: false });
    await db.open();
    const updates = [];
    try {
      for await (const [k, v] of db.iterator()) {
        if (!(k.startsWith('!actors.items!') || k.startsWith('!items!'))) continue;
        if (!Array.isArray(v?.system?.rolls)) continue;

        let docChanged = false;
        const nextRolls = v.system.rolls.map((r) => {
          const res = normalizeAtaqueRoll(r);
          if (res.changed) {
            docChanged = true;
            totalFixed++;
            const rel = path.relative(ROOT, packPath).split(path.sep).join('/');
            console.log(`  🔧 ${rel} | ${v.type}:${v.name} -> ${JSON.stringify(r.parts)} => ${JSON.stringify(res.roll.parts)}`);
          }
          return res.roll;
        });

        if (docChanged) {
          updates.push([k, { ...v, system: { ...v.system, rolls: nextRolls } }]);
        }
      }

      if (apply && updates.length > 0) {
        await db.batch(updates.map(([key, value]) => ({ type: 'put', key, value })));
        packsModified++;
      }
    } finally {
      await db.close();
      const lockFile = path.join(packPath, 'LOCK');
      if (fs.existsSync(lockFile)) {
        try { fs.unlinkSync(lockFile); } catch {}
      }
    }
  }

  console.log(`\nResumo (${apply ? 'APPLY' : 'DRY-RUN'}): ${totalFixed} rolagens corrigidas em ${packsModified} packs modificados.`);
  return { totalFixed, packsModified };
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  run({ apply }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = {
  SKILLS_VALIDAS,
  validateAtaqueRoll,
  normalizeAtaqueRoll,
  run
};
