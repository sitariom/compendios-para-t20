#!/usr/bin/env node
/**
 * Reparo do catálogo das edições RT20-001..020.
 *
 * Por que existe: `catalogo-init.js` só preserva material `CRIADO_AGENTE` ou com digesto
 * concluído. As edições 1-4 e 15 (sem digesto, era INDEFINIDO) sumiram do catálogo no init e
 * os 39 atores delas foram remapeados para `LEGADO-RAIZ`. Este script refaz o vínculo a partir
 * do que é fato: o pack declarado no `module.json` e o nome do pack (`rt20-00N-*`).
 *
 * Uso:
 *   node scripts/reparar-materiais-rt20.js            # dry-run
 *   node scripts/reparar-materiais-rt20.js --apply
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO = path.join(ROOT, 'catalogo/catalogo.json');
const ARTEFATOS = path.join(ROOT, 'catalogo/artefatos.json');
const MODULE = path.join(ROOT, 'module.json');
const LOTE = path.join(ROOT, 'scripts/data/lote-layout-rt20-duelo.json');

const SERIE = 'Revista Tormenta 20';
const CAMPANHA = 'Duelo de Dragões';

function main() {
  const aplicar = process.argv.includes('--apply');
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));
  const artefatosData = JSON.parse(fs.readFileSync(ARTEFATOS, 'utf8'));
  const modulo = JSON.parse(fs.readFileSync(MODULE, 'utf8'));
  const pdfs = new Map(
    (fs.existsSync(LOTE) ? JSON.parse(fs.readFileSync(LOTE, 'utf8')) : []).map((i) => [i.id, i.arquivo])
  );

  // Materiais que os packs declaram existir.
  const materiais = new Map();
  for (const pack of modulo.packs || []) {
    const casou = String(pack.name || '').match(/^rt20-(\d{3})-/);
    if (!casou) continue;
    const numero = Number(casou[1]);
    if (numero > 20) continue; // 21+ já são as edições Fúlgor, com outro fluxo
    const id = `RT20-${casou[1]}`;
    if (!materiais.has(id)) materiais.set(id, { id, edicao: numero, packs: [] });
    materiais.get(id).packs.push(pack.name);
  }

  const agora = new Date().toISOString();
  const criados = [];
  for (const [id, meta] of materiais) {
    if (catalogo.materiais[id]) continue;
    criados.push(id);
    if (!aplicar) continue;
    catalogo.materiais[id] = {
      id,
      titulo: `${CAMPANHA} — Edição ${meta.edicao}`,
      serie: SERIE,
      campanha: CAMPANHA,
      edicao: meta.edicao,
      tipo_publicacao: 'revista',
      origem_tipo: 'CRIADO_AGENTE',
      hierarquia: [SERIE, CAMPANHA, `Edição ${meta.edicao}`],
      arquivo_fonte: pdfs.get(id) || null,
      hash_fonte: null,
      status: 'LEGADO_MANUAL',
      auditoria_cega: 'NAO_APLICAVEL_LEGADO',
      playwright_status: 'PENDENTE',
      cobertura_pdf: 'atores reorganizados (sem digesto)',
      iteracoes_loop: 0,
      atualizado_em: agora,
      contagem: { total: 0, atores: 0, itens: 0, magias: 0, magias_embutidas: 0, diarios: 0, tabelas: 0, macros: 0, playlists: 0 },
      motivo_desatualizacao: 'material recriado pelo reparo (init apagou por nao ter digesto)',
      sistema_era: 'INDEFINIDO'
    };
  }

  // Artefatos: material vem do pack, não de um palpite anterior.
  const corrigidos = [];
  for (const artefato of artefatosData.artefatos) {
    const casou = String(artefato.pack_atual || '').match(/^rt20-(\d{3})-/);
    if (!casou) continue;
    const numero = Number(casou[1]);
    if (numero > 20) continue;
    const id = `RT20-${casou[1]}`;
    if (artefato.material_id === id) continue;
    corrigidos.push({ _id: artefato._id, de: artefato.material_id, para: id, nome: artefato.nome });
    if (!aplicar) continue;
    artefato.material_id = id;
    artefato.pasta_atual = `${CAMPANHA} — Edição ${numero}`;
    artefato.uuid = `Compendium.compendios-para-t20.${artefato.pack_atual}.${artefato.tipo}.${artefato._id}`;
    artefato.uuid_destino_hierarquico = artefato.uuid;
    artefato.atualizado_em = agora;
  }

  console.log(JSON.stringify({
    aplicar,
    materiais_recriados: criados.length,
    ids_recriados: criados,
    artefatos_remapados: corrigidos.length,
    amostra: corrigidos.slice(0, 3)
  }, null, 1));

  if (!aplicar) {
    console.log('dry-run: nada gravado.');
    return;
  }
  artefatosData.gerado_em = agora;
  fs.writeFileSync(CATALOGO, JSON.stringify(catalogo, null, 2), 'utf8');
  fs.writeFileSync(ARTEFATOS, JSON.stringify(artefatosData, null, 1), 'utf8');
  console.log('catálogo e artefatos gravados.');
}

main();
