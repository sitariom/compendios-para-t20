#!/usr/bin/env node
/**
 * Validador da adaptação da Dragão Brasil #211 (bloco *NPCs e Criaturas*, p. 64–66).
 * Change: `2026-12-01-adaptacao-onda-1-edicoes-t20`.
 *
 * Confere os artefatos contra a FONTE (`catalogo/materiais/DB-0211/`), não contra o
 * injetor: ids, ND, Defesa (base + Des = value), PV, PM, atributos, perícias,
 * linhas de ataque/habilidade verbatim, contrato de biografia de duas vozes, diário
 * verbatim das três páginas, ausência de contaminação de outro sistema (OPRPG/3DeT)
 * e registro dos packs no `module.json`.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { ClassicLevel } = require('classic-level');

const { lerExtracao } = require('./catalogo-intake');
const { errosDeVozes } = require('./validate-spec-conformance');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'DB-0211';
const PAGINAS = [64, 65, 66];
const PACK_AMEACAS = 'packs/revistas/dragao-brasil/edicao-211/db-0211-ameacas';
const PACK_DIARIOS = 'packs/revistas/dragao-brasil/edicao-211/db-0211-diarios';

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
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

const os = require('os');

async function lerPack(rel) {
  const src = path.join(ROOT, rel);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't20-v211-'));
  fs.cpSync(src, tmp, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
  const db = new ClassicLevel(tmp, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  const docs = [];
  for await (const [key, doc] of db.iterator()) docs.push({ key, doc });
  await db.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  return docs;
}

const ESPERADO = {
  Claudius: {
    id: 'fld211Claudius01',
    nd: '1/2',
    pv: 23,
    pm: 0,
    defesa: 16,
    base: 16,
    atributos: { for: 4, des: 0, con: 3, int: 1, sab: 0, car: 0 },
    pericias: { inic: 0, perc: 0, fort: 5, refl: 0, vont: 0, luta: 6 },
    ataquescac: 'Machado de batalha +6 (1d8+4) e chifres +6 (1d6+4)',
    linhas: { 64: ['Machado de batalha +6 (1d8+4)', 'chifres +6 (1d6+4)'] },
    minimoArmas: 2,
    minimoPoderes: 0
  },
  Dortharamm: {
    id: 'fld211Dortharamm',
    nd: '1/2',
    pv: 20,
    pm: 9,
    defesa: 15,
    base: 16,
    atributos: { for: 2, des: -1, con: 2, int: 0, sab: 4, car: 2 },
    pericias: { inic: -1, perc: 4, fort: 5, refl: 0, vont: 7, luta: 4, reli: 6 },
    ataquescac: 'Maça +4 (1d8+2)',
    linhas: { 64: ['Maça +4 (1d8+2)', 'clérigo de Khalmyr de 1º'] },
    minimoArmas: 1,
    minimoPoderes: 1
  },
  Jirp: {
    id: 'fld211Jirp000001',
    nd: '1/2',
    pv: 14,
    pm: 0,
    defesa: 16,
    base: 12,
    atributos: { for: -1, des: 4, con: 2, int: 5, sab: -1, car: 0 },
    pericias: { inic: 6, perc: -1, fort: 4, refl: 4, vont: -1, alqu: 7 },
    ataquescac: '',
    linhas: { 64: ['Humanoide (goblin) Pequeno'], 65: ['saque ráPIDo', 'Ofício (alquimia) +7.'] },
    minimoArmas: 0,
    minimoPoderes: 1
  },
  Symelle: {
    id: 'fld211Symelle001',
    nd: '1/2',
    pv: 8,
    pm: 12,
    defesa: 14,
    base: 10,
    atributos: { for: 0, des: 4, con: 0, int: 5, sab: 0, car: 2 },
    pericias: { inic: 6, perc: 0, fort: 0, refl: 6, vont: 2, pont: 6, mist: 7 },
    ataquescac: '',
    linhas: { 65: ['Arco longo +6 (1d8+4, x3)', 'maga de 1º nível (CD 15)'] },
    minimoArmas: 1,
    minimoPoderes: 1
  },
  Felken: {
    id: 'fld211Felken0001',
    nd: '1/2',
    pv: 20,
    pm: 0,
    defesa: 17,
    base: 15,
    atributos: { for: 3, des: 2, con: 2, int: 0, sab: 0, car: 2 },
    pericias: { inic: 4, perc: 2, fort: 6, refl: 3, vont: 0, luta: 8, enga: 4, guer: 2 },
    ataquescac: 'Espada bastarda +8 (1d8+5, 19)',
    linhas: { 65: ['Espada bastarda +8 (1d8+5, 19)', 'grItar orDens', 'ÓDIo Puro'] },
    minimoArmas: 1,
    minimoPoderes: 2
  },
  Reinner: {
    id: 'fld211Reinner001',
    nd: '1/2',
    pv: 15,
    pm: 8,
    defesa: 16,
    base: 16,
    atributos: { for: 2, des: 0, con: 3, int: 1, sab: 3, car: -1 },
    pericias: { inic: 2, perc: 5, fort: 3, refl: -1, vont: 6, luta: 5, mist: 3, reli: 5 },
    ataquescac: 'Martelo de guerra +5 (1d8+5, x3)',
    linhas: { 66: ['Martelo de guerra +5 (1d8+5, x3)', 'clérigo de Arsenal de 1º nível', 'imunidade'] },
    minimoArmas: 1,
    minimoPoderes: 1
  },
  Trorokya: {
    id: 'fld211Trorokya01',
    nd: '1/2',
    pv: 11,
    pm: 11,
    defesa: 12,
    base: 11,
    atributos: { for: -1, des: 1, con: 1, int: 5, sab: 2, car: -1 },
    pericias: { inic: 3, perc: 4, fort: 0, refl: 3, vont: 6 },
    ataquescac: '',
    linhas: { 66: ['cura acelerada', 'natureza vegetal', 'bruxa de 1º nível (CD 15)'] },
    minimoArmas: 0,
    minimoPoderes: 3
  },
  'Frenesi Rubro': {
    id: 'fld211Frenesi001',
    nd: '1',
    pv: 20,
    pm: 0,
    defesa: 15,
    base: 14,
    atributos: { for: 4, des: 1, con: 1, int: -1, sab: -1, car: -2 },
    pericias: { inic: 3, perc: 1, fort: 10, refl: 5, vont: 1, luta: 13 },
    ataquescac: 'Mordida +13 (1d6+11, x3)',
    linhas: { 66: ['Mordida +13 (1d6+11, x3)', 'frenesI Insano'] },
    minimoArmas: 1,
    minimoPoderes: 1
  }
};

async function main() {
  console.log('='.repeat(80));
  console.log('🔎 VALIDAÇÃO DB-0211 — NPCs e Criaturas (p. 64–66, Tormenta20)');
  console.log('='.repeat(80));

  const extracao = lerExtracao(path.join(ROOT, 'catalogo', 'materiais', MATERIAL));
  assert(extracao, `Extração de ${MATERIAL} ausente — rode npm run catalogo:intake`);
  const textosPagina = {};
  for (const p of PAGINAS) {
    const pagina = extracao.paginas.find((x) => x.pagina === p);
    assert(pagina, `Página ${p} ausente na extração de ${MATERIAL}`);
    textosPagina[p] = norm(pagina.texto);
  }

  // 1. module.json
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  check(() => assert(mod.packs.some((p) => p.name === 'db-0211-ameacas' && p.type === 'Actor'), 'pack de ameaças ausente'), 'module.json → db-0211-ameacas');
  check(() => assert(mod.packs.some((p) => p.name === 'db-0211-diarios' && p.type === 'JournalEntry'), 'pack de diários ausente'), 'module.json → db-0211-diarios');
  check(() => assert(mod.packs.some((p) => p.name === 'db-0211-tabelas' && p.type === 'RollTable'), 'pack de tabelas ausente'), 'module.json → db-0211-tabelas');
  const db211Packs = mod.packs.filter((p) => p.name.startsWith('db-0211-'));
  const uniquePackNames = new Set(db211Packs.map((p) => p.name));
  check(() => assert(db211Packs.length >= 3 && db211Packs.length === uniquePackNames.size, 'packs db-0211 duplicados ou faltando'), 'module.json → packs db-0211 únicos (>= 3)');

  // 2. Atores (8 NPCs + Actor:bases Torre dos Libertadores)
  const docsAtores = await lerPack(PACK_AMEACAS);
  const atores = docsAtores.filter((d) => d.key.startsWith('!actors!') && !d.key.startsWith('!actors.')).map((d) => d.doc);
  const npcs = atores.filter((a) => a.type === 'npc');
  const bases = atores.filter((a) => a.type === 'bases');
  check(() => assert.strictEqual(npcs.length, 8, `esperados 8 NPCs, obtidos ${npcs.length}`), 'atores npc → quantidade 8');
  if (bases.length > 0) {
    const torre = bases.find((b) => b.name === 'Torre dos Libertadores');
    check(() => assert(torre && torre.system?.porte === 'gra' && torre.system?.rooms === 16 && torre.system?.seguranca?.total === 17, 'Torre dos Libertadores válida'), 'Torre dos Libertadores (bases) válida');
  }

  for (const ator of npcs) {
    const alvo = ESPERADO[ator.name];
    check(() => assert(alvo, `ator inesperado: ${ator.name}`), `ator → "${ator.name}" previsto`);
    if (!alvo) continue;

    check(() => assert(/^[A-Za-z0-9]{16}$/.test(ator._id), `_id inválido: ${ator._id}`), `${ator.name} → _id 16 caracteres`);
    check(() => assert.strictEqual(ator._id, alvo.id, `_id divergente: ${ator._id}`), `${ator.name} → _id canônico`);
    check(() => assert.strictEqual(ator.type, 'npc', `tipo ${ator.type}`), `${ator.name} → type npc`);
    check(() => assert.strictEqual(ator.system.attributes.nd, alvo.nd, `ND ${ator.system.attributes.nd}`), `${ator.name} → ND ${alvo.nd}`);
    check(() => assert.strictEqual(ator.system.attributes.pv.value, alvo.pv, `PV ${ator.system.attributes.pv.value}`), `${ator.name} → PV ${alvo.pv}`);
    check(() => assert.strictEqual(ator.system.attributes.pv.max, alvo.pv, `PV máx ${ator.system.attributes.pv.max}`), `${ator.name} → PV máximo ${alvo.pv}`);
    check(() => assert.strictEqual(ator.system.attributes.pm.value, alvo.pm, `PM ${ator.system.attributes.pm.value}`), `${ator.name} → PM ${alvo.pm}`);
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
    for (const [pagina, linhas] of Object.entries(alvo.linhas)) {
      for (const linha of linhas) {
        check(() => assert(textosPagina[pagina].includes(norm(linha)), `linha ausente na p. ${pagina}: ${linha}`), `${ator.name} → "${linha.slice(0, 38)}" verbatim na p. ${pagina}`);
      }
    }
    if (alvo.ataquescac) {
      check(() => assert.strictEqual(ator.system.detalhes.ataquescac, alvo.ataquescac, `ataquescac divergente: ${ator.system.detalhes.ataquescac}`), `${ator.name} → linha de ataque canônica`);
    }

    const bio = String(ator.system.detalhes.biography.value || '');
    check(() => assert.deepStrictEqual(errosDeVozes(bio, ator.name), [], errosDeVozes(bio, ator.name).join(' | ')), `${ator.name} → contrato de duas vozes`);
    check(() => assert(bio.includes('Grunk Ferroforja, Goblin Escriba'), 'reporte sem assinatura canônica'), `${ator.name} → assinatura Grunk`);
    check(() => assert(/Fonte: Dragão Brasil #211, p\. (64|65|66)/.test(bio), 'rodapé Fonte divergente'), `${ator.name} → Fonte Dragão Brasil #211 p. 64–66`);

    const token = String(ator.prototypeToken?.texture?.src || '');
    check(() => assert(token && !token.includes('mystery-man'), `token inválido: ${token}`), `${ator.name} → token 2MTT`);
    const img = String(ator.img || '');
    check(() => assert(img && !img.includes('mystery-man'), `img inválida: ${img}`), `${ator.name} → ícone do sistema`);

    const subs = docsAtores.filter((d) => d.key.startsWith(`!actors.items!${ator._id}.`)).map((d) => d.doc);
    const armas = subs.filter((s) => s.type === 'arma');
    const poderes = subs.filter((s) => s.type === 'poder');
    check(() => assert(armas.length >= alvo.minimoArmas, `armas insuficientes: ${armas.length} (mínimo ${alvo.minimoArmas})`), `${ator.name} → armas embutidas ≥ ${alvo.minimoArmas}`);
    check(() => assert(poderes.length >= alvo.minimoPoderes, `poderes insuficientes: ${poderes.length} (mínimo ${alvo.minimoPoderes})`), `${ator.name} → poderes embutidos ≥ ${alvo.minimoPoderes}`);
  }

  // 3. Diário verbatim das três páginas
  const docsDiario = await lerPack(PACK_DIARIOS);
  const paginasDiario = docsDiario.filter((d) => d.key.startsWith('!journal.pages!')).map((d) => d.doc);
  check(() => assert.strictEqual(paginasDiario.length, 3, `esperadas 3 páginas, obtidas ${paginasDiario.length}`), 'diário → 3 páginas');
  const textoDiario = norm(paginasDiario.map((p) => plain(p.text?.content || '')).join(' '));

  for (const trecho of ['Grupo Rival', 'Claudius', 'Dortharamm', 'Jirp', 'Symelle', 'Grupo dos Vilões', 'Felken', 'Reinner', 'Trorokya', 'Frenesi Rubro', 'Machado de batalha +6', 'Mordida +13 (1d6+11, x3)', 'Ofício (alquimia) +7.', 'Frenesi Insano']) {
    check(() => assert(textoDiario.includes(norm(trecho)), `diário sem "${trecho}"`), `diário → "${trecho}"`);
  }
  for (const palavra of ['Vantagens:', '25PT', 'Habilidade 4', '3DeT', 'Nosferatu', 'Conde Orlok', 'xenomorfo']) {
    check(() => assert(!textoDiario.includes(norm(palavra)), `diário contaminado por outro sistema: ${palavra}`), `diário → sem "${palavra}" (fora de escopo)`);
  }

  const faltando = [];
  for (const p of PAGINAS) {
    const linhas = String(extracao.paginas.find((x) => x.pagina === p).texto || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^\d{1,3}$/.test(l));
    for (const linha of linhas) {
      if (!textoDiario.includes(norm(linha))) faltando.push(`${p}: ${linha}`);
    }
  }
  check(() => assert.deepStrictEqual(faltando, [], `linhas da fonte ausentes: ${faltando.slice(0, 3).join(' / ')}`), 'diário → todas as linhas das pp. 64–66');

  console.log('-'.repeat(80));
  console.log(`Total de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) {
    console.log('❌ Validação da DB-0211 falhou.');
    process.exit(1);
  }
  console.log('🎉 DB-0211 em conformidade total!');
}

main().catch((err) => {
  console.error('❌ Erro fatal na validação da DB-0211:', err);
  process.exit(1);
});
