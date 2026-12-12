#!/usr/bin/env node
/**
 * Resolve as últimas 3 pendências reais da triagem de Dragão Brasil:
 *  - DB-0145: 23 pratos especiais (consumivel) + 2 equipamentos culinários (equipamento),
 *    pp. 41–44 (22–24 PDF) de Dragão Brasil #145.
 *  - DB-0177: Tabela aleatória `Encontros Noturnos (1d10)` de Pesquisadores do Campo Proibido (p. 29).
 *  - DB-0181: Documenta ausência de fichas de item avulsos em `catalogo/decisoes-itens.json`.
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { buildItem, generateId } = require('./create-entry');
const { repairBrokenIconPath } = require('./icon-resolver');
const { registrarPack } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const DECISOES_ITENS_PATH = path.join(ROOT, 'catalogo', 'decisoes-itens.json');

const DB145_PRATOS = [
  ['Prato do Aventureiro', 3, 'Um cozido de galinha com legumes simples. Na próxima noite de sono, aumenta a recuperação de PV em +1 por nível. (Prato especial; ingredientes: ave, legume, T$ 5, CD 10).'],
  ['Sopa de Peixe', 5, 'Um cozido de peixe com verduras. Na próxima noite de sono, aumenta a recuperação de PM em +1 por nível. (Ingredientes: verdura, peixe, T$ 8, CD 10).'],
  ['Macarrão de Yuvalin', 5, 'Massa com bacon e creme de leite das montanhas de Zakharov. Fornece +5 PV temporários por um dia. (Ingredientes: farinha, leite, porco, T$ 8, CD 15).'],
  ['Feijoada', 5, 'Prato energético com grãos e carnes. Fornece +10 PV temporários, mas reduz deslocamento em -1,5m por um dia. (Ingredientes: fruta, grão, porco, T$ 9, CD 15).'],
  ['Omelete Monstruosa', 30, 'Feita com ovos de monstros (trobos, ursos-coruja). Fornece +10 PV temporários por um dia. (Ingredientes: ovo de monstro, óleo, T$ 51, CD 20).'],
  ['Gorad Quente', 19, 'Gorad e leite servidos quentes. Fornece +2 PM temporários por um dia. (Ingredientes: gorad, leite, T$ 31, CD 20).'],
  ['Gorvelã', 42, 'Sobremesa de gorad com avelã de Norba. Fornece +5 PM temporários por um dia. (Ingredientes: gorad, avelã de Norba, T$ 70, CD 25).'],
  ['Salada de Salistick', 4, 'Folhas e carne de frango do Reino dos Médicos. Aumenta seu deslocamento em +1,5m por um dia. (Ingredientes: ave, fruta, legume, T$ 7, CD 15).'],
  ['Batata Valkariana', 2, 'Tiras de batata fritas em óleo fervente. Fornece +1d6 em um único teste à sua escolha por um dia. (Ingredientes: óleo, legume, T$ 4, CD 15).'],
  ['Pizza', 5, 'Disco de massa com tomate e queijo popularizado por Guido Venusto. Fornece +1 em todos os testes de resistência por um dia. (Ingredientes: farinha, fruta, queijo, T$ 9, CD 15).'],
  ['Torta de Maçã', 2, 'Receita tradicional ligada às histórias da Rainha das Fadas. Fornece resistência a veneno 5 por um dia. (Ingredientes: farinha, fruta, T$ 4, CD 15).'],
  ['Sushi', 5, 'Pequenos pedaços de peixe e arroz do Império de Jade. Fornece +2 em testes de Diplomacia por um dia. (Ingredientes: grão, peixe, T$ 8, CD 15).'],
  ['Pão de Queijo', 4, 'Assado nutritivo que sustenta aventureiros em viagem. Fornece +2 em testes de Fortitude por um dia. (Ingredientes: farinha, queijo, T$ 7, CD 15).'],
  ['Salada Imperial', 8, 'Folhas com bacon e queijo. Fornece +2 em testes de Iniciativa por um dia. (Ingredientes: porco, queijo, verdura, T$ 13, CD 15).'],
  ['Sopa de Cogumelos', 4, 'Caldo que aguça a sensibilidade arcana. Fornece +2 em testes de Misticismo por um dia. (Ingredientes: cogumelo, legume, verdura, T$ 7, CD 15).'],
  ['Bolo de Cenoura', 4, 'Sobremesa que aguça a visão. Fornece +2 em testes de Percepção por um dia. (Ingredientes: farinha, fruta, óleo, T$ 6, CD 15).'],
  ['Estrogonofe', 8, 'Iguaria criada nas cortes de Yuden. Fornece +2 em testes de Vontade por um dia. (Ingredientes: carne, cogumelo, leite, T$ 14, CD 15).'],
  ['Hambúrguer de Deheon', 9, 'Dois hambúrgueres com alface, queijo e molho especial. Fornece +1 em testes de Luta por um dia. (Ingredientes: carne, farinha, queijo, T$ 15, CD 15).'],
  ['Salada Élfica', 2, 'Mistura de folhas, frutas e legumes de Lenórienn. Fornece +1 em testes de Pontaria por um dia. (Ingredientes: fruta, legume, verdura, T$ 4, CD 15).'],
  ['Churrasco', 22, 'Preparado com picanha de Namalkah. Fornece +2 em rolagens de dano corpo a corpo por um dia. (Ingredientes: picanha, legume, T$ 36, CD 20).'],
  ['Sashimi', 22, 'Peixes fatiados com molho tamuraniano. Fornece +2 em rolagens de dano à distância por um dia. (Ingredientes: peixe, molho tamuraniano, T$ 37, CD 20).'],
  ['Balinhas', 32, 'Balas doces preparadas com açúcar das fadas. Fornece +2 em rolagens de dano de magias por um dia. (Ingredientes: açúcar das fadas, fruta, T$ 53, CD 15).'],
  ['Bolo do Panteão', 70, 'Bolo de chocolate divino de banquetes reais. Reduz em 1 PM o custo para ativar habilidades e lançar magias (mínimo 1 PM) por um dia. (Ingredientes: açúcar das fadas, avelã de Norba, farinha, gorad, T$ 121, CD 30).']
];

const DB145_EQUIPS = [
  ['Bolsa de Ingredientes', 30, 1, 'Bolsa de couro tratada com óleos alquímicos para conservar até 20 ingredientes culinários (1 kg vazia, 11 kg cheia). Só é possível carregar uma por vez.'],
  ['Kit de Culinária', 10, 10, 'Caixa de madeira com panelas de ferro, pederneira e talheres. Sem este kit sofre penalidade de -5 em testes de Ofício (culinária).']
];

async function writeItemsPack(packRel, docs) {
  const dir = path.join(ROOT, packRel);
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const db = new ClassicLevel(dir, { valueEncoding: 'json' });
  await db.open();
  const batch = db.batch();
  for (const d of docs) {
    d.img = repairBrokenIconPath(d.img, { name: d.name, type: d.type });
    batch.put(`!items!${d._id}`, d);
  }
  await batch.write();
  await db.close();
  fs.rmSync(path.join(dir, 'LOCK'), { force: true });
}

async function writeDb177Table(packRel) {
  const dir = path.join(ROOT, packRel);
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const db = new ClassicLevel(dir, { valueEncoding: 'json' });
  await db.open();
  const batch = db.batch();
  const tid = generateId();
  const rows = [
    [1, 2, 'Kobolds, que atacam novamente (Tormenta20, p. 297)'],
    [3, 3, 'Quatro bandidos (Tormenta20, p. 275)'],
    [4, 4, 'Dois lobos (Tormenta20, p. 278)'],
    [5, 5, 'Um hobgoblin soldado em busca de um duelo (Tormenta20, p. 289)'],
    [6, 6, 'Uma jiboia (Tormenta20, p. 290)'],
    [7, 7, 'Um lobo-das-cavernas, solitário e faminto (Tormenta20, p. 278)'],
    [8, 8, 'Um ogro, aqui chamado de gigante búfalo (Tormenta20, p. 278)'],
    [9, 9, 'Uma aranha gigante (Tormenta20, p. 272)'],
    [10, 10, 'Uma turba de zumbis, que vestem trajes darash (Tormenta20, p. 285)']
  ];
  const resIds = [];
  for (const [min, max, txt] of rows) {
    const rid = generateId();
    resIds.push(rid);
    batch.put(`!tables.results!${tid}.${rid}`, {
      _id: rid,
      type: 'text',
      text: txt,
      name: txt.slice(0, 60),
      img: 'icons/svg/d20-grey.svg',
      weight: 1,
      range: [min, max],
      drawn: false,
      flags: {}
    });
  }
  const now = Date.now();
  batch.put(`!tables!${tid}`, {
    _id: tid,
    name: 'Encontros Noturnos — Pesquisadores do Campo Proibido (DB-0177)',
    img: 'icons/svg/d20-grey.svg',
    description: '<p>Tabela de encontros noturnos transcrita de <em>Dragão Brasil #177, p. 29</em> (Breves Jornadas).</p>',
    results: resIds,
    formula: '1d10',
    replacement: true,
    displayRoll: true,
    folder: null,
    sort: 0,
    ownership: { default: 0 },
    flags: { compendios: { material: 'DB-0177', pagina: 29 } },
    _stats: {
      coreVersion: '13.351',
      systemId: 'tormenta20',
      systemVersion: '1.5.015',
      createdTime: now,
      modifiedTime: now,
      lastModifiedBy: 'kL8nfmJOQTqjeU2x'
    }
  });
  await batch.write();
  await db.close();
  fs.rmSync(path.join(dir, 'LOCK'), { force: true });
}

async function main() {
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));

  // 1. DB-0145 Consumíveis (23 pratos) + Equipamentos (2)
  const dishesDocs = DB145_PRATOS.map(([name, preco, desc]) =>
    buildItem({
      name,
      type: 'consumivel',
      description: `<p>${desc}</p><p><em>Fonte: Dragão Brasil #145, pp. 41–44 (p. 22–24 PDF).</em></p>`,
      system: { preco, espacos: 0.5, tipo: 'food', subtipo: 'food', ativacao: { execucao: 'action' } }
    })
  );
  const equipsDocs = DB145_EQUIPS.map(([name, preco, espacos, desc]) =>
    buildItem({
      name,
      type: 'equipamento',
      description: `<p>${desc}</p><p><em>Fonte: Dragão Brasil #145, p. 44 (p. 24 PDF).</em></p>`,
      system: { preco, espacos }
    })
  );

  await writeItemsPack('packs/revistas/dragao-brasil/edicao-145/db-0145-consumiveis', dishesDocs);
  await writeItemsPack('packs/revistas/dragao-brasil/edicao-145/db-0145-equipamentos', equipsDocs);
  registrarPack(mod, {
    packName: 'db-0145-consumiveis',
    packPath: 'packs/revistas/dragao-brasil/edicao-145/db-0145-consumiveis',
    type: 'Item',
    folderRaiz: 'Dragão Brasil',
    folderNome: 'Edição 145',
    label: 'Consumíveis (DB-0145)'
  });
  registrarPack(mod, {
    packName: 'db-0145-equipamentos',
    packPath: 'packs/revistas/dragao-brasil/edicao-145/db-0145-equipamentos',
    type: 'Item',
    folderRaiz: 'Dragão Brasil',
    folderNome: 'Edição 145',
    label: 'Equipamentos (DB-0145)'
  });

  // 2. DB-0177 Tabelas (1d10 Encontros Noturnos)
  await writeDb177Table('packs/revistas/dragao-brasil/edicao-177/db-0177-tabelas');
  registrarPack(mod, {
    packName: 'db-0177-tabelas',
    packPath: 'packs/revistas/dragao-brasil/edicao-177/db-0177-tabelas',
    type: 'RollTable',
    folderRaiz: 'Dragão Brasil',
    folderNome: 'Edição 177',
    label: 'Tabelas (DB-0177)'
  });

  fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');

  // 3. DB-0181 Decisão de itens (só custos de fabricação/ritual/FAQ, nenhuma ficha de item avulsa)
  const dec = JSON.parse(fs.readFileSync(DECISOES_ITENS_PATH, 'utf8'));
  dec.materiais['DB-0181'] = {
    veredito: 'AUSENTE_NA_FONTE',
    prova: 'pp. 7, 37–40 e 48 citam custos de missa (T$ 25), componentes de fabricação da Distinção Arqueiro Arcano (T$ 100) e custo de construto em ficha de ameaça (T$ 35.110), sem fichas de item de loja',
    pagina: 38,
    evidencia: 'CD para fabricá-los é 25. Para fins de fabricação, o preço de componentes é T$ 100.',
    conferido_em: new Date().toISOString().slice(0, 10),
    revisado_por: 'auditoria manual SDD (DB-0181)'
  };
  fs.writeFileSync(DECISOES_ITENS_PATH, JSON.stringify(dec, null, 2) + '\n', 'utf8');

  console.log('✅ DB-0145 (23 pratos + 2 equip), DB-0177 (1 tabela 1d10) e DB-0181 (decisoes-itens) resolvidos.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
