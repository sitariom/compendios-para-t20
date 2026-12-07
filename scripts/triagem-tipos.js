#!/usr/bin/env node
/**
 * Triagem de presença por tipo: diz se a FONTE tem marcador do tipo, sem tentar extrair.
 *
 * Existe porque "não criei" e "a fonte não tem" são coisas diferentes. Para atores, itens e
 * macros o programa não tem extrator/autor; a triagem procura as assinaturas que o tipo deixa no
 * texto e grava `catalogo/triagem.json`. Zero marcador em N páginas é prova de ausência; marcador
 * presentes é prova de que falta trabalho (segue `PENDENTE`, agora com número).
 *
 * Marcadores (conservadores, todos estruturais):
 *   atores — `ND <n>` + `Defesa <n>` + (`Pontos de Vida` | `PV <n>`) na MESMA página;
 *   itens  — (`Preço` | `T$ <n>`) + (`Dano` | `Arma` | `Armadura` | `Consumível` | `Item`) na mesma página;
 *   tabelas — instrução de rolagem (`role 1dN`, `1dN para determinar`) na página; a triagem
 *             também separa as páginas que têm **estrutura de tabela** (≥2 entradas numeradas
 *             `1)`/`2)`) das que só citam rolagem em prosa (ex.: "role 1d20 e divida por 2"
 *             dentro de uma perícia). Prosa não vira veredito: só informa o tamanho da fila;
 *   macros — nenhum: macro é automação de Foundry, não existe macro impressa (regra estrutural).
 *
 * Uso:
 *   node scripts/triagem-tipos.js            # grava catalogo/triagem.json
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const MATERIAIS_DIR = path.join(ROOT, 'catalogo/materiais');

const RE_ND = /\bND\s*\d/;
const RE_DEFESA = /\bDefesa\s*\d/i;
const RE_PV = /Pontos de Vida|\bPV\s*\d/i;
const RE_PRECO = /\bPre[çc]o\b|\bT\$\s*\d/;
const RE_ITEM = /\bDano\b|\bArma\b|\bArmadura\b|\bConsum[íi]vel\b|\bItem\b/i;
const RE_ROLAGEM = /\brol(?:e|ar|em)\s*1d\d|\b1d\d+\s*(?:para|na tabela)/i;
// Entrada de tabela numerada (`1)`, `2.`, `3 -` no começo da linha): o extrator exige 1..N contíguos.
const RE_ENTRADA_TABELA = /^\s*(\d{1,2})\s*[).\-–]\s+\S/gm;

function lerExtracao(materialId) {
  const dir = path.join(MATERIAIS_DIR, materialId);
  const layout = path.join(dir, 'extracao-layout.json.gz');
  const gz = path.join(dir, 'extracao.json.gz');
  const plano = path.join(dir, 'extracao.json');
  const paginas = (dados) => (dados.paginas || []).map((pg) => ({ pagina: pg.pagina, texto: pg.texto_layout || pg.texto || '' }));
  if (fs.existsSync(layout)) return paginas(JSON.parse(zlib.gunzipSync(fs.readFileSync(layout)).toString('utf8')));
  if (fs.existsSync(gz)) return paginas(JSON.parse(zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8')));
  if (fs.existsSync(plano)) {
    const dados = JSON.parse(fs.readFileSync(plano, 'utf8'));
    if (Array.isArray(dados.paginas) && dados.paginas.length) return paginas(dados);
  }
  return null;
}

/**
 * Conta páginas com marcador do tipo.
 * @param {Array<{texto: string}>} paginas
 * @param {'atores'|'itens'|'macros'} tipo
 * @returns {{paginas_lidas: number, paginas_marcadas: number}}
 */
function contarPaginasComMarcador(paginas, tipo) {
  const lidas = (paginas || []).length;
  if (tipo === 'macros') return { paginas_lidas: lidas, paginas_marcadas: 0 };
  let marcadas = 0;
  let comEstrutura = 0;
  for (const pg of paginas || []) {
    const t = String(pg.texto || '');
    if (tipo === 'atores' && RE_ND.test(t) && RE_DEFESA.test(t) && RE_PV.test(t)) marcadas++;
    if (tipo === 'itens' && RE_PRECO.test(t) && RE_ITEM.test(t)) marcadas++;
    if (tipo === 'tabelas' && RE_ROLAGEM.test(t)) {
      marcadas++;
      const entradas = new Set((t.match(RE_ENTRADA_TABELA) || []).map((linha) => Number(linha.trim().match(/^\d+/)[0])));
      if (entradas.size >= 2) comEstrutura++;
    }
  }
  if (tipo === 'tabelas') return { paginas_lidas: lidas, paginas_marcadas: marcadas, paginas_com_estrutura: comEstrutura };
  return { paginas_lidas: lidas, paginas_marcadas: marcadas };
}

function main() {
  const catalogo = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo/catalogo.json'), 'utf8'));
  const vereditos = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo/vereditos.json'), 'utf8'));
  const materiais = {};
  const TIPOS_TRIAGEM = ['atores', 'itens', 'tabelas'];
  const resumo = Object.fromEntries(TIPOS_TRIAGEM.map((t) => [t, { ausente: 0, presente: 0, sem_extracao: 0 }]));

  for (const v of vereditos.materiais) {
    const material = catalogo.materiais[v.id];
    if (!material) continue;
    const paginas = lerExtracao(v.id);
    const linha = {};
    for (const tipo of TIPOS_TRIAGEM) {
      // Calcula para todo tipo que ainda depende de triagem — inclusive os que já foram marcados
      // AUSENTE por uma execução anterior. Se dependesse de `PENDENTE`, a segunda execução
      // apagaria a prova (o veredito já não era PENDENTE) e o material voltaria à fila.
      if (['CRIADO', 'FORA_DE_ESCOPO'].includes(v.tipos[tipo].veredito)) continue;
      if (!paginas) {
        linha[tipo] = { sem_extracao: true };
        resumo[tipo].sem_extracao++;
        continue;
      }
      const contagem = contarPaginasComMarcador(paginas, tipo);
      linha[tipo] = contagem;
      if (contagem.paginas_marcadas === 0) resumo[tipo].ausente++;
      else resumo[tipo].presente++;
    }
    if (Object.keys(linha).length) materiais[v.id] = linha;
  }

  fs.writeFileSync(
    path.join(ROOT, 'catalogo/triagem.json'),
    JSON.stringify({ gerado_em: new Date().toISOString(), resumo, materiais }, null, 1) + '\n'
  );
  for (const tipo of TIPOS_TRIAGEM) {
    const r = resumo[tipo];
    console.log(`${tipo.padEnd(8)} ausente=${r.ausente} presente=${r.presente} sem_extracao=${r.sem_extracao}`);
  }
}

if (require.main === module) main();

module.exports = { contarPaginasComMarcador, lerExtracao };
