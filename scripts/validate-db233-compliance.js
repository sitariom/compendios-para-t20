#!/usr/bin/env node
/**
 * Validador da adaptação da Dragão Brasil #233 (Ancestral / Ubani + Coração de Aço).
 *
 * Confere os artefatos contra a FONTE (`catalogo/materiais/DB-0233/`), não contra o
 * injetor: ids, ND, Defesa (base + Des = value), PV, atributos, valores de perícia,
 * linhas de ataque/habilidade verbatim, contrato de duas vozes da biografia, diário
 * verbatim, tabela de nomes e registro dos packs no `module.json`.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { ClassicLevel } = require('classic-level');

const { lerExtracao } = require('./catalogo-intake');
const { errosDeVozes } = require('./validate-spec-conformance');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'DB-0233';
const FONTE = 'Dragão Brasil #233';
const PACKS = {
  ameacas: 'packs/revistas/dragao-brasil/edicao-233/db-0233-ameacas',
  equipamentos: 'packs/revistas/dragao-brasil/edicao-233/db-0233-equipamentos',
  racas: 'packs/revistas/dragao-brasil/edicao-233/db-0233-racas',
  poderes: 'packs/revistas/dragao-brasil/edicao-233/db-0233-poderes',
  diarios: 'packs/revistas/dragao-brasil/edicao-233/db-0233-diarios',
  tabelas: 'packs/revistas/dragao-brasil/edicao-233/db-0233-tabelas'
};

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

const ESPERADO = {
  'Glop de Óleo': {
    id: 'db233GlopOleo001',
    pagina: 57,
    nd: '1/2',
    pv: 15,
    defesa: 13,
    base: 11,
    atributos: { for: 0, des: 2, con: 1, int: -4, sab: 1, car: -3 },
    pericias: { inic: 0, perc: 0, fort: 3, refl: 5, vont: -4, luta: 9 },
    linhas: [
      'DEFESA 13, FORT +3, REF +5, VON –4, imunidade a fogo',
      'PONTOS DE VIDA 15',
      'Pancada +9 (1d6+3, mais 1d6 fogo)',
      'CORPO COMBUSTÍVEL'
    ],
    ataquescac: 'Pancada +9 (1d6+3, mais 1d6 fogo)'
  },
  'Braço Mecânico': {
    id: 'db233BracoMec001',
    pagina: 57,
    nd: '1',
    pv: 35,
    defesa: 16,
    base: 18,
    atributos: { for: 4, des: -2, con: 4, int: -5, sab: 0, car: -5 },
    pericias: { inic: 0, perc: 0, fort: 11, refl: 0, vont: 5, luta: 9 },
    linhas: [
      'DEFESA 16, FORT +11, REF +0, VON +5, redução de dano 5',
      'PONTOS DE VIDA 35',
      'Pancada +9 (1d6+4)',
      'CONSTRIÇÃO'
    ],
    ataquescac: 'Pancada +9 (1d6+4)'
  },
  Axel: {
    id: 'db233Axel0000001',
    pagina: 57,
    nd: '4',
    pv: 140,
    defesa: 23,
    base: 23,
    atributos: { for: 5, des: 0, con: 4, int: 3, sab: 1, car: 2 },
    pericias: {
      inic: 4,
      perc: 5,
      fort: 15,
      refl: 5,
      vont: 10,
      luta: 14,
      conh: 7,
      mist: 7,
      intu: 5,
      arte: 7
    },
    linhas: [
      'DEFESA 23, FORT +15, REF +5, VON +10',
      'PONTOS DE VIDA 140',
      'Duas pancadas +14 (2d6+5)',
      'PANCADA ATORDOANTE'
    ],
    ataquescac: 'Duas pancadas +14 (2d6+5)'
  },
  'Kharad Mecanizado': {
    id: 'db233KharadMec01',
    pagina: 58,
    nd: '4',
    pv: 100,
    defesa: 20,
    base: 22,
    atributos: { for: 4, des: -2, con: 5, int: 6, sab: 2, car: 1 },
    pericias: {
      inic: 2,
      perc: 6,
      fort: 10,
      refl: 4,
      vont: 16,
      luta: 14,
      atle: 8,
      conh: 10,
      mist: 10,
      arte: 12,
      arme: 12,
      enge: 12,
      pilo: 8
    },
    linhas: [
      'DEFESA 20, FORT +10, REF +4, VON +16, redução de dano 5',
      'PONTOS DE VIDA 100',
      'Pancada +14 (2d8+5, mais 1d6 eletricidade)',
      'MARCHA DO PROGRESSO'
    ],
    ataquescac: 'Pancada +14 (2d8+5, mais 1d6 eletricidade)'
  }
};

async function main() {
  console.log('='.repeat(80));
  console.log('🔎 VALIDAÇÃO DB-0233 — Ancestral/Ubani + Coração de Aço (Tormenta20)');
  console.log('='.repeat(80));

  const extracao = lerExtracao(path.join(ROOT, 'catalogo', 'materiais', MATERIAL));
  assert(extracao, `Extração de ${MATERIAL} ausente — rode npm run catalogo:intake`);
  const pagina = (n) => norm((extracao.paginas.find((p) => p.pagina === n) || {}).texto);

  // 1. module.json
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  const tiposEsperados = {
    'db-0233-ameacas': 'Actor',
    'db-0233-classes': 'Item',
    'db-0233-diarios': 'JournalEntry',
    'db-0233-equipamentos': 'Item',
    'db-0233-magias': 'Item',
    'db-0233-poderes': 'Item',
    'db-0233-racas': 'Item',
    'db-0233-tabelas': 'RollTable'
  };
  for (const [nome, tipo] of Object.entries(tiposEsperados)) {
    check(
      () => assert(mod.packs.some((p) => p.name === nome && p.type === tipo), `pack ${nome} ausente/errado`),
      `module.json → ${nome} (${tipo})`
    );
  }
  check(
    () => assert.strictEqual(mod.packs.filter((p) => p.name.startsWith('db-0233-')).length, 8, 'packs db-233 duplicados ou faltando'),
    'module.json → 8 packs db-233 sem duplicata'
  );
  const folderDB = (mod.packFolders || []).find((f) => f.name === 'Dragão Brasil');
  const ed233 = folderDB && (folderDB.folders || []).find((f) => f.name === 'Edição 233');
  check(() => assert(ed233, 'packFolder "Edição 233" ausente'), 'packFolders → Edição 233 existe');
  check(
    () => assert.strictEqual(ed233.packs.length, 8, `Edição 233 com ${ed233.packs.length} packs`),
    'packFolders → Edição 233 com 8 packs'
  );
  const ed210 = folderDB && (folderDB.folders || []).find((f) => f.name === 'Edição 210');
  check(() => assert(ed210 && ed210.packs.length === 2, 'Edição 210 não regularizada'), 'packFolders → Edição 210 regularizada');

  // 2. Atores (4 NPCs + 1 Hazard)
  const docsAtores = await lerPack(PACKS.ameacas);
  const atores = docsAtores
    .filter((d) => d.key.startsWith('!actors!') && !d.key.startsWith('!actors.'))
    .map((d) => d.doc);
  const npcs = atores.filter((a) => a.type === 'npc');
  const hazards = atores.filter((a) => a.type === 'hazard');
  check(() => assert.strictEqual(npcs.length, 4, `esperados 4 NPCs, obtidos ${npcs.length}`), 'atores npc → quantidade');
  for (const h of hazards) {
    check(() => assert(/^[A-Za-z0-9]{16}$/.test(h._id), `_id inválido em hazard: ${h._id}`), `${h.name} → _id 16 caracteres`);
    check(() => assert(h.system?.attributes?.nd !== undefined && h.system?.attributes?.nd !== null, 'hazard sem ND'), `${h.name} → ND definido`);
  }

  for (const ator of npcs) {
    const alvo = ESPERADO[ator.name];
    check(() => assert(alvo, `ator inesperado: ${ator.name}`), `ator → "${ator.name}" previsto`);
    if (!alvo) continue;

    const textoPagina = pagina(alvo.pagina);

    check(() => assert(/^[A-Za-z0-9]{16}$/.test(ator._id), `_id inválido: ${ator._id}`), `${ator.name} → _id 16 caracteres`);
    check(() => assert.strictEqual(ator._id, alvo.id, `_id divergente: ${ator._id}`), `${ator.name} → _id canônico`);
    check(() => assert.strictEqual(ator.type, 'npc', `tipo ${ator.type}`), `${ator.name} → type npc`);
    check(
      () => assert.strictEqual(ator.system.attributes.nd, alvo.nd, `ND ${ator.system.attributes.nd}`),
      `${ator.name} → ND ${alvo.nd}`
    );
    check(
      () => assert.strictEqual(ator.system.attributes.pv.value, alvo.pv, `PV ${ator.system.attributes.pv.value}`),
      `${ator.name} → PV ${alvo.pv}`
    );
    check(
      () =>
        assert.strictEqual(
          ator.system.attributes.defesa.base + ator.system.atributos.des.value,
          ator.system.attributes.defesa.value,
          `Defesa base ${ator.system.attributes.defesa.base} + Des ${ator.system.atributos.des.value} ≠ ${ator.system.attributes.defesa.value}`
        ),
      `${ator.name} → Defesa base + Des = value`
    );
    check(
      () => assert.strictEqual(ator.system.attributes.defesa.value, alvo.defesa, `Defesa ${ator.system.attributes.defesa.value}`),
      `${ator.name} → Defesa ${alvo.defesa}`
    );
    for (const [chave, valor] of Object.entries(alvo.atributos)) {
      check(
        () => assert.strictEqual(ator.system.atributos[chave].value, valor, `atributo ${chave}=${ator.system.atributos[chave].value}`),
        `${ator.name} → atributo ${chave} ${valor}`
      );
    }
    for (const [chave, valor] of Object.entries(alvo.pericias)) {
      const p = ator.system.pericias[chave];
      check(() => assert(p && p.value === valor, `perícia ${chave}=${p && p.value}`), `${ator.name} → perícia ${chave} ${valor}`);
    }
    for (const linha of alvo.linhas) {
      check(
        () => assert(textoPagina.includes(norm(linha)), `linha ausente na p. ${alvo.pagina}: ${linha}`),
        `${ator.name} → "${linha.slice(0, 42)}" verbatim na fonte`
      );
    }
    check(
      () => assert.strictEqual(ator.system.detalhes.ataquescac, alvo.ataquescac, `ataquescac: ${ator.system.detalhes.ataquescac}`),
      `${ator.name} → linha de ataque canônica`
    );

    const bio = String(ator.system.detalhes.biography.value || '');
    check(() => assert.deepStrictEqual(errosDeVozes(bio, ator.name), [], errosDeVozes(bio, ator.name).join(' | ')), `${ator.name} → contrato de duas vozes`);
    check(() => assert(bio.includes('Grunk Ferroforja, Goblin Escriba'), 'reporte sem assinatura canônica'), `${ator.name} → assinatura Grunk`);
    check(() => assert(bio.includes(`Fonte: ${FONTE}, p. ${alvo.pagina}`), 'rodapé Fonte divergente'), `${ator.name} → Fonte ${FONTE}, p. ${alvo.pagina}`);

    const token = String(ator.prototypeToken?.texture?.src || '');
    check(() => assert(token && !token.includes('mystery-man'), `token inválido: ${token}`), `${ator.name} → token 2MTT`);
    const img = String(ator.img || '');
    check(() => assert(img && !img.includes('mystery-man'), `img inválida: ${img}`), `${ator.name} → ícone do sistema`);

    const subs = docsAtores.filter((d) => d.key.startsWith(`!actors.items!${ator._id}.`));
    check(() => assert(subs.length >= 2, `subdocumentos insuficientes: ${subs.length}`), `${ator.name} → itens embutidos`);
    check(() => assert(subs.some((s) => s.doc.type === 'arma'), 'nenhuma arma embutida'), `${ator.name} → arma embutida`);
    check(() => assert(subs.some((s) => s.doc.type === 'poder'), 'nenhum poder embutido'), `${ator.name} → poder embutido`);
    for (const sub of subs) {
      check(() => assert(/^[A-Za-z0-9]{16}$/.test(sub.doc._id), `subdocumento com _id inválido: ${sub.doc._id}`), `${ator.name} → subdoc _id 16`);
    }
  }

  // 3. Itens — arma, raça, origens
  const eq = (await lerPack(PACKS.equipamentos)).filter((d) => d.key.startsWith('!items!')).map((d) => d.doc);
  check(() => assert.strictEqual(eq.length, 1, `esperado 1 item, obtidos ${eq.length}`), 'equipamentos → quantidade');
  const zipana = eq.find((i) => i.name === 'Zipana');
  check(() => assert(zipana, 'Zipana ausente'), 'equipamentos → Zipana existe');
  if (zipana) {
    check(() => assert.strictEqual(zipana.type, 'arma', `tipo ${zipana.type}`), 'Zipana → type arma');
    check(() => assert.strictEqual(zipana.system.dano, '1d4', `dano ${zipana.system.dano}`), 'Zipana → dano 1d4');
    check(() => assert.strictEqual(zipana.system.criticoM, 19, `crítico ${zipana.system.criticoM}`), 'Zipana → crítico 19');
    check(() => assert.strictEqual(zipana.system.tipoDano, 'corte', `tipoDano ${zipana.system.tipoDano}`), 'Zipana → corte');
    check(() => assert.strictEqual(zipana.system.preco, 500, `preço ${zipana.system.preco}`), 'Zipana → T$ 500');
    check(() => assert.strictEqual(zipana.system.espacos, 1, `espaços ${zipana.system.espacos}`), 'Zipana → 1 espaço');
    check(() => assert.strictEqual(zipana.system.empunhadura, 'leve', `empunhadura ${zipana.system.empunhadura}`), 'Zipana → leve');
    check(
      () => assert(norm(plain(zipana.system.description.value)).includes('gastar 1 pm para borir uma zipana'), 'regra Borir ausente'),
      'Zipana → regra Borir verbatim'
    );
    check(() => assert(/^[A-Za-z0-9]{16}$/.test(zipana._id), `_id inválido ${zipana._id}`), 'Zipana → _id 16');
  }

  const rc = (await lerPack(PACKS.racas)).filter((d) => d.key.startsWith('!items!')).map((d) => d.doc);
  check(() => assert.strictEqual(rc.length, 1, `esperada 1 raça, obtidas ${rc.length}`), 'raças → quantidade');
  const qareen = rc.find((i) => i.name === 'Qareen Ubaneri');
  check(() => assert(qareen, 'Qareen Ubaneri ausente'), 'raças → Qareen Ubaneri existe');
  if (qareen) {
    check(() => assert.strictEqual(qareen.type, 'race', `tipo ${qareen.type}`), 'Qareen → type race');
    check(() => assert.strictEqual(qareen.system.atributos.sab, 1, `sab ${qareen.system.atributos.sab}`), 'Qareen → Sabedoria +1');
    check(
      () => assert.strictEqual(qareen.system.atributosDinamicos.description, '+1 em Dois Atributos Diferentes', 'atributos dinâmicos divergentes'),
      'Qareen → +1 em dois atributos'
    );
    const desc = norm(plain(qareen.system.description.value));
    for (const elemento of ['agua', 'ar', 'fogo', 'luz', 'terra', 'trevas']) {
      check(() => assert(desc.includes(`linhagem kipane`) && desc.includes(elemento), `linhagem sem ${elemento}`), `Qareen → linhagem ${elemento}`);
    }
    check(() => assert(/^[A-Za-z0-9]{16}$/.test(qareen._id), `_id inválido ${qareen._id}`), 'Qareen → _id 16');
  }

  const pod = (await lerPack(PACKS.poderes)).filter((d) => d.key.startsWith('!items!')).map((d) => d.doc);
  check(() => assert(pod.length >= 4, `esperados >= 4 poderes/origens, obtidos ${pod.length}`), 'poderes → quantidade (>= 4)');
  const origens = ['Ajudante Nato', 'Bori Enredado', 'Celebrante da Vida', 'Verdugo da Morte'];
  const findOrigem = (nome) => pod.find((i) => i.name === nome || i.name.includes(nome));
  for (const nome of origens) {
    const item = findOrigem(nome);
    check(() => assert(item, `origem ausente: ${nome}`), `poderes → ${nome}`);
    if (!item) continue;
    check(() => assert.strictEqual(item.type, 'poder', `tipo ${item.type}`), `${nome} → type poder`);
    check(() => assert.strictEqual(item.system.tipo, 'origem', `subtipo ${item.system.tipo}`), `${nome} → tipo origem`);
    check(() => assert(/^[A-Za-z0-9]{16}$/.test(item._id), `_id inválido ${item._id}`), `${nome} → _id 16`);
  }
  for (const [nome, trecho] of [
    ['Ajudante Nato', '+10 em testes de perícia para ajudar'],
    ['Bori Enredado', '+3 pontos de mana'],
    ['Celebrante da Vida', '+5 em testes de Diplomacia para mudar atitude de ubaneris'],
    ['Verdugo da Morte', 'gastar 1 PM para causar um dado de dano extra']
  ]) {
    const item = findOrigem(nome);
    if (!item) continue;
    check(
      () => assert(norm(plain(item.system.description.value)).includes(norm(trecho)), `${nome} sem benefício verbatim`),
      `${nome} → benefício verbatim`
    );
  }

  // 4. Diários verbatim
  const docsDiario = await lerPack(PACKS.diarios);
  const journals = docsDiario.filter((d) => d.key.startsWith('!journal!') && !d.key.startsWith('!journal.')).map((d) => d.doc);
  const paginasDiario = docsDiario.filter((d) => d.key.startsWith('!journal.pages!')).map((d) => d.doc);
  check(() => assert.strictEqual(journals.length, 3, `esperados 3 diários, obtidos ${journals.length}`), 'diários → quantidade');
  check(() => assert.strictEqual(paginasDiario.length, 11, `esperadas 11 páginas, obtidas ${paginasDiario.length}`), 'diários → páginas');
  for (const j of journals) {
    check(() => assert.strictEqual(j.ownership.default, -1, `ownership ${j.ownership.default}`), `diário "${j.name}" → ownership -1`);
  }

  const textoDiarios = norm(paginasDiario.map((p) => plain(p.text.content)).join(' '));
  for (const trecho of ['CORAÇÃO DE AÇO', 'GLOP DE ÓLEO', 'KHARAD MECANIZADO', 'NOTÍCIAS DO MUNDO DE ARTON']) {
    check(() => assert(textoDiarios.includes(norm(trecho)), `diários sem "${trecho}"`), `diários → "${trecho}"`);
  }
  // Contaminação por sistemas que NÃO são T20 (era-gate por artigo)
  for (const palavra of ['Daggerheart', 'Fabula Ultima', 'Resistência é derrubado']) {
    check(() => assert(!textoDiarios.includes(norm(palavra)), `diário contaminado por outro sistema: ${palavra}`), `diários → sem "${palavra}"`);
  }

  // Verbatim linha a linha das páginas adaptadas
  const paginasAdaptadas = [50, 51, 52, 53, 54, 55, 56, 57, 58, 60, 61];
  for (const n of paginasAdaptadas) {
    const linhas = String((extracao.paginas.find((p) => p.pagina === n) || {}).texto || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^\d{1,3}$/.test(l));
    const faltando = linhas.filter((l) => !textoDiarios.includes(norm(l)));
    check(
      () => assert.deepStrictEqual(faltando, [], `linhas ausentes da p. ${n}: ${faltando.slice(0, 3).join(' / ')}`),
      `diários → todas as linhas da p. ${n} (${linhas.length})`
    );
  }

  // 5. Tabela de nomes
  const docsTab = await lerPack(PACKS.tabelas);
  const tabelas = docsTab.filter((d) => d.key.startsWith('!tables!') && !d.key.startsWith('!tables.')).map((d) => d.doc);
  check(() => assert.strictEqual(tabelas.length, 1, `esperada 1 tabela, obtidas ${tabelas.length}`), 'tabelas → quantidade');
  const tabela = tabelas[0];
  if (tabela) {
    check(() => assert.strictEqual(tabela.formula, '1d100', `fórmula ${tabela.formula}`), 'tabela → 1d100');
    check(() => assert.strictEqual(tabela.results.length, 34, `resultados ${tabela.results.length}`), 'tabela → 34 resultados');
    // A raiz guarda ids; os resultados vivem nos subdocumentos embutidos.
    const resultados = tabela.results
      .map((id) => (docsTab.find((d) => d.key === `!tables.results!${tabela._id}.${id}`) || {}).doc)
      .filter(Boolean);
    check(() => assert.strictEqual(resultados.length, 34, `subdocumentos resolvidos ${resultados.length}`), 'tabela → ids resolvem para resultados');
    const cobertos = new Set();
    for (const r of resultados) {
      for (let i = r.range[0]; i <= r.range[1]; i++) cobertos.add(i);
    }
    check(() => assert.strictEqual(cobertos.size, 100, `faixas cobrem ${cobertos.size}/100`), 'tabela → faixas 1..100 sem lacuna');
    const nomesFonte = norm((extracao.paginas.find((p) => p.pagina === 16) || {}).texto);
    const faltando = resultados.filter((r) => !nomesFonte.includes(norm(r.text)));
    check(() => assert.deepStrictEqual(faltando.map((r) => r.text), [], `nomes fora da fonte: ${faltando.map((r) => r.text)}`), 'tabela → nomes verbatim da p. 16');
    const subResultados = docsTab.filter((d) => d.key.startsWith(`!tables.results!${tabela._id}.`));
    check(() => assert.strictEqual(subResultados.length, 34, `subdocumentos ${subResultados.length}`), 'tabela → resultados em subdocumentos LevelDB');
  }

  console.log('-'.repeat(80));
  console.log(`Total de verificações: ${checks} | Erros: ${errors}`);
  if (errors > 0) {
    console.log('❌ Validação da DB-0233 falhou.');
    process.exit(1);
  }
  console.log('🎉 DB-0233 em conformidade total!');
}

main().catch((err) => {
  console.error('❌ Erro fatal na validação da DB-0233:', err);
  process.exit(1);
});
