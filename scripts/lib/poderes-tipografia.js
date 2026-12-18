#!/usr/bin/env node
/**
 * Extrator tipográfico de poderes, origens, distinções e complicações a partir de
 * `catalogo/materiais/<ID>/tipografia.json.gz`.
 *
 * Complementa `extrairPoderesDasPaginas` (que só enxerga listas com marcador `•`)
 * cobrindo Poderes Gerais, Origens, Poderes de Classe em bloco, Distinções,
 * Deuses Menores, Complicações e Trilhas de Skyfall sem invenção de citações.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { isCanonicalSpell } = require('../spell-library');
const { limparTituloGhanor } = require('./ghanor-spells');

const ROOT = path.resolve(__dirname, '..', '..');

const PREPOSICOES = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'para', 'com', 'na', 'no', 'à']);

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function carregarTipografia(materialId) {
  const p = path.join(ROOT, 'catalogo', 'materiais', materialId, 'tipografia.json.gz');
  if (fs.existsSync(p)) return JSON.parse(zlib.gunzipSync(fs.readFileSync(p)).toString('utf8'));
  const pt20 = path.join(ROOT, 'catalogo', 'materiais', materialId, 'tipografia-t20.json.gz');
  if (fs.existsSync(pt20)) return JSON.parse(zlib.gunzipSync(fs.readFileSync(pt20)).toString('utf8'));
  return null;
}

function capitalizarTitulo(s) {
  const clean = String(s || '').replace(/\s+/g, ' ').trim();
  return clean
    .split(' ')
    .map((w, i) => {
      const low = w.toLowerCase();
      if (i > 0 && PREPOSICOES.has(low)) return low;
      if (/^(I|II|III|IV|V)$/i.test(w)) return w.toUpperCase();
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function juntarCorpoLinhas(linhas) {
  let out = '';
  for (const raw of linhas) {
    const l = String(raw || '').trim();
    if (!l) continue;
    if (!out) { out = l; continue; }
    if (/[a-záéíóúâêôãõç]-$/i.test(out) && /^[a-záéíóúâêôãõç]/i.test(l)) {
      out = out.slice(0, -1) + l;
    } else {
      out += ' ' + l;
    }
  }
  return out
    .replace(/\s+/g, ' ')
    .replace(/\.\.\.\s*$/, '')
    .trim();
}

function detectarExecucao(texto) {
  const low = norm(texto.slice(0, 180));
  if (/acao\s+livre/.test(low) || /\(livre\)/.test(low)) return 'free';
  if (/acao\s+de\s+movimento/.test(low) || /\(movimento\)/.test(low)) return 'move';
  if (/acao\s+padrao/.test(low) || /\(padrao\)/.test(low)) return 'action';
  if (/acao\s+completa/.test(low) || /\(completa\)/.test(low)) return 'full';
  if (/reacao/.test(low) || /\(reacao\)/.test(low)) return 'reaction';
  return 'passive';
}

function extrairT20HeadingBlocks(tipografia, config) {
  const { pagInicio, pagFim, clr, getCategoria } = config;
  const itens = [];
  const pularTitulos = new Set([
    'itens de origem', 'beneficios de origem', 'sua propria origem', 'admissao',
    'marca da distincao', 'poderes da distincao', 'melhorias para ornitopteros',
    'complicacoes comportamentais', 'grupos de poderes', 'escolas de magia',
    'escolhendo poderes gerais', 'tabelas para personagens', 'tipos de complicacoes',
    'lista de complicacoes', 'avatar', 'deuses menores', 'circulos de magias',
    'poder concedido'
  ]);

  let secaoBanner = '';
  let subDistincao = false;
  let atual = null;

  const fechar = () => {
    if (!atual) return;
    const corpo = juntarCorpoLinhas(atual.linhas);
    if (corpo.length >= 20 && !isCanonicalSpell(atual.nome) && !pularTitulos.has(norm(atual.nome))) {
      itens.push({
        nome: atual.nome,
        tipo: atual.tipo,
        subtipo: atual.subtipo || '',
        execucao: detectarExecucao(corpo),
        descricao: atual.prefixo ? `${atual.prefixo} — ${corpo}` : corpo,
        pagina: atual.pagina
      });
    }
    atual = null;
  };

  const paginas = (tipografia.paginas || []).filter((p) => p.pagina >= pagInicio && p.pagina <= pagFim);
  for (const pg of paginas) {
    const linhas = pg.linhas || [];
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i];
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      // Descarta rodapés/cabeçalhos de capítulo
      if (/^(?:Cap[íi]tulo|Per[íi]cias & Poderes|Constru[çc][ãa]o de Personagem|Campe[õo]es de Arton|Deuses de Arton|Distin[çc][õo]es|Deuses & Avatares)$/i.test(txt)) continue;
      if (l.clr === '#ffffff' && /Tormenta20/.test(l.f) && /^\d{1,3}$/.test(txt)) continue;

      const ehTormenta = /Tormenta20/.test(l.f) && l.clr === clr;

      // Cabeçalhos grandes (`sz >= 20`) demarcam seções, origens ou marcos de distinção
      if (ehTormenta && l.sz >= 20 && l.sz < 50 && txt.length >= 2) {
        fechar();
        const grp = [txt];
        while (i + 1 < linhas.length && /Tormenta20/.test(linhas[i + 1].f) && linhas[i + 1].clr === clr && linhas[i + 1].sz >= 20 && linhas[i + 1].sz < 50) {
          i++;
          grp.push(String(linhas[i].txt || '').trim());
        }
        const banner = grp.join(' ').replace(/\s+/g, ' ').trim();
        const nBanner = norm(banner);
        secaoBanner = nBanner;
        if (nBanner === 'admissao') subDistincao = false;
        if (nBanner === 'marca da distincao' || nBanner === 'poderes da distincao') subDistincao = true;
        if (nBanner === 'ornitopteros goblins') subDistincao = false;

        if (config.modoOrigens && !pularTitulos.has(nBanner) && !/novas origens/i.test(banner)) {
          atual = {
            nome: `Origem: ${capitalizarTitulo(banner)}`,
            tipo: 'origem',
            subtipo: 'origem',
            prefixo: '',
            pagina: pg.pagina,
            linhas: []
          };
        }
        continue;
      }

      // Cabeçalho de poder (`sz === 15 || sz === 16`)
      if (ehTormenta && (l.sz === 15 || l.sz === 16)) {
        fechar();
        if (config.exigirMarcoDistincao && !subDistincao) continue;
        const grp = [txt];
        while (i + 1 < linhas.length && /Tormenta20/.test(linhas[i + 1].f) && linhas[i + 1].clr === clr && (linhas[i + 1].sz === 15 || linhas[i + 1].sz === 16)) {
          i++;
          grp.push(String(linhas[i].txt || '').trim());
        }
        let titulo = grp.join(' ').replace(/\s+/g, ' ').trim();
        let prefixo = '';
        // Subtítulo inline `Poder Concedido` (DA Deuses Menores)
        if (/\bPoder Concedido$/i.test(titulo)) {
          titulo = titulo.replace(/\s*Poder Concedido$/i, '').trim();
          prefixo = 'Poder Concedido';
        }
        if (!titulo || titulo.length < 3) continue;
        // Subtítulo de divindade/tag logo abaixo (`sz === 11`, mesma cor)
        if (i + 1 < linhas.length && /Tormenta20/.test(linhas[i + 1].f) && linhas[i + 1].clr === clr && linhas[i + 1].sz <= 11.5) {
          i++;
          prefixo = String(linhas[i].txt || '').trim();
        }
        if (pularTitulos.has(norm(titulo))) continue;
        if (config.apenasSeTagPoderConcedido && norm(prefixo) !== 'poder concedido' && !/dadiva/i.test(secaoBanner)) {
          continue;
        }
        // Normaliza títulos em caixa alta ou inicial minúscula ("ENJAMBRAÇÃO", "Truque DA MÃO LESTA")
        if (/^[a-zà-ú]/.test(titulo) || /\b[A-ZÀ-Ú]{3,}\b/.test(titulo)) titulo = capitalizarTitulo(titulo);
        const cat = getCategoria(pg.pagina, secaoBanner, titulo);
        if (!cat) continue;
        atual = {
          nome: titulo,
          tipo: cat.tipo,
          subtipo: cat.subtipo || '',
          prefixo,
          pagina: pg.pagina,
          linhas: []
        };
        continue;
      }

      if (atual) {
        // Interrompe corpo antes de cabeçalho grande de capítulo/sidebar branco
        if (l.clr === '#ffffff' && /Tormenta20/.test(l.f) && l.sz >= 20) { fechar(); continue; }
        // Descarta cabeçalho de tabela (`Poder | Pré-requisitos`) ou subtítulo de caixa amarela
        if (/^(?:Poder\s+Pr[ée]-requisitos?|Tabela\s+\d)/i.test(txt)) { fechar(); continue; }
        // Descarta caixas laterais de regra com texto branco (`#ffffff`) exceto quando parte da descrição
        if (l.clr === '#ffffff' || l.clr === '#f8d97a') continue;
        // Se tem lead em itálico "Pré-requisito:", preserva normalmente
        atual.linhas.push(txt);
      }
    }
  }
  fechar();
  return itens;
}

function extrairLivroBasicoTipografia(tip) {
  const origens = extrairT20HeadingBlocks(tip, {
    pagInicio: 91,
    pagFim: 101,
    clr: '#ce2a28',
    modoOrigens: true,
    getCategoria: () => ({ tipo: 'origem', subtipo: 'origem' })
  });
  const gerais = extrairT20HeadingBlocks(tip, {
    pagInicio: 130,
    pagFim: 144,
    clr: '#ce2a28',
    getCategoria: (pg, banner) => {
      if (banner.includes('concedid') || pg >= 138 && pg <= 141) return { tipo: 'concedido', subtipo: 'concedido' };
      if (banner.includes('tormenta') || pg >= 142) return { tipo: 'geral', subtipo: 'tormenta' };
      if (banner.includes('magia') || pg === 137) return { tipo: 'geral', subtipo: 'magia' };
      if (banner.includes('destino') || (pg >= 135 && pg <= 136)) return { tipo: 'geral', subtipo: 'destino' };
      return { tipo: 'geral', subtipo: 'combate' };
    }
  });
  return [...origens, ...gerais];
}

function extrairHeroisTipografia(tip) {
  const origens = extrairT20HeadingBlocks(tip, {
    pagInicio: 48,
    pagFim: 55,
    clr: '#423d79',
    modoOrigens: true,
    getCategoria: () => ({ tipo: 'origem', subtipo: 'origem' })
  });
  const classeEGerais = extrairT20HeadingBlocks(tip, {
    pagInicio: 58,
    pagFim: 97,
    clr: '#423d79',
    getCategoria: (pg, banner) => {
      if (pg < 80) return { tipo: 'classe', subtipo: 'classe' };
      if (banner.includes('raca') || (pg >= 86 && pg <= 93)) return { tipo: 'racial', subtipo: 'racial' };
      if (banner.includes('grupo') || pg >= 94) return { tipo: 'geral', subtipo: 'grupo' };
      if (banner.includes('tormenta') || pg === 85) return { tipo: 'geral', subtipo: 'tormenta' };
      if (banner.includes('magia') || pg === 84) return { tipo: 'geral', subtipo: 'magia' };
      if (banner.includes('destino') || (pg >= 82 && pg <= 83)) return { tipo: 'geral', subtipo: 'destino' };
      return { tipo: 'geral', subtipo: 'combate' };
    }
  });
  const distincoes = extrairT20HeadingBlocks(tip, {
    pagInicio: 108,
    pagFim: 213,
    clr: '#423d79',
    exigirMarcoDistincao: true,
    getCategoria: () => ({ tipo: 'distincao', subtipo: 'distincao' })
  });
  const complicacoes = extrairT20HeadingBlocks(tip, {
    pagInicio: 284,
    pagFim: 289,
    clr: '#423d79',
    getCategoria: () => ({ tipo: 'complicacao', subtipo: 'complicacao' })
  });
  return [...origens, ...classeEGerais, ...distincoes, ...complicacoes];
}

function extrairDeusesTipografia(tip) {
  const concedidos = extrairT20HeadingBlocks(tip, {
    pagInicio: 44,
    pagFim: 47,
    clr: '#823f5f',
    getCategoria: () => ({ tipo: 'concedido', subtipo: 'concedido' })
  });
  const distincoes = extrairT20HeadingBlocks(tip, {
    pagInicio: 72,
    pagFim: 141,
    clr: '#823f5f',
    exigirMarcoDistincao: true,
    getCategoria: () => ({ tipo: 'distincao', subtipo: 'distincao' })
  });
  const menores = extrairT20HeadingBlocks(tip, {
    pagInicio: 233,
    pagFim: 238,
    clr: '#823f5f',
    apenasSeTagPoderConcedido: true,
    getCategoria: () => ({ tipo: 'concedido', subtipo: 'concedido' })
  });
  return [...concedidos, ...distincoes, ...menores];
}

function extrairGhanorTipografia(tip) {
  const itens = [];
  let atual = null;
  const fechar = () => {
    if (!atual) return;
    const corpo = juntarCorpoLinhas(atual.linhas);
    if (corpo.length >= 20 && !isCanonicalSpell(atual.nome)) {
      itens.push({
        nome: atual.nome,
        tipo: atual.tipo,
        subtipo: atual.subtipo || '',
        execucao: detectarExecucao(corpo),
        descricao: corpo,
        pagina: atual.pagina
      });
    }
    atual = null;
  };

  // Origens (pp. 67-73): #3a6268 InknutAntiqua-Black (exceto rodapé e "Características derivadas")
  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 67 && p.pagina <= 73)) {
    for (const l of pg.linhas || []) {
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (l.clr === '#000000' && /Inknut/.test(l.f) && l.sz <= 9) continue;
      if (l.clr === '#3a6268' && /Inknut.*Black/i.test(l.f) && l.sz >= 9.5) {
        if (/^(?:Origens|Sua Pr[óo]pria Origem)$/i.test(txt) || /escolhendo.*origem/i.test(txt)) { fechar(); continue; }
        fechar();
        const nomeLimpo = limparTituloGhanor(txt);
        if (nomeLimpo.length >= 3) {
          atual = { nome: `Origem: ${nomeLimpo}`, tipo: 'origem', subtipo: 'origem', pagina: pg.pagina, linhas: [] };
        }
        continue;
      }
      if (atual) atual.linhas.push(txt);
    }
  }
  fechar();

  // Poderes Gerais (pp. 88-98): #6b341f InknutAntiqua-Bold-SC700 (sz >= 9)
  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 88 && p.pagina <= 98)) {
    const linhas = pg.linhas || [];
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i];
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (l.clr === '#000000' && /Inknut/.test(l.f) && l.sz <= 9) continue;
      if (l.clr === '#3a6268' && /Inknut/.test(l.f) && l.sz >= 12) { fechar(); continue; }
      if (l.clr === '#6b341f' && /Inknut/i.test(l.f) && l.sz >= 9.0) {
        fechar();
        const grp = [txt];
        while (i + 1 < linhas.length && linhas[i + 1].clr === '#6b341f' && /Inknut/i.test(linhas[i + 1].f) && linhas[i + 1].sz >= 9.0) {
          i++;
          grp.push(String(linhas[i].txt || '').trim());
        }
        const nomeLimpo = limparTituloGhanor(grp.join(' '));
        if (nomeLimpo.length >= 3 && !/^(?:poderes?\s+(?:de\s+|gerais)|tabela\s+)/i.test(nomeLimpo)) {
          atual = { nome: nomeLimpo, tipo: 'geral', subtipo: 'geral', pagina: pg.pagina, linhas: [] };
        }
        continue;
      }
      if (atual && (l.clr === '#000000' || l.clr === '#aa883a')) {
        if (/^Poder\s+Pr[ée]-?requisito/i.test(txt)) { fechar(); continue; }
        atual.linhas.push(txt);
      }
    }
  }
  fechar();
  return itens;
}

function extrairSkyfallTipografia(tip) {
  const itens = [];
  let atual = null;
  let secao = 'trilha';
  const ignorarLead = /^(?:Melancolia|Profici[êe]ncia|Per[íi]cia|Ritos\s+de\s+Devo[çc][ãa]o|Obriga[çc][ãa]o|Devotos?\s+T[íi]picos?)/i;

  const fechar = () => {
    if (!atual) return;
    const corpo = juntarCorpoLinhas(atual.linhas);
    if (corpo.length >= 20 && !isCanonicalSpell(atual.nome) && !ignorarLead.test(atual.nome)) {
      itens.push({
        nome: atual.nome,
        tipo: atual.tipo,
        subtipo: atual.subtipo,
        execucao: detectarExecucao(corpo),
        descricao: corpo,
        pagina: atual.pagina
      });
    }
    atual = null;
  };

  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 25 && p.pagina <= 49)) {
    for (const l of pg.linhas || []) {
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (l.clr === '#750603' && /NORTHWEST-Light/i.test(l.f)) continue;
      if (l.clr === '#750603' && /NORTHWEST-Bold/i.test(l.f) && l.sz >= 18) {
        fechar();
        if (pg.pagina >= 45 && pg.pagina <= 48) { secao = 'pular'; }
        else if (pg.pagina >= 49) { secao = 'geral'; }
        else if (pg.pagina >= 39 && pg.pagina <= 44) { secao = 'concedido'; }
        else { secao = 'distincao'; }
        continue;
      }
      if (secao === 'pular') continue;
      if (pg.pagina >= 39 && pg.pagina <= 42) continue; // Lore/Ritos das deusas; os poderes estão pp. 43-44

      if (l.lead && l.lead.clr === '#750603' && /AGaramondPro-Bold/i.test(l.lead.f)) {
        fechar();
        const nome = l.lead.txt.replace(/[.:]+$/, '').trim();
        if (!nome || ignorarLead.test(nome) || nome.length < 3 || nome.length > 55) continue;
        atual = {
          nome,
          tipo: secao === 'concedido' ? 'concedido' : (secao === 'distincao' ? 'distincao' : 'geral'),
          subtipo: secao,
          pagina: pg.pagina,
          linhas: [l.lead.rest]
        };
        continue;
      }
      if (atual && l.clr === '#000000') {
        atual.linhas.push(txt);
      }
    }
  }
  fechar();
  return itens;
}

function extrairDb0182Tipografia(tip) {
  const itens = [];
  let atual = null;
  let parou = false;
  const fechar = () => {
    if (!atual) return;
    const corpo = juntarCorpoLinhas(atual.linhas);
    if (corpo.length >= 20 && !isCanonicalSpell(atual.nome)) {
      itens.push({ nome: atual.nome, tipo: 'geral', subtipo: 'magia', execucao: detectarExecucao(corpo), descricao: corpo, pagina: atual.pagina });
    }
    atual = null;
  };
  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 36 && p.pagina <= 37)) {
    if (parou) break;
    for (const l of pg.linhas || []) {
      const txt = String(l.txt || '').trim();
      if (!txt || /^C\s+A\s+V\s+E\s+R\s+N\s+A/i.test(txt)) continue;
      if (l.clr === '#822822' && /Novas\s+Magias/i.test(txt)) {
        fechar();
        parou = true;
        break;
      }
      if (l.clr === '#9b524f' && /Impact/i.test(l.f) && l.sz >= 24) {
        fechar();
        atual = { nome: txt.replace(/[.:]+$/, ''), pagina: pg.pagina, linhas: [] };
        continue;
      }
      if (atual && l.clr === '#000000' && l.sz < 20) atual.linhas.push(txt);
    }
  }
  fechar();
  return itens;
}

function extrairDb0203Tipografia(tip) {
  const itens = [];
  let atual = null;
  const fechar = () => {
    if (!atual) return;
    const corpo = juntarCorpoLinhas(atual.linhas);
    if (corpo.length >= 20 && !isCanonicalSpell(atual.nome)) {
      itens.push({ nome: atual.nome, tipo: 'concedido', subtipo: 'concedido', execucao: detectarExecucao(corpo), descricao: corpo, pagina: atual.pagina });
    }
    atual = null;
  };
  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 89 && p.pagina <= 91)) {
    const linhas = pg.linhas || [];
    for (let i = 0; i < linhas.length; i++) {
      const l = linhas[i];
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (l.clr === '#959595' && /IowanOldStyle-Black/i.test(l.f) && l.sz >= 13) {
        const grp = [txt];
        while (
          i + 1 < linhas.length &&
          linhas[i + 1].clr === '#959595' &&
          /IowanOldStyle-Black/i.test(linhas[i + 1].f) &&
          linhas[i + 1].sz >= 13
        ) {
          i++;
          grp.push(String(linhas[i].txt || '').trim());
        }
        fechar();
        atual = { nome: grp.join(' ').replace(/\s+/g, ' ').replace(/[.:]+$/, '').trim(), pagina: pg.pagina, linhas: [] };
        continue;
      }
      if (/^(?:Cren[çc]as e Objetivos|S[íi]mbolo Sagrado|Canalizar Energia|Arma Preferida|Devotos|Poderes Concedidos|Obriga[çc][õo]es)/i.test(txt)) {
        fechar();
        continue;
      }
      if (atual && l.clr === '#221f1f') atual.linhas.push(txt.replace(/\s+e$/, ''));
    }
  }
  fechar();
  return itens;
}

function extrairRt20006Tipografia(tip) {
  const itens = [];
  let emSecao = false;
  let atual = null;
  const fechar = () => {
    if (!atual) return;
    const corpo = juntarCorpoLinhas(atual.linhas);
    if (corpo.length >= 20 && !isCanonicalSpell(atual.nome)) {
      itens.push({ nome: atual.nome, tipo: 'distincao', subtipo: 'distincao', execucao: detectarExecucao(corpo), descricao: corpo, pagina: atual.pagina });
    }
    atual = null;
  };
  for (const pg of (tip.paginas || []).filter((p) => p.pagina >= 17 && p.pagina <= 18)) {
    for (const l of pg.linhas || []) {
      const txt = String(l.txt || '').trim();
      if (!txt) continue;
      if (/^Poderes\s+de\s+Cavaleiro\s+Cer[úu]leo/i.test(txt)) { emSecao = true; continue; }
      if (/^(?:NPCs\s+e\s+Criaturas|Sir\s+Aegoron)/i.test(txt)) { fechar(); emSecao = false; break; }
      if (!emSecao) continue;
      if (/Tormenta20-Regular/i.test(l.f) && l.sz >= 15 && l.sz <= 19 && (l.clr === '#f5d57c' || l.clr === '#b53034')) {
        fechar();
        atual = { nome: txt.replace(/[.:]+$/, ''), pagina: pg.pagina, linhas: [] };
        continue;
      }
      if (atual && (/IowanOldStyle-(?:Roman|Bold)/i.test(l.f) || l.clr === '#ffffff' || l.clr === '#221f1f')) {
        if (/IowanOldStyle-Italic/i.test(l.f)) continue;
        atual.linhas.push(txt.replace(/\s+e$/, ''));
      }
    }
  }
  fechar();
  return itens;
}

function extrairPoderesTipograficos(materialId, tipografia = null) {
  const tip = tipografia || carregarTipografia(materialId);
  if (!tip) return [];
  if (materialId === 'PUB-LIVRO-BASICO') return extrairLivroBasicoTipografia(tip);
  if (materialId === 'PUB-HEROIS-DE-ARTON') return extrairHeroisTipografia(tip);
  if (materialId === 'PUB-DEUSES-DE-ARTON') return extrairDeusesTipografia(tip);
  if (materialId === 'PUB-GHANOR-RPG') return extrairGhanorTipografia(tip);
  if (materialId === 'PUB-SKYFALL-RPG') return extrairSkyfallTipografia(tip);
  if (materialId === 'DB-0182') return extrairDb0182Tipografia(tip);
  if (materialId === 'DB-0203') return extrairDb0203Tipografia(tip);
  if (materialId === 'RT20-006') return extrairRt20006Tipografia(tip);
  return [];
}

module.exports = {
  carregarTipografia,
  extrairPoderesTipograficos,
  extrairLivroBasicoTipografia,
  extrairHeroisTipografia,
  extrairDeusesTipografia,
  extrairGhanorTipografia,
  extrairSkyfallTipografia
};
