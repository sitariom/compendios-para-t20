#!/usr/bin/env node
/**
 * Validador da publicação *Torre dos Pesadelos* (JdA).
 *
 * Cobre o furo medido no Gate C compartilhado: `findStatblock()`
 * (`scripts/validate-spec-conformance.js:417`) exige `nd \d` nos 60 primeiros caracteres do
 * bloco, mas os livros de JdA publicam o `ND` **no fim** do statblock. Resultado: os dois atores
 * desta publicação são silenciosamente ignorados pelo Gate C.
 *
 * Aqui o bloco é delimitado por âncora + primeiro `ND \d` posterior, e a comparação numérica é
 * feita de fato.
 *
 * Uso: node scripts/validate-pub-torre-pesadelos.js [--verbose]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS';
const MAT_DIR = path.join(ROOT, 'catalogo', 'materiais', MATERIAL);
const PUB_DIR = path.join(ROOT, 'packs', 'publicacoes', 'torre-dos-pesadelos');

const PACKS = {
  ameacas: 'pub-torre-pesadelos-ameacas',
  itens: 'pub-torre-pesadelos-itens',
  diarios: 'pub-torre-pesadelos-diarios',
  tabelas: 'pub-torre-pesadelos-tabelas',
  macros: 'pub-torre-pesadelos-macros'
};

let checks = 0;
const errors = [];

function ok(n = 1) {
  checks += n;
}

function fail(where, message) {
  errors.push(`${where}: ${message}`);
}

/* ------------------------------------------------------------------ *
 * Fonte
 * ------------------------------------------------------------------ */

function extracao() {
  const gz = path.join(MAT_DIR, 'extracao.json.gz');
  const plain = path.join(MAT_DIR, 'extracao.json');
  if (fs.existsSync(gz)) return JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'));
  return JSON.parse(fs.readFileSync(plain, 'utf8'));
}

function paginaTexto(n) {
  const p = extracao().paginas.find((x) => x.pagina === n);
  return p ? String(p.texto || '') : '';
}

/**
 * Recorta o bloco de statblock: da âncora até o primeiro `ND <n>` posterior.
 * É o oposto da heurística do Gate C (que exige ND no início) — JdA publica o ND no fim.
 */
function blocoStatblock(pagina, ancoraRegex) {
  const texto = paginaTexto(pagina);
  const m = texto.match(ancoraRegex);
  if (!m) return null;
  const inicio = m.index;
  const resto = texto.slice(inicio);
  const nd = resto.match(/\bND\s*(\d+)/);
  const fim = nd ? inicio + nd.index + nd[0].length : Math.min(inicio + 1800, texto.length);
  return texto.slice(inicio, fim);
}

function numero(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (s === '—' || s === '-' || s === '–' || s === '') return 0;
  const n = Number(s.replace(/[+\s]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function campo(bloco, regex) {
  const m = bloco.match(regex);
  return m ? m[1] : null;
}

/* ------------------------------------------------------------------ *
 * Leitura dos packs
 * ------------------------------------------------------------------ */

async function lerPack(nome) {
  const dir = path.join(PUB_DIR, nome);
  if (!fs.existsSync(path.join(dir, 'CURRENT'))) {
    fail(`pack ${nome}`, 'inexistente ou sem CURRENT');
    return [];
  }
  const db = new ClassicLevel(dir, { valueEncoding: 'json' });
  await db.open();
  const docs = [];
  const subs = [];
  try {
    for await (const [key, val] of db.iterator()) {
      if (key.includes('.') && !/^![a-z]+\.[a-z]+!/.test(key)) continue;
      if (key.startsWith('!journal.pages!') || key.startsWith('!actors.items!') || key.startsWith('!tables.results!')) {
        subs.push({ key, val });
        continue;
      }
      if (key.startsWith('!folders!')) continue;
      docs.push({ key, val });
    }
  } finally {
    await db.close();
  }
  return docs.map((d) => ({ ...d, subs }));
}

/* ------------------------------------------------------------------ *
 * Verificações
 * ------------------------------------------------------------------ */

const CAMPOS_ATOR = [
  { label: 'Defesa', re: /Defesa\s+(\d+)/i, pegar: (doc) => doc.system?.attributes?.defesa?.value },
  { label: 'Pontos de Vida', re: /Pontos de Vida\s+([\d.]+)/i, pegar: (doc) => doc.system?.attributes?.pv?.value },
  { label: 'Fortitude', re: /Fort\s*([+-]?\d+)/i, pegar: (doc) => doc.system?.pericias?.fort?.value },
  { label: 'Reflexos', re: /Ref\s*([+-]?\d+)/i, pegar: (doc) => doc.system?.pericias?.refl?.value },
  { label: 'Vontade', re: /Von\s*([+-]?\d+)/i, pegar: (doc) => doc.system?.pericias?.vont?.value },
  { label: 'Iniciativa', re: /Iniciativa\s*([+-]?\d+)/i, pegar: (doc) => doc.system?.pericias?.inic?.value },
  { label: 'Percepção', re: /Percepção\s*([+-]?\d+)/i, pegar: (doc) => doc.system?.pericias?.perc?.value }
];

const ATRIBUTOS = ['for', 'des', 'con', 'int', 'sab', 'car'];

/**
 * O PDF usa travessão (en dash) como sinal negativo e `—` para atributo inexistente.
 * Sem normalizar, a comparação numérica silenciosamente não casa.
 */
function normalizarBloco(raw) {
  return String(raw)
    .replace(/([—–])\s*(\d)/g, '-$2')
    .replace(/\b(For|Des|Con|Int|Sab|Car)\s*[—–-]\s*,/gi, '$1 0,');
}

function conferirAtributos(ator, blocoRaw, where) {
  const bloco = normalizarBloco(blocoRaw);
  const linha = bloco.match(
    /For\s*(-?\d+)\s*,\s*Des\s*(-?\d+)\s*,\s*Con\s*(-?\d+)\s*,\s*Int\s*(-?\d+)\s*,\s*Sab\s*(-?\d+)\s*,\s*Car\s*(-?\d+)/i
  );
  if (!linha) {
    fail(where, 'linha de atributos não encontrada no bloco do PDF');
    return;
  }
  ATRIBUTOS.forEach((atr, i) => {
    ok();
    const esperado = numero(linha[i + 1]);
    const atual = numero(ator.system?.atributos?.[atr]?.value);
    if (esperado === null) return;
    if (atual !== esperado) {
      fail(where, `atributo ${atr.toUpperCase()}: documento ${atual} ≠ PDF ${esperado}`);
    }
  });
}

function conferirNumeros(ator, bloco, where) {
  for (const campoDef of CAMPOS_ATOR) {
    ok();
    const esperado = numero(campo(bloco, campoDef.re));
    const atual = numero(campoDef.pegar(ator));
    if (esperado === null) continue;
    if (atual !== esperado) {
      fail(where, `${campoDef.label}: documento ${atual} ≠ PDF ${esperado}`);
    }
  }
  conferirAtributos(ator, bloco, where);

  ok();
  const ndPdf = numero(campo(bloco, /\bND\s*(\d+)/));
  const ndDoc = numero(ator.system?.detalhes?.nivel);
  if (ndPdf !== null && ndDoc !== null && ndPdf !== ndDoc) {
    fail(where, `ND: documento ${ndDoc} ≠ PDF ${ndPdf}`);
  }
}

async function main() {
  const verbose = process.argv.includes('--verbose');

  console.log('='.repeat(78));
  console.log('🔎 VALIDADOR — Torre dos Pesadelos (PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS)');
  console.log('='.repeat(78));

  const ameacas = await lerPack(PACKS.ameacas);
  const itens = await lerPack(PACKS.itens);
  const diarios = await lerPack(PACKS.diarios);
  const tabelas = await lerPack(PACKS.tabelas);
  const macros = await lerPack(PACKS.macros);

  /* ---- contagem ---- */
  ok();
  if (ameacas.length !== 2) fail('pub-torre-pesadelos-ameacas', `esperados 2 atores, encontrados ${ameacas.length}`);
  ok();
  if (itens.length !== 2) fail('pub-torre-pesadelos-itens', `esperados 2 itens, encontrados ${itens.length}`);
  ok();
  if (diarios.length !== 1) fail('pub-torre-pesadelos-diarios', `esperado 1 diário, encontrados ${diarios.length}`);
  ok();
  if (tabelas.length !== 1) fail('pub-torre-pesadelos-tabelas', `esperada 1 tabela, encontradas ${tabelas.length}`);
  ok();
  if (macros.length !== 1) fail('pub-torre-pesadelos-macros', `esperada 1 macro, encontradas ${macros.length}`);

  const diario = diarios[0]?.val;
  ok();
  if (!diario || diario.pages?.length !== 9) {
    fail('pub-torre-pesadelos-diarios', `esperadas 9 páginas, encontradas ${diario?.pages?.length ?? 0}`);
  }
  const paginasReais = diarios[0]?.subs.filter((s) => s.key.startsWith('!journal.pages!')) || [];
  ok();
  if (paginasReais.length !== 9) {
    fail('pub-torre-pesadelos-diarios', `esperadas 9 páginas gravadas, encontradas ${paginasReais.length}`);
  }

  const tabela = tabelas[0]?.val;
  ok();
  if (!tabela || tabela.formula !== '1d4' || tabela.results?.length !== 3) {
    fail('pub-torre-pesadelos-tabelas', `esperados fórmula 1d4 e 3 resultados, obtido ${tabela?.formula} / ${tabela?.results?.length}`);
  }

  /* ---- magias não recriadas ---- */
  for (const [nome, docs] of Object.entries({ ameacas, itens, diarios, tabelas, macros })) {
    for (const { val } of docs) {
      ok();
      if (val.type === 'magia' || val.type === 'spell') {
        fail(nome, `documento de magia "${val.name}" — magias do sistema não devem ser recriadas`);
      }
    }
  }

  /* ---- Fonte: em todo documento ---- */
  const textoTodo = (doc, subs = []) =>
    [
      doc.system?.description?.value,
      doc.system?.detalhes?.biography?.value,
      doc.description,
      doc.command,
      ...subs.map((s) => s.val?.text?.content || s.val?.description || '')
    ]
      .filter(Boolean)
      .join('\n');

  for (const [nome, docs] of Object.entries({ ameacas, itens, diarios, tabelas, macros })) {
    for (const { val, subs } of docs) {
      ok();
      if (!/Fonte:/.test(textoTodo(val, subs))) fail(nome, `documento "${val.name}" sem rodapé Fonte:`);
    }
  }

  /* ---- fidelidade numérica ---- */
  const blocos = {
    Cativo: () => blocoStatblock(9, /\bCativo\s*\n?\s*Construto Médio/i),
    'Centro Nervoso de Arquean': () => blocoStatblock(11, /Centro Nervoso\s*\n?\s*de Arquean/i)
  };

  for (const { val: ator } of ameacas) {
    const where = `ator ${ator.name}`;
    const getBloco = blocos[ator.name];
    ok();
    if (!getBloco) {
      fail(where, 'ator sem bloco de referência mapeado no validador');
      continue;
    }
    const bloco = getBloco();
    ok();
    if (!bloco) {
      fail(where, 'bloco de statblock não localizado no PDF');
      continue;
    }
    conferirNumeros(ator, bloco, where);
    if (verbose) console.log(`\n--- bloco PDF de ${ator.name} ---\n${bloco.trim()}\n`);
  }

  /* ---- regras sem campo no DataModel preservadas no texto ---- */
  const centroEntry = ameacas.find((a) => a.val.name === 'Centro Nervoso de Arquean');
  if (centroEntry) {
    const centro = centroEntry.val;
    const poderSubs = centroEntry.subs.filter((s) => s.key.startsWith(`!actors.items!${centro._id}.`));
    ok();
    if (poderSubs.length !== 5) {
      fail('ator Centro Nervoso de Arquean', `esperadas 5 habilidades embutidas, encontradas ${poderSubs.length}`);
    }
    const poderes = poderSubs.map((s) => String(s.val.system?.description?.value || '')).join('\n');
    for (const [rotulo, re] of [
      ['Regeneração 40 PV por estrutura', /40 PV por cada estrutura/],
      ['Natureza Onírica 25%', /25% de chance/],
      ['Partilhar Pesadelo 30m', /30m de raio/],
      ['Mente Alienígena 9d6', /9d6/],
      ['Manifestar Pesadelo CD 30', /CD 30/]
    ]) {
      ok();
      if (!re.test(poderes)) fail('ator Centro Nervoso de Arquean', `habilidade sem o número publicado: ${rotulo}`);
    }
  }

  /* ---- integridade referencial do diário ---- */
  if (diario) {
    ok();
    const idsPaginas = new Set(paginasReais.map((s) => s.key.split('.').pop()));
    const faltando = (diario.pages || []).filter((id) => !idsPaginas.has(id));
    if (faltando.length) fail('pub-torre-pesadelos-diarios', `páginas referenciadas e ausentes: ${faltando.join(', ')}`);
  }

  console.log('-' .repeat(78));
  console.log(`Total de checagens: ${checks} | Erros: ${errors.length}`);
  if (errors.length) {
    console.log(`\n❌ FALHAS (${errors.length}):`);
    for (const e of errors) console.log(`  - ${e}`);
    process.exit(1);
  }
  console.log('🎉 APROVADO — publicação conforme o contrato de Torre dos Pesadelos.');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Falha no validador:', err);
    process.exit(1);
  });
}

module.exports = { blocoStatblock, numero };
