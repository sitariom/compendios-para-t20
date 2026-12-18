#!/usr/bin/env node
/**
 * Extrator de Perigos Complexos (`Actor:hazard`) a partir de `tipografia*.json.gz`,
 * `extracao-layout.json.gz` ou `extracao.json.gz`, gravando em `*-ameacas`.
 *
 * Regras de conformidade (`complete-all-remaining-extractions`):
 *   - Apenas perigos com assinatura explícita `Objetivo <texto>` + `Efeito <texto>` + `ND <valor>`
 *     (excluindo caixas explicativas como `Objetivo.` / `Efeito.` no tutorial).
 *   - Nunca duplica perigos já existentes no pack `*-ameacas`.
 *   - Todo `Actor:hazard` recebe token 2MTT (`.png`), `system.attributes.nd` e
 *     `system.detalhes.{goal,effects,actions}` com rodapé `Fonte: <Livro/Revista>, p. <P>`.
 *
 * Uso:
 *   node scripts/extrair-perigos.js --all                # dry-run em todos os materiais
 *   node scripts/extrair-perigos.js --material PUB-LIVRO-BASICO [--apply]
 *   node scripts/extrair-perigos.js --all --apply
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');

const { buildHazardActor } = require('./create-entry');
const { resolveTargetPack } = require('./catalogo-init');
const { registrarPack, rt20Info } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo', 'materiais');
const MODULE_PATH = path.join(ROOT, 'module.json');

const RE_WATERMARK = /Felipe\s+Sim[õo]es\s+de\s+Almeida(?:\s+\S+@\S+)?/gi;
const RE_OBJETIVO = /^Objetivo\s+(.+)$/i;
const RE_EFEITO = /^Efeito\s+(.+)$/i;
const RE_ACOES_HDR = /^A[çc][õo]es(?:\s+(.*))?$/i;
const RE_ND = /^ND\s*(\d+|1\/[24]|[½¼])$/i;
const RE_ACAO_ITEM = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][^\n()]{2,55}\s*\([^)]*(?:CD\s*\d+|Atletismo|Acrobacia|Misticismo|Ladinagem|Sobreviv[êe]ncia|Percep[çc][ãa]o|Cavalgar|Pilotagem|Vontade|Fortitude|Reflexos|Religi[ãa]o|Diplomacia|Intimida[çc][ãa]o|Engana[çc][ãa]o|Guerra|Cura|Conhecimento|Of[íi]cio|Luta|Pontaria|Iniciativa|Adestramento|Furtividade|Atua[çc][ãa]o|Intui[çc][ãa]o|Investiga[çc][ãa]o|Jogatina|Nobreza)[^)]*\)/i;

const RE_IGNORE_HEADER = /^(?:Perigos?\s+Complexos?|Cap[íi]tulo|Amea[çc]as|Ap[êe]ndice|Aventura|Cena\s+\d|Parte\s+\d|C\s+A\s+V\s+E\s+R\s+N\s+A|D\s+I\s+C\s+A\s+S|Tormenta\s*20|A\s+Lenda\s+de\s+Ghanor)$/i;
const RE_STOP_BLOCK = /^(?:Humanoide|Monstro|Animal|Construto|Morto-vivo|Esp[ií]rito|Elemental)\s+(?:Min[úu]scul|Pequen|M[ée]di|Grande|Enorme|Colossal|\()|^(?:Cap[íi]tulo\s+\d+|Ap[êe]ndice\b|Tabela\s+\d)/i;

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\(perigo complexo[^)]*\)/gi, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function juntarLinhas(linhas) {
  let out = '';
  for (const raw of linhas) {
    const l = String(raw || '').trim();
    if (!l) continue;
    if (!out) { out = l; continue; }
    if (/[a-záéíóúâêôãõç]-$/i.test(out) && /^[a-záéíóúâêôãõç]/i.test(l)) {
      out = out.slice(0, -1) + l;
    } else {
      out += ' ' + l;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function carregarPaginasPerigos(materialId) {
  const dir = path.join(MATERIAIS_DIR, materialId);
  const tip = ['tipografia.json.gz', 'tipografia-t20.json.gz']
    .map((f) => path.join(dir, f))
    .find((p) => fs.existsSync(p));
  if (tip) {
    const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(tip)).toString('utf8'));
    return (d.paginas || []).map((p) => {
      const linhas = p.linhas || [];
      const out = [];
      for (let i = 0; i < linhas.length; i++) {
        const l = linhas[i];
        const t = String(l.txt || '').trim();
        if (!t) continue;
        // Junta títulos de perigos quebrados em 2-3 linhas com mesma fonte, cor e tamanho >= 12
        if (l.sz >= 12 && !RE_ND.test(t) && !/^(?:Objetivo|Efeito|A[çc][õo]es|Tabela)\b/i.test(t) && t.length <= 40) {
          const grp = [t];
          while (
            i + 1 < linhas.length &&
            Math.abs((linhas[i + 1].sz || 0) - l.sz) <= 0.6 &&
            linhas[i + 1].clr === l.clr &&
            linhas[i + 1].f === l.f &&
            !RE_ND.test(String(linhas[i + 1].txt || '').trim()) &&
            !/^(?:Objetivo|Efeito|A[çc][õo]es|Tabela)\b/i.test(String(linhas[i + 1].txt || '').trim()) &&
            grp.join(' ').length <= 55
          ) {
            i++;
            grp.push(String(linhas[i].txt || '').trim());
          }
          out.push(grp.join(' '));
        } else {
          out.push(t);
        }
      }
      return { pagina: p.pagina, texto: out.join('\n') };
    });
  }
  const lay = path.join(dir, 'extracao-layout.json.gz');
  if (fs.existsSync(lay)) {
    const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(lay)).toString('utf8'));
    return (d.paginas || []).map((p) => ({ pagina: p.pagina, texto: p.texto_layout || p.texto || '' }));
  }
  const ext = path.join(dir, 'extracao.json.gz');
  if (fs.existsSync(ext)) {
    const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(ext)).toString('utf8'));
    return (d.paginas || []).map((p) => ({ pagina: p.pagina, texto: p.texto || '' }));
  }
  return [];
}

const PREPOSICOES_TIT = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'para', 'por', 'a', 'o', 'ao', 'à', 'no', 'na', 'nos', 'nas', 'pelos', 'pelas', 'sob', 'sobre', 'até']);

function limparTituloPerigo(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  // Separa apenas tokens camelCase/versalete colados típicos do PDF de Ghanor
  s = s
    .replace(/([a-záéíóúâêôãõç])([A-ZÁÉÍÓÚÂÊÔÃÕÇ])/g, (m, a, b) => `${a}${b.toLowerCase()}`)
    .replace(/\b(jornada|tempestade|constru[çc][ãa]o|inunda[çc][ãa]o|m[ãa]os)(pelos|pelas|no|na|da|do|de|em)\b/gi, '$1 $2');
  const precisa = /^[a-zà-ú]/.test(s) || /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ\s-]{6,}$/.test(s) || /[a-zà-ú][A-ZÀ-Ú]/.test(raw);
  if (precisa) {
    s = s.split(' ').map((w, i) => {
      const low = w.toLowerCase();
      if (i > 0 && PREPOSICOES_TIT.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    }).join(' ');
  }
  return s;
}

function nomeCandidatoValido(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!s || s.length < 3 || s.length > 65) return false;
  if (RE_ND.test(s) || RE_IGNORE_HEADER.test(s)) return false;
  if (/^\d{1,4}$/.test(s) || /[.,!?;:()"]/.test(s) || /^(?:Objetivo|Efeito|A[çc][õo]es)\b/i.test(s)) return false;
  if (/^(?:a necessidade|pois|quando|se o|caso|para cada|você|este|esta)\b/i.test(s)) return false;
  if (/^(?:Iniciativa|Defesa|Pontos de Vida|Deslocamento|For\s+\d|Des\s+\d|Per[íi]cias|Tesouro|Equipamento)/i.test(s)) return false;
  if (s.split(/\s+/).length > 7) return false;
  return true;
}

/**
 * Extrai perigos complexos determinísticos a partir de páginas `{ pagina, texto }`.
 */
function extrairPerigosDasPaginas(paginas = []) {
  const stream = [];
  for (const pg of paginas) {
    const lines = String(pg.texto || '')
      .replace(RE_WATERMARK, '')
      .split(/\r?\n/)
      .map((l) => l.replace(/\u00ad/g, '').trim())
      .filter((l) => l && !/^\d{1,4}$/.test(l) && !/@/.test(l));
    for (const texto of lines) {
      stream.push({ pagina: pg.pagina, texto });
    }
  }

  const perigos = [];
  const vistos = new Set();

  for (let i = 0; i < stream.length; i++) {
    const mObj = RE_OBJETIVO.exec(stream[i].texto);
    if (!mObj) continue;

    // Ignorar texto explicativo ("Objetivo. Em um combate...")
    if (/^Objetivo\./i.test(stream[i].texto)) continue;

    // Localizar Efeito dentro das próximas 35 linhas (e antes de outro Objetivo)
    let idxEfeito = -1;
    for (let j = i + 1; j < Math.min(stream.length, i + 35); j++) {
      if (RE_OBJETIVO.test(stream[j].texto)) break;
      if (RE_EFEITO.test(stream[j].texto) && !/^Efeito\./i.test(stream[j].texto)) {
        idxEfeito = j;
        break;
      }
    }
    if (idxEfeito < 0) continue;

    // Localizar ND antes (até 12 linhas) ou depois (até 15 linhas)
    let nd = null;
    let idxNd = -1;
    for (let j = i - 1; j >= Math.max(0, i - 12); j--) {
      if (RE_EFEITO.test(stream[j].texto) || RE_OBJETIVO.test(stream[j].texto)) break;
      const mNd = RE_ND.exec(stream[j].texto);
      if (mNd) {
        nd = mNd[1];
        idxNd = j;
        break;
      }
    }
    if (!nd) {
      for (let j = i + 1; j < Math.min(stream.length, idxEfeito + 12); j++) {
        const mNd = RE_ND.exec(stream[j].texto);
        if (mNd) {
          nd = mNd[1];
          idxNd = j;
          break;
        }
      }
    }
    if (!nd) continue;

    // Determinar Nome do perigo
    let nome = '';
    const searchStart = idxNd >= 0 && idxNd < i ? idxNd - 1 : i - 1;
    for (let j = searchStart; j >= Math.max(0, searchStart - 6); j--) {
      if (RE_EFEITO.test(stream[j].texto) || RE_OBJETIVO.test(stream[j].texto)) break;
      if (nomeCandidatoValido(stream[j].texto)) {
        nome = limparTituloPerigo(stream[j].texto);
        break;
      }
    }
    if (!nome) continue;

    const chave = norm(nome);
    if (!chave || vistos.has(chave)) continue;

    // Coletar Objetivo
    const goalLines = [mObj[1]];
    for (let j = i + 1; j < idxEfeito; j++) {
      if (RE_ND.test(stream[j].texto)) continue;
      goalLines.push(stream[j].texto);
    }

    // Coletar Efeito & Ações
    const effectLines = [RE_EFEITO.exec(stream[idxEfeito].texto)[1]];
    const actionLines = [];
    let inActions = false;

    for (let j = idxEfeito + 1; j < Math.min(stream.length, idxEfeito + 85); j++) {
      const txt = stream[j].texto;
      if (RE_OBJETIVO.test(txt) || RE_STOP_BLOCK.test(txt)) break;
      // Próximo perigo começa quando aparece ND isolado seguido de Objetivo logo abaixo
      if (RE_ND.test(txt) && j > idxEfeito + 2) {
        const hasNextObj = stream.slice(j + 1, j + 15).some((x) => RE_OBJETIVO.test(x.texto));
        if (hasNextObj) break;
        continue;
      }
      // Se surgir um cabeçalho curto seguido por ND nas próximas 2 linhas, encerra este perigo
      if (j > idxEfeito + 2 && nomeCandidatoValido(txt) && stream[j + 1] && RE_ND.test(stream[j + 1].texto)) {
        break;
      }

      if (RE_ACOES_HDR.test(txt)) {
        inActions = true;
        const mRest = RE_ACOES_HDR.exec(txt)[1];
        if (mRest && mRest.trim()) actionLines.push(mRest.trim());
        continue;
      }
      if (!inActions && RE_ACAO_ITEM.test(txt)) {
        inActions = true;
      }

      if (inActions) actionLines.push(txt);
      else effectLines.push(txt);
    }

    const goal = juntarLinhas(goalLines);
    const effects = juntarLinhas(effectLines);
    const actions = juntarLinhas(actionLines);
    if (!goal || !effects) continue;

    vistos.add(chave);
    perigos.push({
      nome,
      nd: String(nd),
      goal,
      effects,
      actions,
      pagina: stream[i].pagina
    });
  }

  return perigos;
}

function construirDocumentoPerigo(p, material) {
  const actionsHtml = p.actions
    ? `<p>${escapeHtml(p.actions)}</p><p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${escapeHtml(material.titulo)}</em>, p. ${p.pagina}.</p>`
    : `<p>Veja as ações descritas nos efeitos.</p><p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${escapeHtml(material.titulo)}</em>, p. ${p.pagina}.</p>`;
  const { actorDoc } = buildHazardActor({
    name: p.nome,
    nd: p.nd,
    goal: `<p>${escapeHtml(p.goal)}</p>`,
    effects: `<p>${escapeHtml(p.effects)}</p>`,
    actions: actionsHtml
  });
  actorDoc.flags = {
    ...(actorDoc.flags || {}),
    tormenta20: { ...(actorDoc.flags?.tormenta20 || {}), source: material.titulo },
    compendios: { ...(actorDoc.flags?.compendios || {}), gerado_por: 'extrair-perigos', pagina: p.pagina }
  };
  return actorDoc;
}

function destinoPackPerigo(material, mod) {
  const packName = resolveTargetPack(material.id, 'Actor', 'ameacas');
  const prefix = packName.replace(/-ameacas$/, '');
  const irmao = (mod.packs || []).find((p) => p.name === packName || p.name.startsWith(`${prefix}-`));
  let dir = irmao ? path.posix.dirname(irmao.path) : `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Tormenta 20 — Livros & Aventuras';
  let folderCampanha;
  let folderNome = material.titulo;

  if (material.id.startsWith('DB-')) {
    const ed = Number(material.edicao || material.id.replace('DB-', ''));
    if (!irmao) dir = `packs/revistas/dragao-brasil/edicao-${ed}`;
    folderRaiz = 'Dragão Brasil';
    folderNome = `Edição ${ed}`;
  } else if (material.id.startsWith('RT20-')) {
    const info = rt20Info(material.id.replace('RT20-', ''));
    if (!irmao) dir = `packs/revistas/revista-tormenta-20/${info.campanhaSlug}/edicao-${info.edPad}`;
    folderRaiz = 'Revista Tormenta 20';
    folderCampanha = info.campanhaNome;
    folderNome = `Edição ${info.edPad}`;
  } else if (material.id === 'PUB-LIVRO-BASICO') {
    folderNome = 'Tormenta 20 — Livro Básico (JdA)';
  }

  return {
    packName,
    packPath: irmao && irmao.name === packName ? irmao.path : `${dir}/${packName}`,
    label: `Ameaças (${material.id})`,
    type: 'Actor',
    folderRaiz,
    folderCampanha,
    folderNome
  };
}

async function lerNomesExistentes(absPath) {
  const nomes = new Set();
  if (!fs.existsSync(path.join(absPath, 'CURRENT'))) return nomes;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'perigo-'));
  try {
    fs.cpSync(absPath, tmp, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
    const db = new ClassicLevel(tmp, { valueEncoding: 'json' });
    await db.open();
    for await (const [k, v] of db.iterator({ gte: '!actors!', lte: '!actors!\uffff' })) {
      if (k.includes('.items')) continue;
      if (v?.name) nomes.add(norm(v.name));
    }
    await db.close();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return nomes;
}

async function processarMaterial(material, aplicar, mod) {
  const paginas = carregarPaginasPerigos(material.id);
  if (!paginas.length) return { extraidos: 0, novos: 0, gravados: 0 };

  const extraidos = extrairPerigosDasPaginas(paginas);
  if (!extraidos.length) return { extraidos: 0, novos: 0, gravados: 0 };

  const dest = destinoPackPerigo(material, mod);
  const abs = path.join(ROOT, dest.packPath);
  const existentes = await lerNomesExistentes(abs);

  const novos = extraidos.filter((p) => {
    const k = norm(p.nome);
    if (existentes.has(k)) return false;
    for (const ex of existentes) {
      if (ex && (ex.startsWith(k) || k.startsWith(ex) || ex.includes(k))) return false;
    }
    // RT20-030 já tem todos os 3 perigos oficiais curados (com correção de typo Vidência vs Vicência)
    if (material.id === 'RT20-030' && existentes.size >= 3) return false;
    return true;
  });

  console.log(`${material.id}: ${extraidos.length} perigo(s) extraído(s), ${novos.length} novo(s) -> ${dest.packName}${aplicar ? '' : ' [dry-run]'}`);
  if (!aplicar) {
    novos.slice(0, 6).forEach((p) => console.log(`  · [ND ${p.nd}] ${p.nome} (p. ${p.pagina})`));
    return { extraidos: extraidos.length, novos: novos.length, gravados: 0 };
  }
  if (!novos.length) return { extraidos: extraidos.length, novos: 0, gravados: 0 };

  fs.mkdirSync(abs, { recursive: true });
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  let gravados = 0;
  try {
    for (const p of novos) {
      const doc = construirDocumentoPerigo(p, material);
      await db.put(`!actors!${doc._id}`, doc);
      gravados++;
    }
  } finally {
    await db.close();
  }
  registrarPack(mod, dest);
  console.log(`  ✅ gravados: ${gravados}`);
  return { extraidos: extraidos.length, novos: novos.length, gravados };
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const matArg = argv.indexOf('--material') > -1 ? argv[argv.indexOf('--material') + 1] : null;
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8')).materiais;
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const modBefore = JSON.stringify(mod);

  const alvos = matArg
    ? [matArg]
    : Object.keys(catalogo)
        .filter((id) => {
          const m = catalogo[id];
          if (m.status === 'LEGADO_MANUAL' || m.status === 'SEM_CONTEUDO_T20') return false;
          if (/^PUB-/.test(id) || /^RT20-/.test(id)) return true;
          const dbm = /^DB-(\d+)$/.exec(id);
          return dbm ? Number(dbm[1]) >= 156 : false;
        })
        .sort();

  let totExt = 0;
  let totNov = 0;
  let totGrav = 0;
  for (const id of alvos) {
    const mat = catalogo[id];
    if (!mat) throw new Error(`material ${id} ausente do catálogo`);
    const r = await processarMaterial(mat, aplicar, mod);
    totExt += r.extraidos;
    totNov += r.novos;
    totGrav += r.gravados;
  }

  if (aplicar && JSON.stringify(mod) !== modBefore) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  }
  console.log(`\nResumo perigos: ${totExt} extraído(s), ${totNov} novo(s)${aplicar ? `, ${totGrav} gravado(s)` : ' [dry-run]'}.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ extrair-perigos:', err.message);
    process.exit(1);
  });
}

module.exports = { extrairPerigosDasPaginas, construirDocumentoPerigo, norm };
