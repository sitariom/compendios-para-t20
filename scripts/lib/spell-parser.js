#!/usr/bin/env node
/**
 * Parser de blocos de MAGIA do texto extraído do PDF Tormenta20.
 *
 * Formato de referência (Livro Básico, p. 187):
 *
 *   Arma Mágica
 *   Universal 1 (Transmutação)
 *   Execução: padrão; Alcance: toque; Alvo: 1 arma empunhada; Duração: cena.
 *   A arma é considerada mágica e fornece +1 nos testes de ataque...
 *   +2 PM: aumenta o bônus em +1...
 *
 * Regra de aceitação: só vira magia o bloco cujo nome, círculo e escola conferem com o índice
 * canônico do sistema (`scripts/data/tormenta20-spells.json`). Sem lastro canônico não há item.
 */

const fs = require('fs');
const path = require('path');
const { resolveSpellKey, normalizeSpellName } = require('../spell-library');

const INDEX_PATH = path.join(__dirname, '..', 'data', 'tormenta20-spells.json');

const ESCOLAS = {
  abjuração: 'abj',
  abjuracao: 'abj',
  adivinhação: 'adv',
  adivinhacao: 'adv',
  convocação: 'con',
  convocacao: 'con',
  encantamento: 'enc',
  evocação: 'evo',
  evocacao: 'evo',
  ilusão: 'ilu',
  ilusao: 'ilu',
  necromancia: 'nec',
  transmutação: 'tra',
  transmutacao: 'tra'
};

const TIPOS = { universal: 'uni', arcana: 'arc', divina: 'div' };

const RE_CABECALHO = /(?:^|\n)\s*(Universal|Arcana|Divina)\s+(\d)\s*\(([^)]+)\)\s*(?:\n|$)/gi;

let _indice = null;
function indiceCanonico() {
  if (_indice) return _indice;
  const raw = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));
  const mapa = new Map();
  const lista = raw.magias && typeof raw.magias === 'object' ? Object.values(raw.magias) : [];
  for (const m of lista) {
    const chave = normalizarNome(m.name);
    if (!chave) continue;
    mapa.set(chave, m);
  }
  _indice = mapa;
  return _indice;
}

function normalizarNome(s) {
  return normalizeSpellName(s);
}

function juntarHifenizacao(s) {
  return String(s || '').replace(/([a-záéíóúâêôãõç])-\s*\n\s*([a-záéíóúâêôãõç])/gi, '$1$2');
}

function normalizaTexto(s) {
  return String(s || '').replace(/\u00ad/g, '').replace(/[ \t]+/g, ' ').trim();
}

/**
 * Limpa a descrição: remove número de página solto, marca d'água de compra do PDF e colapsa
 * quebras de linha de coluna. O texto em si NÃO é reescrito.
 */
function limparDescricao(bruta) {
  const sep = String.fromCharCode(92) + 'n';
  const linhas = String(bruta || '')
    .split(new RegExp(sep))
    .map((l) => normalizaTexto(l))
    .filter(Boolean)
    .filter((l) => !/^[0-9]{1,4}$/.test(l))
    .filter((l) => !/@/.test(l))
    .filter((l) => !/^[0-9]+\s+[A-ZÁÂÃÀÉÊÍÓÔÕÚÇ][a-zà-ú]+\s+[A-ZÁÂÃÀÉÊÍÓÔÕÚÇ][a-zà-ú]+/.test(l));
  return linhas.join(' ').replace(new RegExp(String.fromCharCode(92) + 's+', 'g'), ' ').trim();
}

function numero(v) {
  const n = Number(String(v).replace('−', '-').replace('+', ''));
  return Number.isFinite(n) ? n : 0;
}

/** Converte "Execução: padrão; Alcance: toque; Alvo: 1 arma; Duração: cena." em objeto. */
function lerCampos(linha) {
  const campos = {};
  const partes = String(linha).split(/;\s*/);
  for (const parte of partes) {
    const m = parte.match(/^\s*(Execu[çc][ãa]o|Alcance|Alvo\s+ou\s+[Áá]rea|Alvo|Área|Area|Efeito|Dura\s*[çc][ãa]o|Resist[êe]ncia)\s*:\s*(.+)$/i);
    if (!m) continue;
    const rawChave = normalizarNome(m[1]).replace(/\s+/g, ' ');
    const chave = rawChave.startsWith('dura')
      ? 'duracao'
      : (rawChave.startsWith('alvo ou') ? 'alvo' : rawChave);
    campos[chave] = normalizaTexto(m[2].split(/\.\s+/)[0]).replace(/[.\s]+$/, '');
  }
  return campos;
}

function mapExecucao(v) {
  const s = normalizarNome(v);
  if (/livre/.test(s)) return 'free';
  if (/rea/.test(s)) return 'reaction';
  if (/movimento/.test(s)) return 'move';
  if (/completa/.test(s)) return 'full';
  if (/padr/.test(s)) return 'action';
  return 'action';
}

function mapAlcance(v) {
  const s = normalizarNome(v);
  if (/pessoal/.test(s)) return 'self';
  if (/toque/.test(s)) return 'touch';
  if (/curto/.test(s)) return 'short';
  if (/m[eé]dio/.test(s)) return 'medium';
  if (/longo/.test(s)) return 'long';
  if (/ilimitado/.test(s)) return 'unlimited';
  return 'short';
}

function mapDuracao(v) {
  const s = normalizarNome(v);
  if (/instant/.test(s)) return 'inst';
  if (/cena/.test(s)) return 'scene';
  if (/rodada/.test(s)) return 'round';
  if (/turno/.test(s)) return 'turn';
  if (/sustent/.test(s)) return 'sust';
  if (/minuto/.test(s)) return 'minute';
  if (/hora/.test(s)) return 'hour';
  if (/dia/.test(s)) return 'day';
  if (/permanente/.test(s)) return 'perm';
  return 'inst';
}

/**
 * Monta fluxo contínuo entre páginas preservando o número da página de origem para que
 * magias que cruzam quebra de página não sejam cortadas no rodapé.
 */
function montarFluxoPaginas(paginas) {
  const chunks = [];
  for (const { pagina, texto } of paginas) {
    const linhasBrutas = String(texto || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.replace(/\u00ad/g, '').trimEnd());
    const linhasLimpas = linhasBrutas.filter((l, idx) => {
      const s = l.trim();
      if (/^[0-9]{1,4}$/.test(s)) return false;
      if (/@/.test(s)) return false;
      if (/^[0-9]+\s+[A-ZÁÂÃÀÉÊÍÓÔÕÚÇ][a-zà-ú]+\s+[A-ZÁÂÃÀÉÊÍÓÔÕÚÇ][a-zà-ú]+/.test(s)) return false;
      const naBorda = idx <= 2 || idx >= linhasBrutas.length - 2;
      if (naBorda && /^(?:Magia|Magias|Criaturas|Arsenal\s+dos\s+Her[óo]is|Campe[õo]es\s+dos\s+Deuses|Cap[ií]tulo\s+(?:\w+|\d+))$/i.test(s)) return false;
      return true;
    });
    chunks.push({ pagina, texto: `\n<<<PG:${pagina}>>>\n${linhasLimpas.join('\n')}` });
  }
  const combinado = chunks
    .map((c) => c.texto)
    .join('\n')
    // Junta hifenização através de quebra de página mantendo o marcador logo após a palavra
    .replace(/([a-záéíóúâêôãõç])-\s*\n<<<PG:(\d+)>>>\s*\n\s*([a-záéíóúâêôãõç])/gi, '$1$3\n<<<PG:$2>>>\n');
  const comHifen = juntarHifenizacao(combinado);
  const marcas = [];
  const limpo = comHifen.replace(/<<<PG:(\d+)>>>\n?/g, (_, pg, offset) => {
    marcas.push({ offset, pagina: Number(pg) });
    return '';
  });
  // Ajusta offsets após remoção dos marcadores
  let removido = 0;
  const paginaOffsets = [];
  const reMarc = /<<<PG:(\d+)>>>\n?/g;
  let mm;
  while ((mm = reMarc.exec(comHifen)) !== null) {
    paginaOffsets.push({ offset: mm.index - removido, pagina: Number(mm[1]) });
    removido += mm[0].length;
  }
  return { textoContinuo: limpo, paginaOffsets, temMarcas: marcas.length > 0 };
}

function paginaNoOffset(paginaOffsets, offset, fallback = 1) {
  let pg = fallback;
  for (const item of paginaOffsets) {
    if (item.offset <= offset) pg = item.pagina;
    else break;
  }
  return pg;
}

/**
 * Resolve o título da magia tentando de 3 até 1 linha antes do cabeçalho,
 * priorizando correspondência exata em nome + círculo + escola (ex.: `Globo de Invulnerabilidade` vs `Invulnerabilidade`).
 */
function resolverTituloCandidato(antes, circulo, escola, indice) {
  const maxLinhas = Math.min(3, antes.length);
  for (let exigirStats = 0; exigirStats < 2; exigirStats++) {
    for (let n = maxLinhas; n >= 1; n--) {
      const nome = antes.slice(-n).join(' ').replace(/^[-•\s]+/, '').trim();
      const chave = resolveSpellKey(nome);
      const canonica = indice.get(chave);
      if (!canonica) continue;
      if (exigirStats === 0) {
        const confereCirculo = Number(canonica.circulo) === circulo;
        const confereEscola = !canonica.escola || canonica.escola === escola;
        if (!confereCirculo || !confereEscola) continue;
      }
      return { nome, chave, canonica, titleLineCount: n };
    }
  }
  const nomeLinha = antes[antes.length - 1] || '';
  const nome = nomeLinha.replace(/^[-•\s]+/, '').trim();
  const chave = resolveSpellKey(nome);
  return { nome, chave, canonica: indice.get(chave) || null, titleLineCount: 1 };
}

const BANNER_SUPLEMENTO_RE = /^(?:(?:Novas?\s+)?magias?(?:\s+(?:Elementais|Arcanas|Divinas|Universais))?|Nova\s+Magia:?|Arsenal\s+dos\s+Her[óo]is|Campe[õo]es\s+dos\s+Deuses|Criaturas|Aventura\s+\S+|Cap[ií]tulo\s+\d+(?:\s*\|\s*\d+)?|C\s+A\s+V\s+E\s+R\s+N\s+A\s+D\s+O\s+S\s+A\s+B\s+E\s+R|D\s+I\s+C\s+A\s+S\s+D\s+E\s+M\s+E\s+S\s+T\s+R\s+E|Trabalharam\s+Juntos(?:\s+Trabalharam\s+Juntos)?|novas)$/i;

/** Normaliza títulos estilizados do PDF (ex.: `Armadura ELEMENTAL`, `conjurar noggs`) mantendo preposições. */
function normalizarTituloSuplemento(nome) {
  const txt = String(nome || '').trim();
  const precisa = /\b[A-ZÀ-Ú]{3,}\b/.test(txt) || /[a-zà-ú][A-ZÀ-Ú]/.test(txt) || /^[a-zà-ú]/.test(txt);
  if (!precisa) return txt;
  const prep = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'e', 'a', 'o', 'com', 'para']);
  return txt.split(/\s+/).map((pal, idx) => {
    const low = pal.toLowerCase();
    if (idx > 0 && prep.has(low)) return low;
    return low.charAt(0).toUpperCase() + low.slice(1);
  }).join(' ');
}

/**
 * Resolve título de magia suplementar (1 a 3 linhas) usando fronteiras estruturais de pontuação
 * e cabeçalhos de seção, sem depender de `tormenta20-spells.json`.
 */
function resolverTituloSuplemento(antes) {
  const escolhidas = [];
  for (let i = antes.length - 1; i >= Math.max(0, antes.length - 3); i--) {
    const raw = normalizaTexto(antes[i]).replace(/^Nova\s+Magia:\s*/i, '').replace(/^[-•\s]+/, '').trim();
    if (!raw || BANNER_SUPLEMENTO_RE.test(raw)) break;
    if (/^\d+(?:\s*\|.*)?$/.test(raw) || raw.length > 42) break;
    if (/[.!?;:]$/.test(raw) || /^\+/.test(raw) || /\b(?:Requer\s+\d|c[íi]rculo|Execu[çc][ãa]o:|Alcance:|Dura\s*[çc][ãa]o:)/i.test(raw)) break;
    escolhidas.unshift(raw);
  }
  const nome = normalizarTituloSuplemento(escolhidas.join(' '));
  return { nome, chave: resolveSpellKey(nome), canonica: null, titleLineCount: escolhidas.length || 1 };
}

/** Extrai aprimoramentos (`+N PM:` e `Truque:`) estruturados da descrição verbatim da magia. */
function extrairAprimoramentos(descricaoBruta) {
  const texto = normalizaTexto(String(descricaoBruta || '').replace(/\r?\n/g, ' '));
  const re = /(?:^|\s)(Truque|\+\s*\d+\s*PM)\s*(?:\([^)]*\))?\s*:\s*/gi;
  const marcs = [];
  let m;
  while ((m = re.exec(texto)) !== null) {
    const custo = /truque/i.test(m[1]) ? 0 : (Number((m[1].match(/\d+/) || [0])[0]) || 0);
    marcs.push({ inicio: m.index, fimTexto: m.index + m[0].length, rotulo: m[0].trim(), custo });
  }
  const saida = [];
  for (let i = 0; i < marcs.length; i++) {
    const end = i + 1 < marcs.length ? marcs[i + 1].inicio : texto.length;
    const desc = texto.slice(marcs[i].fimTexto, end).trim();
    if (desc) saida.push({ custo: marcs[i].custo, rotulo: marcs[i].rotulo.replace(/:$/, '').trim(), descricao: desc });
  }
  return saida;
}

/**
 * Extrai blocos de magia de um material e valida contra o índice canônico (ou aceita magias
 * suplementares quando `opcoes.aceitarSuplemento === true`).
 * @returns {{magias: object[], rejeitadas: object[]}}
 */
function extrairMagias(paginas, opcoes = {}) {
  const aceitarSuplemento = Boolean(opcoes.aceitarSuplemento);
  const indice = indiceCanonico();
  const magias = [];
  const rejeitadas = [];
  const vistos = new Set();

  const { textoContinuo: t, paginaOffsets } = montarFluxoPaginas(paginas);
  const re = new RegExp(RE_CABECALHO.source, 'gi');
  const cabecalhos = [];
  let m;
  while ((m = re.exec(t)) !== null) {
    const pagina = paginaNoOffset(paginaOffsets, m.index, paginas[0]?.pagina || 1);
    const tipo = TIPOS[m[1].toLowerCase()];
    const circulo = numero(m[2]);
    const escolaTxt = normalizarNome(m[3].split(/[,/]/)[0]);
    const escola = ESCOLAS[escolaTxt];
    if (!escola) {
      cabecalhos.push({ matchIndex: m.index, matchEnd: m.index + m[0].length, pagina, titleLineCount: 1, erro: { pagina, motivo: 'ESCOLA_DESCONHECIDA', detalhe: m[3] } });
      continue;
    }

    const antes = t.slice(0, m.index).split(/\n/).map((l) => normalizaTexto(l)).filter(Boolean);
    let { nome, chave, canonica, titleLineCount } = resolverTituloCandidato(antes, circulo, escola, indice);
    let ehSuplemento = false;
    if (!canonica && aceitarSuplemento) {
      ({ nome, chave, canonica, titleLineCount } = resolverTituloSuplemento(antes));
      ehSuplemento = true;
    }
    if (!nome || nome.length < 3 || nome.length > 60) {
      cabecalhos.push({ matchIndex: m.index, matchEnd: m.index + m[0].length, pagina, titleLineCount: 1, erro: { pagina, motivo: 'SEM_NOME', detalhe: antes[antes.length - 1] || '' } });
      continue;
    }
    if (!canonica && !aceitarSuplemento) {
      cabecalhos.push({ matchIndex: m.index, matchEnd: m.index + m[0].length, pagina, titleLineCount, erro: { pagina, motivo: 'SEM_LASTRO_CANONICO', detalhe: nome } });
      continue;
    }
    if (canonica && Number(canonica.circulo) !== circulo) {
      cabecalhos.push({ matchIndex: m.index, matchEnd: m.index + m[0].length, pagina, titleLineCount, erro: { pagina, motivo: 'CIRCULO_DIVERGENTE', detalhe: `${nome}: PDF ${circulo} vs canônico ${canonica.circulo}` } });
      continue;
    }
    if (canonica && canonica.escola && canonica.escola !== escola) {
      cabecalhos.push({ matchIndex: m.index, matchEnd: m.index + m[0].length, pagina, titleLineCount, erro: { pagina, motivo: 'ESCOLA_DIVERGENTE', detalhe: `${nome}: PDF ${escola} vs canônico ${canonica.escola}` } });
      continue;
    }
    cabecalhos.push({
      matchIndex: m.index,
      matchEnd: m.index + m[0].length,
      pagina,
      tipo,
      circulo,
      escola,
      chave,
      canonica,
      ehSuplemento,
      titleLineCount,
      nome
    });
  }

  for (let i = 0; i < cabecalhos.length; i++) {
    const cur = cabecalhos[i];
    if (cur.erro) {
      rejeitadas.push(cur.erro);
      continue;
    }
    if (vistos.has(cur.chave)) continue;

    // Campos + descrição: do fim do cabeçalho até antes do título da próxima magia (ou fim de capítulo).
    const next = cabecalhos[i + 1] || null;
    let rawSlice = next
      ? t.slice(cur.matchEnd, next.matchIndex)
      : t.slice(cur.matchEnd, cur.matchEnd + 6000);
    if (next) {
      // Remove as exatas `next.titleLineCount` linhas de título da próxima magia.
      const linhasSlice = rawSlice.split(/\n/);
      let removidas = 0;
      const alvoRemover = next.titleLineCount || 1;
      while (linhasSlice.length && removidas < alvoRemover) {
        if (normalizaTexto(linhasSlice.pop())) removidas++;
      }
      rawSlice = linhasSlice.join('\n');
    }
    const fimSecao = rawSlice.search(
      /\n(?:CAP[IÍ]TULO|AP[EÊ]NDICE|GLOSS[AÁ]RIO|CONDI[ÇC][ÕO]ES|lista\s+de\s+Apoiadores|Novos\s+Itens\s+M[áa]gicos)\b|\n•\s+[A-ZÀ-Ú][^(\n]+\((?:Padr[ãa]o|Movimento|Completa|Livre|Rea[çc][ãa]o)|\n[^\n]+\n\s*(?:Monstro|Humanoide|Animal|Construto|Morto-vivo|Esp[ií]rito)\s+(?:Min[úu]scul[oa]|Pequen[oa]|M[ée]di[oa]|Grande|Enorme|Colossal|\([^)]+\))|\n[^\n]+\n\s*\((?:Poder\s+(?:Concedido|Geral|de\s+[^)]+))\)|\n[^\n]+\n\s*[“"]|\n[^\n]+\n[^\n]+\d+\s*\((?:Abjura[çc][ãa]o|Adivinha[çc][ãa]o|Convoca[çc][ãa]o|Encantamento|Evoca[çc][ãa]o|Ilus[ãa]o|Necromancia|Transmuta[çc][ãa]o)\)/i
    );
    if (fimSecao > 0) rawSlice = rawSlice.slice(0, fimSecao);
    const corpo = rawSlice.trim();
    const mFimCampos = /Dura\s*[çc][ãa]o\s*:\s*[^.]*\./.exec(corpo);
    const blocoCampos = (mFimCampos
      ? corpo.slice(0, mFimCampos.index + mFimCampos[0].length)
      : corpo.split(/\n/).slice(0, 6).join(' ')
    ).replace(/\r?\n/g, ' ');
    const campos = lerCampos(blocoCampos);
    if (!campos.execucao || !campos.alcance || !campos.duracao) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'CAMPOS_INCOMPLETOS', detalhe: cur.nome });
      continue;
    }
    // Campos verbatim (para o cartão) e descrição a partir do fim de "Duração: ...".
    const camposTexto = mFimCampos
      ? normalizaTexto(corpo.slice(0, mFimCampos.index + mFimCampos[0].length))
      : normalizaTexto(corpo.slice(0, 300));
    const descricaoBruta = mFimCampos ? corpo.slice(mFimCampos.index + mFimCampos[0].length) : '';
    const descricao = limparDescricao(descricaoBruta);
    const aprimoramentos = extrairAprimoramentos(descricaoBruta);

    vistos.add(cur.chave);
    magias.push({
      pagina: cur.pagina,
      nome: cur.canonica ? cur.canonica.name : cur.nome,
      suplemento: cur.ehSuplemento,
      tipo: cur.tipo,
      circulo: cur.circulo,
      escola: cur.escola,
      execucao: mapExecucao(campos.execucao),
      alcance: mapAlcance(campos.alcance),
      alvo: campos.alvo || '',
      area: campos['área'] || campos.area || '',
      efeito: campos.efeito || '',
      duracao: mapDuracao(campos.duracao),
      resistencia: campos['resistência'] || campos.resistencia || '',
      camposTexto,
      descricao,
      aprimoramentos
    });
  }

  return { magias, rejeitadas };
}

module.exports = { extrairMagias, extrairAprimoramentos, normalizarNome, indiceCanonico, mapExecucao, mapAlcance, mapDuracao, lerCampos, limparDescricao, ESCOLAS, normalizarTituloSuplemento, normalizaTexto };
