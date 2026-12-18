#!/usr/bin/env node
/**
 * Extrator de Bases (`Actor:bases`), Cômodos (`Item:comodo`) e Mobílias (`Item:mobilia`)
 * para `PUB-HEROIS-DE-ARTON` (pp. 246–253) e `DB-0211` (pp. 69–75).
 *
 * Roteamento Foundry VTT:
 *   - `Item:comodo` / `Item:mobilia` -> `*-bases` (`pub-herois-art-bases`, `db-0211-bases`, type: 'Item')
 *   - `Actor:bases` (com itens embutidos `!actors.items!`) -> `*-ameacas` (`pub-herois-art-ameacas`, `db-0211-ameacas`, type: 'Actor')
 *
 * Uso:
 *   node scripts/extrair-bases-comodos.js --all                # dry-run
 *   node scripts/extrair-bases-comodos.js --material DB-0211 [--apply]
 *   node scripts/extrair-bases-comodos.js --all --apply
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');

const { buildBaseActor, buildPropertyItem } = require('./create-entry');
const { resolveTargetPack } = require('./catalogo-init');
const { registrarPack } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo', 'materiais');
const MODULE_PATH = path.join(ROOT, 'module.json');

const RE_WATERMARK = /Felipe\s+Sim[õo]es\s+de\s+Almeida(?:\s+\S+@\S+)?/gi;

const HEROIS_COMODOS_NOMES = [
  'Adega',
  'Ala dos Criados',
  'Armorial',
  'Biblioteca',
  'Calabouço',
  'Câmara de Meditação',
  'Casa da Guarda',
  'Chapelaria',
  'Cozinha',
  'Despensa',
  'Domo Protetor',
  'Enfermaria',
  'Estábulo',
  'Estufa',
  'Forjaria',
  'Gabinete Místico',
  'Ginásio',
  'Guarita',
  'Jardim Ornamental',
  'Laboratório Arcano',
  'Lavanderia',
  'Memorial',
  'Observatório',
  'Oficina de Trabalho',
  'Oratório',
  'Pátio de Treinamento',
  'Quarto do Capitão',
  'Sacada',
  'Sala de Estar',
  'Sala de Guerra',
  'Sala de Jogos',
  'Sala de Mapas',
  'Sala de Perigo',
  'Sala do Tesouro',
  'Salão de Baile',
  'Sauna',
  'Sistema de Segurança',
  'Suíte',
  'Tabernáculo',
  'Tablado',
  'Vergel'
];

const HEROIS_MOBILIAS_NOMES = [
  'Armadura Decorativa',
  'Armário de Remédios',
  'Banheira',
  'Bar',
  'Baú Reforçado',
  'Bigorna',
  'Colchão de Penas Exóticas',
  'Colmeia de Pergaminhos',
  'Criatura Empalhada',
  'Engenho Automatizado',
  'Espelho de Corpo',
  'Gárgula Animada',
  'Ídolo Dourado',
  'Lareira',
  'Lustre de Cristal',
  'Mapa-Múndi',
  'Mesa de Reuniões',
  'Obra de Arte',
  'Planetário',
  'Prataria',
  'Prateleiras Reforçadas',
  'Quadro de Diagramas',
  'Relíquia Abençoada',
  'Retratos',
  'Roleta Ahleniense'
];

const HEROIS_TIPOS_BASES = [
  { nome: 'Base — Centro de Poder', key: 'Centro de Poder', porte: 'min', seguranca: 0, moveWalk: 0 },
  { nome: 'Base — Empreendimento', key: 'Empreendimento', porte: 'min', seguranca: 0, moveWalk: 0 },
  { nome: 'Base — Esconderijo', key: 'Esconderijo', porte: 'min', seguranca: 0, moveWalk: 0 },
  { nome: 'Base — Fortificação', key: 'Fortificação', porte: 'min', seguranca: 5, moveWalk: 0 },
  { nome: 'Base — Móvel', key: 'Móvel', porte: 'min', seguranca: 0, moveWalk: 12 },
  { nome: 'Base — Residência', key: 'Residência', porte: 'min', seguranca: 0, moveWalk: 0 }
];

const DB0211_COMODOS_CUSTO = {
  'Academia': 750,
  'Biblioteca': 750,
  'Chapelaria': 1200,
  'Cozinha': 1000,
  'Cristal Dimensional': 0,
  'Despensa': 1000,
  'Enfermaria': 750,
  'Estábulos': 1000,
  'Estúdio Místico': 750,
  'Ferramental': 750,
  'Forjaria': 1000,
  'Gabinete Arcano': 1500,
  'Guarita': 800,
  'Jardim': 750,
  'Observatório': 1500,
  'Oratório': 750,
  'Quarto Adicional': 500,
  'Runa de Levitação': 0,
  'Sacrário': 1500,
  'Sala de Artes': 750,
  'Sala de Estar': 1500,
  'Sala de Guerra': 750,
  'Sala de Jogos': 750,
  'Sala de Treinamento': 1250,
  'Suítes': 1500
};

const DB0211_MOBILIAS_NOMES = [
  'Armadura Decorativa',
  'Armário de Remédios',
  'Baú Reforçado',
  'Colchão de Penas Exóticas',
  'Criatura Empalhada',
  'Gárgula Animada',
  'Ídolo Dourado',
  'Lareira',
  'Prataria',
  'Roleta Ahleniense'
];

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function juntarLinhas(linhas) {
  let out = '';
  for (const raw of linhas) {
    const l = String(raw || '').trim();
    if (!l) continue;
    if (!out) {
      out = l;
      continue;
    }
    if (/[a-záéíóúâêôãõç]-$/i.test(out) && /^[a-záéíóúâêôãõç]/i.test(l)) {
      out = out.slice(0, -1) + l;
    } else {
      out += ' ' + l;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function carregarPaginasTipografia(materialId, minPag, maxPag) {
  const dir = path.join(MATERIAIS_DIR, materialId);
  const tip = ['tipografia-t20.json.gz', 'tipografia.json.gz']
    .map((f) => path.join(dir, f))
    .find((p) => fs.existsSync(p));
  if (!tip) return [];
  const d = JSON.parse(zlib.gunzipSync(fs.readFileSync(tip)).toString('utf8'));
  return (d.paginas || [])
    .filter((p) => p.pagina >= minPag && p.pagina <= maxPag)
    .map((p) => ({
      pagina: p.pagina,
      linhas: (p.linhas || []).map((l) => ({
        txt: String(l.txt || '').replace(RE_WATERMARK, '').trim(),
        clr: String(l.clr || '').toLowerCase(),
        sz: Number(l.sz || 0),
        f: String(l.f || '')
      })).filter((l) => l.txt)
    }));
}

function filtrarLinhasCorpoHerois(linhas) {
  return linhas.filter((l) => {
    if (!l.txt) return false;
    if (l.clr === '#ffffff' || l.clr === '#f8d97a') return false;
    if (/^(?:Cap[íi]tulo\s+\d+|Arsenal\s+dos\s+Her[óo]is)$/i.test(l.txt)) return false;
    if (/^[“"]Infelizmente, seu seguro/i.test(l.txt) || /^não cobre danos causados/i.test(l.txt) || /^por vilões, senhor![”"]$/i.test(l.txt)) return false;
    return true;
  });
}

function filtrarLinhasCorpoDb0211(linhas) {
  return linhas.filter((l) => {
    if (!l.txt) return false;
    if (l.clr === '#ffffff' || l.clr === '#f5d57c') return false;
    if (/^\s*POR\s+/i.test(l.txt)) return false;
    return true;
  });
}

function matchInicioEntrada(txt, nomesSet, nomesOrig) {
  for (const nome of nomesOrig) {
    const re = new RegExp(`^${escapeRegex(nome)}\\.\\s*(.*)$`, 'i');
    const m = re.exec(txt);
    if (m && nomesSet.has(norm(nome))) {
      return { nome, resto: m[1].trim() };
    }
  }
  return null;
}

function extrairEntradasDeSecao(linhasComPag, nomesLista, opcoes = {}) {
  const nomesSet = new Set(nomesLista.map((n) => norm(n)));
  const entradas = [];
  let atual = null;

  const fechar = () => {
    if (!atual) return;
    let texto = juntarLinhas(atual.linhas);
    if (opcoes.stopPattern) {
      const mStop = opcoes.stopPattern.exec(texto);
      if (mStop) texto = texto.slice(0, mStop.index).trim();
    }
    entradas.push({ nome: atual.nome, texto, pagina: atual.pagina });
    atual = null;
  };

  for (const item of linhasComPag) {
    const txt = item.txt;
    if (opcoes.ignoreLinePattern && opcoes.ignoreLinePattern.test(txt)) {
      if (opcoes.stopOnHeading && atual) fechar();
      continue;
    }
    const hit = matchInicioEntrada(txt, nomesSet, nomesLista);
    if (hit) {
      fechar();
      atual = { nome: hit.nome, pagina: item.pagina, linhas: hit.resto ? [hit.resto] : [] };
      continue;
    }
    if (atual) {
      if (opcoes.stopHeadingPattern && opcoes.stopHeadingPattern.test(txt)) {
        fechar();
        continue;
      }
      atual.linhas.push(txt);
    }
  }
  fechar();
  return entradas;
}

function extrairPrecoMobilia(texto) {
  const matches = [...String(texto || '').matchAll(/(?:Pre[çc]o\s*)?T\$\s*([\d.]+)/gi)];
  if (!matches.length) return 0;
  const ultimo = matches[matches.length - 1][1];
  return Number(ultimo.replace(/\./g, '')) || 0;
}

function parsearBasesHerois(paginas) {
  const items = [];
  const bases = [];

  // 1. Cômodos (pp. 248-250, ignorando Tabela 3-7 na p. 249)
  const linhasComodos = [];
  let dentroTabela37 = false;
  for (const p of paginas.filter((pg) => pg.pagina >= 248 && pg.pagina <= 250)) {
    for (const l of filtrarLinhasCorpoHerois(p.linhas)) {
      if (p.pagina === 249 && /^Tabela\s+3-7:/i.test(l.txt)) {
        dentroTabela37 = true;
        continue;
      }
      if (dentroTabela37) {
        if (l.f === 'SourceSansPro-Regular' || /^Cômodo\s+Benefício$/i.test(l.txt)) continue;
        dentroTabela37 = false;
      }
      linhasComodos.push({ txt: l.txt, pagina: p.pagina });
    }
  }
  const idxComodosInicio = linhasComodos.findIndex((l) => /^Adega\./i.test(l.txt));
  const comodosBrutos = extrairEntradasDeSecao(
    idxComodosInicio >= 0 ? linhasComodos.slice(idxComodosInicio) : linhasComodos,
    HEROIS_COMODOS_NOMES
  );
  for (const c of comodosBrutos) {
    items.push({
      name: c.nome === 'Suíte' ? 'Suítes' : c.nome,
      type: 'comodo',
      preco: 1000,
      residentes: true,
      description: c.texto,
      pagina: c.pagina
    });
  }

  // 2. Mobílias (pp. 252-253, ignorando Tabela 3-8)
  const linhasMobilias = [];
  for (const p of paginas.filter((pg) => pg.pagina >= 252 && pg.pagina <= 253)) {
    for (const l of filtrarLinhasCorpoHerois(p.linhas)) {
      if (p.pagina === 252 && l.f === 'SourceSansPro-Regular') continue;
      if (/^(?:Tabela\s+3-8:|Mobília\s+Benefício$|Mobílias$)/i.test(l.txt)) continue;
      linhasMobilias.push({ txt: l.txt, pagina: p.pagina });
    }
  }
  const idxMobInicio = linhasMobilias.findIndex((l) => /^Armadura Decorativa\./i.test(l.txt));
  const mobiliasBrutas = extrairEntradasDeSecao(
    idxMobInicio >= 0 ? linhasMobilias.slice(idxMobInicio) : linhasMobilias,
    HEROIS_MOBILIAS_NOMES
  );
  for (const m of mobiliasBrutas) {
    items.push({
      name: m.nome,
      type: 'mobilia',
      preco: extrairPrecoMobilia(m.texto),
      residentes: false,
      description: m.texto,
      pagina: m.pagina
    });
  }

  // 3. Tipos de Bases (p. 247)
  const pag247 = paginas.find((p) => p.pagina === 247);
  if (pag247) {
    const linhas247 = filtrarLinhasCorpoHerois(pag247.linhas).map((l) => ({ txt: l.txt, pagina: 247 }));
    const idxTipos = linhas247.findIndex((l) => /^Centro de Poder\./i.test(l.txt));
    const tiposNomes = HEROIS_TIPOS_BASES.map((t) => t.key);
    const tiposExtr = extrairEntradasDeSecao(
      idxTipos >= 0 ? linhas247.slice(idxTipos) : [],
      tiposNomes,
      { stopHeadingPattern: /^(?:Porte|Segurança)$/i }
    );
    for (const def of HEROIS_TIPOS_BASES) {
      const encontrado = tiposExtr.find((t) => norm(t.nome) === norm(def.key));
      const textoDesc = encontrado
        ? encontrado.texto
        : `Modelo canônico de base do tipo ${def.key}.`;
      bases.push({
        name: def.nome,
        tipo: def.key,
        porte: def.porte,
        rooms: 0,
        seguranca: def.seguranca,
        moveWalk: def.moveWalk,
        biography: `<p><strong>Tipo — ${escapeHtml(def.key)}:</strong> ${escapeHtml(textoDesc)}</p><p><em>Custo inicial de construção (Porte Mínimo):</em> T$ 1.000 (manutenção T$ 100).</p>`,
        items: [],
        pagina: 247
      });
    }
  }

  return { bases, items };
}

function parsearBasesDb0211(paginas) {
  const items = [];
  const bases = [];

  // 1. Cômodos (pp. 72 e 74 — exclui tabela resumo da p. 71 onde só tem nomes/preços)
  const linhasComodos = [];
  for (const p of paginas.filter((pg) => pg.pagina === 72 || pg.pagina === 74)) {
    for (const l of filtrarLinhasCorpoDb0211(p.linhas)) {
      if (/^MOB[ÍI]LIA$/i.test(l.txt)) break;
      linhasComodos.push({ txt: l.txt, pagina: p.pagina });
    }
  }
  const nomesComodosDb = Object.keys(DB0211_COMODOS_CUSTO);
  const comodosExtr = extrairEntradasDeSecao(linhasComodos, nomesComodosDb);
  for (const c of comodosExtr) {
    items.push({
      name: c.nome,
      type: 'comodo',
      preco: DB0211_COMODOS_CUSTO[c.nome] ?? 0,
      residentes: true,
      description: c.texto,
      pagina: c.pagina
    });
  }

  // 2. Mobílias (p. 75)
  const linhasMob = [];
  for (const p of paginas.filter((pg) => pg.pagina === 75)) {
    for (const l of filtrarLinhasCorpoDb0211(p.linhas)) {
      linhasMob.push({ txt: l.txt, pagina: p.pagina });
    }
  }
  const mobExtr = extrairEntradasDeSecao(linhasMob, DB0211_MOBILIAS_NOMES);
  for (const m of mobExtr) {
    items.push({
      name: m.nome,
      type: 'mobilia',
      preco: extrairPrecoMobilia(m.texto),
      residentes: false,
      description: m.texto,
      pagina: m.pagina
    });
  }

  // 3. Actor:bases Torre dos Libertadores (pp. 69-70)
  const p69 = paginas.find((p) => p.pagina === 69);
  const p70 = paginas.find((p) => p.pagina === 70);
  if (p69 || p70) {
    const l69 = p69 ? filtrarLinhasCorpoDb0211(p69.linhas).map((l) => l.txt) : [];
    const l70 = p70 ? filtrarLinhasCorpoDb0211(p70.linhas).map((l) => l.txt) : [];
    const bioNarrativa = juntarLinhas(l69.filter((t) => !/^UM PRESENTE$/i.test(t) && !/^DIVINO$/i.test(t)));
    const regrasIdx = l70.findIndex((t) => /^Seguran[çc]a\./i.test(t));
    const ateSeg = l70.filter((t) => !/^A TORRE EM REGRAS$/i.test(t));
    const tblStart = ateSeg.findIndex((t) => /^Manuten[çc][ãa]o$/i.test(t) && ateSeg.indexOf(t) > Math.max(0, regrasIdx));
    const bioRegras = juntarLinhas(tblStart >= 0 ? ateSeg.slice(0, tblStart) : ateSeg);

    const comodosIniciais = ['Suítes', 'Quarto Adicional', 'Cristal Dimensional', 'Runa de Levitação']
      .map((nome) => {
        const found = items.find((i) => i.type === 'comodo' && norm(i.name) === norm(nome));
        return found
          ? {
              name: found.name,
              type: 'comodo',
              preco: found.preco,
              residentes: true,
              description: `<p>${escapeHtml(found.description)}</p><p><em>Fonte: Dragão Brasil #211, p. ${found.pagina}</em></p>`
            }
          : { name: nome, type: 'comodo', preco: DB0211_COMODOS_CUSTO[nome] ?? 0, residentes: true };
      });

    bases.push({
      name: 'Torre dos Libertadores',
      tipo: 'Especial (Presente de Valkaria)',
      porte: 'gra',
      rooms: 16,
      seguranca: 17,
      moveWalk: 0,
      moveFly: 36,
      biography: `<p>${escapeHtml(bioNarrativa)}</p><p><strong>Em Regras:</strong> ${escapeHtml(bioRegras)}</p>`,
      items: comodosIniciais,
      pagina: 69
    });
  }

  return { bases, items };
}

function construirDocumentoPropriedade(itemData, material) {
  const desc = itemData.description.startsWith('<')
    ? itemData.description
    : `<p>${escapeHtml(itemData.description)}</p><p><em>Fonte: ${escapeHtml(material.titulo)}, p. ${itemData.pagina}</em></p>`;
  const doc = buildPropertyItem({
    name: itemData.name,
    type: itemData.type,
    description: desc,
    preco: itemData.preco,
    residentes: itemData.residentes,
    source: material.titulo
  });
  doc.flags = {
    ...(doc.flags || {}),
    tormenta20: { ...(doc.flags?.tormenta20 || {}), source: material.titulo },
    compendios: { ...(doc.flags?.compendios || {}), gerado_por: 'extrair-bases-comodos', pagina: itemData.pagina }
  };
  return doc;
}

function construirDocumentoBase(baseData, material) {
  const bio = `${baseData.biography}<p><em>Fonte: ${escapeHtml(material.titulo)}, p. ${baseData.pagina}</em></p>`;
  const { actorDoc, embeddedDocs } = buildBaseActor({
    name: baseData.name,
    tipo: baseData.tipo,
    porte: baseData.porte,
    rooms: baseData.rooms,
    seguranca: baseData.seguranca,
    biography: bio,
    source: material.titulo,
    items: (baseData.items || []).map((it) => ({ ...it, source: material.titulo }))
  });
  if (baseData.moveWalk && actorDoc.system?.attributes?.movement?.walk) {
    actorDoc.system.attributes.movement.walk.base = baseData.moveWalk;
  }
  if (baseData.moveFly && actorDoc.system?.attributes?.movement?.fly) {
    actorDoc.system.attributes.movement.fly.base = baseData.moveFly;
  }
  actorDoc.flags = {
    ...(actorDoc.flags || {}),
    tormenta20: { ...(actorDoc.flags?.tormenta20 || {}), source: material.titulo },
    compendios: { ...(actorDoc.flags?.compendios || {}), gerado_por: 'extrair-bases-comodos', pagina: baseData.pagina }
  };
  return { actorDoc, embeddedDocs };
}

function destinoPackBases(material, mod, docType, packSlugOverride) {
  const packName = resolveTargetPack(material.id, docType, packSlugOverride);
  const prefix = packName.replace(/-(?:bases|ameacas)$/, '');
  const irmao = (mod.packs || []).find((p) => p.name === packName || p.name.startsWith(`${prefix}-`));
  let dir = irmao ? path.posix.dirname(irmao.path) : `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Tormenta 20 — Livros & Aventuras';
  let folderNome = material.titulo;

  if (material.id.startsWith('DB-')) {
    const ed = Number(material.edicao || material.id.replace('DB-', ''));
    if (!irmao) dir = `packs/revistas/dragao-brasil/edicao-${ed}`;
    folderRaiz = 'Dragão Brasil';
    folderNome = `Edição ${ed}`;
  }

  return {
    packName,
    packPath: irmao && irmao.name === packName ? irmao.path : `${dir}/${packName}`,
    label: docType === 'Actor' ? `Ameaças (${material.id})` : `Bases, Cômodos & Mobílias (${material.id})`,
    type: docType,
    folderRaiz,
    folderNome
  };
}

async function lerNomesExistentes(absPath, prefixo) {
  const nomes = new Set();
  if (!fs.existsSync(path.join(absPath, 'CURRENT'))) return nomes;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bases-'));
  try {
    fs.cpSync(absPath, tmp, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
    const db = new ClassicLevel(tmp, { valueEncoding: 'json' });
    await db.open();
    for await (const [k, v] of db.iterator({ gte: prefixo, lte: `${prefixo}\uffff` })) {
      if (k.includes('.items') || k.includes('.effects')) continue;
      if (v?.name) nomes.add(norm(v.name));
    }
    await db.close();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return nomes;
}

async function gravarItens(dest, items, material, aplicar, mod) {
  const abs = path.join(ROOT, dest.packPath);
  const existentes = await lerNomesExistentes(abs, '!items!');
  const novos = items.filter((it) => !existentes.has(norm(it.name)));
  console.log(`${material.id} (itens base): ${items.length} extraído(s), ${novos.length} novo(s) -> ${dest.packName}${aplicar ? '' : ' [dry-run]'}`);
  if (!aplicar) {
    novos.slice(0, 6).forEach((i) => console.log(`  · [${i.type}] ${i.name} (T$ ${i.preco}, p. ${i.pagina})`));
    return { extraidos: items.length, novos: novos.length, gravados: 0 };
  }
  if (!novos.length) return { extraidos: items.length, novos: 0, gravados: 0 };

  fs.mkdirSync(abs, { recursive: true });
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  let gravados = 0;
  try {
    for (const it of novos) {
      const doc = construirDocumentoPropriedade(it, material);
      const efeitos = Array.isArray(doc.effects) ? doc.effects : [];
      doc.effects = efeitos.map((e) => (typeof e === 'string' ? e : e._id));
      await db.put(`!items!${doc._id}`, doc);
      for (const eff of efeitos) {
        if (eff && typeof eff === 'object' && eff._id) {
          await db.put(`!items.effects!${doc._id}.${eff._id}`, eff);
        }
      }
      gravados++;
    }
  } finally {
    await db.close();
  }
  registrarPack(mod, dest);
  console.log(`  ✅ itens gravados em ${dest.packName}: ${gravados}`);
  return { extraidos: items.length, novos: novos.length, gravados };
}

async function gravarBases(dest, bases, material, aplicar, mod) {
  const abs = path.join(ROOT, dest.packPath);
  const existentes = await lerNomesExistentes(abs, '!actors!');
  const novos = bases.filter((b) => !existentes.has(norm(b.name)));
  console.log(`${material.id} (Actor:bases): ${bases.length} extraído(s), ${novos.length} novo(s) -> ${dest.packName}${aplicar ? '' : ' [dry-run]'}`);
  if (!aplicar) {
    novos.forEach((b) => console.log(`  · [bases porte=${b.porte} rooms=${b.rooms} seg=${b.seguranca}] ${b.name} (p. ${b.pagina})`));
    return { extraidos: bases.length, novos: novos.length, gravados: 0 };
  }
  if (!novos.length) return { extraidos: bases.length, novos: 0, gravados: 0 };

  fs.mkdirSync(abs, { recursive: true });
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  let gravados = 0;
  try {
    for (const b of novos) {
      const { actorDoc, embeddedDocs } = construirDocumentoBase(b, material);
      await db.put(`!actors!${actorDoc._id}`, actorDoc);
      for (const emb of embeddedDocs) {
        const subDoc = { ...emb.doc };
        const efeitos = Array.isArray(subDoc.effects) ? subDoc.effects : [];
        subDoc.effects = efeitos.map((e) => (typeof e === 'string' ? e : e._id));
        await db.put(emb.key, subDoc);
        for (const eff of efeitos) {
          if (eff && typeof eff === 'object' && eff._id) {
            await db.put(`!actors.items.effects!${actorDoc._id}.${subDoc._id}.${eff._id}`, eff);
          }
        }
      }
      gravados++;
    }
  } finally {
    await db.close();
  }
  registrarPack(mod, dest);
  console.log(`  ✅ bases gravadas em ${dest.packName}: ${gravados}`);
  return { extraidos: bases.length, novos: novos.length, gravados };
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const matArg = argv.indexOf('--material') > -1 ? argv[argv.indexOf('--material') + 1] : null;
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8')).materiais;
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const modBefore = JSON.stringify(mod);

  const suportados = matArg ? [matArg] : ['PUB-HEROIS-DE-ARTON', 'DB-0211'];
  let totItens = 0;
  let totBases = 0;

  for (const id of suportados) {
    const material = catalogo[id];
    if (!material) throw new Error(`material ${id} ausente do catálogo`);
    let parsed;
    if (id === 'PUB-HEROIS-DE-ARTON') {
      parsed = parsearBasesHerois(carregarPaginasTipografia(id, 246, 253));
    } else if (id === 'DB-0211') {
      parsed = parsearBasesDb0211(carregarPaginasTipografia(id, 69, 75));
    } else {
      continue;
    }

    const rItens = await gravarItens(
      destinoPackBases(material, mod, 'Item', 'comodo'),
      parsed.items,
      material,
      aplicar,
      mod
    );
    const rBases = await gravarBases(
      destinoPackBases(material, mod, 'Actor', 'bases'),
      parsed.bases,
      material,
      aplicar,
      mod
    );
    totItens += rItens.gravados;
    totBases += rBases.gravados;
  }

  if (aplicar && JSON.stringify(mod) !== modBefore) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  }
  console.log(`\nResumo bases/cômodos/mobílias: ${aplicar ? `${totItens} itens e ${totBases} bases gravados` : 'dry-run concluído'}.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ extrair-bases-comodos:', err.message);
    process.exit(1);
  });
}

module.exports = {
  parsearBasesHerois,
  parsearBasesDb0211,
  construirDocumentoPropriedade,
  construirDocumentoBase,
  extrairPrecoMobilia
};
