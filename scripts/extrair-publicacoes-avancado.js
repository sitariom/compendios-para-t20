#!/usr/bin/env node
/**
 * Extrator unificado para conteúdos avançados de Publicações (`PUB-*`):
 *   - PUB-ATLAS-DE-ARTON -> pub-atlas-art-poderes (Origens Regionais)
 *   - PUB-GUIA-DE-DEUSES-MENORES -> pub-deuses-men-poderes (Poderes Concedidos)
 *   - PUB-A-LIBERTACAO-DE-VALKARIA -> pub-lib-valk-poderes (Deuses Antigos + Distinções)
 *   - PUB-LIVRO-BASICO Cap. 8 -> pub-livro-base-{armas,equipamentos,consumiveis,tesouros,tabelas}
 *   - PUB-HEROIS-DE-ARTON Específicos -> pub-herois-art-{armas,equipamentos}
 *   - PUB-AMEACAS-DE-ARTON Extras -> pub-ameacas-art-{armas,equipamentos,poderes}
 *
 * Uso:
 *   node scripts/extrair-publicacoes-avancado.js           # dry-run
 *   node scripts/extrair-publicacoes-avancado.js --apply   # grava packs + module.json
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');

const {
  buildItem,
  buildWeaponItem,
  buildArmorItem,
  buildRollTable,
  generateId
} = require('./create-entry');
const { registrarPack } = require('./lib/packs');
const {
  normChave,
  extrairOrigensAtlas,
  extrairDeusesMenoresConcedidos,
  extrairValkariaPoderes,
  extrairLivroBasicoCap8,
  extrairHeroisItensMagicos,
  extrairAmeacasExtras,
  extrairComplementosPub
} = require('./lib/pub-avancado');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const CATALOGO_PATH = path.join(ROOT, 'catalogo/catalogo.json');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo/materiais');

function lerTipografia(materialId) {
  const p = path.join(MATERIAIS_DIR, materialId, 'tipografia.json.gz');
  if (!fs.existsSync(p)) return [];
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(p)).toString('utf8')).paginas || [];
}

function lerLayout(materialId) {
  const p = path.join(MATERIAIS_DIR, materialId, 'extracao-layout.json.gz');
  if (!fs.existsSync(p)) return [];
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(p)).toString('utf8')).paginas || [];
}

function inferirStatsArma(nome, descricao) {
  const t = `${nome} ${descricao}`.toLowerCase();
  const baseMap = [
    { re: /espada bastarda/, damage: '1d10', crit: '19', tipo: 'corte', espacos: 1, prof: 'exotica', empunhadura: 'uma' },
    { re: /espada longa/, damage: '1d8', crit: '19', tipo: 'corte', espacos: 1, prof: 'marcial', empunhadura: 'uma' },
    { re: /espada curta/, damage: '1d6', crit: '19', tipo: 'perfuracao', espacos: 1, prof: 'simples', empunhadura: 'leve' },
    { re: /\badaga\b/, damage: '1d4', crit: '19', tipo: 'perfuracao', espacos: 1, prof: 'simples', empunhadura: 'leve', alcance: 'curto' },
    { re: /\bpunhal\b/, damage: '1d4', crit: 'x3', tipo: 'perfuracao', espacos: 1, prof: 'simples', empunhadura: 'leve' },
    { re: /arco curto/, damage: '1d6', crit: 'x3', tipo: 'perfuracao', espacos: 2, prof: 'simples', empunhadura: 'duas', alcance: 'medio' },
    { re: /arco longo/, damage: '1d8', crit: 'x3', tipo: 'perfuracao', espacos: 2, prof: 'marcial', empunhadura: 'duas', alcance: 'medio' },
    { re: /besta pesada/, damage: '1d12', crit: '19', tipo: 'perfuracao', espacos: 2, prof: 'marcial', empunhadura: 'duas', alcance: 'medio' },
    { re: /azagaia/, damage: '1d6', crit: 'x2', tipo: 'perfuracao', espacos: 1, prof: 'simples', empunhadura: 'uma', alcance: 'medio' },
    { re: /pistola/, damage: '2d6', crit: '19/x3', tipo: 'perfuracao', espacos: 1, prof: 'fogo', empunhadura: 'leve', alcance: 'curto' },
    { re: /\bbord[ãa]o\b/, damage: '1d6', crit: 'x2', tipo: 'impacto', espacos: 2, prof: 'simples', empunhadura: 'duas' },
    { re: /cimitarra/, damage: '1d6', crit: '18', tipo: 'corte', espacos: 1, prof: 'marcial', empunhadura: 'leve' },
    { re: /\bclava\b/, damage: '1d6', crit: 'x2', tipo: 'impacto', espacos: 1, prof: 'simples', empunhadura: 'uma' },
    { re: /florete/, damage: '1d6', crit: '18', tipo: 'perfuracao', espacos: 1, prof: 'marcial', empunhadura: 'leve' },
    { re: /lan[çc]a/, damage: '1d6', crit: 'x2', tipo: 'perfuracao', espacos: 1, prof: 'simples', empunhadura: 'uma' },
    { re: /ma[çc]a/, damage: '1d8', crit: 'x2', tipo: 'impacto', espacos: 1, prof: 'simples', empunhadura: 'uma' },
    { re: /machado de guerra/, damage: '1d12', crit: 'x3', tipo: 'corte', espacos: 2, prof: 'marcial', empunhadura: 'duas' },
    { re: /machado de batalha/, damage: '1d8', crit: 'x3', tipo: 'corte', espacos: 1, prof: 'marcial', empunhadura: 'uma' },
    { re: /martelo de guerra/, damage: '1d8', crit: 'x3', tipo: 'impacto', espacos: 1, prof: 'marcial', empunhadura: 'uma' },
    { re: /montante/, damage: '2d6', crit: '19', tipo: 'corte', espacos: 2, prof: 'marcial', empunhadura: 'duas' }
  ];
  for (const row of baseMap) {
    if (row.re.test(t)) return row;
  }
  return { damage: '1d6', crit: '20', tipo: 'corte', espacos: 1, prof: 'marcial', empunhadura: 'uma' };
}

function inferirStatsArmadura(nome, descricao) {
  const t = `${nome} ${descricao}`.toLowerCase();
  if (/escudo pesado/.test(t)) return { defenseBonus: 2, armorPenalty: -2, espacos: 2, isShield: true };
  if (/escudo leve/.test(t) || /\bescudo\b/.test(t)) return { defenseBonus: 1, armorPenalty: -1, espacos: 1, isShield: true };
  if (/armadura completa/.test(t)) return { defenseBonus: 10, armorPenalty: -5, espacos: 5, isShield: false };
  if (/meia armadura/.test(t)) return { defenseBonus: 8, armorPenalty: -4, espacos: 5, isShield: false };
  if (/loriga segmentada/.test(t)) return { defenseBonus: 7, armorPenalty: -3, espacos: 5, isShield: false };
  if (/coura[çc]a/.test(t)) return { defenseBonus: 5, armorPenalty: -4, espacos: 2, isShield: false };
  if (/cota de malha/.test(t)) return { defenseBonus: 6, armorPenalty: -2, espacos: 5, isShield: false };
  if (/gib[ãa]o de peles/.test(t)) return { defenseBonus: 4, armorPenalty: -3, espacos: 2, isShield: false };
  if (/couro batido/.test(t)) return { defenseBonus: 3, armorPenalty: -1, espacos: 2, isShield: false };
  return { defenseBonus: 2, armorPenalty: 0, espacos: 2, isShield: false };
}

function htmlFonte(tituloLivro, pagina, corpoHtml) {
  return `${corpoHtml}<p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${tituloLivro}</em>, p. ${pagina}.</p>`;
}

/** Lê docs existentes via cópia em tmp para evitar churn em packs não modificados */
async function lerPackExistente(absPath) {
  const keyMap = new Map(); // normChave(name) -> { key, doc }
  if (!fs.existsSync(path.join(absPath, 'CURRENT'))) return keyMap;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pub-av-'));
  try {
    fs.cpSync(absPath, tmp, { recursive: true, filter: s => path.basename(s) !== 'LOCK' });
    const db = new ClassicLevel(tmp, { valueEncoding: 'json' });
    await db.open();
    for await (const [k, v] of db.iterator()) {
      if (k.startsWith('!folders!') || k.includes('.effects!') || k.includes('.items!') || k.includes('.results!')) continue;
      if (v && v.name) keyMap.set(normChave(v.name), { key: k, doc: v });
    }
    await db.close();
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return keyMap;
}

async function gravarPackIncremental(destino, docs, prefix) {
  const absPath = path.join(ROOT, destino.packPath);
  const existing = await lerPackExistente(absPath);
  const toWrite = [];

  for (const doc of docs) {
    const k = normChave(doc.name);
    if (existing.has(k)) {
      const prev = existing.get(k).doc;
      const needsSplit = prefix === 'tables' && Array.isArray(prev.results) && prev.results.some(r => typeof r === 'object');
      const prevLen = prev.system?.description?.value?.length || prev.description?.length || 0;
      const nextLen = doc.system?.description?.value?.length || doc.description?.length || 0;
      if (!needsSplit && prevLen >= nextLen && (prefix !== 'tables' || (Array.isArray(prev.results) && prev.results.length >= (doc.results?.length || 0)))) {
        continue;
      }
      doc._id = prev._id;
    }
    toWrite.push(doc);
  }

  if (toWrite.length === 0) return { written: 0, total: existing.size + 0 };

  fs.mkdirSync(absPath, { recursive: true });
  const db = new ClassicLevel(absPath, { valueEncoding: 'json' });
  await db.open();
  try {
    for (const doc of toWrite) {
      if (prefix === 'tables' && Array.isArray(doc.results) && doc.results.some(r => typeof r === 'object')) {
        // Limpa eventuais resultados antigos do mesmo _id para evitar órfãos
        for await (const [rk] of db.iterator({ gte: `!tables.results!${doc._id}.`, lte: `!tables.results!${doc._id}.\uffff` })) {
          await db.del(rk);
        }
        const rawResults = doc.results;
        const resultIds = [];
        for (const r of rawResults) {
          const rid = (r._id && /^[a-zA-Z0-9]{16}$/.test(r._id)) ? r._id : generateId();
          const rDoc = {
            ...r,
            _id: rid,
            name: r.name || String(r.text || 'Resultado').slice(0, 30)
          };
          await db.put(`!tables.results!${doc._id}.${rid}`, rDoc);
          resultIds.push(rid);
        }
        doc.results = resultIds;
      } else {
        const effs = Array.isArray(doc.effects) && doc.effects.some(e => typeof e === 'object') ? doc.effects : [];
        if (effs.length) {
          doc.effects = effs.map(e => e._id);
          for (const e of effs) {
            await db.put(`!items.effects!${doc._id}.${e._id}`, e);
          }
        }
      }
      await db.put(`!${prefix}!${doc._id}`, doc);
    }
  } finally {
    await db.close();
  }
  return { written: toWrite.length, total: existing.size + toWrite.length };
}

function construirDocsPorMaterial(catalogo) {
  const planos = [];
  const src = (id) => catalogo.materiais[id]?.titulo || id;

  // 1. PUB-ATLAS-DE-ARTON (Origens Regionais)
  const atlasTip = lerTipografia('PUB-ATLAS-DE-ARTON');
  if (atlasTip.length) {
    const origens = extrairOrigensAtlas(atlasTip);
    const docs = origens.map(o => buildItem({
      name: o.nome,
      type: 'poder',
      description: htmlFonte(src('PUB-ATLAS-DE-ARTON'), o.pagina, `<p><strong>${o.nome}</strong>${o.origin ? ` — <em>${o.origin}</em>` : ''}.</p><p>${o.descricao}</p>`),
      system: {
        tipo: 'origem',
        origin: o.origin,
        source: `Atlas de Arton, p. ${o.pagina}`,
        tags: ['Origem Regional', ...(o.origin ? o.origin.split(',').map(s => s.trim()).filter(Boolean) : [])]
      }
    }));
    planos.push({
      materialId: 'PUB-ATLAS-DE-ARTON',
      packName: 'pub-atlas-art-poderes',
      label: 'Atlas de Arton — Poderes & Origens',
      packPath: 'packs/livros/pub-atlas-de-arton/pub-atlas-art-poderes',
      type: 'Item',
      prefix: 'items',
      folderNome: 'Atlas de Arton',
      docs
    });
  }

  // 2. PUB-GUIA-DE-DEUSES-MENORES (Poderes Concedidos)
  const deusesMenTip = lerTipografia('PUB-GUIA-DE-DEUSES-MENORES');
  if (deusesMenTip.length) {
    const powers = extrairDeusesMenoresConcedidos(deusesMenTip);
    const docs = powers.map(p => buildItem({
      name: p.nome,
      type: 'poder',
      description: htmlFonte(src('PUB-GUIA-DE-DEUSES-MENORES'), p.pagina, `<p><strong>${p.nome}</strong>${p.origin ? ` — <em>Devoto de ${p.origin}</em>` : ''}.</p><p>${p.descricao}</p>`),
      system: {
        tipo: 'concedido',
        origin: p.origin,
        preRequisito: p.preRequisito,
        source: `Guia de Deuses Menores, p. ${p.pagina}`,
        tags: ['Poder Concedido', 'Deus Menor']
      }
    }));
    planos.push({
      materialId: 'PUB-GUIA-DE-DEUSES-MENORES',
      packName: 'pub-deuses-men-poderes',
      label: 'Guia de Deuses Menores — Poderes Concedidos',
      packPath: 'packs/livros/pub-guia-de-deuses-menores/pub-deuses-men-poderes',
      type: 'Item',
      prefix: 'items',
      folderNome: 'Guia de Deuses Menores',
      docs
    });
  }

  // 3. PUB-A-LIBERTACAO-DE-VALKARIA (Deuses Antigos & Distinções)
  const valkTip = lerTipografia('PUB-A-LIBERTACAO-DE-VALKARIA');
  if (valkTip.length) {
    const powers = extrairValkariaPoderes(valkTip);
    const docs = powers.map(p => buildItem({
      name: p.nome,
      type: 'poder',
      description: htmlFonte(src('PUB-A-LIBERTACAO-DE-VALKARIA'), p.pagina, `<p><strong>${p.nome}</strong>${p.origin ? ` — <em>${p.origin}</em>` : ''}.</p><p>${p.descricao}</p>`),
      system: {
        tipo: p.tipo,
        origin: p.origin,
        preRequisito: p.preRequisito,
        source: `A Libertação de Valkária, p. ${p.pagina}`,
        tags: [p.tipo === 'concedido' ? 'Poder Concedido' : 'Distinção', p.origin].filter(Boolean)
      }
    }));
    planos.push({
      materialId: 'PUB-A-LIBERTACAO-DE-VALKARIA',
      packName: 'pub-lib-valk-poderes',
      label: 'A Libertação de Valkária — Poderes & Distinções',
      packPath: 'packs/livros/pub-a-libertacao-de-valkaria/pub-lib-valk-poderes',
      type: 'Item',
      prefix: 'items',
      folderNome: 'A Libertação de Valkária',
      docs
    });
  }

  // 4. PUB-LIVRO-BASICO Cap. 8
  const lbTip = lerTipografia('PUB-LIVRO-BASICO');
  if (lbTip.length) {
    const cap8 = extrairLivroBasicoCap8(lbTip);
    const lbTitle = src('PUB-LIVRO-BASICO');
    const armasDocs = cap8.armasEsp.map(a => {
      const st = inferirStatsArma(a.nome, a.descricao);
      return buildWeaponItem({
        name: a.nome,
        damage: st.damage,
        crit: st.crit,
        damageType: st.tipo,
        alcance: st.alcance || 'corpo',
        empunhadura: st.empunhadura,
        proficiencia: st.prof,
        espacos: st.espacos,
        preco: a.preco,
        description: htmlFonte(lbTitle, a.pagina, `<p><strong>${a.nome}</strong> — ${a.categoria} (T$ ${a.preco.toLocaleString('pt-BR')}).</p><p>${a.descricao}</p>`)
      });
    });
    const equipsDocs = cap8.equipsEsp.map(eq => {
      if (eq.subtipoEquip === 'armadura' || eq.subtipoEquip === 'escudo') {
        const st = inferirStatsArmadura(eq.nome, eq.descricao);
        return buildArmorItem({
          name: eq.nome,
          defenseBonus: st.defenseBonus,
          armorPenalty: st.armorPenalty,
          isShield: st.isShield,
          espacos: st.espacos,
          preco: eq.preco,
          description: htmlFonte(lbTitle, eq.pagina, `<p><strong>${eq.nome}</strong> — ${eq.categoria} (T$ ${eq.preco.toLocaleString('pt-BR')}).</p><p>${eq.descricao}</p>`)
        });
      }
      const isHand = /(cajado|orbe|flauta|lanterna|varinha|cetro|bastão)/i.test(eq.nome);
      return buildItem({
        name: eq.nome,
        type: 'equipamento',
        description: htmlFonte(lbTitle, eq.pagina, `<p><strong>${eq.nome}</strong> — ${eq.categoria} (T$ ${eq.preco.toLocaleString('pt-BR')}).</p><p>${eq.descricao}</p>`),
        system: {
          tipo: 'acessorio',
          preco: eq.preco,
          espacos: 0.5,
          equipado2: { slot: 0, type: isHand ? 'hand' : 'body' },
          source: `Tormenta 20 — Livro Básico, p. ${eq.pagina}`,
          tags: ['Item Mágico', eq.categoria].filter(Boolean)
        }
      });
    });
    const consDocs = cap8.pocoes.map(p => buildItem({
      name: p.nome,
      type: 'consumivel',
      description: htmlFonte(lbTitle, p.pagina, `<p><strong>${p.nome}</strong> — Poção/Consumível mágico (T$ ${p.preco.toLocaleString('pt-BR')}).</p><p>${p.descricao}</p>`),
      system: {
        tipo: p.tipoCons,
        preco: p.preco,
        espacos: 0.5,
        ativacao: { execucao: 'action', custo: 0 },
        source: `Tormenta 20 — Livro Básico, p. ${p.pagina}`,
        tags: ['Poção', 'Item Mágico']
      }
    }));
    const artDocs = cap8.artefatos.map(ar => buildItem({
      name: ar.nome,
      type: 'tesouro',
      description: htmlFonte(lbTitle, ar.pagina, `<p><strong>${ar.nome}</strong> — Artefato.</p><p>${ar.descricao}</p>`),
      system: {
        tipo: 'tesouro',
        preco: 0,
        espacos: 1,
        source: `Tormenta 20 — Livro Básico, p. ${ar.pagina}`,
        tags: ['Artefato']
      }
    }));
    const tabDocs = cap8.tabelas.map(tb => buildRollTable({
      name: `${tb.nome} (${lbTitle})`,
      formula: tb.formula || '1d100',
      description: htmlFonte(lbTitle, tb.pagina, `<p><strong>${tb.nome}</strong> — Tabela oficial de geração aleatória.</p>`),
      results: tb.resultados.map(r => ({
        type: 0,
        text: r.text,
        range: [r.min, r.max]
      }))
    }));

    planos.push(
      { materialId: 'PUB-LIVRO-BASICO', packName: 'pub-livro-base-armas', label: 'Tormenta 20 (JdA) — Armas', packPath: 'packs/livros/pub-livro-basico/pub-livro-base-armas', type: 'Item', prefix: 'items', folderNome: 'Tormenta 20 — Livro Básico', docs: armasDocs },
      { materialId: 'PUB-LIVRO-BASICO', packName: 'pub-livro-base-equipamentos', label: 'Tormenta 20 (JdA) — Equipamentos', packPath: 'packs/livros/pub-livro-basico/pub-livro-base-equipamentos', type: 'Item', prefix: 'items', folderNome: 'Tormenta 20 — Livro Básico', docs: equipsDocs },
      { materialId: 'PUB-LIVRO-BASICO', packName: 'pub-livro-base-consumiveis', label: 'Tormenta 20 (JdA) — Consumíveis', packPath: 'packs/livros/pub-livro-basico/pub-livro-base-consumiveis', type: 'Item', prefix: 'items', folderNome: 'Tormenta 20 — Livro Básico', docs: consDocs },
      { materialId: 'PUB-LIVRO-BASICO', packName: 'pub-livro-base-tesouros', label: 'Tormenta 20 (JdA) — Artefatos & Tesouros', packPath: 'packs/livros/pub-livro-basico/pub-livro-base-tesouros', type: 'Item', prefix: 'items', folderNome: 'Tormenta 20 — Livro Básico', docs: artDocs },
      { materialId: 'PUB-LIVRO-BASICO', packName: 'pub-livro-base-tabelas', label: 'Tormenta 20 (JdA) — Tabelas', packPath: 'packs/livros/pub-livro-basico/pub-livro-base-tabelas', type: 'RollTable', prefix: 'tables', folderNome: 'Tormenta 20 — Livro Básico', docs: tabDocs }
    );
  }

  // 5. PUB-HEROIS-DE-ARTON (Itens Mágicos Específicos pp. 259-272)
  const herTip = lerTipografia('PUB-HEROIS-DE-ARTON');
  if (herTip.length) {
    const her = extrairHeroisItensMagicos(herTip);
    const hTitle = src('PUB-HEROIS-DE-ARTON');
    const armasDocs = her.armas.map(a => {
      const st = inferirStatsArma(a.nome, a.descricao);
      return buildWeaponItem({
        name: a.nome,
        damage: st.damage,
        crit: st.crit,
        damageType: st.tipo,
        alcance: st.alcance || 'corpo',
        empunhadura: st.empunhadura,
        proficiencia: st.prof,
        espacos: st.espacos,
        preco: a.preco,
        description: htmlFonte(hTitle, a.pagina, `<p><strong>${a.nome}</strong> — Arma específica (${a.categoria}, T$ ${a.preco.toLocaleString('pt-BR')}).</p><p>${a.descricao}</p>`)
      });
    });
    const eqDocs = her.equips.map(eq => {
      if (eq.subtipoEquip === 'armadura' || eq.subtipoEquip === 'escudo') {
        const st = inferirStatsArmadura(eq.nome, eq.descricao);
        return buildArmorItem({
          name: eq.nome,
          defenseBonus: st.defenseBonus,
          armorPenalty: st.armorPenalty,
          isShield: st.isShield,
          espacos: st.espacos,
          preco: eq.preco,
          description: htmlFonte(hTitle, eq.pagina, `<p><strong>${eq.nome}</strong> — ${eq.isEscudo ? 'Escudo' : 'Armadura'} específico(a) (${eq.categoria}, T$ ${eq.preco.toLocaleString('pt-BR')}).</p><p>${eq.descricao}</p>`)
        });
      }
      const isHand = eq.subtipoEquip === 'esoterico' || /(bastão|cálice|varinha|ocarina|frigideira|lâmpada)/i.test(eq.nome);
      return buildItem({
        name: eq.nome,
        type: 'equipamento',
        description: htmlFonte(hTitle, eq.pagina, `<p><strong>${eq.nome}</strong> — ${eq.subtipoEquip === 'esoterico' ? 'Esotérico' : 'Acessório'} específico (${eq.categoria}, T$ ${eq.preco.toLocaleString('pt-BR')}).</p><p>${eq.descricao}</p>`),
        system: {
          tipo: eq.subtipoEquip === 'esoterico' ? 'esoterico' : 'acessorio',
          preco: eq.preco,
          espacos: 0.5,
          equipado2: { slot: 0, type: isHand ? 'hand' : 'body' },
          source: `Heróis de Arton, p. ${eq.pagina}`,
          tags: ['Item Mágico', eq.categoria].filter(Boolean)
        }
      });
    });
    planos.push(
      { materialId: 'PUB-HEROIS-DE-ARTON', packName: 'pub-herois-art-armas', label: 'Heróis de Arton — Armas', packPath: 'packs/livros/pub-herois-de-arton/pub-herois-art-armas', type: 'Item', prefix: 'items', folderNome: 'Heróis de Arton', docs: armasDocs },
      { materialId: 'PUB-HEROIS-DE-ARTON', packName: 'pub-herois-art-equipamentos', label: 'Heróis de Arton — Equipamentos', packPath: 'packs/livros/pub-herois-de-arton/pub-herois-art-equipamentos', type: 'Item', prefix: 'items', folderNome: 'Heróis de Arton', docs: eqDocs }
    );
  }

  // 6. PUB-AMEACAS-DE-ARTON Extras
  const amTip = lerTipografia('PUB-AMEACAS-DE-ARTON');
  if (amTip.length) {
    const am = extrairAmeacasExtras(amTip);
    const aTitle = src('PUB-AMEACAS-DE-ARTON');
    const eqDocs = [
      ...am.armadurasTabela.map(arm => buildArmorItem({
        name: arm.nome,
        defenseBonus: arm.defesa,
        armorPenalty: arm.penalidade,
        isShield: arm.isEscudo,
        espacos: arm.espacos,
        preco: arm.preco,
        description: htmlFonte(aTitle, arm.pagina, `<p><strong>${arm.nome}</strong> — ${arm.isEscudo ? 'Escudo' : `Armadura ${arm.tipoArm}`} (T$ ${arm.preco.toLocaleString('pt-BR')}).</p><p>${arm.descricao}</p>`)
      })),
      ...am.materiais.map(m => buildItem({
        name: m.nome,
        type: 'tesouro',
        description: htmlFonte(aTitle, m.pagina, `<p><strong>${m.nome}</strong>.</p><p>${m.descricao}</p>`),
        system: { tipo: 'material', preco: 0, espacos: 1, source: `Ameaças de Arton, p. ${m.pagina}`, tags: ['Material Especial'] }
      })),
      ...am.magicos.filter(x => !x.isArma).map(im => buildItem({
        name: im.nome,
        type: 'equipamento',
        description: htmlFonte(aTitle, im.pagina, `<p><strong>${im.nome}</strong>.</p><p>${im.descricao}</p>`),
        system: { tipo: 'esoterico', preco: im.preco, espacos: 0.5, equipado2: { slot: 0, type: 'hand' }, source: `Ameaças de Arton, p. ${im.pagina}`, tags: ['Item Mágico'] }
      }))
    ];
    const armDocs = am.magicos.filter(x => x.isArma).map(a => {
      const st = inferirStatsArma(a.nome, a.descricao);
      return buildWeaponItem({
        name: a.nome,
        damage: st.damage,
        crit: st.crit,
        damageType: st.tipo,
        alcance: st.alcance || 'corpo',
        empunhadura: st.empunhadura,
        proficiencia: st.prof,
        espacos: st.espacos,
        preco: a.preco,
        description: htmlFonte(aTitle, a.pagina, `<p><strong>${a.nome}</strong> — Arma específica (T$ ${a.preco.toLocaleString('pt-BR')}).</p><p>${a.descricao}</p>`)
      });
    });
    const podDocs = am.parceiros.map(p => buildItem({
      name: `Parceiro: ${p.nome}`,
      type: 'poder',
      description: htmlFonte(aTitle, p.pagina, `<p><strong>Parceiro: ${p.nome}</strong>.</p><p>${p.descricao}</p>`),
      system: { tipo: 'geral', source: `Ameaças de Arton, p. ${p.pagina}`, tags: ['Parceiro', 'Montaria'] }
    }));

    planos.push(
      { materialId: 'PUB-AMEACAS-DE-ARTON', packName: 'pub-ameacas-art-equipamentos', label: 'Ameaças de Arton — Equipamentos', packPath: 'packs/livros/pub-ameacas-de-arton/pub-ameacas-art-equipamentos', type: 'Item', prefix: 'items', folderNome: 'Ameaças de Arton', docs: eqDocs },
      { materialId: 'PUB-AMEACAS-DE-ARTON', packName: 'pub-ameacas-art-armas', label: 'Ameaças de Arton — Armas', packPath: 'packs/livros/pub-ameacas-de-arton/pub-ameacas-art-armas', type: 'Item', prefix: 'items', folderNome: 'Ameaças de Arton', docs: armDocs },
      { materialId: 'PUB-AMEACAS-DE-ARTON', packName: 'pub-ameacas-art-poderes', label: 'Ameaças de Arton — Parceiros & Poderes', packPath: 'packs/livros/pub-ameacas-de-arton/pub-ameacas-art-poderes', type: 'Item', prefix: 'items', folderNome: 'Ameaças de Arton', docs: podDocs }
    );
  }

  // 7. Complementos PUB-* (Valkaria origem/escolhido + tabelas, Duelo de Dragões, Só Aventuras, Guerra Artoniana, Fim dos Tempos 2, Bestiário, Ghanor Buscas, Skyfall, Coração de Rubi)
  const comp = extrairComplementosPub({ getTipografia: lerTipografia, getLayout: lerLayout });
  const packMeta = {
    'PUB-A-LIBERTACAO-DE-VALKARIA': { dir: 'pub-a-libertacao-de-valkaria', pre: 'pub-lib-valk', folder: 'A Libertação de Valkária', nome: 'A Libertação de Valkária' },
    'PUB-CORACAO-DE-RUBI': { dir: 'pub-coracao-de-rubi', pre: 'pub-cor-rubi', folder: 'Coração de Rubi', nome: 'Coração de Rubi' },
    'PUB-DUELO-DE-DRAGOES': { dir: 'pub-duelo-de-dragoes', pre: 'pub-duelo-drag', folder: 'Duelo de Dragões', nome: 'Duelo de Dragões' },
    'PUB-SO-AVENTURAS-T20': { dir: 'pub-so-aventuras-t20', pre: 'pub-so-av', folder: 'Só Aventuras T20', nome: 'Só Aventuras' },
    'PUB-GUERRA-ARTONIANA': { dir: 'pub-guerra-artoniana', pre: 'pub-guerra-art', folder: 'Guerra Artoniana', nome: 'Guerra Artoniana' },
    'PUB-FIM-DOS-TEMPOS-2': { dir: 'pub-fim-dos-tempos-2', pre: 'pub-fdt-arco2', folder: 'Fim dos Tempos — Arco 2', nome: 'Fim dos Tempos — Arco 2' },
    'PUB-BESTIARIO-DE-ARTON': { dir: 'pub-bestiario-de-arton', pre: 'pub-best-art', folder: 'Bestiário de Arton', nome: 'Bestiário de Arton' },
    'PUB-GHANOR-LIVRO-DAS-BUSCAS': { dir: 'pub-ghanor-livro-das-buscas', pre: 'pub-gha-buscas', folder: 'A Lenda de Ghanor — O Livro das Buscas', nome: 'O Livro das Buscas' },
    'PUB-SKYFALL-RPG': { dir: 'pub-skyfall-rpg', pre: 'pub-skyfall', folder: 'Skyfall RPG', nome: 'Skyfall RPG' }
  };

  for (const [matId, dados] of Object.entries(comp)) {
    const meta = packMeta[matId];
    const bookTitle = src(matId);
    if (dados.armas?.length) {
      const docs = dados.armas.map(a => buildWeaponItem({
        name: a.nome,
        damage: a.damage,
        crit: a.crit,
        damageType: a.damageType,
        alcance: a.alcance,
        empunhadura: a.empunhadura,
        proficiencia: a.proficiencia,
        espacos: a.espacos,
        preco: a.preco,
        description: htmlFonte(bookTitle, a.pagina, `<p><strong>${a.nome}</strong>${a.preco ? ` (T$ ${a.preco.toLocaleString('pt-BR')})` : ''}.</p><p>${a.descricao}</p>`)
      }));
      planos.push({
        materialId: matId,
        packName: `${meta.pre}-armas`,
        label: `${meta.nome} — Armas`,
        packPath: `packs/livros/${meta.dir}/${meta.pre}-armas`,
        type: 'Item',
        prefix: 'items',
        folderNome: meta.folder,
        docs
      });
    }
    if (dados.equipamentos?.length) {
      const docs = dados.equipamentos.map(eq => {
        if (eq.subtipo === 'material' || !eq.subtipo) {
          return buildItem({
            name: eq.nome,
            type: 'tesouro',
            description: htmlFonte(bookTitle, eq.pagina, `<p><strong>${eq.nome}</strong>${eq.preco ? ` (+T$ ${eq.preco.toLocaleString('pt-BR')})` : ''}.</p><p>${eq.descricao}</p>`),
            system: { tipo: 'material', preco: eq.preco || 0, espacos: eq.espacos || 1, source: `${meta.nome}, p. ${eq.pagina}`, tags: ['Material Especial'] }
          });
        }
        return buildItem({
          name: eq.nome,
          type: 'equipamento',
          description: htmlFonte(bookTitle, eq.pagina, `<p><strong>${eq.nome}</strong>${eq.preco ? ` (T$ ${eq.preco.toLocaleString('pt-BR')})` : ''}.</p><p>${eq.descricao}</p>`),
          system: {
            tipo: 'acessorio',
            preco: eq.preco || 0,
            espacos: eq.espacos || 0.5,
            equipado2: { slot: 0, type: eq.hand ? 'hand' : 'body' },
            source: `${meta.nome}, p. ${eq.pagina}`,
            tags: ['Item Mágico']
          }
        });
      });
      planos.push({
        materialId: matId,
        packName: `${meta.pre}-equipamentos`,
        label: `${meta.nome} — Equipamentos`,
        packPath: `packs/livros/${meta.dir}/${meta.pre}-equipamentos`,
        type: 'Item',
        prefix: 'items',
        folderNome: meta.folder,
        docs
      });
    }
    if (dados.poderes?.length) {
      const docs = dados.poderes.map(p => buildItem({
        name: p.nome,
        type: 'poder',
        description: htmlFonte(bookTitle, p.pagina, `<p><strong>${p.nome}</strong>${p.origin ? ` — <em>${p.origin}</em>` : ''}.</p><p>${p.descricao}</p>`),
        system: {
          tipo: p.tipo || 'geral',
          origin: p.origin || '',
          preRequisito: p.preRequisito || '',
          source: `${meta.nome}, p. ${p.pagina}`,
          tags: [p.tipo === 'concedido' ? 'Poder Concedido' : 'Poder']
        }
      }));
      planos.push({
        materialId: matId,
        packName: `${meta.pre}-poderes`,
        label: `${meta.nome} — Poderes`,
        packPath: `packs/livros/${meta.dir}/${meta.pre}-poderes`,
        type: 'Item',
        prefix: 'items',
        folderNome: meta.folder,
        docs
      });
    }
    if (dados.tabelas?.length) {
      const docs = dados.tabelas.map(tb => buildRollTable({
        name: `${tb.nome} (${bookTitle})`,
        formula: tb.formula,
        description: htmlFonte(bookTitle, tb.pagina, `<p><strong>${tb.nome}</strong> — Tabela oficial de rolagem.</p>`),
        results: tb.resultados.map(r => ({ type: 0, text: r.text, range: [r.min, r.max] }))
      }));
      planos.push({
        materialId: matId,
        packName: `${meta.pre}-tabelas`,
        label: `${meta.nome} — Tabelas`,
        packPath: `packs/livros/${meta.dir}/${meta.pre}-tabelas`,
        type: 'RollTable',
        prefix: 'tables',
        folderNome: meta.folder,
        docs
      });
    }
  }

  return planos;
}

async function main() {
  const apply = process.argv.includes('--apply');
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const planos = construirDocsPorMaterial(catalogo);

  let modChanged = false;
  let totalDocs = 0;
  let totalWritten = 0;

  for (const p of planos) {
    if (!p.docs.length) continue;
    totalDocs += p.docs.length;
    if (apply) {
      const res = await gravarPackIncremental(p, p.docs, p.prefix);
      totalWritten += res.written;
      if (registrarPack(mod, {
        packName: p.packName,
        label: p.label,
        packPath: p.packPath,
        type: p.type,
        folderRaiz: catalogo.materiais[p.materialId]?.serie || 'Tormenta 20 — Livros & Aventuras',
        folderNome: p.folderNome === 'Tormenta 20 — Livro Básico' ? 'Tormenta 20 — Livro Básico (JdA)' : p.folderNome
      })) {
        modChanged = true;
      }
      console.log(`✅ [${p.packName}] ${res.written} novo(s)/atualizado(s) de ${p.docs.length} extraído(s)`);
    } else {
      console.log(`[dry-run] ${p.packName} (${p.type}): ${p.docs.length} doc(s)`);
    }
  }

  if (apply && modChanged) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
    console.log('✅ module.json atualizado.');
  }
  console.log(`\nResumo: ${totalDocs} doc(s) planejado(s)${apply ? `, ${totalWritten} gravado(s)` : ' (dry-run)'}.`);
}

if (require.main === module) {
  main().catch(err => {
    console.error('❌', err);
    process.exit(1);
  });
}

module.exports = { construirDocsPorMaterial, inferirStatsArma, inferirStatsArmadura };
