#!/usr/bin/env node
/**
 * Relatório de colisão entre o acervo legado (`LEGADO_MANUAL`) e as fontes de `T20_valido`.
 *
 * Implementa a política decidida pelo dono em 2026-12-05: **caso a caso, com relatório**.
 * Nenhum material é adaptado "por completude": o relatório mede, documento a documento, o que o
 * legado já cobre e o que a fonte acrescenta.
 *
 * Lê os nomes de `packs/Ameacas_T20` e `packs/Itens_T20` (somente leitura) e compara com os
 * candidatos de `catalogo/materiais/<ID>/mapa_pdf_artefatos.json`.
 *
 * Saída: `catalogo/relatorios/colisao-legado.md`
 *
 * Uso: node scripts/relatorio-colisao-legado.js
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO = path.join(ROOT, 'catalogo', 'catalogo.json');
const MATERIAIS = path.join(ROOT, 'catalogo', 'materiais');
const RELATORIOS = path.join(ROOT, 'catalogo', 'relatorios');
const SAIDA = path.join(RELATORIOS, 'colisao-legado.md');

function norm(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokens(value) {
  return new Set(norm(value).split(' ').filter((t) => t.length > 2));
}

function jaccard(a, b) {
  const A = tokens(a);
  const B = tokens(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

function digitos(value) {
  return (norm(value).match(/\b\d+\b/g) || []).join(',');
}

async function nomesDoPack(relPath) {
  const dir = path.join(ROOT, relPath);
  if (!fs.existsSync(path.join(dir, 'CURRENT'))) return [];
  const db = new ClassicLevel(dir, { valueEncoding: 'json' });
  await db.open();
  const nomes = [];
  try {
    for await (const [key, val] of db.iterator()) {
      if (key.includes('.')) continue;
      if (key.startsWith('!folders!')) continue;
      if (val && val.name) nomes.push({ id: val._id, nome: val.name });
    }
  } finally {
    await db.close();
  }
  return nomes;
}

function candidatosDoMaterial(id) {
  const p = path.join(MATERIAIS, id, 'mapa_pdf_artefatos.json');
  if (!fs.existsSync(p)) return [];
  const mapa = JSON.parse(fs.readFileSync(p, 'utf8'));
  const vistos = new Set();
  const out = [];
  for (const a of mapa.artefatos || []) {
    if (!['Actor', 'Item'].includes(a.tipo)) continue;
    const chave = `${a.tipo}::${norm(a.nome)}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    out.push({ nome: String(a.nome || '').trim(), tipo: a.tipo, paginas: a.paginas_pdf || [] });
  }
  return out;
}

/**
 * A heurística de intake produz dois tipos de candidato: nomes de verdade e **pedaços de frase**
 * (fim de parágrafo, linha de statblock, rótulo de tesouro). Comparar ruído com o legado produz
 * "lacunas" fictícias — o relatório precisa separar os dois antes de recomendar trabalho.
 */
const RUIDO = /\b(nenhum|nenhuma|pontos de vida|deslocamento|dano|teste|testes|página|páginas|rolagem|tesouro|padrão|metade|cd \d|nd \d)\b/i;

function plausivel(nome) {
  const n = String(nome || '').trim();
  if (!n || n.length > 48) return false;
  if (!/^[A-ZÀ-Ú0-9]/.test(n)) return false;
  if (/[.;:,]$/.test(n)) return false;
  if (n.split(/\s+/).length > 5) return false;
  if (RUIDO.test(n)) return false;
  return true;
}

async function main() {
  const cat = JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));
  const todos = Object.values(cat.materiais || {});

  const legados = todos.filter((m) => m.status === 'LEGADO_MANUAL');
  const fontes = todos.filter((m) => /T20_valido/i.test(m.arquivo_fonte || ''));

  console.log('Lendo nomes do acervo legado (Ameacas_T20 + Itens_T20)...');
  const legadoAtores = await nomesDoPack('packs/Ameacas_T20');
  const legadoItens = await nomesDoPack('packs/Itens_T20');
  console.log(`  ${legadoAtores.length} atores e ${legadoItens.length} itens no acervo legado.`);

  const legadoNormAtores = new Set(legadoAtores.map((a) => norm(a.nome)));
  const legadoNormItens = new Set(legadoItens.map((a) => norm(a.nome)));

  const linhas = [];
  const secoes = [];
  let totalBons = 0;
  let totalLacunas = 0;
  let totalCasados = 0;
  let publicados = 0;

  for (const fonte of fontes) {
    const publicado = fonte.status === 'PUBLICADO' || (fonte.contagem?.total || 0) > 0;
    if (publicado) publicados++;

    const candidatos = candidatosDoMaterial(fonte.id);
    const bons = candidatos.filter((c) => plausivel(c.nome));
    const ruido = candidatos.length - bons.length;

    // Melhor contraparte legada por similaridade de título, com desempate por token numérico
    let melhor = null;
    let score = 0;
    for (const leg of legados) {
      const base = leg.titulo.replace(/^Legado Manual\s*—\s*/i, '');
      let s = jaccard(base, fonte.titulo);
      const dFonte = digitos(fonte.titulo);
      const dLeg = digitos(base);
      if (dFonte && dLeg && dFonte !== dLeg) s -= 0.35;
      if (s > score) {
        score = s;
        melhor = leg;
      }
    }
    const colide = melhor && score >= 0.5;

    const lacunas = [];
    let casados = 0;
    for (const c of bons) {
      const alvo = c.tipo === 'Actor' ? legadoNormAtores : legadoNormItens;
      if (alvo.has(norm(c.nome))) casados++;
      else lacunas.push(c);
    }

    if (!publicado) {
      totalBons += bons.length;
      totalCasados += casados;
      totalLacunas += lacunas.length;
    }

    let decisao;
    if (publicado) {
      decisao = '**já publicado** — nada a fazer';
    } else if (!colide) {
      decisao = '**sem colisão** — adaptar todo o conteúdo jogável';
    } else if (lacunas.length === 0 && bons.length > 0) {
      decisao = '**legado cobre tudo** — não adaptar (evita duplicar)';
    } else if (bons.length === 0) {
      decisao = '**extração não confiável** — exige leitura dirigida do PDF, não lote';
    } else {
      decisao = '**adaptar apenas ' + lacunas.length + ' documento(s)** que o legado não cobre';
    }

    linhas.push({
      id: fonte.id,
      titulo: fonte.titulo,
      legado: colide ? melhor.titulo.replace(/^Legado Manual\s*—\s*/i, '') + ' (' + (melhor.contagem?.total ?? 0) + ')' : '—',
      similaridade: colide ? score.toFixed(2) : '—',
      candidatos: candidatos.length,
      bons: bons.length,
      ruido,
      casados,
      lacunas: lacunas.length,
      decisao
    });

    if (lacunas.length) {
      secoes.push({
        id: fonte.id,
        titulo: fonte.titulo,
        legado: colide ? melhor.titulo.replace(/^Legado Manual\s*—\s*/i, '') : null,
        lacunas: lacunas.slice(0, 25),
        totalLacunas: lacunas.length,
        ruido
      });
    }
  }

  const md = [];
  md.push('# Relatório de colisão — acervo legado × fontes de `T20_valido`');
  md.push('');
  md.push('> Gerado por `scripts/relatorio-colisao-legado.js` em ' + new Date().toISOString().slice(0, 10) + '.');
  md.push('');
  md.push('## Por que este relatório existe');
  md.push('');
  md.push(
    'Decisão do dono (2026-12-05): o legado é avaliado **caso a caso, com relatório**. Adaptar um livro cujo conteúdo o legado já cobre **duplica fichas** dentro de `Ameacas_T20`. A regra passou a ser normativa em `catalogo-adaptacoes` (change `2026-12-05-pub-torre-dos-pesadelos`): o relatório é produzido **antes** de qualquer injeção; só se adaptam os documentos que o legado **não** cobre; material inteiramente coberto permanece `EM_DIGESTAO` **com o relatório como justificativa**, nunca adaptado "por completude".'
  );
  md.push('');
  md.push('## Método');
  md.push('');
  md.push(
    '- **Legado medido**: ' +
      legadoAtores.length +
      ' atores de `packs/Ameacas_T20` + ' +
      legadoItens.length +
      ' itens de `packs/Itens_T20`, comparados por nome normalizado (sem acentos, parênteses e pontuação).'
  );
  md.push('- **Fonte medida**: candidatos de `Actor` e `Item` em `catalogo/materiais/<ID>/mapa_pdf_artefatos.json`, deduplicados por nome.');
  md.push('- **Filtro de qualidade**: a heurística de intake também devolve pedaços de frase ("Pontos de Vida 196", "Deslocamento 9m (6q)"). Esses candidatos são contados como **ruído** e excluídos da comparação — antes do filtro, o material com extração ruim aparecia com centenas de "lacunas" fictícias.');
  md.push('- **Contraparte legada**: similaridade de Jaccard entre títulos, corte em 0,50, com penalidade quando os números de arco divergem.');
  md.push('- **Limite honesto**: casamento por nome é conservador. Nome renomeado na fonte aparece como lacuna; a lacuna é ponto de partida para leitura, não veredito final.');
  md.push('');
  md.push('## Resumo');
  md.push('');
  md.push('- Materiais de `T20_valido`: **' + fontes.length + '** (**' + publicados + '** já publicados)');
  md.push('- Candidatos plausíveis (não publicados): **' + totalBons + '**');
  md.push('- Já cobertos pelo legado por nome idêntico: **' + totalCasados + '**');
  md.push('- Lacunas medidas: **' + totalLacunas + '**');
  md.push('');
  md.push('| Material | Contraparte legada | Sim. | Candidatos | Plausíveis | Ruído | Cobertos | Lacunas | Decisão |');
  md.push('|---|---|---:|---:|---:|---:|---:|---:|---|');
  for (const l of linhas) {
    md.push(
      '| `' + l.id + '` | ' + l.legado + ' | ' + l.similaridade + ' | ' + l.candidatos + ' | ' + l.bons + ' | ' + l.ruido + ' | ' + l.casados + ' | ' + l.lacunas + ' | ' + l.decisao + ' |'
    );
  }
  md.push('');
  md.push('## Lacunas medidas por material');
  md.push('');
  md.push('Documentos plausíveis que o legado **não** cobre — a lista de trabalho real da fila.');
  md.push('');
  for (const s of secoes) {
    md.push('### ' + s.titulo + ' (`' + s.id + '`)');
    md.push('');
    if (s.legado) md.push('Legado comparado: *' + s.legado + '*.');
    md.push(
      s.totalLacunas +
        ' documento(s) sem correspondência por nome' +
        (s.totalLacunas > 25 ? ' — 25 primeiros abaixo' : '') +
        (s.ruido ? '. Outros ' + s.ruido + ' candidatos foram descartados como ruído de extração.' : '.')
    );
    md.push('');
    for (const c of s.lacunas) {
      const pags = c.paginas.length ? ' (p. ' + c.paginas.join(', ') + ')' : '';
      md.push('- ' + (c.tipo === 'Actor' ? '👹' : '🎒') + ' ' + c.nome + pags);
    }
    md.push('');
  }
  md.push('## Consequência para a fila');
  md.push('');
  md.push(
    'O material **sem colisão** segue o caminho completo (injetor → validador → gate de tela). O material **com lacunas** só recebe os documentos listados acima, cada um com `Fonte:` apontando a página do PDF. O material **inteiramente coberto** fica registrado como dívida resolvida pelo legado, sem injeção. O material com **extração não confiável** não entra em lote: exige leitura dirigida do PDF, porque a lista de candidatos não descreve o conteúdo.'
  );
  md.push('');

  fs.mkdirSync(RELATORIOS, { recursive: true });
  fs.writeFileSync(SAIDA, md.join('\n'), 'utf8');

  console.log('✓ ' + SAIDA);
  console.log(
    '  ' + fontes.length + ' materiais (' + publicados + ' publicados) · ' + totalBons + ' candidatos plausíveis · ' + totalCasados + ' cobertos · ' + totalLacunas + ' lacunas'
  );
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Falha no relatório:', err);
    process.exit(1);
  });
}

module.exports = { norm, jaccard, plausivel };
