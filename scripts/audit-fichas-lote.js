#!/usr/bin/env node
/**
 * Auditoria de fidelidade em LOTE: fichas extraídas do PDF contra os atores que já
 * existem no compêndio (legado), publicação por publicação.
 *
 * Regra: o valor de referência do ator vem do PACK (`_id` → `system.attributes`), não
 * do nome — nome repete entre publicações (131 colisões medidas) e casaria a ficha do
 * PDF com o ator da publicação errada.
 *
 * Uso:
 *   node scripts/audit-fichas-lote.js --plano scripts/data/plano-fichas-legado.json
 *   node scripts/audit-fichas-lote.js --material LEGADO-GUIA-DE-NPCS --pdf <arquivo.pdf>
 *
 * Só lê e relata: não grava pack, não altera catálogo. Saída em
 * `catalogo/relatorios/fichas-legado-auditoria.{json,md}` e um `statblocks.json` por material.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { resolverPython } = require('./lib/packs');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const ARTEFATOS = path.join(ROOT, 'catalogo/artefatos.json');
const REL_BASE = path.join(ROOT, 'catalogo/relatorios/fichas-legado-auditoria');
const DATA_DIR = path.join(ROOT, 'scripts/data');

function arg(nome, padrao) {
  const i = process.argv.indexOf(nome);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : padrao;
}

function normaliza(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function parseNumero(texto, re) {
  const m = String(texto || '').match(re);
  if (!m) return null;
  // "2.477" no livro é dois mil quatrocentos e setenta e sete.
  return Number(String(m[1]).replace(/\./g, ''));
}

function inteiro(texto, re) {
  const m = String(texto || '').match(re);
  return m ? Number(m[1]) : null;
}

async function lerPack(caminho, alvo) {
  const db = new ClassicLevel(caminho, { valueEncoding: 'json' });
  await db.open();
  try {
    for await (const [chave, valor] of db.iterator()) {
      if (!String(chave).startsWith('!actors!')) continue;
      const id = String(chave).split('!').pop();
      const attrs = (valor && valor.system && valor.system.attributes) || {};
      alvo.set(id, {
        nome: valor.name,
        pv: attrs.pv && Number(attrs.pv.value),
        defesa: attrs.defesa && Number(attrs.defesa.value),
        nd: attrs.nd === undefined || attrs.nd === null ? null : String(attrs.nd)
      });
    }
  } finally {
    await db.close();
  }
}

function extrairFichas(pdf, destino) {
  if (fs.existsSync(destino)) return JSON.parse(fs.readFileSync(destino, 'utf8'));
  execFileSync(resolverPython(), [path.join(ROOT, 'scripts/extract-statblocks.py'), pdf, '--out', destino], {
    stdio: 'inherit'
  });
  return JSON.parse(fs.readFileSync(destino, 'utf8'));
}

function auditar(materialId, pdf, artefatos, packs) {
  const slug = materialId.toLowerCase();
  const destino = path.join(DATA_DIR, `statblocks-${slug}.json`);
  const dados = extrairFichas(pdf, destino);

  // Atores existentes desta publicação, com valor lido do pack.
  const atores = artefatos.filter(
    (a) => a.tipo === 'Actor' && a.material_id === materialId && packs.has(a._id)
  );
  // O acervo legado tem ator DUPLICADO com o mesmo nome e valores diferentes
  // (Kobold Patrulheiro 12 e 14, Thalassa 21 e 24). Guardar só o primeiro fazia a
  // auditoria acusar divergência que não existe: o valor do PDF estava no outro ator.
  const porNome = new Map();
  for (const a of atores) {
    const chave = normaliza(a.nome);
    const lista = porNome.get(chave) || [];
    lista.push({ ...packs.get(a._id), _id: a._id });
    porNome.set(chave, lista);
  }

  const vistas = new Set();
  const unicas = [];
  for (const ficha of dados.fichas) {
    const chave = `${ficha.pagina}|${normaliza(ficha.nome)}`;
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    unicas.push(ficha);
  }

  // NPC de guia de NPCs frequentemente NAO tem ND (nao e ameaca): exigir ND aqui
  // descartaria ficha boa. So PV e atributos sao obrigatorios para auditar valor.
  // Obrigatorio para auditar valor: PV (o sinal mais forte da ficha). Defesa vem no
  // mesmo bloco; atributos e ND variam de formato por publicacao (Guia de NPCs nao
  // imprime a linha de atributos), entao comparar so o que a ficha realmente traz.
  const completas = unicas.filter((f) => !f.faltando.includes('PV'));
  const linhas = [];
  let casaram = 0;
  let pvOk = 0;
  let defesaOk = 0;
  let ndOk = 0;
  let tudoOk = 0;
  let ndNaoAplicavel = 0;

  for (const ficha of completas) {
    const candidatos = porNome.get(normaliza(ficha.nome));
    if (!candidatos || !candidatos.length) continue;
    casaram += 1;
    const pv = parseNumero(ficha.texto, /Pontos de Vida\s+([\d.]+)/i);
    const defesa = inteiro(ficha.texto, /Defesa\s+(\d+)/i);
    const nd = String(ficha.nd || '').replace(/[^\d/]/g, '');
    const temNd = Boolean(nd);
    // Acerta quem reproduz o PDF: qualquer ator com o mesmo nome e o mesmo valor.
    const okPv = candidatos.some((c) => c.pv === pv);
    const okDefesa = candidatos.some((c) => c.defesa === defesa);
    const okNd = !temNd || candidatos.some((c) => String(c.nd) === nd);
    // Para o relatório, mostra o candidato mais próximo (o de PV igual, senão o primeiro).
    const alvo = candidatos.find((c) => c.pv === pv) || candidatos[0];
    if (okPv) pvOk += 1;
    if (okDefesa) defesaOk += 1;
    if (temNd && okNd) ndOk += 1;
    if (!temNd) ndNaoAplicavel += 1;
    if (okPv && okDefesa && okNd) tudoOk += 1;
    else {
      linhas.push({
        material: materialId,
        pagina: ficha.pagina,
        nome: ficha.nome,
        pdf: { pv, defesa, nd },
        legado: { pv: alvo.pv, defesa: alvo.defesa, nd: alvo.nd },
        diverge: [okPv ? null : 'PV', okDefesa ? null : 'Defesa', okNd ? null : 'ND'].filter(Boolean)
      });
    }
  }

  return {
    material: materialId,
    pdf,
    fichas_extraidas: dados.fichas.length,
    fichas_unicas: unicas.length,
    fichas_completas: completas.length,
    atores_no_compendio: atores.length,
    casaram,
    pv_ok: pvOk,
    defesa_ok: defesaOk,
    nd_ok: ndOk,
    nd_nao_aplicavel: ndNaoAplicavel,
    tudo_ok: tudoOk,
    divergencias: linhas.length,
    linhas
  };
}

async function main() {
  const planoPath = arg('--plano', 'scripts/data/plano-fichas-legado.json');
  const materialUnico = arg('--material', null);
  const pdfUnico = arg('--pdf', null);

  let plano;
  if (materialUnico && pdfUnico) plano = [{ material: materialUnico, pdf: pdfUnico }];
  else plano = JSON.parse(fs.readFileSync(path.resolve(ROOT, planoPath), 'utf8')).materiais;

  const artefatos = JSON.parse(fs.readFileSync(ARTEFATOS, 'utf8')).artefatos;

  // Um único passe pelos packs usados pelos atores-alvo.
  const packsNecessarios = new Set(
    artefatos
      .filter((a) => a.tipo === 'Actor' && plano.some((p) => p.material === a.material_id))
      .map((a) => a.pack_atual)
      .filter(Boolean)
  );
  const packs = new Map();
  for (const nome of packsNecessarios) {
    const caminho = path.join(ROOT, 'packs', nome);
    if (!fs.existsSync(caminho)) continue;
    await lerPack(caminho, packs);
  }

  const resultados = [];
  for (const item of plano) {
    const pdf = item.pdf;
    if (!fs.existsSync(pdf)) {
      console.log(`[skip] ${item.material}: PDF ausente ${pdf}`);
      continue;
    }
    try {
      const r = auditar(item.material, pdf, artefatos, packs);
      resultados.push(r);
      console.log(
        `[ok] ${item.material}: ${r.fichas_extraidas} fichas, ${r.casaram} casadas, ` +
          `PV ${r.pv_ok}, Defesa ${r.defesa_ok}, ND ${r.nd_ok}, tudo ${r.tudo_ok}, ` +
          `${r.divergencias} divergências`
      );
    } catch (erro) {
      console.log(`[erro] ${item.material}: ${erro.message}`);
    }
  }

  const divergencias = resultados.flatMap((r) => r.linhas);
  const resumo = {
    gerado_em: new Date().toISOString(),
    publicacoes: resultados.map(({ linhas, ...resto }) => resto),
    totais: {
      publicacoes: resultados.length,
      fichas_extraidas: resultados.reduce((a, r) => a + r.fichas_extraidas, 0),
      fichas_completas: resultados.reduce((a, r) => a + r.fichas_completas, 0),
      casaram: resultados.reduce((a, r) => a + r.casaram, 0),
      pv_ok: resultados.reduce((a, r) => a + r.pv_ok, 0),
      defesa_ok: resultados.reduce((a, r) => a + r.defesa_ok, 0),
      nd_ok: resultados.reduce((a, r) => a + r.nd_ok, 0),
      tudo_ok: resultados.reduce((a, r) => a + r.tudo_ok, 0),
      divergencias: divergencias.length
    }
  };

  fs.mkdirSync(path.dirname(REL_BASE), { recursive: true });
  fs.writeFileSync(`${REL_BASE}.json`, JSON.stringify({ resumo, divergencias }, null, 1), 'utf8');

  const pct = (a, b) => (b === 0 ? '0%' : `${Math.round((a / b) * 100)}%`);
  const md = [
    '# Auditoria de fichas do acervo legado',
    '',
    `Gerado em ${resumo.gerado_em}. Comparação: ficha recortada do PDF × ator existente no compêndio (valor lido do pack por \`_id\`).`,
    '',
    '| publicação | atores no compêndio | fichas do PDF | casadas | PV | Defesa | ND | tudo |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |'
  ];
  for (const p of resumo.publicacoes) {
    md.push(
      `| ${p.material} | ${p.atores_no_compendio} | ${p.fichas_extraidas} (${p.fichas_completas} c/ PV) | ${p.casaram} | ` +
        `${p.pv_ok} (${pct(p.pv_ok, p.casaram)}) | ${p.defesa_ok} (${pct(p.defesa_ok, p.casaram)}) | ` +
        `${p.nd_ok} (${pct(p.nd_ok, p.casaram)}) | ${p.tudo_ok} (${pct(p.tudo_ok, p.casaram)}) |`
    );
  }
  md.push('', '## Divergências', '', '| publicação | pág. | criatura | campo | PDF | compêndio |', '| --- | --- | --- | --- | --- | --- |');
  for (const linha of divergencias) {
    for (const campo of linha.diverge) {
      const chave = campo === 'Defesa' ? 'defesa' : campo.toLowerCase();
      md.push(
        `| ${linha.material} | ${linha.pagina} | ${linha.nome} | ${campo} | ` +
          `${linha.pdf[chave] ?? '—'} | ${linha.legado[chave] ?? '—'} |`
      );
    }
  }
  fs.writeFileSync(`${REL_BASE}.md`, md.join('\n') + '\n', 'utf8');

  console.log(JSON.stringify(resumo.totais, null, 1));
  console.log(`-> ${REL_BASE}.json`);
  console.log(`-> ${REL_BASE}.md`);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
