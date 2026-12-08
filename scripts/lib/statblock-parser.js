#!/usr/bin/env node
/**
 * Parser de bloco de ficha Tormenta20 (ameaças) a partir do texto extraído do PDF.
 *
 * Formato de referência (Ameaças de Arton, p. 27):
 *
 *   Lefeu, Burodron
 *   Monstro (lefeu) Grande
 *   Iniciativa +16, Percepção +14, visão no escuro
 *   Defesa 35, Fort +21, Ref +16, Von +9, redução de dano 10
 *   Pontos de Vida 380
 *   Deslocamento 15m (10q)
 *   Corpo a Corpo Duas pinças +28 (2d8+13, 19) e duas garras +28 (1d8+13).
 *   Investida Rubra (Completa) O hurobakk faz uma investida...
 *   For 8, Des 3, Con 5, Int 1, Sab 2, Car –2
 *   Tesouro Nenhum.
 *   ND 9
 *
 * O parser só devolve bloco quando TODOS os campos obrigatórios aparecem (nome, tipo/tamanho,
 * Defesa com Fort/Ref/Von, Pontos de Vida, atributos e ND). Bloco incompleto é rejeitado com
 * motivo — nada é inferido.
 */

// `For` e `Fort` são a mesma linha de resistência: o Bestiário do Folclore imprime "Defesa 15, For
// +3, Ref +5, Von +0" e o parser exigia `Fort` — 6 fichas recusadas por causa de uma letra.
const RE_DEFESA = /Defesa\s+(\d+)\s*[;,]?\s*For(?:t|titude)?\s*([+-]\d+)\s*,\s*Ref\s*([+-]\d+)\s*,\s*Von\s*([+-]\d+)([^\n]*)/i;
const RE_PV = /Pontos de Vida\s+(\d+)/i;
const RE_PM = /\b(\d+)\s*PM\b/i;
const RE_ND = /\bND\s+(\d+)/;
const RE_INICIATIVA = /Iniciativa\s*([+-]\d+)\s*,\s*Percep[cç][ãa]o\s*([+-]\d+)([^\n]*)/i;
const RE_DESLOC = /Deslocamento\s+([^\n]+)/i;
const RE_TESOURO = /Tesouro\s+([^\n]+)/i;
// O sinal negativo muda de glifo conforme a diagramação: `-` (hífen), `−` (menos U+2212) e `–`
// (travessão U+2013, que a Dragon Brasil usa em "Int –4"). Aceitar os três é ler o que está impresso.
const SINAL = '[+\\-\\u2212\\u2013\\u2014]?';
// `Int —` é o valor IMPRESSO de quem não tem o atributo (construto, colosso). Exigir dígito
// derrubava a linha dos seis atributos: 35 fichas de Ameaças de Arton ficavam "incompletas".
const VALOR = `(?:${SINAL}\\d+|\\u2014|\\u2013|-)`;
const RE_ATRIBUTOS = new RegExp(
  `For\\s*(${VALOR})\\s*,\\s*Des\\s*(${VALOR})\\s*,\\s*Con\\s*(${VALOR})\\s*,\\s*Int\\s*(${VALOR})\\s*,\\s*Sab\\s*(${VALOR})\\s*,\\s*Car\\s*(${VALOR})`,
  'i'
);
const RE_TIPO_LINHA = /^(Monstro|Humanoide|Animal|Construto|Esp[íi]rito|Morto-Vivo|Drag[ãa]o|Dem[ôo]nio|Elemental|Planta|Inseto|Aberra[çc][ãa]o|Gigante|Lefeu|Besta)\b/i;
// A ficha de revista (Dragon Brasil) imprime o tipo como `raça nível, tamanho` — "Humano 4, Médio",
// "Anão 10, Médio", "Osteon 11, Médio" —, forma que não é nenhuma palavra da lista acima. Sem
// aceitá-la, as fichas da edição eram recusadas com "parser canônico não fechou o bloco".
const RE_TIPO_RACA = /^([A-ZÀ-Ú][\wÀ-ú'’-]+(?:\s*\([^)]{2,40}\))?)\s+\d{1,2}\s*,\s*(?:Min[úu]sculo|Mi[úu]do|Pequeno|M[ée]dio|Grande|Enorme|Colossal|Imenso)\b/i;

// Terceira forma, de DB-0178: `raca tamanho` sem nivel e sem virgula — "Minotauro Medio".
// A linha inteira precisa ser so isso, com o tamanho no fim.
const RE_TIPO_TAMANHO = /^([A-ZÀ-Ú][\wÀ-ú'’-]+(?:\s*\([^)]{2,40}\))?)\s+(Min[úu]sculo|Pequeno|M[ée]dio|Grande|Enorme|Colossal|Imenso)$/i;

/** Casa a linha de tipo nas tres formas e devolve o `match` (grupo 1 = palavra do tipo). */
function casarLinhaTipo(linha) {
  return RE_TIPO_LINHA.exec(linha) || RE_TIPO_RACA.exec(linha) || RE_TIPO_TAMANHO.exec(linha);
}

const TAMANHOS = {
  minúsculo: 'min',
  minusculo: 'min',
  imenso: 'enor',
  miúdo: 'min',
  miudo: 'min',
  pequeno: 'peq',
  médio: 'med',
  medio: 'med',
  grande: 'grd',
  enorme: 'enor',
  colossal: 'col'
};

const TIPOS = {
  monstro: 'mon',
  humanoide: 'hum',
  animal: 'ani',
  construto: 'con',
  'espírito': 'esp',
  espirito: 'esp',
  'morto-vivo': 'mort',
  'dragão': 'dra',
  dragao: 'dra',
  'demônio': 'demo',
  demonio: 'demo',
  elemental: 'ele',
  planta: 'pla',
  inseto: 'ins',
  'aberração': 'abe',
  aberracao: 'abe',
  gigante: 'gig',
  lefeu: 'lef',
  besta: 'bes'
};

const EXECUCOES_VALIDAS = new Set(['completa', 'movimento', 'reação', 'reacao', 'livre', 'padrão', 'padrao', 'passiva', 'especial']);

function normalizaTexto(s) {
  return String(s || '')
    .replace(/\u00ad/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/** Desfaz a hifenização de coluna: "perso-\nnalidade" -> "personalidade". */
function juntarHifenizacao(s) {
  return String(s || '').replace(/([a-záéíóúâêôãõç])-\s*\n\s*([a-záéíóúâêôãõç])/gi, '$1$2');
}

function numero(v) {
  if (v === undefined || v === null) return 0;
  // Os três glifos de sinal que a diagramação usa: hífen, menos (U+2212) e travessão (U+2013/U+2014).
  const n = Number(String(v).replace(/[\u2212\u2013\u2014]/g, '-').replace('+', ''));
  return Number.isFinite(n) ? n : 0;
}

/** Nome da ameaça: sobe até 3 linhas acima do tipo, descartando fragmento de frase. */
function escolherNome(antes, idxTipo) {
  for (let i = idxTipo - 1; i >= Math.max(0, idxTipo - 4); i--) {
    const linha = normalizaTexto(antes[i]);
    if (linha.length < 2 || linha.length > 70) continue;
    if (/^(de|do|da|dos|das|e|ou|com|para)\b/i.test(linha)) continue;
    if (/^[a-záéíóúâêôãõç]/.test(linha)) continue;
    if (/\d{2,}/.test(linha)) continue;
    if (/^(Corpo a Corpo|À Distância|Perícias|Tesouro|Deslocamento|Iniciativa)\b/i.test(linha)) continue;
    if (/^ND\s*\d/i.test(linha)) continue;
    return linha;
  }
  return null;
}

/**
 * Extrai UM bloco de ficha de uma janela de texto.
 * @returns {null|object} null quando falta campo obrigatório.
 */
function extrairBloco(texto, pagina) {
  const t = normalizaTexto(juntarHifenizacao(texto));
  const defesa = RE_DEFESA.exec(t);
  if (!defesa) return null;
  const pv = RE_PV.exec(t);
  if (!pv) return null;
  const nd = RE_ND.exec(t);
  if (!nd) return null;
  const atributos = RE_ATRIBUTOS.exec(t);
  if (!atributos) return null;

  const antes = t.slice(0, defesa.index).split(/\n/).map((l) => l.trim()).filter(Boolean);
  const linhaTipoIdx = [...antes].reverse().findIndex((l) => casarLinhaTipo(l));
  if (linhaTipoIdx === -1) return null;
  const idxTipo = antes.length - 1 - linhaTipoIdx;
  const linhaTipo = antes[idxTipo];
  const nome = escolherNome(antes, idxTipo);
  if (!nome) return null;

  const tipoPalavra = casarLinhaTipo(linhaTipo)[1].toLowerCase();
  const subtipo = (linhaTipo.match(/\(([^)]+)\)/) || [])[1] || '';
  const tamanhoPalavra =
    (linhaTipo.match(/\b(Minúsculo|Minusculo|Miúdo|Miudo|Pequeno|Médio|Medio|Grande|Enorme|Colossal|Imenso)\b/i) || [])[1] || '';
  const tamanho = TAMANHOS[String(tamanhoPalavra).toLowerCase()] || 'med';

  const ini = RE_INICIATIVA.exec(t);
  const desloc = RE_DESLOC.exec(t);
  const tesouro = RE_TESOURO.exec(t);
  const pm = RE_PM.exec(t);

  const corpo = t.slice(defesa.index);
  const habilidades = [];
  const reHab = /(?:^|\n)([A-ZÁÂÃÀÉÊÍÓÔÕÚÇ][^()\n]{2,45}?)\s*\((Completa|Movimento|Rea[cç][ãa]o|Livre|Padr[ãa]o|Passiva|Especial)\)\s*([^\n]+)/g;
  let mHab;
  while ((mHab = reHab.exec(corpo)) !== null) {
    const execucao = mHab[2].toLowerCase();
    if (!EXECUCOES_VALIDAS.has(execucao)) continue;
    habilidades.push({
      nome: normalizaTexto(mHab[1]),
      execucao,
      descricao: normalizaTexto(mHab[3])
    });
  }

  const cac = (t.match(/Corpo a Corpo\s+([^\n]+)/i) || [])[1] || '';
  const ad = (t.match(/[ÀA]\s+Dist[âa]ncia\s+([^\n]+)/i) || [])[1] || '';

  // Perícias treinadas citadas na ficha: "Perícias: Atletismo +14, Furtividade +10."
  const pericias = {};
  const linhaPericias = (t.match(/Per[íi]cias:?\s*([^\n]+)/i) || [])[1] || '';
  for (const par of linhaPericias.split(/[,;]/)) {
    const m = par.match(/([A-Za-zÀ-ú ()]+?)\s*([+-]\d+)/);
    if (m) pericias[normalizaTexto(m[1])] = numero(m[2]);
  }

  return {
    pagina,
    nome: normalizaTexto(nome).replace(/\s*\([^)]*\)\s*$/, ''),
    tipo: TIPOS[tipoPalavra] || 'mon',
    tipoPalavra,
    subtipo: normalizaTexto(subtipo),
    tamanho,
    defesa: numero(defesa[1]),
    fort: numero(defesa[2]),
    ref: numero(defesa[3]),
    von: numero(defesa[4]),
    extrasDefesa: normalizaTexto(defesa[5] || '').replace(/^[,\s]+/, ''),
    pv: numero(pv[1]),
    pm: numero(pm ? pm[1] : 0),
    nd: numero(nd[1]),
    iniciativa: ini ? numero(ini[1]) : null,
    percepcao: ini ? numero(ini[2]) : null,
    sentidos: ini ? normalizaTexto(ini[3] || '').replace(/^[,\s]+/, '') : '',
    deslocamento: desloc ? normalizaTexto(desloc[1]) : '',
    tesouro: tesouro ? normalizaTexto(tesouro[1]) : 'Nenhum',
    atributos: {
      for: numero(atributos[1]),
      des: numero(atributos[2]),
      con: numero(atributos[3]),
      int: numero(atributos[4]),
      sab: numero(atributos[5]),
      car: numero(atributos[6])
    },
    // Lista o atributo cujo valor impresso é travessão (`Int —`): vale 0 na ficha, mas quem lê o
    // ator precisa saber que o zero não foi medido — foi impresso como ausência.
    atributosTravessao: ['for', 'des', 'con', 'int', 'sab', 'car'].filter((_, i) =>
      /^[\u2014\u2013-]$/.test(String(atributos[i + 1] || '').trim())
    ),
    ataquescac: normalizaTexto(cac),
    ataquesad: normalizaTexto(ad),
    pericias,
    habilidades
  };
}

/**
 * Todos os blocos de ficha de um material.
 *
 * Uma página pode trazer mais de uma ameaça (duas colunas, duas fichas). O parser fatia o texto
 * em janelas delimitadas por cada linha `Defesa …, Fort …, Ref …, Von …` e tenta fechar o bloco
 * dentro da janela — nada é inferido de outra janela.
 */
function extrairBlocos(paginas) {
  const blocos = [];
  const rejeitadas = [];
  for (const { pagina, texto } of paginas) {
    const t = normalizaTexto(juntarHifenizacao(texto));
    if (!RE_DEFESA.test(t)) continue;
    const inicios = [];
    const re = new RegExp(RE_DEFESA.source, 'gi');
    let m;
    while ((m = re.exec(t)) !== null) inicios.push(m.index);
    for (let i = 0; i < inicios.length; i++) {
      const inicio = i === 0 ? 0 : inicios[i];
      const fim = i + 1 < inicios.length ? inicios[i + 1] : t.length;
      const bloco = extrairBloco(t.slice(inicio, fim), pagina);
      if (bloco) blocos.push(bloco);
      else rejeitadas.push({ pagina, motivo: 'BLOCO_INCOMPLETO' });
    }
  }
  return { blocos, rejeitadas };
}

module.exports = { extrairBloco, extrairBlocos, juntarHifenizacao, normalizaTexto };
