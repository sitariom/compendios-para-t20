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
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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
    const m = parte.match(/^\s*(Execu[çc][ãa]o|Alcance|Alvo|Área|Area|Efeito|Dura[çc][ãa]o|Resist[êe]ncia)\s*:\s*(.+)$/i);
    if (!m) continue;
    const chave = normalizarNome(m[1]);
    campos[chave] = normalizaTexto(m[2]).replace(/[.\s]+$/, '');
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
 * Extrai blocos de magia de um material e valida contra o índice canônico.
 * @returns {{magias: object[], rejeitadas: object[]}}
 */
function extrairMagias(paginas) {
  const indice = indiceCanonico();
  const magias = [];
  const rejeitadas = [];
  const vistos = new Set();

  for (const { pagina, texto } of paginas) {
    const t = juntarHifenizacao(texto || '');
    const re = new RegExp(RE_CABECALHO.source, 'gi');
    let m;
    while ((m = re.exec(t)) !== null) {
      const tipo = TIPOS[m[1].toLowerCase()];
      const circulo = numero(m[2]);
      const escolaTxt = normalizarNome(m[3].split(/[,/]/)[0]);
      const escola = ESCOLAS[escolaTxt];
      if (!escola) {
        rejeitadas.push({ pagina, motivo: 'ESCOLA_DESCONHECIDA', detalhe: m[3] });
        continue;
      }

      // Nome: a última linha não vazia antes do cabeçalho.
      const antes = t.slice(0, m.index).split(/\n/).map((l) => normalizaTexto(l)).filter(Boolean);
      const nomeLinha = antes[antes.length - 1] || '';
      const nome = nomeLinha.replace(/^[-•\s]+/, '').trim();
      if (!nome || nome.length < 3 || nome.length > 45) {
        rejeitadas.push({ pagina, motivo: 'SEM_NOME', detalhe: nomeLinha });
        continue;
      }

      const chave = normalizarNome(nome);
      const canonica = indice.get(chave);
      if (!canonica) {
        rejeitadas.push({ pagina, motivo: 'SEM_LASTRO_CANONICO', detalhe: nome });
        continue;
      }
      if (Number(canonica.circulo) !== circulo) {
        rejeitadas.push({ pagina, motivo: 'CIRCULO_DIVERGENTE', detalhe: `${nome}: PDF ${circulo} vs canônico ${canonica.circulo}` });
        continue;
      }
      if (canonica.escola && canonica.escola !== escola) {
        rejeitadas.push({ pagina, motivo: 'ESCOLA_DIVERGENTE', detalhe: `${nome}: PDF ${escola} vs canônico ${canonica.escola}` });
        continue;
      }
      if (vistos.has(chave)) continue;

      // Campos + descrição: do fim do cabeçalho até o próximo cabeçalho.
      const resto = t.slice(m.index + m[0].length);
      const proximo = resto.search(new RegExp(RE_CABECALHO.source, 'i'));
      const corpo = (proximo === -1 ? resto : resto.slice(0, proximo)).trim();
      const linhas = corpo.split(/\n/);
      const linhaCampos = linhas.slice(0, 3).join(' ');
      const campos = lerCampos(linhaCampos);
      if (!campos.execucao || !campos.alcance || !campos.duracao) {
        rejeitadas.push({ pagina, motivo: 'CAMPOS_INCOMPLETOS', detalhe: nome });
        continue;
      }
      // Campos verbatim (para o cartão) e descrição a partir do fim de "Duração: ...".
      const mFimCampos = /Dura[çc][ãa]o\s*:\s*[^.]*\./.exec(corpo);
      const camposTexto = mFimCampos
        ? normalizaTexto(corpo.slice(0, mFimCampos.index + mFimCampos[0].length))
        : normalizaTexto(corpo.slice(0, 300));
      const descricaoBruta = mFimCampos ? corpo.slice(mFimCampos.index + mFimCampos[0].length) : '';
      const descricao = limparDescricao(descricaoBruta);

      vistos.add(chave);
      magias.push({
        pagina,
        nome: canonica.name,
        tipo,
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
        descricao
      });
    }
  }

  return { magias, rejeitadas };
}

module.exports = { extrairMagias, normalizarNome, indiceCanonico, mapExecucao, mapAlcance, mapDuracao, lerCampos, limparDescricao };
