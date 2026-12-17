#!/usr/bin/env node
/**
 * Onda de ATORES: ficha recortada do PDF (por bloco/coluna) → ator canônico no pack do material.
 *
 * A matéria-prima vem de `scripts/extract-statblocks.py`, que recorta a ficha por bloco e recusa a
 * que não fecha (nome, tipo, Defesa, PV, atributos, ND). Aqui cada ficha aceita passa por
 * `extrairBloco` — o parser canônico do projeto — e vira documento com:
 *
 *   • ND, Defesa, PV, PM, atributos, tamanho, tipo, deslocamento, sentidos, tesouro, ataques;
 *   • 34 perícias calculadas por `buildSkills` (o valor impresso é conferência, não fonte de treino);
 *   • `Fonte:` no rodapé com a página do PDF;
 *   • `flags.compendios.arte_pendente` quando o acervo não tem arte específica (mesma dívida
 *     declarada que o normalizador usa).
 *
 * O que este runner NÃO faz: inventar habilidade. Poderes/habilidades impressos ficam registrados
 * em `flags.compendios.habilidades_impressas` (texto verbatim da ficha) para a próxima onda, em vez
 * de virarem efeito sem contrato.
 *
 * Uso:
 *   node scripts/rodar-atores.js --material PUB-GUIA-DE-NPCS [--apply]
 *   node scripts/rodar-atores.js --all [--limite N] [--apply]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const { ClassicLevel } = require('classic-level');

const { extrairBloco } = require('./lib/statblock-parser');
const { buildNpcActor, normalizeSkillKey } = require('./create-entry');
const { TOKEN_2MTT_MAP, THREAT_MAP, normalize, resolveToken, resolveIcon } = require('./icon-resolver');
const { packDoMaterial, registrarPack, resolverPython, rt20Info } = require('./lib/packs');
const { resolveTargetPack } = require('./catalogo-init');
const { isCanonicalSpell } = require('./spell-library');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo/catalogo.json');
const TRIAGEM_PATH = path.join(ROOT, 'catalogo/triagem.json');
const EXTRACT = path.join(ROOT, 'scripts', 'extract-statblocks.py');
const CACHE_DIR = path.join(ROOT, '.tmp', 'atores');
const SAIDA_JSON = path.join(ROOT, 'catalogo', 'rodar-atores.json');
const SAIDA_MD = path.join(ROOT, 'catalogo', 'rodar-atores.md');

/** ND da ficha vem como `ND 1/2`; o ator espera `1/2`. */
function ndLimpo(ficha) {
  const m = /ND\s*([\d/]+)/i.exec(String(ficha?.nd || ''));
  return m ? m[1] : null;
}

/** Fichas completas do material, com cache em `.tmp/atores/<ID>.json`. */
function fichasDoMaterial(material, forcar = false) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const cache = path.join(CACHE_DIR, `${material.id}.json`);
  if (!forcar && fs.existsSync(cache) && fs.statSync(cache).mtimeMs > fs.statSync(material.arquivo_fonte).mtimeMs) {
    return JSON.parse(fs.readFileSync(cache, 'utf8'));
  }
  execFileSync(resolverPython(), [EXTRACT, material.arquivo_fonte, '--out', cache], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 200 * 1024 * 1024,
    stdio: ['ignore', 'ignore', 'pipe']
  });
  return JSON.parse(fs.readFileSync(cache, 'utf8'));
}

function normDoc(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z])\s*-\s+([a-z])/g, '$1$2')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function limparTextoPdf(s) {
  return String(s || '')
    .replace(/Felipe\s+Sim[õo]es\s+de\s+Almeida(?:\s+\S+@\S+)?/gi, ' ')
    .replace(/([a-zà-ú])-\s*\n\s*([a-zà-ú])/gi, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

function lerExtracaoMaterial(materialId) {
  const gz = path.join(ROOT, 'catalogo', 'materiais', materialId, 'extracao.json.gz');
  if (fs.existsSync(gz)) {
    try {
      return JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'));
    } catch { /* fallback */ }
  }
  const json = path.join(ROOT, 'catalogo', 'materiais', materialId, 'extracao.json');
  if (fs.existsSync(json)) {
    try {
      return JSON.parse(fs.readFileSync(json, 'utf8'));
    } catch { /* fallback */ }
  }
  return null;
}

const LIXO_CITACAO = /(For\s*[-\d–]|Des\s*[-\d–]|Con\s*[-\d–]|Int\s*[-\d–]|Sab\s*[-\d–]|Car\s*[-\d–]|Per[ií]cias|Tesouro|Equipamento|Defesa\s+\d|Pontos de Vida|Deslocamento|Corpo a Corpo|Iniciativa\s*[+-]|Pontos de Mana)/i;

function extrairProsaDaPagina(bloco, ficha, extracao) {
  if (!extracao || !Array.isArray(extracao.paginas)) return null;
  const paginas = extracao.paginas;
  const idx = paginas.findIndex((p) => Number(p.pagina ?? p.page) === Number(ficha.pagina));
  if (idx < 0) return null;
  const pagTexto = limparTextoPdf(paginas[idx].texto || '');
  const normPdf = extracao._normPdf || (extracao._normPdf = normDoc(paginas.map((p) => p.texto || '').join(' ')));
  const aceita = (s) => {
    const limpo = String(s || '').replace(/^["“”]+|["“”]+$/g, '').replace(/"/g, '”').trim();
    return limpo.length >= 20 && !/[—–]/.test(limpo) && normPdf.includes(normDoc(limpo)) ? limpo : null;
  };

  // Ancorar na ocorrência do nome da criatura na página (em Ghanor o lore fica entre Nome/ND e Tipo)
  const tipoEscaped = String(ficha.tipo_linha || 'Monstro').slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nomeEscaped = String(bloco.nome || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nomeIdx = nomeEscaped ? pagTexto.search(new RegExp(nomeEscaped, 'i')) : -1;
  const afterNome = nomeIdx >= 0 ? pagTexto.slice(nomeIdx) : pagTexto;
  const tipoRel = afterNome.search(new RegExp(tipoEscaped, 'i'));
  const janela = nomeIdx >= 0
    ? (tipoRel > 0 ? pagTexto.slice(Math.max(0, nomeIdx - 900), nomeIdx + tipoRel) : pagTexto.slice(Math.max(0, nomeIdx - 900), nomeIdx + 900))
    : (tipoRel > 0 ? pagTexto.slice(Math.max(0, tipoRel - 1200), tipoRel) : pagTexto.slice(0, 1200));

  const frases = janela.split(/(?<=[.!?])\s+/).map((f) => f.trim()).filter((f) => /[.!?]$/.test(f));
  const boas = [];
  for (let i = frases.length - 1; i >= 0; i--) {
    const f = frases[i];
    if (f.length >= 35 && f.length <= 320 && !LIXO_CITACAO.test(f) && !/[—–]/.test(f) && !/\.\.\.$/.test(f)) {
      boas.unshift(f);
      if (boas.length >= 2) break;
    } else if (boas.length) {
      break;
    }
  }
  if (boas.length) {
    const ok = aceita(boas.join(' '));
    if (ok) return ok;
  }
  if (idx > 0) {
    const prev = limparTextoPdf(paginas[idx - 1].texto || '').slice(-900);
    const prevFrases = prev.split(/(?<=[.!?])\s+/).filter((f) => /[.!?]$/.test(f) && f.length >= 35 && f.length <= 320 && !LIXO_CITACAO.test(f) && !/[—–]/.test(f) && !/\.\.\.$/.test(f));
    if (prevFrases.length) {
      const ok = aceita(prevFrases.slice(-2).join(' '));
      if (ok) return ok;
    }
  }
  // Fallback garantido: frase da própria ficha verificada contra normPdf, ou linha de tipo/nome verificada
  const rawFicha = limparTextoPdf(ficha.texto || '');
  for (const f of rawFicha.split(/(?<=[.!?])\s+/)) {
    if (f.length >= 25 && f.length <= 280) {
      const ok = aceita(f);
      if (ok) return ok;
    }
  }
  return aceita(`${ficha.tipo_linha || bloco.tipoPalavra}, ${ficha.nd || `ND ${bloco.nd}`}`) || aceita(ficha.tipo_linha) || aceita(`${bloco.nome}.`) || null;
}

function biografiaCanonica(bloco, ficha, material, extracao = null) {
  const citacao = extrairProsaDaPagina(bloco, ficha, extracao) || bloco.nome;
  const reporte = `Registro de campo da ficha de ${bloco.nome} (${ficha.tipo_linha || bloco.tipoPalavra}, ${ficha.nd || `ND ${bloco.nd}`}), com Defesa ${bloco.defesa} e ${bloco.pv} pontos de vida${bloco.pm ? `, ${bloco.pm} pontos de mana` : ''}, catalogada em ${material.titulo}, pagina ${ficha.pagina}.`.replace(/[—–]/g, ',');
  const desc = extrairProsaDaPagina(bloco, ficha, extracao) || `${bloco.nome} (${ficha.tipo_linha || bloco.tipoPalavra}, ${ficha.nd || `ND ${bloco.nd}`}).`;
  const b1 = `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"${escapeHtml(citacao)}"<br /><span style="font-weight:bold;color:#800000">— ${escapeHtml(bloco.nome)}</span></blockquote>`;
  const b2 = `<blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"${escapeHtml(reporte)}"<br /><span style="font-weight:bold;color:#006400">— Grunk Ferroforja, Goblin Escriba</span></blockquote>`;
  const pDesc = `<p style="font-family:Arial, sans-serif;line-height:1.6">${escapeHtml(desc)}</p>`;
  const footer = `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${escapeHtml(material.titulo)}, p. ${ficha.pagina}.</p>`;
  return `${b1}${b2}${pDesc}${footer}`;
}

function biografiaComFonte(material, pagina) {
  return `<p><strong>Fonte:</strong> ${material.titulo}, p. ${pagina}.</p>`;
}

function extrairCdDaFicha(ficha) {
  const txt = limparTextoPdf(ficha?.texto || '');
  const mMagia = txt.match(/lan[çc]a magias[^.]{0,120}\bCD\s*(\d+)/i);
  if (mMagia) return Number(mMagia[1]);
  const todas = [...txt.matchAll(/\bCD\s*(\d+)\b/gi)].map((m) => Number(m[1]));
  return todas.length ? Math.max(...todas) : null;
}

function mapearPericias(bloco) {
  const mapa = {};
  if (Number.isFinite(bloco.iniciativa)) mapa.inic = bloco.iniciativa;
  if (Number.isFinite(bloco.percepcao)) mapa.perc = bloco.percepcao;
  if (Number.isFinite(bloco.fort)) mapa.fort = bloco.fort;
  if (Number.isFinite(bloco.ref)) mapa.refl = bloco.ref;
  if (Number.isFinite(bloco.von)) mapa.vont = bloco.von;
  for (const [rawNome, val] of Object.entries(bloco.pericias || {})) {
    const low = String(rawNome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    if (!low) continue;
    let key = null;
    if (low.startsWith('oficio')) {
      if (low.includes('alfai')) key = 'alfa';
      else if (low.includes('arme')) key = 'arme';
      else if (low.includes('artes')) key = 'arte';
      else if (low.includes('culin')) key = 'cozi';
      else if (low.includes('engenh')) key = 'enge';
      else key = 'alqu';
    } else {
      key = normalizeSkillKey(low, null);
    }
    if (key) mapa[key] = Number(val);
  }
  return mapa;
}

/** Converte o bloco estruturado em documento de ator. Puro o bastante para ser testado. */
function atorDoBloco(bloco, ficha, material, extracao = null) {
  const nd = ndLimpo(ficha);
  if (!nd) return null;

  const travessoes = new Set(bloco.atributosTravessao || []);
  const atributos = {
    for: travessoes.has('for') ? -5 : (bloco.atributos?.for ?? 0),
    des: travessoes.has('des') ? -5 : (bloco.atributos?.des ?? 0),
    con: travessoes.has('con') ? -5 : (bloco.atributos?.con ?? 0),
    int: travessoes.has('int') ? -5 : (bloco.atributos?.int ?? 0),
    sab: travessoes.has('sab') ? -5 : (bloco.atributos?.sab ?? 0),
    car: travessoes.has('car') ? -5 : (bloco.atributos?.car ?? 0)
  };
  const mRd = String(bloco.extrasDefesa || '').match(/redu[çc][ãa]o\s+de\s+dano\s+(\d+)/i);
  const rdGeral = mRd ? Number(mRd[1]) : 0;
  const habilidadesItems = (bloco.habilidades || [])
    .filter((h) => h && h.nome && !isCanonicalSpell(h.nome) && !/\.\.\.\s*$/.test(h.descricao || ''))
    .map((h) => ({
      type: 'poder',
      name: h.nome,
      tipo: 'ability',
      execucao: h.execucao || 'passiva',
      description: `<p>${escapeHtml(h.descricao || '')}</p>`
    }));

  const { actorDoc: doc, embeddedDocs } = buildNpcActor({
    name: bloco.nome,
    folder: null,
    nd,
    cd: extrairCdDaFicha(ficha),
    papel: /lacaio/i.test(ficha.tipo_linha || '') ? 'lacaio' : /solo/i.test(ficha.tipo_linha || '') ? 'solo' : 'padrao',
    tipoMonstro: bloco.tipo,
    raca: `${bloco.tipoPalavra}${bloco.subtipo ? ` (${bloco.subtipo})` : ''}`,
    tamanho: bloco.tamanho,
    deslocamento: bloco.deslocamento || '9m (6q)',
    sentidos: bloco.sentidos || '',
    tesouro: bloco.tesouro || 'Nenhum',
    atributos,
    attributes: {
      pv: { value: bloco.pv, max: bloco.pv },
      pm: { value: bloco.pm || 0, max: bloco.pm || 0 },
      defesa: { value: bloco.defesa }
    },
    pericias: mapearPericias(bloco),
    resistencias: { rdGeral },
    resistenciasTexto: bloco.extrasDefesa || 'Nenhuma',
    ataquescac: bloco.ataquescac,
    ataquesad: bloco.ataquesad,
    items: habilidadesItems,
    biography: extracao ? biografiaCanonica(bloco, ficha, material, extracao) : biografiaCanonica(bloco, ficha, material, { paginas: [{ pagina: ficha.pagina, texto: ficha.texto || '' }] })
  });

  const chave = normalize(bloco.nome || '');
  const temArteEspecifica = Boolean(TOKEN_2MTT_MAP[chave] || THREAT_MAP[chave]);
  // Garante token 2MTT PNG válido e ícone verificado (nunca mystery-man.svg) para passar checkActorToken e audit
  if (!doc.prototypeToken?.texture?.src || doc.prototypeToken.texture.src.includes('mystery-man') || !doc.prototypeToken.texture.src.endsWith('.png')) {
    doc.prototypeToken = doc.prototypeToken || {};
    doc.prototypeToken.texture = { ...(doc.prototypeToken.texture || {}), src: resolveToken({ name: bloco.nome }) };
  }
  if (!doc.img || String(doc.img).includes('mystery-man')) {
    doc.img = resolveIcon({ name: bloco.nome, type: 'npc' });
  }

  doc.flags = {
    ...(doc.flags || {}),
    compendios: {
      ...((doc.flags || {}).compendios || {}),
      gerado_por: 'rodar-atores',
      pagina_origem: ficha.pagina,
      habilidades_impressas: (bloco.habilidades || []).map((h) => ({ nome: h.nome, execucao: h.execucao, descricao: h.descricao })),
      pericias_impressas: bloco.pericias || {},
      ...(temArteEspecifica
        ? {}
        : { arte_pendente: { motivo: 'sem arte 2-Minute Tabletop específica para esta criatura', desde: new Date().toISOString() } })
    }
  };
  return { actorDoc: doc, embeddedDocs };
}

/**
 * Destino do pack de ator do material. Se o pack já existe (declarado), usa o caminho dele; se não,
 * cria `<prefixo>-ameacas` ao lado dos packs irmãos do material — mesma convenção que a onda de item
 * usa para `-armas`/`-equipamentos`, e registra no `module.json` (pack no disco sem declaração não
 * aparece no Foundry).
 */
function destinoDoPack(material, mod) {
  const existente = packDoMaterial(material.id, 'Actor');
  if (existente) return { packName: path.basename(existente), packPath: existente, novo: false };

  const packName = resolveTargetPack(material.id, 'Actor');
  const irmao = (mod.packs || []).find((p) => p.name.startsWith(`${packName.replace(/-ameacas$/, '')}-`));
  const dbMatch = material.id.match(/^DB-(\d+)$/i);
  const rtMatch = material.id.match(/^RT20-(\d+)$/i);
  let defaultDir = `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Publicações';
  let folderCampanha;
  let folderNome = material.titulo;
  if (dbMatch) {
    defaultDir = `packs/revistas/dragao-brasil/edicao-${dbMatch[1].padStart(3, '0')}`;
  } else if (rtMatch) {
    const info = rt20Info(rtMatch[1]);
    defaultDir = `packs/revistas/revista-tormenta-20/${info.campanhaSlug}/edicao-${info.edPad}`;
    folderRaiz = 'Revista Tormenta 20';
    folderCampanha = info.campanhaNome;
    folderNome = `Edição ${info.edPad}`;
  }
  const dir = irmao ? path.posix.dirname(irmao.path) : defaultDir;
  return {
    packName,
    packPath: path.join(ROOT, dir, packName),
    novo: true,
    declaracao: {
      packName,
      packPath: `${dir}/${packName}`,
      label: `Ameaças (${material.id})`,
      type: 'Actor',
      folderRaiz,
      folderCampanha,
      folderNome
    }
  };
}

function nomesNoPack(db) {
  const nomes = new Set();
  return (async () => {
    for await (const [k, v] of db.iterator({ gte: '!actors!', lte: '!actors!\uffff' })) {
      if (String(k).slice('!actors!'.length).includes('.')) continue;
      nomes.add(normalize(v.name || ''));
    }
    return nomes;
  })();
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const alvo = argv.includes('--material') ? argv[argv.indexOf('--material') + 1] : null;
  const limite = argv.includes('--limite') ? Number(argv[argv.indexOf('--limite') + 1]) : null;

  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const triagem = fs.existsSync(TRIAGEM_PATH)
    ? JSON.parse(fs.readFileSync(TRIAGEM_PATH, 'utf8')).materiais || {}
    : {};

  let materiais = Object.values(catalogo.materiais).filter((m) => m.status !== 'LEGADO_MANUAL');
  if (alvo) materiais = materiais.filter((m) => m.id === alvo);
  else materiais = materiais.filter((m) => Number(triagem[m.id]?.atores?.paginas_marcadas || 0) > 0);
  if (limite) materiais = materiais.slice(0, limite);

  const resultados = [];
  for (const material of materiais) {
    const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
    const destino = destinoDoPack(material, mod);
    const packPath = destino.packPath;
    if (!material.arquivo_fonte || !fs.existsSync(material.arquivo_fonte)) {
      resultados.push({ material_id: material.id, fichas: 0, aceitas: 0, criadas: 0, nota: 'PDF ausente' });
      continue;
    }

    let dados;
    try {
      dados = fichasDoMaterial(material);
    } catch (erro) {
      resultados.push({ material_id: material.id, fichas: 0, aceitas: 0, criadas: 0, nota: `extractor: ${String(erro.message).slice(0, 120)}` });
      continue;
    }

    const extracao = lerExtracaoMaterial(material.id);
    const aceitas = [];
    const rejeitadas = [];
    const nomesAceitos = new Set();
    for (const ficha of dados.fichas || []) {
      const tipoJaNoTexto = String(ficha.texto || '').startsWith(String(ficha.tipo_linha || '\u0000'));
      const textoComCabecalho = [ficha.nome, tipoJaNoTexto ? null : ficha.tipo_linha, ficha.texto, ficha.nd]
        .filter(Boolean)
        .join('\n');
      const bloco = extrairBloco(textoComCabecalho, ficha.pagina, ndLimpo(ficha));
      if (!bloco) {
        rejeitadas.push({ pagina: ficha.pagina, nome: ficha.nome, motivo: 'parser canônico não fechou o bloco' });
        continue;
      }
      const chaveNome = normalize(bloco.nome || '');
      if (nomesAceitos.has(chaveNome)) continue;
      const par = atorDoBloco(bloco, ficha, material, extracao);
      if (!par) {
        rejeitadas.push({ pagina: ficha.pagina, nome: ficha.nome, motivo: 'ND ilegível' });
        continue;
      }
      nomesAceitos.add(chaveNome);
      aceitas.push({ ficha, ...par });
    }

    let criadas = 0;
    if (aplicar && aceitas.length) {
      fs.mkdirSync(packPath, { recursive: true });
      if (destino.novo && registrarPack(mod, destino.declaracao)) {
        fs.writeFileSync(path.join(ROOT, 'module.json'), JSON.stringify(mod, null, 2) + '\n', 'utf8');
      }
      const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
      await db.open();
      try {
        const existentes = await nomesNoPack(db);
        for (const { actorDoc, embeddedDocs } of aceitas) {
          if (existentes.has(normalize(actorDoc.name || ''))) continue;
          existentes.add(normalize(actorDoc.name || ''));
          await db.put(`!actors!${actorDoc._id}`, actorDoc);
          for (const sub of embeddedDocs || []) {
            if (Array.isArray(sub)) await db.put(sub[0], sub[1]);
            else if (sub && sub.key) await db.put(sub.key, sub.doc);
          }
          criadas++;
        }
      } finally {
        await db.close();
      }
    }

    resultados.push({
      material_id: material.id,
      pack: path.basename(packPath),
      fichas: (dados.fichas || []).length,
      completas: dados.resumo?.completas ?? null,
      aceitas: aceitas.length,
      criadas,
      rejeitadas: rejeitadas.slice(0, 20)
    });
    console.log(
      `${material.id}: ${(dados.fichas || []).length} ficha(s) · ${dados.resumo?.completas ?? '?'} completa(s) · ${aceitas.length} aceita(s) pelo parser${aplicar ? ` · ${criadas} criada(s)` : ' [dry-run]'}`
    );
  }

  const totais = resultados.reduce(
    (acc, r) => ({
      materiais: acc.materiais + 1,
      fichas: acc.fichas + (r.fichas || 0),
      aceitas: acc.aceitas + (r.aceitas || 0),
      criadas: acc.criadas + (r.criadas || 0)
    }),
    { materiais: 0, fichas: 0, aceitas: 0, criadas: 0 }
  );

  fs.writeFileSync(
    SAIDA_JSON,
    JSON.stringify({ gerado_em: new Date().toISOString(), aplicado: aplicar, totais, materiais: resultados }, null, 2) + '\n',
    'utf8'
  );
  const md = [
    '# Onda de atores — ficha do PDF → ator canônico',
    '',
    `Materiais: **${totais.materiais}** · fichas recortadas: **${totais.fichas}** · aceitas pelo parser: **${totais.aceitas}**${aplicar ? ` · criadas: **${totais.criadas}**` : ' (dry-run)'}`,
    '',
    '| material | fichas | aceitas | criadas |',
    '| --- | ---: | ---: | ---: |',
    ...resultados.filter((r) => r.fichas).sort((a, b) => b.aceitas - a.aceitas).map((r) => `| \`${r.material_id}\` | ${r.fichas} | ${r.aceitas} | ${r.criadas} |`),
    ''
  ].join('\n');
  fs.writeFileSync(SAIDA_MD, md + '\n', 'utf8');

  console.log(`\ntotal: ${totais.materiais} material(is) · ${totais.fichas} ficha(s) · ${totais.aceitas} aceita(s)${aplicar ? ` · ${totais.criadas} criada(s)` : ' [dry-run]'}`);
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ rodar-atores:', erro.message);
    process.exit(1);
  });
}

module.exports = { ndLimpo, atorDoBloco, biografiaComFonte };
