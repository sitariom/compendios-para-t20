#!/usr/bin/env node
/**
 * Extrator tipográfico de Raças (`Item:race`) e Classes (`Item:classe`) a partir
 * de `catalogo/materiais/<ID>/tipografia.json.gz`, gravando em packs `pub-*-racas`
 * e `pub-*-classes` com schema canônico Tormenta20 v13/v14 (`db-0233-{racas,classes}`).
 *
 * Uso:
 *   node scripts/extrair-racas-classes.js --all           # dry-run
 *   node scripts/extrair-racas-classes.js --all --apply   # grava nos packs
 *   node scripts/extrair-racas-classes.js --material PUB-LIVRO-BASICO [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { buildItem, saveToSourcePacks } = require('./create-entry');
const { openHierarchicalPack, saveItemToPack } = require('./hierarchical-pack-utils');
const { resolveTargetPack } = require('./catalogo-init');
const { registrarPack, rt20Info } = require('./lib/packs');
const { carregarTipografia } = require('./lib/poderes-tipografia');
const { limparTituloGhanor } = require('./lib/ghanor-spells');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const MODULE_PATH = path.join(ROOT, 'module.json');

const MATERIAIS_ALVO = [
  'PUB-LIVRO-BASICO',
  'PUB-HEROIS-DE-ARTON',
  'PUB-DEUSES-DE-ARTON',
  'PUB-AMEACAS-DE-ARTON',
  'PUB-GHANOR-RPG',
  'PUB-SKYFALL-RPG'
];

const VALID_ICONS = (() => {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'valid-system-icons.json'), 'utf8'));
    return Array.isArray(raw) ? raw : Object.keys(raw);
  } catch {
    return [];
  }
})();

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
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
  return out.replace(/\s+/g, ' ').replace(/\.\.\.\s*$/, '').trim();
}

function resolveRaceClassIcon(name, kind) {
  const n = norm(name).replace(/[^a-z0-9]/g, '');
  const folder = kind === 'race' ? 'racas' : 'classes';
  for (const ic of VALID_ICONS) {
    if (!ic.includes(`/${folder}/`)) continue;
    const base = path.posix.basename(ic, path.posix.extname(ic)).replace(/[^a-z0-9]/g, '');
    if (base === n || n.includes(base) || base.includes(n)) return ic;
  }
  return kind === 'race'
    ? 'systems/tormenta20/icons/racas/humano.webp'
    : 'systems/tormenta20/icons/classes/guerreiro.webp';
}

function parseAtributosRaca(texto) {
  const atributos = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
  const raw = String(texto || '');
  const idxHab = raw.search(/Habilidades\s+de\s+Ra[çc]a|Modificadores?\s+de\s+Atributo|B[ôo]nus\s+de\s+Atributo/i);
  const idxAttrSentence = raw.search(/(?:For[çc]a|Destreza|Constitui[çc][ãa]o|Intelig[êe]ncia|Sabedoria|Carisma)\s*[+\-–−]\s*\d|\+\d+\s+em\s+(?:um|dois|tr[êe]s|quatro)\s+atributos?/i);
  let janela;
  if (idxHab >= 0) {
    janela = raw.slice(idxHab, idxHab + 500);
  } else if (idxAttrSentence >= 0) {
    janela = raw.slice(Math.max(0, idxAttrSentence - 40), idxAttrSentence + 320);
  } else {
    janela = raw.slice(0, 600);
  }
  const head = janela.length >= 20 ? janela : raw.slice(0, 800);
  const mapa = [
    ['for', /\b(?:for[çc]a|for)\s*([+\-–−]\s*\d+)/i],
    ['des', /\b(?:destreza|des)\s*([+\-–−]\s*\d+)/i],
    ['con', /\b(?:constitui[çc][ãa]o|con)\s*([+\-–−]\s*\d+)/i],
    ['int', /\b(?:intelig[êe]ncia|int)\s*([+\-–−]\s*\d+)/i],
    ['sab', /\b(?:sabedoria|sab)\s*([+\-–−]\s*\d+)/i],
    ['car', /\b(?:carisma|car)\s*([+\-–−]\s*\d+)/i]
  ];
  for (const [key, re] of mapa) {
    const m = re.exec(head);
    if (m) {
      const val = Number(m[1].replace(/[–−]/g, '-').replace(/\s+/g, ''));
      if (Number.isFinite(val)) atributos[key] = val;
    }
  }
  let dinDesc = '';
  const mDin = /\+\d+\s+em\s+(?:um|dois|tr[êe]s|quatro|outro)\s+atributos?[^.]*/i.exec(head);
  if (mDin) dinDesc = mDin[0].trim();
  const atributosDinamicos = {
    value: dinDesc ? ['for', 'des', 'con', 'int', 'sab', 'car'] : [],
    description: dinDesc
  };
  return { atributos, atributosDinamicos };
}

const CLASSE_BASE_STATS = {
  arcanista: { pv: 2, pm: 6 },
  barbaro: { pv: 6, pm: 3 },
  bardo: { pv: 3, pm: 4 },
  bucaneiro: { pv: 4, pm: 3 },
  cacador: { pv: 4, pm: 4 },
  cavaleiro: { pv: 5, pm: 3 },
  clerigo: { pv: 4, pm: 5 },
  druida: { pv: 4, pm: 4 },
  guerreiro: { pv: 5, pm: 3 },
  inventor: { pv: 3, pm: 4 },
  ladino: { pv: 3, pm: 4 },
  lutador: { pv: 5, pm: 3 },
  nobre: { pv: 4, pm: 4 },
  paladino: { pv: 5, pm: 3 },
  treinador: { pv: 3, pm: 4 },
  frade: { pv: 3, pm: 5 },
  mago: { pv: 2, pm: 6 },
  soldado: { pv: 5, pm: 3 },
  // 14 Classes Variantes de Heróis de Arton -> base correspondente
  alquimista: { pv: 3, pm: 4 },
  atleta: { pv: 5, pm: 3 },
  burgues: { pv: 4, pm: 4 },
  duelista: { pv: 4, pm: 3 },
  ermitao: { pv: 4, pm: 4 },
  inovador: { pv: 5, pm: 3 },
  'machado de pedra': { pv: 6, pm: 3 },
  magimarcialista: { pv: 3, pm: 4 },
  necromante: { pv: 2, pm: 6 },
  santo: { pv: 5, pm: 3 },
  seteiro: { pv: 4, pm: 4 },
  usurpador: { pv: 4, pm: 5 },
  vassalo: { pv: 5, pm: 3 },
  ventanista: { pv: 3, pm: 4 }
};

function parseCaracteristicasClasse(name, texto) {
  const txt = String(texto || '');
  const base = CLASSE_BASE_STATS[norm(name)] || null;
  let pvPorNivel = base ? base.pv : 4;
  let pmPorNivel = base ? base.pm : 4;

  const secPv = /Pontos de Vida\.\s*([^.]+\.)/i.exec(txt);
  if (secPv) {
    const mPv = /ganha(?:m)?\s+(\d+)\s+PV/i.exec(secPv[1]);
    if (mPv) pvPorNivel = Number(mPv[1]);
  }
  const secPm = /Pontos de Mana\.\s*([^.]+\.)/i.exec(txt);
  if (secPm) {
    const mPm = /(\d+)\s+PM\s+(?:por|a\s+cada)\s+n[íi]vel/i.exec(secPm[1]);
    if (mPm) pmPorNivel = Number(mPm[1]);
  }

  let numPer = 2;
  const mPer = /Per[íi]cias\.\s*[^.]*mais\s+(\d+)\s+a\s+sua\s+escolha/i.exec(txt);
  if (mPer) numPer = Number(mPer[1]);

  return {
    niveis: 20,
    pvPorNivel,
    pmPorNivel,
    inicial: true,
    pericias: { inatas: '', numero: numPer }
  };
}

function extrairT20BlocosPorSecao(tip, { pagInicio, pagFim, clr, minSz = 20, ignorar = new Set(), manterBannerComoSub = new Set() }) {
  const entries = [];
  let atual = null;
  const fechar = () => {
    if (!atual) return;
    const corpo = juntarLinhas(atual.linhas);
    if (corpo.length >= 40) {
      entries.push({ nome: atual.nome, pagina: atual.pagina, texto: corpo });
    }
    atual = null;
  };

  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= pagInicio && p.pagina <= pagFim)) {
    const linhas = pg.linhas || [];
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i];
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (/^(?:Cap[íi]tulo|Constru[çc][ãa]o de Personagem|Campe[õo]es de Arton|Deuses de Arton)$/i.test(txt)) continue;
      if (l.clr === '#ffffff' && /Tormenta20/.test(l.f) && /^\d{1,3}$/.test(txt)) continue;

      if (/Tormenta20/.test(l.f) && l.clr === clr && l.sz >= minSz && l.sz < 70 && txt.length >= 2) {
        if (ignorar.has(norm(txt))) {
          if (atual) atual.linhas.push(txt + '.');
          continue;
        }
        const grp = [txt];
        while (
          i + 1 < linhas.length &&
          /Tormenta20/.test(linhas[i + 1].f) &&
          linhas[i + 1].clr === clr &&
          linhas[i + 1].sz >= minSz &&
          linhas[i + 1].sz < 70 &&
          !ignorar.has(norm(linhas[i + 1].txt))
        ) {
          i++;
          grp.push(String(linhas[i].txt || '').trim());
        }
        const cand = grp.join(' ').replace(/\s+/g, ' ').trim();
        if (ignorar.has(norm(cand)) || manterBannerComoSub.has(norm(cand))) {
          if (atual) atual.linhas.push(cand + '.');
          continue;
        }
        fechar();
        atual = { nome: cand, pagina: pg.pagina, linhas: [] };
        continue;
      }

      if (atual && l.clr !== '#ffffff' && l.clr !== '#f8d97a') {
        atual.linhas.push(txt);
      }
    }
  }
  fechar();
  return entries;
}

function extrairAmeacasRacas(tip) {
  const racas = [];
  const porNome = new Map();
  for (const pg of tip.paginas || []) {
    const banners = (pg.linhas || []).filter((l) => l.clr === '#f8d97a' && /SourceSansPro-Bold/.test(l.f)).map((l) => l.txt.trim());
    const joinedBanner = banners.join(' ').replace(/\s+/g, ' ').trim();
    const brancos = (pg.linhas || []).filter((l) => l.clr === '#ffffff' && /IowanOldStyle/.test(l.f)).map((l) => l.txt);
    if (!brancos.length) continue;

    let nome = '';
    const mNamed = /^([^:]+):\s*Habilidades de Ra[çc]a/i.exec(joinedBanner);
    const mVar = /Ra[çc]a Variante:\s*([A-Za-zÀ-ú'’\-\s]+)/i.exec(joinedBanner);
    if (mNamed) {
      nome = mNamed[1].trim();
    } else if (mVar) {
      nome = mVar[1].trim();
    } else if (pg.pagina === 305 || pg.pagina === 306 || pg.pagina === 307) {
      nome = 'Moreau';
    }
    if (!nome) continue;
    const textoBloco = juntarLinhas(brancos);
    const chave = norm(nome);
    if (porNome.has(chave)) {
      porNome.get(chave).texto += ' ' + textoBloco;
    } else {
      const obj = { nome, pagina: pg.pagina, texto: textoBloco };
      porNome.set(chave, obj);
      racas.push(obj);
    }
  }
  return racas;
}

function extrairGhanorRacasClasses(tip) {
  const racas = [];
  const classes = [];
  const extrairFaixa = (pIni, pFim, ignorar) => {
    const lista = [];
    let atual = null;
    const fechar = () => {
      if (!atual) return;
      const corpo = juntarLinhas(atual.linhas);
      if (corpo.length >= 60) lista.push({ nome: atual.nome, pagina: atual.pagina, texto: corpo });
      atual = null;
    };
    for (const pg of (tip.paginas || []).filter((p) => p.pagina >= pIni && p.pagina <= pFim)) {
      for (const l of pg.linhas || []) {
        const txt = String(l.txt || '').trim();
        if (!txt) continue;
        if (l.clr === '#000000' && /Inknut/.test(l.f) && l.sz <= 9) continue;
        if (l.clr === '#3a6268' && /Inknut.*Black/i.test(l.f) && l.sz >= 13) {
          const cand = limparTituloGhanor(txt);
          if (ignorar.has(norm(cand)) || /^Tabela\b/i.test(cand)) continue;
          fechar();
          atual = { nome: cand, pagina: pg.pagina, linhas: [] };
          continue;
        }
        if (atual && (l.clr === '#000000' || l.clr === '#6b341f')) {
          atual.linhas.push(txt);
        }
      }
    }
    fechar();
    return lista;
  };

  racas.push(...extrairFaixa(21, 27, new Set(['racas', 'habilidades de raca'])));
  classes.push(...extrairFaixa(30, 66, new Set(['classes', 'nivel de personagem', 'nivelde personagem', 'caracteristicas de classe', 'habilidades de classe'])));
  return { racas, classes };
}

function extrairSkyfallRacas(tip) {
  const racas = [];
  let atual = null;
  const ignorar = new Set(['legados', 'maldicoes']);
  const fechar = () => {
    if (!atual) return;
    const corpo = juntarLinhas(atual.linhas);
    if (corpo.length >= 60) racas.push({ nome: atual.nome, pagina: atual.pagina, texto: corpo });
    atual = null;
  };
  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 10 && p.pagina <= 23)) {
    for (const l of pg.linhas || []) {
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (l.clr === '#750603' && /NORTHWEST-Light/i.test(l.f)) continue;
      if (l.clr === '#750603' && /NORTHWEST-Bold/i.test(l.f) && l.sz >= 15) {
        if (ignorar.has(norm(txt))) continue;
        fechar();
        atual = { nome: txt.trim(), pagina: pg.pagina, linhas: [] };
        continue;
      }
      if (atual && l.clr === '#000000') atual.linhas.push(txt);
    }
  }
  fechar();
  return racas;
}

function extrairRacasEClasses(materialId, tipografia = null) {
  const tip = tipografia || carregarTipografia(materialId);
  if (!tip) return { racas: [], classes: [] };

  if (materialId === 'PUB-LIVRO-BASICO') {
    return {
      racas: extrairT20BlocosPorSecao(tip, {
        pagInicio: 25,
        pagFim: 37,
        clr: '#ce2a28',
        ignorar: new Set(['habilidades de raca', 'racas extras'])
      }),
      classes: extrairT20BlocosPorSecao(tip, {
        pagInicio: 42,
        pagFim: 90,
        clr: '#ce2a28',
        minSz: 27,
        ignorar: new Set(['subindo de nivel', 'linhagens sobrenaturais', 'forma selvagem', 'engenhocas'])
      })
    };
  }

  if (materialId === 'PUB-HEROIS-DE-ARTON') {
    const clsIgnorar = new Set(['o melhor amigo', 'truques', 'classes variantes', 'alem da vida e da morte', 'novas origens']);
    // Treinador (p. 18-23) tem sz=66 ("treinador") e variantes têm sz=27
    const racas = extrairT20BlocosPorSecao(tip, {
      pagInicio: 10,
      pagFim: 17,
      clr: '#423d79',
      ignorar: new Set(['habilidades de raca', 'novas racas'])
    });
    const classes = [];
    // Treinador inicia em p.18 com cabeçalho branco sz=66 "treinador"
    const p18_23 = (tip.paginas || []).filter((p) => p.pagina >= 18 && p.pagina <= 23)
      .flatMap((p) => p.linhas.filter((l) => l.clr !== '#ffffff' && l.clr !== '#f8d97a').map((l) => l.txt));
    classes.push({ nome: 'Treinador', pagina: 18, texto: juntarLinhas(p18_23) });
    classes.push(...extrairT20BlocosPorSecao(tip, {
      pagInicio: 24,
      pagFim: 47,
      clr: '#423d79',
      minSz: 27,
      ignorar: clsIgnorar
    }));
    return { racas, classes };
  }

  if (materialId === 'PUB-DEUSES-DE-ARTON') {
    const p38_39 = (tip.paginas || []).filter((p) => p.pagina >= 38 && p.pagina <= 39)
      .flatMap((p) => p.linhas.filter((l) => l.clr !== '#ffffff' && l.clr !== '#f8d97a').map((l) => l.txt));
    const p40_43 = (tip.paginas || []).filter((p) => p.pagina >= 40 && p.pagina <= 43)
      .flatMap((p) => p.linhas.filter((l) => l.clr !== '#ffffff' && l.clr !== '#f8d97a').map((l) => l.txt));
    return {
      racas: [{ nome: 'Suraggel (Variantes)', pagina: 38, texto: juntarLinhas(p38_39) }],
      classes: [{ nome: 'Frade', pagina: 40, texto: juntarLinhas(p40_43) }]
    };
  }

  if (materialId === 'PUB-AMEACAS-DE-ARTON') {
    return { racas: extrairAmeacasRacas(tip), classes: [] };
  }

  if (materialId === 'PUB-GHANOR-RPG') {
    return extrairGhanorRacasClasses(tip);
  }

  if (materialId === 'PUB-SKYFALL-RPG') {
    return { racas: extrairSkyfallRacas(tip), classes: [] };
  }

  if (materialId === 'RT20-006') {
    const pg16 = (tip.paginas || []).find((p) => p.pagina === 16);
    if (!pg16) return { racas: [], classes: [] };
    const linhas = (pg16.linhas || []).filter((l) => !/Tormenta20-Regular/.test(l.f) || l.sz < 25).map((l) => l.txt);
    return { racas: [{ nome: 'Naidora', pagina: 16, texto: juntarLinhas(linhas) }], classes: [] };
  }

  if (materialId === 'DB-0191') {
    const linhas = (tip.paginas || [])
      .filter((p) => p.pagina >= 57 && p.pagina <= 60)
      .flatMap((p) => (p.linhas || []).filter((l) => !/C\s+A\s+V\s+E\s+R\s+N\s+A/i.test(l.txt)).map((l) => l.txt));
    return { racas: [], classes: linhas.length ? [{ nome: 'Místico (Caverna do Saber)', pagina: 57, texto: juntarLinhas(linhas) }] : [] };
  }

  if (materialId === 'DB-0199') {
    const coletar = (pIni, pFim) => juntarLinhas(
      (tip.paginas || [])
        .filter((p) => p.pagina >= pIni && p.pagina <= pFim)
        .flatMap((p) => (p.linhas || []).filter((l) => !/C\s+A\s+V\s+E\s+R\s+N\s+A/i.test(l.txt)).map((l) => l.txt))
    );
    return {
      racas: [],
      classes: [
        { nome: 'Miragem', pagina: 82, texto: coletar(82, 85) },
        { nome: 'Místico', pagina: 86, texto: coletar(86, 93) },
        { nome: 'Samurai', pagina: 94, texto: coletar(94, 97) }
      ].filter((c) => c.texto.length >= 60)
    };
  }

  return { racas: [], classes: [] };
}

function construirDocumentoRaca(raca, material) {
  const { atributos, atributosDinamicos } = parseAtributosRaca(raca.texto);
  const desc = `<p>${escapeHtml(raca.texto)}</p><p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${escapeHtml(material.titulo)}</em>, p. ${raca.pagina}.</p>`;
  const doc = buildItem({
    name: raca.nome,
    type: 'race',
    img: resolveRaceClassIcon(raca.nome, 'race'),
    description: desc,
    system: {
      source: material.titulo,
      tags: ['Raça', material.id],
      chatFlavor: ''
    }
  });
  Object.assign(doc.system, { atributos, atributosDinamicos, skills: [] });
  return doc;
}

function construirDocumentoClasse(cls, material) {
  const extra = parseCaracteristicasClasse(cls.nome, cls.texto);
  const desc = `<p>${escapeHtml(cls.texto)}</p><p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${escapeHtml(material.titulo)}</em>, p. ${cls.pagina}.</p>`;
  const doc = buildItem({
    name: cls.nome,
    type: 'classe',
    img: resolveRaceClassIcon(cls.nome, 'classe'),
    description: desc,
    system: {
      source: material.titulo,
      tags: ['Classe', material.id],
      chatFlavor: ''
    }
  });
  Object.assign(doc.system, extra);
  return doc;
}

function destinoPack(material, mod, subtipoDoc) {
  const packName = resolveTargetPack(material.id, 'Item', subtipoDoc);
  const prefix = packName.replace(/-(racas|classes)$/, '');
  const irmao = (mod.packs || []).find((p) => p.name.startsWith(`${prefix}-`));
  let dir = irmao ? path.posix.dirname(irmao.path) : `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Publicações';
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
  }
  const labelPrefix = subtipoDoc === 'race' ? 'Raças' : 'Classes';
  return {
    packName,
    packPath: `${dir}/${packName}`,
    label: `${labelPrefix} (${material.id})`,
    type: 'Item',
    folderRaiz,
    folderCampanha,
    folderNome
  };
}

async function gravarGrupo(material, docs, subtipoDoc, mod, aplicar) {
  if (!docs.length) return 0;
  const dest = destinoPack(material, mod, subtipoDoc);
  if (!aplicar) return docs.length;

  const abs = path.join(ROOT, dest.packPath);
  const idsExistentes = new Map();
  if (fs.existsSync(path.join(abs, 'CURRENT'))) {
    const curDb = new ClassicLevel(abs, { valueEncoding: 'json' });
    await curDb.open();
    try {
      for await (const [k, v] of curDb.iterator({ gte: '!items!', lte: '!items!\uffff' })) {
        if (!String(k).slice(7).includes('.') && v?.name && v?._id) {
          idsExistentes.set(norm(v.name), v._id);
        }
      }
    } finally {
      await curDb.close();
    }
  }

  const db = await openHierarchicalPack(dest.packPath);
  try {
    for (const d of docs) {
      const idPrev = idsExistentes.get(norm(d.name));
      if (idPrev) d._id = idPrev;
      await db.put(`!items!${d._id}`, d);
      saveToSourcePacks(dest.packName, d, []);
    }
  } finally {
    await db.close();
  }
  registrarPack(mod, dest);
  return docs.length;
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
    : argv.includes('--all-magazines')
      ? ['RT20-006', 'DB-0191', 'DB-0199']
      : MATERIAIS_ALVO;

  for (const id of alvos) {
    const mat = catalogo[id];
    if (!mat) throw new Error(`material ${id} ausente`);
    const { racas, classes } = extrairRacasEClasses(id);
    const raceDocs = racas.map((r) => construirDocumentoRaca(r, mat));
    const classDocs = classes.map((c) => construirDocumentoClasse(c, mat));
    await gravarGrupo(mat, raceDocs, 'race', mod, aplicar);
    await gravarGrupo(mat, classDocs, 'classe', mod, aplicar);
    console.log(`${id}: ${racas.length} raça(s), ${classes.length} classe(s)${aplicar ? ' [gravadas]' : ' [dry-run]'}`);
  }

  if (aplicar && JSON.stringify(mod) !== modBefore) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ extrair-racas-classes:', err.message);
    process.exit(1);
  });
}

module.exports = {
  extrairRacasEClasses,
  parseAtributosRaca,
  parseCaracteristicasClasse,
  construirDocumentoRaca,
  construirDocumentoClasse
};
