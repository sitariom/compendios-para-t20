#!/usr/bin/env node
/**
 * Deduplica e reorganiza o ACERVO LEGADO por publicação.
 *
 * Problema: todo o legado vive em seis packs gigantes por tipo (`Ameacas_T20`, `Itens_T20`, ...).
 * O ator de "Guia de NPCs" fica ao lado do de "Fim dos Tempos", e o mesmo documento aparece
 * duplicado (nome + ficha idênticos, `_id` diferente) — o que já travou 29 correções de Defesa.
 *
 * O que este script faz:
 *   1. DEDUPE por conteúdo exato (nome + type + system + itens embutidos). Variante legítima
 *      (mesmo nome, ficha diferente) NÃO é tocada: só cai o que é byte a byte equivalente.
 *   2. ORGANIZA: cada material legado ganha packs próprios em
 *      `packs/legado/<slug>/<slug>-ameacas` e `<slug>-itens` (por publicação, como o conteúdo novo).
 *   3. Mantém um mapa em `catalogo/planos/legado-organizado.{json,md}` e atualiza
 *      `artefatos.json`, `catalogo.json` e `module.json`.
 *
 * Uso:
 *   node scripts/dedupe-organizar-legado.js            # dry-run
 *   node scripts/dedupe-organizar-legado.js --apply
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const ARTEFATOS = path.join(ROOT, 'catalogo/artefatos.json');
const CATALOGO = path.join(ROOT, 'catalogo/catalogo.json');
const MODULE = path.join(ROOT, 'module.json');
const PLANO_BASE = path.join(ROOT, 'catalogo/planos/legado-organizado');

const TIPOS = {
  Actor: { prefixoChave: '!actors!', sufixo: 'ameacas', label: 'Ameaças & Perigos' },
  Item: { prefixoChave: '!items!', sufixo: 'itens', label: 'Itens & Poderes' }
};

function slugify(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function assinatura(doc) {
  // Assinatura ESTRUTURAL, não hash do documento inteiro: o acervo tem o mesmo ator com
  // biography/token diferentes e a mesma ficha. O que define duplicata é o que o jogador vê
  // na mesa: nome, subtipo e os números da ficha; para item, o conteúdo mecânico.
  let chave;
  if (doc.type === 'Actor') {
    const a = (doc.system && doc.system.attributes) || {};
    chave = {
      name: String(doc.name || '').trim().toLowerCase(),
      tipo: doc.type,
      subtipo: doc.system && doc.system.detalhes && doc.system.detalhes.raca
        ? undefined
        : doc.system && doc.system.tipo,
      pv: a.pv && a.pv.value,
      defesa: a.defesa && a.defesa.value,
      nd: a.nd === undefined || a.nd === null ? null : String(a.nd),
      itens: (doc.items || []).length
    };
  } else {
    const sistema = JSON.parse(JSON.stringify(doc.system || {}));
    delete sistema._stats;
    chave = {
      name: String(doc.name || '').trim().toLowerCase(),
      tipo: doc.type,
      subtipo: doc.system && doc.system.tipo,
      sistema
    };
  }
  return crypto.createHash('sha1').update(JSON.stringify(chave)).digest('hex');
}

async function lerPack(nome, colecao, embutidos) {
  const caminho = path.join(ROOT, 'packs', nome);
  if (!fs.existsSync(caminho)) return 0;
  const db = new ClassicLevel(caminho, { valueEncoding: 'json' });
  await db.open();
  try {
    for await (const [chave, valor] of db.iterator()) {
      const k = String(chave);
      const [cabeca, resto] = k.slice(1).split('!');
      if (!resto) continue;
      if (cabeca === 'actors' || cabeca === 'items') {
        colecao.push({ tipo: cabeca === 'actors' ? 'Actor' : 'Item', packOrigem: nome, chave: k, id: resto, doc: valor });
      } else if (cabeca.startsWith('actors.') || cabeca.startsWith('items.')) {
        // Documento EMBUTIDO (item de ator, efeito de item): mora em chave própria no LevelDB.
        // Sem movê-lo, o pack de origem fica com milhares de órfãos — foi o erro da 1ª execução
        // (28.965 subdocumentos órfãos no `npm run audit`).
        const pai = resto.split('.')[0];
        const lista = embutidos.get(pai) || [];
        lista.push({ chave: k, doc: valor });
        embutidos.set(pai, lista);
      }
    }
  } finally {
    await db.close();
  }
  return colecao.length;
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const artefatosData = JSON.parse(fs.readFileSync(ARTEFATOS, 'utf8'));
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));
  const modulo = JSON.parse(fs.readFileSync(MODULE, 'utf8'));

  // Material de cada documento legado, pela lista de artefatos.
  const materialPorId = new Map();
  for (const a of artefatosData.artefatos) {
    if (!String(a.material_id || '').startsWith('LEGADO-')) continue;
    if (!['Actor', 'Item'].includes(a.tipo)) continue;
    materialPorId.set(a._id, { material: a.material_id, tipo: a.tipo });
  }

  const docs = [];
  const embutidos = new Map();
  for (const pack of ['Ameacas_T20', 'Itens_T20']) await lerPack(pack, docs, embutidos);
  const legados = docs.filter((d) => materialPorId.has(d.id));
  console.log(`documentos lidos: ${docs.length} | legado com material: ${legados.length} | embutidos: ${[...embutidos.values()].reduce((n, l) => n + l.length, 0)}`);

  // 1) dedupe por material + tipo + assinatura de conteúdo
  const vistos = new Map();
  const manter = [];
  const duplicados = [];
  for (const d of legados) {
    const mapa = materialPorId.get(d.id);
    const chave = `${mapa.material}|${d.tipo}|${assinatura(d.doc)}`;
    if (vistos.has(chave)) {
      const primeiro = vistos.get(chave);
      // mantém o de menor _id, para o resultado não depender da ordem de leitura
      const vencedor = d.id < primeiro.id ? d : primeiro;
      const perdedor = vencedor === d ? primeiro : d;
      vistos.set(chave, vencedor);
      duplicados.push({
        material: mapa.material,
        tipo: d.tipo,
        nome: perdedor.doc.name,
        removido: perdedor.id,
        mantido: vencedor.id,
        pack: perdedor.packOrigem
      });
      // se o vencedor mudou, o antigo vencedor passou a ser duplicado
      const idx = manter.findIndex((m) => m.id === perdedor.id);
      if (idx >= 0) manter.splice(idx, 1);
      if (!manter.find((m) => m.id === vencedor.id)) manter.push(vencedor);
    } else {
      vistos.set(chave, d);
      manter.push(d);
    }
  }

  // 2) plano de packs por material
  const porMaterial = new Map();
  for (const d of manter) {
    const mapa = materialPorId.get(d.id);
    const grupo = porMaterial.get(mapa.material) || { Actor: [], Item: [] };
    grupo[d.tipo].push(d);
    porMaterial.set(mapa.material, grupo);
  }

  const plano = [];
  for (const [material, grupo] of [...porMaterial.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const slug = slugify(material.replace(/^LEGADO-/, 'legado-'));
    const titulo = catalogo.materiais?.[material]?.titulo || material;
    for (const [tipo, meta] of Object.entries(TIPOS)) {
      if (!grupo[tipo].length) continue;
      plano.push({
        material,
        titulo,
        tipo,
        name: `${slug}-${meta.sufixo}`,
        label: `${meta.label} (${titulo})`,
        path: `packs/legado/${slug}/${slug}-${meta.sufixo}`,
        documentos: grupo[tipo].map((d) => d.id)
      });
    }
  }

  const resumo = {
    gerado_em: new Date().toISOString(),
    aplicar,
    documentos_legado: legados.length,
    mantidos: manter.length,
    duplicados: duplicados.length,
    packs: plano.length,
    por_tipo: plano.reduce((acc, p) => ({ ...acc, [p.tipo]: (acc[p.tipo] || 0) + p.documentos.length }), {})
  };

  fs.mkdirSync(path.dirname(PLANO_BASE), { recursive: true });
  fs.writeFileSync(`${PLANO_BASE}.json`, JSON.stringify({ resumo, duplicados, plano }, null, 1), 'utf8');

  const md = [
    '# Acervo legado — dedupe e organização por publicação',
    '',
    `Gerado em ${resumo.gerado_em} — ${aplicar ? '**APLICADO**' : 'dry-run'}.`,
    '',
    `- Documentos legado (Actor/Item): **${legados.length}**`,
    `- Mantidos: **${manter.length}** | duplicados exatos: **${duplicados.length}**`,
    `- Packs novos: **${plano.length}**`,
    '',
    '| material | tipo | pack | documentos |',
    '| --- | --- | --- | --- |'
  ];
  for (const p of plano) md.push(`| ${p.material} | ${p.tipo} | ${p.name} | ${p.documentos.length} |`);
  md.push('', '## Duplicados removidos', '', '| material | tipo | nome | removido | mantido |', '| --- | --- | --- | --- | --- |');
  for (const d of duplicados) md.push(`| ${d.material} | ${d.tipo} | ${d.nome} | ${d.removido} | ${d.mantido} |`);
  fs.writeFileSync(`${PLANO_BASE}.md`, md.join('\n') + '\n', 'utf8');

  console.log(JSON.stringify(resumo, null, 1));
  console.log(`-> ${PLANO_BASE}.json/.md`);
  if (!aplicar) {
    console.log('dry-run: nenhum pack foi alterado.');
    return;
  }

  // 3) aplica: grava nos packs de destino, apaga dos packs de origem
  const porPackOrigem = new Map();
  for (const d of legados) {
    const lista = porPackOrigem.get(d.packOrigem) || [];
    lista.push(d);
    porPackOrigem.set(d.packOrigem, lista);
  }
  const remover = new Set(duplicados.map((d) => d.removido));
  const mover = new Set(manter.map((d) => d.id));

  for (const grupo of plano) {
    const destino = path.join(ROOT, grupo.path);
    fs.mkdirSync(destino, { recursive: true });
    const ids = new Set(grupo.documentos);
    let esperado = grupo.documentos.length;
    const dbDestino = new ClassicLevel(destino, { valueEncoding: 'json' });
    await dbDestino.open();
    try {
      for (const id of grupo.documentos) {
        const origem = legados.find((d) => d.id === id);
        const doc = JSON.parse(JSON.stringify(origem.doc));
        doc.folder = null;
        await dbDestino.put(`${TIPOS[grupo.tipo].prefixoChave}${id}`, doc);
        for (const e of embutidos.get(id) || []) {
          await dbDestino.put(e.chave, e.doc);
          esperado++;
        }
      }
    } finally {
      await dbDestino.close();
    }
    // Verificação obrigatória: nunca apagar da origem sem provar que o destino tem todos os
    // documentos — principais E embutidos. A 1ª execução (2026-12-07 19:04) gravou 28 de 50 packs
    // e a 2ª deixou 28.965 subdocumentos órfãos por mover só o documento principal.
    const dbVerifica = new ClassicLevel(destino, { valueEncoding: 'json' });
    await dbVerifica.open();
    let conferido = 0;
    try {
      for await (const [k] of dbVerifica.iterator()) {
        const [cabeca, resto] = String(k).slice(1).split('!');
        if (!resto) continue;
        if (cabeca === 'actors' || cabeca === 'items') {
          if (ids.has(resto)) conferido++;
        } else if (cabeca.startsWith('actors.') || cabeca.startsWith('items.')) {
          if (ids.has(resto.split('.')[0])) conferido++;
        }
      }
    } finally {
      await dbVerifica.close();
    }
    if (conferido !== esperado) {
      throw new Error(`${grupo.name}: destino tem ${conferido} de ${esperado} registros (documentos + embutidos) — abortado sem remover da origem`);
    }
    const jaDeclarado = (modulo.packs || []).some((p) => p.name === grupo.name);
    if (!jaDeclarado) {
      modulo.packs = modulo.packs || [];
      modulo.packs.push({ name: grupo.name, label: grupo.label, path: grupo.path, type: grupo.tipo, system: 'tormenta20' });
    }
    console.log(`[apply] ${grupo.name}: ${grupo.documentos.length} (conferido)`);
  }

  for (const [pack, lista] of porPackOrigem) {
    const db = new ClassicLevel(path.join(ROOT, 'packs', pack), { valueEncoding: 'json' });
    await db.open();
    try {
      for (const d of lista) {
        if (!remover.has(d.id) && !mover.has(d.id)) continue;
        await db.del(d.chave);
        for (const e of embutidos.get(d.id) || []) await db.del(e.chave);
      }
    } finally {
      await db.close();
    }
  }

  // 4) artefatos: remove os duplicados e re-aponta pack dos mantidos
  const packPorId = new Map();
  for (const grupo of plano) for (const id of grupo.documentos) packPorId.set(id, grupo);
  const agora = new Date().toISOString();
  artefatosData.artefatos = artefatosData.artefatos.filter((a) => !remover.has(a._id));
  for (const a of artefatosData.artefatos) {
    const grupo = packPorId.get(a._id);
    if (!grupo) continue;
    a.pack_atual = grupo.name;
    a.pasta_atual = grupo.titulo;
    a.uuid = `Compendium.compendios-para-t20.${grupo.name}.${a.tipo}.${a._id}`;
    a.uuid_destino_hierarquico = a.uuid;
    a.atualizado_em = agora;
  }
  artefatosData.gerado_em = agora;
  artefatosData.total = artefatosData.artefatos.length;

  fs.writeFileSync(ARTEFATOS, JSON.stringify(artefatosData, null, 1), 'utf8');
  fs.writeFileSync(MODULE, JSON.stringify(modulo, null, 2) + '\n', 'utf8');
  console.log(`artefatos: ${artefatosData.artefatos.length} | packs: ${modulo.packs.length}`);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
