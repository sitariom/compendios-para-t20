#!/usr/bin/env node
/**
 * Extract Runner — cria ITENS (magias) nos compêndios a partir do texto do PDF.
 *
 * Só entra o que tem lastro: cada magia é conferida contra o índice canônico do sistema
 * (`scripts/data/tormenta20-spells.json`) em nome, círculo e escola. O que não confere vai para
 * `extract-report.json` com o motivo — nada é inventado.
 *
 * Uso:
 *   node scripts/extract-runner.js --material PUB-LIVRO-BASICO [--apply]
 *   node scripts/extract-runner.js --all-magias [--apply] [--limite N]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');

const { buildSpellItem, buildActiveEffect } = require('./create-entry');
const { resolveTargetPack } = require('./catalogo-init');
const { extrairMagias } = require('./lib/spell-parser');
const { carregarTipografiaGhanor, extrairMagiasGhanorTipografia } = require('./lib/ghanor-spells');
const { findSpell, findSupplementSpell } = require('./spell-library');
const { registrarPack: registrarPackLib, rt20Info } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo', 'materiais');
const MODULE_PATH = path.join(ROOT, 'module.json');

function lerExtracao(materialId) {
  const gz = path.join(MATERIAIS_DIR, materialId, 'extracao.json.gz');
  if (!fs.existsSync(gz)) return null;
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'));
}

function caminhoDoPack(material) {
  if (material.id.startsWith('DB-')) {
    const edicao = Number(material.edicao || material.id.replace('DB-', ''));
    return `packs/revistas/dragao-brasil/edicao-${edicao}`;
  }
  if (material.id.startsWith('RT20-')) {
    const edicao = Number(material.id.replace('RT20-', ''));
    const pad = String(edicao).padStart(2, '0');
    const campanha = edicao <= 20 ? 'duelo-de-dragoes' : 'fulgor-dos-deuses';
    return `packs/revistas/revista-tormenta-20/${campanha}/edicao-${pad}`;
  }
  return `packs/livros/${material.id.toLowerCase()}`;
}

/**
 * Descrição do item = texto do PDF, não os códigos do sistema. O gate de tela compara o que é
 * renderizado com o documento, então o cartão tem de mostrar as mesmas palavras da fonte.
 */
function descreverMagia(m, material) {
  const tipoLabel = { uni: 'Universal', arc: 'Arcana', div: 'Divina' }[m.tipo] || 'Universal';
  const escolaLabel = {
    abj: 'abjuração',
    adv: 'adivinhação',
    con: 'convocação',
    enc: 'encantamento',
    evo: 'evocação',
    ilu: 'ilusão',
    nec: 'necromancia',
    tra: 'transmutação'
  }[m.escola] || m.escola;
  const fonte = `Fonte: ${material.titulo}, p. ${m.pagina}.`;
  return (
    `<p>${tipoLabel} ${m.circulo} (${escolaLabel})</p>` +
    `<p>${escapeHtml(m.camposTexto || '')}</p>` +
    `<p>${escapeHtml(m.descricao || '')}</p>` +
    `<p><em>${escapeHtml(fonte)}</em></p>`
  );
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function registrarPack(mod, packName, packPath, label, folderRaiz, folderNome) {
  let mudou = false;
  if (!mod.packs.some((p) => p.name === packName)) {
    mod.packs.push({ name: packName, label, path: packPath, type: 'Item', system: 'tormenta20' });
    mod.packs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    mudou = true;
  }
  mod.packFolders = mod.packFolders || [];
  let raiz = mod.packFolders.find((f) => f.name === folderRaiz);
  if (!raiz) {
    raiz = { name: folderRaiz, sorting: 'a', packs: [], folders: [] };
    mod.packFolders.push(raiz);
    mudou = true;
  }
  raiz.folders = raiz.folders || [];
  let pasta = raiz.folders.find((f) => f.name === folderNome);
  if (!pasta) {
    pasta = { name: folderNome, sorting: 'm', packs: [] };
    raiz.folders.push(pasta);
    mudou = true;
  }
  if (!pasta.packs.includes(packName)) {
    pasta.packs.push(packName);
    pasta.packs.sort();
    mudou = true;
  }
  raiz.folders.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return mudou;
}

async function gravarItens(packPathAbs, itens) {
  fs.mkdirSync(packPathAbs, { recursive: true });
  const db = new ClassicLevel(packPathAbs, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  for await (const [key] of db.iterator({ gte: '!items!', lte: '!items!\uffff' })) await db.del(key);
  for await (const [key] of db.iterator({ gte: '!items.effects!', lte: '!items.effects!\uffff' })) await db.del(key);
  for (const item of itens) {
    const rawEffs = Array.isArray(item.effects) ? item.effects : [];
    const effIds = [];
    for (const eff of rawEffs) {
      if (eff && typeof eff === 'object' && eff._id) {
        effIds.push(eff._id);
        await db.put(`!items.effects!${item._id}.${eff._id}`, eff);
      } else if (typeof eff === 'string') {
        effIds.push(eff);
      }
    }
    await db.put(`!items!${item._id}`, { ...item, effects: effIds });
  }
  await db.close();
}

function construirEfeitosSuplemento(m, descHtml) {
  const efeitos = [];
  const baseTxt = descHtml.toLowerCase();
  const baseChanges = [];
  const mDef = baseTxt.match(/recebe\s*\+(\d+)\s+(?:na|em)\s+defesa/);
  if (mDef) baseChanges.push({ key: 'system.attributes.defesa.bonus', mode: 2, value: mDef[1], priority: 20 });
  const mAtk = baseTxt.match(/recebe\s*\+(\d+)\s+em\s+testes\s+de\s+ataque/);
  if (mAtk) baseChanges.push({ key: 'system.modificadores.ataque.geral', mode: 2, value: mAtk[1], priority: 20 });
  const mRd = baseTxt.match(/redu[çc][ãa]o\s+de\s+dano\s+(\d+)/);
  if (mRd) baseChanges.push({ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: mRd[1], priority: 20 });
  const mRes = baseTxt.match(/recebe\s*\+(\d+)\s+em\s+testes\s+de\s+resist[êe]ncia/);
  if (mRes) baseChanges.push({ key: 'system.modificadores.pericias.resistencia', mode: 2, value: mRes[1], priority: 20 });
  if (baseChanges.length > 0) {
    efeitos.push(buildActiveEffect({
      name: m.nome,
      changes: baseChanges,
      transfer: true,
      disabled: false,
      flags: { tormenta20: { durationScene: m.duracao === 'scene' } }
    }));
  }
  for (const ap of (m.aprimoramentos || [])) {
    const ch = [];
    const mDano = ap.descricao.match(/aumenta\s+o\s+dano(?:\s+[^.]{0,30})?\s+em\s*\+(\d+d\d+(?:[+-]\d+)?)/i);
    if (mDano) ch.push({ key: 'dano', mode: 2, value: mDano[1], priority: 0 });
    efeitos.push(buildActiveEffect({
      name: ap.rotulo || `+${ap.custo} PM`,
      description: ap.descricao,
      changes: ch,
      disabled: true,
      transfer: true,
      flags: {
        tormenta20: {
          onuse: true,
          spell: true,
          self: true,
          aumenta: /aumenta/i.test(ap.descricao),
          custo: ap.custo
        }
      }
    }));
  }
  return efeitos;
}

async function lerIdsExistentes(packPathAbs) {
  const mapa = new Map();
  if (!fs.existsSync(path.join(packPathAbs, 'CURRENT'))) return mapa;
  const db = new ClassicLevel(packPathAbs, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  try {
    for await (const [k, v] of db.iterator({ gte: '!items!', lte: '!items!\uffff' })) {
      if (String(k).slice(7).includes('.')) continue;
      if (v && v.name && v._id) mapa.set(v.name.toLowerCase().trim(), v._id);
    }
  } finally {
    await db.close();
  }
  return mapa;
}

async function processar(material, opcoes) {
  let magias = [];
  let rejeitadas = [];
  if (material.id === 'PUB-GHANOR-RPG') {
    const tip = carregarTipografiaGhanor(material.id);
    if (!tip) {
      console.log(`⚠️  ${material.id}: sem tipografia.json.gz.`);
      return { criados: 0 };
    }
    ({ magias, rejeitadas } = extrairMagiasGhanorTipografia(tip));
  } else {
    const ext = lerExtracao(material.id);
    if (!ext) {
      console.log(`⚠️  ${material.id}: sem extração.`);
      return { criados: 0 };
    }
    ({ magias, rejeitadas } = extrairMagias(ext.paginas, { aceitarSuplemento: Boolean(opcoes.suplementos) }));
  }
  console.log(`📘 ${material.id} — ${magias.length} magia(s) válida(s), ${rejeitadas.length} rejeitada(s).`);

  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const packName = resolveTargetPack(material.id, 'Item', 'magia');
  const existingPack = (mod.packs || []).find((p) => p.name === packName);
  const packPath = existingPack ? existingPack.path : `${caminhoDoPack(material)}/${packName}`;

  if (!opcoes.apply) {
    console.log(`   [dry-run] gravaria ${magias.length} magia(s) em ${packPath}`);
    return { criados: 0, magias, rejeitadas, packName, packPath };
  }

  const relatorio = {
    material_id: material.id,
    gerado_em: new Date().toISOString(),
    magias: magias.length,
    rejeitadas: rejeitadas.length,
    motivos: rejeitadas.reduce((acc, r) => ((acc[r.motivo] = (acc[r.motivo] || 0) + 1), acc), {}),
    pack: packPath,
    concluido: true
  };
  fs.mkdirSync(path.join(MATERIAIS_DIR, material.id), { recursive: true });
  fs.writeFileSync(
    path.join(MATERIAIS_DIR, material.id, 'extract-report.json'),
    JSON.stringify(relatorio, null, 2) + '\n',
    'utf8'
  );

  if (!magias.length) {
    console.log('   nada a criar: nenhuma magia confere com o índice canônico.');
    return { criados: 0, magias, rejeitadas };
  }

  const idsExistentes = await lerIdsExistentes(path.join(ROOT, packPath));
  const docs = magias.map((m) => {
    const canon = findSpell(m.nome) || (opcoes.suplementos ? findSupplementSpell(m.nome) : null);
    const descHtml = descreverMagia(m, material);
    const baseRolls = Array.isArray(canon?.rolls) ? canon.rolls : [];
    const hasCombatRoll = baseRolls.some((r) => r.type === 'dano' || r.type === 'ataque');
    let formulaDano = '';
    let tipoDano = '';
    if (!hasCombatRoll) {
      const dice = descHtml.match(/\d+d\d+(?:[+-]\d+)?/);
      if (dice && /(pontos de dano|de dano|dano de|perde\s+\d|perdem\s+\d|recupera|pontos de vida|\bPV\b)/i.test(descHtml)) {
        formulaDano = dice[0];
        const mTipo = descHtml.match(/dano de ([a-záéíóúâêôãõç]+)/i);
        tipoDano = mTipo ? mTipo[1] : 'essencia';
      }
    }
    const effects = (Array.isArray(canon?.effects) && canon.effects.length > 0)
      ? canon.effects
      : (m.suplemento ? construirEfeitosSuplemento(m, descHtml) : null);
    const idPreservado = idsExistentes.get(m.nome.toLowerCase().trim()) || null;
    return buildSpellItem({
      id: idPreservado,
      name: m.nome,
      img: canon?.img || undefined,
      circulo: m.circulo,
      tipo: m.tipo,
      escola: m.escola,
      execucao: m.execucao,
      alcance: m.alcance,
      alvo: m.alvo || canon?.alvo || '',
      area: m.area || canon?.area || '',
      efeito: m.efeito || canon?.efeito || '',
      duracao: m.duracao,
      resistencia: canon?.resistencia ?? m.resistencia ?? '',
      custoPM: canon?.custoPM,
      rolls: baseRolls,
      formulaDano,
      tipoDano,
      effects,
      description: descHtml,
      source: material.titulo
    });
  });

  await gravarItens(path.join(ROOT, packPath), docs);

  let raiz = material.serie || 'Tormenta 20 — Livros & Aventuras';
  let folderCampanha;
  let folderNome = material.titulo;
  if (material.id.startsWith('DB-')) {
    raiz = 'Dragão Brasil';
    folderNome = `Edição ${Number(material.edicao || material.id.replace('DB-', ''))}`;
  } else if (material.id.startsWith('RT20-')) {
    const info = rt20Info(material.id.replace('RT20-', ''));
    raiz = 'Revista Tormenta 20';
    folderCampanha = info.campanhaNome;
    folderNome = `Edição ${info.edPad}`;
  }
  const mudou = registrarPackLib(mod, {
    packName,
    label: `Magias (${material.id})`,
    packPath,
    type: 'Item',
    folderRaiz: raiz,
    folderCampanha,
    folderNome
  });
  if (mudou) fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');

  console.log(`   ✅ ${docs.length} magia(s) em ${packPath}${mudou ? ' (pack registrado)' : ''}`);
  return { criados: docs.length, magias, rejeitadas, packName, packPath };
}

function parseArgs(argv) {
  const o = { apply: false, material: null, todos: false, suplementos: false, limite: Infinity };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') o.apply = true;
    else if (a === '--material' && argv[i + 1]) o.material = argv[++i];
    else if (a === '--all-magias') o.todos = true;
    else if (a === '--suplementos') o.suplementos = true;
    else if (a === '--limite' && argv[i + 1]) o.limite = Number(argv[++i]);
  }
  return o;
}

async function main() {
  const opcoes = parseArgs(process.argv);
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const materiais = Object.values(catalogo.materiais);

  let alvos = [];
  if (opcoes.material) {
    const m = catalogo.materiais[opcoes.material];
    if (!m) throw new Error(`Material ${opcoes.material} ausente do catálogo.`);
    alvos = [m];
  } else if (opcoes.todos) {
    // Livros e suplementos de Tormenta20 (as revistas têm magias próprias, tratadas por injetores dedicados).
    alvos = materiais
      .filter((m) => ['PUBLICADO', 'VALIDADO', 'PROCESSADO_VALIDACAO_PENDENTE'].includes(m.status))
      .filter((m) => !opcoes.suplementos || m.id.startsWith('PUB-'))
      .filter((m) => fs.existsSync(path.join(MATERIAIS_DIR, m.id, 'extracao.json.gz')))
      .sort((a, b) => a.id.localeCompare(b.id))
      .slice(0, opcoes.limite);
  } else {
    console.log('Uso: node scripts/extract-runner.js (--material <ID> | --all-magias) [--apply]');
    return;
  }

  let criados = 0;
  let materiaisComMagia = 0;
  for (const material of alvos) {
    const r = await processar(material, opcoes);
    criados += r.criados;
    if ((r.magias || []).length) materiaisComMagia++;
  }
  console.log(
    `\nResumo: ${alvos.length} material(is), ${materiaisComMagia} com magia, ${criados} item(ns) gravado(s)${
      opcoes.apply ? '' : ' [dry-run]'
    }.`
  );
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ extract-runner:', err.message);
    process.exit(1);
  });
}

module.exports = { processar, caminhoDoPack };
