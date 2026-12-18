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

// O sinal negativo muda de glifo conforme a diagramação: `-` (hífen), `−` (menos U+2212) e `–`
// (travessão U+2013, que a Dragon Brasil usa em "Von –1"). Aceitar os três é ler o que está
// impresso — vale para as resistências da Defesa e para os seis atributos.
const SINAL = '[+\\-\\u2212\\u2013\\u2014]?';
const RESISTENCIA = `${SINAL}\\d+`;
// `For` e `Fort` são a mesma linha de resistência: o Bestiário do Folclore imprime "Defesa 15, For
// +3, Ref +5, Von +0" e o parser exigia `Fort` — 6 fichas recusadas por causa de uma letra.
const RE_DEFESA = new RegExp(
  `Defesa\\s+(\\d+)\\s*[;,]?\\s*For(?:t|titude)?\\s*(${RESISTENCIA})\\s*,\\s*Ref\\s*(${RESISTENCIA})\\s*,\\s*Von\\s*(${RESISTENCIA})([^\\n]*)`,
  'i'
);
const RE_PV = /Pontos de Vida\s+(\d+)/i;
const RE_PM = /\b(\d+)\s*PM\b/i;
const RE_ND = /\bND\s+(\d+(?:\/\d+)?)/;
const RE_INICIATIVA = /Iniciativa\s*([+-]\d+)\s*,\s*Percep[cç][ãa]o\s*([+-]\d+)([^\n]*)/i;
const RE_DESLOC = /Deslocamento\s+([^\n]+)/i;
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
    // Aceita versalete misto (ex.: "aranha GIGanTe") se tiver maiúsculas internas, mas rejeita prosa minúscula
    if (/^[a-záéíóúâêôãõç]/.test(linha) && !/[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(linha)) continue;
    if (/\d{2,}/.test(linha)) continue;
    if (/^(Corpo a Corpo|À Distância|Perícias|Tesouro|Deslocamento|Iniciativa)\b/i.test(linha)) continue;
    if (/^ND\s*\d/i.test(linha)) continue;
    return linha;
  }
  return null;
}

/**
 * Campo que a diagramação imprime em VÁRIAS linhas (`Tesouro`, `Corpo a Corpo`).
 *
 * A ficha de revista quebra a linha onde couber: em DB-0207 o tesouro de Arrax vira
 * `tesouro 2 peças de osso de dragão (CD 21` + `para extrair, cada peça equivale a um couro ...`,
 * e o ataque vira `Mordida x2 +20 (2d6+10, 19) e` + `cauda +20 (1d12+5, 19).`. Ler só a primeira
 * linha gravava o campo pela metade — o ator nascia com `tesouro` cortado em "(CD 21".
 *
 * A regra é a do leitor: continua enquanto a linha não fecha a frase (ponto no fim) e a próxima
 * não abre linha nova em maiúscula (nome de habilidade). Uma regex com `i` não distingue
 * `cauda +20 ...` (continuação) de `Investida de Valíria ...` (campo novo), porque `[A-Z]` passa
 * a casar minúsculas.
 *
 * @param {string} texto texto já normalizado, com quebras de linha
 * @param {RegExp} rotulo regex consumida até o começo do valor
 * @param {boolean} fecharEmPonto quando `false` (tesouro) o valor já é a frase inteira
 * @returns {string} valor em uma linha, ou '' quando o rótulo não aparece
 */
const ROTULO_DE_CAMPO = /^(cor[Pp]o a [Cc]or[Pp]o|[ÀA]\s+[Dd][Ii]st|[Pp]er[íi]cias|[Tt]esouro|[Ee]quipamento|[Ii]niciativa|Defesa|Pontos|[Dd]eslocamento|[Ff]or\s*[+\-\u2212\u2013]?\d+|ND)\b/;

function campoDeVariasLinhas(texto, rotulo, fecharEmPonto = true) {
  const achado = rotulo.exec(texto);
  if (!achado) return '';
  const linhas = texto.slice(achado.index + achado[0].length).split('\n');
  const partes = [];
  for (const bruta of linhas) {
    // O ataque pode dividir a linha com a habilidade seguinte ("... (3d6+13, x3). burro
    // Demais..."): corta no `).` que fecha a expressão de dano.
    const corteInterno = bruta.search(/\)\./);
    const linha = (corteInterno > 0 ? bruta.slice(0, corteInterno + 2) : bruta).trim();
    if (partes.length && /^[A-ZÀ-Ú]/.test(linha)) break;
    // Rótulo de outro campo sempre interrompe, mesmo em minúsculas: o deslocamento de
    // Arrax é seguido de `corPo a corpo ...` e sem esta parada o movimento engolia o ataque.
    if (partes.length && ROTULO_DE_CAMPO.test(linha)) break;
    partes.push(linha);
    if (fecharEmPonto && /\.\s*$/.test(linha)) break;
    // Ataque que fecha no parêntese de dano está completo mesmo sem ponto final: em DB-0157
    // o Guarda do Portão imprime `Machado de guerra +17 (3d6+13, x3)` e a linha seguinte é prosa
    // da habilidade, que sem esta parada entrava no campo de ataque.
    if (fecharEmPonto && /\)\s*$/.test(linha) && /[+-]\d+\s*\(/.test(linha)) break;
    if (!fecharEmPonto && /[.)]\s*$/.test(linha)) break;
    if (partes.length >= 6) break;
  }
  return partes.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Recorte que junta DUAS fichas na mesma janela.
 *
 * Em DB-0203 p.80 a ficha do `Mineiro Meio-Orc` continua no cabeçalho da `Carruagem de Comando
 * Danificada`, e o parser acabava lendo nome e números do vizinho (nasceu um ator "Comando
 * Danificada" com a Defesa e os PV da carruagem). Aqui o texto é cortado no segundo cabeçalho
 * de ficha: uma linha de TIPO (`Construto Enorme`) com `Defesa <n>` logo abaixo, depois de já
 * ter aparecido uma `Defesa`.
 */
function cortarNaSegundaFicha(texto) {
  const linhas = String(texto).split('\n');
  let viuDefesa = false;
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i].trim();
    if (/^Defesa\s+\d/i.test(linha)) {
      viuDefesa = true;
      continue;
    }
    if (!viuDefesa || !casarLinhaTipo(linha)) continue;
    const proximas = linhas.slice(i + 1, i + 8).join('\n');
    if (/^Defesa\s+\d/im.test(proximas)) return linhas.slice(0, i).join('\n');
  }
  return String(texto);
}

/**
 * Extrai UM bloco de ficha de uma janela de texto.
 * @returns {null|object} null quando falta campo obrigatório.
 */
function extrairBloco(texto, pagina, ndInformado) {
  const t = normalizaTexto(juntarHifenizacao(cortarNaSegundaFicha(texto)));
  const defesa = RE_DEFESA.exec(t);
  if (!defesa) return null;
  const pv = RE_PV.exec(t);
  if (!pv) return null;
  // `ndInformado` vence o texto: o recorte já sabe o ND do TÍTULO da ficha, e o texto pode
  // trazer o ND de outra criatura colada no fim (em DB-0157 o Gorlogg ND 2 carregava o
  // "Capitão Mercenário ND 8" do bloco seguinte).
  const doTexto = RE_ND.exec(t);
  const ndTexto = ndInformado ? String(ndInformado) : (doTexto ? doTexto[1] : null);
  if (!ndTexto) return null;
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
  // Sentidos e deslocamento também quebram linha (faro, visão no / escuro).
  const sentidosCompleto = campoDeVariasLinhas(t, /Iniciativa\s*[+-]\d+\s*,\s*Percep[cç][ãa]o\s*[+-]\d+/i);
  const deslocCompleto = campoDeVariasLinhas(t, /Deslocamento\s+/);
  const desloc = RE_DESLOC.exec(t);
  const tesouro = campoDeVariasLinhas(t, /[Tt]esouro\s+/, false);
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

  // O ataque também quebra linha no meio ("Mordida x2 +20 (2d6+10, 19) e\ncauda +20 ...") e a
  // forma antiga devolvia a linha crua terminando em "e". Vai até o ponto que fecha o ataque.
  const cac = campoDeVariasLinhas(t, /[Cc]or[Pp]o a [Cc]or[Pp]o\s+/);
  const ad = campoDeVariasLinhas(t, /[ÀA]\s+[Dd][Ii]st[âa]ncia\s+/);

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
    nd: /\//.test(ndTexto) ? ndTexto : numero(ndTexto),
    iniciativa: ini ? numero(ini[1]) : null,
    percepcao: ini ? numero(ini[2]) : null,
    sentidos: ini ? normalizaTexto(sentidosCompleto || ini[3] || '').replace(/^[,\s]+/, '') : '',
    deslocamento: normalizaTexto(deslocCompleto || (desloc ? desloc[1] : '')),
    tesouro: tesouro ? normalizaTexto(tesouro) : 'Nenhum',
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

module.exports = { extrairBloco, extrairBlocos, juntarHifenizacao, normalizaTexto, cortarNaSegundaFicha };
