/**
 * Auditoria de campos, valores, rolagens, efeitos e páginas — o miolo do gate profundo.
 *
 * Duas camadas:
 *  1. helpers puros (Node) — campos canônicos, folhas, normalização, amostragem, veredito;
 *  2. `auditarDocumentoNaPagina` — função autocontida passada para `page.evaluate`, que roda
 *     dentro do Foundry com acesso a `fromUuid`, `game`, `ChatMessage` e `ui`.
 *
 * A função da camada 2 NÃO pode fechar sobre nada do Node: o Playwright serializa o código dela.
 */

const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const CANONICOS_PATH = path.join(RAIZ, 'scripts', 'data', 'campos-canonicos.json');
const SCHEMA_PATH = path.join(RAIZ, 'scripts', 'data', 'schema-t20.json');

/* ------------------------------------------------------------------ *
 * Camada 1 — helpers puros
 * ------------------------------------------------------------------ */

function carregarCanonicos() {
  const canonicos = JSON.parse(fs.readFileSync(CANONICOS_PATH, 'utf8'));
  // O contrato do subtipo é o schema do DataModel, capturado do sistema vivo por
  // `validate-foundry-playwright.js --dump-schema`. Sem o arquivo, vale o genérico.
  try {
    canonicos.__schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  } catch {
    /* schema ausente: cai no contrato genérico */
  }
  return canonicos;
}

/** Nome do tipo de documento no formato do Foundry a partir do `tipo` do catálogo. */
function tipoDeDocumento(tipo) {
  const mapa = {
    Actor: 'Actor',
    Item: 'Item',
    JournalEntry: 'JournalEntry',
    RollTable: 'RollTable',
    Macro: 'Macro',
    Playlist: 'Playlist'
  };
  return mapa[tipo] || tipo;
}

/**
 * Chaves canônicas ausentes no documento.
 * @returns {string[]}
 */
function camposAusentes(documento, tipo, canonicos) {
  const def = canonicos[tipoDeDocumento(tipo)];
  if (!def) return [];
  const origemSistema = documento?.system || {};
  const faltando = [];

  // O contrato genérico lista campos de todos os subtipos. O contrato do subtipo quem define é
  // o DataModel vivo (gate de tela); aqui os campos que o subtipo legitimamente não usa saem.
  const subtipo = documento?.type || tipo;
  const schemaSubtipo = canonicos.__schema?.[tipoDeDocumento(tipo)]?.[subtipo];
  const FORA_DO_SUBTIPO = {
    // Raça/classe não têm categoria de arma: 25/25 raças do acervo não trazem "tipo".
    race: ['tipo'],
    classe: ['tipo'],
    // Ameaça complexa: o DataModel só tem "attributes" e "detalhes".
    hazard: ['atributos', 'dinheiro', 'modificadores', 'pericias', 'resources', 'tracos']
  };
  const ignorar = new Set(FORA_DO_SUBTIPO[subtipo] || []);

  const contrato = Array.isArray(schemaSubtipo) && schemaSubtipo.length ? schemaSubtipo : def.sistema;
  if (Array.isArray(contrato)) {
    for (const chave of contrato) {
      if (ignorar.has(chave)) continue;
      if (!(chave in origemSistema)) faltando.push(chave);
    }
  }
  if (Array.isArray(def.documento)) {
    for (const chave of def.documento) if (!(chave in (documento || {}))) faltando.push(chave);
  }
  return faltando;
}

/** Folhas (primitivos) de um objeto, com caminho pontuado e profundidade limitada. */
function folhas(objeto, prefixo = '', nivel = 0, limite = 3) {
  const saida = [];
  if (!objeto || typeof objeto !== 'object' || nivel > limite) return saida;
  for (const [chave, valor] of Object.entries(objeto)) {
    const caminho = prefixo ? `${prefixo}.${chave}` : chave;
    if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
      saida.push(...folhas(valor, caminho, nivel + 1, limite));
    } else {
      saida.push([caminho, valor]);
    }
  }
  return saida;
}

function normalizarValor(valor) {
  if (valor === null || valor === undefined) return '';
  if (typeof valor === 'boolean') return valor ? 'true' : 'false';
  if (typeof valor === 'number') return String(valor);
  if (Array.isArray(valor)) return valor.join('|');
  return String(valor).replace(/\s+/g, ' ').trim();
}

/** Compara valor armazenado com valor renderizado, tolerando número como texto e vírgula decimal. */
function mesmoValor(armazenado, renderizado) {
  const a = normalizarValor(armazenado);
  const b = normalizarValor(renderizado);
  if (a === b) return true;
  const na = Number(a.replace(',', '.'));
  const nb = Number(b.replace(',', '.'));
  if (Number.isFinite(na) && Number.isFinite(nb)) return na === nb;
  return false;
}

/**
 * Plano de amostragem por cobertura de tipo.
 * Garante ao menos 1 documento de cada `tipo:subtipo` e completa até `porTipo` por tipo.
 */
function planejarAmostragem(artefatos, { materialId = null, porTipo = 3, extras = [] } = {}) {
  const doMaterial = (artefatos || []).filter((a) => !materialId || a.material_id === materialId);
  const porChave = new Map();

  for (const art of doMaterial) {
    const chave = `${art.tipo}:${art.subtipo || '-'}`;
    if (!porChave.has(chave)) porChave.set(chave, []);
    porChave.get(chave).push(art);
  }

  const plano = [];
  const vistos = new Set();
  for (const [, lista] of [...porChave.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const ordenada = [...lista].sort((a, b) => String(a._id || a.id).localeCompare(String(b._id || b.id)));
    for (const art of ordenada.slice(0, Math.max(1, porTipo))) {
      if (vistos.has(art.uuid)) continue;
      vistos.add(art.uuid);
      plano.push(art);
    }
  }

  for (const extra of extras || []) {
    const chave = extra.uuid || `${extra.material_id}:${extra._id}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    plano.push(extra);
  }

  return plano;
}

/** Pares `tipo:subtipo` que o plano não cobriu, dado o universo de artefatos do material. */
function tiposDescobertos(artefatos, plano, materialId) {
  const universo = new Set(
    (artefatos || [])
      .filter((a) => !materialId || a.material_id === materialId)
      .map((a) => `${a.tipo}:${a.subtipo || '-'}`)
  );
  const coberto = new Set((plano || []).map((a) => `${a.tipo}:${a.subtipo || '-'}`));
  return [...universo].filter((t) => !coberto.has(t)).sort();
}

/**
 * Veredito de uma amostra a partir do que a página devolveu.
 * Regra única para todas as amostras: qualquer bloco reprovado reprova a amostra.
 */
function evaluateUniversalLiveIntegrity(doc) {
  const falhas = [];
  if (!doc) return { ok: false, falhas: ['documento nulo'] };
  const docName = doc.documentName || (doc.items ? 'Actor' : 'Item');
  const sys = doc.system || {};
  const VALID_RESIST = new Set([
    'dano', 'perda', 'acido', 'corte', 'eletricidade', 'essencia',
    'fogo', 'frio', 'impacto', 'luz', 'psiquico', 'perfuracao', 'trevas'
  ]);
  const BIO_LEAK_RX = /(?:^|[\s.;])(?:Iniciativa\s+[+\-−–]?\d|Percep[çc][ãa]o\s+[+\-−–]?\d|Defesa\s+\d+\s*,|Pontos\s+de\s+Vida\s+\d|Pontos\s+de\s+Mana\s+\d|Deslocamento\s+\d+m|Corpo\s+a\s+Corpo\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|À\s+Dist[âa]ncia\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|For\s+[+\-−–—\d]+\s*,\s*Des\s+[+\-−–—\d]+\s*,\s*Con\s+|Per[íi]cias\s+[A-ZÀ-Úa-zà-ú]+\s+[+\-−–]\d|Equipamento\s+[A-ZÀ-Ú]|Tesouro\s+(?:Padr|Metad|Dobr|Nenhum|\d)|Fort\s+[+\-−–]?\d+\s*,?\s*Ref|CD\s+\d+\s*(?:evita|reduz|para\s+extrair))/;
  const TRUNC_TITLE_RX = /\s+(?:Se|Quando|Caso|Enquanto)\s+(?:o|a|os|as|um|uma)$|\s+(?:de|da|do|das|dos)$|^Aspecto\s+de\s+Aspecto|^Elfa-do-gelo\s+Elfa-do-gelo|^Tra[çc]o\s+Especial\s*\(•|^Pesadelo\s+de$|^(?:Perde|Est[áa]gios|Fonte\s+de|Corpo\s+a\s+Corpo|À\s+Dist[âa]ncia|Deslocamento|Magias|Magia|Ataque|Olhar)$/i;

  if (docName === 'Actor' && doc.type === 'npc') {
    const walk = sys.attributes?.movement?.walk;
    if (typeof walk !== 'object' || walk === null || typeof walk.base !== 'number' || !Number.isFinite(walk.base)) {
      falhas.push('npc: movement.walk deve ser objeto { base: number, bonus: [] }');
    }
    const bio = String(sys.detalhes?.biography?.value || '');
    const parts = bio.split(/<\/blockquote>/i);
    const body = (parts.length >= 3 ? parts.slice(2).join('') : bio.replace(/<blockquote[\s\S]*?<\/blockquote>/gi, ''))
      .replace(/<p[^>]*>\s*Fonte:[\s\S]*$/i, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const lm = body.match(BIO_LEAK_RX);
    if (lm) falhas.push(`npc: vazamento estatístico na biografia ("${lm[0].trim()}")`);
    for (const rk of Object.keys(sys.tracos?.resistencias || {})) {
      if (!VALID_RESIST.has(rk)) falhas.push(`npc: chave inválida em tracos.resistencias ("${rk}")`);
    }
  } else if (docName === 'Item') {
    const embedded = Boolean(doc.parent);
    if (String(doc.img || '').includes('icons/svg/')) falhas.push(`item: ícone SVG genérico (${doc.img})`);
    if (doc.type === 'arma') {
      const prop = String(sys.proposito || '');
      if (prop === 'ataque-a-distancia') falhas.push('arma: proposito inválido "ataque-a-distancia"');
      if (String(sys.empunhadura || '') === 'uma-mao') falhas.push('arma: empunhadura inválida "uma-mao"');
      if (!embedded && (!Number.isFinite(Number(sys.preco ?? 0)) || Number(sys.preco ?? 0) < 0)) falhas.push('arma: preço inválido');
      if (!embedded && (!Number.isFinite(Number(sys.espacos ?? 0)) || Number(sys.espacos ?? 0) < 0)) falhas.push('arma: espaços inválido');
    } else if (doc.type === 'equipamento') {
      if (sys.tipo === 'arma') falhas.push('equipamento: system.tipo="arma" proibido');
      if (embedded && sys.equipado === true) falhas.push('equipamento embutido: equipado deve ser false');
    } else if (doc.type === 'consumivel' && !embedded) {
      if (Number(sys.preco ?? 0) < 0) falhas.push('consumivel: preço negativo');
      if (Number(sys.qtd ?? 1) < 1) falhas.push('consumivel: qtd < 1');
    } else if (doc.type === 'tesouro' && !embedded) {
      if (Number(sys.preco ?? 0) < 0) falhas.push('tesouro: preço negativo');
      const dLen = String(sys.description?.value || '').replace(/<[^>]+>/g, '').trim().length;
      if (dLen < 10) falhas.push(`tesouro: descrição curta (${dLen} chars)`);
    } else if (doc.type === 'magia') {
      const c = Number(sys.circulo);
      if (!Number.isFinite(c) || c < 1 || c > 5) falhas.push(`magia: círculo inválido (${sys.circulo})`);
      if (/\bCD\s*\d+/i.test(`${sys.resistencia?.txt || ''} ${sys.description?.value || ''}`)) falhas.push('magia: CD numérica fixa');
    } else if (doc.type === 'poder' && embedded) {
      if (/^Habilidades\s+de\s+/i.test(String(doc.name || ''))) falhas.push('poder: blob "Habilidades de <Nome>"');
      if (TRUNC_TITLE_RX.test(String(doc.name || '').trim())) falhas.push(`poder: título truncado ("${doc.name}")`);
    } else if (doc.type === 'classe' && !embedded) {
      if (!Number.isFinite(Number(sys.pvPorNivel)) || !Number.isFinite(Number(sys.pmPorNivel))) falhas.push('classe: pvPorNivel/pmPorNivel ausentes');
    } else if (doc.type === 'race' && !embedded) {
      if (!sys.atributosDinamicos || typeof sys.atributosDinamicos !== 'object') falhas.push('race: atributosDinamicos inválido');
    } else if ((doc.type === 'comodo' || doc.type === 'mobilia') && !embedded) {
      if (Number(sys.preco ?? 0) < 0) falhas.push(`${doc.type}: preço negativo`);
    }
  }

  const effList = doc.effects?.contents ? [...doc.effects.contents] : (Array.isArray(doc.effects) ? doc.effects : []);
  for (const ef of effList) {
    for (const ch of ef?.changes || []) {
      const ck = String(ch?.key || '');
      if (/^system\.tracos\.resistencias\.(magia|medo|mental)\./i.test(ck)) {
        falhas.push(`efeito: chave proibida que causa crash res.bonus ("${ck}")`);
      }
    }
  }

  return { ok: falhas.length === 0, falhas };
}

function vereditoAmostra(resultado) {
  if (!resultado || resultado.erro) return false;
  if ((resultado.campos?.faltando || []).length) return false;
  if ((resultado.campos?.divergencias || []).length) return false;
  if ((resultado.rolagens || []).some((r) => !r.ok)) return false;
  if (resultado.efeitos && resultado.efeitos.ok === false) return false;
  if (resultado.integridade_universal && resultado.integridade_universal.ok === false) return false;
  if (resultado.macro && resultado.macro.erro) return false;
  if (resultado.playlist && !(resultado.playlist.sons > 0)) return false;
  if (resultado.paginas && resultado.paginas.some((p) => !p.chars)) return false;
  if (resultado.tabela && (resultado.tabela.naoSorteados || []).length) return false;
  if (resultado.tabela && (resultado.tabela.erros || []).length) return false;
  return true;
}

/** Resumo agregado da cobertura de tipos e das amostras. */
function resumirCobertura(plano, checks) {
  const cobertura = {};
  for (const s of plano) {
    const chave = `${s.tipo}:${s.subtipo || '-'}`;
    cobertura[chave] = (cobertura[chave] || 0) + 1;
  }
  return {
    tipos_cobertos: Object.keys(cobertura).sort(),
    amostras_por_tipo: cobertura,
    total_amostras: (checks || []).length,
    aprovadas: (checks || []).filter((c) => c.ok).length,
    reprovadas: (checks || []).filter((c) => !c.ok).length
  };
}

/* ------------------------------------------------------------------ *
 * Camada 2 — auditor dentro da página do Foundry
 * ------------------------------------------------------------------ */

/**
 * Executa a auditoria profunda de um documento dentro do Foundry.
 * Deve ser autocontida (Playwright serializa).
 */
async function auditarDocumentoNaPagina({ uuid, canonicos }) {
  const res = {
    uuid,
    erro: null,
    rendered: false,
    campos: null,
    abas: [],
    rolagens: [],
    efeitos: null,
    paginas: null,
    tabela: null,
    macro: null,
    playlist: null,
    brokenImgs: []
  };

  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  // Foundry devolve DocumentCollection em alguns tipos e Array em outros.
  const lista = (x) => (x && x.contents ? [...x.contents] : Array.isArray(x) ? [...x] : []);
  const comLimite = (p, ms, rotulo) =>
    Promise.race([
      Promise.resolve(p),
      new Promise((_, rej) => setTimeout(() => rej(new Error(`timeout de ${ms}ms em ${rotulo}`)), ms))
    ]);

  let doc;
  for (let tentativa = 0; tentativa < 2 && !doc; tentativa++) {
    try {
      doc = await comLimite(fromUuid(uuid), 25000, 'fromUuid');
    } catch (e) {
      if (tentativa === 1) {
        res.erro = `fromUuid: ${String(e?.message || e)}`;
        return res;
      }
    }
  }
  if (!doc) {
    res.erro = `UUID não encontrado: ${uuid}`;
    return res;
  }

  /* ---- ficha ---- */
  try {
    const renderProm = typeof doc.sheet._render === 'function' ? doc.sheet._render(true) : doc.sheet.render(true);
    await comLimite(renderProm, 20000, 'render');
  } catch (e) {
    res.erro = `render: ${String(e?.message || e)}`;
    return res;
  }
  await espera(350);
  res.rendered = true;

  /* ---- integridade universal do documento (atores & todos os subtipos de item) ---- */
  try {
    const falhasUniv = [];
    const VALID_RESIST = new Set([
      'dano', 'perda', 'acido', 'corte', 'eletricidade', 'essencia',
      'fogo', 'frio', 'impacto', 'luz', 'psiquico', 'perfuracao', 'trevas'
    ]);
    const BIO_LEAK_RX = /(?:^|[\s.;])(?:Iniciativa\s+[+\-−–]?\d|Percep[çc][ãa]o\s+[+\-−–]?\d|Defesa\s+\d+\s*,|Pontos\s+de\s+Vida\s+\d|Pontos\s+de\s+Mana\s+\d|Deslocamento\s+\d+m|Corpo\s+a\s+Corpo\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|À\s+Dist[âa]ncia\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|For\s+[+\-−–—\d]+\s*,\s*Des\s+[+\-−–—\d]+\s*,\s*Con\s+|Per[íi]cias\s+[A-ZÀ-Úa-zà-ú]+\s+[+\-−–]\d|Equipamento\s+[A-ZÀ-Ú]|Tesouro\s+(?:Padr|Metad|Dobr|Nenhum|\d)|Fort\s+[+\-−–]?\d+\s*,?\s*Ref|CD\s+\d+\s*(?:evita|reduz|para\s+extrair))/;
    const sys = doc.system || {};
    if (doc.documentName === 'Actor' && doc.type === 'npc') {
      const walk = sys.attributes?.movement?.walk;
      if (typeof walk !== 'object' || walk === null || typeof walk.base !== 'number') {
        falhasUniv.push('npc: movement.walk deve ser objeto { base: number, bonus: [] }');
      }
      const bio = String(sys.detalhes?.biography?.value || '');
      const parts = bio.split(/<\/blockquote>/i);
      const body = (parts.length >= 3 ? parts.slice(2).join('') : bio.replace(/<blockquote[\s\S]*?<\/blockquote>/gi, ''))
        .replace(/<p[^>]*>\s*Fonte:[\s\S]*$/i, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const lm = body.match(BIO_LEAK_RX);
      if (lm) falhasUniv.push(`npc: vazamento estatístico na biografia ("${lm[0].trim()}")`);
      for (const rk of Object.keys(sys.tracos?.resistencias || {})) {
        if (!VALID_RESIST.has(rk)) falhasUniv.push(`npc: chave inválida em tracos.resistencias ("${rk}")`);
      }
    } else if (doc.documentName === 'Item') {
      const embedded = Boolean(doc.parent);
      if (String(doc.img || '').includes('icons/svg/')) falhasUniv.push(`item: ícone SVG genérico (${doc.img})`);
      if (doc.type === 'arma' && String(sys.proposito || '') === 'ataque-a-distancia') falhasUniv.push('arma: proposito inválido');
      if (doc.type === 'arma' && String(sys.empunhadura || '') === 'uma-mao') falhasUniv.push('arma: empunhadura inválida');
      if (doc.type === 'equipamento' && sys.tipo === 'arma') falhasUniv.push('equipamento: tipo="arma" proibido');
      if (doc.type === 'equipamento' && embedded && sys.equipado === true) falhasUniv.push('equipamento embutido: equipado deve ser false');
      if (doc.type === 'magia' && /\bCD\s*\d+/i.test(`${sys.resistencia?.txt || ''} ${sys.description?.value || ''}`)) falhasUniv.push('magia: CD numérica fixa');
    }
    for (const ef of lista(doc.effects)) {
      for (const ch of ef?.changes || []) {
        if (/^system\.tracos\.resistencias\.(magia|medo|mental)\./i.test(String(ch?.key || ''))) {
          falhasUniv.push(`efeito: chave proibida "${ch.key}"`);
        }
      }
    }
    res.integridade_universal = { ok: falhasUniv.length === 0, falhas: falhasUniv };
  } catch (e) {
    res.integridade_universal = { ok: false, falhas: [String(e?.message || e)] };
  }

  const raiz = () => {
    const el = doc.sheet?.element;
    return el instanceof HTMLElement ? el : el?.[0] || null;
  };

  res.brokenImgs = [...document.querySelectorAll('.application img, .window-app img, dialog img')]
    .filter((img) => Boolean((img.getAttribute('src') || '').trim()) && img.complete && img.naturalWidth === 0)
    .map((img) => img.getAttribute('src'));

  /* ---- campos: coleta em todas as abas ---- */
  const naTela = {};
  const metaTela = {};
  const opcoesSelect = {};
  const coletar = () => {
    const root = raiz();
    if (!root) return;
    root.querySelectorAll('[name^="system."]').forEach((el) => {
      const nome = el.getAttribute('name');
      if (!nome) return;
      const valor = el.type === 'checkbox' ? Boolean(el.checked) : el.value;
      if (!(nome in naTela)) {
        naTela[nome] = valor;
        const estilo = getComputedStyle(el);
        metaTela[nome] = {
          tag: el.tagName,
          tipo: el.getAttribute('type') || null,
          visivel: Boolean(el.getClientRects().length) && estilo.visibility !== 'hidden' && estilo.display !== 'none',
          desabilitado: Boolean(el.disabled),
          lido: Boolean(el.readOnly)
        };
      }
      if (el.tagName === 'SELECT' && !(nome in opcoesSelect)) {
        opcoesSelect[nome] = [...el.options].map((o) => o.value).filter((v) => v !== '');
      }
    });
  };

  const abas = [];
  try {
    const botoes = [...(raiz()?.querySelectorAll('[data-tab]') || [])];
    for (const botao of botoes) {
      const aba = botao.getAttribute('data-tab');
      if (!aba || abas.includes(aba)) continue;
      abas.push(aba);
      try {
        botao.click();
        await espera(120);
        coletar();
      } catch {
        /* aba que não abre é reportada, não derruba a amostra */
      }
    }
  } catch {
    /* sem abas */
  }
  res.abas = abas;
  coletar();

  /* ---- campos canônicos × documento ---- */
  const def = canonicos?.[doc.documentName] || null;
  const sistema = doc.system || {};

  // O contrato real do tipo é o schema do DataModel carregado pelo sistema. O JSON do repositório
  // é fallback (builder genérico) e traz campos que o subtipo legitimamente não possui.
  let camposSistema = def?.sistema || [];
  try {
    const colecao = doc.documentName === 'Actor' ? CONFIG.Actor : doc.documentName === 'Item' ? CONFIG.Item : null;
    const modelo = colecao?.dataModels?.[doc.type];
    const camposModelo = modelo?.schema?.fields;
    if (camposModelo && typeof camposModelo === 'object') {
      camposSistema = Object.keys(camposModelo);
      res.schema = { fonte: 'DataModel vivo', tipo: doc.type, campos: camposSistema.length };
    }
  } catch {
    /* fallback no JSON canônico */
  }

  const faltando = [];
  for (const chave of camposSistema) if (!(chave in sistema)) faltando.push(`system.${chave}`);
  for (const chave of def?.documento || []) if (!(chave in doc)) faltando.push(chave);

  const todasAsFolhas = [];
  const coletarFolhas = (obj, prefixo, nivel) => {
    if (!obj || typeof obj !== 'object' || nivel > 3) return;
    for (const [chave, valor] of Object.entries(obj)) {
      const caminho = prefixo ? `${prefixo}.${chave}` : chave;
      if (valor && typeof valor === 'object' && !Array.isArray(valor)) coletarFolhas(valor, caminho, nivel + 1);
      else todasAsFolhas.push([caminho, valor]);
    }
  };
  coletarFolhas(sistema, '', 0);

  const vazios = todasAsFolhas
    .filter(([, v]) => v === '' || v === null || (Array.isArray(v) && v.length === 0))
    .map(([caminho]) => caminho);

  const divergencias = [];
  let comparados = 0;
  let ignorados = 0;
  for (const [caminho, valor] of todasAsFolhas) {
    const nome = `system.${caminho}`;
    if (!(nome in naTela)) continue;
    comparados++;
    const tela = naTela[nome];
    const a = valor === null || valor === undefined ? '' : String(valor);
    const b = tela === null || tela === undefined ? '' : String(tela);
    const iguais = a === b || (Number.isFinite(Number(a)) && Number.isFinite(Number(b.replace(',', '.'))) && Number(a) === Number(b.replace(',', '.')));
    if (iguais) continue;

    const opcoes = opcoesSelect[nome] || null;
    // Seletor sem valor no documento: a ficha cai no primeiro item por padrão de UI, não por erro.
    if (opcoes && a === '') {
      ignorados++;
      continue;
    }
    const elemento = metaTela[nome] || null;
    const semRenderizacao = elemento ? !elemento.visivel || elemento.tipo === 'hidden' : false;
    const campoComputadoDesabilitado =
      elemento?.desabilitado && caminho === 'atributosDinamicos.description' && b === '';
    if (semRenderizacao || campoComputadoDesabilitado) {
      ignorados++;
      continue;
    }
    divergencias.push({
      campo: caminho,
      documento: valor,
      tela,
      opcoes,
      elemento,
      motivo: opcoes && !opcoes.includes(a) ? 'fora_do_dominio' : 'valor_divergente'
    });
  }

  res.campos = {
    total_canonicos: camposSistema.length + (def?.documento?.length || 0),
    faltando,
    total_folhas: todasAsFolhas.length,
    vazios,
    comparados,
    ignorados,
    na_tela: Object.keys(naTela).length,
    divergencias
  };

  /* ---- rolagens ---- */
  const cartoes = [];
  const criarOriginal = ChatMessage.create;
  ChatMessage.create = async function (dados, ...resto) {
    cartoes.push(dados);
    return criarOriginal.call(this, dados, ...resto);
  };

  const registrarOriginal = ui.notifications.notify.bind(ui.notifications);
  const avisos = [];
  ui.notifications.notify = (msg, tipo, opts) => {
    avisos.push(String(msg));
    return registrarOriginal(msg, tipo, opts);
  };

  // Alguns fluxos do sistema abrem um modal ("Configuração de uso de arma"): a rolagem
  // só conclui depois do clique, então o gate confirma o diálogo como um usuário faria.
  const acharDialogo = () => {
    const candidatos = [
      ...document.querySelectorAll('dialog[open], .dialog, .application.dialog, .window-app.dialog, .window-app, .application')
    ];
    return (
      candidatos.find((el) => {
        if (!el.getClientRects().length) return false;
        if (el.matches('dialog[open], .dialog, .application.dialog, .window-app.dialog')) return true;
        const titulo = (el.querySelector('.window-title, .dialog-title, h3')?.textContent || '').trim();
        return /configura[cç][aã]o de uso|uso de (arma|magia|habilidade|poder|per[ií]cia)/i.test(titulo);
      }) || null
    );
  };

  const confirmarDialogo = (el) => {
    const titulo = (el.querySelector('.window-title, .dialog-title, h3')?.textContent || '')
      .replace(/\s+/g, ' ')
      .trim();
    const botoes = [...el.querySelectorAll('button, .dialog-button')].filter((b) => b.getClientRects().length);
    const alvoBotao =
      botoes.find((b) => /^(use|roll|yes|confirm|ok)$/i.test(String(b.dataset?.action || b.dataset?.button || ''))) ||
      botoes.find((b) => /confirmar|aplicar|rolar|atacar|usar|lan[cç]ar|^ok$/i.test((b.textContent || '').trim())) ||
      botoes.find((b) => b.classList.contains('use')) ||
      botoes[0];
    const rotulo = (alvoBotao?.textContent || '').replace(/\s+/g, ' ').trim();
    alvoBotao?.click();
    return { titulo: titulo.slice(0, 90), botao: rotulo.slice(0, 40), botoes: botoes.map((b) => (b.textContent || '').trim()).slice(0, 8) };
  };

  const dialogosAbertos = () => {
    const abertos = [];
    for (const app of Object.values(ui.windows || {})) {
      const el = app.element instanceof HTMLElement ? app.element : app.element?.[0];
      if (el && el.getClientRects().length) {
        const titulo = (app.title || el.querySelector('.window-title')?.textContent || '').trim();
        if (titulo) abertos.push(titulo.slice(0, 80));
      }
    }
    const d = acharDialogo();
    if (d) {
      const titulo = (d.querySelector('.window-title, .dialog-title, h3')?.textContent || d.textContent || '')
        .replace(/\s+/g, ' ')
        .trim();
      if (titulo && !abertos.includes(titulo.slice(0, 80))) abertos.push(titulo.slice(0, 80));
    }
    return abertos;
  };

  const registrar = async (alvo, executar, ms = 15000) => {
    const antes = cartoes.length;
    const avisosAntes = avisos.length;
    // Modal da rolagem anterior pode continuar no DOM durante a animação: só vale o que
    // aparecer depois deste ponto, senão o clique cai no diálogo errado e a rolagem trava.
    const dialogosAntes = new Set([...document.querySelectorAll('dialog[open], .dialog, .application.dialog, .window-app, .application')]);
    let pronto = false;
    let dialogo = null;
    let erro = null;
    const promessa = Promise.resolve()
      .then(executar)
      .then(
        () => {
          pronto = true;
        },
        (e) => {
          pronto = true;
          erro = e;
        }
      );
    const vigia = (async () => {
      for (let i = 0; i < 60 && !pronto; i++) {
        const d = acharDialogo();
        if (d && !dialogosAntes.has(d)) {
          // dá um instante para o handler do modal montar o conteúdo antes do clique
          await espera(120);
          dialogo = confirmarDialogo(d);
          return;
        }
        await espera(100);
      }
    })();
    try {
      await comLimite(promessa, ms, alvo);
      await espera(150);
      if (erro) throw erro;
      res.rolagens.push({
        alvo,
        ok: cartoes.length > antes,
        cartao: cartoes.length > antes,
        dialogo,
        avisos: avisos.slice(avisosAntes)
      });
    } catch (e) {
      res.rolagens.push({
        alvo,
        ok: false,
        erro: String(e?.message || e),
        pilha: String(e?.stack || '')
          .split(/[\r\n]+/)
          .slice(0, 4)
          .join(' | ')
          .slice(0, 500),
        pendente: !pronto,
        dialogo,
        dialogos: !pronto ? dialogosAbertos() : [],
        avisos: avisos.slice(avisosAntes)
      });
    } finally {
      await vigia;
    }
  };


  try {
    if (doc.documentName === 'Actor') {
      if (doc.type !== 'hazard' && doc.system?.pericias?.inic && typeof doc.rollPericia === 'function') {
        await registrar('iniciativa', () => doc.rollPericia('inic', { skipDialog: true, event: { shiftKey: true } }));
      }
      const itens = lista(doc.items);
      const vistos = new Set();
      for (const item of itens) {
        const tipo = item.type;
        const alvo = `${tipo}:${item.name}`;
        if (vistos.has(alvo)) continue;
        const temRolls = (item.system?.rolls || []).length > 0;
        if (tipo === 'arma' && typeof item.roll === 'function') {
          vistos.add(alvo);
          await registrar(`ataque ${alvo}`, () => item.roll());
        } else if (tipo === 'magia' && typeof item.roll === 'function') {
          vistos.add(alvo);
          await registrar(`magia ${alvo}`, () => item.roll());
        } else if (temRolls && typeof item.roll === 'function') {
          vistos.add(alvo);
          await registrar(`poder ${alvo}`, () => item.roll());
        }
      }
    } else if (doc.documentName === 'Item') {
      if (['arma', 'magia', 'consumivel', 'poder'].includes(doc.type) && typeof doc.roll === 'function') {
        // Item#roll do sistema exige ator dono: replica o caminho real numa cópia temporária.
        const alvo = `item ${doc.type}:${doc.name}`;
        let ator = null;
        try {
          ator = await comLimite(
            Actor.create(
              { name: `[auditoria] ${doc.name}`.slice(0, 60), type: 'character', img: doc.img },
              { renderSheet: false }
            ),
            10000,
            'ator temporário'
          );
          const dados = doc.toObject();
          delete dados._id;
          delete dados.folder;
          delete dados.ownership;
          delete dados._stats;
          if (dados.system && 'equipado' in dados.system) dados.system.equipado = true;
          const [copia] = await comLimite(ator.createEmbeddedDocuments('Item', [dados]), 10000, 'item no ator');
          await registrar(alvo, () => copia.roll());
        } catch (e) {
          res.rolagens.push({ alvo, ok: false, erro: String(e?.message || e), avisos: avisos.slice(-3) });
        } finally {
          if (ator) {
            try {
              await comLimite(ator.delete(), 8000, 'limpeza do ator');
            } catch {
              res.rolagens.push({ alvo: `limpeza:${alvo}`, ok: false, erro: `ator ${ator.id} permanece no mundo` });
            }
          }
        }
      }
    }
  } finally {
    ChatMessage.create = criarOriginal;
    ui.notifications.notify = registrarOriginal;
  }
  res.cartoes_chat = cartoes.length;

  /* ---- efeitos: todos, ida e volta ---- */
  const efeitos = lista(doc.effects);
  if (efeitos.length) {
    const detalhes = [];
    let ok = true;
    // Pack travado recusa update de ActiveEffect: alternar ida-e-volta é impossível. Em vez de
    // reprovar por permissão, confere que os efeitos existem e aparecem na aba de efeitos.
    // Item embutido em ator de compêndio não expõe `compendium`: o pack vem do pai.
    const raizPack = doc.compendium
      || (doc.pack ? game.packs.get(doc.pack) : null)
      || doc.parent?.compendium
      || (doc.parent?.pack ? game.packs.get(doc.parent.pack) : null);
    const packDoc = raizPack;
    if (packDoc?.locked) {
      const renderizados = raiz()?.querySelectorAll('.effects-list .item, .effects-list li, [data-tab="effects"] .item').length || 0;
      res.efeitos = {
        total: efeitos.length,
        ok: renderizados >= efeitos.length,
        motivo: 'pack-travado',
        renderizados,
        detalhes: efeitos.map((e) => ({ nome: e.name, alternado: false }))
      };
    } else
    for (const efeito of efeitos) {
      const inicial = Boolean(efeito.disabled);
      try {
        await comLimite(efeito.update({ disabled: !inicial }), 6000, `efeito ${efeito.name}`);
        await comLimite(efeito.update({ disabled: inicial }), 6000, `efeito ${efeito.name} volta`);
        const final = Boolean(efeito.disabled);
        if (final !== inicial) ok = false;
        detalhes.push({ nome: efeito.name, ok: final === inicial });
      } catch (e) {
        ok = false;
        detalhes.push({ nome: efeito.name, ok: false, erro: String(e?.message || e) });
      }
    }
    if (!res.efeitos) res.efeitos = { total: efeitos.length, ok, detalhes };
  }

  /* ---- tabela: todos os resultados ---- */
  if (doc.documentName === 'RollTable') {
    // Sorteio em pack travado emite erro de console ("may not update documents in the locked
    // compendium") e contamina o relatório global. A tabela é copiada para o mundo, sorteada
    // lá (cobertura + cartão) e apagada. O documento do pack não é tocado.
    const erros = [];
    const resultados = lista(doc.results);
    const vistos = new Set();
    let alvo = doc;
    let copia = false;
    try {
      const dados = doc.toObject();
      delete dados._id;
      delete dados.folder;
      delete dados.ownership;
      delete dados._stats;
      const criada = await comLimite(RollTable.create(dados, { renderSheet: false }), 10000, 'copia da tabela');
      if (criada && lista(criada.results).length === resultados.length) {
        alvo = criada;
        copia = true;
      } else if (criada) {
        await criada.delete().catch(() => null);
        erros.push(`copia com ${lista(criada.results).length} resultados, esperado ${resultados.length}`);
      }
    } catch (e) {
      erros.push(`copia: ${String(e?.message || e)}`);
    }

    const anotar = (sorteio) => {
      for (const r of lista(sorteio?.results)) if (r?._id) vistos.add(r._id);
    };
    const limite = Math.max(12, resultados.length * 8);
    for (let i = 0; i < limite; i++) {
      if (vistos.size >= resultados.length) break;
      try {
        anotar(await comLimite(alvo.draw({ displayChat: false }), 20000, 'draw'));
      } catch (e) {
        erros.push(`draw: ${String(e?.message || e)}`);
        break;
      }
      await espera(40);
    }
    // Coletor de cupons pode não fechar 100%: o que faltar é sorteado pelo id.
    for (const r of resultados) {
      if (vistos.has(r.id)) continue;
      try {
        anotar(await comLimite(alvo.draw({ results: [r.id], displayChat: false }), 20000, 'draw forçado'));
      } catch (e) {
        erros.push(`draw forçado ${r.name || r.id}: ${String(e?.message || e)}`);
      }
      await espera(30);
    }

    const naoSorteados = resultados.filter((r) => !vistos.has(r.id)).map((r) => r.name || r.text || '(sem nome)');
    const tabela = {
      total: resultados.length,
      sorteados: resultados.length - naoSorteados.length,
      naoSorteados,
      copia,
      erros
    };

    try {
      const antes = game.messages.size;
      const visivel = await comLimite(alvo.draw({ displayChat: true }), 20000, 'draw visível');
      await espera(300);
      const cartao = game.messages.contents
        .slice(-4)
        .reverse()
        .find((m) => m.flags?.core?.RollTable);
      const texto = (cartao?.content || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      tabela.chat = {
        criado: game.messages.size > antes,
        cartao: Boolean(cartao),
        texto: texto.slice(0, 400) || null,
        resultado: lista(visivel?.results).map((r) => r.name || r.text)
      };
      const limpar = (s) =>
        String(s || '')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&')
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/<[^>]+>/g, ' ')
          .replace(/s+/g, ' ')
          .trim();
      const textoLimpo = limpar(texto);
      if (!cartao) erros.push('draw visível não gerou cartão de tabela');
      else if (
        !tabela.chat.resultado.some((n) => {
          if (!n) return false;
          const nome = limpar(n);
          // o cartão mostra o texto do resultado (com prefixo de faixa); compara pelo começo do nome
          const recorte = nome.slice(0, Math.min(40, nome.length));
          return textoLimpo.includes(recorte);
        })
      )
        erros.push('cartão da tabela não mostra o resultado sorteado');
    } catch (e) {
      erros.push(`draw visível: ${String(e?.message || e)}`);
    }
    res.tabela = tabela;
    if (copia) {
      try {
        await comLimite(alvo.delete(), 20000, 'remocao da copia');
      } catch (e) {
        erros.push(`limpeza: ${String(e?.message || e)}`);
      }
    }
  }


  /* ---- diário: todas as páginas ---- */
  if (doc.documentName === 'JournalEntry') {
    const paginas = lista(doc.pages);
    const lidas = [];
    for (const pagina of paginas) {
      try {
        if (typeof doc.sheet?.goToPage === 'function') await comLimite(doc.sheet.goToPage(pagina.id), 5000, `página ${pagina.name}`);
        else await comLimite(doc.sheet.render(true, { pageId: pagina.id }), 5000, `página ${pagina.name}`);
      } catch {
        /* registra abaixo pela leitura */
      }
      await espera(90);
      const elemento = document.querySelector('.journal-entry-page, .journal-page-content, .journal-sheet-content');
      const texto = (elemento?.textContent || '').trim();
      lidas.push({ nome: pagina.name, chars: texto.length, temFonte: /Fonte:/.test(texto) });
    }
    res.paginas = lidas;
  }

  /* ---- macro: executar ---- */
  if (doc.documentName === 'Macro') {
    res.macro = { executada: false, erro: null, dialogo: null, notificacoes: [] };
    const original = ui.notifications.notify.bind(ui.notifications);
    ui.notifications.notify = (msg, tipo, opts) => {
      res.macro.notificacoes.push(String(msg));
      return original(msg, tipo, opts);
    };
    try {
      Promise.resolve(doc.execute()).catch((e) => {
        res.macro.erro = String(e?.message || e);
      });
      await espera(1100);
      const dialogo = document.querySelector('dialog.dialog, .application.dialog, .dialog');
      if (dialogo) {
        res.macro.dialogo = (dialogo.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 400);
        const fechar = dialogo.querySelector('[data-action="close"], button.close, .header-button.close');
        if (fechar) fechar.click();
      }
      res.macro.executada = !res.macro.erro;
    } catch (e) {
      res.macro.erro = String(e?.message || e);
    } finally {
      ui.notifications.notify = original;
    }
  }

  /* ---- playlist ---- */
  if (doc.documentName === 'Playlist') {
    const sons = lista(doc.sounds);
    const root = raiz();
    const texto = (root?.textContent || '').replace(/\s+/g, ' ');
    res.playlist = {
      sons: sons.length,
      nomes: sons.map((s) => s.name),
      renderizados: sons.filter((s) => texto.includes(s.name)).length
    };
  }

  await espera(120);
  return res;
}

module.exports = {
  carregarCanonicos,
  camposAusentes,
  folhas,
  normalizarValor,
  mesmoValor,
  planejarAmostragem,
  tiposDescobertos,
  vereditoAmostra,
  evaluateUniversalLiveIntegrity,
  resumirCobertura,
  auditarDocumentoNaPagina
};
