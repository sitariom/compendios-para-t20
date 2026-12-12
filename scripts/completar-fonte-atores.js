#!/usr/bin/env node
/**
 * Completa o rodapé `Fonte:` na biografia de atores que já têm a página de origem registrada.
 *
 * O acervo herdado do Duelo de Dragões guarda `flags.compendios.pagina_origem` e
 * `flags.compendios.edicoes_duelo`, mas a biografia canônica desses atores ficou sem o rodapé
 * `Fonte:` — o gate de tela (Playwright) e o contrato de biografia exigem o rodapé, não a página
 * inventada. Aqui o rodapé é montado com a página que o próprio documento já declara: nada é
 * deduzido.
 *
 * Só atua quando há página de origem; ator sem página continua intocado e é listado.
 *
 * Uso:
 *   node scripts/completar-fonte-atores.js --material RT20-005 [--apply]
 *   node scripts/completar-fonte-atores.js --todos-pendentes [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { packDoMaterial } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo/catalogo.json');
const MODULE_PATH = path.join(ROOT, 'module.json');

const ESTILO = 'font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px';

/** Rodapé canônico a partir da página declarada no documento. */
function rodapeFonte(material, pagina) {
  return `<p style="${ESTILO}">Fonte: ${material.titulo}, p. ${pagina}.</p>`;
}

/**
 * Devolve a biografia com rodapé, ou `null` quando não há o que fazer (já tem, ou falta página).
 * Puro — testável sem tocar em pack.
 */
function bioComFonte(bio, material, pagina) {
  const atual = String(bio || '');
  if (/Fonte:/.test(atual)) return null;
  const pag = Number(pagina);
  if (!Number.isInteger(pag) || pag <= 0) return null;
  return `${atual}${rodapeFonte(material, pag)}`;
}

async function completarMaterial(material, aplicar) {
  const caminho = packDoMaterial(material.id, 'Actor');
  if (!caminho) return { material: material.id, semPack: true, alterados: 0, semPagina: [] };
  const db = new ClassicLevel(caminho, { valueEncoding: 'json' });
  await db.open();
  const alterados = [];
  const semPagina = [];
  try {
    const docs = [];
    for await (const [chave, valor] of db.iterator({ gte: '!actors!', lte: '!actors!\uffff' })) {
      if (String(chave).slice('!actors!'.length).includes('.')) continue;
      docs.push([chave, valor]);
    }
    for (const [chave, ator] of docs) {
      if (ator.type !== 'npc') continue;
      const pagina = ator.flags?.compendios?.pagina_origem;
      const bio = ator.system?.detalhes?.biography?.value || '';
      const nova = bioComFonte(bio, material, pagina);
      if (nova === null) {
        if (!/Fonte:/.test(String(bio))) semPagina.push(ator.name);
        continue;
      }
      ator.system.detalhes.biography.value = nova;
      if (aplicar) await db.put(chave, ator);
      alterados.push(ator.name);
    }
  } finally {
    await db.close();
  }
  return { material: material.id, semPack: false, alterados, semPagina };
}

function materiaisAlvo(argv) {
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const iMaterial = argv.indexOf('--material');
  if (iMaterial > -1 && argv[iMaterial + 1]) {
    const m = catalogo.materiais[argv[iMaterial + 1]];
    if (!m) throw new Error(`material ${argv[iMaterial + 1]} não está no catálogo`);
    return [m];
  }
  if (argv.includes('--todos-pendentes')) {
    const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
    const comActor = new Set((mod.packs || []).filter((p) => p.type === 'Actor').map((p) => p.name));
    return Object.values(catalogo.materiais).filter((m) => {
      const prefixo = String(m.id).toLowerCase();
      return [...comActor].some((n) => n === prefixo || n.startsWith(`${prefixo}-`) || n.startsWith(`${prefixo.replace('db-', 'db-0')}-`));
    });
  }
  throw new Error('informe --material <ID> ou --todos-pendentes');
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const alvos = materiaisAlvo(argv);
  let total = 0;
  const pendencias = [];
  for (const material of alvos) {
    const r = await completarMaterial(material, aplicar);
    if (r.semPack) {
      pendencias.push(`${material.id}: sem pack de ator`);
      continue;
    }
    if (r.alterados.length) {
      total += r.alterados.length;
      console.log(`${material.id}: ${r.alterados.length} ator(es)${aplicar ? ' com Fonte:' : ' a completar'}`);
    }
    if (r.semPagina.length) pendencias.push(`${material.id}: ${r.semPagina.length} ator(es) sem página de origem`);
  }
  console.log(`\n${aplicar ? 'atores atualizados' : 'atores a atualizar'}: ${total}`);
  if (pendencias.length) {
    console.log('pendências sem prova de página:');
    pendencias.slice(0, 10).forEach((p) => console.log(`  · ${p}`));
  }
}

if (require.main === module) main();

module.exports = { bioComFonte, rodapeFonte };
