#!/usr/bin/env node
/**
 * Adaptação da Dragão Brasil #210 (artigo *NPCs & Criaturas*, p. 68) — Tormenta20.
 *
 * Change: `2026-12-01-adaptacao-onda-1-edicoes-t20`.
 *
 * Fonte: `catalogo/materiais/DB-0210/extracao.json.gz`, página 68. Só o artigo
 * Tormenta20 é adaptado; a p. 92 da mesma edição é 3DeT Victory e fica de fora.
 *
 * Gera:
 *   packs/revistas/dragao-brasil/edicao-210/db-0210-ameacas  (2 atores)
 *   packs/revistas/dragao-brasil/edicao-210/db-0210-diarios  (1 diário, texto verbatim)
 * e registra os dois packs em `module.json`.
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const {
  buildNpcActor,
  buildCanonicalBiography,
  buildSkills,
  buildWeaponAttack,
  buildSpecialPower,
  buildJournalEntry
} = require('./create-entry');
const { lerExtracao } = require('./catalogo-intake');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'DB-0210';
const PAGINA = 68;
const FONTE = 'Dragão Brasil #210, p. 68';
const PACKS = {
  ameacas: 'packs/revistas/dragao-brasil/edicao-210/db-0210-ameacas',
  diarios: 'packs/revistas/dragao-brasil/edicao-210/db-0210-diarios'
};
const IDS = {
  capanga: 'fld210Capanga001',
  lursh: 'fld210LurshLyin1',
  diario: 'db210Ameacas0001',
  pagina: 'db210Pagina00001'
};

/* ------------------------------------------------------------------ *
 * Fonte: página 68
 * ------------------------------------------------------------------ */

function textoDaPagina() {
  const extracao = lerExtracao(path.join(ROOT, 'catalogo', 'materiais', MATERIAL));
  if (!extracao) throw new Error(`Extração ausente para ${MATERIAL}`);
  const pagina = extracao.paginas.find((p) => p.pagina === PAGINA);
  if (!pagina) throw new Error(`Página ${PAGINA} ausente na extração de ${MATERIAL}`);
  return String(pagina.texto || '');
}

/** Garante que a linha publicada existe na página — falha rápido se a fonte mudar. */
function exigirNaFonte(texto, trecho) {
  const alvo = texto.replace(/\s+/g, ' ').toLowerCase();
  const agulha = trecho.replace(/\s+/g, ' ').toLowerCase();
  if (!alvo.includes(agulha)) {
    throw new Error(`Trecho não encontrado na p. ${PAGINA} de ${MATERIAL}: "${trecho.slice(0, 80)}"`);
  }
}

/** Diário verbatim: cada linha não vazia da página vira um parágrafo; títulos em <h3>. */
function paginasDoDiario(texto) {
  const linhas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^\d{1,3}$/.test(l));
  const blocos = linhas.map((l) => {
    if (/^(NPCs & Criaturas|Capanga|Lursh-Lyin Predador)$/i.test(l)) return `<h3>${l}</h3>`;
    if (/^(For|PerÍcIas|equIPamento|corPo a corPo|ÍmPeto|frenesI)/i.test(l) || /^(For|Perícias|Equipamento|Corpo a corpo|Ímpeto|Frenesi)/i.test(l)) {
      return `<p><strong>${l}</strong></p>`;
    }
    return `<p>${l}</p>`;
  });
  return [
    {
      title: `NPCs & Criaturas (p. ${PAGINA})`,
      text: `<h2>Dragão Brasil #210 — NPCs &amp; Criaturas</h2>${blocos.join('')}`
    }
  ];
}

/* ------------------------------------------------------------------ *
 * Atores
 * ------------------------------------------------------------------ */

function buildCapanga(texto) {
  exigirNaFonte(texto, 'Capanga');
  exigirNaFonte(texto, 'Tacape +10 (1d10+5)');
  exigirNaFonte(texto, 'Defesa 13, fort +5, ref +3, von +0');
  exigirNaFonte(texto, 'Pontos De vIDa 7');

  const atributos = { for: 3, des: 1, con: 1, int: -1, sab: 0, car: -1 };
  const pericias = buildSkills(0.5, atributos, {
    inic: 3,
    perc: 2,
    fort: 5,
    refl: 3,
    vont: 0,
    luta: 10
  });

  const biography = buildCanonicalBiography({
    nome: 'Capanga',
    citacao: 'O tacape é só para começar a conversa. Se o patrão mandou cobrar, eu cobro.',
    observador:
      'Achei o sujeito encostado no beco, girando o tacape como quem conta moeda. Contratado por metade do que prometem, e cobrando o dobro de quem foge. Registro que o primeiro golpe dele é sempre o mais pesado, e que ele não sabe recuar sem antes tentar acertar.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é o capanga de aluguel comum em Arton: humanoide (humano) Médio, tacape na mão e a valentia de quem está sendo pago. Em cena, o primeiro ataque recebe <strong>Ímpeto Agressor</strong> (+1d10 no dano).',
    fonte: FONTE
  });

  return buildNpcActor({
    id: IDS.capanga,
    name: 'Capanga',
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: '',
    tesouro: 'Metade.',
    equipamento: 'Tacape.',
    atributos,
    attributes: {
      pv: { value: 7, max: 7 },
      pm: { value: 0, max: 0 },
      defesa: { value: 13, base: 12 }
    },
    resistencias: {},
    resistenciasTexto: 'Nenhuma.',
    pericias,
    items: [
      buildWeaponAttack({
        name: 'Tacape',
        dano: '1d10+5',
        tipoDano: 'impacto',
        periciaAtaque: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Tacape +10 (1d10+5).</p>',
        flavorPhrase: 'O patrão manda cobrar.',
        flavorAction: 'O tacape desce sem cerimônia'
      }),
      buildSpecialPower({
        name: 'Ímpeto Agressor',
        description:
          '<p>O capanga recebe +1d10 na rolagem de dano de seu primeiro ataque na cena.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      })
    ],
    ataquescac: 'Tacape +10 (1d10+5)',
    biography
  });
}

function buildLurshLyin(texto) {
  exigirNaFonte(texto, 'Lursh-Lyin Predador');
  exigirNaFonte(texto, 'Mordida +11 (1d6+3) e duas');
  exigirNaFonte(texto, 'Defesa 15, fort +6, ref +6, von +4');
  exigirNaFonte(texto, 'Pontos De vIDa 16');
  exigirNaFonte(texto, 'Atletismo +7, Furtividade +4');

  const atributos = { for: 3, des: 2, con: 1, int: -1, sab: 1, car: -1 };
  const pericias = buildSkills(
    1,
    atributos,
    { inic: 5, perc: 3, fort: 6, refl: 6, vont: 4, luta: 11, atle: 7, furt: 4 },
    { furt: '+9 dentro d’água' }
  );

  const biography = buildCanonicalBiography({
    nome: 'Lursh-Lyin Predador',
    citacao: 'A água é minha. Você só está de passagem pela minha fome.',
    observador:
      'Vi a água mexer onde não havia correnteza e o resto foi reflexo. Cinco dentes depois, o bicho já estava mais forte, e cada mordida que acerta deixa ele mais certeiro. Aviso de escriba: dentro d’água ele some de vista, e aí a reportagem acaba.',
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao:
      'é um monstro aquático de emboscada: Médio, corpo a corpo com mordida e duas garras, e o <strong>Frenesi Sangrento</strong> que acumula +2 em ataques e dano a cada mordida que acerta, até o fim da cena. Percepção às cegas apenas dentro d’água.',
    fonte: FONTE
  });

  return buildNpcActor({
    id: IDS.lursh,
    name: 'Lursh-Lyin Predador',
    nd: '1',
    papel: 'padrao',
    tipoMonstro: 'mon',
    raca: 'Monstro',
    tamanho: 'med',
    deslocamento: '9m (6q), natação 12m (8q)',
    sentidos: 'percepção às cegas (apenas dentro d’água), visão no escuro',
    tesouro: 'Padrão.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 16, max: 16 },
      pm: { value: 0, max: 0 },
      defesa: { value: 15, base: 13 }
    },
    resistencias: {},
    resistenciasTexto: 'Nenhuma.',
    pericias,
    items: [
      buildWeaponAttack({
        name: 'Mordida',
        dano: '1d6+3',
        tipoDano: 'perfuracao',
        periciaAtaque: 'luta',
        description: '<p><strong>Corpo a corpo:</strong> Mordida +11 (1d6+3) e duas garras +11 (1d4+3).</p>',
        flavorPhrase: 'A água se parte.',
        flavorAction: 'A mordida vem de onde a luz não chega'
      }),
      buildWeaponAttack({
        name: 'Garras',
        dano: '1d4+3',
        tipoDano: 'corte',
        periciaAtaque: 'luta',
        ataques: 2,
        description: '<p><strong>Corpo a corpo:</strong> duas garras +11 (1d4+3).</p>',
        flavorPhrase: 'Duas garras, um puxão.',
        flavorAction: 'As garras abrem caminho na água'
      }),
      buildSpecialPower({
        name: 'Frenesi Sangrento',
        description:
          '<p>Sempre que causa dano com sua mordida, o lursh-lyin recebe um bônus cumulativo de +2 em testes de ataque e rolagens de dano até o fim da cena.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      })
    ],
    ataquescac: 'Mordida +11 (1d6+3) e duas garras +11 (1d4+3)',
    biography
  });
}

/* ------------------------------------------------------------------ *
 * Escrita
 * ------------------------------------------------------------------ */

async function abrirPack(rel) {
  const dir = path.join(ROOT, rel);
  fs.mkdirSync(dir, { recursive: true });
  const db = new ClassicLevel(dir, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  return db;
}

async function gravarAtores(atores) {
  const db = await abrirPack(PACKS.ameacas);
  for (const { actorDoc, embeddedDocs } of atores) {
    actorDoc.folder = null;
    for await (const [key] of db.iterator({
      gte: `!actors.items!${actorDoc._id}.`,
      lte: `!actors.items!${actorDoc._id}.\uffff`
    })) {
      await db.del(key);
    }
    for await (const [key] of db.iterator({
      gte: `!actors.items.effects!${actorDoc._id}.`,
      lte: `!actors.items.effects!${actorDoc._id}.\uffff`
    })) {
      await db.del(key);
    }
    await db.put(`!actors!${actorDoc._id}`, actorDoc);
    for (const ed of embeddedDocs) await db.put(ed.key, ed.doc);
    console.log(`✓ ${actorDoc.name} (ND ${actorDoc.system.attributes.nd}) — ${embeddedDocs.length} subdocumentos`);
  }
  await db.close();
}

async function gravarDiario(paginas) {
  const diario = buildJournalEntry({
    name: 'Dragão Brasil #210 — NPCs & Criaturas',
    pages: paginas,
    folder: null
  });
  diario._id = IDS.diario;
  diario.ownership = { default: -1 };
  diario.pages[0]._id = IDS.pagina;
  diario.pages[0].ownership = { default: -1 };

  const db = await abrirPack(PACKS.diarios);
  await db.put(`!journal!${diario._id}`, diario);
  for (const page of diario.pages) {
    await db.put(`!journal.pages!${diario._id}.${page._id}`, page);
  }
  await db.close();
  console.log(`✓ Diário "${diario.name}" — ${diario.pages.length} página`);
}

function registrarPacks() {
  const modulePath = path.join(ROOT, 'module.json');
  const mod = JSON.parse(fs.readFileSync(modulePath, 'utf8'));
  const novos = [
    { name: 'db-0210-ameacas', label: 'Ameaças (DB-0210)', path: PACKS.ameacas, type: 'Actor', system: 'tormenta20' },
    { name: 'db-0210-diarios', label: 'Diários (DB-0210)', path: PACKS.diarios, type: 'JournalEntry', system: 'tormenta20' }
  ];
  let adicionados = 0;
  for (const novo of novos) {
    if (!mod.packs.some((p) => p.name === novo.name)) {
      mod.packs.push(novo);
      adicionados++;
    }
  }
  const ordem = (p) => p.name;
  mod.packs.sort((a, b) => (ordem(a) < ordem(b) ? -1 : ordem(a) > ordem(b) ? 1 : 0));
  fs.writeFileSync(modulePath, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  console.log(`✓ module.json — ${adicionados} pack(s) novo(s), total ${mod.packs.length}`);
}

async function main() {
  const texto = textoDaPagina();
  console.log(`Fonte ${MATERIAL} p. ${PAGINA}: ${texto.length} caracteres de texto extraído.`);

  const capanga = buildCapanga(texto);
  const lursh = buildLurshLyin(texto);
  await gravarAtores([capanga, lursh]);
  await gravarDiario(paginasDoDiario(texto));
  registrarPacks();

  console.log(`\nPacks gerados:\n  ${PACKS.ameacas}\n  ${PACKS.diarios}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Falha na adaptação de DB-0210:', err);
    process.exit(1);
  });
}

module.exports = { buildCapanga, buildLurshLyin, paginasDoDiario, IDS, PACKS };
