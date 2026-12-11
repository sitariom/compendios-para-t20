#!/usr/bin/env node
/**
 * Injeção Canônica de Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor (RT20-024)
 */

const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower
} = require('./create-entry');
const {
  openHierarchicalPack,
  saveNpcToPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
} = require('./hierarchical-pack-utils');

const BASE_PACK = 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-24';
const SRC = 'Fúlgor dos Deuses — Edição 24';
const ftr = (p) => `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${SRC}, p. ${p}</p>`;

async function injectThreats() {
  console.log('\n--- Injetando Ameaças da Edição 24 (rt20-024-ameacas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-024-ameacas`);

  const npcs = [
    {
      id: 'fld24EmissariaDe',
      name: 'Emissária Deturpada',
      img: 'systems/tormenta20/icons/magias/aura-divina.webp',
      nd: '4',
      papel: 'solo',
      tipoMonstro: 'esp',
      raca: 'Espírito (fullgori)',
      tamanho: 'med',
      deslocamento: '9m (6q), voo 18m (12q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Padrão.',
      atributos: { for: 0, des: 2, con: 5, int: 3, sab: 5, car: 6 },
      attributes: { pv: { value: 100, max: 100 }, pm: { value: 0, max: 0 }, defesa: { value: 21, base: 19 }, cd: 20 },
      resistencias: buildTracos({ tamanho: 'med', rdGeral: 5 }),
      resistenciasTexto: 'cura acelerada 10, redução de dano 5; imunidade fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia)',
      pericias: buildSkills(4, { for: 0, des: 2, con: 5, int: 3, sab: 5, car: 6 }, { inic: 4, perc: 9, fort: 10, refl: 4, vont: 16, luta: 14 }),
      items: [
        buildWeaponAttack({
          name: 'Asas Cortantes',
          img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
          dano: '2d6+6',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          alcance: 'spec',
          criticoMargem: 18,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['2d6+6', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Asas Cortantes +14 (2d6+6 corte, 18, alcance 3m; 1 ataque contra cada criatura no alcance ou 2 contra um alvo).</p>'
        }),
        buildSpecialPower({ name: 'Teofagia', img: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp', execucao: 'passive', custo: 0, description: '<p>Dano a devoto reduz 1 PM por patamar; a 0 PM perde poderes concedidos e magias por 24h.</p>' }),
        buildSpecialPower({ name: 'Imunidades Fullgori', img: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp', execucao: 'passive', custo: 0, description: '<p>Imune a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>' }),
        buildSpecialPower({ name: 'Absorver Energia Positiva', img: 'systems/tormenta20/icons/magias/curar-ferimentos.webp', execucao: 'reaction', custo: 0, alcance: 'short', description: '<p>(Reação) Se inimigo em alcance curto for curado por magia, a Emissária recupera os PV em vez dele (Von CD 20 evita).</p>' }),
        buildSpecialPower({ name: 'Chuva de Lágrimas', img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp', execucao: 'full', custo: 0, alcance: 'short', rolls: [{ name: 'Dano Essência', key: 'dano0', type: 'dano', parts: [['3d6', 'essencia', '']] }], description: '<p>(Completa) Alcance curto: 3d6 essência e alquebrado (Ref CD 20 metade/evita). Recarga (padrão).</p>' }),
        buildSpecialPower({ name: 'Fullgor pelas Mãos', img: 'systems/tormenta20/icons/magias/escuridao.webp', execucao: 'move', custo: 0, rolls: [{ name: 'Perda PV', key: 'dano0', type: 'dano', parts: [['1d8+1', 'perda', '']] }], description: '<p>(Movimento) Adjacente perde 1d8+1 PV e não recupera PV por 1 rodada (Von CD 20 evita); Emissária cura metade.</p>' }),
        buildSpecialPower({ name: 'Implorar por Misericórdia', img: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sagaz.webp', execucao: 'passive', custo: 0, description: '<p>1x/rodada, alvo que não tenha causado dano pode fazer Diplomacia oposta à Vontade da Emissária para evitar o dano do ataque.</p>' })
      ],
      ataquescac: 'Asas Cortantes +14 (2d6+6 corte, 18).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/emissaria-deturpada.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Não olhem para mim com piedade… não me deixem continuar…"<br /><span style="font-weight:bold;color:#800000">— Emissária Deturpada (RT20 #24, p. 27)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Antes uma celestial amorosa nascida da bondade de Lena, a Emissária foi transformada em abominação viva pela influência do Fullgor."<br /><span style="font-weight:bold;color:#006400">— O Jardim e o Tumor (RT20 #24, p. 27)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Celestial de Lena corrompida no Jardim de Outrora.</p>${ftr(27)}`
    },
    {
      id: 'fld24ZumbiFullgo',
      name: 'Zumbis Fullgori',
      img: 'systems/tormenta20/icons/ameacas/zumbi.png',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'mor',
      raca: 'Morto-vivo (fullgori)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum.',
      atributos: { for: 3, des: 1, con: 2, int: -5, sab: -1, car: -1 },
      attributes: { pv: { value: 6, max: 6 }, pm: { value: 0, max: 0 }, defesa: { value: 13, base: 12 }, cd: 13 },
      resistencias: buildTracos({ tamanho: 'med', ic: ['luz'], vulnerabilidades: ['trevas'] }),
      resistenciasTexto: 'imunidade a dano de luz, vulnerabilidade a trevas; imunidade fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia)',
      pericias: buildSkills(0.5, { for: 3, des: 1, con: 2, int: -5, sab: -1, car: -1 }, { inic: 3, perc: 1, fort: 5, refl: 3, vont: 0, luta: 9 }),
      items: [
        buildWeaponAttack({
          name: 'Toque Fullgori (Ataque)',
          img: 'systems/tormenta20/icons/magias/luz.webp',
          dano: '1d6+3',
          tipoDano: 'curapv',
          periciaAtaque: 'luta',
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Cura Luz', key: 'dano1', type: 'dano', parts: [['1d6+3', 'curapv', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Toque fullgori +9 (cura 1d6+3 PV por luz).</p>'
        }),
        buildSpecialPower({ name: 'Teofagia', img: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp', execucao: 'passive', custo: 0, description: '<p>Dano a devoto reduz 1 PM por patamar; a 0 PM perde poderes concedidos e magias por 24h.</p>' }),
        buildSpecialPower({ name: 'Imunidades Fullgori', img: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp', execucao: 'passive', custo: 0, description: '<p>Imune a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>' }),
        buildSpecialPower({ name: 'Cura Agressiva', img: 'systems/tormenta20/icons/magias/curar-ferimentos.webp', execucao: 'passive', custo: 0, description: '<p>PV excedentes viram PV temporários até o dobro do nível; acima disso, rola 1d4 (1 apavorado, 2 cego, 3 debilitado, 4 lento — Fort CD 13 evita; repetir condição mata).</p>' }),
        buildSpecialPower({ name: 'Detonação Regenerativa', img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp', execucao: 'reaction', custo: 0, rolls: [{ name: 'Cura Explosão', key: 'dano0', type: 'dano', parts: [['2d6', 'curapv', '']] }], description: '<p>(Reação) Ao chegar a 0 PV (exceto por trevas), criaturas a até 9m recuperam 2d6 PV por luz.</p>' }),
        buildSpecialPower({ name: 'Mortos do Fullgor', img: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp', execucao: 'passive', custo: 0, description: '<p>Não é imune a trevas nem recupera PV com trevas, e não sofre dano por cura de luz.</p>' }),
        buildSpecialPower({ name: 'Toque Fullgori', img: 'systems/tormenta20/icons/magias/luz.webp', execucao: 'passive', custo: 0, description: '<p>Ao acertar toque fullgori, o alvo recupera 1d6+3 PV por luz (ativando Cura Agressiva).</p>' })
      ],
      ataquescac: 'Toque fullgori +9 (cura 1d6+3 PV por luz).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/zumbi-fullgori.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Mortos repletos de vida, inflamados por um poder curativo tão intenso que destrói tudo o que toca."<br /><span style="font-weight:bold;color:#800000">— Zumbis Fullgori (RT20 #24, p. 27)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Seu toque não fere — sobrecarrega, forçando carne e alma ao colapso."<br /><span style="font-weight:bold;color:#006400">— O Jardim e o Tumor (RT20 #24, p. 28)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Vítimas da Praga Sem Nome reanimadas por energia positiva doente.</p>${ftr(28)}`
    },
    {
      id: 'fld24CriancaSolo',
      name: 'Criança do Solo Mudo',
      img: 'systems/tormenta20/icons/ameacas/aparicao.png',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'esp',
      raca: 'Espírito (fullgori)',
      tamanho: 'peq',
      deslocamento: '6m (4q), voo 9m (6q)',
      sentidos: 'visão normal',
      tesouro: 'Nenhum.',
      atributos: { for: -2, des: 0, con: 1, int: -5, sab: -1, car: 1 },
      attributes: { pv: { value: 6, max: 6 }, pm: { value: 0, max: 0 }, defesa: { value: 13, base: 13 }, cd: 13 },
      resistencias: buildTracos({ tamanho: 'peq', vulnerabilidades: ['fogo'] }),
      resistenciasTexto: 'vulnerabilidade a fogo; imunidade fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia)',
      pericias: buildSkills(0.5, { for: -2, des: 0, con: 1, int: -5, sab: -1, car: 1 }, { inic: 0, perc: -1, fort: 0, refl: 5, vont: 3 }),
      items: [
        buildSpecialPower({ name: 'Teofagia', img: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp', execucao: 'passive', custo: 0, description: '<p>Dano a devoto reduz 1 PM por patamar; a 0 PM perde poderes concedidos e magias por 24h.</p>' }),
        buildSpecialPower({ name: 'Imunidades Fullgori', img: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp', execucao: 'passive', custo: 0, description: '<p>Imune a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>' }),
        buildSpecialPower({ name: 'Prantos Desesperantes', img: 'systems/tormenta20/icons/poderes/ameacas/urro-selvagem.webp', execucao: 'free', custo: 0, alcance: 'short', description: '<p>(Livre) Criaturas em alcance curto ficam apavoradas 1 rodada e depois abaladas (Von CD 13 reduz para abalado 1 rodada e imune na cena).</p>' }),
        buildSpecialPower({ name: 'Semente do Fullgor', img: 'systems/tormenta20/icons/magias/luz.webp', execucao: 'passive', custo: 0, description: '<p>Habilidades mágicas de cura em alcance curto causam dano de luz em vez de recuperar PV.</p>' }),
        buildSpecialPower({ name: 'Toque do Solo Mudo', img: 'systems/tormenta20/icons/magias/escuridao.webp', execucao: 'action', custo: 0, rolls: [{ name: 'Perda PV', key: 'dano0', type: 'dano', parts: [['3d6', 'perda', '']] }], description: '<p>(Padrão) Criatura adjacente perde 3d6 PV e fica fraca (Fort CD 13 evita).</p>' })
      ],
      ataquescac: 'Toque do Solo Mudo (3d6 perda de PV).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/crianca-solo-mudo.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Elas choram sem som. Elas caem sem fim."<br /><span style="font-weight:bold;color:#800000">— Crianças do Solo Mudo (RT20 #24, p. 28)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Nascidas de casulos cultivados no Jardim de Outrora corrompido, estas crianças são espectros vegetativos."<br /><span style="font-weight:bold;color:#006400">— O Jardim e o Tumor (RT20 #24, p. 28)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Fragmentos de almas devoradas pela Praga Sem Nome fermentados pelo Fullgor.</p>${ftr(28)}`
    }
  ];

  for (const npc of npcs) {
    const cnt = await saveNpcToPack(db, npc);
    console.log(`✓ Ator "${npc.name} (ND ${npc.nd})" salvo com ${cnt} subdocumentos.`);
  }
  await db.close();
}

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 24 (rt20-024-diarios) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-024-diarios`);
  await saveJournalToPack(db, {
    _id: 'fld24DiarioJardi',
    name: 'Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor',
    sort: 400000,
    pages: [
      { _id: 'pg24Sinopse00001', name: '1. Sinopse & Flores e Sussurros', content: '<h2>O Jardim e o Tumor (Nível 4)</h2><p>Em Flor-de-Luna, os heróis apoiam <strong>Madre Soravelle</strong> de Lena e enfrentam os horrores da antiga Praga Sem Nome.</p>' },
      { _id: 'pg24Parte2Lament', name: '2. Parte 2: Lamentos em Flor-de-Luna', content: '<h2>Lamentos em Flor-de-Luna</h2><p>Confronto contra @UUID[Compendium.compendios-para-t20.rt20-024-ameacas.Actor.fld24ZumbiFullgo]{Zumbis Fullgori (ND 1/2)} e @UUID[Compendium.compendios-para-t20.rt20-024-ameacas.Actor.fld24CriancaSolo]{Crianças do Solo Mudo (ND 1/2)}. Consulte @UUID[Compendium.compendios-para-t20.rt20-024-tabelas.RollTable.fld24TabCuraAgre]{Cura Agressiva (1d4)}.</p>' },
      { _id: 'pg24Parte3Jardim', name: '3. Parte 3: Jardim de Outrora', content: '<h2>Jardim de Outrora</h2><p>Batalha final contra a @UUID[Compendium.compendios-para-t20.rt20-024-ameacas.Actor.fld24EmissariaDe]{Emissária Deturpada (ND 4)}.</p>' },
      { _id: 'pg24Bestiario004', name: '4. Bestiário & Macro', content: '<h2>Recursos da Edição 24</h2><p>Macro: @UUID[Compendium.compendios-para-t20.rt20-024-macros.Macro.fld24MacroJardim]{Rastreador: O Jardim e o Tumor}.</p>' }
    ]
  });
  await db.close();
}

async function injectTables() {
  console.log('\n--- Injetando Tabela da Edição 24 (rt20-024-tabelas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-024-tabelas`);
  await saveTableToPack(db, {
    id: 'fld24TabCuraAgre',
    name: 'Zumbis Fullgori — Cura Agressiva (Edição 24)',
    formula: '1d4',
    img: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
    description: '<p>Condição imposta ao ultrapassar o dobro do nível em PV temporários (RT20 #24, p. 28, Fort CD 13 evita).</p>',
    results: [
      { id: 'res24Cur00000001', name: '1) Apavorado', text: '1 - Apavorado (Fort CD 13 evita; repetir mata).', range: [1, 1] },
      { id: 'res24Cur00000002', name: '2) Cego', text: '2 - Cego (Fort CD 13 evita; repetir mata).', range: [2, 2] },
      { id: 'res24Cur00000003', name: '3) Debilitado', text: '3 - Debilitado (Fort CD 13 evita; repetir mata).', range: [3, 3] },
      { id: 'res24Cur00000004', name: '4) Lento', text: '4 - Lento (Fort CD 13 evita; repetir mata).', range: [4, 4] }
    ]
  });
  await db.close();
}

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 24 (rt20-024-macros) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-024-macros`);
  await saveMacroToPack(db, {
    _id: 'fld24MacroJardim',
    name: 'Rastreador: Cura Agressiva & Emissária Deturpada (Edição 24)',
    img: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
    command: `
async function rollCura() {
  const r = await new Roll("1d4").evaluate();
  const conds = ["1 - Apavorado", "2 - Cego", "3 - Debilitado", "4 - Lento"];
  await r.toMessage({ flavor: "Cura Agressiva (Fort CD 13 evita; repetir condição mata): " + (conds[r.total - 1] || "") });
}
const msg = \`<div style="border:2px solid #2e7d32;padding:8px;border-radius:6px;background:#f4fbf4;"><h4 style="margin:0 0 4px 0;color:#2e7d32;">🌸 O Jardim e o Tumor (Edição 24)</h4><p><strong>Semente do Fullgor:</strong> Cura mágica em alcance curto das Crianças do Solo Mudo causa dano de luz!</p></div>\`;
if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({ window: { title: "Edição 24 — O Jardim e o Tumor" }, content: msg, buttons: [{ action: "cura", label: "Rolar Cura Agressiva (1d4)", default: true, callback: rollCura }] });
} else {
  new Dialog({ title: "Edição 24 — O Jardim e o Tumor", content: msg, buttons: { cura: { label: "Rolar Cura Agressiva (1d4)", callback: rollCura } }, default: "cura" }).render(true);
}
`
  });
  await db.close();
}

async function runAll() {
  await injectThreats();
  await injectJournals();
  await injectTables();
  await injectMacros();
}

if (require.main === module) {
  runAll().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { runAll };
