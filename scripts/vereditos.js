#!/usr/bin/env node
/**
 * Veredito por TIPO de artefato, por material — a régua de "completo" do programa.
 *
 * O catálogo conta documentos; ele não diz se a ausência de um tipo é *fonte sem o conteúdo*,
 * *material de outro sistema* ou *trabalho que ainda não foi feito*. Este script responde isso
 * para os cinco tipos (atores, itens, diários, tabelas, macros) e grava
 * `catalogo/vereditos.json` + `catalogo/vereditos.md`.
 *
 * Vereditos:
 *   CRIADO           — existe documento do tipo no compêndio do material (prova: contagem > 0)
 *   AUSENTE_NA_FONTE — a varredura do PDF cobriu as páginas e não há artigo do tipo
 *                      (prova: `digest-report.json` com `paginas_t20: 0`, ou `diarios: 0`)
 *   FORA_DE_ESCOPO   — material de Tormenta RPG 3.5 (decisão D2: escopo é T20 + compatíveis)
 *   PENDENTE         — falta extrator/processamento do tipo (é a fila real)
 *
 * Uso:
 *   node scripts/vereditos.js            # grava catalogo/vereditos.{json,md}
 *   node scripts/vereditos.js --check    # falha (exit 1) se ainda houver PENDENTE
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TIPOS = ['atores', 'itens', 'diarios', 'tabelas', 'macros'];
const ROTULO_TIPO = { atores: 'Atores', itens: 'Itens', diarios: 'Diários', tabelas: 'Tabelas', macros: 'Macros' };

/**
 * Decisões editoriais de ITEM revisadas à mão (`catalogo/decisoes-itens.json`): página que imprime
 * PREÇO e não imprime item (custo de base, custo de manutenção, resposta sobre regra de fabrico).
 * Sem isso, "falta extrator de itens" continuaria na fila para sempre num material que não tem item.
 * A decisão NUNCA sobrepõe CRIADO nem FORA_DE_ESCOPO — só resolve PENDENTE, com prova citada.
 */
const DECISOES_ITENS = (() => {
  try {
    const dados = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo', 'decisoes-itens.json'), 'utf8'));
    return dados.materiais || {};
  } catch {
    return {};
  }
})();

/**
 * Veredito de um tipo para um material. Puro: recebe o material do catálogo e o digesto (ou null).
 *
 * @param {{contagem?: Record<string, number>, sistema_era?: string}} material
 * @param {string} tipo um de TIPOS
 * @param {{paginas_t20?: number, diarios?: number, concluido?: boolean} | null} digest
 * @returns {{veredito: 'CRIADO'|'AUSENTE_NA_FONTE'|'FORA_DE_ESCOPO'|'PENDENTE', prova: string}}
 */
function veredictoDoTipo(material, tipo, digest, triagem, varredura = null, varreduraItens = null) {  const quantidade = Number((material.contagem || {})[tipo] || 0);
  if (quantidade > 0) return { veredito: 'CRIADO', prova: `${quantidade} documento(s) no pack` };

  if (material.sistema_era === 'TORMENTA_RPG_3.5') {
    return { veredito: 'FORA_DE_ESCOPO', prova: 'era Tormenta RPG 3.5 (D2)' };
  }
  // Macro é automação de Foundry: não existe macro impressa numa revista ou livro. Quem não tem
  // macro autorada não tem macro na fonte — a ausência é estrutural, não trabalho pendente.
  if (tipo === 'macros') {
    return { veredito: 'AUSENTE_NA_FONTE', prova: 'macro é automação de Foundry; não há macro impressa na fonte' };
  }
  if (digest && Number(digest.paginas_t20 || 0) === 0) {
    return { veredito: 'AUSENTE_NA_FONTE', prova: 'digesto: 0 página Tormenta 20' };
  }
  if (tipo === 'diarios' && digest && digest.concluido && Number(digest.diarios || 0) === 0) {
    return { veredito: 'AUSENTE_NA_FONTE', prova: 'digesto: 0 artigo nas páginas T20' };
  }
  // Varredura dirigida (catalogo/varrer-tabelas.json): quando TODAS as páginas marcadas foram lidas e
  // nenhuma tem lista numerada — a rolagem é prosa, sem tabela impressa —, a ausência está provada
  // com o trecho verbatim de cada página. Só vale para tabelas: é o único tipo com varredura linha a
  // linha. Material com LISTA_PARCIAL/QUEBRADA segue PENDENTE: ali há tabela partida entre páginas e
  // o trabalho é juntar a sequência, não declarar ausência.
  if (tipo === 'tabelas' && varredura && Number(varredura.paginas_marcadas || 0) > 0) {
    const classes = varredura.classes || {};
    const temLista = Number(classes.TABELA || 0) + Number(classes.LISTA_PARCIAL || 0) + Number(classes.LISTA_QUEBRADA || 0);
    if (temLista === 0) {
      return {
        veredito: 'AUSENTE_NA_FONTE',
        prova: `varredura: ${varredura.paginas_marcadas} página(s) com rolagem em prosa, nenhuma tabela impressa`
      };
    }
  }

  // Varredura dirigida de itens (`npm run varrer:itens`): todas as páginas lidas e nenhuma com linha
  // de preço de item (`Preço <valor>` com dano/proteção/peso ao lado) nem tabela de valores em TO.
  // A calibração é o DB-0114 p. 49 — a caixa "O Sabre de Luz" tem `Preço 3.000 TO` e é encontrada;
  // material que a varredura não achou nada não tem item impresso, e o preço em prosa não é item.
  if (tipo === 'itens' && varreduraItens && varreduraItens.conclusao === 'SEM_ITEM') {
    const lidas = Number(varreduraItens.paginas_lidas || 0);
    const totais = Number(varreduraItens.paginas_totais || 0);
    if (lidas > 0 && lidas === totais) {
      return {
        veredito: 'AUSENTE_NA_FONTE',
        prova: `varredura: ${lidas} página(s) lidas, nenhuma linha com preço de item`
      };
    }
  }
  // Decisão editorial revisada com a fonte aberta (só resolve PENDENTE de item).
  const decisao = tipo === 'itens' ? DECISOES_ITENS[material.id] : null;
  if (decisao && decisao.veredito === 'AUSENTE_NA_FONTE') {
    return { veredito: 'AUSENTE_NA_FONTE', prova: decisao.prova };
  }

  // Triagem: varredura de marcador estrutural do tipo. Zero marcador em páginas lidas é prova de
  // ausência; marcador presente é prova de que falta trabalho (segue PENDENTE, com o número).
  const tri = triagem && triagem[tipo];
  if (tri && !tri.sem_extracao && Number(tri.paginas_lidas || 0) > 0 && Number(tri.paginas_marcadas || 0) === 0) {
    return {
      veredito: 'AUSENTE_NA_FONTE',
      prova: `triagem: 0 de ${tri.paginas_lidas} página(s) com marcador de ${ROTULO_TIPO[tipo].toLowerCase()}`
    };
  }
  if (!digest) return { veredito: 'PENDENTE', prova: 'sem digesto nem extrator do tipo' };
  if (tri && Number(tri.paginas_marcadas || 0) > 0) {
    return { veredito: 'PENDENTE', prova: `${tri.paginas_marcadas} página(s) com marcador — falta extrator de ${ROTULO_TIPO[tipo].toLowerCase()}` };
  }
  return { veredito: 'PENDENTE', prova: `sem extrator de ${ROTULO_TIPO[tipo].toLowerCase()}` };
}

/** Lê o digesto do material, se existir. */
function lerDigesto(materiaisDir, id) {
  const arquivo = path.join(materiaisDir, id, 'digest-report.json');
  if (!fs.existsSync(arquivo)) return null;
  try {
    return JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  } catch {
    return null;
  }
}

/** Calcula os vereditos dos materiais no escopo (o legado manual fica de fora: não tem PDF). */
function calcularVereditos(materiais, materiaisDir, triagem = {}, varredura = {}, varreduraItens = {}) {
  const linhas = [];
  for (const material of materiais) {
    if (material.status === 'LEGADO_MANUAL') continue;
    const digest = lerDigesto(materiaisDir, material.id);
    const tipos = {};
    for (const tipo of TIPOS)
      tipos[tipo] = veredictoDoTipo(
        material,
        tipo,
        digest,
        triagem[material.id] || null,
        (varredura.materiais || {})[material.id] || null,
        (varreduraItens.materiais || {})[material.id] || null
      );
    linhas.push({
      id: material.id,
      titulo: material.titulo,
      serie: material.serie,
      edicao: material.edicao ?? null,
      status: material.status,
      sistema_era: material.sistema_era || null,
      digesto: Boolean(digest),
      tipos,
      pendentes: TIPOS.filter((t) => tipos[t].veredito === 'PENDENTE').length
    });
  }
  return linhas.sort((a, b) => (a.serie || '').localeCompare(b.serie || '') || (a.edicao || 0) - (b.edicao || 0));
}

function resumir(linhas) {
  const porTipo = {};
  for (const tipo of TIPOS) {
    porTipo[tipo] = { CRIADO: 0, AUSENTE_NA_FONTE: 0, FORA_DE_ESCOPO: 0, PENDENTE: 0 };
    for (const l of linhas) porTipo[tipo][l.tipos[tipo].veredito]++;
  }
  const completos = linhas.filter((l) => l.pendentes === 0).length;
  return { materiais: linhas.length, completos, pendentes: linhas.length - completos, porTipo };
}

function markdown(resumo, linhas, triagem = {}) {
  const md = [
    '# Vereditos por tipo — acervo T20',
    '',
    `Materiais no escopo: **${resumo.materiais}** · com os cinco tipos resolvidos: **${resumo.completos}** · ainda com pendência: **${resumo.pendentes}**`,
    '',
    '| tipo | CRIADO | AUSENTE_NA_FONTE | FORA_DE_ESCOPO | PENDENTE |',
    '| --- | ---: | ---: | ---: | ---: |'
  ];
  for (const tipo of TIPOS) {
    const c = resumo.porTipo[tipo];
    md.push(`| ${ROTULO_TIPO[tipo]} | ${c.CRIADO} | ${c.AUSENTE_NA_FONTE} | ${c.FORA_DE_ESCOPO} | ${c.PENDENTE} |`);
  }
  md.push(
    '',
    '## Materiais com pendência (fila real)',
    '',
    'Coluna **marcadores** = páginas com a assinatura estrutural do tipo (triagem). É o tamanho do',
    'trabalho, não uma estimativa.',
    '',
    '| material | série | ed. | pendentes | tipos pendentes | marcadores |',
    '| --- | --- | ---: | --- | --- | --- |'
  );
  for (const l of linhas.filter((x) => x.pendentes > 0)) {
    const tipos = TIPOS.filter((t) => l.tipos[t].veredito === 'PENDENTE').join(', ');
    const tri = triagem[l.id] || {};
    const marcadores = TIPOS.filter((t) => l.tipos[t].veredito === 'PENDENTE')
      .map((t) => {
        const d = tri[t];
        if (!d) return `${t}: —`;
        if (d.sem_extracao) return `${t}: sem extração`;
        return `${t}: ${d.paginas_marcadas}p`;
      })
      .join(' · ');
    md.push(`| \`${l.id}\` | ${l.serie || '—'} | ${l.edicao ?? '—'} | ${l.pendentes} | ${tipos} | ${marcadores} |`);
  }
  return md.join('\n') + '\n';
}

/**
 * Reconta os documentos de cada tipo **no pack** do material.
 *
 * O veredito `CRIADO` significa "existe documento no compêndio" — então a prova tem de vir do pack,
 * não de uma contagem que o `catalogo:init` congelou meses atrás. Foi essa contagem velha que deixou
 * duas tabelas recém-extraídas invisíveis para o relatório: o pack tinha 6 resultados e o catálogo
 * ainda dizia `tabelas: 0`.
 */
const TIPO_PACK = {
  atores: ['Actor', '!actors!'],
  itens: ['Item', '!items!'],
  diarios: ['JournalEntry', '!journal!'],
  tabelas: ['RollTable', '!tables!'],
  macros: ['Macro', '!macros!']
};

async function contagensDoPack(materialId) {
  const { abrirDoMaterial } = require('./lib/packs');
  const contagem = {};
  for (const [tipo, [packTipo, prefixo]] of Object.entries(TIPO_PACK)) {
    try {
      const db = await abrirDoMaterial(materialId, packTipo);
      let n = 0;
      for await (const [chave] of db.iterator({ gte: prefixo, lte: `${prefixo}￿` })) {
        if (String(chave).slice(prefixo.length).includes('.')) continue;
        n++;
      }
      await db.close();
      contagem[tipo] = n;
    } catch {
      // Material sem pack desse tipo: mantém a contagem que o catálogo já tinha.
    }
  }
  return contagem;
}

async function main() {
  const catalogo = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo/catalogo.json'), 'utf8'));
  const materiaisDir = path.join(ROOT, 'catalogo/materiais');
  const caminhoTriagem = path.join(ROOT, 'catalogo/triagem.json');
  const triagem = fs.existsSync(caminhoTriagem)
    ? JSON.parse(fs.readFileSync(caminhoTriagem, 'utf8')).materiais || {}
    : {};
  // Varredura dirigida de tabelas (`npm run varrer:tabelas`): lista por material → índice por id.
  const caminhoVarredura = path.join(ROOT, 'catalogo/varrer-tabelas.json');
  const varredura = fs.existsSync(caminhoVarredura)
    ? {
        materiais: Object.fromEntries(
          (JSON.parse(fs.readFileSync(caminhoVarredura, 'utf8')).materiais || []).map((m) => [m.material_id, m])
        )
      }
    : {};
  // Varredura dirigida de itens (`npm run varrer:itens`): prova de ausência de item impresso.
  const caminhoVarreduraItens = path.join(ROOT, 'catalogo/varrer-itens.json');
  const varreduraItens = fs.existsSync(caminhoVarreduraItens)
    ? {
        materiais: Object.fromEntries(
          (JSON.parse(fs.readFileSync(caminhoVarreduraItens, 'utf8')).materiais || []).map((m) => [m.material_id, m])
        )
      }
    : {};
  // A prova de `CRIADO` vem do pack. Recontar antes de calcular evita o falso `PENDENTE` de material
  // que ganhou documento depois do último `catalogo:init`.
  for (const material of Object.values(catalogo.materiais)) {
    if (material.status === 'LEGADO_MANUAL') continue;
    const doPack = await contagensDoPack(material.id);
    // União, não substituição: o catálogo conta documento de material que mora em pack compartilhado
    // (`Tabelas_T20`, `Diarios_T20`), e o pack do material não os enxerga. Trocar o número pelo do
    // pack rebaixaria 25 tabelas e 24 diários já existentes para `PENDENTE` — mentira ao contrário.
    const anterior = material.contagem || {};
    material.contagem = { ...anterior };
    for (const [tipo, n] of Object.entries(doPack)) material.contagem[tipo] = Math.max(Number(anterior[tipo] || 0), n);
  }

  const linhas = calcularVereditos(Object.values(catalogo.materiais), materiaisDir, triagem, varredura, varreduraItens);
  const resumo = resumir(linhas);

  if (!process.argv.includes('--check')) {
    fs.writeFileSync(
      path.join(ROOT, 'catalogo/vereditos.json'),
      JSON.stringify({ gerado_em: new Date().toISOString(), resumo, materiais: linhas }, null, 1) + '\n'
    );
    fs.writeFileSync(path.join(ROOT, 'catalogo/vereditos.md'), markdown(resumo, linhas, triagem));
  }

  console.log(`materiais no escopo: ${resumo.materiais} | completos: ${resumo.completos} | pendentes: ${resumo.pendentes}`);
  for (const tipo of TIPOS) {
    const c = resumo.porTipo[tipo];
    console.log(`  ${ROTULO_TIPO[tipo].padEnd(9)} criado=${c.CRIADO} ausente=${c.AUSENTE_NA_FONTE} fora=${c.FORA_DE_ESCOPO} pendente=${c.PENDENTE}`);
  }
  if (process.argv.includes('--check') && resumo.pendentes > 0) {
    console.error(`\n❌ ${resumo.pendentes} material(is) ainda com tipo sem veredito.`);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ vereditos:', erro.message);
    process.exit(1);
  });
}

module.exports = { veredictoDoTipo, calcularVereditos, resumir, TIPOS };
