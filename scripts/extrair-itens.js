#!/usr/bin/env node
/**
 * Extrator de ITEM a partir da geometria da tabela de equipamento.
 *
 * Por que geometria: o texto do layout achata a tabela em uma célula por linha (`Arma`, `Dano`,
 * `Preço`…), então a linha do equipamento não é recuperável por regex. `scripts/extract-geometria.py`
 * entrega cada linha visual com o `x` de cada célula; aqui as colunas são reconstruídas pelo
 * cabeçalho (`Preço`, `Dano`, `Crítico`, `Alcance`, `Tipo`, `Espaços`) e cada célula cai na coluna
 * de `x` mais próximo.
 *
 * Regra de aceitação (nada é inventado):
 *   1. a página tem cabeçalho com `Preço` e (`Dano` ou `Proteção`/`Defesa`);
 *   2. a linha tem preço com valor (`T$ 15` ou `15`);
 *   3. a linha tem dano com dado (`1d8`) **ou** proteção numérica — senão é categoria, não item.
 *
 * Uso (dry-run):
 *   python scripts/extract-geometria.py <pdf> --paginas 220-222 > /tmp/geo.json
 *   node scripts/extrair-itens.js --geometria /tmp/geo.json
 */

const fs = require('fs');
const path = require('path');

const TOLERANCIA_COLUNA = 34; // pontos: célula mais distante que isso não é da coluna
const COLUNAS = {
  item: ['item', 'equipamento', 'objeto', 'mercadoria', 'serviço', 'servico'],
  preco: ['preço', 'preco', 'preço (t$)', 'custo'],
  dano: ['dano'],
  critico: ['crítico', 'critico', 'margem'],
  alcance: ['alcance'],
  tipo: ['tipo'],
  espacos: ['espaços', 'espacos', 'slots'],
  protecao: ['proteção', 'protecao', 'defesa', 'bônus', 'bonus'],
  penalidade: ['penalidade']
};

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const PREPOSICOES_CAT = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
const RE_VERSALETE_CAT = /^[a-zà-ú][A-Za-zÀ-ú'’-]*[A-ZÀ-Ú]/;
function normalizarCategoria(texto) {
  return String(texto || '')
    .split(/\s+/)
    .map((p, idx) => {
      if (!RE_VERSALETE_CAT.test(p)) return p;
      const low = p.toLowerCase();
      if (idx > 0 && PREPOSICOES_CAT.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ')
    .trim();
}

/** Coluna a partir do texto do cabeçalho. */
function colunaDeCabecalho(texto) {
  const t = norm(texto).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  // Comparação EXATA: com prefixo, a palavra "e" de "Armaduras e Escudos" casava com "Espaços" e
  // movia a âncora para x=125 — o que engolia o nome do item ("Escudo de vime" virava "Escudo de").
  for (const [coluna, nomes] of Object.entries(COLUNAS)) {
    if (nomes.some((n) => norm(n) === t)) return coluna;
  }
  return null;
}

/** Detecta todos os blocos de cabeçalho de tabela na página (1 ou 2 colunas lado a lado). */
function blocosDeCabecalho(linhas) {
  const blocos = [];
  for (const linha of linhas || []) {
    const celulas = [...(linha.celulas || [])].sort((a, b) => a.x - b.x);
    const segmentos = [];
    let atual = {};
    for (const c of celulas) {
      const coluna = colunaDeCabecalho(c.texto);
      if (!coluna) continue;
      if ((coluna === 'item' && Object.keys(atual).length > 0) || atual[coluna] !== undefined) {
        segmentos.push(atual);
        atual = {};
      }
      atual[coluna] = c.x;
    }
    if (Object.keys(atual).length > 0) segmentos.push(atual);

    const validos = [];
    for (const mapa of segmentos) {
      const ehArmaOuArmadura = mapa.preco !== undefined && (mapa.dano !== undefined || mapa.protecao !== undefined);
      const ehMercadoria = mapa.item !== undefined && mapa.preco !== undefined && mapa.espacos !== undefined && !ehArmaOuArmadura;
      if (!ehArmaOuArmadura && !ehMercadoria) continue;
      const { item: itemX, ...ancoras } = mapa;
      validos.push({
        y: linha.y,
        yFim: Infinity,
        itemX: itemX ?? null,
        mercadoria: ehMercadoria,
        ancoras
      });
    }
    validos.sort((a, b) => (a.itemX ?? a.ancoras.preco) - (b.itemX ?? b.ancoras.preco));
    for (let i = 0; i < validos.length; i++) {
      const b = validos[i];
      const prox = validos[i + 1];
      if (b.mercadoria) {
        if (i === 0) {
          b.minX = b.itemX >= 250 ? Math.min(b.itemX - 15, b.ancoras.preco - 125) : 0;
        } else {
          b.minX = validos[i - 1].maxX;
        }
        if (prox) {
          const leftEnd = Math.max(...Object.values(b.ancoras)) + 25;
          const proxStart = prox.itemX !== null ? Math.min(prox.itemX, prox.ancoras.preco - 110) : Math.min(...Object.values(prox.ancoras)) - 40;
          b.maxX = (leftEnd + proxStart) / 2;
        } else {
          b.maxX = Math.max(...Object.values(b.ancoras)) + 55;
        }
      } else {
        b.minX = i > 0 ? validos[i - 1].maxX : -Infinity;
        b.maxX = prox ? (prox.itemX ?? Math.min(...Object.values(prox.ancoras)) - 40) : Infinity;
      }
      blocos.push(b);
    }
  }
  for (let i = 0; i < blocos.length; i++) {
    for (let j = i + 1; j < blocos.length; j++) {
      if (blocos[j].y > blocos[i].y && blocos[j].minX < blocos[i].maxX && blocos[i].minX < blocos[j].maxX) {
        blocos[i].yFim = blocos[j].y;
        break;
      }
    }
  }
  return blocos;
}

/** Cabeçalho da tabela na página: primeira âncora encontrada (compatibilidade). */
function ancorasDoCabecalho(linhas) {
  const [primeiro] = blocosDeCabecalho(linhas);
  return primeiro ? { y: primeiro.y, ancoras: primeiro.ancoras } : null;
}

function valorDePreco(texto) {
  const m = String(texto || '').match(/(\d[\d.]*(?:,\d+)?)/);
  return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : null;
}

function extrairPenalidade(texto) {
  const m = String(texto || '').match(/[-–−]?\s*(\d+)/);
  if (!m) return 0;
  const sinal = /[-–−]/.test(String(texto)) ? -1 : 1;
  return sinal * Number(m[1]);
}

function valorDeDano(texto) {
  const m = String(texto || '').match(/(\d+)\s*d\s*(\d+)/i);
  return m ? `${m[1]}d${m[2]}` : null;
}

/**
 * Reconstrói os itens de UMA página com geometria (suporta 1 ou 2 colunas isoladas por X).
 * @param {{pagina:number, linhas:Array<{y:number, celulas:Array<{x:number, texto:string}>}>}} pagina
 */
function itensDePagina(pagina) {
  const blocos = blocosDeCabecalho(pagina.linhas);
  if (!blocos.length) return [];

  const itens = [];
  for (const bloco of blocos) {
    const { ancoras } = bloco;
    const inicioNome = Math.min(...Object.values(ancoras));

    if (bloco.mercadoria) {
      const linhasBloco = [];
      for (const linha of pagina.linhas || []) {
        if (linha.y <= bloco.y || linha.y >= bloco.yFim || linha.y >= 735) continue;
        const celulas = (linha.celulas || []).filter((c) => c.x >= bloco.minX && c.x < bloco.maxX);
        if (!celulas.length) continue;
        const textoLinha = celulas.map((c) => c.texto).join(' ').replace(/\s+/g, ' ').trim();
        if (/Felipe\s+Sim[õo]es|@gmail/i.test(textoLinha)) continue;

        const porColuna = {};
        const nome = [];
        for (const c of celulas) {
          let melhor = null;
          let dist = Infinity;
          for (const [coluna, x] of Object.entries(ancoras)) {
            const d = Math.abs(c.x - x);
            if (d < dist) {
              dist = d;
              melhor = coluna;
            }
          }
          if (melhor && dist <= TOLERANCIA_COLUNA) {
            porColuna[melhor] = porColuna[melhor] ? `${porColuna[melhor]} ${c.texto}` : c.texto;
          } else if (c.x < inicioNome) {
            nome.push(c.texto);
          }
        }
        const preco = valorDePreco(porColuna.preco);
        const espacosLimpo = (porColuna.espacos || '').trim();
        const temEspacosValido = /^(?:\d+(?:[.,]\d+)?|[—–-])$/.test(espacosLimpo);
        linhasBloco.push({
          y: linha.y,
          celulas,
          textoLinha,
          preco,
          precoTexto: (porColuna.preco || '').trim(),
          espacosLimpo,
          priced: preco !== null && temEspacosValido,
          nomeTexto: nome.join(' ').replace(/\s+/g, ' ').trim(),
          firstX: celulas[0].x
        });
      }

      const pricedStarts = linhasBloco.filter((r) => r.priced && r.nomeTexto).map((r) => r.firstX);
      const fallbackStarts = pricedStarts.length
        ? pricedStarts
        : linhasBloco.filter((r) => !r.priced && r.firstX < inicioNome - 40 && !/^(?:Pre[çc]o|Espa[çc]os)$/i.test(r.textoLinha)).map((r) => r.firstX);
      const baseItemX = fallbackStarts.length ? Math.min(...fallbackStarts) : bloco.itemX;
      let categoria = '';
      let pendente = '';
      let grupo = '';

      for (let i = 0; i < linhasBloco.length; i++) {
        const row = linhasBloco[i];
        if (row.priced) {
          let nomeRaw = row.nomeTexto;
          let consumiuProx = false;
          if (!nomeRaw) {
            const prev = i > 0 ? linhasBloco[i - 1] : null;
            const prox = i + 1 < linhasBloco.length ? linhasBloco[i + 1] : null;
            const usaPrev = pendente && prev && !prev.priced && row.y - prev.y <= 10;
            const usaProx = prox && !prox.priced && prox.y - row.y <= 10 && Math.abs(prox.firstX - baseItemX) <= 12 && !/[.!?]$/.test(prox.textoLinha);
            const partes = [];
            if (usaPrev) { partes.push(pendente); pendente = ''; }
            if (usaProx) { partes.push(prox.textoLinha); consumiuProx = true; }
            nomeRaw = partes.join(' ').replace(/\s+/g, ' ').trim();
          } else if (row.firstX >= baseItemX + 10 && grupo) {
            nomeRaw = `${grupo} — ${nomeRaw}`;
            pendente = '';
          } else {
            grupo = '';
            if (pendente) {
              nomeRaw = `${pendente} ${nomeRaw}`;
              pendente = '';
            }
          }
          if (
            nomeRaw.length >= 2 &&
            !/^(Item|Pre[çc]o|Espa[çc]os)$/i.test(nomeRaw) &&
            !/[.!?]$/.test(nomeRaw)
          ) {
            itens.push({
              pagina: pagina.pagina,
              nome: nomeRaw,
              categoria,
              preco: row.preco,
              preco_texto: row.precoTexto,
              moeda: /\bPP\b/i.test(row.precoTexto) ? 'PP' : 'T$',
              dano: null,
              critico: null,
              alcance: null,
              tipoDano: null,
              espacos: /^[—–-]$/.test(row.espacosLimpo) ? '0' : row.espacosLimpo,
              protecao: null,
              penalidade: 0,
              tipo: 'mercadoria'
            });
          }
          if (consumiuProx) i++;
          continue;
        }

        if (row.firstX >= baseItemX + 20 && !/T\$|\d/.test(row.textoLinha) && row.textoLinha.length >= 3 && row.textoLinha.length <= 45) {
          categoria = normalizarCategoria(row.textoLinha.replace(/\s*\(continua[çc][ãa]o\)\s*/gi, ''));
          pendente = '';
          grupo = '';
        } else if (
          Math.abs(row.firstX - baseItemX) <= 10 &&
          !/T\$|\d|[.!?]$/.test(row.textoLinha) &&
          row.textoLinha.length >= 3 &&
          row.textoLinha.length <= 45
        ) {
          pendente = row.textoLinha;
          grupo = row.textoLinha;
        } else {
          pendente = '';
          grupo = '';
        }
      }
      continue;
    }

    let categoria = '';
    for (const linha of pagina.linhas || []) {
      if (linha.y <= bloco.y || linha.y >= bloco.yFim) continue;
      if (linha.y >= 735) continue;
      const celulas = (linha.celulas || []).filter((c) => c.x >= bloco.minX && c.x < bloco.maxX);
      if (!celulas.length) continue;

      const textoLinha = celulas.map((c) => c.texto).join(' ').replace(/\s+/g, ' ').trim();
      if (/Felipe\s+Sim[õo]es|@gmail/i.test(textoLinha)) continue;

      // Faixa de categoria ("Corpo a Corpo — Leves", "Armas Marciais"): linha sem preço, sem dado e
      // sem dígito. Não pode ser `x < primeiro campo`: a categoria é centralizada e cai sob as colunas.
      if (!/T\$|\d/.test(textoLinha)) {
        if (textoLinha) categoria = textoLinha;
        continue;
      }

      const porColuna = {};
      const nome = [];
      for (const c of celulas) {
        let melhor = null;
        let dist = Infinity;
        for (const [coluna, x] of Object.entries(ancoras)) {
          const d = Math.abs(c.x - x);
          if (d < dist) {
            dist = d;
            melhor = coluna;
          }
        }
        if (melhor && dist <= TOLERANCIA_COLUNA) {
          porColuna[melhor] = porColuna[melhor] ? `${porColuna[melhor]} ${c.texto}` : c.texto;
        } else if (c.x < inicioNome) {
          nome.push(c.texto);
        }
      }

      const preco = valorDePreco(porColuna.preco);
      const dano = valorDeDano(porColuna.dano);
      // Proteção só vale em célula curta (`+2`, `5`): parágrafo que cai sob a coluna por acidente
      // ("em +3. Preço") não pode transformar prosa em item.
      const protecaoTexto = (porColuna.protecao || '').trim();
      const protecao = /^[+-]?\d+$/.test(protecaoTexto) ? protecaoTexto : null;
      if (preco === null || (!dano && !protecao)) continue;
      const nomeItem = nome.join(' ').replace(/\s+/g, ' ').trim();
      if (nomeItem.length < 2) continue;

      itens.push({
        pagina: pagina.pagina,
        nome: nomeItem,
        categoria,
        preco,
        dano,
        critico: (porColuna.critico || '').trim() || null,
        alcance: (porColuna.alcance || '').trim() || null,
        tipoDano: (porColuna.tipo || '').trim() || null,
        espacos: (porColuna.espacos || '').trim() || null,
        protecao,
        penalidade: extrairPenalidade(porColuna.penalidade),
        tipo: dano ? 'arma' : 'equipamento'
      });
    }
  }
  return itens;
}

function itensDoArquivo(geometria) {
  const itens = [];
  const rejeitadas = [];
  for (const pagina of geometria.paginas || []) {
    const achados = itensDePagina(pagina);
    if (achados.length) itens.push(...achados);
    else if (ancorasDoCabecalho(pagina.linhas)) rejeitadas.push(pagina.pagina);
  }
  return { itens, rejeitadas };
}

function main() {
  const args = process.argv.slice(2);
  const lerArg = (nome) => {
    const i = args.indexOf(nome);
    return i >= 0 ? args[i + 1] : null;
  };
  const arquivo = lerArg('--geometria');
  if (!arquivo) {
    console.error('uso: node scripts/extrair-itens.js --geometria <arquivo.json> [--json saida.json]');
    process.exit(1);
  }
  const geometria = JSON.parse(fs.readFileSync(path.resolve(arquivo), 'utf8'));
  const { itens, rejeitadas } = itensDoArquivo(geometria);
  const saida = lerArg('--json');
  if (saida) fs.writeFileSync(path.resolve(saida), JSON.stringify({ itens, rejeitadas }, null, 1) + '\n');
  for (const item of itens) {
    console.log(`${item.pagina} | ${item.nome} | T$ ${item.preco} | ${item.dano || item.protecao} | ${item.tipo}`);
  }
  console.log(`\nitens detectados: ${itens.length}${rejeitadas.length ? ` | páginas com cabeçalho sem item: ${rejeitadas.join(', ')}` : ''}`);
}

if (require.main === module) main();

module.exports = { itensDePagina, itensDoArquivo, colunaDeCabecalho, ancorasDoCabecalho };
