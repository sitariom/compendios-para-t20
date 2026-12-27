#!/usr/bin/env node
/**
 * Inicializador e Reconciliador Retroativo do Catálogo de Adaptações T20 → Foundry VTT
 *
 * - Inventaria 100% dos documentos dos compêndios declarados em module.json
 * - Separa claramente:
 *     (a) Edições criadas pelo agente (DB #226-#232, RT20 #25-#28) → PROCESSADO_VALIDACAO_PENDENTE (ou VALIDADO/PUBLICADO)
 *     (b) Acervo pré-existente adaptado manualmente → LEGADO_MANUAL (intacto nos 6 packs originais)
 *     (c) PDFs descobertos nas pastas de fontes ainda não processados → REGISTRADO
 * - Calcula hashes SHA-256 dos PDFs fonte e mapeia destinos hierárquicos:
 *     Publicação -> [Campanha ->] Edição -> Compêndios (por tipo e subtipo de item)
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { ClassicLevel } = require('classic-level');

const ROOT_DIR = path.resolve(__dirname, '..');
const MODULE_JSON_PATH = path.join(ROOT_DIR, 'module.json');
const CATALOGO_DIR = path.join(ROOT_DIR, 'catalogo');
const MATERIAIS_DIR = path.join(CATALOGO_DIR, 'materiais');

const SOURCE_PATHS = {
  fullgor: process.env.T20_FULLGOR_PATH || 'C:/Users/simoe/OneDrive/Documentos/t20/T20/Fullgor_dos_Deuses',
  dbEdicoes: process.env.T20_DB_EDICOES_PATH || 'C:/Users/simoe/OneDrive/Documentos/t20/T20/dragao_brasil/Edicoes_Completas',
  dbAcervo: process.env.DB_ACERVO_PATH || 'C:/Users/simoe/OneDrive/Documentos/t20/T20/DB_Acervo_Completo',
  t20Valido: process.env.T20_VALIDO_PATH || 'C:/Users/simoe/OneDrive/Documentos/t20/T20/T20_valido'
};

const DOC_TYPE_TO_PACK_SLUG = {
  Actor: () => 'ameacas',
  JournalEntry: () => 'diarios',
  RollTable: () => 'tabelas',
  Macro: () => 'macros',
  Playlist: () => 'playlists',
  Item: (docType) => {
    const map = {
      arma: 'armas',
      equipamento: 'equipamentos',
      consumivel: 'consumiveis',
      poder: 'poderes',
      magia: 'magias',
      tesouro: 'tesouros',
      classe: 'classes',
      race: 'racas',
      comodo: 'bases',
      mobilia: 'bases'
    };
    return map[docType] || 'itens';
  }
};

const SUBTYPE_LABELS = {
  ameacas: 'Ameaças',
  armas: 'Armas',
  equipamentos: 'Equipamentos',
  consumiveis: 'Consumíveis',
  poderes: 'Poderes & Parceiros',
  magias: 'Magias',
  tesouros: 'Tesouros',
  classes: 'Classes',
  racas: 'Raças',
  bases: 'Domínios & Bases',
  itens: 'Itens Diversos',
  diarios: 'Diários',
  tabelas: 'Tabelas',
  macros: 'Macros',
  playlists: 'Playlists'
};

// Materiais cujos packs não seguem `<id do material>-`: sem o alias, os documentos caem
// em `LEGADO-RAIZ` e o material perde os próprios artefatos no catálogo.
const PACK_PREFIX_ALIASES = {
  'PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS': ['pub-torre-pesadelos']
};

const EDITION_METADATA = {
  'DB-0233': { serie: 'Dragão Brasil', campanha: null, edicao: 233, titulo: 'Dragão Brasil #233', pdfMatch: /233/ },
  'DB-0226': { serie: 'Dragão Brasil', campanha: null, edicao: 226, titulo: 'Dragão Brasil #226', pdfMatch: /226/ },
  'DB-0227': { serie: 'Dragão Brasil', campanha: null, edicao: 227, titulo: 'Dragão Brasil #227', pdfMatch: /227/ },
  'DB-0228': { serie: 'Dragão Brasil', campanha: null, edicao: 228, titulo: 'Dragão Brasil #228', pdfMatch: /228/ },
  'DB-0229': { serie: 'Dragão Brasil', campanha: null, edicao: 229, titulo: 'Dragão Brasil #229', pdfMatch: /229/ },
  'DB-0230': { serie: 'Dragão Brasil', campanha: null, edicao: 230, titulo: 'Dragão Brasil #230', pdfMatch: /230/ },
  'DB-0231': { serie: 'Dragão Brasil', campanha: null, edicao: 231, titulo: 'Dragão Brasil #231', pdfMatch: /231/ },
  'DB-0232': { serie: 'Dragão Brasil', campanha: null, edicao: 232, titulo: 'Dragão Brasil #232', pdfMatch: /232/ },
  'DB-0210': { serie: 'Dragão Brasil', campanha: null, edicao: 210, titulo: 'Dragão Brasil #210', pdfMatch: /210/ },
  'DB-0211': { serie: 'Dragão Brasil', campanha: null, edicao: 211, titulo: 'Dragão Brasil #211', pdfMatch: /211/ },
  'RT20-021': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 21, titulo: 'Fúlgor dos Deuses — Edição 21', pdfMatch: /RT20-21/i },
  'RT20-022': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 22, titulo: 'Fúlgor dos Deuses — Edição 22', pdfMatch: /RT20-22/i },
  'RT20-023': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 23, titulo: 'Fúlgor dos Deuses — Edição 23', pdfMatch: /RT20-23/i },
  'RT20-024': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 24, titulo: 'Fúlgor dos Deuses — Edição 24', pdfMatch: /RT20-24/i },
  'RT20-025': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 25, titulo: 'Fúlgor dos Deuses — Edição 25', pdfMatch: /RT20-25/i },
  'RT20-026': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 26, titulo: 'Fúlgor dos Deuses — Edição 26: Forja da Vingança', pdfMatch: /RT20-26/i },
  'RT20-027': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 27, titulo: 'Fúlgor dos Deuses — Edição 27: Dia e Noite', pdfMatch: /RT20-27/i },
  'RT20-028': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 28, titulo: 'Fúlgor dos Deuses — Edição 28: Aço e Arcano', pdfMatch: /RT20-28/i },
  'RT20-029': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 29, titulo: 'Fúlgor dos Deuses — Edição 29: Dor Profunda', pdfMatch: /RT20-29/i },
  'RT20-030': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 30, titulo: 'Fúlgor dos Deuses — Edição 30: Guerra e Paz', pdfMatch: /RT20-30/i },
  'RT20-031': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 31, titulo: 'Fúlgor dos Deuses — Edição 31: Pecados do Pai', pdfMatch: /RT20-31/i },
  'RT20-032': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 32, titulo: 'Fúlgor dos Deuses — Edição 32: Como um Deus', pdfMatch: /RT20-32/i },
  'RT20-033': { serie: 'Revista Tormenta 20', campanha: 'Fúlgor dos Deuses', edicao: 33, titulo: 'Fúlgor dos Deuses — Edição 33: Visita à Memória', pdfMatch: /RT20-33/i }
};

const T20_VALIDO_CATALOG = [
  { id: 'PUB-VOZ-DAS-MARES', scriptSlug: 'voz-mares', packPrefix: 'pub-voz-mares', tipo_publicacao: 'aventura', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'A Voz das Marés', file: 'Tormenta_20_JdA_A_Voz_das_Mares.pdf' },
  { id: 'PUB-FAQ-123', scriptSlug: 'faq-123', packPrefix: 'pub-faq-123', tipo_publicacao: 'suplemento', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Tormenta 20 FAQ 1.2 (v3)', file: 'Tormenta_20-faq-1.2-3.pdf' },
  { id: 'PUB-COLECAO-ARTON-ENCARTES', scriptSlug: 'colecao-arton-encartes', packPrefix: 'pub-col-arton', tipo_publicacao: 'suplemento', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Coleção Arton — Encartes', file: 'Tormenta_20_JdA_Colecao_Arton_Encartes.pdf' },
  { id: 'PUB-GHANOR-SO-AVENTURAS', scriptSlug: 'ghanor-so-aventuras', packPrefix: 'pub-gha-av', tipo_publicacao: 'aventura', serie: 'Cenários Compatíveis (T20 JdA)', titulo: 'A Lenda de Ghanor — Só Aventuras', file: 'Tormenta_20_JdA_compativel_A-Lenda-de-Ghanor-So-aventuras.pdf' },
  { id: 'PUB-GHANOR-LIVRO-DAS-BUSCAS', scriptSlug: 'ghanor-livro-buscas', packPrefix: 'pub-gha-buscas', tipo_publicacao: 'aventura', serie: 'Cenários Compatíveis (T20 JdA)', titulo: 'A Lenda de Ghanor — O Livro das Buscas', file: 'Tormenta_20_JdA_compativel_Lenda_Ghanor_RPG_O_Livro_das_Buscas.pdf' },
  { id: 'PUB-ENCARTES-MUNDOS-DOS-DEUSES', scriptSlug: 'encartes-mundos-deuses', packPrefix: 'pub-enc-deuses', tipo_publicacao: 'suplemento', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Encartes Mundos dos Deuses', file: 'Tormenta_20_JdA_Encartes_Mundos_dos_Deuses - Digital.pdf' },
  { id: 'PUB-CORACAO-DE-RUBI', scriptSlug: 'coracao-rubi', packPrefix: 'pub-cor-rubi', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Coração de Rubi', file: 'Tormenta_20_JdA_Coracao_de_Rubi.pdf' },
  { id: 'PUB-UMA-VISITA-A-VECTORA', scriptSlug: 'uma-visita-vectora', packPrefix: 'pub-vis-vectora', tipo_publicacao: 'aventura', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Uma Visita a Vectora', file: 'Tormenta_20_JdA_Uma_visita_a_Vectora.pdf' },
  { id: 'PUB-GUIA-DE-NPCS', scriptSlug: 'guia-npcs', packPrefix: 'pub-guia-npcs', tipo_publicacao: 'suplemento', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Guia de NPCs', file: 'Tormenta_20_JdA_Guia_de_NPCs.pdf' },
  { id: 'PUB-SO-AVENTURAS-T20', scriptSlug: 'so-aventuras-t20', packPrefix: 'pub-so-av', tipo_publicacao: 'aventura', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Só Aventuras T20', file: 'Tormenta_20_JdA_So_Aventuras_T20.pdf' },
  { id: 'PUB-GUIA-DE-DEUSES-MENORES', scriptSlug: 'guia-deuses-menores', packPrefix: 'pub-deuses-men', tipo_publicacao: 'suplemento', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Guia de Deuses Menores', file: 'Tormenta_20_JdA_Guia_de_Deuses_Menores.pdf' },
  { id: 'PUB-SKYFALL-RPG', scriptSlug: 'skyfall-rpg', packPrefix: 'pub-skyfall', tipo_publicacao: 'livro', serie: 'Cenários Compatíveis (T20 JdA)', titulo: 'Skyfall RPG', file: 'Tormenta_20_JdA_compativel_Skyfall_RPG.pdf' },
  { id: 'PUB-FULLGOR-DOS-DEUSES', scriptSlug: 'fullgor-dos-deuses', packPrefix: 'pub-fullgor', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Fúlgor dos Deuses (Compilado)', file: 'Tormenta_20_JdA_Fullgor_dos_Deuses.pdf' },
  { id: 'PUB-BESTIARIO-FOLCLORE', scriptSlug: 'bestiario-folclore', packPrefix: 'pub-folclore', tipo_publicacao: 'livro', serie: 'Cenários Compatíveis (T20 JdA)', titulo: 'Bestiário do Folclore Brasileiro', file: 'Tormenta_20_JdA_compativel_Bestiario_do_folclore_brasileiro.pdf' },
  { id: 'PUB-GUERRA-ARTONIANA', scriptSlug: 'guerra-artoniana', packPrefix: 'pub-guerra-art', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Guerra Artoniana', file: 'Tormenta_20_JdA_Guerra_Artoniana.pdf' },
  { id: 'PUB-HEROIS-DE-ARTON', scriptSlug: 'herois-de-arton', packPrefix: 'pub-herois-art', tipo_publicacao: 'livro', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Heróis de Arton', file: 'Tormenta_20_JdA_Herois_de_Arton.pdf' },
  { id: 'PUB-FIM-DOS-TEMPOS-1', scriptSlug: 'fim-dos-tempos-1', packPrefix: 'pub-fdt-arco1', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Fim dos Tempos — Arco 1', file: 'Tormenta_20_JdA_Fim_dos_Tempos_Arco_1.pdf' },
  { id: 'PUB-FIM-DOS-TEMPOS-2', scriptSlug: 'fim-dos-tempos-2', packPrefix: 'pub-fdt-arco2', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Fim dos Tempos — Arco 2', file: 'Tormenta_20_JdA_Fim_dos_Tempos_Arco_2.pdf' },
  { id: 'PUB-A-LIBERTACAO-DE-VALKARIA', scriptSlug: 'libertacao-valkaria', packPrefix: 'pub-lib-valk', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'A Libertação de Valkária', file: 'Tormenta_20_JdA_A_Libertacao_de_Valkaria.pdf' },
  { id: 'PUB-GHANOR-RPG', scriptSlug: 'ghanor-rpg', packPrefix: 'pub-ghanor-rpg', tipo_publicacao: 'livro', serie: 'Cenários Compatíveis (T20 JdA)', titulo: 'A Lenda de Ghanor RPG', file: 'Tormenta_20_JdA_compativel_Lenda_Ghanor_RPG.pdf' },
  { id: 'PUB-BESTIARIO-DE-ARTON', scriptSlug: 'bestiario-de-arton', packPrefix: 'pub-best-art', tipo_publicacao: 'livro', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Bestiário de Arton', file: 'Tormenta_20_JdA_Bestiario_de_Arton.pdf' },
  { id: 'PUB-LIVRO-BASICO', scriptSlug: 'livro-basico', packPrefix: 'pub-livro-base', tipo_publicacao: 'livro', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Tormenta 20 — Livro Básico (JdA)', file: 'Tormenta_20-JdA_livro_basico.pdf' },
  { id: 'PUB-AMEACAS-DE-ARTON', scriptSlug: 'ameacas-de-arton', packPrefix: 'pub-ameacas-art', tipo_publicacao: 'livro', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Ameaças de Arton', file: 'Tormenta_20_JdA_Ameacas_de_Arton.pdf' },
  { id: 'PUB-ATLAS-DE-ARTON', scriptSlug: 'atlas-de-arton', packPrefix: 'pub-atlas-art', tipo_publicacao: 'livro', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Atlas de Arton', file: 'Tormenta_20_JdA_Atlas_de_Arton.pdf' },
  { id: 'PUB-DEUSES-DE-ARTON', scriptSlug: 'deuses-de-arton', packPrefix: 'pub-deuses-art', tipo_publicacao: 'livro', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Deuses de Arton', file: 'Tormenta_20_JdA_Deuses_de_Arton.pdf' },
  { id: 'PUB-DUELO-DE-DRAGOES', scriptSlug: 'duelo-de-dragoes', packPrefix: 'pub-duelo-drag', tipo_publicacao: 'campanha', serie: 'Tormenta 20 — Livros & Aventuras', titulo: 'Duelo de Dragões', file: 'Tormenta_20_JdA_Duelo_De_Dragoes.pdf' }
];

// O prefixo de pack declarado no próprio catálogo é a fonte da verdade do nome: `PUB-LIVRO-BASICO`
// mora em `pub-livro-base-*` e `PUB-AMEACAS-DE-ARTON` em `pub-ameacas-art-*`. Sem esta derivação,
// quem resolve pack pelo id não enxerga o conteúdo — e o veredito `CRIADO` nunca aparece, mesmo com
// os documentos gravados.
for (const def of T20_VALIDO_CATALOG) {
  const prefixo = String(def.packPrefix || '');
  if (!prefixo || prefixo === String(def.id).toLowerCase()) continue;
  const atuais = PACK_PREFIX_ALIASES[def.id] || [];
  if (!atuais.includes(prefixo)) PACK_PREFIX_ALIASES[def.id] = [...atuais, prefixo];
}

// Entidades de DB #226 e RT20 #25 criadas antes da padronização por prefixo de ID
const EXPLICIT_EDITION_IDS = {
  YuNalZOnONBoAq70: 'DB-0226', // Regras de Reputação (DB #226)
  '6jcy63pS6TLhCoHm': 'DB-0227', // Lynel (DB #227)
  // RT20 #25 (Ameaças verificadas em RT20-25.pdf)
  hJWJERQhdJSwwE5v: 'RT20-025', // Ceret'th
  '5lj7QlBvNNhd03Ry': 'RT20-025', // Proles de Ceret'th
  Qm2GKboNZbhXMrkY: 'RT20-025', // Irina Volensk
  wGoHaVQwuoTdWBgJ: 'RT20-025', // Kaellarem
  KoWiaB4rP0QCPlIw: 'RT20-025', // Selisse, a Voz de Ferro
  B7UeiV8dWSz76owQ: 'RT20-025', // Thorgan Punho de Bronze
  '8Q9cEOfUCYBbfipI': 'RT20-025'  // Golem de Tharun-Kel
};

function slugify(str) {
  return String(str || 'outros')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'outros';
}

function sha256File(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.allocUnsafe(65536);
  try {
    let bytesRead = fs.readSync(fd, buf, 0, buf.length, null);
    while (bytesRead > 0) {
      hash.update(buf.subarray(0, bytesRead));
      bytesRead = fs.readSync(fd, buf, 0, buf.length, null);
    }
  } finally {
    fs.closeSync(fd);
  }
  return `sha256:${hash.digest('hex')}`;
}

// `--dry-run`: reconcilia tudo em memória e NÃO escreve nada (nem em `catalogo/`,
// nem em `catalogo/materiais/<ID>/`) — usado para provar que o init não regride campos.
const DRY_RUN = process.argv.includes('--dry-run');
const arquivosNaoEscritos = [];

function escrever(destino, dados) {
  if (DRY_RUN) {
    arquivosNaoEscritos.push(destino);
    return;
  }
  fs.writeFileSync(destino, dados);
}

/**
 * Merge de reconciliação: o material anterior (`prev`) é a base e apenas os
 * campos efetivamente recalculados por esta execução sobrescrevem.
 *
 * Sem isso, o init reescrevia a entrada a partir de uma whitelist e apagava
 * qualquer campo gravado por outro passo — foi assim que `sistema_era`
 * (gravado pelo `catalogo-intake`) desaparecia do `catalogo.json` no init seguinte.
 */
function preservarCamposDesconhecidos(prev, novo) {
  if (!prev) return novo;
  const saida = { ...novo };
  for (const [campo, valor] of Object.entries(prev)) {
    if (!(campo in saida)) saida[campo] = valor;
  }
  return saida;
}

function collectScriptIdMap() {
  const map = new Map(Object.entries(EXPLICIT_EDITION_IDS));
  const scriptsDir = __dirname;
  const files = fs.readdirSync(scriptsDir).filter(f => /^(inject|rebuild|validate)-(db|fullgor|pub-)/.test(f));

  const scriptPriority = (name) => {
    if (name.startsWith('inject-')) return 0;
    if (name.startsWith('rebuild-')) return 1;
    return 2;
  };
  files.sort((a, b) => scriptPriority(a) - scriptPriority(b) || a.localeCompare(b));

  for (const file of files) {
    let matId = null;
    const dbMatch = file.match(/db(22[6-9]|23[0-9])/i);
    const flMatch = file.match(/fullgor(2[5-9]|3[0-9])/i);
    if (dbMatch) matId = `DB-0${dbMatch[1]}`;
    else if (flMatch) matId = `RT20-0${flMatch[1]}`;
    else {
      const pubEntry = T20_VALIDO_CATALOG.find(p => file.includes(`pub-${p.scriptSlug}`));
      if (pubEntry) matId = pubEntry.id;
    }
    if (!matId) continue;

    const txt = fs.readFileSync(path.join(scriptsDir, file), 'utf8');
    for (const m of txt.matchAll(/['"]([a-zA-Z0-9]{16})['"]/g)) {
      const id = m[1];
      if (!map.has(id)) map.set(id, matId);
    }
  }
  return map;
}

function resolveTargetPack(materialId, docCategory, itemSubType) {
  const pubMeta = T20_VALIDO_CATALOG.find(p => p.id === materialId);
  const prefix = pubMeta ? pubMeta.packPrefix : materialId.toLowerCase(); // ex.: db-0231, rt20-028, pub-voz-mares
  const slugFn = DOC_TYPE_TO_PACK_SLUG[docCategory];
  const suffix = slugFn ? slugFn(itemSubType) : 'docs';
  return `${prefix}-${suffix}`;
}

function collectPdfsRecursive(dir, results = []) {
  if (!dir || !fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectPdfsRecursive(full, results);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
      results.push(full);
    }
  }
  return results;
}

function discoverPdfFiles() {
  const byId = new Map();

  if (fs.existsSync(SOURCE_PATHS.fullgor)) {
    for (const full of collectPdfsRecursive(SOURCE_PATHS.fullgor)) {
      const f = path.basename(full);
      let edNum = null;
      const m1 = f.match(/RT20-(\d+)/i) || f.match(/#(\d+)/);
      if (m1) edNum = parseInt(m1[1], 10);
      const id = edNum ? `RT20-${String(edNum).padStart(3, '0')}` : `MAT-${slugify(f)}`;
      if (!byId.has(id)) {
        byId.set(id, {
          id,
          serie: 'Revista Tormenta 20',
          campanha: 'Fúlgor dos Deuses',
          edicao: edNum,
          titulo: `Fúlgor dos Deuses — Edição ${edNum || f}`,
          arquivo: full
        });
      }
    }
  }

  for (const dbDir of [SOURCE_PATHS.dbEdicoes, SOURCE_PATHS.dbAcervo]) {
    if (!dbDir || !fs.existsSync(dbDir)) continue;
    for (const full of collectPdfsRecursive(dbDir)) {
      const f = path.basename(full);
      // Prioriza revistas principais da Dragão Brasil (ex: DB-227.pdf, Dragao_Brasil_231.pdf, DB226.pdf)
      const m = f.match(/(?:^|[^0-9])(\d{3})(?:[^0-9]|$)/);
      const edNum = m ? parseInt(m[1], 10) : null;
      const isMainDb = /dragao|db[-_ ]?\d{3}/i.test(f);
      const id = (edNum && isMainDb) ? `DB-${String(edNum).padStart(4, '0')}` : `MAT-${slugify(f)}`;
      if (!byId.has(id)) {
        byId.set(id, {
          id,
          serie: isMainDb ? 'Dragão Brasil' : 'Acervo Tormenta20',
          campanha: null,
          edicao: isMainDb ? edNum : null,
          titulo: (edNum && isMainDb) ? `Dragão Brasil #${edNum}` : f.replace(/\.pdf$/i, ''),
          arquivo: full
        });
      }
    }
  }

  if (SOURCE_PATHS.t20Valido && fs.existsSync(SOURCE_PATHS.t20Valido)) {
    const pubByFile = new Map(T20_VALIDO_CATALOG.map(p => [p.file.toLowerCase(), p]));
    for (const full of collectPdfsRecursive(SOURCE_PATHS.t20Valido)) {
      const f = path.basename(full);
      const known = pubByFile.get(f.toLowerCase());
      const id = known ? known.id : `PUB-${slugify(f.replace(/\.pdf$/i, '')).toUpperCase()}`;
      if (!byId.has(id)) {
        byId.set(id, {
          id,
          serie: known ? known.serie : 'Tormenta 20 — Livros & Aventuras',
          campanha: null,
          edicao: null,
          tipo_publicacao: known ? known.tipo_publicacao : 'livro',
          titulo: known ? known.titulo : f.replace(/\.pdf$/i, ''),
          arquivo: full
        });
      }
    }
  }

  return [...byId.values()];
}

async function scanAllPacks() {
  const mod = JSON.parse(fs.readFileSync(MODULE_JSON_PATH, 'utf8'));
  const docs = [];
  for (const packDef of mod.packs) {
    const packPath = path.join(ROOT_DIR, packDef.path);
    if (!fs.existsSync(packPath)) continue;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cat-init-'));
    let db = null;
    const folders = {};
    const rawDocs = [];
    const embeddedByParent = new Map();
    try {
      fs.cpSync(packPath, tmpDir, { recursive: true, filter: (src) => path.basename(src) !== 'LOCK' });
      db = new ClassicLevel(tmpDir, { valueEncoding: 'json' });
      await db.open();
      for await (const [k, v] of db.iterator()) {
        if (k.startsWith('!folders!')) {
          folders[v._id] = v;
        } else if (k.startsWith('!actors.items!')) {
          const parent = k.split('!')[2].split('.')[0];
          const stats = embeddedByParent.get(parent) || { total: 0, magias: 0 };
          stats.total++;
          if (v.type === 'magia') stats.magias++;
          embeddedByParent.set(parent, stats);
        } else if (/^![a-z]+![^.!]+$/.test(k)) {
          rawDocs.push(v);
        }
      }
    } finally {
      if (db) await db.close().catch(() => {});
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    for (const v of rawDocs) {
      let cur = v.folder;
      const chain = [];
      const seen = new Set();
      while (cur && folders[cur] && !seen.has(cur)) {
        seen.add(cur);
        chain.unshift(folders[cur].name);
        cur = folders[cur].folder;
      }
      docs.push({
        _id: v._id,
        name: v.name,
        documentType: packDef.type,
        subtype: v.type || 'doc',
        pack: packDef.name,
        packPath: packDef.path,
        packLabel: packDef.label,
        folderPath: chain.join(' / ') || '(raiz)',
        topFolder: chain[0] || '(raiz)',
        uuid: `Compendium.compendios-para-t20.${packDef.name}.${packDef.type}.${v._id}`,
        sourceField: v.system?.detalhes?.source || v.system?.source || '',
        itensEmbutidos: embeddedByParent.get(v._id)?.total || 0,
        magiasEmbutidas: embeddedByParent.get(v._id)?.magias || 0
      });
    }
  }
  return docs;
}

function ensureMaterialSkeleton(material, artifacts) {
  if (DRY_RUN) return; // dry-run não cria/atualiza `catalogo/materiais/<ID>/`
  const dir = path.join(MATERIAIS_DIR, material.id);
  fs.mkdirSync(dir, { recursive: true });

  const extracaoPath = path.join(dir, 'extracao.json');
  const mapaPath = path.join(dir, 'mapa_pdf_artefatos.json');
  const validacaoPath = path.join(dir, 'validacao.md');
  const pendenciasPath = path.join(dir, 'pendencias.md');

  if (!fs.existsSync(extracaoPath)) {
    fs.writeFileSync(
      extracaoPath,
      JSON.stringify(
        {
          material_id: material.id,
          titulo: material.titulo,
          serie: material.serie,
          campanha: material.campanha,
          edicao: material.edicao,
          arquivo_fonte: material.arquivo_fonte || null,
          hash_fonte: material.hash_fonte || null,
          status_extracao: material.origem_tipo === 'CRIADO_AGENTE' ? 'INDEXADO_DE_SCRIPTS_E_PACKS' : 'PENDENTE',
          nota: 'Preencher extração página-a-página do PDF antes da auditoria cega (Prompt Mestre v2 §6/§8.4).',
          paginas: []
        },
        null,
        2
      )
    );
  }

  if (!fs.existsSync(mapaPath)) {
    fs.writeFileSync(
      mapaPath,
      JSON.stringify(
        {
          material_id: material.id,
          cobertura_pdf: material.cobertura_pdf || '0%',
          artefatos: artifacts.map(a => ({
            artefato_id: a.id,
            nome: a.nome,
            tipo: a.tipo,
            subtipo: a.subtipo,
            uuid_atual: a.uuid,
            pack_destino_hierarquico: a.pack_destino_hierarquico,
            campos_mapeados: [],
            status: a.status
          }))
        },
        null,
        2
      )
    );
  }

  if (!fs.existsSync(validacaoPath)) {
    const lines = [
      `# Validação — ${material.titulo} (${material.id})`,
      '',
      `- **Status:** \`${material.status}\``,
      `- **Origem:** \`${material.origem_tipo}\``,
      `- **Hash Fonte:** \`${material.hash_fonte || 'N/A'}\``,
      `- **Total de Artefatos:** ${artifacts.length}`,
      `- **Auditoria Cega (2ª Passagem):** \`${material.auditoria_cega}\``,
      `- **Validação Playwright (Foundry Live):** \`${material.playwright_status}\``,
      '',
      '## Artefatos Registrados',
      '| ID | Nome | Tipo | Subtipo | Pack Atual | Destino Hierárquico | Status |',
      '|---|---|---|---|---|---|---|',
      ...artifacts.map(
        a => `| \`${a.id}\` | ${a.nome.replace(/\|/g, '/')} | ${a.tipo} | ${a.subtipo} | \`${a.pack_atual}\` | \`${a.pack_destino_hierarquico || '-'}\` | \`${a.status}\` |`
      ),
      ''
    ];
    fs.writeFileSync(validacaoPath, lines.join('\n'));
  }

  if (!fs.existsSync(pendenciasPath)) {
    const pendLines = [
      `# Pendências — ${material.titulo} (${material.id})`,
      '',
      ...(material.status === 'PROCESSADO_VALIDACAO_PENDENTE'
        ? [
            '- [ ] Executar auditoria cega de 2ª passagem campo-a-campo com `extracao.json` + `mapa_pdf_artefatos.json` (100%).',
            '- [ ] Executar migração hierárquica (`npm run catalogo:migrate:apply`) quando autorizada.',
            '- [ ] Executar validação Playwright em mundo real do Foundry VTT (`npm run validate:playwright -- --material ' + material.id + '`).'
          ]
        : ['- [ ] Material legado/não processado aguardando inclusão em lote futuro.']),
      ''
    ];
    fs.writeFileSync(pendenciasPath, pendLines.join('\n'));
  }
}

async function main() {
  if (!DRY_RUN) fs.mkdirSync(MATERIAIS_DIR, { recursive: true });

  const idToEdition = collectScriptIdMap();
  const pdfFiles = discoverPdfFiles();
  const pdfById = new Map(pdfFiles.map(p => [p.id, p]));
  // `--dry-run` não abre LevelDB: abrir um pack grava LOG/MANIFEST dentro de `packs/`
  // (comprovado) e o init não pode tocar em `packs/`. O legado é herdado do catálogo anterior.
  const allDocs = DRY_RUN ? [] : await scanAllPacks();

  const existingCatalogoPath = path.join(CATALOGO_DIR, 'catalogo.json');
  let existingCatalogo = { materiais: {} };
  if (fs.existsSync(existingCatalogoPath)) {
    try {
      existingCatalogo = JSON.parse(fs.readFileSync(existingCatalogoPath, 'utf8'));
    } catch {
      existingCatalogo = { materiais: {} };
    }
  }

  const materiaisMap = new Map();
  const artefatosList = [];
  const now = new Date().toISOString();

  if (DRY_RUN) {
    // Sem varredura de packs, o acervo legado (que só existe por causa dos docs dos packs)
    // é herdado do catálogo anterior para que o resumo continue comparável.
    for (const [id, prevMat] of Object.entries(existingCatalogo.materiais || {})) {
      if (prevMat && prevMat.origem_tipo === 'LEGADO_MANUAL') materiaisMap.set(id, { ...prevMat });
    }
  }

  // 1. Registrar todas as edições e publicações criadas/processadas pelo agente que possuem pack no disco
  const activePublications = new Map();

  // Materiais processados pelo `scripts/digest-runner.js` (revistas e livros em lote): o
  // relatório de digesto é a prova de que o agente gerou compêndio a partir da fonte.
  const digestConcluidos = new Set();
  // Digesto concluído sem nenhum artigo Tormenta20 (revista de outro sistema): estado
  // terminal, para o material não ficar eternamente em `EM_DIGESTAO`.
  const digestVazios = new Set();
  const DIR_DIGESTO = path.join(CATALOGO_DIR, 'materiais');
  if (fs.existsSync(DIR_DIGESTO)) {
    for (const dir of fs.readdirSync(DIR_DIGESTO, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      const rel = path.join(DIR_DIGESTO, dir.name, 'digest-report.json');
      if (!fs.existsSync(rel)) continue;
      try {
        const r = JSON.parse(fs.readFileSync(rel, 'utf8'));
        if ((r.diarios || 0) > 0) digestConcluidos.add(dir.name);
        else if (r.concluido) digestVazios.add(dir.name);
      } catch {}
    }
  }
  // Todo pack hierárquico db-* / rt20-* já existente no module.json garante vínculo ao material
  // correspondente (ex.: db-0141-tabelas -> DB-0141), impedindo queda em LEGADO-RAIZ.
  let modPacksForDiscovery = [];
  try {
    modPacksForDiscovery = JSON.parse(fs.readFileSync(MODULE_JSON_PATH, 'utf8')).packs || [];
  } catch {}
  const activePackNames = new Set(modPacksForDiscovery.map((p) => String(p?.name || '')));
  const prefixesForMaterial = (matId, explicitPrefix) => {
    const pubMeta = T20_VALIDO_CATALOG.find(p => p.id === matId);
    const out = new Set([`${explicitPrefix || (pubMeta ? pubMeta.packPrefix : matId.toLowerCase())}-`]);
    for (const alt of PACK_PREFIX_ALIASES[matId] || []) out.add(`${alt}-`);
    return [...out];
  };
  const hasPackOnDisk = (matId, explicitPrefix) => {
    const prefixes = prefixesForMaterial(matId, explicitPrefix);
    return hasActivePackForMaterial(activePackNames, prefixes);
  };
  const LEGACY_ROOT_NAMES_INIT = new Set(['Ameacas_T20', 'Itens_T20', 'Macros_T20', 'Tabelas_T20', 'Diarios_T20', 'Playlist_T20']);
  const idsInLegacyRoots = new Set();
  for (const d of allDocs) {
    if (LEGACY_ROOT_NAMES_INIT.has(d.pack)) {
      const mId = idToEdition.get(d._id);
      if (mId) idsInLegacyRoots.add(mId);
    }
  }

  for (const [matId, meta] of Object.entries(EDITION_METADATA)) {
    if (hasPackOnDisk(matId) || idsInLegacyRoots.has(matId)) {
      activePublications.set(matId, meta);
    }
  }

  // Materiais com prefixo de pack próprio (alias): o pack não segue `<id do material>-`,
  // então o vínculo precisa ser declarado. Sem isso os docs caem em `LEGADO-RAIZ`.
  for (const [matId, prefixos] of Object.entries(PACK_PREFIX_ALIASES)) {
    if (activePublications.has(matId)) continue;
    const prev = existingCatalogo.materiais?.[matId];
    if (!prev) continue;
    if (!hasPackOnDisk(matId, prefixos[0]) && !idsInLegacyRoots.has(matId)) continue;
    activePublications.set(matId, {
      serie: prev.serie,
      campanha: prev.campanha || null,
      edicao: prev.edicao || null,
      tipo_publicacao: prev.tipo_publicacao || 'livro',
      titulo: prev.titulo,
      packPrefix: prefixos[0]
    });
  }

  // Material já criado por script de injeção (`CRIADO_AGENTE`) segue sendo do agente se ainda
  // possuir pack no module.json ou documento em pack raiz — após o reset v3.0.0, materiais sem
  // pack no disco retornam à fila (`REGISTRADO`) em vez de permanecerem falsamente pendentes.
  for (const [id, prev] of Object.entries(existingCatalogo.materiais || {})) {
    const preservado = ['CRIADO_AGENTE', 'LEGADO_REORGANIZADO'].includes(prev?.origem_tipo);
    if (!preservado || activePublications.has(id)) continue;
    if (!hasPackOnDisk(id) && !idsInLegacyRoots.has(id)) continue;
    activePublications.set(id, {
      serie: prev.serie,
      campanha: prev.campanha || null,
      edicao: prev.edicao || null,
      tipo_publicacao: prev.tipo_publicacao || 'livro',
      titulo: prev.titulo,
      packPrefix: id.toLowerCase()
    });
  }

  for (const matId of digestConcluidos) {
    if (activePublications.has(matId)) continue;
    const prev = existingCatalogo.materiais?.[matId];
    if (!prev) continue;
    if (!hasPackOnDisk(matId) && !idsInLegacyRoots.has(matId)) continue;
    activePublications.set(matId, {
      serie: prev.serie,
      campanha: prev.campanha || null,
      edicao: prev.edicao || null,
      tipo_publicacao: prev.tipo_publicacao || 'revista',
      titulo: prev.titulo,
      packPrefix: matId.toLowerCase()
    });
  }

  for (const pub of T20_VALIDO_CATALOG) {
    const injectScriptPath = path.join(__dirname, `inject-pub-${pub.scriptSlug}.js`);
    const prevMat = existingCatalogo.materiais?.[pub.id];
    const alreadyProcessed =
      hasPackOnDisk(pub.id, pub.packPrefix) ||
      idsInLegacyRoots.has(pub.id) ||
      (fs.existsSync(injectScriptPath) && hasPackOnDisk(pub.id, pub.packPrefix)) ||
      (prevMat?.origem_tipo === 'CRIADO_AGENTE' && hasPackOnDisk(pub.id, pub.packPrefix));
    if (alreadyProcessed) {
      activePublications.set(pub.id, {
        serie: pub.serie,
        campanha: null,
        edicao: null,
        tipo_publicacao: pub.tipo_publicacao,
        titulo: pub.titulo,
        packPrefix: pub.packPrefix
      });
    }
  }
  for (const matId of discoverMaterialIdsFromModulePacks(modPacksForDiscovery)) {
    if (activePublications.has(matId)) continue;
    const prev = existingCatalogo.materiais?.[matId];
    const pdf = pdfById.get(matId);
    if (!prev && !pdf) continue;
    activePublications.set(matId, {
      serie: prev?.serie || pdf?.serie || (matId.startsWith('RT20-') ? 'Revista Tormenta 20' : 'Dragão Brasil'),
      campanha: prev?.campanha ?? pdf?.campanha ?? null,
      edicao: prev?.edicao ?? pdf?.edicao ?? null,
      tipo_publicacao: prev?.tipo_publicacao || pdf?.tipo_publicacao || 'revista',
      titulo: prev?.titulo || pdf?.titulo || matId,
      packPrefix: matId.toLowerCase()
    });
  }

  for (const [matId, meta] of activePublications.entries()) {
    const pdf = pdfById.get(matId);
    const hash = pdf ? sha256File(pdf.arquivo) : null;
    const prev = existingCatalogo.materiais?.[matId];
    const hashChanged = prev?.hash_fonte && hash && prev.hash_fonte !== hash;

    let initialStatus = 'PROCESSADO_VALIDACAO_PENDENTE';
    if (hashChanged) initialStatus = 'DESATUALIZADO';
    // Digesto concluído sem conteúdo T20 é estado terminal — inclusive para material que já
    // estava publicado com uma versão anterior, mais permissiva, do gate de era.
    else if (digestVazios.has(matId)) initialStatus = 'SEM_CONTEUDO_T20';
    else if (
      digestConcluidos.has(matId) &&
      ['EM_DIGESTAO', 'REGISTRADO', 'SEM_CONTEUDO_T20'].includes(prev?.status)
    )
      // Digesto concluído COM diários promove material que estava esperando ou marcado como sem
      // conteúdo: foi o caso de RT20 #1–#4 e #15, que ganharam diários quando a era passou a ser
      // decidida pela série, mas seguiam travadas em `SEM_CONTEUDO_T20`.
      initialStatus = 'PROCESSADO_VALIDACAO_PENDENTE';
    else if (prev?.status && prev.status !== 'REGISTRADO') initialStatus = prev.status;

    const v3ReportPath = path.join(MATERIAIS_DIR, matId, 'playwright-evidencias', 'v3-full-report.json');
    let v3Report = null;
    if (fs.existsSync(v3ReportPath)) {
      try { v3Report = JSON.parse(fs.readFileSync(v3ReportPath, 'utf8')); } catch {}
    }
    const v3Pass = isPassingV3PlaywrightReport(v3Report);

    materiaisMap.set(matId, preservarCamposDesconhecidos(prev, {
      id: matId,
      titulo: meta.titulo,
      serie: meta.serie,
      campanha: meta.campanha,
      edicao: meta.edicao,
      tipo_publicacao: meta.tipo_publicacao || 'revista',
      origem_tipo: 'CRIADO_AGENTE',
      hierarquia: meta.campanha
        ? [meta.serie, meta.campanha, `Edição ${meta.edicao}`]
        : (meta.edicao ? [meta.serie, `Edição ${meta.edicao}`] : [meta.serie, meta.titulo]),
      arquivo_fonte: pdf ? pdf.arquivo : (prev?.arquivo_fonte || null),
      hash_fonte: hash || prev?.hash_fonte || null,
      status: v3Pass && !hashChanged ? 'PUBLICADO' : initialStatus,
      auditoria_cega: v3Pass ? 'CONCLUIDA' : (prev?.auditoria_cega || 'PENDENTE'),
      playwright_status: v3Pass ? 'APROVADO' : (prev?.playwright_status || 'PENDENTE'),
      ...(v3Pass && v3Report?.moduleVersion ? { playwright_versao: v3Report.moduleVersion } : {}),
      cobertura_pdf: v3Pass ? '100%' : (prev?.cobertura_pdf || 'PENDENTE_MAPA'),
      iteracoes_loop: prev?.iteracoes_loop || 0,
      ...(prev?.cobertura_extracao ? { cobertura_extracao: prev.cobertura_extracao } : {}),
      ...(prev?.contagem_candidatos ? { contagem_candidatos: prev.contagem_candidatos } : {}),
      atualizado_em: now
    }));
  }

  // Mapa rápido pack hierárquico -> material_id (prioritário para evitar falso vínculo por citação em scripts)
  const packPrefixToMatId = new Map();
  for (const matId of activePublications.keys()) {
    const pubMeta = T20_VALIDO_CATALOG.find(p => p.id === matId);
    const prefixos = new Set([pubMeta ? `${pubMeta.packPrefix}-` : `${matId.toLowerCase()}-`]);
    for (const alt of PACK_PREFIX_ALIASES[matId] || []) prefixos.add(`${alt}-`);
    for (const pfx of prefixos) packPrefixToMatId.set(pfx, matId);
  }
  // Prefixo mais longo primeiro: `pub-torre-pesadelos-` não pode perder para um prefixo curto.
  const prefixosOrdenados = [...packPrefixToMatId.entries()].sort((a, b) => b[0].length - a[0].length);
  const LEGACY_ROOT_NAMES = new Set(['Ameacas_T20', 'Itens_T20', 'Macros_T20', 'Tabelas_T20', 'Diarios_T20', 'Playlist_T20']);

  // 2. Classificar todos os documentos reais em packs/
  for (const doc of allDocs) {
    let matId = null;
    if (!LEGACY_ROOT_NAMES.has(doc.pack)) {
      for (const [pfx, mId] of prefixosOrdenados) {
        if (doc.pack.startsWith(pfx)) {
          matId = mId;
          break;
        }
      }
    }
    if (!matId && LEGACY_ROOT_NAMES.has(doc.pack)) {
      matId = idToEdition.get(doc._id) || null;
    }
    let isAgentCreated = Boolean(matId);

    // Se está na pasta Fullgor dos Deuses e não foi atribuído a 25..28, pertence ao legado RT20 #21-#24
    if (!matId && doc.topFolder === 'Fullgor dos Deuses') {
      matId = 'LEGADO-RT20-FULLGOR-PRE25';
    }

    // Acervo legado reorganizado por publicação (v2.7.23): o pack vive em
    // `packs/legado/<material>/<material>-{ameacas,itens}` e o documento perdeu a pasta
    // (`folder: null`). Sem esta regra o init colapsa 4.560 documentos em `LEGADO-(raiz)` e
    // apaga 49 materiais do catálogo.
    if (!matId) {
      const caminhoPack = String(doc.packPath || '').split(String.fromCharCode(92)).join('/');
      const doLegado = caminhoPack.startsWith('packs/legado/') ? caminhoPack.split('/')[2] : null;
      if (doLegado) matId = doLegado.toUpperCase();
    }

    if (!matId) {
      const slug = slugify(doc.topFolder);
      matId = `LEGADO-${slug.toUpperCase()}`;
    }

    if (!materiaisMap.has(matId)) {
      const isFulgorLegacy = matId === 'LEGADO-RT20-FULLGOR-PRE25';
      materiaisMap.set(matId, preservarCamposDesconhecidos(existingCatalogo.materiais?.[matId], {
        id: matId,
        titulo: isFulgorLegacy
          ? 'Revista Tormenta 20 — Fúlgor dos Deuses (#21–#24 Legado Manual)'
          : `Legado Manual — ${doc.topFolder}`,
        serie: isFulgorLegacy ? 'Revista Tormenta 20' : doc.topFolder,
        campanha: isFulgorLegacy ? 'Fúlgor dos Deuses' : null,
        edicao: null,
        tipo_publicacao: isFulgorLegacy ? 'revista' : 'legado_manual',
        origem_tipo: 'LEGADO_MANUAL',
        hierarquia: isFulgorLegacy
          ? ['Revista Tormenta 20', 'Fúlgor dos Deuses', 'Legado (#21–#24)']
          : ['Acervo Geral / Legado (Pré-Catálogo)', doc.topFolder],
        arquivo_fonte: null,
        hash_fonte: null,
        status: 'LEGADO_MANUAL',
        auditoria_cega: 'NAO_APLICAVEL_LEGADO',
        playwright_status: 'NAO_APLICAVEL_LEGADO',
        cobertura_pdf: 'N/A (Legado Manual)',
        iteracoes_loop: 0,
        atualizado_em: now
      }));
    }

    const mat = materiaisMap.get(matId);
    const tipoLower = doc.documentType.toLowerCase();
    const artId = `${tipoLower}:${matId.toLowerCase()}:${doc._id}`;
    const targetPack = isAgentCreated ? resolveTargetPack(matId, doc.documentType, doc.subtype) : doc.pack;

    artefatosList.push({
      id: artId,
      _id: doc._id,
      nome: doc.name,
      tipo: doc.documentType,
      subtipo: doc.subtype,
      subtipo_label: SUBTYPE_LABELS[DOC_TYPE_TO_PACK_SLUG[doc.documentType]?.(doc.subtype)] || doc.subtype,
      material_id: matId,
      origem_tipo: isAgentCreated ? 'CRIADO_AGENTE' : 'LEGADO_MANUAL',
      pack_atual: doc.pack,
      pasta_atual: doc.folderPath,
      pack_destino_hierarquico: targetPack,
      uuid: doc.uuid,
      uuid_destino_hierarquico: `Compendium.compendios-para-t20.${targetPack}.${doc.documentType}.${doc._id}`,
      status: isAgentCreated
        ? (['PUBLICADO', 'VALIDADO'].includes(mat.status) ? mat.status : 'PROCESSADO_VALIDACAO_PENDENTE')
        : 'LEGADO_MANUAL',
      iteracoes_loop: 0,
      divergencias_abertas: 0,
      auditoria_cega: mat.auditoria_cega,
      atualizado_em: now
    });
  }

  // 3. Registrar PDFs ainda não processados descobertos nas fontes
  // (Evita baixar arquivos cloud-only do OneDrive durante o init; hash SHA-256 completo é calculado ao processar ou com --hash-all)
  const hashAll = process.argv.includes('--hash-all');
  for (const pdf of pdfFiles) {
    if (materiaisMap.has(pdf.id)) continue;
    // Preserva o estado de intake (EM_DIGESTAO e derivados) já registrado pelo
    // `scripts/catalogo-intake.js` — mas se o material era CRIADO_AGENTE e perdeu todos os
    // packs (ex.: reset v3.0.0), volta limpo para `REGISTRADO` na fila de reconstrução.
    const prevIntake = existingCatalogo.materiais?.[pdf.id];
    const resetFromAgent = prevIntake?.origem_tipo === 'CRIADO_AGENTE';
    let statInfo = null;
    try {
      const st = fs.statSync(pdf.arquivo);
      statInfo = mergePdfStat(prevIntake, st);
    } catch {
      statInfo = mergePdfStat(prevIntake, null);
    }
    const hash = hashAll ? sha256File(pdf.arquivo) : null;
    materiaisMap.set(pdf.id, preservarCamposDesconhecidos(prevIntake, {
      id: pdf.id,
      titulo: pdf.titulo,
      serie: pdf.serie,
      campanha: pdf.campanha,
      edicao: pdf.edicao,
      tipo_publicacao: pdf.tipo_publicacao || 'revista',
      origem_tipo: 'FONTE_DESCOBERTA',
      hierarquia: pdf.campanha
        ? [pdf.serie, pdf.campanha, `Edição ${pdf.edicao}`]
        : [pdf.serie, pdf.edicao ? `Edição ${pdf.edicao}` : pdf.titulo],
      arquivo_fonte: pdf.arquivo,
      ...(statInfo || {}),
      hash_fonte: hash || prevIntake?.hash_fonte || null,
      status: digestVazios.has(pdf.id)
        ? 'SEM_CONTEUDO_T20'
        : (!resetFromAgent && prevIntake?.status && prevIntake.status !== 'REGISTRADO')
          ? prevIntake.status
          : 'REGISTRADO',
      auditoria_cega: resetFromAgent ? 'PENDENTE' : (prevIntake?.auditoria_cega || 'PENDENTE'),
      playwright_status: resetFromAgent ? 'PENDENTE' : (prevIntake?.playwright_status || 'PENDENTE'),
      cobertura_pdf: resetFromAgent ? '0%' : (prevIntake?.cobertura_pdf || '0%'),
      iteracoes_loop: resetFromAgent ? 0 : (prevIntake?.iteracoes_loop || 0),
      ...(prevIntake?.cobertura_extracao ? { cobertura_extracao: prevIntake.cobertura_extracao } : {}),
      ...(prevIntake?.contagem_candidatos ? { contagem_candidatos: prevIntake.contagem_candidatos } : {}),
      atualizado_em: now
    }));
  }

  // Contagens por material
  const materiaisObj = {};
  const byMatArtifacts = new Map();
  for (const a of artefatosList) {
    if (!byMatArtifacts.has(a.material_id)) byMatArtifacts.set(a.material_id, []);
    byMatArtifacts.get(a.material_id).push(a);
  }

  for (const [id, mat] of [...materiaisMap.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const arts = byMatArtifacts.get(id) || [];
    const counts = { total: arts.length, atores: 0, itens: 0, magias: 0, magias_embutidas: 0, diarios: 0, tabelas: 0, macros: 0, playlists: 0 };
    for (const a of arts) {
      if (a.tipo === 'Actor') counts.atores++;
      else if (a.tipo === 'Item' && a.subtipo === 'magia') counts.magias++;
      else if (a.tipo === 'Item') counts.itens++;
      else if (a.tipo === 'JournalEntry') counts.diarios++;
      else if (a.tipo === 'RollTable') counts.tabelas++;
      else if (a.tipo === 'Macro') counts.macros++;
      else if (a.tipo === 'Playlist') counts.playlists++;
      if (a.magiasEmbutidas) counts.magias_embutidas += a.magiasEmbutidas;
    }
    if (mat.contagem_candidatos) {
      const cc = mat.contagem_candidatos;
      counts.candidatos = cc.total ?? ['atores', 'itens', 'magias', 'diarios', 'tabelas', 'macros'].reduce((s, k) => s + (cc[k] || 0), 0);
    }
    mat.contagem = counts;
    mat.status = reconcileStatusWithArtifacts(mat, counts);
    materiaisObj[id] = mat;

    if (mat.origem_tipo === 'CRIADO_AGENTE') {
      ensureMaterialSkeleton(mat, arts);
    }
  }

  const resumo = {
    gerado_em: now,
    total_materiais: Object.keys(materiaisObj).length,
    total_artefatos: artefatosList.length,
    criados_agente: artefatosList.filter(a => a.origem_tipo === 'CRIADO_AGENTE').length,
    legado_manual: artefatosList.filter(a => a.origem_tipo === 'LEGADO_MANUAL').length,
    materiais_processados_pendentes_validacao: Object.values(materiaisObj).filter(m => m.status === 'PROCESSADO_VALIDACAO_PENDENTE').length,
    materiais_legado_manual: Object.values(materiaisObj).filter(m => m.origem_tipo === 'LEGADO_MANUAL').length,
    materiais_registrados_a_processar: Object.values(materiaisObj).filter(m => m.status === 'REGISTRADO').length,
    materiais_em_digestao: Object.values(materiaisObj).filter(m => m.status === 'EM_DIGESTAO').length,
    materiais_sem_conteudo_t20: Object.values(materiaisObj).filter(m => m.status === 'SEM_CONTEUDO_T20').length,
    materiais_extracao_insuficiente: Object.values(materiaisObj).filter(
      m => m.status === 'EM_DIGESTAO' && /^\s*([0-5]?\d)%/.test(String(m.cobertura_extracao || ''))
    ).length
  };

  escrever(
    path.join(CATALOGO_DIR, 'catalogo.json'),
    JSON.stringify({ versao: '2.0.0', resumo, fontes: SOURCE_PATHS, materiais: materiaisObj }, null, 2)
  );
  escrever(
    path.join(CATALOGO_DIR, 'artefatos.json'),
    JSON.stringify({ versao: '2.0.0', gerado_em: now, total: artefatosList.length, artefatos: artefatosList }, null, 2)
  );

  const descobertasPubs = Object.values(materiaisObj).filter(m => m.origem_tipo === 'FONTE_DESCOBERTA' && m.id.startsWith('PUB-'));
  const descobertasRevistas = Object.values(materiaisObj).filter(m => m.origem_tipo === 'FONTE_DESCOBERTA' && !m.id.startsWith('PUB-'));
  const emDigestao = Object.values(materiaisObj)
    .filter(m => m.status === 'EM_DIGESTAO')
    .sort((a, b) => a.id.localeCompare(b.id));
  const linhaDigestao = (m) =>
    `| \`${m.id}\` | ${m.titulo} | ${m.serie}${m.edicao ? ` #${m.edicao}` : ''} | ${m.cobertura_extracao || '—'} | ${m.contagem?.candidatos ?? (m.contagem_candidatos ? ['atores', 'itens', 'magias', 'diarios', 'tabelas', 'macros'].reduce((s, k) => s + (m.contagem_candidatos[k] || 0), 0) : 0)} | \`${m.auditoria_cega}\` |`;
  const digestaoPubs = emDigestao.filter(m => m.id.startsWith('PUB-'));
  const digestaoRevistas = emDigestao.filter(m => !m.id.startsWith('PUB-'));

  const md = [
    '# Catálogo Cumulativo de Adaptações — Tormenta 20 → Foundry VTT',
    '',
    `> Atualizado em: \`${now}\``,
    '',
    '## Resumo Executivo',
    `- **Total de Artefatos nos Compêndios:** ${resumo.total_artefatos} (**${resumo.criados_agente}** processados pelo agente em compêndios hierárquicos; **${resumo.legado_manual}** no acervo legado manual)`,
    `- **Publicações Processadas pelo Agente (aguardando Auditoria Cega + Playwright):** ${resumo.materiais_processados_pendentes_validacao}`,
    `- **Publicações / Coleções Legado Manual (catalogadas retroativamente):** ${resumo.materiais_legado_manual}`,
    `- **Fontes Descobertas a Processar (\`REGISTRADO\`):** ${resumo.materiais_registrados_a_processar}`,
    `- **Materiais com Intake Concluído (\`EM_DIGESTAO\`):** ${resumo.materiais_em_digestao} (extração + digesto + mapa de candidatos; **${resumo.materiais_extracao_insuficiente}** com \`EXTRACAO_INSUFICIENTE\`)`,
    '',
    '## 1. Edições e Publicações Processadas pelo Agente (Migração Hierárquica + Validação Dual)',
    '| ID | Material | Série / Campanha | Atores | Itens | Magias | Diários | Tabelas | Macros | Auditoria Cega | Playwright | Status |',
    '|---|---|---|---:|---:|---:|---:|---:|---:|---|---|---|',
    ...Object.values(materiaisObj)
      .filter(m => m.origem_tipo === 'CRIADO_AGENTE')
      .map(m => `| \`${m.id}\` | ${m.titulo} | ${m.hierarquia.join(' → ')} | ${m.contagem.atores} | ${m.contagem.itens} | ${m.contagem.magias} | ${m.contagem.diarios} | ${m.contagem.tabelas} | ${m.contagem.macros} | \`${m.auditoria_cega}\` | \`${m.playwright_status}\` | \`${m.status}\` |`),
    '',
    '## 2. Acervo Legado Manual (Catalogado Retroativamente — Preservado nos Packs Base)',
    '| ID | Coleção / Publicação | Atores | Itens | Magias | Diários | Tabelas | Macros | Playlists | Status |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
    ...Object.values(materiaisObj)
      .filter(m => m.origem_tipo === 'LEGADO_MANUAL')
      .map(m => `| \`${m.id}\` | ${m.titulo} | ${m.contagem.atores} | ${m.contagem.itens} | ${m.contagem.magias} | ${m.contagem.diarios} | ${m.contagem.tabelas} | ${m.contagem.macros} | ${m.contagem.playlists} | \`${m.status}\` |`),
    '',
    '## 3. Materiais com Intake Concluído (`EM_DIGESTAO`) — extração, digesto e candidatos',
    '',
    '> Extração por página em `catalogo/materiais/<ID>/extracao.json.gz`, digesto em `digest.md` e candidatos em `mapa_pdf_artefatos.json` (`CANDIDATO_INTAKE`). Candidato **não** é artefato: a adaptação e a validação pertencem ao motor micro (`catalogo-runner`) e aos gates.',
    '',
    '| ID | Material | Série | Cobertura de extração | Candidatos | Auditoria Cega |',
    '|---|---|---|---:|---:|---|',
    ...digestaoPubs.map(linhaDigestao),
    ...digestaoRevistas.map(linhaDigestao),
    '',
    '## 4. Fila de Materiais Descobertos a Processar (`REGISTRADO`)',
    '',
    '### 4.1 Publicações Individuais & Livros (`T20_valido`)',
    '| ID | Material | Hierarquia Prevista | Status |',
    '|---|---|---|---|',
    ...descobertasPubs.map(m => `| \`${m.id}\` | ${m.titulo} | ${m.hierarquia.join(' → ')} | \`${m.status}\` |`),
    '',
    '### 4.2 Dragão Brasil & Revistas',
    '| ID | Material | Hierarquia Prevista | Status |',
    '|---|---|---|---|',
    ...descobertasRevistas
      .slice(0, 60)
      .map(m => `| \`${m.id}\` | ${m.titulo} | ${m.hierarquia.join(' → ')} | \`${m.status}\` |`),
    ...(descobertasRevistas.length > 60
      ? ['', `_... e mais ${descobertasRevistas.length - 60} edições da Dragão Brasil em \`catalogo/catalogo.json\`._`]
      : []),
    ''
  ];
  escrever(path.join(CATALOGO_DIR, 'CATALOGO.md'), md.join('\n'));

  const auditLogPath = path.join(CATALOGO_DIR, 'auditoria.jsonl');
  if (!fs.existsSync(auditLogPath)) {
    escrever(
      auditLogPath,
      JSON.stringify({
        timestamp: now,
        evento: 'CATALOGO_INICIALIZADO',
        total_materiais: resumo.total_materiais,
        total_artefatos: resumo.total_artefatos,
        criados_agente: resumo.criados_agente,
        legado_manual: resumo.legado_manual,
        registrados: resumo.materiais_registrados_a_processar
      }) + '\n'
    );
  }

  const prevComEra = Object.values(existingCatalogo.materiais || {}).filter(m => m && m.sistema_era).length;
  const novoComEra = Object.values(materiaisObj).filter(m => m.sistema_era).length;
  const erasPerdidas = Object.values(materiaisObj)
    .filter(m => existingCatalogo.materiais?.[m.id]?.sistema_era && !m.sistema_era)
    .map(m => m.id);

  if (DRY_RUN) {
    console.log('🔎 [--dry-run] nada foi escrito — catálogo reconciliado só em memória:');
    console.log(`   arquivos que seriam gravados: ${[...new Set(arquivosNaoEscritos.map(p => path.relative(ROOT_DIR, p)))].join(', ') || '(nenhum)'}`);
    console.log('   packs/ não foi aberto (abrir LevelDB grava LOG/MANIFEST dentro de packs/); legado herdado do catálogo anterior.');
  } else {
    console.log('✅ Catálogo inicializado/reconciliado com sucesso:');
  }
  console.log(JSON.stringify(resumo, null, 2));
  console.log(
    `sistema_era — antes: ${prevComEra} | depois: ${novoComEra} | apagados pelo init: ${erasPerdidas.length}${
      erasPerdidas.length ? ` (${erasPerdidas.slice(0, 10).join(', ')}${erasPerdidas.length > 10 ? ', …' : ''})` : ''
    }`
  );
}

function discoverMaterialIdsFromModulePacks(packs) {
  const ids = new Set();
  for (const p of packs || []) {
    const name = String(p?.name || '');
    const mDb = name.match(/^db-(\d{4})-/i);
    if (mDb) ids.add(`DB-${mDb[1]}`);
    const mRt = name.match(/^rt20-(\d{3})-/i);
    if (mRt) ids.add(`RT20-${mRt[1]}`);
  }
  return [...ids];
}

function hasActivePackForMaterial(packNames, prefixes) {
  const names = packNames instanceof Set ? packNames : new Set(packNames || []);
  for (const name of names) {
    for (const pfx of prefixes || []) {
      if (String(name).startsWith(pfx)) return true;
    }
  }
  return false;
}

function mergePdfStat(prev, st) {
  if (st && Number(st.size) > 0 && st.mtime && typeof st.mtime.toISOString === 'function') {
    return { tamanho_bytes: st.size, modificado_em: st.mtime.toISOString() };
  }
  if (prev && Number(prev.tamanho_bytes) > 0) {
    return {
      tamanho_bytes: prev.tamanho_bytes,
      ...(prev.modificado_em ? { modificado_em: prev.modificado_em } : {})
    };
  }
  return null;
}

function isPassingV3PlaywrightReport(report) {
  if (!report || !report.moduleVersion || !/^3\./.test(String(report.moduleVersion))) return false;
  const empty = (arr) => Array.isArray(arr) && arr.length === 0;
  return (
    empty(report.errors) &&
    empty(report.pageErrors) &&
    empty(report.actors?.decimalNds) &&
    empty(report.actors?.attackErrors) &&
    empty(report.actors?.bioErrors) &&
    empty(report.actors?.flavorErrors) &&
    empty(report.actors?.effectFailures) &&
    empty(report.items?.effectFailures) &&
    empty(report.tables?.errors) &&
    empty(report.macros?.errors) &&
    empty(report.journals?.brokenLinks) &&
    empty(report.mediaCheck?.broken) &&
    Number(report.actors?.total || 0) === Number(report.actors?.sheetsOpened || 0) &&
    Number(report.items?.total || 0) === Number(report.items?.sheetsOpened || 0)
  );
}

function reconcileStatusWithArtifacts(mat, counts) {
  let status = mat.status;
  if ((counts?.total || 0) > 0 && status === 'SEM_CONTEUDO_T20') {
    status = mat.playwright_status === 'APROVADO' ? 'PUBLICADO' : 'PROCESSADO_VALIDACAO_PENDENTE';
  }
  if (
    status === 'PROCESSADO_VALIDACAO_PENDENTE' &&
    mat.auditoria_cega === 'CONCLUIDA' &&
    mat.playwright_status === 'APROVADO'
  ) {
    status = 'PUBLICADO';
  }
  return status;
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Erro ao inicializar catálogo:', err);
    process.exit(1);
  });
}

module.exports = {
  main,
  resolveTargetPack,
  discoverMaterialIdsFromModulePacks,
  hasActivePackForMaterial,
  mergePdfStat,
  isPassingV3PlaywrightReport,
  reconcileStatusWithArtifacts,
  T20_VALIDO_CATALOG,
  EDITION_METADATA,
  PACK_PREFIX_ALIASES,
  SUBTYPE_LABELS,
  preservarCamposDesconhecidos
};
