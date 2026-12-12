#!/usr/bin/env node
/**
 * Aplica biografias autorais de duas vozes em atores já criados no pack.
 *
 * O ator nasce de `rodar-atores.js` com ficha e rodapé `Fonte:` — a biografia canônica exige
 * três partes (change `2026-12-01-canonical-biography-grunk-field-report`):
 *
 *   1. blockquote #800000 → fala do PRÓPRIO personagem, assinada com o nome do ator;
 *   2. blockquote #006400 → reporte de campo, assinado `— Grunk Ferroforja, Goblin Escriba`;
 *   3. parágrafo descritivo Arial + rodapé `Fonte:`.
 *
 * A fala e o reporte são autorais (a ficha impressa não traz fala) e ficam registrados em
 * `scripts/data/biografias-voz-e-reporte.json` para o gate B2 aceitar — sem registro, o gate exige
 * verbatim do PDF, e invenção sem registro é exatamente o que o gate existe para impedir.
 *
 * Uso:
 *   node scripts/aplicar-bio-autoral.js <arquivo.json> [--dry-run]
 *
 * O arquivo é `{ "verbetes": [ { pack, nome, fala, reporte, descricao, fonte } ] }`.
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { bloco } = require('./normalize-biography-grunk');

const ROOT = path.resolve(__dirname, '..');
const REGISTRO = path.join(__dirname, 'data', 'biografias-voz-e-reporte.json');
const SIGN_GRUNK = 'Grunk Ferroforja, Goblin Escriba';

/** Monta a biografia canônica a partir do verbete autoral. */
function montarBio(v) {
  const fonte = String(v.fonte || '').trim();
  return (
    bloco('#800000', String(v.fala || '').trim(), v.nome) +
    bloco('#006400', String(v.reporte || '').trim(), SIGN_GRUNK) +
    `<p style="font-family:Arial, sans-serif;line-height:1.6">${String(v.descricao || '').trim()}</p>` +
    `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555">Fonte: ${fonte}</p>`
  );
}

/** Registra o verbete no arquivo canônico (idempotente por `_id`). */
function registrar(_id, v) {
  const registro = JSON.parse(fs.readFileSync(REGISTRO, 'utf8'));
  const existente = registro.verbetes.find((x) => x.id === _id);
  if (existente) {
    existente.nome = v.nome;
    existente.pack = v.pack;
    existente.citacao = v.fala;
    existente.reporte = v.reporte;
  } else {
    registro.verbetes.push({ id: _id, nome: v.nome, pack: v.pack, citacao: v.fala, reporte: v.reporte });
  }
  registro.total = registro.verbetes.length;
  fs.writeFileSync(REGISTRO, JSON.stringify(registro, null, 2) + '\n', 'utf8');
}

async function main() {
  const argv = process.argv.slice(2);
  const seco = argv.includes('--dry-run');
  const arquivo = argv.find((a) => !a.startsWith('--'));
  if (!arquivo) {
    console.error('uso: node scripts/aplicar-bio-autoral.js <arquivo.json> [--dry-run]');
    process.exit(1);
  }

  const { verbetes = [] } = JSON.parse(fs.readFileSync(path.isAbsolute(arquivo) ? arquivo : path.join(ROOT, arquivo), 'utf8'));
  let aplicados = 0;
  const faltando = [];

  for (const v of verbetes) {
    const packPath = path.join(ROOT, v.pack);
    if (!fs.existsSync(packPath)) {
      faltando.push(`${v.nome}: pack ausente (${v.pack})`);
      continue;
    }
    const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
    await db.open();
    try {
      let alvo = null;
      for await (const [chave, doc] of db.iterator()) {
        if (!chave.startsWith('!actors!')) continue;
        if (String(doc.name).trim() === String(v.nome).trim()) {
          alvo = { chave, doc };
          break;
        }
      }
      if (!alvo) {
        faltando.push(`${v.nome}: ator não existe em ${v.pack}`);
        continue;
      }
      if (!seco) {
        alvo.doc.system.detalhes = alvo.doc.system.detalhes || {};
        alvo.doc.system.detalhes.biography = alvo.doc.system.detalhes.biography || {};
        alvo.doc.system.detalhes.biography.value = montarBio(v);
        await db.put(alvo.chave, alvo.doc);
        registrar(alvo.doc._id, v);
      }
      aplicados++;
      console.log(`  ✓ ${v.nome} (${alvo.doc._id})`);
    } finally {
      await db.close();
    }
  }

  console.log(`${seco ? '[dry-run] ' : ''}aplicados: ${aplicados}/${verbetes.length}`);
  if (faltando.length) {
    console.log('não aplicados:');
    for (const f of faltando) console.log('  · ' + f);
    process.exitCode = 2;
  }
}

if (require.main === module) main();
module.exports = { montarBio };
