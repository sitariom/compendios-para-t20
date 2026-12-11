#!/usr/bin/env node
/**
 * Injeção Canônica de Fúlgor dos Deuses — Edição 21: A Cripta de Keenn (RT20-021)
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

const BASE_PACK = 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-21';
const SRC = 'Fúlgor dos Deuses — Edição 21';
const ftr = (p) => `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${SRC}, p. ${p}</p>`;

function fullgorTraits(patamar = 'Iniciante') {
  return [
    buildSpecialPower({
      name: 'Teofagia',
      img: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
      execucao: 'passive',
      custo: 0,
      description: `<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori (${patamar}). Se reduzido a 0 PM, perde acesso a poderes concedidos e magias da divindade por 24 horas.</p>`
    }),
    buildSpecialPower({
      name: 'Imunidades Fullgori',
      img: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
    })
  ];
}

async function injectThreats() {
  console.log('\n--- Injetando Ameaças da Edição 21 (rt20-021-ameacas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-021-ameacas`);

  const npcs = [
    {
      id: 'fld21GorloggRanc',
      name: 'Gorlogg do Rancor',
      img: 'systems/tormenta20/icons/ameacas/lobo.png',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'grd',
      deslocamento: '12m (8q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      atributos: { for: 5, des: 2, con: 5, int: -4, sab: 1, car: -2 },
      attributes: { pv: { value: 16, max: 16 }, pm: { value: 0, max: 0 }, defesa: { value: 14, base: 12 }, cd: 12 },
      resistencias: buildTracos({ tamanho: 'grd' }),
      resistenciasTexto: 'imunidade a efeitos baseados em visão',
      pericias: buildSkills(1, { for: 5, des: 2, con: 5, int: -4, sab: 1, car: -2 }, { inic: 4, perc: 3, fort: 5, refl: 2, vont: 0, atle: 7, luta: 8 }),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
          dano: '2d6+4',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['2d6+4', 'perfuracao', '']] }],
          description: '<p><strong>Ataque Corpo a Corpo:</strong> Mordida +8 (2d6+4, x3).</p>'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
          execucao: 'free',
          custo: 0,
          rolls: [{ name: 'Agarrar (+12)', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['4', '', '']] }],
          description: '<p>(Livre) Mordida (teste +12).</p>'
        })
      ],
      ataquescac: 'Mordida +8 (2d6+4, x3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/gorlogg-do-rancor.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Seus olhos não mais observam. Todos os outros sentidos estão afiados. Prontos para caçar através do ódio."<br /><span style="font-weight:bold;color:#800000">— A Cripta de Keenn (RT20 #21, p. 25)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Com a morte de Keenn, parte de seu ódio manifestou-se em algumas destas criaturas, cegando-as."<br /><span style="font-weight:bold;color:#006400">— A Cripta de Keenn (RT20 #21, p. 25)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Bestas primitivas cegas pelo rancor residual da queda de Keenn.</p>${ftr(25)}`
    },
    {
      id: 'fld21CicatrizKee',
      name: 'Cicatriz de Keenn',
      img: 'systems/tormenta20/icons/classes/barbaro.webp',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão normal',
      tesouro: 'Metade.',
      equipamento: 'Azagaia x6, espada longa, machado de batalha.',
      atributos: { for: 2, des: 1, con: 2, int: -1, sab: -2, car: -1 },
      attributes: { pv: { value: 8, max: 8 }, pm: { value: 0, max: 0 }, defesa: { value: 12, base: 11 }, cd: 12 },
      resistencias: buildTracos({ tamanho: 'med' }),
      resistenciasTexto: 'Nenhuma',
      pericias: buildSkills(0.5, { for: 2, des: 1, con: 2, int: -1, sab: -2, car: -1 }, { inic: 3, perc: 0, fort: 6, refl: 3, vont: -1, luta: 7, pont: 6 }),
      items: [
        buildWeaponAttack({
          name: 'Espada Longa',
          img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
          dano: '1d8+3',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          criticoMargem: 19,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8+3', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Espada longa +7 (1d8+3, 19).</p>'
        }),
        buildWeaponAttack({
          name: 'Machado de Batalha',
          img: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
          dano: '1d8+3',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8+3', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Machado de batalha +7 (1d8+3, x3).</p>'
        }),
        buildWeaponAttack({
          name: 'Azagaia',
          img: 'systems/tormenta20/icons/itens/equipamentos/azagaia.webp',
          dano: '1d6+3',
          tipoDano: 'perfuracao',
          periciaAtaque: 'pont',
          proposito: 'arremesso',
          alcance: 'short',
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['pont', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6+3', 'perfuracao', '']] }],
          description: '<p><strong>À Distância:</strong> Azagaia +6 (1d6+3 perfuração).</p>'
        }),
        buildSpecialPower({
          name: 'Escarificação Ritualística',
          img: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Quando causa ou sofre dano, recebe +2 cumulativo em ataques e dano até o fim da cena (some se passar 1 rodada sem causar ou sofrer dano).</p>'
        })
      ],
      ataquescac: 'Espada longa +7 (1d8+3, 19) e machado de batalha +7 (1d8+3, x3).',
      ataquesad: 'Azagaia +6 (1d6+3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/cicatriz-de-keenn.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"O trono foi tomado. Mas a espada ainda está manchada com o sangue certo. E ainda corta."<br /><span style="font-weight:bold;color:#800000">— Cicatrizes de Keenn (RT20 #21, p. 25)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Antes guerreiros, hoje bárbaros degenerados, vagam sem bandeira, organizados em bandos de fúria."<br /><span style="font-weight:bold;color:#006400">— A Cripta de Keenn (RT20 #21, p. 25)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Fanáticos que rejeitam Arsenal e praticam autoflagelação ritualística em nome de Keenn.</p>${ftr(26)}`
    },
    {
      id: 'fld21GuardiaoCin',
      name: 'Guardião das Cinzas',
      img: 'systems/tormenta20/icons/ameacas/esqueleto.png',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'mor',
      raca: 'Morto-vivo',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum.',
      equipamento: 'Cota de malha reforçada e um entre: lança montada, machado de guerra, montante ou maça cruel e escudo pesado.',
      atributos: { for: 4, des: 0, con: 2, int: -5, sab: -1, car: -2 },
      attributes: { pv: { value: 20, max: 20 }, pm: { value: 0, max: 0 }, defesa: { value: 15, base: 15 }, cd: 12 },
      resistencias: buildTracos({ tamanho: 'med', corte: 5, frio: 5, perfuracao: 5 }),
      resistenciasTexto: 'redução de corte, frio e perfuração 5',
      pericias: buildSkills(0.5, { for: 4, des: 0, con: 2, int: -5, sab: -1, car: -2 }, { inic: 2, perc: 1, fort: 6, refl: -1, vont: 3, luta: 6 }),
      items: [
        buildWeaponAttack({
          name: 'Arma da Ira (Ataque)',
          img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
          dano: '1d8+5',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8+5', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Arma da Ira +6.</p>'
        }),
        buildSpecialPower({
          name: 'Arma da Ira',
          img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Cada guardião porta uma arma: Escudo pesado e maça (1d8+5 impacto, +2 Defesa adjacentes); Lança montada (1d8+6 perfuração, x3, manobra +13 livre); Machado de guerra (1d12+5 corte, x3, mov 2d12+5); ou Montante (2d6+4 corte, 19, ataque extra ao derrubar).</p>'
        }),
        buildSpecialPower({
          name: 'Fúria Sagrada',
          img: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
          execucao: 'reaction',
          custo: 0,
          description: '<p>(Reação) Ao ser reduzido a 10 PV ou menos, faz um ataque adicional sempre que ataca com sua Arma da Ira e um ataque adicional no turno seguinte até o fim da cena.</p>'
        })
      ],
      ataquescac: 'Arma da Ira +6.',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/guardiao-das-cinzas.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"O juramento foi feito. Até que nosso deus o desfaça. Ninguém mais."<br /><span style="font-weight:bold;color:#800000">— Guardiões das Cinzas (RT20 #21, p. 26)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Mortos-vivos rúnicos, soldados de Keenn que juraram guardar a cripta — e nunca souberam que o juramento acabou."<br /><span style="font-weight:bold;color:#006400">— A Cripta de Keenn (RT20 #21, p. 26)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Sentinelas mortos-vivos rúnicos que ainda guardam a cripta de Keenn.</p>${ftr(26)}`
    },
    {
      id: 'fld21ProtetorKee',
      name: 'Protetor de Keenn',
      img: 'systems/tormenta20/icons/classes/paladino.webp',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'esp',
      raca: 'Espírito (celestial)',
      tamanho: 'med',
      deslocamento: '9m (6q), voo 18m (12q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão.',
      equipamento: 'Lança de mitral.',
      atributos: { for: 3, des: 1, con: 2, int: 1, sab: -1, car: 2 },
      attributes: { pv: { value: 40, max: 40 }, pm: { value: 0, max: 0 }, defesa: { value: 17, base: 16 }, cd: 14 },
      resistencias: buildTracos({ tamanho: 'med', rdGeral: 5 }),
      resistenciasTexto: 'redução de dano 5, resistência a magia +2',
      pericias: buildSkills(1, { for: 3, des: 1, con: 2, int: 1, sab: -1, car: 2 }, { inic: 3, perc: 1, fort: 11, refl: 0, vont: 5, guer: 3, intu: 1, reli: 3, luta: 9 }),
      items: [
        buildWeaponAttack({
          name: 'Lança',
          img: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
          dano: '1d8+5',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          rolls: [
            { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
            { name: 'Dano Perfuração', key: 'dano1', type: 'dano', parts: [['1d8+5', 'perfuracao', '']] },
            { name: 'Dano Luz', key: 'dano2', type: 'dano', parts: [['1d6', 'luz', '']] }
          ],
          description: '<p><strong>Corpo a Corpo:</strong> Lança +9 (1d8+5 mais 1d6 luz).</p>'
        }),
        buildSpecialPower({
          name: 'Aura Protetora',
          img: 'systems/tormenta20/icons/magias/escudo-da-fe.webp',
          execucao: 'move',
          custo: 0,
          description: '<p>(Movimento) Aura de 9m de raio até o fim da cena: aliados recebem +2 na Defesa e em testes de resistência.</p>'
        }),
        buildSpecialPower({
          name: 'Rasante',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Em investida voando contra inimigo no solo, causa +1d6 de dano de luz.</p>'
        })
      ],
      ataquescac: 'Lança +9 (1d8+5 mais 1d6 luz).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/protetor-de-keenn.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Você não deveria estar aqui. Mas eu também não. Vamos resolver isso com aço."<br /><span style="font-weight:bold;color:#800000">— Protetor de Keenn (RT20 #21, p. 26)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Um anjo da guerra, forjado para proteger o sagrado em nome de Keenn. Permaneceu em vigília mesmo após a queda do deus."<br /><span style="font-weight:bold;color:#006400">— A Cripta de Keenn (RT20 #21, p. 26)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Anjo da guerra enfraquecido e corrompido pelo abandono após a queda de Keenn.</p>${ftr(26)}`
    },
    {
      id: 'fld21ProtetorFul',
      name: 'Protetor Fullgori',
      img: 'systems/tormenta20/icons/magias/aura-divina.webp',
      nd: '2',
      papel: 'solo',
      tipoMonstro: 'esp',
      raca: 'Espírito (fullgori)',
      tamanho: 'med',
      deslocamento: '9m (6q), voo 18m (12q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      equipamento: 'Braço-lança',
      atributos: { for: 5, des: 1, con: 2, int: 0, sab: -1, car: 2 },
      attributes: { pv: { value: 80, max: 80 }, pm: { value: 0, max: 0 }, defesa: { value: 20, base: 19 }, cd: 16 },
      resistencias: buildTracos({ tamanho: 'med', rdGeral: 10 }),
      resistenciasTexto: 'redução de dano 10, resistência a magia +5; imunidade fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia)',
      pericias: buildSkills(2, { for: 5, des: 1, con: 2, int: 0, sab: -1, car: 2 }, { inic: 4, perc: 2, fort: 13, refl: 2, vont: 7, luta: 12 }),
      items: [
        buildWeaponAttack({
          name: 'Braço-Lança',
          img: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
          dano: '1d10+5',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          alcance: 'spec',
          rolls: [
            { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
            { name: 'Dano Perfuração', key: 'dano1', type: 'dano', parts: [['1d10+5', 'perfuracao', '']] },
            { name: 'Dano Essência', key: 'dano2', type: 'dano', parts: [['1d8', 'essencia', '']] }
          ],
          description: '<p><strong>Corpo a Corpo:</strong> Braço-lança +12 (1d10+5 perfuração mais 1d8 essência, alcance 3m).</p>'
        }),
        ...fullgorTraits('Iniciante'),
        buildSpecialPower({
          name: 'Aura Fullgori',
          img: 'systems/tormenta20/icons/magias/aura-divina.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Aura de 9m: magias divinas ou poderes concedidos com custo em PM exigem Vontade CD 16 ou falham gastando os PM.</p>'
        }),
        buildSpecialPower({
          name: 'Rasante',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>Em investida voando contra inimigo no solo, causa +1d8 de dano de essência.</p>'
        })
      ],
      ataquescac: 'Braço-lança +12 (1d10+5 perfuração mais 1d8 essência, alcance 3m).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/protetor-fullgori.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Não fui salvo. Fui esquecido. Por isso, renasço. Agora sou fé sem deus."<br /><span style="font-weight:bold;color:#800000">— Protetor Fullgori (RT20 #21, p. 27)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Quando abatido pelos aventureiros, o Fullgor impede seu retorno, prendendo-o em forma monstruosa — um fullgori."<br /><span style="font-weight:bold;color:#006400">— A Cripta de Keenn (RT20 #21, p. 27)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Forma final corrompida do Protetor de Keenn, envolta em runas douradas.</p>${ftr(27)}`
    }
  ];

  for (const npc of npcs) {
    const cnt = await saveNpcToPack(db, npc);
    console.log(`✓ Ator "${npc.name} (ND ${npc.nd})" salvo com ${cnt} subdocumentos.`);
  }
  await db.close();
}

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 21 (rt20-021-diarios) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-021-diarios`);
  await saveJournalToPack(db, {
    _id: 'fld21DiarioCript',
    name: 'Fúlgor dos Deuses — Edição 21: A Cripta de Keenn',
    sort: 100000,
    pages: [
      { _id: 'pg21Sinopse00001', name: '1. Sinopse & Contrato de Aço', content: '<h2>A Cripta de Keenn (Nível 1)</h2><p><strong>Thalgrimm Sangue de Ferro</strong> contrata o grupo para investigar uma antiga cripta de Keenn, enfrentando @UUID[Compendium.compendios-para-t20.rt20-021-ameacas.Actor.fld21GorloggRanc]{Gorlogg do Rancor (ND 1)} e @UUID[Compendium.compendios-para-t20.rt20-021-ameacas.Actor.fld21CicatrizKee]{Cicatrizes de Keenn (ND 1/2)}.</p>' },
      { _id: 'pg21Parte2Cripta', name: '2. Parte 2: Cripta sem Deus', content: '<h2>Cripta sem Deus</h2><p>Os heróis adentram as câmaras fúnebres guardadas pelos @UUID[Compendium.compendios-para-t20.rt20-021-ameacas.Actor.fld21GuardiaoCin]{Guardiões das Cinzas (ND 1/2)}. Role a arma em @UUID[Compendium.compendios-para-t20.rt20-021-tabelas.RollTable.fld21TabArmasIra]{Armas da Ira (1d4)}.</p>' },
      { _id: 'pg21Parte3Colera', name: '3. Parte 3: Cólera Celestial', content: '<h2>Cólera Celestial</h2><p>Na câmara do altar, o grupo enfrenta o @UUID[Compendium.compendios-para-t20.rt20-021-ameacas.Actor.fld21ProtetorKee]{Protetor de Keenn (ND 1)}.</p>' },
      { _id: 'pg21Parte4Fullgo', name: '4. Parte 4: Fulgor Dourado', content: '<h2>Fulgor Dourado</h2><p>Ao cair, o anjo renasce como @UUID[Compendium.compendios-para-t20.rt20-021-ameacas.Actor.fld21ProtetorFul]{Protetor Fullgori (ND 2)}, revelando pela primeira vez a corrupção dourada do Fullgor.</p>' },
      { _id: 'pg21Bestiario005', name: '5. Bestiário & Macro', content: '<h2>Bestiário da Edição 21</h2><p>Use o @UUID[Compendium.compendios-para-t20.rt20-021-macros.Macro.fld21MacroCripta]{Rastreador: Cripta de Keenn (Edição 21)} durante a aventura.</p>' }
    ]
  });
  await db.close();
}

async function injectTables() {
  console.log('\n--- Injetando Tabela da Edição 21 (rt20-021-tabelas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-021-tabelas`);
  await saveTableToPack(db, {
    id: 'fld21TabArmasIra',
    name: 'Guardião das Cinzas — Armas da Ira (Edição 21)',
    formula: '1d4',
    img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
    description: '<p>Armas possíveis para os Guardiões das Cinzas (RT20 #21, p. 26).</p>',
    results: [
      { id: 'res21Arma0000001', name: 'Escudo pesado e maça', text: 'Escudo pesado e maça (1d8+5 impacto; +2 Defesa para guardião e aliados adjacentes).', range: [1, 1] },
      { id: 'res21Arma0000002', name: 'Lança montada', text: 'Lança montada (1d8+6 perfuração, x3; manobra de combate livre +13 ao acertar).', range: [2, 2] },
      { id: 'res21Arma0000003', name: 'Machado de guerra', text: 'Machado de guerra (1d12+5 corte, x3; ação de movimento aumenta dano para 2d12+5 por 1 rodada).', range: [3, 3] },
      { id: 'res21Arma0000004', name: 'Montante', text: 'Montante (2d6+4 corte, 19; 1x/rodada, ataque adicional ao reduzir alvo a 0 PV ou menos).', range: [4, 4] }
    ]
  });
  await db.close();
}

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 21 (rt20-021-macros) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-021-macros`);
  await saveMacroToPack(db, {
    _id: 'fld21MacroCripta',
    name: 'Rastreador: A Cripta de Keenn & Aura Fullgori (Edição 21)',
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    command: `
const msg = \`<div style="border:2px solid #800000;padding:8px;border-radius:6px;background:#fff8f8;">
  <h4 style="margin:0 0 4px 0;color:#800000;">⚔️ A Cripta de Keenn (Edição 21)</h4>
  <p><strong>Aura Fullgori (9m):</strong> Magias divinas ou poderes concedidos com custo em PM exigem <strong>Vontade CD 16</strong> (falha: não funciona e gasta PM).</p>
  <p><strong>Teofagia:</strong> Dano de fullgori reduz <strong>1 PM</strong> de devotos; a 0 PM, perde poderes concedidos e magias divinas por 24h.</p>
</div>\`;
if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({ window: { title: "Edição 21 — A Cripta de Keenn" }, content: msg, buttons: [{ action: "chat", label: "Enviar Lembrete ao Chat", default: true, callback: () => ChatMessage.create({ content: msg }) }] });
} else {
  new Dialog({ title: "Edição 21 — A Cripta de Keenn", content: msg, buttons: { chat: { label: "Enviar Lembrete ao Chat", callback: () => ChatMessage.create({ content: msg }) } }, default: "chat" }).render(true);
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
