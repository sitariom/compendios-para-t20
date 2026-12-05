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

/* ------------------------------------------------------------------ *
 * Camada 1 — helpers puros
 * ------------------------------------------------------------------ */

function carregarCanonicos() {
  return JSON.parse(fs.readFileSync(CANONICOS_PATH, 'utf8'));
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

  if (Array.isArray(def.sistema)) {
    for (const chave of def.sistema) if (!(chave in origemSistema)) faltando.push(chave);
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
function vereditoAmostra(resultado) {
  if (!resultado || resultado.erro) return false;
  if ((resultado.campos?.faltando || []).length) return false;
  if ((resultado.campos?.divergencias || []).length) return false;
  if ((resultado.rolagens || []).some((r) => !r.ok)) return false;
  if (resultado.efeitos && resultado.efeitos.ok === false) return false;
  if (resultado.macro && resultado.macro.erro) return false;
  if (resultado.playlist && !(resultado.playlist.sons > 0)) return false;
  if (resultado.paginas && resultado.paginas.some((p) => !p.chars)) return false;
  if (resultado.tabela && (resultado.tabela.naoSorteados || []).length) return false;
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
  try {
    doc = await comLimite(fromUuid(uuid), 10000, 'fromUuid');
  } catch (e) {
    res.erro = `fromUuid: ${String(e?.message || e)}`;
    return res;
  }
  if (!doc) {
    res.erro = `UUID não encontrado: ${uuid}`;
    return res;
  }

  /* ---- ficha ---- */
  try {
    await comLimite(doc.sheet.render(true), 8000, 'render');
  } catch (e) {
    res.erro = `render: ${String(e?.message || e)}`;
    return res;
  }
  await espera(350);
  res.rendered = true;

  const raiz = () => {
    const el = doc.sheet?.element;
    return el instanceof HTMLElement ? el : el?.[0] || null;
  };

  res.brokenImgs = [...document.querySelectorAll('.application img, .window-app img, dialog img')]
    .filter((img) => Boolean((img.getAttribute('src') || '').trim()) && img.complete && img.naturalWidth === 0)
    .map((img) => img.getAttribute('src'));

  /* ---- campos: coleta em todas as abas ---- */
  const naTela = {};
  const opcoesSelect = {};
  const coletar = () => {
    const root = raiz();
    if (!root) return;
    root.querySelectorAll('[name^="system."]').forEach((el) => {
      const nome = el.getAttribute('name');
      if (!nome) return;
      const valor = el.type === 'checkbox' ? Boolean(el.checked) : el.value;
      if (!(nome in naTela)) naTela[nome] = valor;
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
    divergencias.push({
      campo: caminho,
      documento: valor,
      tela,
      opcoes,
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

  const registrar = async (alvo, executar) => {
    const antes = cartoes.length;
    try {
      await comLimite(executar(), 9000, alvo);
      await espera(120);
      res.rolagens.push({ alvo, ok: cartoes.length > antes, cartao: cartoes.length > antes });
    } catch (e) {
      res.rolagens.push({ alvo, ok: false, erro: String(e?.message || e) });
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
        await registrar(`item ${doc.type}:${doc.name}`, () => doc.roll());
      }
    }
  } finally {
    ChatMessage.create = criarOriginal;
  }
  res.cartoes_chat = cartoes.length;

  /* ---- efeitos: todos, ida e volta ---- */
  const efeitos = lista(doc.effects);
  if (efeitos.length) {
    const detalhes = [];
    let ok = true;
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
    res.efeitos = { total: efeitos.length, ok, detalhes };
  }

  /* ---- tabela: todos os resultados ---- */
  if (doc.documentName === 'RollTable') {
    const resultados = lista(doc.results);
    const limite = Math.max(4, resultados.length * 4);
    for (let i = 0; i < limite; i++) {
      if (resultados.length && resultados.every((r) => r.drawn)) break;
      try {
        await comLimite(doc.draw({ displayChat: false }), 5000, 'draw');
      } catch {
        break;
      }
    }
    const naoSorteados = resultados.filter((r) => !r.drawn).map((r) => r.name || r.text || '(sem nome)');
    res.tabela = { total: resultados.length, naoSorteados };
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
  resumirCobertura,
  auditarDocumentoNaPagina
};
