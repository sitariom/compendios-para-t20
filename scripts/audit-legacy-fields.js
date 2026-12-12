#!/usr/bin/env node
/**
 * Diagnóstico de campos fora de contrato nos packs PUBLICADOS (`scripts/audit-legacy-fields.js`)
 *
 * Lê todos os packs LevelDB de `packs/` numa cópia temporária (não abre o banco do repositório,
 * portanto não gera churn) e classifica os defeitos que o gate de tela encontra em jogo:
 *
 *   - `DANO_TERMO_SOLTO`: segunda+ parte de `system.rolls[type=dano]` com atributo/perícia solto
 *     (`for`, `des`, `luta`, `pont`…). O `rollDamage` do Tormenta20 só resolve o termo especial
 *     `padrao`; termo solto vira `StringTerm` não resolvido, a rolagem vira `null` e
 *     `ItemT20.displayCard` estoura em `roll.options`.
 *   - `ROLE_FORA_DOMINIO`: `system.detalhes.role` de ator fora de `''|solo|lackey|special`.
 *   - `TABELA_RAIZ_OBJETO`: documento `!tables!` com resultados inline na raiz (Foundry resolve a
 *     coleção embutida pelos ids e carrega 0 resultados).
 *   - `ATRIBUTO_DINAMICO_VAZIO`: `race` com `atributosDinamicos.value` vazio e descrição preenchida
 *     (a ficha mostra input desabilitado e vazio).
 *
 * Uso:
 *   node scripts/audit-legacy-fields.js            # relatório
 *   node scripts/audit-legacy-fields.js --json     # relatório em JSON
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { camposAusentes } = require('./lib/screen-audit');
const canonicos = require('./data/campos-canonicos.json');

const ROOT = path.resolve(__dirname, '..');
const PACKS_DIR = path.join(ROOT, 'packs');

const TERMOS_SOLTOS = new Set(['for', 'des', 'con', 'int', 'sab', 'car', 'luta', 'pont', 'padrao']);
const ROLE_VALIDO = new Set(['', 'solo', 'lackey', 'special']);

function packsDe(dir, saida = []) {
  let entradas;
  try {
    entradas = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return saida;
  }
  if (entradas.some((e) => e.name === 'CURRENT')) {
    saida.push(dir);
    return saida;
  }
  for (const e of entradas) if (e.isDirectory()) packsDe(path.join(dir, e.name), saida);
  return saida;
}

async function lerPack(dir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-legacy-'));
  const copia = path.join(tmp, 'db');
  fs.cpSync(dir, copia, { recursive: true });
  const db = new ClassicLevel(copia, { valueEncoding: 'json' });
  await db.open();
  const docs = [];
  for await (const [k, v] of db.iterator()) docs.push([k, v]);
  await db.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  return docs;
}

/** Termos soltos do dano, ignorando `padrao`, fórmulas (`1d6`, `@for`) e vazios. */
function termosSoltos(item) {
  const rolls = Array.isArray(item?.system?.rolls) ? item.system.rolls : [];
  const dano = rolls.filter((r) => r && r.type === 'dano');
  const ruins = [];
  dano.forEach((roll) => {
    const partes = Array.isArray(roll.parts) ? roll.parts : [];
    partes.forEach((parte, i) => {
      const termo = String(parte?.[0] ?? '').trim();
      if (!termo) return;
      if (!TERMOS_SOLTOS.has(termo)) return;
      if (termo === 'padrao') return; // termo especial legítimo
      // a primeira parte costuma ser o próprio dano (`2`, `1d8`); termo de atributo só depois
      if (i === 0 && !/^[a-z]+$/.test(termo)) return;
      if (i === 0 && !['for', 'des', 'luta', 'pont'].includes(termo)) return;
      ruins.push({ indice: i, termo, partes });
    });
  });
  return ruins;
}

async function main() {
  const json = process.argv.includes('--json');
  const packs = packsDe(PACKS_DIR).sort();
  const relatorio = {
    packs_lidos: 0,
    itens_lidos: 0,
    atores_lidos: 0,
    dano_termo_solto: [],
    role_fora_dominio: [],
    tabela_raiz_objeto: [],
    atributo_dinamico_vazio: [],
    campos_ausentes: []
  };

  for (const dir of packs) {
    const rel = path.relative(ROOT, dir).replace(/\\/g, '/');
    let docs;
    try {
      docs = await lerPack(dir);
    } catch (e) {
      relatorio.erros = relatorio.erros || [];
      relatorio.erros.push({ pack: rel, erro: String(e?.message || e).slice(0, 120) });
      continue;
    }
    relatorio.packs_lidos++;
    for (const [key, doc] of docs) {
      if (!doc || typeof doc !== 'object') continue;
      if (key.startsWith('!items!') || key.startsWith('!actors.items!')) {
        relatorio.itens_lidos++;
        const ruins = termosSoltos(doc);
        if (ruins.length) {
          relatorio.dano_termo_solto.push({
            pack: rel,
            id: doc._id,
            nome: doc.name,
            tipo: doc.type,
            termos: [...new Set(ruins.map((r) => r.termo))]
          });
        }
        const ad = doc.system?.atributosDinamicos;
        if (doc.type === 'race' && ad && Array.isArray(ad.value) && ad.value.length === 0 && ad.description) {
          relatorio.atributo_dinamico_vazio.push({ pack: rel, id: doc._id, nome: doc.name });
        }
        const faltando = camposAusentes(doc, 'Item', canonicos);
        if (faltando.length) {
          relatorio.campos_ausentes.push({ pack: rel, id: doc._id, nome: doc.name, tipo: doc.type, campos: faltando });
        }
      } else if (key.startsWith('!actors!')) {
        relatorio.atores_lidos++;
        const faltandoAtor = camposAusentes(doc, 'Actor', canonicos);
        if (faltandoAtor.length) {
          relatorio.campos_ausentes.push({ pack: rel, id: doc._id, nome: doc.name, tipo: doc.type, campos: faltandoAtor });
        }
        const role = doc.system?.detalhes?.role;
        if (role !== undefined && !ROLE_VALIDO.has(String(role))) {
          relatorio.role_fora_dominio.push({ pack: rel, id: doc._id, nome: doc.name, role });
        }
      } else if (key.startsWith('!tables!')) {
        const resultados = doc.results;
        if (Array.isArray(resultados) && resultados.some((r) => r && typeof r === 'object')) {
          relatorio.tabela_raiz_objeto.push({ pack: rel, id: doc._id, nome: doc.name, resultados: resultados.length });
        }
      }
    }
  }

  relatorio.totais = {
    dano_termo_solto: relatorio.dano_termo_solto.length,
    role_fora_dominio: relatorio.role_fora_dominio.length,
    tabela_raiz_objeto: relatorio.tabela_raiz_objeto.length,
    atributo_dinamico_vazio: relatorio.atributo_dinamico_vazio.length,
    campos_ausentes: relatorio.campos_ausentes.length
  };

  if (json) {
    console.log(JSON.stringify(relatorio, null, 2));
    return;
  }

  console.log('='.repeat(78));
  console.log(`DIAGNÓSTICO DE CAMPOS — ${relatorio.packs_lidos} packs, ${relatorio.itens_lidos} itens, ${relatorio.atores_lidos} atores`);
  console.log('='.repeat(78));
  console.log(`DANO_TERMO_SOLTO .......... ${relatorio.totais.dano_termo_solto}`);
  console.log(`ROLE_FORA_DOMINIO ......... ${relatorio.totais.role_fora_dominio}`);
  console.log(`TABELA_RAIZ_OBJETO ........ ${relatorio.totais.tabela_raiz_objeto}`);
  console.log(`ATRIBUTO_DINAMICO_VAZIO ... ${relatorio.totais.atributo_dinamico_vazio}`);
  console.log(`CAMPOS_CANONICOS_AUSENTES   ${relatorio.totais.campos_ausentes}`);
  const amostra = (lista, n = 6) =>
    lista
      .slice(0, n)
      .map((x) => `   • ${x.pack} :: ${x.nome}${x.termos ? ` [${x.termos.join(', ')}]` : ''}${x.role ? ` (${x.role})` : ''}`)
      .join('\n');
  for (const chave of ['dano_termo_solto', 'role_fora_dominio', 'atributo_dinamico_vazio']) {
    if (relatorio[chave].length) console.log(`\n${chave}:\n${amostra(relatorio[chave])}`);
  }
  if (relatorio.erros?.length) console.log('\nerros de leitura:', relatorio.erros.length);
}

main().catch((e) => {
  console.error('falha no diagnóstico:', e);
  process.exit(1);
});
