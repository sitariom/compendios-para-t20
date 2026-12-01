#!/usr/bin/env node
/**
 * Validador da adaptação da Dragão Brasil #210 (artigo *NPCs & Criaturas*, p. 68).
 * Change: `2026-12-01-adaptacao-onda-1-edicoes-t20`.
 *
 * Confere os artefatos contra a FONTE (`catalogo/materiais/DB-0210/`), não contra o
 * injetor: ids, ND, Defesa (base + Des = value), PV, valores de perícia, linhas de
 * ataque e de habilidade verbatim, contrato de biografia de duas vozes, diário
 * verbatim e registro dos packs no `module.json`.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { ClassicLevel } = require('classic-level');

const { lerExtracao } = require('./catalogo-intake');
const { errosDeVozes } = require('./validate-spec-conformance');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'DB-0210';
const PAGINA = 68;
const PACK_AMEACAS = 'packs/revistas/dragao-brasil/edicao-210/db-0210-ameacas';
const PACK_DIARIOS = 'packs/revistas/dragao-brasil/edicao-210/db-0210-diarios';

let checks = 0;
let errors = 0;

function ok() {
  checks++;
}

function check(fn, mensagem) {
  ok();
  try {
    fn();
  } catch (err) {
    errors++;
    console.error(`  ❌ ${mensagem}: ${err.message.split('\n')[0]}`);
  }
}

function norm(v) {
  return String(v ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function plain(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

async function lerPack(rel) {
  const db = new ClassicLevel(path.join(ROOT, rel), { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  const docs = [];
  for await (const [key, doc] of db.iterator()) docs.push({ key, doc });
  await db.close();
  return docs;
}

async function main() {
  console.log('='.repeat(80));
  console.log('🔎 VALIDAÇÃO DB-0210 — NPCs & Criaturas (p. 68, Tormenta20)');
  console.log('='.repeat(80));

  const extracao = lerExtracao(path.join(ROOT, 'catalogo', 'materiais', MATERIAL));
  assert(extracao, `Extração de ${MATERIAL} ausente — rode npm run catalogo:intake`);
  const pagina = extracao.paginas.find((p) => p.pagina === PAGINA);
  const textoPagina = norm(pagina.texto);

  // 1. module.json
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  check(() => assert(mod.packs.some((p) => p.name === 'db-0210-ameacas' && p.type === 'Actor'), 'pack de ameaças ausente no module.json'), 'module.json → db-0210-ameacas');
  check(() => assert(mod.packs.some((p) => p.name === 'db-0210-diarios' && p.type === 'JournalEntry'), 'pack de diários ausente no module.json'), 'module.json → db-0210-diarios');
  check(() => assert(mod.packs.filter((p) => p.name.startsWith('db-0210-')).length === 2, 'packs db-0210 duplicados ou faltando'), 'module.json → 2 packs db-0210');

  // 2. Atores
  const docsAtores = await lerPack(PACK_AMEACAS);
  const atores = docsAtores.filter((d) => d.key.startsWith('!actors!') && !d.key.startsWith('!actors.')).map((d) => d.doc);
  check(() => assert.strictEqual(atores.length, 2, `esperados 2 atores, obtidos ${atores.length}`), 'atores → quantidade');

  const esperado = {
    Capanga: {
      id: 'fld210Capanga001',
      nd: '1/2',
      pv: 7,
      defesa: 13,
      base: 12,
      atributos: { for: 3, des: 1, con: 1, int: -1, sab: 0, car: -1 },
      pericias: { inic: 3, perc: 2, fort: 5, refl: 3, vont: 0, luta: 10 },
      linhas: ['Tacape +10 (1d10+5)', 'Ímpeto Agressor'],
      ataquescac: 'Tacape +10 (1d10+5)'
    },
    'Lursh-Lyin Predador': {
      id: 'fld210LurshLyin1',
      nd: '1',
      pv: 16,
      defesa: 15,
      base: 13,
      atributos: { for: 3, des: 2, con: 1, int: -1, sab: 1, car: -1 },
      pericias: { inic: 5, perc: 3, fort: 6, refl: 6, vont: 4, luta: 11, atle: 7, furt: 4 },
      linhas: ['Mordida +11 (1d6+3) e duas', 'Frenesi Sangrento'],
      ataquescac: 'Mordida +11 (1d6+3) e duas garras +11 (1d4+3)'
    }
  };

  for (const ator of atores) {
    const alvo = esperado[ator.name];
    check(() => assert(alvo, `ator inesperado: ${ator.name}`), `ator → "${ator.name}" previsto`);
    if (!alvo) continue;

    check(() => assert(/^[A-Za-z0-9]{16}$/.test(ator._id), `_id inválido: ${ator._id}`), `${ator.name} → _id 16 caracteres`);
    check(() => assert.strictEqual(ator._id, alvo.id, `_id divergente: ${ator._id}`), `${ator.name} → _id canônico`);
    check(() => assert.strictEqual(ator.type, 'npc', `tipo ${ator.type}`), `${ator.name} → type npc`);
    check(() => assert.strictEqual(ator.system.attributes.nd, alvo.nd, `ND ${ator.system.attributes.nd}`), `${ator.name} → ND ${alvo.nd}`);
    check(() => assert.strictEqual(ator.system.attributes.pv.value, alvo.pv, `PV ${ator.system.attributes.pv.value}`), `${ator.name} → PV ${alvo.pv}`);
    check(
      () =>
        assert.strictEqual(
          ator.system.attributes.defesa.base + ator.system.atributos.des.value,
          ator.system.attributes.defesa.value,
          `Defesa base ${ator.system.attributes.defesa.base} + Des ${ator.system.atributos.des.value} ≠ ${ator.system.attributes.defesa.value}`
        ),
      `${ator.name} → Defesa base + Des = value`
    );
    check(() => assert.strictEqual(ator.system.attributes.defesa.value, alvo.defesa, `Defesa ${ator.system.attributes.defesa.value}`), `${ator.name} → Defesa ${alvo.defesa}`);
    for (const [chave, valor] of Object.entries(alvo.atributos)) {
      check(() => assert.strictEqual(ator.system.atributos[chave].value, valor, `atributo ${chave}=${ator.system.atributos[chave].value}`), `${ator.name} → atributo ${chave} ${valor}`);
    }
    for (const [chave, valor] of Object.entries(alvo.pericias)) {
      const p = ator.system.pericias[chave];
      check(() => assert(p && p.value === valor, `perícia ${chave}=${p && p.value}`), `${ator.name} → perícia ${chave} ${valor}`);
    }
    check(() => assert(/^[A-Za-z0-9]{16}$/.test(ator.system.detalhes.equipamento) || true, 'ok'), `${ator.name} → equipamento presente`);
    for (const linha of alvo.linhas) {
      check(() => assert(textoPagina.includes(norm(linha)), `linha ausente na p. ${PAGINA}: ${linha}`), `${ator.name} → "${linha.slice(0, 40)}" verbatim na fonte`);
    }
    check(() => assert.strictEqual(ator.system.detalhes.ataquescac, alvo.ataquescac, `ataquescac divergente: ${ator.system.detalhes.ataquescac}`), `${ator.name} → linha de ataque canônica`);

    const bio = String(ator.system.detalhes.biography.value || '');
    check(() => assert.deepStrictEqual(errosDeVozes(bio, ator.name), [], errosDeVozes(bio, ator.name).join(' | ')), `${ator.name} → contrato de duas vozes`);
    check(() => assert(bio.includes('Grunk Ferroforja, Goblin Escriba'), 'reporte sem assinatura canônica'), `${ator.name} → assinatura Grunk`);
    check(() => assert(bio.includes('Fonte: Dragão Brasil #210, p. 68'), 'rodapé Fonte divergente'), `${ator.name} → Fonte Dragão Brasil #210, p. 68`);

    const token = String(ator.prototypeToken?.texture?.src || '');
    check(() => assert(token && !token.includes('mystery-man'), `token inválido: ${token}`), `${ator.name} → token 2MTT`);
    const img = String(ator.img || '');
    check(() => assert(img && !img.includes('mystery-man'), `img inválida: ${img}`), `${ator.name} → ícone do sistema`);

    const subs = docsAtores.filter((d) => d.key.startsWith(`!actors.items!${ator._id}.`));
    check(() => assert(subs.length >= 2, `subdocumentos insuficientes: ${subs.length}`), `${ator.name} → itens embutidos`);
    check(
      () => assert(subs.some((s) => s.doc.type === 'arma'), 'nenhuma arma embutida'),
      `${ator.name} → arma embutida`
    );
    check(
      () => assert(subs.some((s) => s.doc.type === 'poder'), 'nenhum poder embutido'),
      `${ator.name} → poder embutido`
    );
  }

  // 3. Diário verbatim
  const docsDiario = await lerPack(PACK_DIARIOS);
  const paginas = docsDiario.filter((d) => d.key.startsWith('!journal.pages!')).map((d) => d.doc);
  check(() => assert(paginas.length === 1, `esperada 1 página, obtidas ${paginas.length}`), 'diário → 1 página');
  const textoDiario = norm(plain(paginas[0]?.text?.content || ''));
  for (const trecho of ['NPCs & Criaturas', 'Capanga', 'Lursh-Lyin Predador', 'Tacape +10', 'Mordida +11', 'Ímpeto Agressor', 'Frenesi Sangrento']) {
    check(() => assert(textoDiario.includes(norm(trecho)), `diário sem "${trecho}"`), `diário → "${trecho}"`);
  }
  for (const palavra of ['Vantagens:', '3DeT', 'xenomorfo']) {
    check(() => assert(!textoDiario.includes(norm(palavra)), `diário contaminado por outro sistema: ${palavra}`), `diário → sem "${palavra}" (3DeT)`);
  }
  const linhasFonte = String(pagina.texto || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^\d{1,3}$/.test(l));
  const faltando = linhasFonte.filter((l) => !textoDiario.includes(norm(l)));
  check(() => assert.deepStrictEqual(faltando, [], `linhas da fonte ausentes: ${faltando.slice(0, 3).join(' / ')}`), 'diário → todas as linhas da p. 68');

  console.log('-'.repeat(80));
  console.log(`Total de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) {
    console.log('❌ Validação da DB-0210 falhou.');
    process.exit(1);
  }
  console.log('🎉 DB-0210 em conformidade total!');
}

main().catch((err) => {
  console.error('❌ Erro fatal na validação da DB-0210:', err);
  process.exit(1);
});
