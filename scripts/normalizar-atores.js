#!/usr/bin/env node
/**
 * Normaliza ATOR para o contrato do projeto, sem reescrever conteúdo:
 *
 *  - `pericias` — reconstrói as 34 perícias com `buildSkills(nd, atributos, treinadas)`, preservando
 *    o valor de ficha das que o documento marca como treinadas. Antes, 179 atores da RT20 tinham
 *    12/34 e o micro-loop recusava a promoção (`SKILLS_INCOMPLETE`).
 *  - `token` e `img` — só troca quando o mapa tem correspondência **específica** (nome conhecido).
 *    O fallback do resolvedor (lynel para qualquer criatura, colosso para qualquer ameaça) não é
 *    usado: trocar a arte de um cavaleiro humano por um lynel seria mentir sobre a ficha.
 *
 * Uso:
 *   node scripts/normalizar-atores.js --material RT20-005 [--apply] [--skills|--token|--icone]
 *   node scripts/normalizar-atores.js --todos [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { buildSkills } = require('./create-entry');
const { resolveToken, resolveIcon, normalize, isVerifiedIconPath, THREAT_MAP, TOKEN_2MTT_MAP } = require('./icon-resolver');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const TOKENS_DIR = path.join(ROOT, 'assets', 'tokens');

/** Perícias treinadas do documento no formato que `buildSkills` espera (chave → valor de ficha). */
function treinadasDe(ator) {
  const treinadas = {};
  for (const [chave, valor] of Object.entries(ator.system?.pericias || {})) {
    if (!valor || typeof valor !== 'object') continue;
    if (valor.treinado) treinadas[chave] = Number(valor.value) || 0;
  }
  return treinadas;
}

/**
 * Devolve `pericias` normalizadas, ou `null` quando já estão completas.
 * Puro — testável sem tocar em pack.
 */
function periciasNormalizadas(ator, todasChaves = 34) {
  const atuais = ator.system?.pericias || {};
  const quantidade = Object.keys(atuais).length;
  if (quantidade >= todasChaves) return null;
  const atributos = {};
  for (const [k, v] of Object.entries(ator.system?.atributos || {})) {
    atributos[k] = Number(v?.value ?? v ?? 0) || 0;
  }
  const nd = Number(ator.system?.attributes?.nd ?? ator.system?.nd ?? 1) || 1;
  return buildSkills(nd, atributos, treinadasDe(ator));
}

/** Token 2MTT específico para o nome, ou `null` (nunca o fallback genérico). */
function tokenEspecifico(nome) {
  const n = normalize(nome || '');
  if (!n || !TOKEN_2MTT_MAP[n]) return null;
  const caminho = resolveToken({ name: nome });
  const arquivo = caminho.replace('modules/compendios-para-t20/', '');
  if (!fs.existsSync(path.join(ROOT, arquivo))) return null;
  return caminho;
}

/**
 * O documento já está com arte específica (não-placeholder) em `img` **e** no token?
 * Puro — é o predicado que decide se ainda há dívida de arte a declarar.
 */
function arteAplicada(ator) {
  const img = String(ator.img || '');
  const tok = String(ator.prototypeToken?.texture?.src || '');
  const imgOk = Boolean(img) && !/mystery-man|placeholder/i.test(img);
  const tokOk = Boolean(tok) && /assets\/tokens\/.*\.png$/.test(tok) && !tok.includes('mystery-man');
  return imgOk && tokOk;
}

/** Ícone de ameaça específico para o nome, ou `null`. */
function iconeEspecifico(nome) {
  const n = normalize(nome || '');
  if (!n || !THREAT_MAP[n]) return null;
  const caminho = resolveIcon({ name: nome, type: 'npc' });
  return isVerifiedIconPath(caminho) ? caminho : null;
}

function packsDeAtores(argv) {
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const i = argv.indexOf('--material');
  const material = i > -1 ? argv[i + 1] : null;
  return (mod.packs || []).filter((p) => {
    if (p.type !== 'Actor') return false;
    if (!material) return true;
    const prefixo = material.toLowerCase();
    return p.name === prefixo || p.name.startsWith(`${prefixo}-`);
  });
}

async function normalizarPack(pack, opcoes) {
  const db = new ClassicLevel(path.join(ROOT, pack.path), { valueEncoding: 'json' });
  await db.open();
  const resultado = { pericias: 0, tokens: 0, icones: 0, semArte: 0, arteDeclarada: 0 };
  try {
    const docs = [];
    for await (const [chave, valor] of db.iterator({ gte: '!actors!', lte: '!actors!\uffff' })) {
      if (String(chave).slice('!actors!'.length).includes('.')) continue;
      docs.push([chave, valor]);
    }
    for (const [chave, ator] of docs) {
      if (ator.type !== 'npc') continue;
      let mudou = false;

      if (opcoes.skills) {
        const pericias = periciasNormalizadas(ator);
        if (pericias) {
          ator.system.pericias = pericias;
          resultado.pericias++;
          mudou = true;
        }
      }

      if (opcoes.token) {
        const atual = String(ator.prototypeToken?.texture?.src || '');
        const especifico = tokenEspecifico(ator.name);
        if (especifico && especifico !== atual) {
          ator.prototypeToken = ator.prototypeToken || {};
          ator.prototypeToken.texture = { ...(ator.prototypeToken.texture || {}), src: especifico };
          resultado.tokens++;
          mudou = true;
        } else if (!especifico && !/assets\/tokens\/.*\.png$/.test(atual)) {
          resultado.semArte++;
        }
      }

      if (opcoes.icone) {
        const atual = String(ator.img || '');
        const especifico = iconeEspecifico(ator.name);
        if (especifico && especifico !== atual) {
          ator.img = especifico;
          resultado.icones++;
          mudou = true;
        }
      }

      // Dívida de arte declarada **depois** de aplicar o que existe: o documento só assume a
      // pendência quando continua sem arte específica. Antes a marca era decidida pelo mapa, então
      // ator com arte disponível e ainda não aplicada ficava sem marca e travava o loop como se a
      // culpa fosse da fonte. O gate trata a marca como aviso rastreável (mesmo espírito do
      // `mode: debt` da biografia), não como divergência silenciosa.
      if (!arteAplicada(ator)) {
        const temArteNoAcervo = Boolean(tokenEspecifico(ator.name)) || Boolean(iconeEspecifico(ator.name));
        const jaDeclarada = Boolean(ator.flags?.compendios?.arte_pendente);
        if (!temArteNoAcervo && !jaDeclarada) {
          ator.flags = ator.flags || {};
          ator.flags.compendios = ator.flags.compendios || {};
          ator.flags.compendios.arte_pendente = {
            motivo: 'sem arte 2-Minute Tabletop específica no acervo',
            desde: new Date().toISOString()
          };
          resultado.arteDeclarada++;
          mudou = true;
        }
      } else if (ator.flags?.compendios?.arte_pendente) {
        // Ganhou arte específica: a dívida deixa de existir e a marca sai do documento.
        delete ator.flags.compendios.arte_pendente;
        if (!Object.keys(ator.flags.compendios).length) delete ator.flags.compendios;
        resultado.arteDeclarada++;
        mudou = true;
      }

      if (mudou && opcoes.apply) await db.put(chave, ator);
    }
  } finally {
    await db.close();
  }
  return { pack: pack.name, ...resultado };
}

async function main() {
  const argv = process.argv.slice(2);
  const alvoTodos = argv.includes('--todos');
  if (!alvoTodos && !argv.includes('--material')) {
    throw new Error('informe --material <ID> ou --todos');
  }
  const opcoes = {
    apply: argv.includes('--apply'),
    // Sem seletor explícito, o normalizador faz o trabalho completo: perícias, token e ícone.
    // Antes o default era só perícias, e a arte disponível nunca era aplicada.
    skills: argv.includes('--skills') || (!argv.includes('--token') && !argv.includes('--icone')),
    token: argv.includes('--token') || (!argv.includes('--skills') && !argv.includes('--icone')),
    icone: argv.includes('--icone') || (!argv.includes('--skills') && !argv.includes('--token'))
  };
  const packs = packsDeAtores(argv);
  const total = { pericias: 0, tokens: 0, icones: 0, semArte: 0, arteDeclarada: 0 };
  for (const pack of packs) {
    const r = await normalizarPack(pack, opcoes);
    for (const k of Object.keys(total)) total[k] += r[k];
    if (r.pericias || r.tokens || r.icones) {
      console.log(
        `${r.pack}: perícias ${r.pericias} · tokens ${r.tokens} · ícones ${r.icones} · arte pendente ${r.arteDeclarada}${opcoes.apply ? '' : ' (dry-run)'}`
      );
    }
  }
  console.log(
    `\ntotal ${opcoes.apply ? 'aplicado' : 'a aplicar'}: perícias ${total.pericias} · tokens ${total.tokens} · ícones ${total.icones} · dívida de arte declarada ${total.arteDeclarada} · sem arte específica ${total.semArte}`
  );
}

if (require.main === module) main();

module.exports = { periciasNormalizadas, treinadasDe, tokenEspecifico, iconeEspecifico, arteAplicada };
