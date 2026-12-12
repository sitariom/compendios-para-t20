#!/usr/bin/env node
/**
 * Injetor Canônico: Tormenta 20 FAQ 1.2 (v3) — Supremo Tribunal Regreiro (PUB-FAQ-123)
 *
 * Constrói:
 * - pub-faq-123-diarios: JournalEntry com 10 páginas organizadas pelos Capítulos 1–8 + Apêndice
 *   reconstruídos integralmente das 68 páginas oficiais de Tormenta_20-faq-1.2-3.pdf.
 * - pub-faq-123-macros: Macro interativa v12–v14 de busca rápida por termo nas decisões do FAQ.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { resolverPython } = require('./lib/packs');
const { commitHierarchicalAndPurgeLegacy, VALID_STATS_AUTHOR } = require('./legacy-revalidator');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_PACKS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'faq-123');
const PDF_PATH = process.env.T20_VALIDO_PATH
  ? path.join(process.env.T20_VALIDO_PATH, 'Tormenta_20-faq-1.2-3.pdf')
  : 'C:/Users/simoe/OneDrive/Documentos/t20/T20/T20_valido/Tormenta_20-faq-1.2-3.pdf';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: VALID_STATS_AUTHOR
};

const ICON = {
  journal: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
  macro: 'systems/tormenta20/icons/itens/gerais/livro-formulas.webp'
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cleanPageLines(rawText) {
  const lines = String(rawText || '').split(/\r?\n/).map(l => l.trim());
  return lines.filter(l => {
    if (!l) return false;
    if (/^\d*Felipe Simões de Almeida/i.test(l)) return false;
    if (/^\d{1,2}$/.test(l)) return false;
    return true;
  });
}

function formatFaqSectionHtml(title, pageSlice) {
  const blocks = [`<h2>${escapeHtml(title)}</h2>`];
  for (const p of pageSlice) {
    const cleaned = cleanPageLines(p.text);
    const joined = cleaned.join(' ').replace(/\s*-\s+/g, ' ');
    // Reagrupa linhas quebradas em frases coerentes e destaca perguntas terminadas em ?
    const sentences = joined.split(/(?<=\?)\s+/);
    blocks.push(`<h3>Página ${p.page} (PDF)</h3>`);
    for (const seg of sentences) {
      const s = seg.trim();
      if (!s) continue;
      if (s.endsWith('?')) {
        blocks.push(`<p><strong>❓ ${escapeHtml(s)}</strong></p>`);
      } else {
        blocks.push(`<p>${escapeHtml(s)}</p>`);
      }
    }
  }
  return blocks.join('\n');
}

async function run() {
  console.log('================================================================================');
  console.log('📖 PROCESSANDO PUBLICAÇÃO #2 (T20_valido): TORMENTA 20 FAQ 1.2 (PUB-FAQ-123)');
  console.log('================================================================================');

  if (!fs.existsSync(PDF_PATH)) {
    throw new Error(`PDF fonte não encontrado: ${PDF_PATH}`);
  }

  const extracaoPath = path.join(ROOT_DIR, 'catalogo', 'materiais', 'PUB-FAQ-123', 'extracao.json');
  let parsedPages;
  if (fs.existsSync(extracaoPath)) {
    const ext = JSON.parse(fs.readFileSync(extracaoPath, 'utf8'));
    if (Array.isArray(ext.paginas) && ext.paginas.length === 68) {
      parsedPages = ext.paginas.map(p => ({ page: p.pagina, text: p.texto }));
    }
  }
  if (!parsedPages) {
    const stdout = execFileSync(resolverPython(), [path.join(ROOT_DIR, 'scripts', 'extract-db.py'), PDF_PATH], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024
    });
    parsedPages = JSON.parse(stdout).pages;
  }

  const SECTIONS = [
    { id: 'pubFaq123Pg01Pre', title: '1. Apresentação — Supremo Tribunal Regreiro (v1.2)', from: 1, to: 1 },
    { id: 'pubFaq123Pg02Cap', title: '2. Capítulo 1: Construção de Personagens (p. 2–30)', from: 2, to: 30 },
    { id: 'pubFaq123Pg03Cap', title: '3. Capítulo 2: Perícias e Poderes (p. 31–38)', from: 31, to: 38 },
    { id: 'pubFaq123Pg04Cap', title: '4. Capítulo 3: Equipamento (p. 39–41)', from: 39, to: 41 },
    { id: 'pubFaq123Pg05Cap', title: '5. Capítulo 4: Magia (p. 42–49)', from: 42, to: 49 },
    { id: 'pubFaq123Pg06Cap', title: '6. Capítulo 5: Jogando (p. 50–55)', from: 50, to: 55 },
    { id: 'pubFaq123Pg07Cap', title: '7. Capítulo 6: O Mestre (p. 56–57)', from: 56, to: 57 },
    { id: 'pubFaq123Pg08Cap', title: '8. Capítulo 7: Ameaças (p. 58–59)', from: 58, to: 59 },
    { id: 'pubFaq123Pg09Cap', title: '9. Capítulo 8: Recompensas (p. 60–64)', from: 60, to: 64 },
    { id: 'pubFaq123Pg10Ape', title: '10. Apêndice: Condições & Esclarecimentos Finais (p. 65–68)', from: 65, to: 68 }
  ];

  const journalId = 'pubFaq123Diario1';
  const pages = SECTIONS.map((sec, idx) => {
    const slice = parsedPages.filter(p => p.page >= sec.from && p.page <= sec.to);
    return {
      _id: sec.id,
      name: sec.title,
      type: 'text',
      sort: (idx + 1) * 100000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: formatFaqSectionHtml(sec.title, slice)
      },
      _stats: statsHeader
    };
  });

  const journalDoc = {
    _id: journalId,
    name: 'Tormenta 20 FAQ 1.2 (v3) — Dúvidas Frequentes',
    img: ICON.journal,
    folder: null,
    ownership: { default: -1 },
    pages: pages.map(p => p._id),
    _stats: statsHeader
  };

  const macroCommand = `/**
 * Buscador Rápido — Dúvidas Frequentes de Tormenta20 (FAQ 1.2 v3)
 */
const JOURNAL_UUID = "Compendium.compendios-para-t20.pub-faq-123-diarios.JournalEntry.pubFaq123Diario1";

async function buscarFaq(termoRaw) {
  const termo = String(termoRaw || "").trim().toLowerCase();
  const journal = await fromUuid(JOURNAL_UUID);
  if (!journal) return ui.notifications.error("Diário FAQ T20 1.2 não encontrado no compêndio.");
  if (!termo) return journal.sheet.render(true);

  const hits = [];
  for (const pg of journal.pages) {
    const plain = (pg.text?.content || "").replace(/<[^>]+>/g, " ");
    if (plain.toLowerCase().includes(termo)) {
      hits.push(\`<li><strong>\${pg.name}</strong></li>\`);
    }
  }
  const html = hits.length
    ? \`<p>Ocorrências para <strong>"\${termo}"</strong>:</p><ul>\${hits.join("")}</ul>\`
    : \`<p>Nenhuma ocorrência encontrada para <strong>"\${termo}"</strong>.</p>\`;
  ChatMessage.create({ content: html });
  await journal.sheet.render(true);
}

const formHtml = \`<form><div class="form-group"><label>Termo de regra / poder / magia:</label><input type="text" name="termo" placeholder="Ex.: Qareen, Golem, Foco, Furtividade"/></div></form>\`;

if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "Buscador Rápido — FAQ T20 1.2" },
    content: formHtml,
    buttons: [
      { action: "search", label: "Buscar & Abrir", default: true, callback: (ev, btn, dlg) => buscarFaq(dlg.element.querySelector('input[name="termo"]')?.value) },
      { action: "open", label: "Abrir Índice", callback: () => buscarFaq("") }
    ]
  });
} else {
  new Dialog({
    title: "Buscador Rápido — FAQ T20 1.2",
    content: formHtml,
    buttons: {
      search: { label: "Buscar & Abrir", callback: html => buscarFaq(html.find('input[name="termo"]').val()) },
      open: { label: "Abrir Índice", callback: () => buscarFaq("") }
    }
  }).render(true);
}`;

  const macroDoc = {
    _id: 'pubFaq123Macro01',
    name: 'Buscador Rápido: Dúvidas Frequentes (FAQ T20 1.2)',
    type: 'script',
    author: VALID_STATS_AUTHOR,
    img: ICON.macro,
    scope: 'global',
    command: macroCommand,
    folder: null,
    ownership: { default: 0 },
    _stats: statsHeader
  };

  await commitHierarchicalAndPurgeLegacy({
    packsToWrite: [
      {
        absPath: path.join(PUB_PACKS_DIR, 'pub-faq-123-diarios'),
        type: 'JournalEntry',
        entries: [{ root: journalDoc, subEntries: pages.map(p => ({ key: `!journal.pages!${journalId}.${p._id}`, val: p })) }]
      },
      {
        absPath: path.join(PUB_PACKS_DIR, 'pub-faq-123-macros'),
        type: 'Macro',
        entries: [{ root: macroDoc, subEntries: [] }]
      }
    ],
    legacyPurges: [],
    uuidMap: new Map()
  });

  console.log(`✓ Diário "${journalDoc.name}" salvo com ${pages.length} capítulos (68 páginas PDF).`);
  console.log(`✓ Macro "${macroDoc.name}" salva.`);
}

if (require.main === module) {
  run().catch(err => {
    console.error('❌ Falha em inject-pub-faq-123:', err);
    process.exit(1);
  });
}
