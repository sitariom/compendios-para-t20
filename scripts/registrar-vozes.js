#!/usr/bin/env node
/**
 * Registra em `scripts/data/biografias-voz-e-reporte.json` a voz de duas colunas que
 * JÁ está gravada no ator do pack.
 *
 * O gate B2 aceita a fala de duas formas: verbatim do PDF ou autoral REGISTRADA. O legado
 * de revistas recebeu as falas autorais direto no ator, sem o registro — e o gate, com razão,
 * trata isso como invenção sem lastro. Este script fecha a lacuna sem reescrever uma vírgula
 * da biografia: lê o que está no pack, extrai a fala (#800000) e o reporte (#006400) e grava
 * o verbete no arquivo canônico.
 *
 * Idempotente por `_id`: verbete existente é atualizado, nunca duplicado.
 *
 * Uso:
 *   node scripts/registrar-vozes.js --material DB-0230 --atores "Arzak,Gaardak" [--apply]
 *   node scripts/registrar-vozes.js --material RT20-017 --atores "Lyuba" --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { packDoMaterial } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const REGISTRO = path.join(__dirname, 'data', 'biografias-voz-e-reporte.json');

/** Converte as duas blockquotes da biografia em `{ citacao, reporte }`. */
function vozesDaBio(bio) {
  const blocos = [...String(bio || '').matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g)].map((m) => {
    const partes = m[1].split(/<br\s*\/?>/i);
    const corpo = (partes[0] || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/^["“”\s]+|["“”\s]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      // O itálico malformado do legado (`*fala*.`) deixa o ponto fora do marcador.
      .replace(/\*\.$/, '*')
      .replace(/\.\*\.$/, '.*');
    return corpo;
  });
  return { citacao: blocos[0] || null, reporte: blocos[1] || null };
}

/** Remove o ponto solto depois do itálico: `*texto*.` → `*texto*`. */
function limparItalico(texto) {
  return String(texto || '').replace(/\*\.(?=\s|$)/g, '*');
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const material = (argv[argv.indexOf('--material') + 1] || '').toUpperCase();
  const lista = argv.includes('--atores') ? argv[argv.indexOf('--atores') + 1] : '';
  const nomes = lista.split(',').map((n) => n.trim()).filter(Boolean);

  if (!material || !nomes.length) {
    console.error('uso: node scripts/registrar-vozes.js --material DB-0230 --atores "Arzak,Gaardak" [--apply]');
    process.exit(1);
  }

  const packDir = packDoMaterial(material, 'Actor');
  if (!packDir || !fs.existsSync(packDir)) {
    console.error(`❌ pack de Actor não encontrado para ${material}`);
    process.exit(1);
  }

  const registro = JSON.parse(fs.readFileSync(REGISTRO, 'utf8'));
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();

  const novos = [];
  try {
    for await (const [key, doc] of db.iterator()) {
      if (!String(key).startsWith('!actors!') || !doc || doc.type !== 'npc') continue;
      if (!nomes.some((n) => String(doc.name).includes(n))) continue;

      const { citacao, reporte } = vozesDaBio(doc.system?.detalhes?.biography?.value);
      if (!citacao) {
        console.log(`  ⚠ ${doc.name}: sem fala na biografia — nada a registrar`);
        continue;
      }
      const existente = registro.verbetes.find((v) => v.id === doc._id);
      if (existente?.citacao) {
        console.log(`  · ${doc.name}: já registrado (${doc._id})`);
        continue;
      }
      novos.push({
        // Verbete herdado sem `citacao` (só `reporte`) é COMPLETADO: o gate B2 exige a fala.
        ...(existente || {}),
        id: doc._id,
        nome: doc.name,
        pack: path.relative(ROOT, packDir).split(path.sep).join('/'),
        citacao,
        reporte: reporte || existente?.reporte || undefined
      });
    }
  } finally {
    await db.close();
  }

  for (const v of novos) {
    console.log(`  ${aplicar ? '✓' : '·'} ${v.nome} [${v.id}]: "${v.citacao.slice(0, 60)}…"`);
  }

  if (aplicar && novos.length) {
    const porId = new Map(registro.verbetes.map((v) => [v.id, v]));
    for (const v of novos) porId.set(v.id, v);
    registro.verbetes = [...porId.values()];
    registro.total = registro.verbetes.length;
    fs.writeFileSync(REGISTRO, JSON.stringify(registro, null, 2) + '\n', 'utf8');
    console.log(`\n📝 ${novos.length} verbete(s) gravado(s) em ${path.relative(ROOT, REGISTRO)}`);
  } else if (novos.length) {
    console.log('\nRode com --apply para gravar.');
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Erro ao registrar vozes:', err);
    process.exit(1);
  });
}

module.exports = { vozesDaBio, limparItalico };
