#!/usr/bin/env node
/**
 * Onda de ITENS: páginas com tabela de equipamento → geometria → autoria de item.
 *
 * O gargalo de item nunca foi a geometria (ela funciona: Heróis de Arton rendeu 51 itens com
 * `extract-geometria.py` + `extrair-itens.js` + `autorar-itens.js`). Era **achar as páginas**.
 * Procurar por texto no layout não serve: a tabela achatada põe `Preço` numa linha e `Dano` em
 * outra, então `Preço` + `Dano` na mesma página só indica candidata — quem decide é o cabeçalho
 * reconstruído por coordenada, dentro do `extrair-itens.js`.
 *
 * Este runner faz em série o que na sessão anterior foi feito à mão:
 *   1. lê a extração de layout do material e seleciona páginas candidatas (`Preço` e
 *      `Dano`/`Proteção` na mesma página);
 *   2. chama `scripts/extract-geometria.py` só nessas páginas (execFile, sem shell);
 *   3. chama `scripts/autorar-itens.js` no material, que aceita somente linha com preço **e**
 *      dano/proteção — nada é inventado;
 *   4. agrega em `catalogo/rodar-itens.{json,md}`.
 *
 * Uso:
 *   node scripts/rodar-itens.js --all [--apply] [--limite N]
 *   node scripts/rodar-itens.js --material PUB-HEROIS-DE-ARTON [--apply]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const { resolverPython } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo/catalogo.json');
const TRIAGEM_PATH = path.join(ROOT, 'catalogo/triagem.json');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo/materiais');
const GEO_SCRIPT = path.join(ROOT, 'scripts', 'extract-geometria.py');
const AUTORAR_SCRIPT = path.join(ROOT, 'scripts', 'autorar-itens.js');
const SAIDA_JSON = path.join(ROOT, 'catalogo', 'rodar-itens.json');
const SAIDA_MD = path.join(ROOT, 'catalogo', 'rodar-itens.md');

/** Páginas do material com texto de layout (a mesma fonte que o digesto usa). */
function paginasDoMaterial(materialId) {
  const dir = path.join(MATERIAIS_DIR, materialId);
  const layout = path.join(dir, 'extracao-layout.json.gz');
  if (!fs.existsSync(layout)) return [];
  const dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(layout)).toString('utf8'));
  return (dados.paginas || []).map((pg) => ({ pagina: pg.pagina, texto: pg.texto_layout || pg.texto || '' }));
}

/**
 * Páginas candidatas: têm `Preço` **e** (`Dano` ou `Proteção/Defesa`). Falso positivo aqui não
 * custa item inventado — custa uma página a mais de geometria, porque a aceitação é por coluna.
 */
function paginasCandidatas(paginas = []) {
  return paginas
    .filter(
      (pg) =>
        /pre[çc]o/i.test(pg.texto) &&
        (/(dano|prote[çc][ãa]o|defesa)/i.test(pg.texto) || (/\bitem\b/i.test(pg.texto) && /espa[çc]os?/i.test(pg.texto)))
    )
    .map((pg) => pg.pagina);
}

function materia(isAlvo, argv) {
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const triagem = fs.existsSync(TRIAGEM_PATH)
    ? JSON.parse(fs.readFileSync(TRIAGEM_PATH, 'utf8')).materiais || {}
    : {};
  const alvoMaterial = argv.includes('--material') ? argv[argv.indexOf('--material') + 1] : null;
  const limite = argv.includes('--limite') ? Number(argv[argv.indexOf('--limite') + 1]) : null;

  let lista = Object.values(catalogo.materiais).filter((m) => m.status !== 'LEGADO_MANUAL');
  if (alvoMaterial) lista = lista.filter((m) => m.id === alvoMaterial);
  else {
    // Sem material explícito, só quem tem marcador de item na triagem: a fila é medida, não presumida.
    lista = lista.filter((m) => Number(triagem[m.id]?.itens?.paginas_marcadas || 0) > 0);
  }
  if (limite) lista = lista.slice(0, limite);
  return lista;
}

function extrairGeometria(pdf, paginas, destino) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  execFileSync(resolverPython(), [GEO_SCRIPT, pdf, '--paginas', paginas.join(',')], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 200 * 1024 * 1024,
    stdio: ['ignore', fs.openSync(destino, 'w'), 'pipe']
  });
}

function autorar(materialId, geometriaPath, aplicar) {
  const args = [AUTORAR_SCRIPT, '--material', materialId, '--geometria', geometriaPath];
  if (aplicar) args.push('--apply');
  return execFileSync('node', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
}

function lerContagem(saida) {
  const m = /(\d+)\s+extraído\(s\),\s+(\d+)\s+novo\(s\)/g;
  let extraidos = 0;
  let novos = 0;
  let achado;
  while ((achado = m.exec(saida))) {
    extraidos += Number(achado[1]);
    novos += Number(achado[2]);
  }
  const gravados = /itens gravados:\s*(\d+)/.exec(saida);
  return { extraidos, novos, gravados: gravados ? Number(gravados[1]) : 0 };
}

function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const materiais = materia(true, argv);
  fs.mkdirSync(path.join(ROOT, '.tmp', 'itens'), { recursive: true });

  const resultados = [];
  for (const material of materiais) {
    const paginas = paginasCandidatas(paginasDoMaterial(material.id));
    if (!paginas.length) {
      resultados.push({ material_id: material.id, paginas: [], ...lerContagem('') , nota: 'sem página candidata' });
      continue;
    }
    if (!material.arquivo_fonte || !fs.existsSync(material.arquivo_fonte)) {
      resultados.push({ material_id: material.id, paginas, extraidos: 0, novos: 0, gravados: 0, nota: 'PDF ausente' });
      continue;
    }
    const geo = path.join(ROOT, '.tmp', 'itens', `${material.id}.json`);
    try {
      extrairGeometria(material.arquivo_fonte, paginas, geo);
      const saida = autorar(material.id, geo, aplicar);
      const contagem = lerContagem(saida);
      resultados.push({ material_id: material.id, paginas, ...contagem });
      console.log(
        `${material.id}: ${paginas.length} página(s) · ${contagem.extraidos} item(ns) · ${contagem.novos} novo(s)${aplicar ? ` · ${contagem.gravados} gravado(s)` : ' [dry-run]'}`
      );
    } catch (erro) {
      resultados.push({ material_id: material.id, paginas, extraidos: 0, novos: 0, gravados: 0, nota: String(erro.message).slice(0, 200) });
      console.log(`${material.id}: falhou — ${String(erro.message).slice(0, 120)}`);
    }
  }

  const totais = resultados.reduce(
    (acc, r) => ({
      materiais: acc.materiais + 1,
      paginas: acc.paginas + r.paginas.length,
      extraidos: acc.extraidos + r.extraidos,
      novos: acc.novos + r.novos,
      gravados: acc.gravados + r.gravados
    }),
    { materiais: 0, paginas: 0, extraidos: 0, novos: 0, gravados: 0 }
  );

  const relatorio = { gerado_em: new Date().toISOString(), aplicado: aplicar, totais, materiais: resultados };
  fs.writeFileSync(SAIDA_JSON, JSON.stringify(relatorio, null, 2) + '\n', 'utf8');

  const md = [
    '# Onda de itens — geometria → autoria',
    '',
    `Materiais: **${totais.materiais}** · páginas candidatas: **${totais.paginas}** · itens com prova: **${totais.extraidos}** · novos: **${totais.novos}**${aplicar ? ` · gravados: **${totais.gravados}**` : ' (dry-run)'}`,
    '',
    '| material | páginas | extraídos | novos | gravados |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...resultados
      .filter((r) => r.paginas.length)
      .sort((a, b) => b.extraidos - a.extraidos)
      .map((r) => `| \`${r.material_id}\` | ${r.paginas.length} | ${r.extraidos} | ${r.novos} | ${r.gravados} |`),
    ''
  ].join('\n');
  fs.writeFileSync(SAIDA_MD, md + '\n', 'utf8');

  console.log(
    `\ntotal: ${totais.materiais} material(is) · ${totais.paginas} página(s) · ${totais.extraidos} item(ns) com prova · ${totais.novos} novo(s)${aplicar ? ` · ${totais.gravados} gravado(s)` : ' [dry-run]'}`
  );
}

if (require.main === module) {
  try {
    main();
  } catch (erro) {
    console.error('❌ rodar-itens:', erro.message);
    process.exit(1);
  }
}

module.exports = { paginasCandidatas, paginasDoMaterial, lerContagem };
