#!/usr/bin/env node
/**
 * Digest Runner — transforma material `EM_DIGESTAO` em conteúdo de compêndio.
 *
 * Regra de ouro: só entra o que o PDF realmente diz. O runner não inventa ficha, não
 * completa número e não deduz mecânica: ele recorta o texto do artigo Tormenta20 e
 * grava um `JournalEntry` verbatim (uma página por página do PDF), com rodapé `Fonte:`.
 *
 * O gate de era é por PÁGINA, não por material: a mesma Dragão Brasil mistura 3D&T,
 * D&D 3.5 e Tormenta20. Página com marcador Tormenta20 e sem marcador legado entra;
 * o resto fica de fora e o motivo vai para `digest-report.json`.
 *
 * Uso:
 *   node scripts/digest-runner.js --material DB-0202 [--apply]
 *   node scripts/digest-runner.js --all-pendentes [--apply] [--limite 5]
 *   node scripts/digest-runner.js --material PUB-GUIA-DE-NPCS --apply --min-chars 300
 *
 * Sem `--apply` é dry-run: imprime o plano e não abre LevelDB.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');

const { buildJournalEntry } = require('./create-entry');
const { classificarEra, classificarEraDoMaterial } = require('./era-classifier');
const { resolveTargetPack, PACK_PREFIX_ALIASES } = require('./catalogo-init');
const { registrarPack: registrarPackLib } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_DIR = path.join(ROOT, 'catalogo');
const CATALOGO_PATH = path.join(CATALOGO_DIR, 'catalogo.json');
const MATERIAIS_DIR = path.join(CATALOGO_DIR, 'materiais');
const MODULE_PATH = path.join(ROOT, 'module.json');

// Evidência FORTE de Tormenta20: mana (`PM`), `Pontos de Mana`, bloco Defesa+Fort+Ref ou Pontos de Vida + Deslocamento m (q).
const RE_T20_FORTE = /\bPM\s*\d+|Pontos de Mana|\bPontos de Vida\s+\d+[\s\S]{0,160}?Deslocamento\s+\d+m\s*\(\d+q\)/gi;
const RE_T20_STATBLOCK = /\bDefesa\s+\d+,\s*Fort\s+[+–-]\d+,\s*Ref\s+[+–-]\d+/gi;
// Marcadores mecânicos de regras T20 (usados quando o capítulo não tem marcador legado): custo em `1 PM`, Distinções, pré-requisitos.
const RE_T20_REGRA = /\b[+-]?\d+\s*PM\b|Marca da Distin[cç][aã]o|Poder(?:es)? d[ae] Distin[cç][aã]o|Pr[eé]-requisitos?:|\bCD\s+(?:For|Des|Con|Int|Sab|Car|\d{2})\b|\bem\s+Tormenta20\b|\bmadeira\s+Tollon\b|\bmetal\s+arco-[íi]ris\b|Not[íi]cias\s+do\s+Mundo\s+de\s+Arton|Goblins\s+de\s+Valkaria/gi;
// Evidência fraca: ficha com Defesa (Tormenta20 ou Tormenta RPG).
const RE_T20_FRACA = /(^|[^A-Za-z])Defesa\s*\d+/gi;
// Marcadores exclusivos do legado: D20 3.5, Tormenta RPG (CA / NP / BBA / Teste de Resist) e 3D&T / 3DeT Victory.
// Nota: `For X, Des Y` NÃO é legado — Tormenta20 também imprime atributos nessa linha.
const RE_LEGADO =
  /Classe de Armadura|Teste de Resist|\bCA\s*\d+|\bLB\s*;|3D&T|3DeT(?:\s*Victory)?|\bd20\s*System|\bSL\s*\d+|\bNP\s*\d|\bFor\s+\d{2}\s*,\s*Des\s+\d{2}\s*,\s*Con\s+\d{2}(?=[\s\S]{0,400}(?:\bCA\b|\bNP\b|B[ôo]nus Base))|\b(?:F|H|R|A|PdF)\s*\d+\s*,\s*(?:F|H|R|A|PdF)\s*\d+|\b(?:Ganho|Perda)\s+(?:no|na|em)\b|\bteste de (?:Poder|Habilidade)\b/g;
// Página de publicidade/expediente: não vira diário.
const RE_RUIDO =
  /expediente|expediente|diretor|redator|diagrama|revista drag[aã]o brasil|assine|assinatura|publicidade|promo[cç][aã]o|pre[cç]o|R\$\s*\d|catálogo|loja/i;

const RE_HEADING = /^[A-ZÁÂÃÀÉÊÍÓÔÕÚÇ0-9][A-ZÁÂÃÀÉÊÍÓÔÕÚÇ0-9\s'’\-–—:,!.?&/()]{2,60}$/;

function normaliza(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function slugify(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Texto do PDF → HTML de página de diário, preservando parágrafos. */
function textoParaHtml(texto) {
  const linhas = String(texto || '').split(/\r?\n/);
  const blocos = [];
  let atual = [];
  const fecha = () => {
    const t = normaliza(atual.join(' '));
    if (t) blocos.push(t);
    atual = [];
  };
  for (const linha of linhas) {
    const t = normaliza(linha);
    if (!t) {
      fecha();
      continue;
    }
    // Intertítulo é linha curta SEM minúscula (caixa alta). Linha curta em caixa mista é
    // continuação de parágrafo que o PDF quebrou — vira texto normal.
    if (t.length <= 60 && /^[A-ZÁÂÃÀÉÊÍÓÔÕÚÇ0-9][^a-z]{2,59}$/.test(t) && atual.length > 0) {
      fecha();
      blocos.push(`##${t}`);
      continue;
    }
    atual.push(t);
  }
  fecha();
  return blocos
    .map((b) => (b.startsWith('##') ? `<h3>${escapeHtml(b.slice(2))}</h3>` : `<p>${escapeHtml(b)}</p>`))
    .join('');
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Extração do material, com preferência para a versão com ORDEM DE LEITURA
 * (`extracao-layout.json.gz`, gerada por `scripts/extract-layout.py`).
 *
 * O texto cru do PDF intercala as colunas; o layout reconstrói a ordem visual, o que muda a
 * qualidade do diário (parágrafo inteiro em vez de frase cortada) e é pré-requisito do parser
 * de ficha de ameaça.
 */
function lerExtracao(materialId) {
  const layout = path.join(MATERIAIS_DIR, materialId, 'extracao-layout.json.gz');
  const gz = path.join(MATERIAIS_DIR, materialId, 'extracao.json.gz');
  const plano = path.join(MATERIAIS_DIR, materialId, 'extracao.json');
  if (fs.existsSync(layout)) {
    const dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(layout)).toString('utf8'));
    const paginas = (dados.paginas || []).map((pg) => ({
      pagina: pg.pagina,
      texto: pg.texto_layout || pg.texto || '',
      texto_cru: pg.texto || '',
      colunas: pg.colunas || 1
    }));
    return { ...dados, paginas };
  }
  if (fs.existsSync(gz)) return JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'));
  if (fs.existsSync(plano)) return JSON.parse(fs.readFileSync(plano, 'utf8'));
  return null;
}

function contarOcorrencias(re, texto) {
  const m = String(texto).match(re);
  return m ? m.length : 0;
}

/**
 * Marcadores de sistema presentes na página.
 *
 * A Dragão Brasil mistura sistemas na mesma edição, e uma página de lore pode citar outro
 * RPG de passagem. Contar marcadores (em vez de testar presença) evita jogar fora página
 * de livro só porque o prefácio menciona "3D&T".
 */
function marcadores(texto) {
  const t = String(texto || '');
  return {
    t20: contarOcorrencias(RE_T20_FORTE, t) + contarOcorrencias(RE_T20_STATBLOCK, t),
    t20regra: contarOcorrencias(RE_T20_REGRA, t),
    t20fraco: contarOcorrencias(RE_T20_FRACA, t),
    legado: contarOcorrencias(RE_LEGADO, t)
  };
}

/** Página com texto suficiente e sem cara de anúncio/expediente. */
// Marcas de expediente/créditos: página institucional, não é artigo.
const RE_EXPEDIENTE =
  /Desenvolvimento:|Diagrama[cç][aã]o:|Revis[ãa]o:|Equipe da Jamb[ôo]|Copyright ©|CNPJ|Sum[áa]rio|Todos os direitos reservados|Impresso na|Tiragem/gi;

function paginaAproveitavel(texto) {
  const t = String(texto || '');
  if (normaliza(t).length < 200) return { entra: false, motivo: 'SEM_TEXTO_UTIL' };
  const marcasExpediente = contarOcorrencias(RE_EXPEDIENTE, t);
  if (marcasExpediente >= 3) return { entra: false, motivo: 'EXPEDIENTE' };
  // Página de anúncio pode conter "PV" de propaganda; exige densidade de texto real.
  if (RE_RUIDO.test(t) && normaliza(t).length < 900) return { entra: false, motivo: 'PUBLICIDADE_EXPEDIENTE' };
  return { entra: true, motivo: null };
}

/** Compatibilidade: decisão de página isolada (usada em teste e em material de era única). */
function classificarPagina(texto) {
  const pag = paginaAproveitavel(texto);
  if (!pag.entra) return pag;
  const { t20, t20fraco, legado } = marcadores(texto);
  if (legado > 0 && t20 <= legado) return { entra: false, motivo: 'LEGADO_NAO_T20' };
  if (t20 === 0 && t20fraco === 0) return { entra: false, motivo: 'SEM_MARCADOR_T20' };
  return { entra: true, motivo: null };
}

/**
 * Agrupa páginas aproveitáveis em capítulos (quebra quando faltam mais de 2 páginas).
 *
 * `era` do material decide o critério: livro Tormenta20 aceita capítulo de lore sem ficha,
 * revista de sistema misturado só aceita capítulo com assinatura Tormenta20.
 */
function agruparCapitulos(paginas, eraMaterial) {
  const capitulos = [];
  let atual = null;
  for (const pg of paginas) {
    if (!pg.entra) {
      atual = null;
      continue;
    }
    if (pg.legado > 0 && pg.t20 === 0 && (pg.t20fraco || 0) === 0) {
      pg.entra = false;
      pg.motivo = 'PAGINA_LEGADO';
      atual = null;
      continue;
    }
    if (atual && pg.pagina <= atual.ate + 2) {
      atual.paginas.push(pg);
      atual.ate = pg.pagina;
    } else {
      atual = { de: pg.pagina, ate: pg.pagina, paginas: [pg] };
      capitulos.push(atual);
    }
  }

  for (const cap of capitulos) {
    const t20 = cap.paginas.reduce((s, p) => s + p.t20, 0);
    const t20regra = cap.paginas.reduce((s, p) => s + (p.t20regra || 0), 0);
    const t20fraco = cap.paginas.reduce((s, p) => s + (p.t20fraco || 0), 0);
    const legado = cap.paginas.reduce((s, p) => s + p.legado, 0);
    const sumDef = t20fraco;
    cap.t20 = t20;
    cap.t20regra = t20regra;
    cap.t20fraco = t20fraco;
    cap.legado = legado;
    const hasT20Nd = cap.paginas.some((p) => /\bND\s*(?:\d+|1\/[24]|[½¼])/i.test(p.texto || ''));
    const hasT20Ficha = cap.paginas.some((p) => /\bDefesa\s+\d+,\s*Fort\s+[+–-]\d+,\s*Ref\s+[+–-]\d+/i.test(p.texto || ''));
    // Livro de Tormenta20 aceita capítulo de lore (sem ficha). Em revista mista, páginas de
    // 3D&T/TRPG num mesmo capítulo não devem derrubar páginas com ficha/evidência FORTE de T20.
    if (eraMaterial === 'T20') cap.entra = legado === 0 || t20 + t20fraco >= legado || hasT20Ficha;
    else cap.entra = hasT20Ficha || (t20 >= 1 && (legado === 0 || t20 + t20fraco >= legado)) || (legado === 0 && ((sumDef > 0 && hasT20Nd) || t20regra >= 2));
    if (!cap.entra) {
      for (const p of cap.paginas) {
        p.entra = false;
        p.motivo = eraMaterial === 'T20' ? 'CAPITULO_LEGADO' : 'CAPITULO_SEM_ASSINATURA_T20';
      }
      continue;
    }
    // Dentro de capítulo aceito, página de outro sistema não entra.
    if (eraMaterial !== 'T20') {
      for (const p of cap.paginas) {
        if (p.t20 === 0 && p.legado > 0) {
          p.entra = false;
          p.motivo = 'PAGINA_LEGADO_NO_CAPITULO';
        }
      }
    }
  }
  return capitulos.filter((c) => c.entra && c.paginas.some((p) => p.entra));
}

function tituloDoCapitulo(capitulo) {
  for (const pg of capitulo.paginas) {
    const linhas = String(pg.texto || '').split(/\r?\n/);
    // Página de ficha: o ND que aparece nela é estatística, não nome de artigo.
    const paginaDeFicha = /Defesa\s*\d|Pontos de Vida/i.test(String(pg.texto || ''));
    for (const linha of linhas.slice(0, 6)) {
      const t = normaliza(linha);
      if (t.length < 4 || t.length > 60) continue;
      if (!RE_HEADING.test(t) || /^\d+$/.test(t)) continue;
      // Cabeçalho de revista, expediente e créditos não nomeiam artigo.
      if (/drag[aã]o brasil|revista|expediente|edi[cç][aã]o\s*\d+/i.test(t)) continue;
      // "p. 42" e número solto são rodapé/folio, não título. "ND 10" NÃO entra aqui:
      // no bestiário é o rótulo de faixa de ND e é o único nome legível do artigo.
      if (/^p\.\s*\d+$/.test(t) || /^\d+$/.test(t)) continue;
      // Título de verdade tem pelo menos duas palavras ("ND 10" conta como duas).
      if (t.split(/\s+/).length < 2) continue;
      // Linha de ficha não é título: em revista o primeiro bloco da página é a própria
      // estatística e o diário saía nomeado "PONTOS DE VIDA 280 — ...".
      // Espaço duplo do PDF ("PONTOS DE  VIDA 280") tem de ser colapsado antes do teste.
      if (/^(iniciativa|defesa|pontos de (vida|mana)|deslocamento|tesouro|per[ií]cias|corpo a corpo|equipamento|ataque)( |$)/i.test(t)) continue;
      // "ND 13" sozinho numa página de ficha é a linha de ND do statblock (Duelo de Dragões #15
      // saía como "ND 13 — Duelo de Dragões…"). Sem cabeçalho legível, o diário fica com a faixa
      // de páginas, que é verdadeira.
      if (paginaDeFicha && /^nd\s*[\d/]+$/i.test(t)) continue;
      return t.replace(/[.!?]+$/, '');
    }
  }
  return null;
}

function packDoMaterial(material) {
  const slug = material.id.toLowerCase();
  // Mesmo nome de pack que o `catalogo-init` espera (`resolveTargetPack`): o catálogo
  // liga pack -> material pelo prefixo declarado em `T20_VALIDO_CATALOG`.
  const packName = resolveTargetPack(material.id, 'JournalEntry');
  if (material.id.startsWith('DB-')) {
    const edicao = Number(material.edicao || material.id.replace('DB-', ''));
    return {
      packName,
      packPath: `packs/revistas/dragao-brasil/edicao-${edicao}/${packName}`,
      folderRaiz: 'Dragão Brasil',
      folderNome: `Edição ${edicao}`
    };
  }
  if (material.id.startsWith('RT20-')) {
    const edicao = Number(material.id.replace('RT20-', ''));
    const pad = String(edicao).padStart(2, '0');
    const campanhaSlug = edicao <= 20 ? 'duelo-de-dragoes' : 'fulgor-dos-deuses';
    const campanhaNome = edicao <= 20 ? 'Duelo de Dragões' : 'Fúlgor dos Deuses';
    return {
      packName,
      packPath: `packs/revistas/revista-tormenta-20/${campanhaSlug}/edicao-${pad}/${packName}`,
      folderRaiz: 'Revista Tormenta 20',
      folderCampanha: campanhaNome,
      folderNome: `Edição ${pad}`
    };
  }
  const serie = material.serie || 'Tormenta 20 — Livros & Aventuras';
  return {
    packName,
    packPath: `packs/livros/${slug}/${packName}`,
    folderRaiz: serie,
    folderNome: material.titulo
  };
}

function registrarPack(mod, destino) {
  return registrarPackLib(mod, { ...destino, type: 'JournalEntry' });
}

function desregistrarPack(mod, packName) {
  const antes = mod.packs.length;
  mod.packs = mod.packs.filter((p) => p.name !== packName);
  for (const f of mod.packFolders || []) {
    f.packs = (f.packs || []).filter((n) => n !== packName);
    for (const sub of f.folders || []) sub.packs = (sub.packs || []).filter((n) => n !== packName);
  }
  mod.packFolders = (mod.packFolders || []).filter(
    (f) => (f.packs || []).length > 0 || (f.folders || []).length > 0 || f.name === 'Dragão Brasil'
  );
  for (const f of mod.packFolders) {
    f.folders = (f.folders || []).filter((sub) => (sub.packs || []).length > 0);
  }
  if (mod.packs.length !== antes) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + String.fromCharCode(10), 'utf8');
  }
  return mod.packs.length !== antes;
}

async function gravarDiarios(packPathAbs, diarios) {
  fs.mkdirSync(packPathAbs, { recursive: true });
  const db = new ClassicLevel(packPathAbs, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  // Reexecução idempotente: o pack é exclusivo do material, então limpamos o que houver antes.
  for await (const [key] of db.iterator({ gte: '!journal!', lte: '!journal!￿' })) await db.del(key);
  for await (const [key] of db.iterator({ gte: '!journal.pages!', lte: '!journal.pages!￿' })) await db.del(key);
  for (const diario of diarios) {
    const raiz = { ...diario, pages: diario.pages.map((p) => p._id) };
    await db.put(`!journal!${diario._id}`, raiz);
    for (const page of diario.pages) {
      await db.put(`!journal.pages!${diario._id}.${page._id}`, page);
    }
  }
  await db.close();
}

function pageNamesUnicas(diarios) {
  const vistos = new Set();
  for (const d of diarios) {
    for (const p of d.pages) {
      if (vistos.has(p.name)) p.name = `${p.name} · ${d.name}`;
      vistos.add(p.name);
    }
  }
}

/** Plano de digestão de um material (puro: não escreve nada). */
function planejar(material, opcoes = {}) {
  const { minChars = 300, maxPaginasPorCapitulo = 10, fontesMaximas = Infinity } = opcoes;
  const ext = lerExtracao(material.id);
  if (!ext) return { material, erro: 'SEM_EXTRACAO', diarios: [], rejeitadas: [] };

  // Prior de catálogo (`classificarEraDoMaterial`): `T20_valido` é o canon da edição e a série
  // Revista Tormenta 20 é Tormenta 20 por definição do catálogo. O gate por marcador continua
  // valendo para a Dragão Brasil, que realmente mistura 3D&T, Tormenta RPG e D20 na mesma edição.
  const eraMaterial = classificarEraDoMaterial(ext.paginas || [], material).era;
  const preT20Db = material.serie === 'Dragão Brasil' && Number(material.edicao || 999) < 144;
  if (preT20Db) {
    const temFicha = (ext.paginas || []).some((pg) => /\bDefesa\s+\d+,\s*Fort\s+[+–-]\d+,\s*Ref\s+[+–-]\d+/i.test(pg.texto || ''));
    if (!temFicha) {
      return {
        material,
        eraMaterial,
        ext,
        diarios: [],
        rejeitadas: (ext.paginas || []).map((pg) => ({ pagina: pg.pagina, motivo: 'PRE_T20_DB' })),
        paginasT20: 0
      };
    }
  }

  const paginas = (ext.paginas || []).map((pg) => {
    const cls = paginaAproveitavel(pg.texto);
    const m = cls.entra ? marcadores(pg.texto) : { t20: 0, legado: 0 };
    return { pagina: pg.pagina, texto: pg.texto || '', entra: cls.entra, motivo: cls.motivo, ...m };
  });

  const capitulos = agruparCapitulos(paginas, eraMaterial);
  const rejeitadas = paginas.filter((p) => !p.entra).map((p) => ({ pagina: p.pagina, motivo: p.motivo }));

  const selecionados = [];
  for (const cap of capitulos) {
    const chars = cap.paginas.reduce((s, p) => s + normaliza(p.texto).length, 0);
    if (chars < minChars) {
      for (const p of cap.paginas) rejeitadas.push({ pagina: p.pagina, motivo: 'BLOCO_CURTO' });
      continue;
    }
    // Divide capítulos longos em diários de no máximo N páginas.
    for (let i = 0; i < cap.paginas.length; i += maxPaginasPorCapitulo) {
      const fatia = cap.paginas.slice(i, i + maxPaginasPorCapitulo);
      selecionados.push({ de: fatia[0].pagina, ate: fatia[fatia.length - 1].pagina, paginas: fatia });
    }
  }

  const fonteLabel = `${material.titulo}${material.edicao ? '' : ''}`;
  const diarios = selecionados.slice(0, fontesMaximas).map((cap) => {
    const tituloArtigo = tituloDoCapitulo(cap);
    const faixa = cap.de === cap.ate ? `p. ${cap.de}` : `p. ${cap.de}–${cap.ate}`;
    const pages = cap.paginas.map((pg) => ({
      title: `p. ${pg.pagina}`,
      text:
        textoParaHtml(pg.texto) +
        `<p><em>Fonte: ${escapeHtml(fonteLabel)}, ${faixa} (p. ${pg.pagina}).</em></p>`
    }));
    const nome = tituloArtigo ? `${tituloArtigo} — ${fonteLabel}, ${faixa}` : `${fonteLabel} — ${faixa}`;
    return { nome, pages };
  });

  return { material, eraMaterial, ext, diarios, rejeitadas, paginasT20: paginas.filter((p) => p.entra).length };
}

function relatorioMarkdown(plano) {
  const { material, diarios, rejeitadas, paginasT20 } = plano;
  const porMotivo = {};
  for (const r of rejeitadas) porMotivo[r.motivo] = (porMotivo[r.motivo] || 0) + 1;
  const linhas = [
    `# Digesto — ${material.titulo} (${material.id})`,
    '',
    `- **Fonte:** \`${material.arquivo_fonte || '—'}\``,
    `- **Páginas T20 aproveitadas:** ${paginasT20 ?? 0}`,
    `- **Diários gerados:** ${diarios.length}`,
    `- **Páginas descartadas:** ${rejeitadas.length}`,
    '',
    '## Motivos de descarte',
    ''
  ];
  for (const [motivo, n] of Object.entries(porMotivo).sort((a, b) => b[1] - a[1])) {
    linhas.push(`- \`${motivo}\`: ${n}`);
  }
  linhas.push('', '## Diários', '');
  for (const d of diarios) linhas.push(`- ${d.nome} — ${d.pages.length} página(s)`);
  return linhas.join('\n') + '\n';
}

async function processarMaterial(material, opcoes) {
  const plano = planejar(material, opcoes);
  if (plano.erro) {
    console.log(`⚠️  ${material.id}: ${plano.erro} — nada a fazer.`);
    return { criados: 0, plano };
  }
  console.log(
    `📄 ${material.id} — ${plano.paginasT20} página(s) T20, ${plano.diarios.length} diário(s), ` +
      `${plano.rejeitadas.length} página(s) descartada(s)`
  );

  const destino = packDoMaterial(material);
  const relatorio = relatorioMarkdown(plano);
  fs.mkdirSync(path.join(MATERIAIS_DIR, material.id), { recursive: true });

  const modAtual = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const packJaExiste = modAtual.packs.some((p) => p.name === destino.packName);
  const relatorioPath = path.join(MATERIAIS_DIR, material.id, 'digest-report.json');
  // Pack de mesmo nome já registrado e SEM relatório de digesto = pack de autoria manual
  // (`inject-*`). O runner não toca: limpar esse pack apagaria conteúdo escrito à mão.
  // Outro pack de diários do mesmo material (prefixo alternativo) também bloqueia: a Torre dos
  // Pesadelos já tem `pub-torre-pesadelos-diarios` escrito à mão.
  const prefixosDoMaterial = [material.id.toLowerCase(), ...(PACK_PREFIX_ALIASES[material.id] || [])];
  const diarioManualIrmao = modAtual.packs.find(
    (p) =>
      p.name !== destino.packName &&
      p.type === 'JournalEntry' &&
      p.name.endsWith('-diarios') &&
      prefixosDoMaterial.some((pref) => p.name.startsWith(`${pref}-`))
  );
  if ((packJaExiste && !fs.existsSync(relatorioPath)) || (diarioManualIrmao && !fs.existsSync(relatorioPath))) {
    console.log(
      `   ⏭️  ${(diarioManualIrmao || { name: destino.packName }).name} já existe com autoria manual — segue intocado.`
    );
    return { criados: 0, plano, destino, pulado: true };
  }

  if (!opcoes.apply) {
    console.log(`   [dry-run] gravaria ${plano.diarios.length} diário(s) em ${destino.packPath}`);
    return { criados: 0, plano, destino };
  }

  fs.writeFileSync(path.join(MATERIAIS_DIR, material.id, 'digest-report.md'), relatorio, 'utf8');
  fs.writeFileSync(
    path.join(MATERIAIS_DIR, material.id, 'digest-report.json'),
    JSON.stringify(
      {
        material_id: material.id,
        gerado_em: new Date().toISOString(),
        paginas_t20: plano.paginasT20,
        diarios: plano.diarios.length,
        rejeitadas: plano.rejeitadas.length,
        motivos: plano.rejeitadas.reduce((acc, r) => ((acc[r.motivo] = (acc[r.motivo] || 0) + 1), acc), {}),
        pack: destino.packPath,
        concluido: true,
        diarios_nomes: plano.diarios.map((d) => d.nome)
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  if (plano.diarios.length === 0) {
    // Reexecução: o material pode ter perdido todo o conteúdo com um gate mais estrito.
    if (fs.existsSync(path.join(ROOT, destino.packPath))) {
      fs.rmSync(path.join(ROOT, destino.packPath), { recursive: true, force: true });
      console.log(`   🧹 pack ${destino.packName} removido (sem artigo Tormenta20 aproveitável).`);
    }
    desregistrarPack(modAtual, destino.packName);
    console.log('   nada a publicar: a fonte não tem artigo Tormenta20 aproveitável.');
    return { criados: 0, plano, destino, removido: true };
  }

  const docs = plano.diarios.map((d) => {
    const diario = buildJournalEntry({ name: d.nome, pages: d.pages });
    diario.ownership = { default: -1 };
    return diario;
  });
  pageNamesUnicas(docs);

  await gravarDiarios(path.join(ROOT, destino.packPath), docs);

  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const mudou = registrarPack(mod, {
    packName: destino.packName,
    packPath: destino.packPath,
    folderRaiz: destino.folderRaiz,
    folderNome: destino.folderNome,
    label: `Diários (${material.id})`
  });
  if (mudou) fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');

  console.log(`   ✅ ${docs.length} diário(s) em ${destino.packPath}${mudou ? ' (pack registrado)' : ''}`);
  return { criados: docs.length, plano, destino, docs };
}

function parseArgs(argv) {
  const opcoes = { apply: false, material: null, todos: false, limite: Infinity, minChars: 300 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') opcoes.apply = true;
    else if (a === '--material' && argv[i + 1]) opcoes.material = argv[++i];
    else if (a === '--all-pendentes') opcoes.todos = true;
    else if (a === '--reprocessar') opcoes.reprocessar = true;
    else if (a === '--limite' && argv[i + 1]) opcoes.limite = Number(argv[++i]);
    else if (a === '--min-chars' && argv[i + 1]) opcoes.minChars = Number(argv[++i]);
  }
  return opcoes;
}

async function main() {
  const opcoes = parseArgs(process.argv);
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const materiais = Object.values(catalogo.materiais);

  let alvos = [];
  if (opcoes.material) {
    const m = catalogo.materiais[opcoes.material];
    if (!m) throw new Error(`Material ${opcoes.material} não está no catálogo.`);
    alvos = [m];
  } else if (opcoes.reprocessar) {
    // Reexecução da onda inteira: materiais que já têm digesto (para atualizar/remover) mais os
    // que ganharam conteúdo com um gate refinado.
    alvos = materiais
      .filter(
        (m) =>
          ['EM_DIGESTAO', 'PUBLICADO', 'VALIDADO', 'SEM_CONTEUDO_T20', 'PROCESSADO_VALIDACAO_PENDENTE'].includes(m.status) &&
          fs.existsSync(path.join(MATERIAIS_DIR, m.id, 'extracao.json.gz'))
      )
      .sort((a, b) => a.id.localeCompare(b.id))
      .slice(0, opcoes.limite);
  } else if (opcoes.todos) {
    alvos = materiais
      .filter((m) => m.status === 'EM_DIGESTAO')
      .sort((a, b) => a.id.localeCompare(b.id))
      .slice(0, opcoes.limite);
  } else {
    console.log('Uso: node scripts/digest-runner.js (--material <ID> | --all-pendentes) [--apply] [--limite N]');
    return;
  }

  let criados = 0;
  let comConteudo = 0;
  for (const material of alvos) {
    const r = await processarMaterial(material, { ...opcoes, minChars: opcoes.minChars });
    criados += r.criados;
    if ((r.plano?.diarios || []).length) comConteudo++;
  }

  console.log(
    `\nResumo: ${alvos.length} material(is) analisado(s), ${comConteudo} com conteúdo T20, ` +
      `${criados} diário(s) gravado(s)${opcoes.apply ? '' : ' [dry-run]'}.`
  );
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ digest-runner:', err.message);
    process.exit(1);
  });
}

module.exports = { planejar, classificarPagina, marcadores, paginaAproveitavel, textoParaHtml, packDoMaterial, agruparCapitulos, tituloDoCapitulo };
