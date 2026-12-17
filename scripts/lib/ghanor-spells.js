#!/usr/bin/env node
/**
 * Parser tipográfico das magias de A Lenda de Ghanor RPG (`PUB-GHANOR-RPG`, pp. 141–176).
 *
 * O capítulo de magia de Ghanor é diagramado em 3 colunas com fontes distintas
 * (`#3a6268 InknutAntiqua-Black` para título e `#aa883a Cardo-Bold-SC700` para
 * tradição/círculo/escola) e tradições próprias do cenário (Erudita, Rústica,
 * Abissal, Bardo, Elemental, Onírica, Clérigo, Druida, S. Arnaldo/Crysnia/Imuen/
 * Otto/Theodric). Lê `tipografia.json.gz` em ordem real de leitura.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const {
  ESCOLAS,
  extrairAprimoramentos,
  indiceCanonico,
  lerCampos,
  mapAlcance,
  mapDuracao,
  mapExecucao,
  normalizarNome,
  normalizarTituloSuplemento,
  normalizaTexto
} = require('./spell-parser');
const { resolveSpellKey } = require('../spell-library');

const ROOT = path.resolve(__dirname, '..', '..');

const ESCOLA_HINTS = {
  abj: 'abj',
  adv: 'adv',
  adi: 'adv',
  con: 'con',
  enc: 'enc',
  evo: 'evo',
  ilu: 'ilu',
  nec: 'nec',
  tra: 'tra'
};

let _spacelessCanon = null;
function mapaSemEspacoCanonico() {
  if (_spacelessCanon) return _spacelessCanon;
  const mapa = new Map();
  for (const [k, v] of indiceCanonico().entries()) {
    mapa.set(k.replace(/[^a-z0-9]/g, ''), v);
  }
  _spacelessCanon = mapa;
  return _spacelessCanon;
}

/** Corrige colagem ocasional da fonte display de Ghanor (`anulara luz`, `selOde mana`, `Conede Frio`). */
function limparTituloGhanor(raw) {
  let t = normalizaTexto(String(raw || '').replace(/([A-Za-zÀ-ÿ])-\s+([A-Za-zÀ-ÿ])/g, '$1$2'));
  const reparos = [
    [/\b([a-zà-ú]+)a\s+(luz|morte|natureza|terra|vida|mente)\b/gi, '$1 a $2'],
    [/\b([a-zà-ú]{3,})(de|da|do|das|dos)\b(?=\s+[A-Za-zÀ-Ú])/gi, '$1 $2'],
    [/\bselode\b/gi, 'Selo de'],
    [/\btoqueda\b/gi, 'Toque da'],
    [/\bcaminhosda\b/gi, 'Caminhos da'],
    [/\blendase\b/gi, 'Lendas e'],
    [/\banulara\b/gi, 'Anular a']
  ];
  for (const [re, rep] of reparos) t = t.replace(re, rep);
  return normalizarTituloSuplemento(t);
}

function classificarTradicaoGhanor(tradStr) {
  const s = normalizarNome(tradStr);
  if (/\buniversal\b/.test(s)) return 'uni';
  const hasArc = /\b(abissal|bardo|elemental|erudit[ao]|mago|onir[ic]{1,2}a)\b/.test(s);
  const hasDiv = /\b(cleric[ao]|druid[ao]|rustic[ao]|sao\b|s\.)/.test(s);
  if (hasArc && hasDiv) return 'uni';
  if (hasArc) return 'arc';
  if (hasDiv) return 'div';
  return 'arc';
}

function resolverEscolaGhanor(rawEsc) {
  const s = normalizarNome(rawEsc).replace(/[^a-z]/g, '');
  if (ESCOLAS[s]) return ESCOLAS[s];
  for (const [pref, code] of Object.entries(ESCOLA_HINTS)) {
    if (s.startsWith(pref)) return code;
  }
  return null;
}

function carregarTipografiaGhanor(materialId = 'PUB-GHANOR-RPG') {
  const p = path.join(ROOT, 'catalogo', 'materiais', materialId, 'tipografia.json.gz');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(p)).toString('utf8'));
}

function extrairMagiasGhanorTipografia(tipografia, { pagInicio = 141, pagFim = 176 } = {}) {
  const indice = indiceCanonico();
  const semEspaco = mapaSemEspacoCanonico();

  const stream = [];
  for (const pg of tipografia.paginas || []) {
    if (pg.pagina < pagInicio || pg.pagina > pagFim) continue;
    for (const l of pg.linhas || []) {
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (pg.pagina === pagInicio && /^Descri[çc][õo]es das Magias$/i.test(txt)) continue;
      if (l.clr === '#000000' && l.sz <= 9 && /Inknut/i.test(l.f)) continue;
      if (/^(?:CAP[IÍ]TULO\s+(?:5|CINCO)|JOGANDO)$/i.test(txt) && pg.pagina >= 173) {
        break;
      }
      stream.push({ ...l, pagina: pg.pagina });
    }
  }

  // Localiza todos os blocos de magia via subcabeçalho #aa883a Cardo-Bold-SC700
  const headers = [];
  for (let i = 0; i < stream.length; i++) {
    const l = stream[i];
    if (l.clr === '#aa883a' && /Cardo-Bold-SC/i.test(l.f)) {
      let j = i;
      const hdrLines = [];
      while (j < stream.length && stream[j].clr === '#aa883a' && /Cardo-Bold-SC/i.test(stream[j].f)) {
        hdrLines.push(stream[j].txt);
        j++;
      }
      // Título em #3a6268 imediatamente anterior
      const titleLines = [];
      let k = i - 1;
      while (k >= 0 && stream[k].clr === '#3a6268' && /Inknut/i.test(stream[k].f)) {
        titleLines.unshift(stream[k].txt);
        k--;
      }
      headers.push({
        titleStart: k + 1,
        hdrStart: i,
        bodyStart: j,
        pagina: titleLines.length ? stream[k + 1].pagina : l.pagina,
        rawTitle: titleLines.join(' '),
        rawHdr: hdrLines.join(' ')
      });
      i = j - 1;
    }
  }

  const magias = [];
  const rejeitadas = [];
  const vistos = new Set();

  for (let h = 0; h < headers.length; h++) {
    const cur = headers[h];
    const next = headers[h + 1] || null;
    const rawTitle = limparTituloGhanor(cur.rawTitle);
    const hdrJoined = cur.rawHdr
      .replace(/([A-Za-zÀ-ÿ])-\s+([A-Za-zÀ-ÿ])/g, '$1$2')
      .replace(/\s+/g, ' ')
      .trim();

    if (!rawTitle) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'SEM_NOME', detalhe: hdrJoined });
      continue;
    }

    const chaveDireta = resolveSpellKey(rawTitle);
    const canonica = indice.get(chaveDireta) || semEspaco.get(chaveDireta.replace(/[^a-z0-9]/g, '')) || null;
    const nome = canonica ? canonica.name : rawTitle;
    const chaveUnica = normalizarNome(nome);

    // Parseia tradição, círculo e escola: "<trad> [N] (<escola>)"
    const mHdr = /^(.*?)(?:\s*,?\s*(\d))?\s*\(([^)]+)\)\s*$/.exec(hdrJoined);
    if (!mHdr) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'CABECALHO_INVALIDO', detalhe: `${nome}: ${hdrJoined}` });
      continue;
    }
    const tradStr = mHdr[1];
    const circulo = mHdr[2] ? Number(mHdr[2]) : (canonica ? Number(canonica.circulo) : 0);
    const escola = resolverEscolaGhanor(mHdr[3]);
    if (!circulo || circulo < 1 || circulo > 5) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'SEM_CIRCULO', detalhe: `${nome}: ${hdrJoined}` });
      continue;
    }
    if (!escola) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'ESCOLA_DESCONHECIDA', detalhe: `${nome}: ${mHdr[3]}` });
      continue;
    }

    const bodyEnd = next ? next.titleStart : stream.length;
    const bodyLines = stream.slice(cur.bodyStart, bodyEnd).map((x) => x.txt);
    const corpoTexto = bodyLines
      .join('\n')
      .replace(/([A-Za-zÀ-ÿ])-\s*\n\s*([a-zà-ÿ])/g, '$1$2')
      .trim();

    const mFimCampos = /Dura\s*[çc][ãa]o\s*:\s*[^.\n]*(?:\n[^.\n]*)?\./.exec(corpoTexto);
    // Tenta localizar ponto final do bloco de campos mesmo quando Resistência vem depois de Duração
    const mCamposCompleto = /(?:Execu[çc][ãa]o:[\s\S]{10,450}?(?:Resist[êe]ncia|Dura\s*[çc][ãa]o)\s*:[^.]*\.)/i.exec(corpoTexto);
    const matchCampos = mCamposCompleto || mFimCampos;
    if (!matchCampos) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'CAMPOS_INCOMPLETOS', detalhe: nome });
      continue;
    }

    const camposTexto = normalizaTexto(matchCampos[0].replace(/\s*\n\s*/g, ' '));
    const campos = lerCampos(camposTexto);
    if (!campos.execucao || !campos.alcance || !campos.duracao) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'CAMPOS_INCOMPLETOS', detalhe: `${nome} (${camposTexto})` });
      continue;
    }

    const descBruta = corpoTexto.slice(matchCampos.index + matchCampos[0].length);
    const descricao = normalizaTexto(
      descBruta
        .replace(/([A-Za-zÀ-ÿ])-\s*\n\s*([a-zà-ÿ])/g, '$1$2')
        .replace(/\s*\n\s*/g, ' ')
    );
    if (!descricao) {
      rejeitadas.push({ pagina: cur.pagina, motivo: 'SEM_DESCRICAO', detalhe: nome });
      continue;
    }

    if (vistos.has(chaveUnica)) continue;
    vistos.add(chaveUnica);

    magias.push({
      pagina: cur.pagina,
      nome,
      suplemento: !canonica,
      tipo: classificarTradicaoGhanor(tradStr),
      circulo,
      escola,
      execucao: mapExecucao(campos.execucao),
      alcance: mapAlcance(campos.alcance),
      alvo: campos.alvo || '',
      area: campos['área'] || campos.area || '',
      efeito: campos.efeito || '',
      duracao: mapDuracao(campos.duracao),
      resistencia: campos['resistência'] || campos.resistencia || '',
      camposTexto,
      tradicoesTexto: tradStr.trim(),
      descricao,
      aprimoramentos: extrairAprimoramentos(descBruta)
    });
  }

  return { magias, rejeitadas };
}

module.exports = {
  carregarTipografiaGhanor,
  extrairMagiasGhanorTipografia,
  classificarTradicaoGhanor,
  limparTituloGhanor,
  resolverEscolaGhanor
};
