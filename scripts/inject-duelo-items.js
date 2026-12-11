#!/usr/bin/env node
/**
 * Extrator e Injetor de Itens (Armas, Equipamentos, Consumíveis)
 * para as 20 Edições de Duelo de Dragões (RT20-001 a RT20-020).
 * Lê diretamente os blocos Equipamento ... Tesouro de catalogo/materiais/RT20-0XX/extracao.json.
 */

const fs = require('fs');
const path = require('path');
const { openHierarchicalPack, saveItemToPack } = require('./hierarchical-pack-utils');
const { resolveIcon } = require('./icon-resolver');

const ROOT_DIR = path.resolve(__dirname, '..');

function normalizeSmallCaps(text) {
  if (!text || !text.includes('.sc')) return text;
  const map = {
    Ccedilla: 'Ç', Atilde: 'Ã', Otilde: 'Õ', Aacute: 'Á', Eacute: 'É',
    Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Acircumflex: 'Â', Ecircumflex: 'Ê',
    Ocircumflex: 'Ô', zero: '0', one: '1', two: '2', three: '3', four: '4',
    five: '5', six: '6', seven: '7', eight: '8', nine: '9', hyphen: '-'
  };
  return text
    .replace(/\/([A-Za-z]+)\.sc/g, (_, tok) => map[tok] || tok)
    .replace(/([A-Za-zÀ-ÿ0-9])\/([A-Za-zÀ-ÿ0-9])/g, '$1$2');
}

function make16Id(prefix, idx) {
  return `${prefix}${String(idx).padStart(16 - prefix.length, '0')}`;
}

function classifyItem(name) {
  const low = name.toLowerCase();
  if (/\b(espada|adaga|arco|besta|lança|lanca|machado|maça|maca|martelo|cajado|bordão|bordao|alabarda|pique|tridente|cimitarra|florete|rapieira|mangual|clava|tacape|chicote|rede|funda|azagaia|dardo|shuriken|katar|mosquete|pistola|alfange|gládio|gladio|foice|gadanho|montante)\b/.test(low)) {
    return 'arma';
  }
  if (/\b(poção|pocao|pergaminho|elixir|bálsamo|balsamo|essência|essencia|bomba|granada|ácido|acido|fogo alquímico|veneno|antídoto|antidoto|ração|racao|óleo|oleo|unguento)\b/.test(low)) {
    return 'consumivel';
  }
  return 'equipamento';
}

function extractItemsFromEdition(edNum) {
  const matId = `RT20-${String(edNum).padStart(3, '0')}`;
  const ext = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'catalogo', 'materiais', matId, 'extracao.json'), 'utf8'));
  const seen = new Set();
  const items = { arma: [], equipamento: [], consumivel: [] };

  for (const p of (ext.paginas || [])) {
    const txt = normalizeSmallCaps(p.texto || '').replace(/\r\n/g, '\n');
    const matches = txt.matchAll(/Equipamento\s+([\s\S]{3,350}?)(?=\s+Tesouro\b|\n\n|$)/gi);
    for (const m of matches) {
      const rawList = m[1].replace(/\s+/g, ' ').trim();
      const parts = rawList.split(/,|;|\s+e\s+/).map(s => s.trim()).filter(Boolean);
      for (let part of parts) {
        part = part
          .replace(/\.$/, '')
          .replace(/\s*\([^)]*\)\s*/g, ' ')
          .replace(/\s+x\d+$/i, '')
          .replace(/^\d+\s+/, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (!part || part.length < 3 || part.length > 70) continue;
        if (/^(nenhum|dobro|padrão|padrao|metade|veja|conforme)$/i.test(part)) continue;
        const key = part.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        const type = classifyItem(part);
        const name = part.charAt(0).toUpperCase() + part.slice(1);
        items[type].push({ name, type, page: p.pagina });
      }
    }
  }
  return items;
}

function buildItemDoc(item, edNum, idx) {
  const edStr = String(edNum).padStart(2, '0');
  const matId = `RT20-${String(edNum).padStart(3, '0')}`;
  const prefixMap = { arma: 'dwa', equipamento: 'dwe', consumivel: 'dwc' };
  const id = make16Id(`${prefixMap[item.type]}${edStr}`, idx);
  return {
    _id: id,
    name: item.name,
    type: item.type,
    img: resolveIcon(item.name, item.type),
    system: {
      description: {
        value: `<p>Item extraído de <strong>Revista Tormenta20 #${edNum} (Duelo de Dragões)</strong>, página ${item.page}.</p>`
      },
      source: `Revista Tormenta20 #${edNum}`,
      qtd: 1,
      peso: 1,
      preco: 0,
      ...(item.type === 'arma' ? { dano: '1d6', critico: '20', tipoUso: 'simples' } : {})
    },
    effects: [],
    flags: {
      'compendios-para-t20': {
        material: matId,
        edicao: edNum,
        pagina: item.page
      }
    }
  };
}

async function run() {
  const modPath = path.join(ROOT_DIR, 'module.json');
  const mod = JSON.parse(fs.readFileSync(modPath, 'utf8'));
  const existingNames = new Set(mod.packs.map(p => p.name));
  const typeToSuffix = { arma: 'armas', equipamento: 'equipamentos', consumivel: 'consumiveis' };
  const typeToLabel = { arma: 'Armas', equipamento: 'Equipamentos', consumivel: 'Consumíveis' };

  let totalItems = 0;
  let newPacks = 0;

  for (let ed = 1; ed <= 20; ed++) {
    const edStr = String(ed).padStart(2, '0');
    const ed3 = String(ed).padStart(3, '0');
    const itemsByType = extractItemsFromEdition(ed);
    const counts = [];

    for (const type of ['arma', 'equipamento', 'consumivel']) {
      const list = itemsByType[type];
      if (!list.length) continue;

      const suffix = typeToSuffix[type];
      const packName = `rt20-${ed3}-${suffix}`;
      const relPath = `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-${edStr}/${packName}`;
      const fullPath = path.join(ROOT_DIR, relPath);

      const db = await openHierarchicalPack(relPath);
      try {
        for (let i = 0; i < list.length; i++) {
          const doc = buildItemDoc(list[i], ed, i + 1);
          await saveItemToPack(db, doc);
        }
      } finally {
        await db.close();
      }

      if (!existingNames.has(packName)) {
        mod.packs.push({
          name: packName,
          label: `RT20 #${ed} (Duelo de Dragões) - ${typeToLabel[type]}`,
          path: relPath,
          type: 'Item',
          system: 'tormenta20',
          ownership: { PLAYER: 'OBSERVER', ASSISTANT: 'OWNER' }
        });
        existingNames.add(packName);
        newPacks++;
      }

      totalItems += list.length;
      counts.push(`${list.length} ${suffix}`);
    }
    console.log(`✓ RT20-${ed3}: ${counts.length ? counts.join(', ') : '0 itens'}`);
  }

  fs.writeFileSync(modPath, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  console.log(`\n🎉 Total: ${totalItems} itens injetados, ${newPacks} novos packs registrados em module.json!`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
