#!/usr/bin/env node
/**
 * Correção em lote dos campos fora de contrato nos packs publicados
 * (`scripts/fix-legacy-fields.js`)
 *
 * Espelha o diagnóstico de `scripts/audit-legacy-fields.js` e grava a correção no pack LevelDB:
 *
 *   dano      → segunda+ parte de `rolls[type=dano]` com atributo solto passa a `padrao`
 *               (o `rollDamage` do sistema troca por `@for`/`@des` conforme proposito/acuidade).
 *   role      → `padrao`→`''`, `lacaio`→`lackey`, `especial`→`special`; valores de outro sistema
 *               (`striker`, `boss`, `bando`, `monstro`…) viram `''` e o original fica em
 *               `flags.auditoriaRole` para não perder informação.
 *   atributos → raças com `atributosDinamicos.value` vazio e descrição de escolha recebem o pool
 *               de atributos compatível com o texto ("+1 em três atributos", "exceto Força"…).
 *
 * Uso:
 *   node scripts/fix-legacy-fields.js                # simula (dry-run)
 *   node scripts/fix-legacy-fields.js --apply        # grava
 *   node scripts/fix-legacy-fields.js --apply --only=dano,role
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const PACKS_DIR = path.join(ROOT, 'packs');

const ATRIBUTOS = ['for', 'des', 'con', 'int', 'sab', 'car'];
const TERMOS_ATRIBUTO = new Set(['for', 'des', 'con', 'int', 'sab', 'car', 'luta', 'pont']);
const ROLE_MAP = { padrao: '', lacaio: 'lackey', especial: 'special' };
const ROLE_VALIDO = new Set(['', 'solo', 'lackey', 'special']);

// Pool por raça, decidido a partir da própria descrição do documento.
const POOL_POR_RAÇA = {
  Naidora: ATRIBUTOS,
  Kender: ATRIBUTOS,
  Vampiro: ATRIBUTOS.filter((a) => a !== 'con'),
  Danim: ATRIBUTOS.filter((a) => a !== 'for')
};

function packsDe(dir, saida = []) {
  let entradas;
  try {
    entradas = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return saida;
  }
  if (entradas.some((e) => e.name === 'CURRENT')) {
    saida.push(dir);
    return saida;
  }
  for (const e of entradas) if (e.isDirectory()) packsDe(path.join(dir, e.name), saida);
  return saida;
}

/** Reescreve as partes do dano trocando atributo solto pelo termo especial `padrao`. */
function corrigirDano(item) {
  const rolls = item?.system?.rolls;
  if (!Array.isArray(rolls)) return false;
  let mudou = false;
  for (const roll of rolls) {
    if (!roll || roll.type !== 'dano' || !Array.isArray(roll.parts)) continue;
    roll.parts.forEach((parte, i) => {
      if (!Array.isArray(parte)) return;
      const termo = String(parte[0] ?? '').trim();
      if (!TERMOS_ATRIBUTO.has(termo)) return;
      if (i === 0 && !['for', 'des', 'luta', 'pont'].includes(termo)) return;
      parte[0] = 'padrao';
      mudou = true;
    });
  }
  return mudou;
}

/** Fórmula aceitável para o parser do Foundry: dados, números, atributos e operadores. */
const FORMULA_OK = /^[\s0-9dD+\-*/%().@a-zA-Z_]*$/;

function pareceFormula(texto) {
  const t = String(texto || '').trim();
  if (!t) return true;
  if (!FORMULA_OK.test(t)) return false;
  // frase em português costuma ter espaço entre palavras — fórmula válida não tem duas palavras
  const palavras = t.split(/\s+/).filter(Boolean);
  if (palavras.length > 1 && !/[+\-*/%]/.test(t)) return false;
  return true;
}

/**
 * Roll do tipo `formula` com frase no lugar da fórmula quebra o parser de rolagem do Foundry
 * ("Expected ... but C found"). O texto é preservado em `chatFlavor` e a parte é limpa.
 */
function corrigirFormula(item) {
  const rolls = item?.system?.rolls;
  if (!Array.isArray(rolls)) return false;
  let mudou = false;
  for (const roll of rolls) {
    if (!roll || roll.type !== 'formula' || !Array.isArray(roll.parts)) continue;
    for (const parte of roll.parts) {
      if (!Array.isArray(parte)) continue;
      const texto = String(parte[0] ?? '').trim();
      if (!texto || pareceFormula(texto)) continue;
      parte[0] = '';
      const flavor = String(item.system.chatFlavor || '');
      if (!flavor.includes(texto)) {
        item.system.chatFlavor = `${flavor}${flavor ? ' ' : ''}<p><em>${texto}</em></p>`;
      }
      mudou = true;
    }
  }
  return mudou;
}

function corrigirRole(ator) {
  const role = ator?.system?.detalhes?.role;
  if (role === undefined || ROLE_VALIDO.has(String(role))) return false;
  const bruto = String(role);
  const novo = Object.prototype.hasOwnProperty.call(ROLE_MAP, bruto) ? ROLE_MAP[bruto] : '';
  ator.system.detalhes.role = novo;
  ator.flags = ator.flags || {};
  ator.flags.auditoriaRole = { ...(ator.flags.auditoriaRole || {}), original: bruto };
  return true;
}

function corrigirAtributosDinamicos(item) {
  const ad = item?.system?.atributosDinamicos;
  if (item?.type !== 'race' || !ad) return false;
  if (!Array.isArray(ad.value) || ad.value.length > 0) return false;
  const pool = POOL_POR_RAÇA[item.name];
  if (!pool) return false;
  ad.value = [...pool];
  return true;
}

async function processarPack(dir, opcoes) {
  const rel = path.relative(ROOT, dir).replace(/\\/g, '/');
  const db = new ClassicLevel(dir, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  const mudancas = [];
  const escritas = [];
  for await (const [key, doc] of db.iterator()) {
    if (!doc || typeof doc !== 'object') continue;
    let mudou = false;
    const marcas = [];
    // Itens embutidos em atores vivem em `!actors.items!<ator>.<item>` — a primeira versão
    // só olhava `!items!` e deixou passar armas de NPC (Alabarda, Garras…).
    if (key.startsWith('!items!') || key.startsWith('!actors.items!')) {
      if (opcoes.dano && corrigirDano(doc)) {
        mudou = true;
        marcas.push('dano');
      }
      if (opcoes.formula && corrigirFormula(doc)) {
        mudou = true;
        marcas.push('formula');
      }
      if (opcoes.atributos && corrigirAtributosDinamicos(doc)) {
        mudou = true;
        marcas.push('atributos');
      }
    } else if (key.startsWith('!actors!')) {
      // actors.items.* não passam por aqui: só o documento do ator interessa para role
      if (opcoes.role && key.split('!')[1] === 'actors' && corrigirRole(doc)) {
        mudou = true;
        marcas.push('role');
      }
    }
    if (mudou) {
      escritas.push([key, doc]);
      mudancas.push({ pack: rel, nome: doc.name, marcas });
    }
  }
  if (opcoes.apply) for (const [key, doc] of escritas) await db.put(key, doc);
  await db.close();
  return mudancas;
}

async function main() {
  const argv = process.argv.slice(2);
  const opcoes = {
    apply: argv.includes('--apply'),
    dano: true,
    role: true,
    atributos: true,
    formula: true
  };
  const only = argv.find((a) => a.startsWith('--only='));
  if (only) {
    const alvos = only.split('=')[1].split(',').map((s) => s.trim());
    opcoes.dano = alvos.includes('dano');
    opcoes.role = alvos.includes('role');
    opcoes.atributos = alvos.includes('atributos');
    opcoes.formula = alvos.includes('formula');
  }

  console.log(`modo: ${opcoes.apply ? 'APLICAR' : 'simular (dry-run)'} | dano=${opcoes.dano} role=${opcoes.role} atributos=${opcoes.atributos}`);
  const packs = packsDe(PACKS_DIR).sort();
  const todas = [];
  for (const dir of packs) {
    const mudancas = await processarPack(dir, opcoes);
    todas.push(...mudancas);
  }

  const porTipo = {};
  for (const m of todas) for (const marca of m.marcas) porTipo[marca] = (porTipo[marca] || 0) + 1;
  const porPack = {};
  for (const m of todas) porPack[m.pack] = (porPack[m.pack] || 0) + 1;

  console.log('='.repeat(78));
  console.log(`documentos corrigidos: ${todas.length}`, porTipo);
  for (const [pack, n] of Object.entries(porPack)) console.log(`  ${pack}: ${n}`);
  if (!opcoes.apply) console.log('\n(dry-run: nada foi gravado; use --apply)');
}

main().catch((e) => {
  console.error('falha na correção:', e);
  process.exit(1);
});
