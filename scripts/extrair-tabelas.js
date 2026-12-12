#!/usr/bin/env node
/**
 * Extrator CONSERVADOR de tabelas de rolagem a partir do texto extraído do PDF.
 *
 * Regra de aceitação (nada é inventado):
 *  1. a página manda rolar um dado — `role 1dN` / `1dN para determinar`;
 *  2. existem entradas numeradas `1)`, `2)`, … contíguas de 1 a N;
 *  3. **N é igual à face do dado** (`1d4` com 4 entradas). Se não bater, não entra.
 *
 * Sem essas três provas o material continua `PENDENTE` no veredito — a fila é honesta.
 *
 * Uso:
 *   node scripts/extrair-tabelas.js --material DB-0230
 *   node scripts/extrair-tabelas.js --all-pendentes --apply [--limite N]
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { ClassicLevel } = require('classic-level');
const { detectarTabelasOrdinais } = require('./tabelas-ordinais');
const { generateId } = require('./create-entry');
const { resolveTargetPack } = require('./catalogo-init');
const { registrarPack: registrarPackDoModulo } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo/materiais');
const MODULE_PATH = path.join(ROOT, 'module.json');

/** Lê a extração do material: layout (preferido), comprimida ou plana. */
function lerExtracao(materialId) {
  const dir = path.join(MATERIAIS_DIR, materialId);
  const layout = path.join(dir, 'extracao-layout.json.gz');
  const gz = path.join(dir, 'extracao.json.gz');
  const plano = path.join(dir, 'extracao.json');
  const comoPaginas = (dados) =>
    (dados.paginas || []).map((pg) => ({
      pagina: pg.pagina,
      texto: pg.texto_layout || pg.texto || ''
    }));
  if (fs.existsSync(layout)) return comoPaginas(JSON.parse(zlib.gunzipSync(fs.readFileSync(layout)).toString('utf8')));
  if (fs.existsSync(gz)) return comoPaginas(JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8')));
  if (fs.existsSync(plano)) {
    const dados = JSON.parse(fs.readFileSync(plano, 'utf8'));
    if (Array.isArray(dados.paginas) && dados.paginas.length) return comoPaginas(dados);
  }
  return null;
}

// Aceita as três formas que a diagramação usa para numerar entrada de tabela:
// `1) texto`, `1. texto` e `1 – texto`. A faixa `1-2` fica de fora (sem espaço após o traço),
// porque é intervalo de resultado, não entrada — aceitá-la exigiria inventar o texto.
const RE_ENTRADA = /^(\d{1,2})\s*(?:[).]\s*|[–-]\s+)(\S.*)$/;
// Entrada em FAIXA com texto impresso: `7-8) Calmaria` (DB #207 p. 71). Aqui nada é inventado — a
// faixa e o texto estão na fonte; é a linha que cobre dois resultados de uma vez. Antes, a tabela
// parecia ter 6 entradas para um `1d8` e era recusada pela regra `N = face`.
const RE_ENTRADA_FAIXA = /^(\d{1,2})\s*[–—-]\s*(\d{1,2})\s*[).]\s*(\S.*)$/;

/** Marcador de entrada em uma linha: número simples ou faixa com texto. */
function entradaDaLinha(linha) {
  const l = String(linha || '').trim();
  const faixa = RE_ENTRADA_FAIXA.exec(l);
  if (faixa) {
    const de = Number(faixa[1]);
    const ate = Number(faixa[2]);
    if (ate > de) return { numero: de, ate, resto: faixa[3] };
  }
  const simples = RE_ENTRADA.exec(l);
  if (simples) return { numero: Number(simples[1]), ate: Number(simples[1]), resto: simples[2] };
  return null;
}
// A instrução aparece nas duas formas: imperativo (`Role 1d8`) e infinitivo depois de "deve/pode/
// peça para" (`um jogador deve rolar 1d6 e conferir a tabela abaixo` — DB #147 p. 19). Aceitar só o
// imperativo escondia tabelas inteiras. A triagem de tipos já aceitava as duas, então o extrator era
// o lado estreito da régua.
const RE_ROLAGEM = /rol(?:e|ar|em)\s*1d(\d+)|1d(\d+)\s*(?:para|na tabela)/i;
// Campo de ficha encerra a entrada SÓ quando vem com valor (`Pontos de Vida 36`); a mesma
// palavra em prosa (`pontos de vida por 1 rodada.`) é conteúdo da tabela e não pode cortar.
const RE_PARADA = /^(for|des|con|int|sab|car)\s*[−–-]?\s*\d|^(per[ií]cias|equipamento|tesouro|magias|iniciativa|defesa|pontos de vida|deslocamento|corpo a corpo|nd)\s*[:.]?\s*\d/i;
const RE_TITULO = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9][A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9\s'’\-–:,.!?]{5,}$/;

// Rótulo de campo da caixa de perigo vem separado do texto por espaçamento largo
// (`Objetivo  Exterminar a horda`, `Efeito  No início de seu turno`). Sem cortar aqui, a última
// entrada da tabela engole a caixa inteira.
const RE_ROTULO_CAMPO = /^[A-ZÀ-Ú][A-Za-zÀ-ú]{2,15}\s{2,}\S/;

/** Junta o texto de uma entrada até a próxima entrada/cabeçalho. */
function textoDaEntrada(linhas, inicio) {
  const marcador = entradaDaLinha(linhas[inicio]);
  const partes = [marcador ? marcador.resto.trim() : linhas[inicio].trim()];
  for (let i = inicio + 1; i < linhas.length; i++) {
    const l = linhas[i].trim();
    if (!l) break;
    if (entradaDaLinha(l)) break;
    if (RE_TITULO.test(l)) break;
    if (RE_PARADA.test(l)) break;
    if (RE_ROTULO_CAMPO.test(l)) break;
    // Título do artigo seguinte entra na mesma coluna do texto: linha curta, sem pontuação
    // final, logo depois de uma frase fechada. Sem isso, a última entrada da tabela engole o
    // cabeçalho alheio ("Mordida Descendente (Movimento)", "Vampirismo Oportuno").
    // Título de entrada terminado em `?`/`!` (`4) Foi você?`) abre parágrafo: a primeira linha
    // do corpo vem logo abaixo e é curta — tratá-la como título alheio cortava a entrada no título.
    const tituloComCorpo = partes.length === 1 && /[?!]$/.test(partes[0]);
    const anteriorFechada = !tituloComCorpo && /[.!?]$/.test(partes[partes.length - 1]);
    if (anteriorFechada && l.length <= 45 && !/[.,;:!?]$/.test(l)) break;
    partes.push(l);
    if (partes.join(' ').length > 1200) break;
  }
  // Hifenização de fim de linha do PDF (`sau- dável`, `dei- xando`) não é hífen da palavra: juntar
  // é transcrever fielmente. Traço seguido de espaço em fim de coluna é sempre quebra tipográfica.
  const juntado = partes
    .join(' ')
    .replace(/([A-Za-zÀ-ÿ])-\s+([a-zà-ÿ])/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  return cortarAntesDeHabilidade(juntado);
}

// A última entrada da tabela pode vir na mesma linha do cabeçalho da habilidade seguinte
// ("... 1d4 rodadas). Mordida Descendente (Movimento) O tirano faz ..."). Cabeçalho de habilidade
// de criatura é sempre `Nome (Ação)`, com uma das ações do sistema — corte só nesse padrão.
const ACOES = 'Movimento|Padrão|Reação|Livre|Completa|Passiva|Movimento ou Padrão|Padrão ou Movimento';
const RE_HABILIDADE_SEGUINTE = new RegExp(String.raw`\.\s+[A-ZÀ-Ú][\wÀ-ú'’-]+(?:\s+[\wÀ-ú'’-]+){0,3}\s*\((?:${ACOES})\)`);

function cortarAntesDeHabilidade(texto) {
  const m = RE_HABILIDADE_SEGUINTE.exec(texto);
  if (!m) return texto;
  return texto.slice(0, m.index + 1).trim();
}

/**
 * Detecta tabelas prováveis numa página.
 * @param {{pagina: number, texto: string}} pg
 * @returns {Array<{nome: string, formula: string, itens: Array<{range:[number,number], texto:string}>, pagina: number}>}
 */
function tabelaDeUmaRolagem(pg, linhaRolagem, face) {
  const texto = String(pg.texto || '');
  const linhas = texto.split(/\r?\n/);
  const indices = [];
  for (let i = 0; i < linhas.length; i++) if (entradaDaLinha(linhas[i])) indices.push(i);
  if (indices.length < 2) return null;

  // A instrução de rolagem tem de estar colada na ENTRADA 1 (até 8 linhas antes dela: o texto
  // costuma explicar o efeito em 3-5 linhas antes de numerar).
  // Sem isso, uma página com `role 1d4` numa caixa e uma lista numerada de outra matéria vira
  // "tabela" — foi o caso da DB #196 p. 68 (Granada de Chamas com 3d6+8).
  // A entrada 1 é procurada, não presumida: parágrafo quebrado pode começar com `25).` (DB #174
  // p. 26) e seria tomado como primeira entrada, escondendo a tabela de verdade.
  if (linhaRolagem < 0) return null;
  const primeiraEntrada = indices.find((idx) => {
    const marcador = entradaDaLinha(linhas[idx]);
    return marcador.numero === 1 && idx > linhaRolagem && idx - linhaRolagem <= 8;
  });
  if (primeiraEntrada === undefined) return null;

  // Só a primeira sequência contígua 1..N da página (tabelas vizinhas viram outra página/entrada).
  const itens = [];
  const inicio = primeiraEntrada;
  let ultimoAceito = inicio;
  let cobertura = 0;
  for (const idx of indices.filter((i) => i >= inicio)) {
    const entrada = entradaDaLinha(linhas[idx]);
    if (entrada.numero !== cobertura + 1) {
      // Número solto no meio da tabela (rodapé `20)`, número de página) não pode descartar as
      // entradas seguintes. Só continua pulando enquanto o salto for curto: entrada de outra
      // tabela/coluna distante encerra a busca.
      if (idx - ultimoAceito > 8) break;
      continue;
    }
    ultimoAceito = idx;
    const corpo = textoDaEntrada(linhas, idx);
    // Entrada de tabela pode ser UMA palavra (`1. Sangue` na tabela de elemento): exigir 10
    // caracteres recusava a tabela inteira, e a página ficava `LISTA_PARCIAL` para sempre.
    // O que não pode entrar é entrada vazia ou só pontuação.
    if (corpo.replace(/[^A-Za-zÀ-ÿ0-9]/g, '').length < 2) {
      itens.length = 0;
      break;
    }
    itens.push({ range: [entrada.numero, entrada.ate], texto: corpo });
    cobertura = entrada.ate;
  }
  if (cobertura !== face) return null;

  let nome = null;
  for (let i = inicio - 1; i >= 0 && i >= inicio - 15; i--) {
    const l = linhas[i].trim();
    if (RE_TITULO.test(l) && l.length >= 6) {
      const candidato = l.replace(/\s{2,}/g, ' ').trim();
      // `VD 180` é rótulo de ficha, não título de tabela; título de tabela não termina em número.
      if (!/\b(VD|ND|CD|PV|PM|PE)\b/i.test(candidato) && !/\d\s*$/.test(candidato)) {
        // Título quebrado em duas linhas: `PRÉDIO OCUPADO` / `POR CRIATURAS`. A segunda começa com
        // conectivo, então o nome da tabela é a junção das duas — sozinha ela não significa nada.
        const anterior = i > 0 ? linhas[i - 1].trim() : '';
        if (/^(POR|DE|DO|DA|DOS|DAS|E|OU|COM|PARA|EM)\b/i.test(candidato) && RE_TITULO.test(anterior)) {
          nome = `${anterior.replace(/\s{2,}/g, ' ').trim()} ${candidato}`;
        } else {
          nome = candidato;
        }
        break;
      }
    }
  }
  return { nome, formula: `1d${face}`, itens, pagina: pg.pagina, textoPagina: texto };
}

/**
 * Procura tabela em CADA marcador de rolagem da página, não só no primeiro.
 *
 * DB #226 p. 70 imprime `Role 1d8 ... Caso não tenha acesso, role 1d6.` antes da lista de 6
 * encontros: olhando só o primeiro marcador a tabela era recusada por face errada, e a página ficava
 * `LISTA_PARCIAL` para sempre. A aceitação continua dura (1..N contíguos e N = face).
 */
function detectarTabelasNaPagina(pg) {
  const linhas = String(pg.texto || '').split(/\r?\n/);
  for (let i = 0; i < linhas.length; i++) {
    const re = new RegExp(RE_ROLAGEM.source, 'gi');
    let m;
    while ((m = re.exec(linhas[i]))) {
      const face = Number(m[1] || m[2]);
      if (!Number.isInteger(face) || face < 2) continue;
      const tabela = tabelaDeUmaRolagem(pg, i, face);
      if (tabela) return [tabela];
    }
  }
  return [];
}

/**
 * Tabela impressa como LISTA CORRIDA: `Role 1d6: 1) +2 em testes de ataque; 2) +2 em rolagens
 * de dano; 3) ...` — as entradas não começam linha, então a regra de entrada numerada no
 * começo da linha nunca as vê e a tabela vira `LISTA_QUEBRADA` para sempre (HEROIS p. 188:
 * as seis entradas estão lá, cinco delas no meio da linha).
 *
 * A aceitação é a mesma das outras formas: entradas numeradas 1..N **contíguas** e N = face.
 * O texto de cada entrada é verbatim até o próximo número; o que sobrar de prosa depois do
 * último ponto final fica fora, porque é o parágrafo que continua a matéria.
 */
function listaCorridaDeUmaRolagem(pg, linhaRolagem, face) {
  const texto = String(pg.texto || '');
  const linhasTodas = texto.split(/\r?\n/);
  const deslocamento = linhasTodas.slice(0, linhaRolagem).join('\n').length + (linhaRolagem > 0 ? 1 : 0);
  const m = RE_ROLAGEM.exec(texto.slice(deslocamento));
  if (!m) return null;
  const inicio = deslocamento + m.index + m[0].length;
  const trecho = texto.slice(inicio, inicio + 1500);
  const plano = trecho.replace(/-\s*\n\s*/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ');

  const marcas = [];
  // `1) texto` e `1 - texto` são a mesma coisa impressa de duas formas; `–` é travessão.
  const re = /(?:^|[\s;:])(\d{1,2})(?:\)|\s*[-–—])\s+/g;
  let achado;
  while ((achado = re.exec(plano))) marcas.push({ numero: Number(achado[1]), inicio: achado.index, fim: re.lastIndex });
  if (!marcas.length || marcas[0].numero !== 1) return null;

  const itens = [];
  for (let i = 0; i < marcas.length; i++) {
    if (marcas[i].numero !== itens.length + 1) break;
    const fim = i + 1 < marcas.length ? marcas[i + 1].inicio : plano.length;
    let corpo = plano.slice(marcas[i].fim, fim).trim();
    corpo = corpo.replace(/[;,]$/g, '').trim();
    // Prosa da matéria retoma depois de um ponto final seguido de maiúscula: corta aí.
    const prosa = /\.\s+[A-ZÀ-Ú]/.exec(corpo);
    if (prosa) corpo = corpo.slice(0, prosa.index + 1).trim();
    if (corpo.length < 3) return null;
    itens.push({ range: [marcas[i].numero, marcas[i].numero], texto: corpo.slice(0, 600) });
  }
  if (itens.length !== face) return null;

  const linhas = texto.split(/\r?\n/);
  let nome = null;
  for (let i = linhaRolagem - 1; i >= 0 && i >= linhaRolagem - 15; i--) {
    const l = linhas[i].trim();
    if (RE_TITULO.test(l) && l.length >= 6) {
      nome = l.replace(/\s{2,}/g, ' ').trim();
      break;
    }
  }
  return { nome, formula: `1d${face}`, itens, pagina: pg.pagina, textoPagina: texto };
}

function detectarListaCorrida(pg) {
  const linhas = String(pg.texto || '').split(/\r?\n/);
  for (let i = 0; i < linhas.length; i++) {
    const re = new RegExp(RE_ROLAGEM.source, 'gi');
    let m;
    while ((m = re.exec(linhas[i]))) {
      const face = Number(m[1] || m[2]);
      if (!Number.isInteger(face) || face < 2) continue;
      const tabela = listaCorridaDeUmaRolagem(pg, i, face);
      if (tabela) return [tabela];
    }
  }
  return [];
}

/**
 * Tabela que atravessa a virada de página: a página p imprime 1..k e a p+1 imprime k+1..N.
 *
 * A regra de aceitação continua a mesma (dado + 1..N + N = face); o que muda é o texto de entrada,
 * que passa a ser a concatenação de duas páginas consecutivas. Só tenta a junção quando **nenhuma**
 * das duas páginas tem tabela sozinha — senão a mesma tabela entraria duas vezes.
 *
 * @param {Array<{pagina:number, texto:string}>} paginas
 * @returns {Array<{nome:string|null, formula:string, itens:Array, pagina:number, paginas:number[], textoPagina:string}>}
 */
function detectarTabelasEmPaginas(paginas = []) {
  const achadas = [];
  // A lista corrida é a ÚLTIMA tentativa: página que já fechou tabela com entrada numerada no
  // começo da linha não pode render uma segunda tabela pelo mesmo texto.
  const sozinhas = paginas.map((pg) => {
    const normais = detectarTabelasNaPagina(pg);
    return normais.length ? normais : detectarListaCorrida(pg);
  });
  for (let i = 0; i < paginas.length; i++) {
    for (const t of sozinhas[i]) achadas.push({ ...t, paginas: [paginas[i].pagina] });
    if (i + 1 >= paginas.length) continue;
    if (sozinhas[i].length || sozinhas[i + 1].length) continue;
    const juntada = detectarTabelasNaPagina({
      pagina: paginas[i].pagina,
      texto: `${paginas[i].texto || ''}
${paginas[i + 1].texto || ''}`
    });
    for (const t of juntada) achadas.push({ ...t, paginas: [paginas[i].pagina, paginas[i + 1].pagina] });

    // Tabela que ocupa TRÊS páginas (entradas 1..3 na primeira, 4..6 na segunda, 7..8 na terceira).
    // Só tenta quando as três páginas estão limpas: qualquer tabela isolada em uma delas já foi
    // capturada acima e a junção tripla a duplicaria.
    if (!juntada.length && i + 2 < paginas.length && !sozinhas[i + 2].length) {
      const tripla = detectarTabelasNaPagina({
        pagina: paginas[i].pagina,
        texto: `${paginas[i].texto || ''}
${paginas[i + 1].texto || ''}
${paginas[i + 2].texto || ''}`
      });
      for (const t of tripla) {
        achadas.push({ ...t, paginas: [paginas[i].pagina, paginas[i + 1].pagina, paginas[i + 2].pagina] });
      }
    }
  }
  // A junção de páginas pode remontar exatamente a tabela que uma das páginas já fechava
  // (CORAÇÃO DE RUBI p. 70/71): duas cópias com os mesmos itens entram como se fossem duas tabelas.
  // A mesma tabela pode ser remontada por 2 e por 3 páginas (o join triplo começa uma página
  // antes). A citação de página tem de ser a MENOR janela que fecha a tabela — senão a tabela da
  // DB #207 p. 70-71 sai citada como p. 69.
  const porChave = new Map();
  for (const t of achadas) {
    const chave = `${t.formula}|${t.itens.map((i) => i.texto).join('|')}`;
    const atual = porChave.get(chave);
    if (!atual || t.paginas.length < atual.paginas.length) porChave.set(chave, t);
  }
  return [...porChave.values()];
}

/** Nome legível quando o PDF imprime o cabeçalho com letras espaçadas ("NA TUREZA DO PESADELO").
 *
 * Só junta duas partes quando a junção existe de fato no texto da página (`natureza` no corpo do
 * artigo) — evita transformar "DO PESADELO" em "DOPESADELO".
 */
function normalizarNome(nome, material, pagina, textoPagina = '') {
  if (!nome) return `Tabela — ${material.titulo}, p. ${pagina}`;
  const tokens = nome.replace(/\s+/g, ' ').trim().split(' ');
  const juntos = [];
  for (const token of tokens) {
    const anterior = juntos[juntos.length - 1];
    const podeJuntar =
      anterior &&
      /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{1,2}$/.test(anterior) &&
      /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,}$/.test(token) &&
      new RegExp(`\\b${(anterior + token).toLowerCase()}\\b`, 'i').test(textoPagina);
    if (podeJuntar) juntos[juntos.length - 1] = anterior + token;
    else juntos.push(token);
  }
  const compacto = juntos.join(' ');
  return compacto
    .toLowerCase()
    .replace(/(^|\s)([a-záéíóúâêôãõç])/g, (_, pre, c) => pre + c.toUpperCase());
}

function docTabela(material, tabela, indice) {
  const id = generateId();
  const nome = normalizarNome(tabela.nome, material, tabela.pagina, tabela.textoPagina);
  const results = tabela.itens.map((item) => generateId());
  const doc = {
    _id: id,
    name: `${nome} (${material.titulo})`,
    img: 'icons/svg/d20-grey.svg',
    description: `<p>Tabela de rolagem transcrita de <em>${material.titulo}</em>, p. ${tabela.pagina}. Role ${tabela.formula}.</p>`,
    results,
    formula: tabela.formula,
    replacement: true,
    displayRoll: true,
    folder: null,
    sort: 100000 + indice * 1000,
    ownership: { default: 0 },
    flags: { tormenta20: { source: material.titulo }, compendios: { gerado_por: 'extrair-tabelas', pagina: tabela.pagina } },
    _stats: {
      coreVersion: '13.351',
      systemId: 'tormenta20',
      systemVersion: '1.5.015',
      createdTime: Date.now(),
      modifiedTime: Date.now(),
      lastModifiedBy: null
    }
  };
  const subdocs = tabela.itens.map((item, i) => [
    `!tables.results!${id}.${results[i]}`,
    { _id: results[i], type: 'text', text: item.texto, img: 'icons/svg/d20-grey.svg', weight: 1, range: item.range, drawn: false }
  ]);
  return { key: `!tables!${id}`, doc, subdocs };
}

function destinoDoMaterial(material, mod) {
  const packName = resolveTargetPack(material.id, 'RollTable');
  if (material.id.startsWith('DB-')) {
    const edicao = Number(material.edicao || material.id.replace('DB-', ''));
    return { packName, packPath: `packs/revistas/dragao-brasil/edicao-${edicao}/${packName}`, folderRaiz: 'Dragão Brasil', folderNome: `Edição ${edicao}` };
  }
  if (material.id.startsWith('RT20-')) {
    const edicao = Number(material.id.replace('RT20-', ''));
    const pad = String(edicao).padStart(2, '0');
    const campanhaSlug = edicao <= 20 ? 'duelo-de-dragoes' : 'fulgor-dos-deuses';
    const campanhaNome = edicao <= 20 ? 'Duelo de Dragões' : 'Fúlgor dos Deuses';
    return {
      packName,
      packPath: `packs/revistas/revista-tormenta-20/${campanhaSlug}/edicao-${pad}/${packName}`,
      folderRaiz: 'Revista Tormenta 20',
      folderCampanha: campanhaNome,
      folderNome: `Edição ${pad}`
    };
  }
  // Publicação: herda o diretório e a pasta do pack irmão do mesmo material (convenção do módulo).
  const prefixo = packName.replace(/-tabelas$/, '');
  const irmao = ((mod && mod.packs) || []).find((pk) => pk.name.startsWith(prefixo + '-'));
  const dir = irmao ? path.posix.dirname(irmao.path) : `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Publicações';
  let folderNome = material.titulo;
  for (const raiz of (mod && mod.packFolders) || []) {
    const sub = (raiz.folders || []).find((f) => irmao && (f.packs || []).includes(irmao.name));
    if (sub) { folderRaiz = raiz.name; folderNome = sub.name; break; }
    if (irmao && (raiz.packs || []).includes(irmao.name)) { folderRaiz = raiz.name; break; }
  }
  return { packName, packPath: `${dir}/${packName}`, folderRaiz, folderNome };
}

/**
 * Decide se o pack pode receber as tabelas. Pack com tabela de autoria manual fica intocado;
 * pack gerado por este script é limpo e regravado (idempotência com texto corrigido).
 */
async function prepararPack(packPath, aplicar) {
  const abs = path.join(ROOT, packPath);
  if (!fs.existsSync(abs)) return { podeEscrever: true, existente: false };
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  try {
    const tabelas = [];
    for await (const [k, v] of db.iterator()) if (String(k).startsWith('!tables!')) tabelas.push(v);
    if (!tabelas.length) return { podeEscrever: true, existente: true };
    const todasGeradas = tabelas.every(
      (t) => t.flags && t.flags.compendios && t.flags.compendios.gerado_por === 'extrair-tabelas'
    );
    if (!todasGeradas) return { podeEscrever: false, motivo: 'pack tem tabela de autoria manual' };
    if (aplicar) {
      const ids = new Set(tabelas.map((t) => t._id));
      const apagar = [];
      for await (const [k] of db.iterator()) {
        const chave = String(k);
        if (chave.startsWith('!tables!') && ids.has(chave.split('!').pop())) apagar.push(chave);
        else if (chave.startsWith('!tables.results!') && ids.has(chave.split('!')[2].split('.')[0])) apagar.push(chave);
      }
      for (const chave of apagar) await db.del(chave);
    }
    return { podeEscrever: true, existente: true, regenerado: true };
  } finally {
    await db.close();
  }
}

async function gravar(material, destino, tabelas) {
  const abs = path.join(ROOT, destino.packPath);
  fs.mkdirSync(abs, { recursive: true });
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  try {
    const docs = tabelas.map((t, i) => docTabela(material, t, i));
    for (const d of docs) {
      await db.put(d.key, d.doc);
      for (const [k, v] of d.subdocs) await db.put(k, v);
    }
    return docs;
  } finally {
    await db.close();
  }
}

function registrarPack(mod, destino, material) {
  return registrarPackDoModulo(mod, {
    packName: destino.packName,
    label: `Tabelas (${material.id})`,
    packPath: destino.packPath,
    type: 'RollTable',
    folderRaiz: destino.folderRaiz,
    folderNome: destino.folderNome
  });
}

async function main() {
  const argv = process.argv;
  const aplicar = argv.includes('--apply');
  const materialArg = argv.indexOf('--material') > -1 ? argv[argv.indexOf('--material') + 1] : null;
  const limite = argv.indexOf('--limite') > -1 ? Number(argv[argv.indexOf('--limite') + 1]) : Infinity;

  const catalogo = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo/catalogo.json'), 'utf8'));
  const vereditos = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo/vereditos.json'), 'utf8'));

  let alvos;
  if (materialArg) {
    const m = catalogo.materiais[materialArg];
    if (!m) throw new Error(`material ${materialArg} não está no catálogo`);
    alvos = [m];
  } else {
    alvos = vereditos.materiais
      .filter((v) => v.tipos.tabelas.veredito === 'PENDENTE')
      .map((v) => catalogo.materiais[v.id])
      .filter(Boolean)
      .slice(0, limite);
  }

  let totalTabelas = 0;
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  let modMudou = false;

  for (const material of alvos) {
    const paginas = lerExtracao(material.id);
    if (!paginas) {
      console.log(`⚠️  ${material.id}: sem extração em disco`);
      continue;
    }
    const destino = destinoDoMaterial(material, mod);
    const estado = await prepararPack(destino.packPath, aplicar);
    if (!estado.podeEscrever) {
      console.log(`⏭️  ${material.id}: ${estado.motivo} — intocado`);
      continue;
    }
    // Duas leituras, nenhuma inventada: a tabela ORDINAL (caixa com `1D10` + uma linha por
    // resultado, que o extrator de linhas não vê) e a numerada clássica. Na página em que a ordinal
    // existe, a numerada é descartada — ali a lista numerada é a DESCRIÇÃO dos resultados
    // (`1. ESTAMOS SENDO / OBSERVADOS!`), não a tabela.
    const ordinais = detectarTabelasOrdinais(material.id);
    const paginasOrdinais = new Set(ordinais.map((t) => t.pagina));
    const numeradas = detectarTabelasEmPaginas(paginas).filter((t) => !paginasOrdinais.has(t.pagina));
    const tabelas = [...ordinais, ...numeradas];
    // Rótulo de coluna repete entre páginas (`ENCONTRO` em quatro tabelas): sem a página no nome,
    // o pack ficaria com quatro documentos homônimos. Só desambigua quando há repetição.
    const contagemNomes = new Map();
    for (const t of tabelas) if (t.nome) contagemNomes.set(t.nome, (contagemNomes.get(t.nome) || 0) + 1);
    for (const t of tabelas) if (t.nome && contagemNomes.get(t.nome) > 1) t.nome = `${t.nome} — p. ${t.pagina}`;
    if (!tabelas.length) continue;
    totalTabelas += tabelas.length;
    if (!aplicar) {
      console.log(`[dry-run] ${material.id}: ${tabelas.length} tabela(s) — ${tabelas.map((t) => t.nome || '?' + t.formula).join(' | ')}`);
      continue;
    }
    await gravar(material, destino, tabelas);
    if (registrarPack(mod, destino, material)) modMudou = true;
    console.log(`✅ ${material.id}: ${tabelas.length} tabela(s) em ${destino.packPath}`);
  }

  if (aplicar && modMudou) fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  console.log(`\ntabelas detectadas: ${totalTabelas}${aplicar ? ' (gravadas)' : ' [dry-run]'}`);
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ extrair-tabelas:', erro.message);
    process.exit(1);
  });
}

module.exports = {
  detectarTabelasNaPagina,
  detectarListaCorrida,
  detectarTabelasEmPaginas,
  entradaDaLinha,
  normalizarNome,
  destinoDoMaterial,
  lerExtracao
};
