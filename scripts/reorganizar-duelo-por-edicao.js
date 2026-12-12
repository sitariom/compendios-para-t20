#!/usr/bin/env node
/**
 * Reorganiza os atores de "Duelo de Dragões" por edição da Revista Tormenta 20.
 *
 * Contexto: os 191 atores do acervo legado estavam todos na pasta "Duelo de Dragões" do pack
 * `Ameacas_T20`, sem dizer de que edição vieram. Cada edição da revista é um material próprio
 * (`RT20-001` … `RT20-020`) com pack `rt20-0NN-ameacas`, como as edições 21+ já publicadas.
 *
 * A edição vem da EVIDÊNCIA do PDF: `scripts/data/duelo-edicoes-bruto.json` registra em que
 * página de que edição o nome do ator aparece junto de "Pontos de Vida", e se o PV impresso
 * bate com o PV do ator (`forte`). Ator com PV batendo em mais de uma edição (dragão reimpresso
 * na série) fica na **primeira aparição** e guarda todas as edições em `flags`.
 *
 * Uso:
 *   node scripts/reorganizar-duelo-por-edicao.js            # dry-run
 *   node scripts/reorganizar-duelo-por-edicao.js --apply    # move de verdade
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const BRUTO = path.join(ROOT, 'scripts/data/duelo-edicoes-bruto.json');
const VALORES = path.join(ROOT, 'scripts/data/duelo-atores-valores.json');
const ARTEFATOS = path.join(ROOT, 'catalogo/artefatos.json');
const CATALOGO = path.join(ROOT, 'catalogo/catalogo.json');
const MODULE = path.join(ROOT, 'module.json');
const PLANO_BASE = path.join(ROOT, 'catalogo/planos/duelo-por-edicao');

const SERIE = 'Revista Tormenta 20';
const CAMPANHA = 'Duelo de Dragões';
const PACK_ORIGEM = 'Ameacas_T20';

function packDaEdicao(edicao) {
  const numero = String(edicao).padStart(3, '0');
  const edPad = String(edicao).padStart(2, '0');
  return {
    material: `RT20-${numero}`,
    name: `rt20-${numero}-ameacas`,
    label: `Ameaças & Perigos (RT20-${numero})`,
    path: `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-${edPad}/rt20-${numero}-ameacas`
  };
}

function pdfDaEdicao(edicao) {
  const nome = edicao <= 4 ? `Revista Tormenta20 #${edicao}.pdf` : `Revista-Tormenta20-${edicao}.pdf`;
  return `C:/Users/simoe/OneDrive/Documentos/t20/T20/Duelo_de_dragoes/${nome}`;
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const bruto = JSON.parse(fs.readFileSync(BRUTO, 'utf8'));
  const valores = JSON.parse(fs.readFileSync(VALORES, 'utf8'));
  const artefatosData = JSON.parse(fs.readFileSync(ARTEFATOS, 'utf8'));
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));
  const modulo = JSON.parse(fs.readFileSync(MODULE, 'utf8'));

  // Agrupa ocorrências por ator.
  const porAtor = new Map();
  for (const linha of bruto) {
    const atual = porAtor.get(linha._id) || { nome: linha.nome, pv: linha.pv, fortes: new Map(), fracas: new Map() };
    const alvo = linha.forte ? atual.fortes : atual.fracas;
    if (!alvo.has(linha.edicao)) alvo.set(linha.edicao, linha.pagina);
    porAtor.set(linha._id, atual);
  }

  const porEdicao = new Map();
  const semEdicao = [];
  for (const ator of valores) {
    const dados = porAtor.get(ator._id);
    const edicoesFortes = dados ? [...dados.fortes.entries()].sort((a, b) => a[0] - b[0]) : [];
    if (!edicoesFortes.length) {
      semEdicao.push({ _id: ator._id, nome: ator.nome, motivo: dados ? 'nome sem PV batendo' : 'nome não aparece em página de ficha' });
      continue;
    }
    const [principal, pagina] = edicoesFortes[0];
    const item = porEdicao.get(principal) || [];
    item.push({
      _id: ator._id,
      nome: ator.nome,
      pv: ator.pv,
      pagina,
      edicoes: edicoesFortes.map(([ed]) => ed)
    });
    porEdicao.set(principal, item);
  }

  const resumo = [...porEdicao.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([edicao, itens]) => ({ edicao, ...packDaEdicao(edicao), atores: itens.length, itens }));

  fs.mkdirSync(path.dirname(PLANO_BASE), { recursive: true });
  fs.writeFileSync(
    `${PLANO_BASE}.json`,
    JSON.stringify({
      gerado_em: new Date().toISOString(),
      aplicar,
      origem: PACK_ORIGEM,
      edicoes: resumo.map(({ itens, ...resto }) => ({ ...resto, edicoes_por_ator: undefined })),
      sem_edicao: semEdicao,
      plano: resumo.flatMap(({ edicao, material, name, label, path: caminho, itens }) =>
        itens.map((i) => ({ edicao, material, pack: name, pack_path: caminho, label, ...i }))
      )
    }, null, 1),
    'utf8'
  );

  const md = [
    '# Duelo de Dragões — reorganização por edição',
    '',
    `Gerado em ${new Date().toISOString()} — ${aplicar ? '**APLICADO**' : 'dry-run'}.`,
    '',
    `- Atores movidos: **${resumo.reduce((a, r) => a + r.atores, 0)}**`,
    `- Sem edição comprovada (ficam em ${PACK_ORIGEM}): **${semEdicao.length}**`,
    '',
    '| edição | material | pack | atores |',
    '| --- | --- | --- | --- |'
  ];
  for (const r of resumo) md.push(`| ${r.edicao} | ${r.material} | ${r.name} | ${r.atores} |`);
  fs.writeFileSync(`${PLANO_BASE}.md`, md.join('\n') + '\n', 'utf8');

  console.log(`Plano: ${resumo.length} edição(ões), ${resumo.reduce((a, r) => a + r.atores, 0)} ator(es), ${semEdicao.length} sem edição -> ${PLANO_BASE}.md`);
  if (!aplicar) {
    for (const r of resumo) console.log(`  ed.${r.edicao}: ${r.atores} ator(es) -> ${r.path}`);
    return;
  }

  // 1) move os documentos: lê do pack de origem, grava no destino, apaga da origem.
  const origem = new Map();
  const dbOrigem = new ClassicLevel(path.join(ROOT, 'packs', PACK_ORIGEM), { valueEncoding: 'json' });
  await dbOrigem.open();
  for await (const [chave, valor] of dbOrigem.iterator()) {
    if (String(chave).startsWith('!actors!')) origem.set(String(chave).split('!').pop(), valor);
  }

  for (const grupo of resumo) {
    const destino = path.join(ROOT, grupo.path);
    fs.mkdirSync(destino, { recursive: true });
    const dbDestino = new ClassicLevel(destino, { valueEncoding: 'json' });
    await dbDestino.open();
    try {
      for (const item of grupo.itens) {
        const doc = JSON.parse(JSON.stringify(origem.get(item._id)));
        doc.folder = null;
        doc.flags = { ...(doc.flags || {}), compendios: { edicoes_duelo: item.edicoes, pagina_origem: item.pagina } };
        await dbDestino.put(`!actors!${item._id}`, doc);
        await dbOrigem.del(`!actors!${item._id}`);
      }
    } finally {
      await dbDestino.close();
    }
    console.log(`[apply] ${grupo.name}: ${grupo.atores} ator(es)`);
  }
  await dbOrigem.close();

  // 2) catálogo: materiais RT20-001..N e artefatos com novo pack/material.
  const agora = new Date().toISOString();
  for (const grupo of resumo) {
    const existente = catalogo.materiais[grupo.material];
    catalogo.materiais[grupo.material] = {
      id: grupo.material,
      titulo: `${CAMPANHA} — Edição ${grupo.edicao}`,
      serie: SERIE,
      campanha: CAMPANHA,
      edicao: grupo.edicao,
      tipo_publicacao: 'revista',
      origem_tipo: existente ? existente.origem_tipo : 'CRIADO_AGENTE',
      hierarquia: [SERIE, CAMPANHA, `Edição ${grupo.edicao}`],
      arquivo_fonte: pdfDaEdicao(grupo.edicao),
      hash_fonte: existente ? existente.hash_fonte : null,
      status: existente ? existente.status : 'LEGADO_MANUAL',
      auditoria_cega: existente ? existente.auditoria_cega : 'NAO_APLICAVEL_LEGADO',
      playwright_status: existente ? existente.playwright_status : 'PENDENTE',
      cobertura_pdf: existente ? existente.cobertura_pdf : 'atores reorganizados (sem digesto)',
      iteracoes_loop: 0,
      atualizado_em: agora,
      contagem: existente ? existente.contagem : { total: grupo.atores, atores: grupo.atores, itens: 0, magias: 0, magias_embutidas: 0, diarios: 0, tabelas: 0, macros: 0, playlists: 0 },
      motivo_desatualizacao: 'reorganização por edição (Duelo de Dragões)',
      sistema_era: existente ? existente.sistema_era : 'tormenta20'
    };

    const jaDeclarado = (modulo.packs || []).some((p) => p.name === grupo.name);
    if (!jaDeclarado) {
      modulo.packs = modulo.packs || [];
      modulo.packs.push({ name: grupo.name, label: grupo.label, path: grupo.path, type: 'Actor', system: 'tormenta20' });
    }
  }

  const mover = new Map(resumo.flatMap((g) => g.itens.map((i) => [i._id, g])));
  for (const artefato of artefatosData.artefatos) {
    if (artefato.tipo !== 'Actor') continue;
    const grupo = mover.get(artefato._id);
    if (!grupo) continue;
    artefato.material_id = grupo.material;
    artefato.pack_atual = grupo.name;
    artefato.pasta_atual = `${CAMPANHA} — Edição ${grupo.edicao}`;
    artefato.pack_destino_hierarquico = grupo.name;
    artefato.uuid = `Compendium.compendios-para-t20.${grupo.name}.Actor.${artefato._id}`;
    artefato.uuid_destino_hierarquico = artefato.uuid;
    artefato.atualizado_em = agora;
  }
  artefatosData.gerado_em = agora;

  fs.writeFileSync(ARTEFATOS, JSON.stringify(artefatosData, null, 1), 'utf8');
  fs.writeFileSync(CATALOGO, JSON.stringify(catalogo, null, 2), 'utf8');
  fs.writeFileSync(MODULE, JSON.stringify(modulo, null, 2) + '\n', 'utf8');
  console.log('catálogo, artefatos e module.json atualizados.');
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
