#!/usr/bin/env node
/**
 * Reorganiza os documentos residuais de Dragão Brasil que permaneceram nos packs raiz:
 *  1) `Ameacas_T20`: corrige chave/ID e texto integral do Perigo Complexo `Expurgo Onírico` (DB #226, pp. 72–73),
 *     grava em `db-0226-ameacas` (`!actors!Ju7GOVk38BMGXdoY`) e remove `!actors!M651AaJZPfJ4EQEz` de `Ameacas_T20`.
 *  2) `Diarios_T20`: migra os 3 diários de DB #227 e DB #228 (`3GnAYnHRgJdJonlC`, `qDZoKckIdpkBgxDc`, `rAi74dJbVLtHYwla`)
 *     e todas as suas páginas `!journal.pages!*` para `db-0227-diarios` e `db-0228-diarios`, reescrevendo os `@UUID`
 *     antigos de `Ameacas_T20` para os IDs canônicos de `db-0228-ameacas`.
 *  3) `Tabelas_T20`: remove a duplicata obsoleta `!tables!TbCorridaBrut230` (canônica já em `db-0230-tabelas`).
 *
 * Uso:
 *   node scripts/reorganizar-restos-raiz.js --dry-run
 *   node scripts/reorganizar-restos-raiz.js --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { buildHazardActor } = require('./create-entry');

const ROOT = path.resolve(__dirname, '..');

const UUID_REWRITES_DB228 = {
  'Compendium.compendios-para-t20.Ameacas_T20.Actor.slark_db228': 'Compendium.compendios-para-t20.db-0228-ameacas.Actor.vvsdGwGzTR1mQSVX',
  'Compendium.compendios-para-t20.Ameacas_T20.Actor.enxame_caustico_db228': 'Compendium.compendios-para-t20.db-0228-ameacas.Actor.S115R6Jr8xEcOQBq',
  'Compendium.compendios-para-t20.Ameacas_T20.Actor.ankthyr_db228': 'Compendium.compendios-para-t20.db-0228-ameacas.Actor.NS5u871jRBLCe1CA',
  'Compendium.compendios-para-t20.Ameacas_T20.Actor.desabamento_tuncis_db228': 'Compendium.compendios-para-t20.db-0228-ameacas.Actor.Wcz6S9LS4zAXCRZg'
};

function rewriteUuidLinks(text) {
  let out = String(text || '');
  for (const [oldUuid, newUuid] of Object.entries(UUID_REWRITES_DB228)) {
    out = out.split(oldUuid).join(newUuid);
  }
  return out;
}

function buildCanonicalExpurgoOnirico() {
  const { actorDoc } = buildHazardActor({
    name: 'Expurgo Onírico',
    nd: '4',
    img: 'systems/tormenta20/icons/poderes/tormenta.webp',
    folder: null,
    goal: '<p>Expulsar a presença sombria habitando a estátua e defender a sacerdotisa Sylvana durante o ritual de purificação.</p>',
    effects:
      '<p>Sylvana possui 40 pontos de vida. Ela estará completamente concentrada no ritual e não pode auxiliar os personagens de qualquer forma. Ela precisa ficar cinco rodadas realizando o rito.</p>' +
      '<p>Assim que o ritual inicia, um verdadeiro enxame de come-sonhos se espalha pela praça, tentando impedi-la. No final de cada rodada, todos os personagens e Sylvana sofrem 4d4+4 pontos de dano de perfuração da mordida das criaturas, 2d6 de dano psíquico, e perdem 1d4+1 PM. Caso os PV de Sylvana sejam reduzidos a 0, a elfa fica inconsciente. Se Sylvana sofrer qualquer dano após este, ela morre. Um personagem pode fazer a ação continuar o ritual para mantê-lo pelas rodadas restantes. Caso falhe no teste, o ritual falha, manifestando o espectro do pesadelo.</p>' +
      '<p><em>Fonte: Dragão Brasil #226, p. 72–73</em></p>',
    actions:
      '<ul>' +
      '<li><strong>Atacar Come-Sonhos (Luta ou Pontaria CD 18):</strong> O personagem golpeia uma quantidade das criaturas. Escolha um dos outros participantes do ritual, incluindo Sylvana, para não sofrer o dano no final da rodada.</li>' +
      '<li><strong>Continuar Ritual (Religião CD 20):</strong> Caso Sylvana tenha sido derrotada, um único personagem pode fazer esse teste em uma rodada.</li>' +
      '<li><strong>Distrair (Atuação ou Enganação CD 17):</strong> O personagem age de maneira inesperada, deixando os come-sonhos confusos. Reduza todo o dano causado pelas criaturas pela metade no final desta rodada.</li>' +
      '<li><strong>Interpor-se (Nenhum Teste):</strong> O personagem coloca-se na frente de outro, sofrendo, no fim da rodada, o dobro do dano, mas evitando que outro o sofra.</li>' +
      '<li><strong>Lançar Magia (Vontade CD 20 + custo em PM da magia):</strong> O personagem pode lançar uma magia que cause dano em área (com os mesmos resultados da ação atacar come-sonhos), de cura para recuperar os próprios PV ou de Sylvana, ou que auxilie no perigo complexo. Se falhar no teste a magia é perdida, mas os PM são gastos mesmo assim.</li>' +
      '</ul>'
  });

  actorDoc._id = 'Ju7GOVk38BMGXdoY';
  actorDoc.prototypeToken = {
    name: 'Expurgo Onírico',
    texture: { src: 'modules/compendios-para-t20/assets/tokens/expurgo-onirico.png' },
    width: 1,
    height: 1
  };
  actorDoc.flags = {
    tormenta20: { source: 'Dragão Brasil #226' },
    compendios: { gerado_por: 'reorganizar-restos-raiz', edicao: 'DB-0226', pagina: 72 }
  };
  return actorDoc;
}

async function openDb(relPath) {
  const full = path.join(ROOT, relPath);
  const db = new ClassicLevel(full, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  return db;
}

async function migrateRootRemainders({ apply = false } = {}) {
  const summary = {
    apply,
    expurgoMigrated: false,
    expurgoRemovedFromRoot: false,
    journalsMigrated: [],
    journalsRemovedFromRoot: 0,
    duplicateTableKeysRemoved: 0
  };

  if (!apply) return summary;

  // 1) Expurgo Onírico: gravar versão canônica em db-0226-ameacas e remover chave antiga de Ameacas_T20
  const dbAmeacasRoot = await openDb('packs/Ameacas_T20');
  const db226Ameacas = await openDb('packs/revistas/dragao-brasil/edicao-226/db-0226-ameacas');
  try {
    const expurgoDoc = buildCanonicalExpurgoOnirico();
    await db226Ameacas.put(`!actors!${expurgoDoc._id}`, JSON.stringify(expurgoDoc));
    summary.expurgoMigrated = true;

    for (const staleKey of ['!actors!M651AaJZPfJ4EQEz', `!actors!${expurgoDoc._id}`]) {
      const exists = await dbAmeacasRoot.get(staleKey).catch(() => undefined);
      if (exists !== undefined) {
        await dbAmeacasRoot.del(staleKey);
        summary.expurgoRemovedFromRoot = true;
      }
    }
  } finally {
    await dbAmeacasRoot.close();
    await db226Ameacas.close();
  }

  // 2) Diários DB #227 e DB #228 em Diarios_T20 -> db-0227-diarios / db-0228-diarios
  const journalTargets = {
    '3GnAYnHRgJdJonlC': 'packs/revistas/dragao-brasil/edicao-227/db-0227-diarios',
    qDZoKckIdpkBgxDc: 'packs/revistas/dragao-brasil/edicao-228/db-0228-diarios',
    rAi74dJbVLtHYwla: 'packs/revistas/dragao-brasil/edicao-228/db-0228-diarios'
  };

  const dbDiariosRoot = await openDb('packs/Diarios_T20');
  const destJournalDbs = new Map();
  try {
    const rootKeysToDelete = [];
    for await (const [k, v] of dbDiariosRoot.iterator()) {
      const m = k.match(/^!journal(?:\.pages)?!([^!.]+)/);
      if (!m) continue;
      const jId = m[1];
      const destRel = journalTargets[jId];
      if (!destRel) continue;

      if (!destJournalDbs.has(destRel)) destJournalDbs.set(destRel, await openDb(destRel));
      const destDb = destJournalDbs.get(destRel);

      const doc = JSON.parse(v);
      if (k.startsWith('!journal!')) {
        doc.folder = null;
        summary.journalsMigrated.push({ id: jId, name: doc.name, dest: destRel });
      } else if (doc.text?.content) {
        doc.text.content = rewriteUuidLinks(doc.text.content);
      }
      await destDb.put(k, JSON.stringify(doc));
      rootKeysToDelete.push(k);
    }
    for (const k of rootKeysToDelete) {
      await dbDiariosRoot.del(k);
      summary.journalsRemovedFromRoot++;
    }
  } finally {
    await dbDiariosRoot.close();
    for (const d of destJournalDbs.values()) await d.close();
  }

  // 3) Duplicata TbCorridaBrut230 em Tabelas_T20
  const dbTabelasRoot = await openDb('packs/Tabelas_T20');
  try {
    const tableKeysToDelete = [];
    for await (const [k] of dbTabelasRoot.iterator()) {
      if (k === '!tables!TbCorridaBrut230' || k.startsWith('!tables.results!TbCorridaBrut230.')) {
        tableKeysToDelete.push(k);
      }
    }
    for (const k of tableKeysToDelete) {
      await dbTabelasRoot.del(k);
      summary.duplicateTableKeysRemoved++;
    }
  } finally {
    await dbTabelasRoot.close();
  }

  return summary;
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  migrateRootRemainders({ apply })
    .then((res) => console.log(JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error('❌ Erro em reorganizar-restos-raiz:', err);
      process.exit(1);
    });
}

module.exports = {
  UUID_REWRITES_DB228,
  rewriteUuidLinks,
  buildCanonicalExpurgoOnirico,
  migrateRootRemainders
};
