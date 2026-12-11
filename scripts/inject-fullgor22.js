#!/usr/bin/env node
/**
 * Injeção Canônica de Fúlgor dos Deuses — Edição 22: Promessa de Cinzas (RT20-022)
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
  saveItemToPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
} = require('./hierarchical-pack-utils');

const BASE_PACK = 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-22';
const SRC = 'Fúlgor dos Deuses — Edição 22';
const ftr = (p) => `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${SRC}, p. ${p}</p>`;

async function injectThreats() {
  console.log('\n--- Injetando Ameaças da Edição 22 (rt20-022-ameacas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-022-ameacas`);

  const npcs = [
    {
      id: 'fld22SlarkNormal',
      name: 'Slark',
      img: 'systems/tormenta20/icons/ameacas/aparicao.png',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humanoide (slark)',
      tamanho: 'med',
      deslocamento: '6m (4q), escalada 6m (4q)',
      sentidos: 'sensibilidade a luz, visão no escuro',
      tesouro: 'Nenhum.',
      atributos: { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 },
      attributes: { pv: { value: 15, max: 15 }, pm: { value: 0, max: 0 }, defesa: { value: 12, base: 9 }, cd: 14 },
      resistencias: buildTracos({ tamanho: 'med', acido: 5 }),
      resistenciasTexto: 'redução de ácido 5',
      pericias: buildSkills(1, { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 }, { inic: 7, perc: 4, fort: 8, refl: 1, vont: 4, furt: 8, luta: 10 }),
      items: [
        buildWeaponAttack({
          name: 'Garras',
          img: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
          dano: '1d6+9',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          criticoMargem: 19,
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6+9', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Garras +10 (1d6+9, 19/x3).</p>'
        }),
        buildSpecialPower({
          name: 'Queda Livre',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'full',
          custo: 0,
          description: '<p>(Completa) De terreno elevado, cai sobre a criatura e ataca com garras (+2 ataque; +2d6 dano se surpreendida).</p>'
        }),
        buildSpecialPower({
          name: 'Saliva',
          img: 'systems/tormenta20/icons/magias/escuridao.webp',
          execucao: 'action',
          custo: 0,
          alcance: 'short',
          description: '<p>(Padrão) Cospe em criatura em alcance curto: cega 1 rodada e apaga luz mundana empunhada (Ref CD 14 evita).</p>'
        })
      ],
      ataquescac: 'Garras +10 (1d6+9, 19/x3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/slark.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Eles não olham como feras. Olham como coisas que lembram ter sido gente… e odeiam isso."<br /><span style="font-weight:bold;color:#800000">— Slarks (RT20 #22, p. 24)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Caçam com astúcia cruel: emboscam do teto, caem sobre presas, apagam luzes com saliva viscosa."<br /><span style="font-weight:bold;color:#006400">— Promessa de Cinzas (RT20 #22, p. 24)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Deformidades subterrâneas das Minas de Pedrassol.</p>${ftr(24)}`
    },
    {
      id: 'fld22SlarkFullgo',
      name: 'Slark Fullgori',
      img: 'systems/tormenta20/icons/ameacas/aparicao.png',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humanoide (slark)',
      tamanho: 'med',
      deslocamento: '6m (4q), escalada 6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum.',
      atributos: { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 },
      attributes: { pv: { value: 15, max: 15 }, pm: { value: 0, max: 0 }, defesa: { value: 12, base: 9 }, cd: 14 },
      resistencias: buildTracos({ tamanho: 'med', acido: 5, luz: 5 }),
      resistenciasTexto: 'redução de ácido e luz 5',
      pericias: buildSkills(1, { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 }, { inic: 7, perc: 4, fort: 8, refl: 1, vont: 4, furt: 8, luta: 10 }),
      items: [
        buildWeaponAttack({
          name: 'Garras',
          img: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
          dano: '1d6+9',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          criticoMargem: 19,
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6+9', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Garras +10 (1d6+9, 19/x3).</p>'
        }),
        buildSpecialPower({
          name: 'Queda Livre',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'full',
          custo: 0,
          description: '<p>(Completa) Não precisa de terreno elevado para cair; ainda recebe +2 por terreno elevado neste ataque.</p>'
        }),
        buildSpecialPower({
          name: 'Saliva Luminosa',
          img: 'systems/tormenta20/icons/magias/luz.webp',
          execucao: 'action',
          custo: 0,
          alcance: 'short',
          rolls: [{ name: 'Dano Luz', key: 'dano0', type: 'dano', parts: [['1d6', 'luz', '']] }],
          description: '<p>(Padrão) Alcance curto: cega 1 rodada, 1d6 luz (persiste +1 rodada se não apagar com ação padrão) e apaga luz mundana (Ref CD 14 evita).</p>'
        }),
        buildSpecialPower({
          name: 'Detonação Fulgurante',
          img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
          execucao: 'reaction',
          custo: 0,
          rolls: [{ name: 'Dano Luz', key: 'dano0', type: 'dano', parts: [['1d6', 'luz', '']] }],
          description: '<p>(Reação) Ao sofrer acerto crítico, adjacentes sofrem 1d6 luz (+1 rodada persistente) e ficam cegos 1 rodada (Ref CD 14 metade/evita).</p>'
        })
      ],
      ataquescac: 'Garras +10 (1d6+9, 19/x3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/slark-fullgori.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Nas Minas de Pedrassol, sob o domínio de Miriane, tornaram-se fullgori — mutações translúcidas, veias douradas pulsando sob a pele."<br /><span style="font-weight:bold;color:#800000">— Slarks (RT20 #22, p. 24)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Sua saliva queima como luz líquida; ferimentos explodem em clarões ofuscantes."<br /><span style="font-weight:bold;color:#006400">— Promessa de Cinzas (RT20 #22, p. 24)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Mutações fullgori dos slarks das Minas de Pedrassol.</p>${ftr(25)}`
    },
    {
      id: 'fld22AvatarProme',
      name: 'Avatar da Promessa',
      img: 'systems/tormenta20/icons/magias/aura-divina.webp',
      nd: '3',
      papel: 'solo',
      tipoMonstro: 'esp',
      raca: 'Espírito (fullgori)',
      tamanho: 'med',
      deslocamento: '12m (8q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      equipamento: 'Promessa das Cinzas',
      atributos: { for: 4, des: 2, con: 3, int: -5, sab: 1, car: -2 },
      attributes: { pv: { value: 120, max: 120 }, pm: { value: 0, max: 0 }, defesa: { value: 20, base: 18 }, cd: 16 },
      resistencias: buildTracos({ tamanho: 'med', rdGeral: 5 }),
      resistenciasTexto: 'redução de dano 5, resistência a magia divina +5; imunidade fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia)',
      pericias: buildSkills(3, { for: 4, des: 2, con: 3, int: -5, sab: 1, car: -2 }, { inic: 7, perc: 5, fort: 12, refl: 9, vont: 6, luta: 14 }),
      items: [
        buildWeaponAttack({
          name: 'Promessa das Cinzas',
          img: 'systems/tormenta20/icons/itens/equipamentos/alabarda.webp',
          dano: '1d10+9',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          alcance: 'spec',
          criticoMultiplicador: 3,
          rolls: [
            { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
            { name: 'Dano Corte', key: 'dano1', type: 'dano', parts: [['1d10+9', 'corte', '']] },
            { name: 'Dano Luz', key: 'dano2', type: 'dano', parts: [['1d6', 'luz', '']] }
          ],
          description: '<p><strong>Corpo a Corpo:</strong> Promessa das Cinzas +14 (1d10+9, x3, mais 1d6 luz, alcance 3m).</p>'
        }),
        buildSpecialPower({
          name: 'Teofagia',
          img: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. A 0 PM, perde poderes concedidos e magias da divindade por 24 horas.</p>'
        }),
        buildSpecialPower({
          name: 'Imunidades Fullgori',
          img: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
        }),
        buildSpecialPower({
          name: 'Investida Fulgaz',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'full',
          custo: 0,
          rolls: [{ name: 'Dano Extra Luz', key: 'dano0', type: 'dano', parts: [['2d6', 'luz', '']] }],
          description: '<p>(Completa) Faz investida; se acertar, causa +2d6 de dano de luz e deixa a vítima ofuscada.</p>'
        }),
        buildSpecialPower({
          name: 'Julgamento Brutal',
          img: 'systems/tormenta20/icons/poderes/combate.webp',
          execucao: 'reaction',
          custo: 0,
          description: '<p>(Reação) 1x/rodada, ataca criatura que entre em seu alcance natural.</p>'
        }),
        buildSpecialPower({
          name: 'Apego Fanático',
          img: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>1º desarmar: abalado 1 rodada mas não solta. 2º desarmar enquanto abalado: solta a arma e fica debilitado, lento e com vulnerabilidade a todo dano até reempunhar.</p>'
        })
      ],
      ataquescac: 'Promessa das Cinzas +14 (1d10+9, x3, mais 1d6 luz).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/avatar-da-promessa.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Não é anjo, nem demônio, nem criatura viva. É o brilho da fé que foi esquecida — e agora quer lembrar."<br /><span style="font-weight:bold;color:#800000">— Avatar da Promessa (RT20 #22, p. 25)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Veste-se em radiância, empunha a alabarda como extensão de um julgamento eterno."<br /><span style="font-weight:bold;color:#006400">— Promessa de Cinzas (RT20 #22, p. 25)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Aparição dourada ligada à alabarda <em>Promessa das Cinzas</em> nas Minas de Pedrassol.</p>${ftr(25)}`
    }
  ];

  for (const npc of npcs) {
    const cnt = await saveNpcToPack(db, npc);
    console.log(`✓ Ator "${npc.name} (ND ${npc.nd})" salvo com ${cnt} subdocumentos.`);
  }
  await db.close();
}

async function injectItems() {
  console.log('\n--- Injetando Arma da Edição 22 (rt20-022-armas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-022-armas`);
  await saveItemToPack(db, {
    _id: 'fld22PromessaCin',
    name: 'Promessa das Cinzas',
    type: 'arma',
    img: 'systems/tormenta20/icons/itens/equipamentos/alabarda.webp',
    description: '<p><strong>Alabarda Mágica (RT20 #22, p. 25):</strong> Alabarda roubada do esconderijo de Mestre Arsenal e tocada pelo Fullgor. Nas mãos do Avatar da Promessa, concede alcance natural 3m, +5 no dano e +1d6 de dano de luz.</p>',
    system: { empunhadura: 'duas', dano: '1d10', tipoDano: 'corte', criticoM: 20, criticoX: 3, alcance: '', preco: 0, espacos: 2, equipado: false, proficiencia: 'marcial', proposito: 'corpo-a-corpo', source: SRC, tags: ['alabarda', 'fulgor', 'edicao-22'] },
    rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['0', '', '']], versatil: '' }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d10', 'corte', ''], ['for', '', '']], versatil: '' }]
  });
  await db.close();
}

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 22 (rt20-022-diarios) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-022-diarios`);
  await saveJournalToPack(db, {
    _id: 'fld22DiarioProme',
    name: 'Fúlgor dos Deuses — Edição 22: Promessa de Cinzas',
    sort: 200000,
    pages: [
      { _id: 'pg22Sinopse00001', name: '1. Sinopse & Vozes de Pedra', content: '<h2>Promessa de Cinzas (Nível 2)</h2><p>Em Arvendhal, o osteon mineiro <strong>Yorgun</strong> guarda os segredos das Minas de Pedrassol e da antiga devota <strong>Miriane de Thyatis</strong>.</p>' },
      { _id: 'pg22Parte2Minas0', name: '2. Parte 2: As Minas de Pedrassol', content: '<h2>As Minas de Pedrassol</h2><p>Confrontos contra @UUID[Compendium.compendios-para-t20.rt20-022-ameacas.Actor.fld22SlarkNormal]{Slarks (ND 1)} e @UUID[Compendium.compendios-para-t20.rt20-022-ameacas.Actor.fld22SlarkFullgo]{Slarks Fullgori (ND 1)}.</p>' },
      { _id: 'pg22Parte3Segred', name: '3. Parte 3: Segredos Soterrados', content: '<h2>Segredos Soterrados</h2><p>Batalha final contra o @UUID[Compendium.compendios-para-t20.rt20-022-ameacas.Actor.fld22AvatarProme]{Avatar da Promessa (ND 3)} portando @UUID[Compendium.compendios-para-t20.rt20-022-armas.Item.fld22PromessaCin]{Promessa das Cinzas}.</p>' },
      { _id: 'pg22Bestiario004', name: '4. Bestiário & Macro', content: '<h2>Recursos da Edição 22</h2><p>Tabela: @UUID[Compendium.compendios-para-t20.rt20-022-tabelas.RollTable.fld22TabMinasEnc]{Minas de Pedrassol (1d4)} • Macro: @UUID[Compendium.compendios-para-t20.rt20-022-macros.Macro.fld22MacroPromes]{Rastreador: Promessa de Cinzas}.</p>' }
    ]
  });
  await db.close();
}

async function injectTables() {
  console.log('\n--- Injetando Tabela da Edição 22 (rt20-022-tabelas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-022-tabelas`);
  await saveTableToPack(db, {
    id: 'fld22TabMinasEnc',
    name: 'Minas de Pedrassol — Ecos & Ameaças (Edição 22)',
    formula: '1d4',
    img: 'systems/tormenta20/icons/magias/escuridao.webp',
    description: '<p>Referência rápida para cenas nas Minas de Pedrassol (RT20 #22).</p>',
    results: [
      { id: 'res22Min00000001', name: 'Emboscada de Slark', text: 'Slark em Queda Livre (+2 ataque, +2d6 dano se surpreendido).', range: [1, 2] },
      { id: 'res22Min00000002', name: 'Slark Fullgori', text: 'Saliva Luminosa (1d6 luz + cego 1 rodada, Ref CD 14).', range: [3, 3] },
      { id: 'res22Min00000003', name: 'Altar de Miriane', text: 'Desarmar a Promessa das Cinzas duas vezes debilita o Avatar.', range: [4, 4] }
    ]
  });
  await db.close();
}

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 22 (rt20-022-macros) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-022-macros`);
  await saveMacroToPack(db, {
    _id: 'fld22MacroPromes',
    name: 'Rastreador: Desarmar Promessa das Cinzas (Edição 22)',
    img: 'systems/tormenta20/icons/itens/equipamentos/alabarda.webp',
    command: `
const msg = \`<div style="border:2px solid #b8860b;padding:8px;border-radius:6px;background:#fffdf0;">
  <h4 style="margin:0 0 4px 0;color:#b8860b;">⚡ Promessa de Cinzas (Edição 22)</h4>
  <p><strong>Apego Fanático (Avatar da Promessa):</strong> 1º desarmar deixa <em>abalado</em> (1 rodada); 2º desarmar solta a alabarda e impõe <em>debilitado, lento e vulnerabilidade a todo dano</em>!</p>
</div>\`;
if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({ window: { title: "Edição 22 — Promessa de Cinzas" }, content: msg, buttons: [{ action: "chat", label: "Enviar Lembrete", default: true, callback: () => ChatMessage.create({ content: msg }) }] });
} else {
  new Dialog({ title: "Edição 22 — Promessa de Cinzas", content: msg, buttons: { chat: { label: "Enviar Lembrete", callback: () => ChatMessage.create({ content: msg }) } }, default: "chat" }).render(true);
}
`
  });
  await db.close();
}

async function runAll() {
  await injectThreats();
  await injectItems();
  await injectJournals();
  await injectTables();
  await injectMacros();
}

if (require.main === module) {
  runAll().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { runAll };
