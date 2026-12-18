#!/usr/bin/env node
/**
 * Extratores tipográficos especializados para conteúdos avançados em publicações (`PUB-*`):
 *   - PUB-ATLAS-DE-ARTON (Origens Regionais, pp. 472-481 -> Item:poder tipo='origem')
 *   - PUB-GUIA-DE-DEUSES-MENORES (Poderes Concedidos, pp. 7-55 -> Item:poder tipo='concedido')
 *   - PUB-A-LIBERTACAO-DE-VALKARIA (Deuses Antigos pp. 16-19 + Distinções pp. 188-198 -> Item:poder)
 *   - PUB-LIVRO-BASICO Cap. 8 (Armas/Armaduras/Escudos Específicos, Poções, Acessórios, Artefatos & Tabelas 8-2..8-15)
 *   - PUB-HEROIS-DE-ARTON (Armas/Armaduras/Escudos/Esotéricos/Acessórios Específicos, pp. 259-272)
 *   - PUB-AMEACAS-DE-ARTON Extras (Armadura de Quitina/Veste de Teia/Escudo de Couro, Parceiros p.401, Materiais Especiais pp.401-403, Recursos p.403-404, Itens Mágicos p.405)
 *   - PUB-SKYFALL-RPG Extras (Materiais Especiais p.47, Benefícios de Aposentadoria pp.48-49)
 */

const { isCanonicalSpell } = require('../spell-library');

const PRONOMES_HIFEN = /^(se|te|me|lhe|lhes|nos|vos|o|a|os|as|lo|la|los|las|no|na|nos|nas)$/i;

function normaliza(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

function normChave(s) {
  return normaliza(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function limparProsaPdf(linhas) {
  let out = '';
  for (const raw of linhas) {
    const t = normaliza(raw);
    if (!t) continue;
    if (!out) {
      out = t;
      continue;
    }
    if (out.endsWith('-')) {
      const m = out.match(/([A-Za-zÁÉÍÓÚÂÊÔÃÕÇáéíóúâêôãõç]+)-$/);
      const nextWord = (t.match(/^([A-Za-zÁÉÍÓÚÂÊÔÃÕÇáéíóúâêôãõç]+)/) || [])[1] || '';
      if (m && !PRONOMES_HIFEN.test(nextWord) && /^[a-záéíóúâêôãõç]/.test(nextWord)) {
        out = out.slice(0, -1) + t;
        continue;
      }
    }
    out += ' ' + t;
  }
  return out
    .replace(/\s+/g, ' ')
    .replace(/\bBenefício\.(?=\S)/g, 'Benefício. ')
    .replace(/\bItens\.(?=\S)/g, 'Itens. ')
    .replace(/\bPré-requisito(s)?:(?=\S)/gi, 'Pré-requisito$1: ')
    .trim();
}

function toTitleCasePt(s) {
  const minor = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'ou', 'a', 'o', 'para', 'com']);
  const words = normaliza(s).split(' ');
  return words
    .map((w, idx) => {
      const low = w.toLowerCase();
      if (idx > 0 && minor.has(low)) return low;
      if (low.includes('’') || low.includes("'")) {
        const sep = low.includes('’') ? '’' : "'";
        return low.split(sep).map((p, j) => (j === 0 && minor.has(p) && idx > 0 ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(sep);
      }
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function parsePrecoTs(str) {
  const m = String(str || '').match(/T\$\s*([\d.]+(?:,\d+)?)/i);
  if (!m) return 0;
  return Number(m[1].replace(/\./g, '').replace(',', '.')) || 0;
}

/** Agrupa linhas de tabela que quebram entre colunas (c0/c1/c2) por coordenada Y aproximada */
function agruparPorY(linhas, yTol = 2.6) {
  const groups = [];
  const sorted = [...linhas].sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  for (const l of sorted) {
    const last = groups.find(g => Math.abs(g.y0 - l.y0) <= yTol);
    if (last) {
      last.items.push(l);
      last.items.sort((a, b) => a.x0 - b.x0);
    } else {
      groups.push({ y0: l.y0, items: [l] });
    }
  }
  return groups;
}

function ehRodapeLivro(l) {
  const t = normaliza(l.txt);
  if (!t) return true;
  if (/^(Atlas de Arton|Deuses Menores|Libertação de Valkaria|Capítulo \w+|Acessórios|Armas Específicas|Armaduras Específicas|Itens Mágicos|Poções|Encantos|Artefatos)$/i.test(t) && l.clr !== '#cd1829' && l.clr !== '#ce2a28' && l.clr !== '#9b531f' && l.clr !== '#423d79' && l.sz < 14) {
    return true;
  }
  if (/^\d{1,3}$/.test(t) && (l.y0 > 740 || l.y0 < 60)) return true;
  return false;
}

/**
 * 1. PUB-ATLAS-DE-ARTON — Origens Regionais (pp. 472-481)
 */
function extrairOrigensAtlas(paginasTipografia) {
  const origens = [];
  let atual = null;
  let esperandoRegiao = false;

  const fechar = () => {
    if (!atual) return;
    const nome = normaliza(atual.titulos.join(' '));
    const desc = limparProsaPdf(atual.linhas);
    if (nome && desc.length >= 25 && /Benef[íi]cio\./i.test(desc)) {
      origens.push({
        nome,
        tipo: 'origem',
        origin: normaliza(atual.regiao || ''),
        pagina: atual.pagina,
        descricao: desc
      });
    }
    atual = null;
    esperandoRegiao = false;
  };

  for (const pg of paginasTipografia) {
    if (pg.pagina < 472 || pg.pagina > 482) continue;
    for (const l of pg.linhas || []) {
      if (ehRodapeLivro(l)) continue;
      const t = normaliza(l.txt);
      if (!t) continue;
      // Caixas laterais brancas (ex: Personagens Puristas) ou tabelas resumo não fazem parte da descrição da origem
      if (l.clr === '#ffffff' || l.clr === '#f8d97a') {
        continue;
      }
      if (l.f && l.f.startsWith('SourceSansPro') && /Tabela:/i.test(t)) continue;
      if (l.clr === '#823320' && l.sz >= 11) continue;

      const isTitle = l.f && l.f.includes('Tormenta20') && l.sz >= 14.5 && l.sz <= 19 && l.clr === '#9b531f';
      const isRegion = l.f && l.f.includes('Tormenta20') && l.sz >= 9.5 && l.sz <= 12.5 && l.clr === '#9b531f';

      if (isTitle) {
        if (/^(Origens Regionais|Tabela:)/i.test(t)) continue;
        if (atual && atual.linhas.length === 0 && !atual.regiao && pg.pagina === atual.pagina) {
          atual.titulos.push(t);
        } else {
          fechar();
          atual = { titulos: [t], regiao: '', pagina: pg.pagina, linhas: [] };
          esperandoRegiao = true;
        }
        continue;
      }
      if (isRegion && atual && esperandoRegiao) {
        atual.regiao = atual.regiao ? `${atual.regiao} ${t}` : t;
        esperandoRegiao = false;
        continue;
      }
      if (atual) {
        esperandoRegiao = false;
        // Ignora letra capitular gigante isolada
        if (l.sz > 30 && t.length <= 2) continue;
        atual.linhas.push(t);
      }
    }
  }
  fechar();
  return origens;
}

/**
 * 2. PUB-GUIA-DE-DEUSES-MENORES — Poderes Concedidos (pp. 7-55+)
 */
function extrairDeusesMenoresConcedidos(paginasTipografia) {
  const poderes = [];
  let divindadeAtual = '';
  let esperandoTituloDeus = false;
  let atual = null;

  const fechar = () => {
    if (!atual) return;
    let nome = normaliza(atual.titulos.join(' '))
      .replace(/\s+poder\s+concedido$/i, '')
      .replace(/\s+poderes\s+concedidos$/i, '')
      .trim();
    const desc = limparProsaPdf(atual.linhas);
    if (nome && desc.length >= 20 && !isCanonicalSpell(nome)) {
      poderes.push({
        nome,
        tipo: 'concedido',
        origin: atual.divindade,
        preRequisito: atual.divindade ? `Devoto de ${atual.divindade}` : '',
        pagina: atual.pagina,
        descricao: desc
      });
    }
    atual = null;
  };

  for (const pg of paginasTipografia) {
    if (pg.pagina < 7 || pg.pagina > 67) continue;
    for (const l of pg.linhas || []) {
      const t = normaliza(l.txt);
      if (!t) continue;
      if (l.clr === '#531821' || l.clr === '#823320' || l.clr === '#ffffff' || l.clr === '#f8d97a') {
        if (l.clr === '#531821' && atual) fechar();
        continue;
      }

      const isDeityTitle = l.f && l.f.includes('Tormenta20') && l.sz >= 22 && l.clr === '#cd1829';
      const isPowerTitle = l.f && l.f.includes('Tormenta20') && l.sz >= 14.5 && l.sz <= 19.5 && l.clr === '#cd1829';
      const isPowerTag = l.f && l.f.includes('Tormenta20') && l.sz >= 9.5 && l.sz <= 12.5 && l.clr === '#cd1829' && /^poder(?:es)? concedido/i.test(t);

      if (isDeityTitle) {
        fechar();
        if (esperandoTituloDeus && divindadeAtual) {
          divindadeAtual = `${divindadeAtual} ${t}`.trim();
        } else {
          divindadeAtual = t;
          esperandoTituloDeus = true;
        }
        continue;
      }
      esperandoTituloDeus = false;

      if (isPowerTag) {
        continue;
      }
      if (isPowerTitle) {
        if (/^poder(?:es)? concedido/i.test(t)) continue;
        if (atual && atual.linhas.length === 0 && pg.pagina === atual.pagina) {
          atual.titulos.push(t);
        } else {
          fechar();
          atual = { titulos: [t], divindade: divindadeAtual, pagina: pg.pagina, linhas: [] };
        }
        continue;
      }

      if (atual) {
        // Outras seções da divindade seguinte ou caixa
        if (l.lead && l.lead.clr === '#b72729' && /^(Crenças|Símbolo|Canalizar|Arma Preferida|Devotos|Obrigações)/i.test(l.lead.txt)) {
          fechar();
          continue;
        }
        if (l.clr === '#b72729' && /^(Crenças|Símbolo|Canalizar|Arma Preferida|Devotos|Obrigações)/i.test(t)) {
          fechar();
          continue;
        }
        atual.linhas.push(t);
      }
    }
  }
  fechar();

  // Mescla duplicatas por nome preservando múltiplas divindades devotas
  const byKey = new Map();
  for (const p of poderes) {
    const k = normChave(p.nome);
    if (!byKey.has(k)) {
      byKey.set(k, { ...p, divindades: p.origin ? [p.origin] : [] });
    } else {
      const prev = byKey.get(k);
      if (p.origin && !prev.divindades.includes(p.origin)) {
        prev.divindades.push(p.origin);
        prev.preRequisito = `Devoto de ${prev.divindades.join(', ')}`;
        prev.origin = prev.divindades.join(', ');
      }
    }
  }
  return [...byKey.values()];
}

/**
 * 3. PUB-A-LIBERTACAO-DE-VALKARIA — Deuses Antigos (pp. 16-19) & Distinções (pp. 188-198)
 */
function extrairValkariaPoderes(paginasTipografia) {
  const poderes = [];
  // Parte A: Deuses Antigos (pp. 16-19)
  let deus = '';
  let emPoderesDeuses = false;
  let cur = null;
  const fechar = (destTipo) => {
    if (!cur) return;
    const nome = normaliza(cur.nome);
    const desc = limparProsaPdf(cur.linhas);
    if (nome && desc.length >= 20 && !isCanonicalSpell(nome)) {
      poderes.push({
        nome,
        tipo: destTipo,
        origin: cur.origin,
        preRequisito: cur.preRequisito || (cur.origin ? (destTipo === 'concedido' ? `Devoto de ${cur.origin}` : cur.origin) : ''),
        pagina: cur.pagina,
        descricao: desc
      });
    }
    cur = null;
  };

  for (const pg of paginasTipografia) {
    if (pg.pagina < 16 || pg.pagina > 19) continue;
    for (const l of pg.linhas || []) {
      const t = normaliza(l.txt);
      if (!t || ehRodapeLivro(l)) continue;
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 20) {
        fechar('concedido');
        deus = toTitleCasePt(t);
        emPoderesDeuses = false;
        continue;
      }
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 14 && /Poderes Concedidos/i.test(t)) {
        fechar('concedido');
        emPoderesDeuses = true;
        continue;
      }
      if (l.clr === '#ffffff' || l.clr === '#f8d97a') {
        fechar('concedido');
        emPoderesDeuses = false;
        continue;
      }
      if (emPoderesDeuses) {
        if (l.lead && l.lead.clr === '#b72729') {
          fechar('concedido');
          const nome = normaliza(l.lead.txt).replace(/\.$/, '');
          cur = { nome, origin: deus, pagina: pg.pagina, linhas: [l.lead.rest] };
          continue;
        }
        if (cur) cur.linhas.push(t);
      }
    }
  }
  fechar('concedido');

  // Parte B: Distinções (pp. 188-198)
  let distAtual = '';
  let emPoderesDist = false;
  let expectingDistName = false;
  for (const pg of paginasTipografia) {
    if (pg.pagina < 188 || pg.pagina > 198) continue;
    for (const l of pg.linhas || []) {
      const t = normaliza(l.txt);
      if (!t || ehRodapeLivro(l)) continue;
      if (l.clr === '#ffffff' && l.f && l.f.includes('SourceSansPro')) continue;

      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 24) {
        if (/^distin[çc][õo]es$/i.test(t)) {
          fechar('distincao');
          emPoderesDist = false;
          continue;
        }
        fechar('distincao');
        emPoderesDist = false;
        if (expectingDistName && distAtual) {
          distAtual = `${distAtual} ${toTitleCasePt(t)}`;
        } else {
          distAtual = toTitleCasePt(t);
          expectingDistName = true;
        }
        continue;
      }
      expectingDistName = false;

      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 19 && l.sz <= 23) {
        if (/^poderes de distin[çc][ãa]o$/i.test(t) || /^marca da distin[çc][ãa]o$/i.test(t)) {
          fechar('distincao');
          emPoderesDist = true;
        } else if (/^admiss[ãa]o$/i.test(t)) {
          fechar('distincao');
          emPoderesDist = false;
        }
        continue;
      }

      if (emPoderesDist && l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 14 && l.sz <= 18.5) {
        if (cur && cur.linhas.length === 0 && pg.pagina === cur.pagina) {
          cur.nome = `${cur.nome} ${toTitleCasePt(t)}`.trim();
        } else {
          fechar('distincao');
          cur = { nome: toTitleCasePt(t), origin: distAtual, pagina: pg.pagina, linhas: [] };
        }
        continue;
      }

      if (cur && emPoderesDist) cur.linhas.push(t);
    }
  }
  fechar('distincao');

  // Parte C: Criação dos Deuses (origem, p. 193) & Escolhido dos Deuses (poderes gerais, pp. 193-195)
  let modoC = null; // 'origem' | 'geral'
  cur = null;
  const fecharC = () => {
    if (!cur) return;
    const nome = normaliza(cur.nome);
    const desc = limparProsaPdf(cur.linhas);
    if (nome && desc.length >= 20 && !isCanonicalSpell(nome)) {
      poderes.push({
        nome,
        tipo: cur.tipo || 'geral',
        origin: cur.origin || '',
        preRequisito: cur.preRequisito || '',
        pagina: cur.pagina,
        descricao: desc
      });
    }
    cur = null;
  };
  let rotuloPendente = null;
  for (const pg of paginasTipografia) {
    if (pg.pagina < 193 || pg.pagina > 195) continue;
    for (const l of pg.linhas || []) {
      const t = normaliza(l.txt);
      if (!t || ehRodapeLivro(l)) continue;
      if (l.clr === '#ffffff' || l.clr === '#f8d97a' || (l.f && l.f.startsWith('SourceSansPro'))) continue;
      if (l.clr === '#823320' && /^Recompensas$/i.test(t)) continue;

      if (l.f && l.f.includes('Tormenta20') && l.clr === '#b72729' && l.sz >= 14) {
        if (/^Nova origem:/i.test(t)) { fecharC(); rotuloPendente = 'origem'; continue; }
        if (/^Novo poder geral:/i.test(t)) { fecharC(); rotuloPendente = 'geral'; continue; }
      }
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 20 && rotuloPendente) {
        fecharC();
        modoC = rotuloPendente;
        rotuloPendente = null;
        cur = {
          nome: toTitleCasePt(t),
          tipo: modoC,
          origin: modoC === 'origem' ? 'Criação dos Deuses' : 'Escolhido dos Deuses',
          preRequisito: modoC === 'geral' ? 'Origem Criação dos Deuses ou serviço de grande importância a um deus maior' : '',
          pagina: pg.pagina,
          linhas: []
        };
        continue;
      }
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 15 && l.sz <= 18.5 && /^escolhido\b/i.test(t)) {
        fecharC();
        cur = {
          nome: toTitleCasePt(t).replace(/\bDe\s+/i, 'de '),
          tipo: 'geral',
          origin: 'Escolhido dos Deuses',
          preRequisito: 'Escolhido dos Deuses',
          pagina: pg.pagina,
          linhas: []
        };
        continue;
      }
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#cd1829' && l.sz >= 15 && cur && cur.linhas.length === 0 && pg.pagina === cur.pagina) {
        cur.nome = toTitleCasePt(`${cur.nome} ${t}`);
        continue;
      }
      if (cur) cur.linhas.push(t);
    }
  }
  fecharC();
  return poderes;
}

/**
 * Helper: parse tabelas d% contíguas 1..100 a partir de linhas tipográficas
 */
function parseTabelaD100(linhasTxt, { defaultSuffixPrice = false } = {}) {
  const entries = [];
  for (const raw of linhasTxt) {
    const t = normaliza(raw);
    if (!t) continue;
    // Match "01-05 Nome ... T$ 30.000" ou "100 Nome ..."
    const m = t.match(/^(\d{2,3})(?:\s*[–-]\s*(\d{2,3}))?\s+(.+)$/);
    if (m) {
      const min = Number(m[1]);
      const max = m[2] ? Number(m[2]) : min;
      if (min >= 1 && max <= 100 && max >= min) {
        let rest = m[3].trim();
        // Extrai preço T$ se presente no fim
        let preco = 0;
        const mp = rest.match(/\s+(T\$\s*[\d.,]+.*)$/i);
        if (mp && defaultSuffixPrice) {
          preco = parsePrecoTs(mp[1]);
        }
        entries.push({ min, max, text: rest, preco });
        continue;
      }
    }
    // Linha de continuação da entrada anterior
    if (entries.length > 0 && !/^(Tabela|d%|Número|Arma|Armadura|Acessório|Esotérico|\*|\d+Conta|\d+Apenas|\d+Role)/i.test(t)) {
      entries[entries.length - 1].text = `${entries[entries.length - 1].text} ${t}`.trim();
    }
  }
  // Valida se fecha 1..100
  if (!entries.length) return [];
  const cobertos = new Set();
  for (const e of entries) {
    for (let i = e.min; i <= e.max; i++) cobertos.add(i);
  }
  if (cobertos.size < 90 || entries[0].min !== 1) return [];
  return entries;
}

/**
 * 4. PUB-LIVRO-BASICO Cap. 8 — Tabelas (8-2..8-15), Armas Específicas, Armaduras/Escudos Específicos,
 *    Poções (Tabela 8-12), Acessórios Específicos e Artefatos.
 */
function extrairLivroBasicoCap8(paginasTipografia) {
  const byPg = new Map(paginasTipografia.map(p => [p.pagina, p]));

  const extrairLinhasCol = (pgNum, colFilter, xMin = 0, xMax = 999) => {
    const pg = byPg.get(pgNum);
    if (!pg) return [];
    return (pg.linhas || []).filter(l =>
      (colFilter === null || colFilter.includes(l.col)) &&
      l.x0 >= xMin && l.x0 <= xMax
    );
  };

  const tabelas = [];

  // A. Tabelas d% específicas (p. 337 c0 Itens Diversos; p. 337 c1+c2 Equipamento Armas/Armaduras/Esotéricos;
  //    p. 338 Superiores c0/c1/c2; p. 342 c0 Armas Mágicas; p. 343 c1 Armas Específicas;
  //    p. 345 c1 Armaduras Mágicas; p. 346 c0 Armaduras Específicas; p. 347 c1 Poções;
  //    p. 348 c1 Acessórios Menores; p. 349 c0+c1 Médios; p. 349 c2 Maiores)
  const montarTabelaCoord = (nome, pagina, rawLinhas, formula = '1d100') => {
    const grouped = agruparPorY(rawLinhas, 3.0)
      .map(g => g.items.map(i => normaliza(i.txt)).join(' '))
      .filter(s => !/^(d%|Item|Arma|Armadura|Escudo|Esotérico|Poção|Acessório|Encanto|Preço|Efeito|Tabela|Categoria)/i.test(s));
    const parsed = parseTabelaD100(grouped, { defaultSuffixPrice: true });
    if (parsed.length) {
      tabelas.push({ nome, pagina, formula, resultados: parsed });
    }
    return parsed;
  };

  // Tabela 8-3: Itens Diversos (p. 337 c0)
  montarTabelaCoord('Tabela 8-3: Itens Diversos', 337, extrairLinhasCol(337, [0]));

  // Tabela 8-4: Equipamento — Armas (p. 337 c1+c2 topo: junta c1 y>110 & <360 com c2 linhas de armas 56-100)
  const p337Armas = [
    ...extrairLinhasCol(337, [1]).filter(l => l.y0 < 365),
    ...extrairLinhasCol(337, [2]).filter(l => /^\d{2}/.test(normaliza(l.txt)))
  ];
  montarTabelaCoord('Tabela 8-4: Equipamento — Armas', 337, p337Armas);

  // Tabela 8-4: Equipamento — Armaduras & Esotéricos (em p.337, d% em c1 y>=365, nomes em c2 sem d%)
  const p337c1Low = extrairLinhasCol(337, [1]).filter(l => l.y0 >= 365 && /^\d{2}/.test(normaliza(l.txt)));
  const p337c2Names = extrairLinhasCol(337, [2]).filter(l => !/^\d{2}/.test(normaliza(l.txt)) && !/Tabela/i.test(l.txt));
  if (p337c1Low.length >= 21 && p337c2Names.length >= 21) {
    const armLinhas = [];
    for (let i = 0; i < 11; i++) {
      if (p337c1Low[i] && p337c2Names[i]) armLinhas.push(`${normaliza(p337c1Low[i].txt)} ${normaliza(p337c2Names[i].txt)}`);
    }
    const armParsed = parseTabelaD100(armLinhas);
    if (armParsed.length) tabelas.push({ nome: 'Tabela 8-4: Equipamento — Armaduras & Escudos', pagina: 337, formula: '1d100', resultados: armParsed });

    const esoLinhas = [];
    for (let i = 0; i < 10; i++) {
      if (p337c1Low[11 + i] && p337c2Names[11 + i]) esoLinhas.push(`${normaliza(p337c1Low[11 + i].txt)} ${normaliza(p337c2Names[11 + i].txt)}`);
    }
    const esoParsed = parseTabelaD100(esoLinhas);
    if (esoParsed.length) tabelas.push({ nome: 'Tabela 8-4: Equipamento — Esotéricos', pagina: 337, formula: '1d100', resultados: esoParsed });
  }

  // Tabela 8-5: Itens Superiores (p. 338 c0 Armas, c1 Armaduras, c2 Esotéricos)
  montarTabelaCoord('Tabela 8-5: Itens Superiores — Armas', 338, extrairLinhasCol(338, [0]).filter(l => l.f.startsWith('SourceSansPro')));
  montarTabelaCoord('Tabela 8-5: Itens Superiores — Armaduras & Escudos', 338, extrairLinhasCol(338, [1]).filter(l => l.f.startsWith('SourceSansPro') && l.sz >= 8.5));
  montarTabelaCoord('Tabela 8-5: Itens Superiores — Esotéricos', 338, extrairLinhasCol(338, [2]).filter(l => l.f.startsWith('SourceSansPro') && !/^1?\dº\s+T\$/.test(normaliza(l.txt))));

  // Tabelas 8-8, 8-9, 8-10, 8-11, 8-12, 8-13, 8-14, 8-15
  montarTabelaCoord('Tabela 8-8: Armas Mágicas', 342, extrairLinhasCol(342, [0]).filter(l => l.f.startsWith('SourceSansPro') && l.sz >= 8.5));
  const t89 = montarTabelaCoord('Tabela 8-9: Armas Específicas', 343, extrairLinhasCol(343, [1]).filter(l => l.f.startsWith('SourceSansPro')));
  montarTabelaCoord('Tabela 8-10: Armaduras & Escudos Mágicos', 345, extrairLinhasCol(345, [1]).filter(l => l.f.startsWith('SourceSansPro') && l.sz >= 8.5));
  const t811 = montarTabelaCoord('Tabela 8-11: Armaduras & Escudos Específicos', 346, extrairLinhasCol(346, [0]).filter(l => l.f.startsWith('SourceSansPro')));
  const t812 = montarTabelaCoord('Tabela 8-12: Poções', 347, extrairLinhasCol(347, [1]).filter(l => l.f.startsWith('SourceSansPro')));
  const t813 = montarTabelaCoord('Tabela 8-13: Acessórios Menores', 348, extrairLinhasCol(348, [1]).filter(l => l.f.startsWith('SourceSansPro')));

  // Tabela 8-14: Acessórios Médios (p. 349 c0 nomes/d% + c1 preços lado esquerdo x < 290)
  const p349t814 = [
    ...extrairLinhasCol(349, [0]).filter(l => l.f.startsWith('SourceSansPro')),
    ...extrairLinhasCol(349, [1]).filter(l => l.f.startsWith('SourceSansPro') && l.x0 < 275)
  ];
  const t814 = montarTabelaCoord('Tabela 8-14: Acessórios Médios', 349, p349t814);

  // Tabela 8-15: Acessórios Maiores (p. 349 c1 x >= 275 + c2)
  const p349t815 = [
    ...extrairLinhasCol(349, [1]).filter(l => l.f.startsWith('SourceSansPro') && l.x0 >= 275),
    ...extrairLinhasCol(349, [2]).filter(l => l.f.startsWith('SourceSansPro'))
  ];
  const t815 = montarTabelaCoord('Tabela 8-15: Acessórios Maiores', 349, p349t815);

  // B. Mapas de preço por nome a partir de t89, t811, t813, t814, t815
  const precoPorNome = new Map();
  const categPorNome = new Map();
  const registrarPreco = (entries, categoria = '') => {
    for (const e of entries) {
      const limpo = e.text.replace(/\s+T\$\s*[\d.,]+.*$/i, '').trim();
      const preco = parsePrecoTs(e.text);
      if (limpo && preco > 0) {
        precoPorNome.set(normChave(limpo), preco);
        if (categoria) categPorNome.set(normChave(limpo), categoria);
      }
    }
  };
  registrarPreco(t89, 'Arma específica');
  registrarPreco(t811, 'Armadura/Escudo específico');
  registrarPreco(t813, 'Acessório menor');
  registrarPreco(t814, 'Acessório médio');
  registrarPreco(t815, 'Acessório maior');

  // C. Extração das descrições em prosa com lead `#b62a2a` (pp. 343-344 Armas Específicas, p. 346 Armaduras/Escudos, pp. 348-352 Acessórios)
  const armasEsp = [];
  const equipsEsp = [];
  let secao = '';
  let cur = null;
  const fecharItem = () => {
    if (!cur) return;
    const nome = cur.nome.replace(/\.$/, '').trim();
    const desc = limparProsaPdf(cur.linhas);
    const key = normChave(nome);
    const preco = precoPorNome.get(key) || 0;
    if (nome && desc.length >= 20 && preco > 0) {
      if (cur.secao === 'ARMAS_ESP') {
        armasEsp.push({ nome, preco, pagina: cur.pagina, descricao: desc, categoria: categPorNome.get(key) || 'Arma específica' });
      } else if (cur.secao === 'ARMADURAS_ESP' || cur.secao === 'ESCUDOS_ESP' || cur.secao === 'ACESSORIOS') {
        equipsEsp.push({
          nome,
          preco,
          pagina: cur.pagina,
          descricao: desc,
          isEscudo: cur.secao === 'ESCUDOS_ESP' || /^escudo\b/i.test(nome),
          subtipoEquip: cur.secao === 'ARMADURAS_ESP' ? 'armadura' : cur.secao === 'ESCUDOS_ESP' ? 'escudo' : 'acessorio',
          categoria: categPorNome.get(key) || ''
        });
      }
    }
    cur = null;
  };

  for (let pn = 342; pn <= 352; pn++) {
    const pg = byPg.get(pn);
    if (!pg) continue;
    for (const l of pg.linhas || []) {
      if (ehRodapeLivro(l)) continue;
      const t = normaliza(l.txt);
      if (!t || l.f.startsWith('SourceSansPro') || (l.clr === '#823320' && l.sz >= 11)) continue;
      if (l.clr === '#ce2a28' && l.f.includes('Tormenta20')) {
        fecharItem();
        if (/Armas Espec[íi]ficas/i.test(t)) secao = 'ARMAS_ESP';
        else if (/Armaduras Espec[íi]ficas/i.test(t)) secao = 'ARMADURAS_ESP';
        else if (/Escudos Espec[íi]ficos/i.test(t)) secao = 'ESCUDOS_ESP';
        else if (/Acess[óo]rios|Descri[çc][ãa]o dos Acess[óo]rios/i.test(t)) secao = 'ACESSORIOS';
        else if (/Artefatos/i.test(t)) secao = 'ARTEFATOS';
        else secao = '';
        continue;
      }
      if (!['ARMAS_ESP', 'ARMADURAS_ESP', 'ESCUDOS_ESP', 'ACESSORIOS'].includes(secao)) continue;

      const leadRed = l.lead && l.lead.clr === '#b62a2a';
      const fullRed = !l.lead && l.clr === '#b62a2a' && l.f.includes('Bold');
      if (leadRed || fullRed) {
        fecharItem();
        const leadTxt = l.lead ? l.lead.txt : (t.match(/^([^.]{2,55}\.)\s*(.*)$/) || [])[1];
        const restTxt = l.lead ? l.lead.rest : (t.match(/^([^.]{2,55}\.)\s*(.*)$/) || [])[2];
        if (leadTxt && !/^(Ativação|Pré-requisito)/i.test(leadTxt)) {
          cur = { secao, nome: leadTxt.replace(/\.$/, '').trim(), pagina: pn, linhas: [restTxt || ''] };
          continue;
        }
      }
      if (cur) cur.linhas.push(t);
    }
  }
  fecharItem();

  // D. Poções da Tabela 8-12 (p. 347) -> Item:consumivel (potion / alchemy)
  const pocoes = [];
  for (const e of t812) {
    const preco = parsePrecoTs(e.text);
    const nome = e.text.replace(/\s*T\$\s*[\d.,]+/gi, '').replace(/\s+/g, ' ').trim();
    if (!nome || preco <= 0) continue;
    const isOleo = /\bóleo\b/i.test(nome);
    const isGranada = /\bgranada\b/i.test(nome);
    const descBase = isOleo
      ? `Óleo mágico com o efeito da magia citada (${nome}). Ativar um óleo exige uma ação padrão para aplicá-lo no objeto que será afetado.`
      : isGranada
      ? `Granada alquímica/mágica com o efeito em área da magia citada (${nome}). Ativar uma granada exige uma ação padrão para arremessá-la em alcance curto.`
      : `Poção mágica armazenada em frasco contendo o efeito da magia citada (${nome}). Beber a poção exige uma ação padrão.`;
    pocoes.push({ nome, preco, pagina: 347, descricao: descBase, tipoCons: 'potion' });
  }

  // E. Artefatos (pp. 352-355) -> Item:tesouro
  const artefatos = [];
  let artCur = null;
  const fecharArt = () => {
    if (!artCur) return;
    const desc = limparProsaPdf(artCur.linhas);
    if (artCur.nome && desc.length >= 40) {
      artefatos.push({ nome: artCur.nome, pagina: artCur.pagina, descricao: desc });
    }
    artCur = null;
  };
  for (let pn = 352; pn <= 355; pn++) {
    const pg = byPg.get(pn);
    if (!pg) continue;
    for (const l of pg.linhas || []) {
      const t = normaliza(l.txt);
      if (!t || ehRodapeLivro(l) || l.clr === '#ffffff' || l.f.startsWith('SourceSansPro') || l.clr === '#823320') continue;
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#ce2a28' && l.sz >= 18) {
        fecharArt();
        artCur = { nome: toTitleCasePt(t), pagina: pn, linhas: [] };
        continue;
      }
      if (artCur && l.sz < 30) artCur.linhas.push(t);
    }
  }
  fecharArt();

  return { tabelas, armasEsp, equipsEsp, pocoes, artefatos };
}

/**
 * 5. PUB-HEROIS-DE-ARTON — Novos Itens Mágicos Específicos (pp. 259-272)
 */
function extrairHeroisItensMagicos(paginasTipografia) {
  const byPg = new Map(paginasTipografia.map(p => [p.pagina, p]));
  const mapaPrecos = new Map();

  // Tabelas 3-9 (p.259 c1), 3-10 (p.261 c1), 3-11 (p.264 c0), 3-12 (p.267 c0/c1/c2)
  const lerTabelaPreco = (pn, linhas) => {
    const rows = agruparPorY(linhas, 3.0).map(g => g.items.map(i => normaliza(i.txt)).join(' '));
    let pending = '';
    for (const r of rows) {
      if (/^(Tabela|Arma|Armadura|Escudo|Esotérico|Acessório|Categoria|Preço)/i.test(r)) continue;
      const comb = pending ? `${pending} ${r}` : r;
      const m = comb.match(/^(.+?)\s+(Menor|M[ée]di[ao]|Maior)\s+(T\$\s*[\d.,]+)$/i);
      if (m) {
        mapaPrecos.set(normChave(m[1]), { categoria: m[2], preco: parsePrecoTs(m[3]), pagina: pn });
        pending = '';
      } else {
        pending = comb;
      }
    }
  };

  lerTabelaPreco(259, (byPg.get(259)?.linhas || []).filter(l => l.col === 1 && l.f.startsWith('SourceSansPro')));
  lerTabelaPreco(261, (byPg.get(261)?.linhas || []).filter(l => l.col === 1 && l.f.startsWith('SourceSansPro')));
  lerTabelaPreco(264, (byPg.get(264)?.linhas || []).filter(l => l.col === 0 && l.f.startsWith('SourceSansPro')));

  // Tabela 3-12 em p.267 possui 2 metades lado a lado com 4 colunas X:
  //   Metade Esq: Nomes (x0 < 190) <-> Preços (190 <= x0 < 305)
  //   Metade Dir: Nomes (305 <= x0 < 430) <-> Preços (x0 >= 430)
  // Eventuais linhas coladas horizontalmente (ex.: "Menor T$ 1.000 Corda da resignação") são separadas.
  const p267 = (byPg.get(267)?.linhas || []).filter(l => l.f.startsWith('SourceSansPro') && !/^(Acessório|Categoria|Preço|Tabela)/i.test(normaliza(l.txt)));
  const leftNames = [];
  const leftPrices = [];
  const rightNames = [];
  const rightPrices = [];
  for (const l of p267) {
    const t = normaliza(l.txt);
    if (!t) continue;
    if (l.x0 < 190) {
      leftNames.push({ y0: l.y0, txt: t });
    } else if (l.x0 < 305) {
      const mSplit = t.match(/^((?:Menor|M[ée]di[ao]|Maior)\s+T\$\s*[\d.,]+)\s+(.+)$/i);
      if (mSplit) {
        leftPrices.push({ y0: l.y0, txt: mSplit[1].trim() });
        rightNames.push({ y0: l.y0, txt: mSplit[2].trim() });
      } else {
        leftPrices.push({ y0: l.y0, txt: t });
      }
    } else if (l.x0 < 430) {
      rightNames.push({ y0: l.y0, txt: t });
    } else {
      rightPrices.push({ y0: l.y0, txt: t });
    }
  }
  const pairHalf = (namesArr, pricesArr) => {
    namesArr.sort((a, b) => a.y0 - b.y0);
    pricesArr.sort((a, b) => a.y0 - b.y0);
    // Junta nomes quebrados em 2 linhas antes de parear na ordem 1:1 com a coluna de preços
    const groupedNames = [];
    for (const item of namesArr) {
      if (!groupedNames.length || /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(item.txt)) {
        groupedNames.push({ y0: item.y0, txt: item.txt });
      } else {
        groupedNames[groupedNames.length - 1].txt += ' ' + item.txt;
        groupedNames[groupedNames.length - 1].yMax = item.y0;
      }
    }
    for (let i = 0; i < Math.min(groupedNames.length, pricesArr.length); i++) {
      const m = pricesArr[i].txt.match(/^(Menor|M[ée]di[ao]|Maior)\s+(T\$\s*[\d.,]+)$/i);
      if (m) mapaPrecos.set(normChave(groupedNames[i].txt), { categoria: m[1], preco: parsePrecoTs(m[2]), pagina: 267 });
    }
  };
  pairHalf(leftNames, leftPrices);
  pairHalf(rightNames, rightPrices);

  const armas = [];
  const equips = [];
  let secao = '';
  let cur = null;

  const fechar = () => {
    if (!cur) return;
    const nome = cur.nome.replace(/\.$/, '').trim();
    const desc = limparProsaPdf(cur.linhas);
    const info = mapaPrecos.get(normChave(nome));
    if (nome && desc.length >= 20 && info) {
      if (cur.secao === 'ARMAS_ESP') {
        armas.push({ nome, preco: info.preco, categoria: info.categoria, pagina: cur.pagina, descricao: desc });
      } else {
        equips.push({
          nome,
          preco: info.preco,
          categoria: info.categoria,
          pagina: cur.pagina,
          descricao: desc,
          isEscudo: cur.secao === 'ESCUDOS_ESP' || /^escudo\b/i.test(nome),
          subtipoEquip: cur.secao === 'ARMADURAS_ESP' ? 'armadura' : cur.secao === 'ESCUDOS_ESP' ? 'escudo' : cur.secao === 'ESOTERICOS_ESP' ? 'esoterico' : 'acessorio'
        });
      }
    }
    cur = null;
  };

  for (let pn = 259; pn <= 272; pn++) {
    const pg = byPg.get(pn);
    if (!pg) continue;
    for (const l of pg.linhas || []) {
      const t = normaliza(l.txt);
      if (!t || l.f.startsWith('SourceSansPro') || (l.clr === '#423d79' && l.sz >= 11 && l.sz <= 13)) continue;
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#423d79' && l.sz >= 18) {
        fechar();
        if (/Armas Espec[íi]ficas/i.test(t)) secao = 'ARMAS_ESP';
        else if (/Armaduras Espec[íi]ficas/i.test(t)) secao = 'ARMADURAS_ESP';
        else if (/Escudos Espec[íi]ficos/i.test(t)) secao = 'ESCUDOS_ESP';
        else if (/Esot[ée]ricos espec[íi]ficos/i.test(t)) secao = 'ESOTERICOS_ESP';
        else if (/Acess[óo]rios Espec[íi]ficos/i.test(t)) secao = 'ACESSORIOS_ESP';
        else secao = '';
        continue;
      }
      if (!secao) continue;

      const leadAccent = l.lead && l.lead.clr === '#423d79';
      const fullAccent = !l.lead && l.clr === '#423d79' && l.f.includes('Bold') && l.sz < 11;
      if (leadAccent || fullAccent) {
        fechar();
        const leadTxt = l.lead ? l.lead.txt : (t.match(/^([^.]{2,60}\.)\s*(.*)$/) || [])[1];
        const restTxt = l.lead ? l.lead.rest : (t.match(/^([^.]{2,60}\.)\s*(.*)$/) || [])[2];
        if (leadTxt && !/^(Pré-requisito|Ativação)/i.test(leadTxt)) {
          cur = { secao, nome: leadTxt.replace(/\.$/, '').trim(), pagina: pn, linhas: [restTxt || ''] };
          continue;
        }
      }
      if (cur) cur.linhas.push(t);
    }
  }
  fechar();
  return { armas, equips };
}

/**
 * 6. PUB-AMEACAS-DE-ARTON Extras — Armadura de Quitina/Veste de Teia/Escudo de Couro, Parceiros, Materiais Especiais, Itens Mágicos p.405
 */
function extrairAmeacasExtras(paginasTipografia) {
  const byPg = new Map(paginasTipografia.map(p => [p.pagina, p]));

  // Armaduras e Escudos da p. 397 (incluindo Armadura de Quitina que escapou da tabela 2 subheaders)
  const armadurasTabela = [
    { nome: 'Armadura de Ossos', preco: 120, defesa: 3, penalidade: -2, espacos: 2, isEscudo: false, tipoArm: 'leve', pagina: 397 },
    { nome: 'Veste de Teia de Aranha', preco: 3000, defesa: 4, penalidade: 0, espacos: 2, isEscudo: false, tipoArm: 'leve', pagina: 397 },
    { nome: 'Armadura de Quitina', preco: 350, defesa: 7, penalidade: -3, espacos: 5, isEscudo: false, tipoArm: 'pesada', pagina: 397 },
    { nome: 'Escudo de Couro', preco: 3, defesa: 1, penalidade: -1, espacos: 1, isEscudo: true, tipoArm: 'escudo', pagina: 397 }
  ];
  // Captura as descrições exatas da p. 397
  const p397 = byPg.get(397)?.linhas || [];
  const descMap = new Map();
  let curA = null;
  for (const l of p397) {
    const t = normaliza(l.txt);
    if (l.f.startsWith('SourceSansPro') || l.clr === '#823320' || l.sz >= 20) {
      if (curA) { descMap.set(normChave(curA.nome), limparProsaPdf(curA.linhas)); curA = null; }
      continue;
    }
    const leadAccent = l.lead && l.lead.clr === '#9b531f';
    const fullAccent = !l.lead && l.clr === '#9b531f' && l.f.includes('Bold') && l.sz < 11;
    if (leadAccent || fullAccent) {
      if (curA) descMap.set(normChave(curA.nome), limparProsaPdf(curA.linhas));
      const leadTxt = l.lead ? l.lead.txt : (t.match(/^([^.]{2,50}\.)\s*(.*)$/) || [])[1];
      const restTxt = l.lead ? l.lead.rest : (t.match(/^([^.]{2,50}\.)\s*(.*)$/) || [])[2];
      if (leadTxt) curA = { nome: leadTxt.replace(/\.$/, '').trim(), linhas: [restTxt || ''] };
      continue;
    }
    if (curA) curA.linhas.push(t);
  }
  if (curA) descMap.set(normChave(curA.nome), limparProsaPdf(curA.linhas));
  for (const a of armadurasTabela) {
    a.descricao = descMap.get(normChave(a.nome)) || a.nome;
  }

  // Parceiros / Animais (p. 401)
  const parceiros = [];
  const p401 = byPg.get(401)?.linhas || [];
  let inAnimais = false;
  let curP = null;
  const fecharP = () => {
    if (!curP) return;
    const desc = limparProsaPdf(curP.linhas);
    if (curP.nome && desc.length >= 15) parceiros.push({ nome: curP.nome, pagina: 401, descricao: desc });
    curP = null;
  };
  for (const l of p401) {
    const t = normaliza(l.txt);
    if (l.f && l.f.includes('Tormenta20') && l.clr === '#9b531f') {
      if (/^Animais$/i.test(t)) { inAnimais = true; continue; }
      if (inAnimais && l.sz >= 20) { fecharP(); break; }
    }
    if (!inAnimais) continue;
    if (l.lead && l.lead.clr === '#9b531f') {
      fecharP();
      curP = { nome: l.lead.txt.replace(/\.$/, '').trim(), linhas: [l.lead.rest || ''] };
    } else if (curP) curP.linhas.push(t);
  }
  fecharP();

  // Materiais Especiais (pp. 401-403)
  const materiais = [];
  let inMat = false;
  let curM = null;
  const fecharM = () => {
    if (!curM) return;
    const desc = limparProsaPdf(curM.linhas);
    if (curM.nome && desc.length >= 20) materiais.push({ nome: `Material Especial: ${curM.nome}`, rawNome: curM.nome, pagina: curM.pagina, descricao: desc });
    curM = null;
  };
  for (let pn = 401; pn <= 403; pn++) {
    for (const l of (byPg.get(pn)?.linhas || [])) {
      const t = normaliza(l.txt);
      if (l.clr === '#f8d97a' || l.clr === '#ffffff' || l.f.startsWith('SourceSansPro') || l.clr === '#823320') continue;
      if (l.f && l.f.includes('Tormenta20') && l.clr === '#9b531f') {
        if (/^Materiais Especiais$/i.test(t)) { inMat = true; continue; }
        if (inMat && l.sz >= 20) { fecharM(); inMat = false; break; }
        if (inMat && l.sz >= 14 && l.sz <= 19) {
          fecharM();
          curM = { nome: t, pagina: pn, linhas: [] };
          continue;
        }
      }
      if (inMat && curM) curM.linhas.push(t);
    }
  }
  fecharM();

  // Itens Mágicos p. 405
  const magicos = [];
  const p405 = byPg.get(405)?.linhas || [];
  let curIm = null;
  const fecharIm = () => {
    if (!curIm) return;
    const desc = limparProsaPdf(curIm.linhas);
    const preco = parsePrecoTs(desc);
    if (curIm.nome && desc.length >= 25) {
      const isArma = /\bArma específica\b|\bmachado de guerra\b|\bpistola\b/i.test(desc);
      magicos.push({ nome: toTitleCasePt(curIm.nome), pagina: 405, preco, isArma, descricao: desc });
    }
    curIm = null;
  };
  for (const l of p405) {
    const t = normaliza(l.txt);
    if (l.f && l.f.includes('Tormenta20') && l.clr === '#9b531f' && l.sz >= 14 && l.sz <= 18) {
      fecharIm();
      curIm = { nome: t, linhas: [] };
      continue;
    }
    if (curIm) curIm.linhas.push(t);
  }
  fecharIm();

  return { armadurasTabela, parceiros, materiais, magicos };
}

/**
 * Helper genérico: extrai linhas ordenadas por texto de extracao-layout para páginas específicas.
 */
function linhasLayout(paginasLayout, pgNum) {
  const pg = (paginasLayout || []).find(p => p.pagina === pgNum);
  if (!pg) return [];
  return String(pg.texto_layout || pg.texto || '').split(/\r?\n/).map(s => normaliza(s));
}

function limparCaixaInline(linhas) {
  return limparProsaPdf(linhas.filter(l => l && !/^(Nota:|Capítulo \d|Armas|Equipamento|Recompensas)/i.test(l)));
}

/**
 * 7. PUB-SKYFALL-RPG — Materiais Especiais (p. 47)
 */
function extrairSkyfallMateriais(paginasTipografia) {
  const pg = (paginasTipografia || []).find(p => p.pagina === 47);
  if (!pg) return [];
  const linhasBody = (pg.linhas || []).filter(l => l.y0 >= 275 && l.y0 < 795);
  const colEsq = linhasBody.filter(l => l.x0 < 290).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  const colDir = linhasBody.filter(l => l.x0 >= 290).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
  const mats = [];
  for (const col of [colEsq, colDir]) {
    let cur = null;
    const fechar = () => {
      if (!cur) return;
      const desc = limparProsaPdf(cur.linhas);
      if (cur.nome && desc.length >= 30) {
        mats.push({ nome: `Material Especial: ${cur.nome}`, rawNome: cur.nome, pagina: 47, descricao: desc });
      }
      cur = null;
    };
    for (const l of col) {
      const t = normaliza(l.txt);
      if (!t) continue;
      if (l.f && l.f.includes('NORTHWEST-Bold') && l.sz >= 13) {
        fechar();
        cur = { nome: t, linhas: [] };
        continue;
      }
      if (cur) cur.linhas.push(t);
    }
    fechar();
  }
  return mats;
}

/**
 * 8. Extratores complementares de PUB-* (itens, armas, poderes, materiais e RollTables salváveis)
 */
function extrairComplementosPub({ getTipografia, getLayout }) {
  const res = {
    'PUB-A-LIBERTACAO-DE-VALKARIA': { tabelas: [] },
    'PUB-CORACAO-DE-RUBI': { tabelas: [] },
    'PUB-DUELO-DE-DRAGOES': { armas: [], equipamentos: [], poderes: [] },
    'PUB-SO-AVENTURAS-T20': { armas: [] },
    'PUB-GUERRA-ARTONIANA': { armas: [], equipamentos: [] },
    'PUB-FIM-DOS-TEMPOS-2': { poderes: [], tabelas: [] },
    'PUB-BESTIARIO-DE-ARTON': { equipamentos: [] },
    'PUB-GHANOR-LIVRO-DAS-BUSCAS': { equipamentos: [], tabelas: [] },
    'PUB-SKYFALL-RPG': { equipamentos: extrairSkyfallMateriais(getTipografia('PUB-SKYFALL-RPG')) }
  };

  // A. PUB-A-LIBERTACAO-DE-VALKARIA — Características das Réplicas (1d20, pp. 182-183)
  const valkTip = getTipografia('PUB-A-LIBERTACAO-DE-VALKARIA');
  if (valkTip.length) {
    const repLinhas = [];
    for (const pn of [182, 183]) {
      const pg = valkTip.find(p => p.pagina === pn);
      if (!pg) continue;
      for (const l of pg.linhas || []) {
        if (ehRodapeLivro(l) || l.clr === '#823320' || (l.f && l.f.startsWith('SourceSansPro'))) continue;
        const t = normaliza(l.txt);
        if (t && !/^(Desafio de Valkaria|características das réplicas|Uma réplica dos|guardiões pode ser|tão ou mais perigosa|que os originais)$/i.test(t)) repLinhas.push(t);
      }
    }
    const entries = [];
    let curR = null;
    const fecharR = () => {
      if (!curR) return;
      entries.push({ min: curR.num, max: curR.num, text: limparProsaPdf(curR.linhas) });
      curR = null;
    };
    for (const t of repLinhas) {
      const m = t.match(/^(\d{1,2})\)\s*(.+)$/);
      if (m) {
        const n = Number(m[1]);
        if (n >= 1 && n <= 20) {
          fecharR();
          curR = { num: n, linhas: [m[2]] };
          continue;
        }
      }
      if (curR && !/^criatura\./i.test(t)) curR.linhas.push(t);
    }
    fecharR();
    if (entries.length === 20) {
      res['PUB-A-LIBERTACAO-DE-VALKARIA'].tabelas.push({
        nome: 'Características das Réplicas',
        pagina: 182,
        formula: '1d20',
        resultados: entries
      });
    }
  }

  // B. PUB-CORACAO-DE-RUBI — Encontros na Tormenta (2d6, p. 112)
  const corTip = getTipografia('PUB-CORACAO-DE-RUBI');
  if (corTip.length) {
    const pg112 = corTip.find(p => p.pagina === 112);
    if (pg112) {
      const entries = [];
      let curT = null;
      const fecharT = () => {
        if (!curT) return;
        entries.push({ min: curT.num, max: curT.num, text: limparProsaPdf(curT.linhas) });
        curT = null;
      };
      let emLista = false;
      for (const l of pg112.linhas || []) {
        const t = normaliza(l.txt);
        if (!t || ehRodapeLivro(l) || l.clr === '#823320' || /^Horizonte de Sangue$/i.test(t)) continue;
        if (t.startsWith('2) Fábrica de Esmagadores')) emLista = true;
        if (!emLista) continue;
        const m = t.match(/^(\d{1,2})\)\s*(.+)$/);
        if (m) {
          const n = Number(m[1]);
          if (n >= 2 && n <= 12) {
            fecharT();
            curT = { num: n, linhas: [m[2]] };
            continue;
          }
        }
        if (curT) curT.linhas.push(t);
      }
      fecharT();
      // O resultado 12 ("12 Nenhum") aparece só na tabela-resumo no topo da p. 112
      if (entries.length === 10 && entries.every((e, i) => e.min === i + 2)) {
        entries.push({ min: 12, max: 12, text: 'Nenhum.' });
      }
      if (entries.length === 11) {
        res['PUB-CORACAO-DE-RUBI'].tabelas.push({
          nome: 'Encontros na Tormenta',
          pagina: 112,
          formula: '2d6',
          resultados: entries
        });
      }
    }
  }

  // C. PUB-DUELO-DE-DRAGOES
  const dueloLay = getLayout('PUB-DUELO-DE-DRAGOES');
  if (dueloLay.length) {
    // p. 151 Espada Enigma (recorte limpo evitando o statblock intercalado de Sir Jann Marlinor)
    const p151 = linhasLayout(dueloLay, 151);
    const bloco151a = [];
    const bloco151b = [];
    let fase = 0;
    for (const l of p151) {
      if (/^Nova arma:\s*espada enigma/i.test(l)) { fase = 1; continue; }
      if (fase === 1 && /^Marlinor é um puxa-saco/i.test(l)) { fase = 2; continue; }
      if (fase === 2 && /^nesta forma,/i.test(l)) { fase = 3; }
      if (fase === 3 && /^Promessas Sopradas na Brisa$/i.test(l)) { break; }
      if (fase === 1) bloco151a.push(l);
      else if (fase === 3) bloco151b.push(l);
    }
    const descEspada = limparCaixaInline([...bloco151a, ...bloco151b]);
    if (descEspada.length >= 60) {
      res['PUB-DUELO-DE-DRAGOES'].armas.push({
        nome: 'Espada Enigma', pagina: 151, damage: '1d6', crit: '19', damageType: 'corte',
        alcance: 'corpo', empunhadura: 'uma', proficiencia: 'exotica', espacos: 1, preco: 750,
        descricao: descEspada
      });
    }

    // p. 152 Cetro do Poder Usurpado
    const p152 = linhasLayout(dueloLay, 152);
    const idxC = p152.findIndex(l => /^Novo item:\s*Cetro/i.test(l));
    if (idxC >= 0) {
      const endC = p152.findIndex((l, i) => i > idxC && /^Acessório menor/i.test(l));
      const desc = limparCaixaInline(p152.slice(idxC + 2, endC >= 0 ? endC + 1 : idxC + 18));
      res['PUB-DUELO-DE-DRAGOES'].equipamentos.push({ nome: 'Cetro do Poder Usurpado', pagina: 152, subtipo: 'acessorio', preco: 9000, espacos: 1, hand: true, descricao: desc });
    }

    // p. 391 Coroa das Serpes
    const p391 = linhasLayout(dueloLay, 391);
    const idxCs = p391.findIndex(l => /^Coroa das Serpes$/i.test(l));
    if (idxCs >= 0) {
      const endCs = p391.findIndex((l, i) => i > idxCs && /^Acessório menor/i.test(l));
      const desc = limparCaixaInline(p391.slice(idxCs + 1, endCs >= 0 ? endCs + 1 : idxCs + 15));
      res['PUB-DUELO-DE-DRAGOES'].equipamentos.push({ nome: 'Coroa das Serpes', pagina: 391, subtipo: 'acessorio', preco: 9000, espacos: 1, hand: false, descricao: desc });
    }

    // p. 437 Material Especial: Tixonéssica
    const p437 = linhasLayout(dueloLay, 437);
    const txLine = p437.findIndex(l => /trajes de tixonessi-/i.test(l));
    if (txLine >= 0) {
      const endTx = p437.findIndex((l, i) => i >= txLine && /tantes da cidade\.$/i.test(l));
      const slice = p437.slice(txLine, endTx >= 0 ? endTx + 1 : txLine + 7);
      const desc = limparCaixaInline(slice).replace(/^.*?Seu maior segredo são /, '');
      res['PUB-DUELO-DE-DRAGOES'].equipamentos.push({ nome: 'Material Especial: Tixonéssica', pagina: 437, subtipo: 'material', preco: 7000, espacos: 2, descricao: `Trajes de tixonéssica: ${desc}` });
    }

    // p. 439 Método Zaratt
    const p439 = linhasLayout(dueloLay, 439);
    const idxMz = p439.findIndex(l => /^Método Zaratt$/i.test(l));
    if (idxMz >= 0) {
      const endMz = p439.findIndex((l, i) => i > idxMz && /^Coroa de Fogo$/i.test(l));
      const desc = limparCaixaInline(p439.slice(idxMz + 1, endMz >= 0 ? endMz : p439.length));
      res['PUB-DUELO-DE-DRAGOES'].poderes.push({ nome: 'Método Zaratt', pagina: 439, tipo: 'combate', preRequisito: 'Proficiente com katar, Briga ou Estilo Desarmado, Esquiva, Foco em Arma (ataque desarmado ou katar)', descricao: desc });
    }

    // p. 483 Arpão
    const p483 = linhasLayout(dueloLay, 483);
    const idxArp = p483.findIndex(l => /^Nova arma:\s*Arpão$/i.test(l));
    if (idxArp >= 0) {
      const endArp = p483.findIndex((l, i) => i > idxArp && /^1 Espaço • Perfuração$/i.test(l));
      const desc = limparCaixaInline(p483.slice(idxArp + 1, endArp >= 0 ? endArp + 1 : idxArp + 18));
      res['PUB-DUELO-DE-DRAGOES'].armas.push({
        nome: 'Arpão', pagina: 483, damage: '1d10', crit: 'x3', damageType: 'perfuracao',
        alcance: 'curto', empunhadura: 'uma', proficiencia: 'exotica', espacos: 1, preco: 30,
        descricao: desc
      });
    }

    // p. 496 Enigma da Espada
    const p496 = linhasLayout(dueloLay, 496);
    const idxEe = p496.findIndex(l => /^Enigma da Espada$/i.test(l));
    if (idxEe >= 0) {
      const desc = limparCaixaInline(p496.slice(idxEe + 1));
      res['PUB-DUELO-DE-DRAGOES'].poderes.push({ nome: 'Enigma da Espada', pagina: 496, tipo: 'combate', preRequisito: 'Proficiência com espada enigma, treinado em Conhecimento e Luta', descricao: desc });
    }

    // p. 539 Quitina Razza
    const p539 = linhasLayout(dueloLay, 539);
    const idxQr = p539.findIndex(l => /^Quitina Razza$/i.test(l));
    if (idxQr >= 0) {
      const endQr = p539.findIndex((l, i) => i > idxQr && /^Razza’kham$/i.test(l));
      const desc = limparCaixaInline(p539.slice(idxQr + 1, endQr >= 0 ? endQr : idxQr + 28));
      res['PUB-DUELO-DE-DRAGOES'].equipamentos.push({ nome: 'Material Especial: Quitina Razza', pagina: 539, subtipo: 'material', preco: 0, espacos: 1, descricao: desc });
    }
  }

  // D. PUB-SO-AVENTURAS-T20 — Gládio (p. 53) & Presa de Serpente (p. 149)
  const soLay = getLayout('PUB-SO-AVENTURAS-T20');
  if (soLay.length) {
    const p53 = linhasLayout(soLay, 53);
    const idxG = p53.findIndex(l => /^Nova Arma:\s*Gládio$/i.test(l));
    if (idxG >= 0) {
      const endG = p53.findIndex((l, i) => i > idxG && /Perfuração$/i.test(l));
      const desc = limparCaixaInline(p53.slice(idxG + 1, endG >= 0 ? endG + 1 : idxG + 14));
      res['PUB-SO-AVENTURAS-T20'].armas.push({
        nome: 'Gládio', pagina: 53, damage: '1d6', crit: '19/x3', damageType: 'perfuracao',
        alcance: 'corpo', empunhadura: 'uma', proficiencia: 'marcial', espacos: 1, preco: 12,
        descricao: desc
      });
    }
    const p149 = linhasLayout(soLay, 149);
    const idxPs = p149.findIndex(l => /^Nova arma:\s*Presa de Serpente$/i.test(l));
    if (idxPs >= 0) {
      const endPs = p149.findIndex((l, i) => i > idxPs && /1 espaço • Corte$/i.test(l));
      const desc = limparCaixaInline(p149.slice(idxPs + 1, endPs >= 0 ? endPs + 1 : idxPs + 22));
      res['PUB-SO-AVENTURAS-T20'].armas.push({
        nome: 'Presa de Serpente', pagina: 149, damage: '1d8', crit: '17', damageType: 'corte',
        alcance: 'corpo', empunhadura: 'uma', proficiencia: 'exotica', espacos: 1, preco: 1000,
        descricao: desc
      });
    }
  }

  // E. PUB-GUERRA-ARTONIANA — Doutrinadora (p. 123), Manto do Viajante (p. 203), Cabana do Mago (p. 253)
  const gaTip = getTipografia('PUB-GUERRA-ARTONIANA');
  if (gaTip.length) {
    const p123 = (gaTip.find(p => p.pagina === 123)?.linhas || []).map(l => normaliza(l.txt));
    const idxD = p123.findIndex(l => /^Doutrinadora\./i.test(l));
    if (idxD >= 0) {
      const endD = p123.findIndex((l, i) => i > idxD && /^Braço das Uivantes\./i.test(l));
      const desc = limparProsaPdf(p123.slice(idxD, endD >= 0 ? endD : idxD + 18)).replace(/^Doutrinadora\.\s*/, '');
      res['PUB-GUERRA-ARTONIANA'].armas.push({
        nome: 'Doutrinadora', pagina: 123, damage: '1d10', crit: '19', damageType: 'corte',
        alcance: 'curto', empunhadura: 'uma', proficiencia: 'exotica', espacos: 1, preco: 0,
        descricao: desc
      });
    }
    const p203 = (gaTip.find(p => p.pagina === 203)?.linhas || []).map(l => normaliza(l.txt));
    const idxMv = p203.findIndex(l => /^Manto do Viajante$/i.test(l));
    if (idxMv >= 0) {
      const endMv = p203.findIndex((l, i) => i > idxMv && /Preço T\$ 25\.500\.$/i.test(l));
      const desc = limparProsaPdf(p203.slice(idxMv + 1, endMv >= 0 ? endMv + 1 : idxMv + 10));
      res['PUB-GUERRA-ARTONIANA'].equipamentos.push({ nome: 'Manto do Viajante', pagina: 203, subtipo: 'acessorio', preco: 25500, espacos: 1, hand: false, descricao: desc });
    }
    const p253 = (gaTip.find(p => p.pagina === 253)?.linhas || []).map(l => normaliza(l.txt));
    const idxCm = p253.findIndex(l => /^Cabana do Mago$/i.test(l));
    if (idxCm >= 0) {
      const endCm = p253.findIndex((l, i) => i > idxCm && /^Acessório maior/i.test(l));
      const desc = limparProsaPdf(p253.slice(idxCm + 1, endCm >= 0 ? endCm + 1 : idxCm + 22));
      res['PUB-GUERRA-ARTONIANA'].equipamentos.push({ nome: 'Cabana do Mago', pagina: 253, subtipo: 'acessorio', preco: 0, espacos: 0.5, hand: false, descricao: desc });
    }
  }

  // F. PUB-FIM-DOS-TEMPOS-2 — Procrastinação Criativa (p. 65) & Corrida para a Liberdade (pp. 161-162)
  const fdt2Lay = getLayout('PUB-FIM-DOS-TEMPOS-2');
  if (fdt2Lay.length) {
    const p65 = linhasLayout(fdt2Lay, 65);
    const idxPc = p65.findIndex(l => /^Procrastinação Criativa$/i.test(l));
    if (idxPc >= 0) {
      const endPc = p65.findIndex((l, i) => i > idxPc && /^Efeitos do Metal/i.test(l));
      const slice = p65.slice(idxPc + 1, endPc >= 0 ? endPc : idxPc + 10).filter(l => !/^Tilliann$/i.test(l));
      res['PUB-FIM-DOS-TEMPOS-2'].poderes.push({
        nome: 'Procrastinação Criativa', pagina: 65, tipo: 'concedido', origin: 'Tilliann', preRequisito: 'Devoto de Tilliann', descricao: limparCaixaInline(slice)
      });
    }
    const p161 = linhasLayout(fdt2Lay, 161);
    const p162 = linhasLayout(fdt2Lay, 162);
    const tabLinhas = [];
    let emCor = false;
    for (const l of p161) {
      if (l.startsWith('1) Corredores')) emCor = true;
      if (emCor && !/^("Eu não estou|você\.\.\.|está preso|comigo!"|Provas$|Pagamento$|Fuga da Rocha)/i.test(l)) tabLinhas.push(l);
    }
    for (const l of p162) {
      if (/^Prontidão\./i.test(l)) break;
      tabLinhas.push(l);
    }
    // Remove bloco Provas/Pagamento que veio entre 3) Chance de distração e Tabela 6-6
    const cleanTab = [];
    let skipBox = false;
    for (const l of tabLinhas) {
      if (/^Provas$/.test(l)) skipBox = true;
      if (skipBox && /^Tabela 6-6:/i.test(l)) { skipBox = false; continue; }
      if (!skipBox) cleanTab.push(l);
    }
    const corrEntries = [];
    let curCor = null;
    for (const l of cleanTab) {
      const m = l.match(/^(\d)\)\s*(.+)$/);
      if (m) {
        if (curCor) corrEntries.push({ min: curCor.n, max: curCor.n, text: limparProsaPdf(curCor.linhas) });
        curCor = { n: Number(m[1]), linhas: [m[2]] };
      } else if (curCor) curCor.linhas.push(l);
    }
    if (curCor) corrEntries.push({ min: curCor.n, max: curCor.n, text: limparProsaPdf(curCor.linhas) });
    if (corrEntries.length === 6) {
      res['PUB-FIM-DOS-TEMPOS-2'].tabelas.push({ nome: 'Corrida para a Liberdade', pagina: 161, formula: '1d6', resultados: corrEntries });
    }
  }

  // G. PUB-BESTIARIO-DE-ARTON — Cera de Abelha-Grifo (p.24), Mel de Abelha-Grifo (p.24), Amuleto de Neruíte (p.151)
  const besLay = getLayout('PUB-BESTIARIO-DE-ARTON');
  if (besLay.length) {
    const p24 = linhasLayout(besLay, 24);
    const idxCera = p24.findIndex(l => /^Cera de Abelha-Grifo\./i.test(l));
    if (idxCera >= 0) {
      const endC = p24.findIndex((l, i) => i > idxCera && /^Larva de Abelha/i.test(l));
      const desc = limparCaixaInline(p24.slice(idxCera, endC)).replace(/^Cera de Abelha-Grifo\.\s*/, '');
      res['PUB-BESTIARIO-DE-ARTON'].equipamentos.push({ nome: 'Material Especial: Cera de Abelha-Grifo', pagina: 24, subtipo: 'material', preco: 1500, espacos: 1, descricao: desc });
    }
    const idxMel = p24.findIndex(l => /^Mel de Abelha-Grifo\./i.test(l));
    if (idxMel >= 0) {
      const endM = p24.findIndex((l, i) => i > idxMel && /Alimentação, 0,5 espaço/i.test(l));
      const desc = limparCaixaInline(p24.slice(idxMel, endM >= 0 ? endM + 1 : idxMel + 9)).replace(/^Mel de Abelha-Grifo\.\s*/, '');
      res['PUB-BESTIARIO-DE-ARTON'].equipamentos.push({ nome: 'Mel de Abelha-Grifo', pagina: 24, subtipo: 'acessorio', preco: 43, espacos: 0.5, hand: false, descricao: desc });
    }
    const p151 = linhasLayout(besLay, 151);
    const idxNer = p151.findIndex(l => /^Amuleto de Neruíte$/i.test(l));
    if (idxNer >= 0) {
      const endNer = p151.findIndex((l, i) => i > idxNer && /^Acessório maior/i.test(l));
      const desc = limparCaixaInline(p151.slice(idxNer + 1, endNer >= 0 ? endNer + 1 : idxNer + 16));
      res['PUB-BESTIARIO-DE-ARTON'].equipamentos.push({ nome: 'Amuleto de Neruíte', pagina: 151, subtipo: 'acessorio', preco: 0, espacos: 1, hand: false, descricao: desc });
    }
  }

  // H. PUB-GHANOR-LIVRO-DAS-BUSCAS — Cálice de Ymfrit (p. 21), Falange de Santa Imuen (p. 75), Armadilha de Caça (p. 53)
  const ghaLay = getLayout('PUB-GHANOR-LIVRO-DAS-BUSCAS');
  if (ghaLay.length) {
    const p21 = linhasLayout(ghaLay, 21);
    const idxCy = p21.findIndex(l => /^cálice de Ymfrit$/i.test(l));
    if (idxCy >= 0) {
      const endCy = p21.findIndex((l, i) => i > idxCy && /Acessório médio\./i.test(l));
      const desc = limparCaixaInline(p21.slice(idxCy + 1, endCy >= 0 ? endCy + 1 : idxCy + 14));
      res['PUB-GHANOR-LIVRO-DAS-BUSCAS'].equipamentos.push({ nome: 'Cálice de Ymfrit', pagina: 21, subtipo: 'acessorio', preco: 0, espacos: 1, hand: true, descricao: desc });
    }
    const p75 = linhasLayout(ghaLay, 75);
    const idxFs = p75.findIndex(l => /^falange de santa imUen$/i.test(l));
    if (idxFs >= 0) {
      const endFs = p75.findIndex((l, i) => i > idxFs && /Acessório médio\./i.test(l));
      const desc = limparCaixaInline(p75.slice(idxFs + 1, endFs >= 0 ? endFs + 1 : idxFs + 12));
      res['PUB-GHANOR-LIVRO-DAS-BUSCAS'].equipamentos.push({ nome: 'Falange de Santa Imuen', pagina: 75, subtipo: 'acessorio', preco: 0, espacos: 0.5, hand: false, descricao: desc });
    }
    const p53 = linhasLayout(ghaLay, 53);
    const entries = [];
    let curA = null;
    for (const l of p53) {
      const m = l.match(/^(\d)-(\d)\)\s*(.+)$/);
      if (m) {
        if (curA) entries.push({ min: curA.min, max: curA.max, text: limparProsaPdf(curA.linhas) });
        curA = { min: Number(m[1]), max: Number(m[2]), linhas: [m[3]] };
      } else if (curA && (/^Se os personagens/i.test(l) || /^7\./.test(l))) {
        break;
      } else if (curA) {
        curA.linhas.push(l);
      }
    }
    if (curA) entries.push({ min: curA.min, max: curA.max, text: limparProsaPdf(curA.linhas) });
    if (entries.length === 3) {
      res['PUB-GHANOR-LIVRO-DAS-BUSCAS'].tabelas.push({ nome: 'Armadilha de Caça', pagina: 53, formula: '1d6', resultados: entries });
    }
  }

  return res;
}

module.exports = {
  limparProsaPdf,
  normChave,
  toTitleCasePt,
  parsePrecoTs,
  parseTabelaD100,
  extrairOrigensAtlas,
  extrairDeusesMenoresConcedidos,
  extrairValkariaPoderes,
  extrairLivroBasicoCap8,
  extrairHeroisItensMagicos,
  extrairAmeacasExtras,
  extrairSkyfallMateriais,
  extrairComplementosPub
};
