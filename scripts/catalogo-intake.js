#!/usr/bin/env node
/**
 * Intake em lote das publicações registradas
 * (change `2026-12-01-catalogo-intake-em-lote`).
 *
 * Para cada material do catálogo (`catalogo/catalogo.json`) o intake grava em
 * `catalogo/materiais/<ID>/`:
 *   - extracao.json          texto por página (schema canônico `paginas[{pagina, texto, texto_norm}]`)
 *   - digest.md              sumário legível (cabeçalho, mapa de páginas, seções detectadas)
 *   - mapa_pdf_artefatos.json candidatos `CANDIDATO_INTAKE` com as páginas onde o nome aparece
 *   - pendencias.md          marca `EXTRACAO_INSUFICIENTE` quando a cobertura fica abaixo do limite
 *
 * Regras: nada é escrito em `packs/`; nenhum material é promovido a VALIDADO/PUBLICADO.
 *
 * Uso:
 *   node scripts/catalogo-intake.js                       # todos os REGISTRADO
 *   node scripts/catalogo-intake.js --material DB-0112
 *   node scripts/catalogo-intake.js --serie "Dragão Brasil" --limit 5
 *   node scripts/catalogo-intake.js --force --min-cobertura 40
 *   node scripts/catalogo-intake.js --remap             # regrava `sistema_era` de todo o catálogo
 *   node scripts/catalogo-intake.js --audit
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const { classificarEra, classificarEraDoMaterial } = require('./era-classifier');
const { resolverPython } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_DIR = path.join(ROOT, 'catalogo');
const CATALOGO_PATH = path.join(CATALOGO_DIR, 'catalogo.json');
const MATERIAIS_DIR = path.join(CATALOGO_DIR, 'materiais');
const AUDITORIA_PATH = path.join(CATALOGO_DIR, 'auditoria.jsonl');
const EXTRACTOR = path.join(__dirname, 'extract-db.py');

const STATUS_INTAKE = 'EM_DIGESTAO';
const CHARS_UTEIS = 200;

/* ------------------------------------------------------------------ *
 * Utilidades
 * ------------------------------------------------------------------ */

function parseArgs(argv) {
  const opts = {
    material: null,
    serie: null,
    limit: 0,
    force: false,
    audit: false,
    minCobertura: 60,
    status: 'REGISTRADO',
    gzip: true,
    remap: false,
    ocr: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--material') opts.material = argv[++i];
    else if (a === '--serie') opts.serie = argv[++i];
    else if (a === '--limit') opts.limit = Number(argv[++i]) || 0;
    else if (a === '--force') opts.force = true;
    else if (a === '--audit') opts.audit = true;
    else if (a === '--min-cobertura') opts.minCobertura = Number(argv[++i]) || 60;
    else if (a === '--status') opts.status = argv[++i];
    else if (a === '--no-gzip') opts.gzip = false;
    else if (a === '--remap') opts.remap = true;
    else if (a === '--ocr') opts.ocr = true;
  }
  return opts;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return `sha256:${hash.digest('hex')}`;
}

function norm(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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

const EXTRACAO_JSON = 'extracao.json';
const EXTRACAO_GZ = 'extracao.json.gz';

/** Lê a extração do material aceitando a forma comprimida (padrão do intake) ou plana (legado).
 *
 * Fallback para `extracao-layout.json.gz` (ordem de leitura por coordenadas, gerada por
 * `extract-layout.py`): é o único arquivo com texto que alguns materiais têm — sem ele o remap
 * de era tratava RT20 #1–#4 e #15 como "sem evidência" e deixava a era INDEFINIDO.
 */
function lerExtracao(dir) {
  const plano = path.join(dir, EXTRACAO_JSON);
  const gz = path.join(dir, EXTRACAO_GZ);
  const layout = path.join(dir, 'extracao-layout.json.gz');
  if (fs.existsSync(gz)) return JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'));
  if (fs.existsSync(plano)) {
    const dados = JSON.parse(fs.readFileSync(plano, 'utf8'));
    if (Array.isArray(dados.paginas) && dados.paginas.length) return dados;
  }
  if (fs.existsSync(layout)) {
    const dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(layout)).toString('utf8'));
    return {
      ...dados,
      paginas: (dados.paginas || []).map((pg) => ({
        pagina: pg.pagina,
        texto: pg.texto_layout || pg.texto || '',
        texto_cru: pg.texto || '',
        colunas: pg.colunas || 1
      }))
    };
  }
  if (fs.existsSync(plano)) return JSON.parse(fs.readFileSync(plano, 'utf8'));
  return null;
}

function gravarExtracao(dir, dados, gzip) {
  const json = JSON.stringify(dados, null, 2);
  if (gzip) {
    fs.writeFileSync(path.join(dir, EXTRACAO_GZ), zlib.gzipSync(Buffer.from(json, 'utf8'), { level: 9 }));
    const plano = path.join(dir, EXTRACAO_JSON);
    if (fs.existsSync(plano)) fs.unlinkSync(plano);
  } else {
    fs.writeFileSync(path.join(dir, EXTRACAO_JSON), json, 'utf8');
  }
}

function pct(parte, total) {
  if (!total) return '0%';
  return `${Math.round((parte / total) * 100)}% (${parte}/${total})`;
}

function loadCatalogo() {
  return JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
}

/** `catalogo.json` guarda `materiais` como objeto `id → material`. */
function listaMateriais(catalogo) {
  return Array.isArray(catalogo.materiais) ? catalogo.materiais : Object.values(catalogo.materiais || {});
}

function saveCatalogo(catalogo) {
  fs.writeFileSync(CATALOGO_PATH, JSON.stringify(catalogo, null, 2) + '\n', 'utf8');
}

function appendAuditoria(evento) {
  fs.appendFileSync(AUDITORIA_PATH, JSON.stringify(evento) + '\n', 'utf8');
}

/* ------------------------------------------------------------------ *
 * Extração
 * ------------------------------------------------------------------ */

function extrairPdf(pdfPath, opts = {}) {
  const args = [EXTRACTOR, pdfPath];
  if (opts.ocr) args.push('--ocr');
  const res = spawnSync(resolverPython(), args, {
    encoding: 'utf8',
    maxBuffer: 1024 * 1024 * 512
  });
  if (res.status !== 0) {
    throw new Error(`extract-db.py falhou (${res.status}): ${String(res.stderr || '').slice(0, 400)}`);
  }
  let data;
  try {
    data = JSON.parse(res.stdout);
  } catch (err) {
    throw new Error(`extract-db.py devolveu JSON inválido: ${String(err.message)}`);
  }
  const paginas = (data.pages || []).map((p) => ({
    pagina: p.page,
    texto: p.text || '',
    texto_norm: normDoc(p.text || '')
  }));
  return { totalPaginas: data.totalPages || paginas.length, paginas };
}

/* ------------------------------------------------------------------ *
 * Digesto + candidatos (heurística conservadora)
 * ------------------------------------------------------------------ */

const DADOS = /(^|\s)(1?d(4|6|8|10|12|20|100)|d%)(\s|$)/i;
const TITULO_SECAO = /^(cap[ií]tulo|capitulo|parte|aventura|se[cç][aã]o|ap[eê]ndice|interl[uú]dio)\b/i;

function detectarSecoes(paginas) {
  const secoes = [];
  for (const pg of paginas) {
    const linhas = String(pg.texto || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i];
      const titulo =
        (TITULO_SECAO.test(l) && l.length <= 90) ||
        (l.length >= 8 && l.length <= 60 && l === l.toUpperCase() && /[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(l) && !/^\d+$/.test(l));
      if (titulo) secoes.push({ pagina: pg.pagina, titulo: l.replace(/\s+/g, ' ') });
    }
  }
  return secoes;
}

function detectarAtores(paginas) {
  const candidatos = [];
  for (const pg of paginas) {
    const texto = String(pg.texto || '');
    if (!/\bND\s*\d+/i.test(texto)) continue;
    if (!/\bDefesa\b/i.test(texto) && !/\bPV\b/.test(texto)) continue;
    const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const idxFicha = linhas.findIndex((l) => /\bND\s*\d+/i.test(l));
    let nome = '';
    for (let i = Math.max(0, idxFicha - 4); i < idxFicha; i++) {
      const l = linhas[i];
      if (l.length >= 4 && l.length <= 60 && !DADOS.test(l) && !/\b(Defesa|PV|PM|Iniciativa)\b/i.test(l)) {
        nome = l;
      }
    }
    if (!nome) continue;
    candidatos.push({
      tipo: 'Actor',
      nome,
      paginas_pdf: [pg.pagina]
    });
  }
  return candidatos;
}

function detectarTabelas(paginas) {
  const candidatos = [];
  for (const pg of paginas) {
    const texto = String(pg.texto || '');
    const ocorrencias = (texto.match(/\b(1?d(4|6|8|10|12|20|100)|d%)\b/gi) || []).length;
    if (!ocorrencias) continue;
    // Tabela de rolagem: ao menos duas linhas começando por faixa ("1-2 …", "3-4 …") ou por resultado isolado.
    const linhas = texto.split(/\r?\n/).map((l) => l.trim());
    const linhasRolagem = linhas.filter((l) => /^\d+\s*([-–]\s*\d+)?\s*\)?\s*\p{L}/u.test(l)).length;
    if (ocorrencias < 3 && linhasRolagem < 2) continue;
    const secoes = detectarSecoes([pg]);
    const nome = secoes.length ? secoes[0].titulo : `Tabela (p. ${pg.pagina})`;
    candidatos.push({ tipo: 'Tabela', nome, paginas_pdf: [pg.pagina], ocorrencias_de_dado: ocorrencias });
  }
  return candidatos;
}

function detectarItens(paginas) {
  const candidatos = [];
  for (const pg of paginas) {
    const texto = String(pg.texto || '');
    if (!/T\$\s*\d|\d+\s*T\$/i.test(texto)) continue;
    const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    for (const l of linhas) {
      const m = l.match(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ][\p{L}'’\-\s]{2,40})\s{2,}T\$\s*[\d.,]+/u);
      if (m) candidatos.push({ tipo: 'Item', nome: m[1].trim(), paginas_pdf: [pg.pagina] });
    }
  }
  return candidatos;
}

function detectarMagias(paginas, spellIndex) {
  const nomes = spellIndex ? new Map(spellIndex.map((s) => [norm(s.nome || s.name || ''), s.nome || s.name])) : new Map();
  const achados = new Map();
  for (const pg of paginas) {
    const alvo = norm(pg.texto || '');
    for (const [chave, original] of nomes) {
      if (!chave || chave.length < 4) continue;
      if (!alvo.includes(chave)) continue;
      const atual = achados.get(original) || { tipo: 'Magia', nome: original, paginas_pdf: [] };
      if (!atual.paginas_pdf.includes(pg.pagina)) atual.paginas_pdf.push(pg.pagina);
      achados.set(original, atual);
    }
  }
  return [...achados.values()];
}

function detectarMacros(paginas) {
  const candidatos = [];
  for (const pg of paginas) {
    const texto = String(pg.texto || '');
    if (!/\bmacro(s)?\b|\brolagem autom[aá]tica\b/i.test(texto)) continue;
    candidatos.push({ tipo: 'Macro', nome: `Menção a macro (p. ${pg.pagina})`, paginas_pdf: [pg.pagina] });
  }
  return candidatos;
}

/**
 * Índice canônico de magias: `{ magias: { slug: { name, ... } } }`.
 * Aceita array (formatos antigos) e mapa por slug, devolvendo sempre `[{ nome }]`.
 */
function carregarIndiceMagias() {
  const idxPath = path.join(__dirname, 'data', 'tormenta20-spells.json');
  if (!fs.existsSync(idxPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
    const fonte = Array.isArray(raw) ? raw : raw.magias || raw.spells || raw;
    const lista = Array.isArray(fonte) ? fonte : Object.values(fonte || {});
    return lista
      .map((s) => ({ nome: (s && (s.nome || s.name)) || '' }))
      .filter((s) => s.nome);
  } catch {
    return [];
  }
}

/**
 * Classifica a era/sistema do material por evidência textual (não por suposição):
 * marcadores do Tormenta20 (`Defesa`, `fort/ref/von`, `Pontos de Vida`, `ND`) contra
 * marcadores do Tormenta RPG/D20 3.5 (`CA`, `LB`, `For 10`). A decisão fica registrada
 * no catálogo para que a adaptação só pegue material compatível.
 */

function dedupe(candidatos, ids = new Set()) {
  const vistos = new Set();
  const saida = [];
  for (const c of candidatos) {
    const nome = String(c.nome || '').replace(/\s+/g, ' ').trim();
    if (!nome || nome.length < 3) continue;
    const chave = `${c.tipo}::${norm(nome)}`;
    if (ids.has(chave) || vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push({ ...c, nome });
  }
  return saida;
}

/* ------------------------------------------------------------------ *
 * Intake de um material
 * ------------------------------------------------------------------ */

function intakeMaterial(catalogo, material, opts, spellIndex) {
  const id = material.id;
  const pdf = material.arquivo_fonte;
  if (!pdf || !fs.existsSync(pdf)) {
    return { id, acao: 'falha', motivo: 'arquivo_fonte ausente' };
  }
  const hash = sha256File(pdf);
  const dir = path.join(MATERIAIS_DIR, id);
  const digestPath = path.join(dir, 'digest.md');
  const mapaPath = path.join(dir, 'mapa_pdf_artefatos.json');

  const jaFeito =
    !opts.force &&
    material.hash_fonte === hash &&
    Boolean(lerExtracao(dir)) &&
    fs.existsSync(digestPath) &&
    fs.existsSync(mapaPath);

  if (jaFeito) {
    if (material.status === 'REGISTRADO') {
      material.status = STATUS_INTAKE;
      material.atualizado_em = new Date().toISOString();
    }
    return { id, acao: 'ignorado', motivo: 'hash igual e artefatos presentes' };
  }

  let extracao;
  const extracaoExistente = opts.remap ? lerExtracao(dir) : null;
  try {
    if (extracaoExistente && extracaoExistente.paginas) {
      extracao = { totalPaginas: extracaoExistente.total_paginas, paginas: extracaoExistente.paginas };
    } else {
      extracao = extrairPdf(pdf, opts);
    }
  } catch (err) {
    material.status = 'FALHA_EXTRACAO';
    material.atualizado_em = new Date().toISOString();
    return { id, acao: 'falha', motivo: String(err.message || err).slice(0, 300) };
  }

  fs.mkdirSync(dir, { recursive: true });

  const paginasComTexto = extracao.paginas.filter((p) => String(p.texto || '').trim().length >= CHARS_UTEIS).length;
  const cobertura = pct(paginasComTexto, extracao.totalPaginas);
  const coberturaNum = extracao.totalPaginas ? Math.round((paginasComTexto / extracao.totalPaginas) * 100) : 0;

  const extracaoJson = {
    material_id: id,
    titulo: material.titulo,
    serie: material.serie,
    campanha: material.campanha || null,
    edicao: material.edicao ?? null,
    arquivo_fonte: pdf,
    hash_fonte: hash,
    total_paginas: extracao.totalPaginas,
    status_extracao: coberturaNum >= opts.minCobertura ? 'EXTRAIDO' : 'EXTRACAO_INSUFICIENTE',
    extraido_em: (extracaoExistente && extracaoExistente.extraido_em) || new Date().toISOString(),
    paginas: extracao.paginas
  };
  gravarExtracao(dir, extracaoJson, opts.gzip);

  const era = classificarEraDoMaterial(extracao.paginas, material);
  const secoes = detectarSecoes(extracao.paginas);
  const candidatos = dedupe([
    ...detectarAtores(extracao.paginas),
    ...detectarItens(extracao.paginas),
    ...detectarMagias(extracao.paginas, spellIndex),
    ...detectarTabelas(extracao.paginas),
    ...detectarMacros(extracao.paginas),
    ...secoes.map((s) => ({ tipo: 'Diario', nome: s.titulo, paginas_pdf: [s.pagina] }))
  ]);

  const contagem = candidatos.reduce(
    (acc, c) => {
      const chave = { Actor: 'atores', Item: 'itens', Magia: 'magias', Diario: 'diarios', Tabela: 'tabelas', Macro: 'macros' }[c.tipo];
      if (chave) acc[chave]++;
      return acc;
    },
    { atores: 0, itens: 0, magias: 0, diarios: 0, tabelas: 0, macros: 0, total: 0 }
  );
  contagem.total = candidatos.length;

  const mapa = {
    material_id: id,
    cobertura_extracao: cobertura,
    gerado_em: new Date().toISOString(),
    origem: 'HEURISTICA_INTAKE',
    aviso:
      'Candidatos de intake — NÃO são artefatos publicados. A adaptação e a validação pertencem ao motor micro (catalogo-runner) e aos gates.',
    artefatos: candidatos.map((c) => ({
      artefato_id: `candidato:${id}:${norm(c.nome).replace(/\s+/g, '-').slice(0, 40)}`,
      nome: c.nome,
      tipo: c.tipo,
      paginas_pdf: c.paginas_pdf,
      origem_rastreavel: 'HEURISTICA_INTAKE',
      status: 'CANDIDATO_INTAKE'
    }))
  };
  fs.writeFileSync(mapaPath, JSON.stringify(mapa, null, 2), 'utf8');

  const digest = [
    `# ${material.titulo}`,
    '',
    `- **ID**: \`${id}\``,
    `- **Série**: ${material.serie || '—'}${material.campanha ? ` → ${material.campanha}` : ''}`,
    `- **Edição**: ${material.edicao ?? '—'}`,
    `- **Fonte**: \`${pdf}\``,
    `- **Hash**: \`${hash}\``,
    `- **Páginas**: ${extracao.totalPaginas} (${paginasComTexto} com texto útil)`,
    `- **Cobertura de extração**: ${cobertura}`,
    `- **Era/sistema detectado**: ${era.era} (marcadores T20: ${era.evidencias.t20} · legado 3.5: ${era.evidencias.legado})`,
    `- **Intake em**: ${new Date().toISOString()}`,
    '',
    '## Candidatos detectados (heurística, não publicados)',
    '',
    `| Tipo | Qtde |`,
    `|---|---:|`,
    `| Actor | ${contagem.atores} |`,
    `| Item | ${contagem.itens} |`,
    `| Magia | ${contagem.magias} |`,
    `| Diário/seção | ${contagem.diarios} |`,
    `| Tabela | ${contagem.tabelas} |`,
    `| Macro | ${contagem.macros} |`,
    '',
    '> Limites declarados da heurística: itens só são detectados quando nome e preço aparecem na **mesma linha** do texto extraído (tabelas em colunas, como o Livro Básico, saem do PDF com o preço em linha própria — nesse caso a adaptação lê a página diretamente); tabelas exigem dado (`1d6`, `d%`) e linhas de faixa; atores exigem `ND` e `Defesa`/`PV` na mesma página.',
    '',
    '## Seções detectadas',
    '',
    ...secoes.slice(0, 120).map((s) => `- p. ${s.pagina}: ${s.titulo}`),
    secoes.length > 120 ? `- … e mais ${secoes.length - 120} seções` : ''
  ].join('\n');
  fs.writeFileSync(digestPath, digest + '\n', 'utf8');

  const pendenciasPath = path.join(dir, 'pendencias.md');
  if (coberturaNum >= opts.minCobertura && fs.existsSync(pendenciasPath)) {
    fs.unlinkSync(pendenciasPath); // pendência resolvida (ex.: OCR aplicado)
  }
  if (coberturaNum < opts.minCobertura) {
    fs.writeFileSync(
      path.join(dir, 'pendencias.md'),
      `# Pendências — ${material.titulo}\n\n- \`EXTRACAO_INSUFICIENTE\`: ${cobertura} de páginas com texto útil (mínimo ${opts.minCobertura}%). O PDF provavelmente não tem camada de texto (escaneado); é necessário OCR antes da adaptação. Nenhum texto foi inventado.\n`,
      'utf8'
    );
  }

  material.hash_fonte = hash;
  material.status = STATUS_INTAKE;
  material.cobertura_extracao = cobertura;
  material.sistema_era = era.era;
  material.contagem_candidatos = contagem;
  material.contagem = { ...(material.contagem || {}), total: 0, candidatos: candidatos.length };
  material.iteracoes_loop = (material.iteracoes_loop || 0) + 1;
  material.atualizado_em = new Date().toISOString();

  appendAuditoria({
    ts: new Date().toISOString(),
    evento: 'CATALOGO_INTAKE',
    material_id: id,
    paginas: extracao.totalPaginas,
    cobertura,
    candidatos: contagem,
    status: material.status
  });

  return { id, acao: 'extraido', cobertura, candidatos: candidatos.length, contagem };
}

/* ------------------------------------------------------------------ *
 * Remap de era (--remap)
 * ------------------------------------------------------------------ */

/** Filtro comum de escopo: `--material` isola um ID; senão vale `--status` (ou todos, se null). */
function filtrarAlvo(materiais, opts) {
  let alvo = opts.material
    ? materiais.filter((m) => m.id === opts.material)
    : opts.status
      ? materiais.filter((m) => m.status === opts.status)
      : materiais.slice();
  if (opts.serie) alvo = alvo.filter((m) => String(m.serie || '').includes(opts.serie));
  if (opts.limit) alvo = alvo.slice(0, opts.limit);
  return alvo;
}

/**
 * Recomputa `sistema_era` a partir da extração já em disco (sem reabrir o PDF)
 * e grava o valor no catálogo: `T20` | `TORMENTA_RPG_3.5` | `INDEFINIDO`.
 *
 * Idempotente: só toca o material quando o valor muda. Material sem extração
 * fica SEM era e é reportado como `sem_evidencia` — a era nunca é suposta por
 * título, edição ou data (regra do `openspec/changes/2026-12-01-adaptacao-onda-1-edicoes-t20`).
 *
 * @param {Array<object>} materiais entradas do catálogo (mutadas in-place)
 * @param {{materiaisDir?: string}} [opts]
 */
function remapearEra(materiais, opts = {}) {
  const dirRaiz = opts.materiaisDir || MATERIAIS_DIR;
  const resumo = {
    avaliados: 0,
    alterados: 0,
    inalterados: 0,
    sem_evidencia: 0,
    eras: { T20: 0, 'TORMENTA_RPG_3.5': 0, INDEFINIDO: 0 },
    sem_evidencia_ids: []
  };
  for (const material of materiais) {
    resumo.avaliados++;
    const extracao = lerExtracao(path.join(dirRaiz, material.id));
    if (!extracao || !Array.isArray(extracao.paginas) || !extracao.paginas.length) {
      resumo.sem_evidencia++;
      resumo.sem_evidencia_ids.push(material.id);
      continue;
    }
    const { era } = classificarEraDoMaterial(extracao.paginas, material);
    resumo.eras[era]++;
    if (material.sistema_era === era) {
      resumo.inalterados++;
      continue;
    }
    material.sistema_era = era;
    material.atualizado_em = new Date().toISOString();
    resumo.alterados++;
  }
  return resumo;
}

/* ------------------------------------------------------------------ *
 * Auditoria
 * ------------------------------------------------------------------ */

function auditar(catalogo, opts) {
  const materiais = listaMateriais(catalogo).filter((m) =>
    ['EM_DIGESTAO', 'REGISTRADO', 'FALHA_EXTRACAO'].includes(m.status)
  );
  const falhas = [];
  let okCount = 0;
  let bytes = 0;
  for (const m of materiais) {
    const dir = path.join(MATERIAIS_DIR, m.id);
    const motivos = [];
    if (!m.arquivo_fonte || !fs.existsSync(m.arquivo_fonte)) motivos.push('arquivo_fonte ausente');
    const ex = lerExtracao(dir);
    if (!ex) motivos.push('extracao.json(.gz) ausente');
    if (!fs.existsSync(path.join(dir, 'digest.md'))) motivos.push('digest.md ausente');
    if (!fs.existsSync(path.join(dir, 'mapa_pdf_artefatos.json'))) motivos.push('mapa_pdf_artefatos.json ausente');
    for (const nome of [EXTRACAO_JSON, EXTRACAO_GZ]) {
      const p = path.join(dir, nome);
      if (fs.existsSync(p)) bytes += fs.statSync(p).size;
    }
    if (ex) {
      const comTexto = (ex.paginas || []).filter((p) => String(p.texto || '').trim().length >= CHARS_UTEIS).length;
      const cob = ex.total_paginas ? Math.round((comTexto / ex.total_paginas) * 100) : 0;
      if (!ex.paginas || !ex.paginas.length) motivos.push('extração sem páginas');
      if (cob < opts.minCobertura) motivos.push(`cobertura ${cob}% < ${opts.minCobertura}%`);
      if (m.arquivo_fonte && fs.existsSync(m.arquivo_fonte)) {
        const hashAtual = sha256File(m.arquivo_fonte);
        if (ex.hash_fonte !== hashAtual) motivos.push('hash_fonte divergente do PDF atual');
      }
    }
    if (m.status === 'REGISTRADO') motivos.push('ainda REGISTRADO (intake não executado)');
    if (motivos.length) falhas.push({ id: m.id, titulo: m.titulo, motivos });
    else okCount++;
  }
  console.log('\n=== AUDITORIA DE INTAKE ===');
  console.log(`materiais avaliados: ${materiais.length} | ok: ${okCount} | falhas: ${falhas.length} | extrações em disco: ${(bytes / 1024 / 1024).toFixed(1)} MB`);
  for (const f of falhas.slice(0, 40)) console.log(`  ✗ ${f.id} (${f.titulo}): ${f.motivos.join('; ')}`);
  if (falhas.length > 40) console.log(`  … e mais ${falhas.length - 40} falhas`);
  return falhas.length === 0;
}

/* ------------------------------------------------------------------ *
 * Main
 * ------------------------------------------------------------------ */

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const catalogo = loadCatalogo();
  const materiais = listaMateriais(catalogo);

  if (opts.audit) {
    const ok = auditar(catalogo, opts);
    process.exit(ok ? 0 : 1);
  }

  if (opts.remap) {
    // `--remap` não roda intake: recomputa só a era, de todo o catálogo (sem filtro de status).
    const alvoRemap = filtrarAlvo(materiais, { ...opts, status: null });
    const r = remapearEra(alvoRemap, opts);
    saveCatalogo(catalogo);
    console.log('\n=== REMAP DE ERA (sistema_era) ===');
    console.log(
      `materiais avaliados: ${r.avaliados} | alterados: ${r.alterados} | inalterados: ${r.inalterados} | sem extração (sem era): ${r.sem_evidencia}`
    );
    console.log(
      `eras: T20=${r.eras.T20} · TORMENTA_RPG_3.5=${r.eras['TORMENTA_RPG_3.5']} · INDEFINIDO=${r.eras.INDEFINIDO}`
    );
    if (r.sem_evidencia_ids.length) {
      const amostra = r.sem_evidencia_ids.slice(0, 10).join(', ');
      console.log(
        `  ⚠ ${r.sem_evidencia_ids.length} material(is) sem extração em disco — era NÃO gravada (nenhuma suposição): ${amostra}${r.sem_evidencia_ids.length > 10 ? ', …' : ''}`
      );
    }
    process.exit(0);
  }

  const spellIndex = carregarIndiceMagias();
  let alvo = filtrarAlvo(materiais, opts);

  if (!alvo.length) {
    console.log('Nenhum material no escopo informado.');
    if (!opts.material && !opts.serie && !opts.limit) console.log('Todos os materiais registrados já passaram pelo intake? use --force para refazer.');
    process.exit(0);
  }

  console.log(`Intake de ${alvo.length} material(is) — cobertura mínima ${opts.minCobertura}%\n`);
  const resumo = { extraido: 0, ignorado: 0, falha: 0 };
  let i = 0;
  for (const m of alvo) {
    i++;
    process.stdout.write(`[${i}/${alvo.length}] ${m.id} ${String(m.titulo).slice(0, 42)} … `);
    const r = intakeMaterial(catalogo, m, opts, spellIndex);
    resumo[r.acao] = (resumo[r.acao] || 0) + 1;
    if (r.acao === 'extraido') console.log(`ok (${r.cobertura}, ${r.candidatos} candidatos)`);
    else if (r.acao === 'ignorado') console.log(`ignorado (${r.motivo})`);
    else console.log(`FALHA: ${r.motivo}`);
    saveCatalogo(catalogo);
  }

  console.log(`\nResumo: extraídos=${resumo.extraido}, ignorados=${resumo.ignorado}, falhas=${resumo.falha}`);
  const ok = resumo.falha === 0;
  process.exit(ok ? 0 : 1);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('❌ Erro fatal no intake:', err);
    process.exit(1);
  }
}

module.exports = { listaMateriais, lerExtracao, gravarExtracao, extrairPdf, classificarEra, detectarSecoes, detectarAtores, detectarTabelas, detectarItens, detectarMagias, dedupe, auditar, filtrarAlvo, remapearEra };
