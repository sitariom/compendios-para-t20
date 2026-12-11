#!/usr/bin/env node
/**
 * Complemento Canônico de Fúlgor dos Deuses — Edição 25 (RT20-025)
 * Adiciona rt20-025-diarios, rt20-025-tabelas e rt20-025-macros.
 */

const {
  openHierarchicalPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
} = require('./hierarchical-pack-utils');

const BASE_PACK = 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-25';

async function run() {
  const jDb = await openHierarchicalPack(`${BASE_PACK}/rt20-025-diarios`);
  await saveJournalToPack(jDb, {
    _id: 'fld25DiarioCeret',
    name: 'Fúlgor dos Deuses — Edição 25',
    sort: 500000,
    pages: [
      { _id: 'pg25Sinopse00001', name: '1. Sinopse & Forja de Tharun-Kel', content: '<h2>Fúlgor dos Deuses — Edição 25 (Nível 5)</h2><p>Os campeões enfrentam os planos de @UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.hJWJERQhdJSwwE5v]{Ceret\'th (ND 5)} e suas crias, além do @UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.8Q9cEOfUCYBbfipI]{Golem de Tharun-Kel (ND 1)}.</p>' },
      { _id: 'pg25Rivais000002', name: '2. Rivais & Campeões', content: '<h2>Grupos Rivais</h2><ul><li>@UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.B7UeiV8dWSz76owQ]{Thorgan Punho de Bronze (ND 2)}</li><li>@UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.KoWiaB4rP0QCPlIw]{Selisse, a Voz de Ferro (ND 2)}</li><li>@UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.Qm2GKboNZbhXMrkY]{Irina Volensk (ND 2)}</li><li>@UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.wGoHaVQwuoTdWBgJ]{Kaellarem (ND 2)}</li></ul>' },
      { _id: 'pg25Bestiario003', name: '3. Proles, Tabela & Macro', content: '<h2>Recursos da Edição 25</h2><p>Enfrente as @UUID[Compendium.compendios-para-t20.rt20-025-ameacas.Actor.5lj7QlBvNNhd03Ry]{Proles de Ceret\'th (ND 4)} usando @UUID[Compendium.compendios-para-t20.rt20-025-tabelas.RollTable.fld25TabEncont25]{Encontros (1d4)} e @UUID[Compendium.compendios-para-t20.rt20-025-macros.Macro.fld25MacroEdic25]{Rastreador: Edição 25}.</p>' }
    ]
  });
  await jDb.close();

  const tDb = await openHierarchicalPack(`${BASE_PACK}/rt20-025-tabelas`);
  await saveTableToPack(tDb, {
    id: 'fld25TabEncont25',
    name: 'Fúlgor dos Deuses — Encontros & Rivais (Edição 25)',
    formula: '1d4',
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    description: '<p>Referência de encontros da Edição 25.</p>',
    results: [
      { id: 'res25Ed000000001', name: 'Golem de Tharun-Kel', text: 'Golem de Tharun-Kel (ND 1).', range: [1, 1] },
      { id: 'res25Ed000000002', name: 'Rivais de Arsenal', text: 'Thorgan, Selisse, Irina ou Kaellarem (ND 2).', range: [2, 2] },
      { id: 'res25Ed000000003', name: 'Proles de Ceret\'th', text: 'Proles de Ceret\'th (ND 4).', range: [3, 3] },
      { id: 'res25Ed000000004', name: 'Ceret\'th', text: 'Ceret\'th (ND 5).', range: [4, 4] }
    ]
  });
  await tDb.close();

  const mDb = await openHierarchicalPack(`${BASE_PACK}/rt20-025-macros`);
  await saveMacroToPack(mDb, {
    _id: 'fld25MacroEdic25',
    name: 'Rastreador: Ceret\'th & Tharun-Kel (Edição 25)',
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    command: `
const msg = \`<div style="border:2px solid #800000;padding:8px;border-radius:6px;background:#fff8f8;"><h4 style="margin:0 0 4px 0;color:#800000;">🔥 Fúlgor dos Deuses (Edição 25)</h4><p>Acompanhe os encontros contra <strong>Ceret'th (ND 5)</strong>, suas proles e o <strong>Golem de Tharun-Kel</strong>.</p></div>\`;
if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({ window: { title: "Edição 25 — Fúlgor dos Deuses" }, content: msg, buttons: [{ action: "chat", label: "Enviar Lembrete", default: true, callback: () => ChatMessage.create({ content: msg }) }] });
} else {
  new Dialog({ title: "Edição 25 — Fúlgor dos Deuses", content: msg, buttons: { chat: { label: "Enviar Lembrete", callback: () => ChatMessage.create({ content: msg }) } }, default: "chat" }).render(true);
}
`
  });
  await mDb.close();
  console.log('✓ Extras da Edição 25 (diários, tabelas, macros) injetados.');
}

run().catch(err => { console.error(err); process.exit(1); });
