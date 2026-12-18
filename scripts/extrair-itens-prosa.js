#!/usr/bin/env node
/**
 * Extrai os itens que a fonte imprime em PROSA de loja (não em tabela, não em caixa).
 *
 * A diagramação de suplemento de loja usa um padrão fixo: nome em destaque, descrição corrida e a
 * ficha no fim do parágrafo —
 *
 *   `Mapa Planar. Este pedaço de pergaminho rasgado mostra ... Catalisador, T$ 300, 0,5 espaço.`
 *
 * O reconhecimento é o mesmo de `scripts/varrer-itens.js` (`entradasDeLoja`), que já provou a
 * ausência de item em 150 materiais. Aqui o resultado é normalizado no formato que
 * `scripts/autorar-itens.js --itens` consome: nome, categoria, preço, espaços, descrição e página.
 *
 * Regra de aceitação (nada é inventado): nome com no máximo 60 caracteres antes do primeiro ponto,
 * categoria do vocabulário do livro, preço com valor e a página de origem. O que não casa fica fora.
 *
 * Uso:
 *   node scripts/extrair-itens-prosa.js                       # varre o escopo D2 inteiro
 *   node scripts/extrair-itens-prosa.js --material PUB-UMA-VISITA-A-VECTORA
 *   node scripts/extrair-itens-prosa.js --pendentes           # recorte: só quem tem ENTRADA_DE_LOJA
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const { lerExtracao } = require('./extrair-tabelas');
const { entradasDeLoja, achatarLinhas, nomeDeItemValido } = require('./varrer-itens');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_DIR = path.join(ROOT, 'catalogo');
const VARREDURA_PATH = path.join(CATALOGO_DIR, 'varrer-itens.json');
const SAIDA_JSON = path.join(CATALOGO_DIR, 'itens-prosa.json');
const SAIDA_MD = path.join(CATALOGO_DIR, 'itens-prosa.md');

/** Normaliza para o mesmo formato de linha que `extrair-itens.js` entrega à autoria. */
function normalizar(entrada, pagina) {
  return {
    nome: entrada.nome,
    categoria: entrada.categoria,
    preco: Number(String(entrada.preco).replace(/\./g, '').replace(',', '.')) || 0,
    preco_texto: entrada.preco_texto || entrada.preco,
    espacos: entrada.espaco ? Number(String(entrada.espaco).replace(',', '.')) : 0,
    descricao_verbatim: entrada.descricao,
    pagina,
    prova: entrada.prova
  };
}

/**
 * Ficha de arma em UMA linha, como a coluna de equipamento de revista imprime:
 *
 *   `ATIGILI (ARMA exoTICA). O atigili e uma concha afiada ...`
 *   `ARMA exoTICA De uMA MAO - T$ 150 - DAnO 1D8 - CRiTICO 19/x2 - 3kG - CORTe`
 *
 * O nome vem do rotulo `NOME (CATEGORIA).` - o mesmo formato da prosa de loja -, mas aqui a
 * ficha traz preco, dano, critico e tipo de dano na propria linha. So `ARMA` entra: armadura e
 * escudo precisariam de defesa e a linha nao a imprime. Material especial e melhoria ficam de
 * fora por decisao: sao modificacao de item, nao item com ficha propria.
 */
const RE_ROTULO = /([A-ZÀ-Ú][A-Za-zÀ-ú0-9' ’\-]{2,40})\s*\(([^)]{3,40})\)\s*\.\s/g;
const RE_LINHA_FICHA = /T\$\s*([\d.,]+)[^]*?dano\s*[:]*?\s*(\d+\s*d\s*\d+)/i;
const RE_CRITICO = /cr[íi]tico\s*[:]*?\s*(\d{2}(?:\/x\d+)?|x\d+)/i;
const RE_PESO_TXT = /([\d,.]+)\s*kg/i;
const RE_TIPO_DANO = /[^A-Za-zÀ-ú]+(corte|perfura\w*|impacto|fogo|frio|elétrico|ácido|trevas|luz|psíquico|veneno)\b/i;

function itensDeFichaEmLinha(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const itens = [];
  for (const pg of paginas) {
    const texto = achatarLinhas(String(pg.texto || '').split(/\r?\n/));
    const marcas = [...texto.matchAll(RE_ROTULO)].map((m) => ({ nome: m[1].trim(), categoria: m[2].trim(), inicio: m.index, fim: m.index + m[0].length }));
    for (let i = 0; i < marcas.length; i++) {
      const marca = marcas[i];
      if (!/^arma\b/i.test(marca.categoria)) continue;
      const corpo = texto.slice(marca.fim, i + 1 < marcas.length ? marcas[i + 1].inicio : texto.length);
      const linha = RE_LINHA_FICHA.exec(corpo);
      if (!linha) continue;
      // O que vem depois do dado de dano na MESMA linha de ficha: critico, peso e tipo de dano.
      const inicioResto = linha.index + linha[0].length;
      const resto = corpo.slice(inicioResto, inicioResto + 160);
      const critico = RE_CRITICO.exec(resto);
      const peso = RE_PESO_TXT.exec(resto);
      const tipoDano = RE_TIPO_DANO.exec(resto);
      const preco = Number(String(linha[1]).replace(/\./g, '').replace(',', '.')) || 0;
      itens.push({
        nome: marca.nome,
        categoria: marca.categoria,
        preco,
        preco_texto: linha[1],
        dano: linha[2].toLowerCase().replace(/\s+/g, ''),
        critico: critico ? critico[1] : '',
        tipoDano: tipoDano ? tipoDano[1].toLowerCase() : '',
        peso_texto: peso ? peso[0] : '',
        descricao_verbatim: corpo.trim(),
        pagina: pg.pagina,
        prova: linha[0].slice(0, 200).trim(),
        forma: 'ficha_em_linha'
      });
    }
  }
  return itens;
}

/**
 * Catálogo de item mágico: a caixa imprime NOME, a DIVINDADE, a descrição e fecha com a ficha
 * em prosa — `Acessório maior, preço T$ 37.000.` (Deuses de Arton p. 57-61).
 *
 * O nome não leva ponto final e a linha seguinte é uma palavra só (a divindade): é essa
 * validação que impede a prosa anterior de virar nome. Nada de dano ou defesa é inferido — a
 * ficha impressa traz só categoria e preço, e é isso que o documento carrega.
 */
const CATEGORIA_MAGICA = '(?:Acess[óo]rio|Arma|Armadura|Escudo|Item|Po[çc][ãa]o|Pergaminho|Anel|Bast[ãa]o|Cajado|Instrumento|Vestu[áa]rio|Artefato|Maravilhoso)';
const RE_CAUDA_MAGICA =
  /((?:Acess[óo]rio|Arma|Armadura|Escudo|Item|Po[çc][ãa]o|Pergaminho|Anel|Bast[ãa]o|Cajado|Instrumento|Vestu[áa]rio|Artefato|Maravilhoso)(?:\s+(?:m[áa]gic[oa]|espec[íi]fic[oa]|menor|m[ée]di[oa]|maior|superior|mundan[oa]|[a-zà-ú]+)){0,4}?)(?:[,;]\s*(?:pre[çc]o\s*:?\s*)?|\s+pre[çc]o\s*:?\s*)T\$\s*([\d.,]+)\s*\.?/i;
const RE_CAUDA_RUIDO = /\b(?:de\s+at[ée]|at[ée]|por|custa|valor)\s*$/i;
const RE_DIVINDADE = /^[A-ZÀ-Ú][a-zà-ú-]{2,18}(?:\s+[a-zà-ú-]{2,12})?$/;

function nomeDoCatalogoMagico(buffer) {
  for (let i = 0; i < Math.min(buffer.length - 1, 6); i++) {
    const linha = buffer[i].trim();
    const seguinte = (buffer[i + 1] || '').trim();
    if (nomeDeItemValido(linha) && linha.length <= 45 && !/[\.。]$/.test(linha) && RE_DIVINDADE.test(seguinte)) {
      return { nome: linha, divindade: seguinte, indice: i };
    }
  }
  return null;
}

// Caixa de arma de revista (DB-0123 p. 49): o título vem em VERSALETE e o extrator entrega
// "aRma: hooPaK" — a primeira letra é caixa alta e o resto é versalete. Devolver "hoopaK" ao pack
// seria gravar nome torto; a leitura fiel é Title Case ("Hoopak"), que é como o nome se escreve.
// Só é aplicado a palavra que mistura caixa alta DEPOIS de minúscula na primeira letra — prosa
// normal e nome já bem grafado não entram aqui.
const RE_VERSALETE = /^[a-zà-ú][A-Za-zÀ-ú'’-]*[A-ZÀ-Ú]/;
function desversalete(texto) {
  return String(texto)
    .split(/\s+/)
    .map((palavra) => {
      if (!RE_VERSALETE.test(palavra)) return palavra;
      return palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase();
    })
    .join(' ')
    .trim();
}

// O rótulo pode vir no MEIO da linha (a coluna quebra a prosa antes dele):
// "...ainda man- / nova aRma: hooPaK". Ancorar no início da linha perdia o item.
const RE_CABECA_ITEM = /(?:^|\b)(?:arma|item|equipamento)\s*:\s*([^\n]{3,60})/i;
// `Arma Exótica • Preço 5 TO • Peso 2kg` — categoria, preço e peso na mesma cauda.
const RE_CAUDA_CAIXA =
  /(Arma[^•\n]{0,30}|Armadura[^•\n]{0,30}|Escudo[^•\n]{0,30}|Item[^•\n]{0,30})\s*[•·]\s*pre[çc]o\s*([\d.,]+)\s*([A-Za-z$]{1,4})?\s*(?:[•·]\s*peso\s*([\d.,]+)\s*kg)?/i;

/**
 * Item impresso como caixa de revista: cabeçalho `ARMA: <nome>` em versalete, descrição em prosa e
 * cauda `Categoria • Preço N MOEDA • Peso Nkg`. É a quarta forma de item do acervo.
 */
function itensDeCaixaDeArma(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const itens = [];
  for (const pg of paginas) {
    const texto = String(pg.texto_layout || pg.texto || '');
    const cabeca = RE_CABECA_ITEM.exec(texto);
    if (!cabeca) continue;
    const nome = desversalete(cabeca[1]);
    if (!nome || nome.length < 3) continue;
    const cauda = RE_CAUDA_CAIXA.exec(texto.slice(cabeca.index));
    if (!cauda) continue;
    const descricao = texto.slice(cabeca.index + cabeca[0].length, cabeca.index + cauda.index).replace(/\s+/g, ' ').trim();
    itens.push(
      normalizar(
        {
          nome,
          categoria: /arma/i.test(cauda[1]) ? 'arma' : 'equipamento',
          preco: cauda[2],
          preco_texto: `${cauda[2]} ${(cauda[3] || '').trim()}`.trim(),
          espaco: null,
          descricao,
          prova: `${cabeca[0].trim()} … ${cauda[0].trim()}`
        },
        pg.pagina
      )
    );
  }
  return itens;
}

/**
 * Tabela de mercadoria com cabeçalho (SO-Aventuras p. 142, "Itens das Caçadoras"). A diagramação
 * imprime as três colunas em linhas do mesmo bloco:
 *
 *   `Item` / `Preço` / `Espaços`            ← cabeçalho
 *   `Armadura`                              ← seção: é a categoria impressa do item
 *   `Veste de teia de aranha` / `T$3.000` / `2`
 *
 * A ordem de leitura é o que permite parear sem adivinhar: nome, preço e espaços são linhas
 * consecutivas. Duas regras de honestidade: (1) sem a célula de `Espaços` a linha NÃO entra — 0
 * espaço seria invenção, e a coluna existe; (2) sem a linha de nome o preço não vira item.
 */
const RE_CABECALHO_TABELA = [/^Item$/, /^Pre[çc]o$/i, /^Espa[çc]os$/i];
const RE_PRECO_CELULA = /^T\$\s*([\d.,]+)$/;
const RE_ESPACOS_CELULA = /^(?:—|–|-|\d+(?:[.,]\d+)?)$/;
// Lead-in de prosa (`Bálsamo da Drogadora. Um pote de cerâmica`): o nome em destaque abre o
// parágrafo e o ponto encerra o rótulo. Só a descrição é aproveitada; nome e preço vêm da tabela.
const RE_LEADIN_PROSA = /^([A-ZÀ-Ú][A-Za-zÀ-ú0-9'’\- ]{2,45}?)\.\s+(.+)$/;
const PARADAS_PROSA = /^(?:Tabela\s|Item$|Pre[çc]o$|Espa[çc]os$|Aventura\s|Cena\s|Cap[íi]tulo\s)/;
const PALAVRAS_VAZIAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'as', 'os']);

function tokensDoNome(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !PALAVRAS_VAZIAS.has(t));
}

/** Trechos de prosa com rótulo em destaque, na ordem da página. */
function prosasComRotulo(linhas) {
  const trechos = [];
  for (let i = 0; i < linhas.length; i++) {
    const m = RE_LEADIN_PROSA.exec(linhas[i]);
    if (!m) continue;
    let fim = i + 1;
    while (fim < linhas.length && !RE_LEADIN_PROSA.test(linhas[fim]) && !PARADAS_PROSA.test(linhas[fim])) fim++;
    const texto = [m[2], ...linhas.slice(i + 1, fim)].join(' ').replace(/\s+/g, ' ').trim();
    trechos.push({ rotulo: m[1].trim(), texto });
    i = fim - 1;
  }
  return trechos;
}

/** Descrição verbatim do item: o trecho cujo rótulo começa pelos mesmos tokens do nome. */
function descricaoDoTrecho(nome, trechos) {
  const alvo = tokensDoNome(nome);
  if (!alvo.length) return '';
  for (const trecho of trechos) {
    const rotulo = tokensDoNome(trecho.rotulo);
    if (alvo.every((token, k) => rotulo[k] === token)) return trecho.texto;
  }
  return '';
}

/** Parser puro de uma página: recebe as linhas já limpas e devolve os itens da tabela. */
function itensDaTabela(linhas, pagina) {
  const itens = [];
  {
    for (let i = 0; i < linhas.length - 2; i++) {
      if (!RE_CABECALHO_TABELA[0].test(linhas[i])) continue;
      if (!RE_CABECALHO_TABELA[1].test(linhas[i + 1]) || !RE_CABECALHO_TABELA[2].test(linhas[i + 2])) continue;
      const trechos = prosasComRotulo(linhas);
      let categoria = '';
      let pendentes = [];
      for (let j = i + 3; j < linhas.length; j++) {
        const preco = RE_PRECO_CELULA.exec(linhas[j]);
        if (!preco) {
          pendentes.push(linhas[j]);
          continue;
        }
        const nome = pendentes.pop();
        // Cabeçalho de seção (Armadura, Vestuário, Ferramentas...) persiste para as linhas
        // seguintes da mesma seção: só troca quando uma nova sobe acima do nome.
        if (pendentes.length) categoria = pendentes[pendentes.length - 1];
        const espacos = RE_ESPACOS_CELULA.exec(linhas[j + 1] || '');
        pendentes = [];
        if (!nome || !espacos || !nomeDeItemValido(nome)) continue;
        // `—` na coluna de Espaços é zero IMPRESSO (item que não ocupa espaço), não célula
        // ausente: entra como 0 e a prova guarda o travessão como a fonte o imprimiu.
        const celulaEspacos = /^[—–-]$/.test(espacos[0]) ? '0' : espacos[0];
        const item = normalizar(
          {
            nome,
            categoria,
            preco: preco[1],
            preco_texto: preco[1],
            espaco: celulaEspacos,
            descricao: descricaoDoTrecho(nome, trechos),
            prova: `${nome} · ${preco[0]} · ${espacos[0]}`
          },
          pagina
        );
        item.forma = 'tabela_cabecalho';
        itens.push(item);
        j += 1; // a célula de espaços já foi consumida
      }
    }
  }
  return itens;
}

function itensDeTabelaCabecalho(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const itens = [];
  for (const pg of paginas) {
    const linhas = String(pg.texto || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    itens.push(...itensDaTabela(linhas, pg.pagina));
  }
  return itens;
}

function juntarLinhasPdf(linhas) {
  let out = '';
  for (const raw of linhas) {
    const l = raw.trim();
    if (!l) continue;
    if (!out) { out = l; continue; }
    if (/[a-záéíóúâêôãõç]-$/i.test(out) && /^[a-záéíóúâêôãõç]/i.test(l)) {
      out = out.slice(0, -1) + l;
    } else {
      out += ' ' + l;
    }
  }
  return out;
}

function itensDeCatalogoMagico(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const itens = [];
  let buffer = [];
  let pgInicio = null;
  for (const pg of paginas) {
    const linhas = String(pg.texto || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^\d{1,3}$/.test(l) && !/^(?:Cap[íi]tulo\s+\d+|Campe[õo]es dos Deuses|Deuses de Arton)$/i.test(l));
    for (const linha of linhas) {
      if (buffer.length === 0) pgInicio = pg.pagina;
      const m = RE_CAUDA_MAGICA.exec(linha);
      if (!m) {
        buffer.push(linha);
        continue;
      }
      const antes = linha.slice(0, m.index).trim();
      if (antes) buffer.push(antes);
      if (RE_CAUDA_RUIDO.test(m[1])) {
        buffer.push(m[0]);
        continue;
      }
      // Limita a janela para trás caso haja texto de capítulo acumulado antes do item
      const janela = buffer.length > 60 ? buffer.slice(-60) : buffer;
      const achado = nomeDoCatalogoMagico(janela);
      if (achado) {
        const descricao = juntarLinhasPdf(janela.slice(achado.indice + 2));
        itens.push({
          nome: achado.nome,
          divindade: achado.divindade,
          categoria: m[1].trim(),
          preco: Number(String(m[2]).replace(/\./g, '').replace(',', '.')) || 0,
          preco_texto: m[2],
          descricao_verbatim: descricao,
          pagina: pgInicio || pg.pagina,
          prova: m[0].trim(),
          forma: 'catalogo_magico'
        });
      }
      const sobra = linha.slice(m.index + m[0].length).trim();
      buffer = sobra ? [sobra] : [];
      pgInicio = pg.pagina;
    }
  }
  return itens;
}

/**
 * Item de catálogo em que o NOME é tipográfico. No Coração de Rubi p. 61 o nome sai em
 * `IowanOldStyle-Black` e o corpo em `IowanOldStyle-Roman`; o texto sozinho não distingue
 * `Pingente da Sereia Adormecida` de uma linha qualquer. `scripts/extract-destaques.py` guarda as
 * linhas em fonte de destaque, e aqui elas viram candidatas a nome.
 *
 * A aceitação é dura: só vira item quando a ficha impressa (`Acessório menor; preço T$ 3.000.`)
 * fecha o trecho entre este destaque e o próximo. Destaque sem ficha é título de seção ou
 * cabeçalho de caixa, e fica fora.
 */
const RE_CAUDA_VEICULO =
  /((?:Ve[íi]culo|Embarca[çc][ãa]o)\s+[A-Za-zÀ-ú]+)[^.]{0,400}?pre[çc]o\s*:\s*T\$\s*([\d.,]+)/i;

const DESTAQUES_DIR = path.join(ROOT, 'catalogo', 'materiais');

function lerDestaques(materialId) {
  const arquivo = path.join(DESTAQUES_DIR, materialId, 'destaques.json.gz');
  if (!fs.existsSync(arquivo)) return null;
  try {
    const dados = JSON.parse(zlib.gunzipSync(fs.readFileSync(arquivo)).toString('utf8'));
    return Array.isArray(dados.paginas) ? dados.paginas : null;
  } catch {
    return null;
  }
}

const semAcento = (t) =>
  String(t)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/**
 * Veículo comprado: navio/embarcação com ficha de preço (`preço: T$ 12.000`).
 *
 * Duas formas de nome na mesma página: run-in em negrito (`Prosciutto Del Mare. O famoso Presunto`)
 * e parágrafo comum (`Caronte. O famoso navio de Draco Mandíbula`). O primeiro vem dos destaques;
 * quando não há destaque, o nome é o último candidato válido antes da ficha — a validação exige
 * uma frase curta (até 6 palavras, sem dígito), o que rejeita prosa como `É equipado com dois
 * canhões (veja a seguir)`.
 */
const VALIDACAO_NOME = /^(Mas|E|Ou|Al[ée]m|Por[ée]m|Tamb[ée]m|Ent[ãa]o|Assim|Quando|Se|Como|Este|Esta|Estes|Estas|Esse|Essa|Esses|Essas|Um|Uma|Todo|Toda|Todos|Todas|N[ãa]o|Para|Com|Sem|Depois|Antes|Cada|Outro|Outra|Nem|Ainda|É|S[ãa]o|Feita|Feito|Foi|Tem|Pode|Cada)\b/;

function nomeDeVeiculoValido(nome) {
  const limpo = String(nome || '').trim();
  if (limpo.length < 3 || limpo.length > 55) return false;
  if (/\d/.test(limpo) || /[.!?]$/.test(limpo)) return false;
  if (limpo.split(/\s+/).length > 6) return false;
  if (VALIDACAO_NOME.test(limpo)) return false;
  return true;
}

function itensDeVeiculo(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const destaques = lerDestaques(materialId) || [];
  const itens = [];
  for (const pg of paginas) {
    const linhas = String(pg.texto || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const texto = achatarLinhas(linhas);
    const marcas = destaques.find((p) => p.pagina === pg.pagina)?.destaques || [];
    const re = new RegExp(RE_CAUDA_VEICULO.source, 'gi');
    // Uma vez consumido, o destaque não nomeia outra ficha: o negrito do navio anterior não pode
    // batizar o próximo (`Prosciutto Del Mare` nomeando o `Caronte`).
    const usados = new Set();
    let m;
    while ((m = re.exec(texto))) {
      const fichaInicio = m.index;
      // Nome em destaque: o run-in em negrito traz nome + começo da descrição.
      let nome = null;
      let posicao = -1;
      for (const d of marcas) {
        const primeiro = (d.texto.match(/^([^.]{3,60})\.\s/) || [null, d.texto])[1].trim();
        if (!nomeDeVeiculoValido(primeiro)) continue;
        const pos = texto.lastIndexOf(primeiro, fichaInicio);
        if (pos < 0 || fichaInicio - pos > 1200) continue;
        if (usados.has(pos)) continue;
        if (pos > posicao) {
          posicao = pos;
          nome = primeiro;
        }
      }
      // Sem destaque: último candidato curto antes da ficha.
      if (!nome) {
        const antes = texto.slice(Math.max(0, fichaInicio - 900), fichaInicio);
        const candidatos = [...antes.matchAll(/(?:^|(?<=[.!?])\s)([A-ZÀ-Ú][^.!?]{2,60})\.\s/g)].map((x) => x[1]);
        for (let i = candidatos.length - 1; i >= 0; i--) {
          if (!nomeDeVeiculoValido(candidatos[i])) continue;
          nome = candidatos[i].trim();
          posicao = texto.lastIndexOf(nome, fichaInicio);
          break;
        }
      }
      if (!nome || posicao < 0) continue;
      const descricao = texto
        .slice(posicao + nome.length, fichaInicio)
        .replace(/^[\s.]+/, '')
        .trim();
      if (posicao >= 0) usados.add(posicao);
      itens.push({
        nome,
        categoria: m[1].trim(),
        preco: Number(String(m[2]).replace(/\./g, '').replace(',', '.')) || 0,
        preco_texto: m[2],
        espacos: 0,
        descricao_verbatim: descricao,
        pagina: pg.pagina,
        prova: m[0].trim(),
        forma: 'veiculo'
      });
    }
  }
  return itens;
}

function itensDeDestaque(materialId) {
  const paginasDestaques = lerDestaques(materialId);
  if (!paginasDestaques) return [];
  const paginas = lerExtracao(materialId) || [];
  const itens = [];
  for (const pg of paginas) {
    const marcas = paginasDestaques.find((p) => p.pagina === pg.pagina);
    const destaques = (marcas && marcas.destaques) || [];
    if (destaques.length < 2) continue;
    const linhas = String(pg.texto || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const indices = [];
    for (const d of destaques) {
      const alvo = semAcento(d.texto);
      for (let k = 0; k < linhas.length; k++) {
        if (semAcento(linhas[k]) === alvo) indices.push({ ...d, idx: k });
      }
    }
    indices.sort((a, b) => a.idx - b.idx);
    for (let i = 0; i < indices.length; i++) {
      const marca = indices[i];
      const fim = i + 1 < indices.length ? indices[i + 1].idx : linhas.length;
      if (fim <= marca.idx + 1) continue;
      const corpo = linhas
        .slice(marca.idx + 1, fim)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      // Nome de item não tem dígito nem fecha em ponto: linha de ficha (`Perícias Guerra +21,
      // Intuição +19.`) é destaque tipográfico, mas nunca nome.
      const destaque = marca.texto.replace(/\s+/g, ' ').trim();
      const nome = (destaque.match(/^([^.]{3,60})\.\s/) || [null, destaque])[1].replace(/\.$/, '').trim();
      if (!nomeDeItemValido(nome) || /(?:tesouro|equipamento|per[íi]cias|iniciativa|pontos de|deslocamento)/i.test(nome)) continue;
      // Duas fichas possíveis: item mágico (`Acessório menor; preço T$ 3.000.`) e veículo
      // (`Veículo Enorme, ... preço: T$ 12.000.`). O preço é o mesmo dado; muda a forma.
      const ficha = RE_CAUDA_MAGICA.exec(corpo) || RE_CAUDA_VEICULO.exec(corpo);
      if (!ficha || RE_CAUDA_RUIDO.test(ficha[1])) continue;
      const descricao = corpo.slice(0, ficha.index).trim();
      if (descricao.replace(/[^A-Za-zÀ-ÿ0-9]/g, '').length < 10) continue;
      itens.push({
        nome,
        categoria: ficha[1].trim(),
        preco: Number(String(ficha[2]).replace(/\./g, '').replace(',', '.')) || 0,
        preco_texto: ficha[2],
        espacos: 0,
        descricao_verbatim: descricao,
        pagina: pg.pagina,
        prova: ficha[0].trim(),
        forma: 'destaque_tipografico'
      });
    }
  }
  return itens;
}

/** Itens de prosa de um material, deduplicados por nome (a mesma entrada pode repetir na página). */
function itensDeProsa(materialId) {
  const paginas = lerExtracao(materialId) || [];
  const vistos = new Set();
  const itens = [];
  for (const pg of paginas) {
    const texto = achatarLinhas(String(pg.texto || '').split(/\r?\n/));
    for (const entrada of entradasDeLoja(texto)) {
      const chave = entrada.nome.toLowerCase();
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      itens.push(normalizar(entrada, pg.pagina));
    }
  }
  // Catálogo de item mágico (`Acessório maior, preço T$ 37.000.`) e ficha de arma em uma linha:
  // mesma lista, formas diferentes.
  for (const item of [
    ...itensDeCatalogoMagico(materialId),
    ...itensDeFichaEmLinha(materialId),
    ...itensDeCaixaDeArma(materialId),
    ...itensDeTabelaCabecalho(materialId),
    ...itensDeDestaque(materialId),
    ...itensDeVeiculo(materialId)
  ]) {
    const chave = item.nome.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    itens.push(item);
  }
  return { material_id: materialId, paginas_lidas: paginas.length, itens };
}

function materiaisComEntradaDeLoja() {
  if (!fs.existsSync(VARREDURA_PATH)) throw new Error('catalogo/varrer-itens.json ausente: rode `npm run varrer:itens` primeiro.');
  const varredura = JSON.parse(fs.readFileSync(VARREDURA_PATH, 'utf8'));
  return (varredura.materiais || []).filter((m) => Number((m.classes || {}).ENTRADA_DE_LOJA || 0) > 0).map((m) => m.material_id);
}

function materiaisDoEscopo() {
  if (!fs.existsSync(VARREDURA_PATH)) throw new Error('catalogo/varrer-itens.json ausente: rode `npm run varrer:itens` primeiro.');
  const varredura = JSON.parse(fs.readFileSync(VARREDURA_PATH, 'utf8'));
  return (varredura.materiais || []).map((m) => m.material_id);
}

function relatorioMarkdown(resultado) {
  const l = [];
  l.push('# Itens em prosa de loja — extração com prova');
  l.push('');
  l.push(`Materiais com item: **${resultado.materiais.length}** · itens: **${resultado.totais.itens}**`);
  l.push('');
  for (const m of resultado.materiais) {
    l.push(`## \`${m.material_id}\` — ${m.itens.length} item(ns) em ${m.paginas_lidas} página(s)`);
    l.push('');
    l.push('| item | categoria | preço | espaços | p. |');
    l.push('| --- | --- | ---: | ---: | ---: |');
    for (const it of m.itens) l.push(`| ${it.nome} | ${it.categoria} | T$ ${it.preco_texto} | ${it.espacos || '—'} | ${it.pagina} |`);
    l.push('');
  }
  return l.join('\n');
}

/** Relatório já gravado — base do recorte por material. */
function lerRelatorioAnterior() {
  try {
    const dados = JSON.parse(fs.readFileSync(SAIDA_JSON, 'utf8'));
    return Array.isArray(dados.materiais) ? dados.materiais : [];
  } catch {
    return [];
  }
}

function parseArgs(argv) {
  const o = { todos: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--material' && argv[i + 1]) o.material = argv[++i];
    else if (argv[i] === '--pendentes') o.pendentes = true;
  }
  return o;
}

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  const recorte = Boolean(opcoes.material);
  let alvos = opcoes.pendentes ? materiaisComEntradaDeLoja() : materiaisDoEscopo();
  if (opcoes.material) alvos = [opcoes.material];
  if (!alvos.length) {
    console.log('nenhum material com item em prosa de loja');
    return;
  }

  // `--material` é RECORTE, não substituição: ele atualiza a entrada daquele material e preserva
  // o resto do relatório. Sem isso, um run de conferência apagava o levantamento inteiro (foi o
  // que aconteceu com o arquivo antes de 8/dez: sobrou um material só).
  const anteriores = recorte ? lerRelatorioAnterior() : [];
  const porMaterial = new Map(anteriores.map((m) => [m.material_id, m]));
  for (const id of alvos) {
    const r = itensDeProsa(id);
    if (!r.itens.length) {
      if (recorte) {
        console.log(`${id}: nenhum item em prosa`);
        porMaterial.delete(id);
      }
      continue;
    }
    porMaterial.set(id, r);
    console.log(`${id}: ${r.itens.length} item(ns) — ${r.itens.map((i) => i.nome).slice(0, 4).join(', ')}${r.itens.length > 4 ? ', …' : ''}`);
  }

  const materiais = [...porMaterial.values()].sort((a, b) => a.material_id.localeCompare(b.material_id));
  const totais = { itens: materiais.reduce((s, m) => s + m.itens.length, 0), materiais: materiais.length };
  const resultado = { gerado_em: new Date().toISOString(), totais, materiais };
  fs.writeFileSync(SAIDA_JSON, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
  fs.writeFileSync(SAIDA_MD, relatorioMarkdown(resultado) + '\n', 'utf8');
  console.log(`\n${materiais.length} material(is) · ${totais.itens} item(ns) em prosa`);
  console.log('relatório: catalogo/itens-prosa.md');
}

if (require.main === module) {
  try {
    main();
  } catch (erro) {
    console.error('❌ extrair-itens-prosa:', erro.message);
    process.exit(1);
  }
}

module.exports = {
  itensDeProsa,
  itensDeFichaEmLinha,
  itensDeCatalogoMagico,
  itensDeCaixaDeArma,
  itensDeTabelaCabecalho,
  itensDaTabela,
  itensDeDestaque,
  itensDeVeiculo,
  nomeDeVeiculoValido,
  desversalete,
  normalizar
};
