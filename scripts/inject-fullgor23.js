#!/usr/bin/env node
/**
 * Injeção Canônica de Fúlgor dos Deuses — Edição 23: Glória à Humanidade (RT20-023)
 */

const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem
} = require('./create-entry');
const {
  openHierarchicalPack,
  saveNpcToPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
} = require('./hierarchical-pack-utils');

const BASE_PACK = 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-23';
const SRC = 'Fúlgor dos Deuses — Edição 23';
const ftr = (p) => `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${SRC}, p. ${p}</p>`;

async function injectThreats() {
  console.log('\n--- Injetando Ameaças da Edição 23 (rt20-023-ameacas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-023-ameacas`);

  const npcs = [
    {
      id: 'fld23CarvarelEnf',
      name: 'Carvarel Enfraquecido',
      img: 'systems/tormenta20/icons/ameacas/guarda-de-cidade.png',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'esp',
      raca: 'Espírito (abissal)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Padrão.',
      equipamento: 'Machado de guerra cruel',
      atributos: { for: 4, des: 2, con: 3, int: -3, sab: 0, car: -2 },
      attributes: { pv: { value: 30, max: 30 }, pm: { value: 0, max: 0 }, defesa: { value: 16, base: 14 }, cd: 14 },
      resistencias: buildTracos({ tamanho: 'med', rdGeral: 5, fogo: 10, frio: 10, ic: ['acido', 'veneno'] }),
      resistenciasTexto: 'imunidade a ácido e venenos, redução de dano 5, redução de fogo e frio 10',
      pericias: buildSkills(1, { for: 4, des: 2, con: 3, int: -3, sab: 0, car: -2 }, { inic: 4, perc: 2, fort: 9, refl: 7, vont: 5, atle: 6, inti: 2, luta: 9 }),
      items: [
        buildWeaponAttack({
          name: 'Machado de Guerra',
          img: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
          dano: '1d12+5',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d12+5', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Machado de guerra +9 (1d12+5, x3).</p>'
        }),
        buildWeaponAttack({
          name: 'Chifres',
          img: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
          dano: '2d6+5',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['2d6+5', 'impacto', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Chifres +9 (2d6+5 impacto).</p>'
        }),
        buildSpecialPower({
          name: 'Marrada',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'full',
          custo: 0,
          description: '<p>(Completa) Investida atacando com machado de guerra e chifres (+2 nos dois ataques) contra o mesmo alvo.</p>'
        })
      ],
      ataquescac: 'Machado de guerra +9 (1d12+5, x3) ou chifres +9 (2d6+5 impacto).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/carvarel-enfraquecido.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Para vocês, impuros, ele é punição divina. Para nós, os escolhidos, ele é sinal dos deuses!"<br /><span style="font-weight:bold;color:#800000">— Carvarel (RT20 #23, p. 28)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Violentos e brutais, os abissais também conhecidos como guerreiros de chifres são soldados da matança."<br /><span style="font-weight:bold;color:#006400">— Glória à Humanidade (RT20 #23, p. 28)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Demônio invocado pelo Templo da Pureza Divina em Izmorra.</p>${ftr(28)}`
    },
    {
      id: 'fld23CarvarelFul',
      name: 'Carvarel Fullgori',
      img: 'systems/tormenta20/icons/ameacas/guarda-de-cidade.png',
      nd: '2',
      papel: 'padrao',
      tipoMonstro: 'esp',
      raca: 'Espírito (abissal)',
      tamanho: 'med',
      deslocamento: '12m (8q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Nenhum.',
      equipamento: 'Machado de guerra cruel',
      atributos: { for: 5, des: 3, con: 4, int: -3, sab: 0, car: -1 },
      attributes: { pv: { value: 65, max: 65 }, pm: { value: 0, max: 0 }, defesa: { value: 18, base: 15 }, cd: 15 },
      resistencias: buildTracos({ tamanho: 'med', rdGeral: 10, ic: ['acido', 'veneno'] }),
      resistenciasTexto: 'imunidade a ácido e venenos, redução de dano 10, resistência a magia divina +2',
      pericias: buildSkills(2, { for: 5, des: 3, con: 4, int: -3, sab: 0, car: -1 }, { inic: 6, perc: 3, fort: 10, refl: 8, vont: 2, atle: 8, inti: 5, luta: 13 }),
      items: [
        buildWeaponAttack({
          name: 'Machado de Guerra',
          img: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
          dano: '1d12+5',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d12+5', 'corte', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Machado de guerra +13 (1d12+5, x3).</p>'
        }),
        buildWeaponAttack({
          name: 'Chifres',
          img: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
          dano: '2d6+5',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['2d6+5', 'impacto', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Chifres +13 (2d6+5 impacto).</p>'
        }),
        buildSpecialPower({
          name: 'Decepador Divino',
          img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
          execucao: 'passive',
          custo: 0,
          rolls: [{ name: 'Dano Essência', key: 'dano0', type: 'dano', parts: [['1d6', 'essencia', '']] }],
          description: '<p>Machado de guerra causa +1d6 de dano de essência contra devotos e suraggel.</p>'
        }),
        buildSpecialPower({
          name: 'Marrada Fullgori',
          img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
          execucao: 'full',
          custo: 0,
          description: '<p>(Completa) Percorre até o dobro do deslocamento em linha reta, golpeando com machado e chifres cada criatura adjacente aos espaços percorridos.</p>'
        })
      ],
      ataquescac: 'Machado de guerra +13 (1d12+5, x3) e chifres +13 (2d6+5 impacto).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/carvarel-fullgori.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Mas aqui, no local da corrupção do Fullgor, eles são tocados por algo diferente."<br /><span style="font-weight:bold;color:#800000">— Carvarel (RT20 #23, p. 28)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"São os cães de guarda ideais para os fanáticos puristas."<br /><span style="font-weight:bold;color:#006400">— Glória à Humanidade (RT20 #23, p. 28)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Carvarel corrompido pela luz doente do Fullgor.</p>${ftr(28)}`
    },
    {
      id: 'fld23CultistaPur',
      name: 'Cultista da Pureza Divina',
      img: 'systems/tormenta20/icons/ameacas/guarda-de-cidade.png',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: 'visão normal',
      tesouro: 'Padrão.',
      equipamento: 'Brunea, martelo de guerra.',
      atributos: { for: 2, des: 0, con: 1, int: -1, sab: 0, car: -1 },
      attributes: { pv: { value: 6, max: 6 }, pm: { value: 0, max: 0 }, defesa: { value: 15, base: 15 }, cd: 12 },
      resistencias: buildTracos({ tamanho: 'med' }),
      resistenciasTexto: 'Nenhuma',
      pericias: buildSkills(0.5, { for: 2, des: 0, con: 1, int: -1, sab: 0, car: -1 }, { inic: 4, perc: 2, fort: 3, refl: 0, vont: 5, luta: 7 }),
      items: [
        buildWeaponAttack({
          name: 'Martelo de Guerra',
          img: 'systems/tormenta20/icons/itens/equipamentos/martelo-de-guerra.webp',
          dano: '1d8+3',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8+3', 'impacto', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Martelo de guerra +7 (1d8+3, x3).</p>'
        }),
        buildSpecialPower({
          name: 'Ódio Puro',
          img: 'systems/tormenta20/icons/poderes/combate.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>+5 em Vontade seguindo ordens de superior purista e +2 em dano contra humanoides não humanos.</p>'
        })
      ],
      ataquescac: 'Martelo de guerra +7 (1d8+3, x3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/cultista-da-pureza-divina.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Arsenal e Valkaria não sussurram sua revelação. Eles bradam, em batalha, pelo fim desses povos imundos."<br /><span style="font-weight:bold;color:#800000">— Templo da Pureza Divina (RT20 #23, p. 29)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Os mais fracos, apenas cultistas devotados, são pouco mais que soldados da causa."<br /><span style="font-weight:bold;color:#006400">— Glória à Humanidade (RT20 #23, p. 29)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Soldados fanáticos do Templo da Pureza Divina.</p>${ftr(29)}`
    },
    {
      id: 'fld23EspiaoPuris',
      name: 'Espião Purista',
      img: 'systems/tormenta20/icons/classes/ladino.webp',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão normal',
      tesouro: 'Padrão.',
      equipamento: 'Adaga, armadura de couro, dose de peçonha comum x6, estojo de disfarces aprimorado, gazua.',
      atributos: { for: 1, des: 3, con: 2, int: 1, sab: 1, car: 2 },
      attributes: { pv: { value: 20, max: 20 }, pm: { value: 0, max: 0 }, defesa: { value: 14, base: 11 }, cd: 16 },
      resistencias: buildTracos({ tamanho: 'med', evasao: true }),
      resistenciasTexto: 'evasão',
      pericias: buildSkills(1, { for: 1, des: 3, con: 2, int: 1, sab: 1, car: 2 }, { inic: 7, perc: 5, fort: 0, refl: 11, vont: 5, acro: 5, enga: 9, furt: 10, intu: 5, inve: 5, ladi: 7, luta: 7 }),
      items: [
        buildWeaponAttack({
          name: 'Adaga',
          img: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
          dano: '1d4+1',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          criticoMargem: 19,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d4+1', 'perfuracao', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Adaga +7 (1d4+1, 19, mais veneno).</p>'
        }),
        buildSpecialPower({
          name: 'Ataque Furtivo +2d6',
          img: 'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
          execucao: 'passive',
          custo: 0,
          rolls: [{ name: 'Furtivo', key: 'dano0', type: 'dano', parts: [['2d6', 'perfuracao', '']] }],
          description: '<p>Causa +2d6 pontos de dano em ataques furtivos.</p>'
        }),
        buildSpecialPower({
          name: 'Ódio Puro',
          img: 'systems/tormenta20/icons/poderes/combate.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>+5 em Vontade seguindo ordens de superior e +2 em dano contra humanoides não humanos.</p>'
        }),
        buildSpecialPower({
          name: 'Um na Multidão',
          img: 'systems/tormenta20/icons/magias/disfarce-ilusorio.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>+10 em Enganação para manter disfarce e em Vontade contra efeitos que revelem sua identidade.</p>'
        }),
        buildSpecialPower({
          name: 'Veneno (Peçonha Comum)',
          img: 'systems/tormenta20/icons/itens/gerais/espinho.webp',
          execucao: 'passive',
          custo: 0,
          rolls: [{ name: 'Peçonha Comum', key: 'dano0', type: 'dano', parts: [['1d12', 'perda', '']] }],
          description: '<p>Perde 1d12 PV (Fort CD 16 evita).</p>'
        })
      ],
      ataquescac: 'Adaga +7 (1d4+1, 19, mais veneno).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/cultista-da-pureza-divina.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Alguns membros se especializam na infiltração em comunidades diversas, fingindo ser apenas mais um."<br /><span style="font-weight:bold;color:#800000">— Templo da Pureza Divina (RT20 #23, p. 29)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"A Igreja da Pureza Divina não trouxe pregação — trouxe fogo."<br /><span style="font-weight:bold;color:#006400">— Glória à Humanidade (RT20 #23, p. 28)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Infiltrador purista especializado em venenos e disfarces.</p>${ftr(30)}`
    },
    {
      id: 'fld23AcolitoPure',
      name: 'Acólito da Pureza Divina',
      img: 'systems/tormenta20/icons/classes/clerigo.webp',
      nd: '2',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: 'visão normal',
      tesouro: 'Padrão.',
      equipamento: 'Escudo leve, martelo de guerra, meia armadura, símbolo sagrado.',
      atributos: { for: 3, des: 0, con: 3, int: 0, sab: 3, car: -1 },
      attributes: { pv: { value: 56, max: 56 }, pm: { value: 18, max: 18 }, defesa: { value: 17, base: 17 }, cd: 16 },
      resistencias: buildTracos({ tamanho: 'med', ic: ['medo'] }),
      resistenciasTexto: 'imunidade a medo',
      pericias: buildSkills(2, { for: 3, des: 0, con: 3, int: 0, sab: 3, car: -1 }, { inic: 4, perc: 7, fort: 7, refl: 1, vont: 13, mist: 3, reli: 6, luta: 10 }),
      items: [
        buildWeaponAttack({
          name: 'Martelo de Guerra',
          img: 'systems/tormenta20/icons/itens/equipamentos/martelo-de-guerra.webp',
          dano: '1d8+5',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          criticoMultiplicador: 3,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d8+5', 'impacto', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Martelo de guerra +10 (1d8+5, x3).</p>'
        }),
        buildSpecialPower({
          name: 'Ódio Puro',
          img: 'systems/tormenta20/icons/poderes/combate.webp',
          execucao: 'passive',
          custo: 0,
          description: '<p>+5 em Vontade seguindo ordens de superior e +2 em dano contra humanoides não humanos.</p>'
        }),
        buildSpellItem({
          name: 'Arma Espiritual',
          img: 'systems/tormenta20/icons/magias/arma-espiritual.webp',
          circulo: 1, tipo: 'div', escola: 'con', execucao: 'action', custoPM: 3, alcance: 'self', duracao: 'sust',
          resistencia: '', resistenciaPericia: '', resistenciaAtributo: 'sab',
          rolls: [{ name: 'Dano Impacto', key: 'dano0', type: 'dano', parts: [['2d6', 'impacto', '']] }],
          description: '<p>(Padrão, 3 PM, sustentada) Causa 2d6 pontos de dano de impacto automaticamente a uma criatura adjacente (ou reação contra atacante).</p>',
          source: SRC
        }),
        buildSpellItem({
          name: 'Arma Mágica',
          img: 'systems/tormenta20/icons/magias/arma-magica.webp',
          circulo: 1, tipo: 'uni', escola: 'tra', execucao: 'action', custoPM: 3, alcance: 'touch', duracao: 'scene',
          resistencia: '', resistenciaPericia: '', resistenciaAtributo: 'sab',
          description: '<p>(Padrão, 3 PM) Arma adjacente torna-se mágica (+2 em testes de ataque e dano) até o fim da cena.</p>',
          source: SRC
        }),
        buildSpellItem({
          name: 'Bênção',
          img: 'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
          circulo: 1, tipo: 'div', escola: 'enc', execucao: 'action', custoPM: 3, alcance: 'short', duracao: 'scene',
          resistencia: '', resistenciaPericia: '', resistenciaAtributo: 'sab',
          description: '<p>(Padrão, 3 PM) Aliados em alcance curto recebem +2 em ataque e dano até o fim da cena.</p>',
          source: SRC
        }),
        buildSpellItem({
          name: 'Curar Ferimentos',
          img: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
          circulo: 1, tipo: 'div', escola: 'evo', execucao: 'action', custoPM: 3, alcance: 'touch', duracao: 'inst',
          resistencia: '', resistenciaPericia: '', resistenciaAtributo: 'sab',
          rolls: [{ name: 'Cura', key: 'dano0', type: 'dano', parts: [['4d8+4', 'curapv', '']] }],
          description: '<p>(Padrão, 3 PM) Criatura adjacente cura 4d8+4 PV.</p>',
          source: SRC
        })
      ],
      ataquescac: 'Martelo de guerra +10 (1d8+5, x3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/acolito-da-pureza-divina.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Da fé distorcida, também surgem sacerdotes. Estes empunham armas e milagres."<br /><span style="font-weight:bold;color:#800000">— Templo da Pureza Divina (RT20 #23, p. 29)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Arsenal e Valkaria não sussurram sua revelação."<br /><span style="font-weight:bold;color:#006400">— Glória à Humanidade (RT20 #23, p. 29)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Sacerdotes puristas de Arsenal e Valkaria.</p>${ftr(30)}`
    },
    {
      id: 'fld23IdoloFullgo',
      name: 'Ídolo Fullgori',
      img: 'systems/tormenta20/icons/magias/aura-divina.webp',
      nd: '1',
      papel: 'solo',
      tipoMonstro: 'esp',
      raca: 'Espírito (fullgori)',
      tamanho: 'grd',
      deslocamento: '9m (6q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      atributos: { for: 6, des: 0, con: 6, int: -2, sab: 2, car: -5 },
      attributes: { pv: { value: 150, max: 150 }, pm: { value: 0, max: 0 }, defesa: { value: 22, base: 22 }, cd: 18 },
      resistencias: buildTracos({ tamanho: 'grd', rdGeral: 10, ic: ['movimento', 'medo'] }),
      resistenciasTexto: 'imunidade a efeitos de movimento e a medo, redução de dano 10, resistência a magia divina +5; imunidade fullgori (acertos críticos, cansaço, metabolismo, metamorfose e paralisia)',
      pericias: buildSkills(1, { for: 6, des: 0, con: 6, int: -2, sab: 2, car: -5 }, { inic: 4, perc: 6, fort: 16, refl: 4, vont: 10, luta: 14 }),
      items: [
        buildWeaponAttack({
          name: 'Pancada',
          img: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
          dano: '1d10+5',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          ataques: 2,
          rolls: [{ name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }, { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d10+5', 'impacto', '']] }],
          description: '<p><strong>Corpo a Corpo:</strong> Pancada x2 +14 (1d10+5).</p>'
        }),
        buildSpecialPower({
          name: 'Teofagia', img: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp', execucao: 'passive', custo: 0,
          description: '<p>Dano a devoto reduz 1 PM por patamar; a 0 PM perde poderes concedidos e magias por 24 horas.</p>'
        }),
        buildSpecialPower({
          name: 'Imunidades Fullgori', img: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp', execucao: 'passive', custo: 0,
          description: '<p>Imune a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
        }),
        buildSpecialPower({
          name: 'Almejar o Fullgor', img: 'systems/tormenta20/icons/poderes/classes/conjuradores/alta-arcana.webp', execucao: 'passive', custo: 0,
          description: '<p>19 ou 20 no dado em testes de perícia é sempre sucesso.</p>'
        }),
        buildSpecialPower({
          name: 'Arsenal Fullgurante', img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp', execucao: 'full', custo: 0,
          rolls: [{ name: 'Dano Essência', key: 'dano0', type: 'dano', parts: [['1d8', 'essencia', '']] }],
          description: '<p>(Completa) Golpeia todas as criaturas em alcance com um ataque de pancada (+1d8 essência). Recarga (movimento).</p>'
        }),
        buildSpecialPower({
          name: 'Grilhões Luminosos', img: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp', execucao: 'move', custo: 0, alcance: 'short',
          rolls: [{ name: 'Dano Agarrado', key: 'dano0', type: 'dano', parts: [['1d8+1', 'essencia', '']] }],
          description: '<p>(Movimento) Agarra criatura em alcance curto (Ref CD 18 evita; até 2 presas; 1d8+1 essência/turno).</p>'
        }),
        buildSpecialPower({
          name: 'Ódio Fullgori', img: 'systems/tormenta20/icons/poderes/combate.webp', execucao: 'passive', custo: 0,
          description: '<p>+5 em Vontade contra efeitos de não humanos e +2 em dano contra não humanos e devotos.</p>'
        }),
        buildSpecialPower({
          name: 'Sinos Infinitos', img: 'systems/tormenta20/icons/poderes/ameacas/urro-selvagem.webp', execucao: 'action', custo: 0, alcance: 'short',
          rolls: [{ name: 'Dano Sinos', key: 'dano0', type: 'dano', parts: [['4d8+4', 'essencia', '']] }],
          description: '<p>(Padrão) Alcance curto: 4d8+4 essência, surdo 1d4 rodadas e atordoado 1 rodada (Fort CD 18 metade/evita). Recarga (movimento).</p>'
        })
      ],
      ataquescac: 'Pancada x2 +14 (1d10+5).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/idolo-fullgori.png',
      source: SRC,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Arsenal sonha com conquista. Valkaria, com ambição. O Fullgor corrige ambos."<br /><span style="font-weight:bold;color:#800000">— Ídolo Fullgori (RT20 #23, p. 30)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Do altar partido, moldado em pedra viva e carne sacrificada, ergue-se a abominação."<br /><span style="font-weight:bold;color:#006400">— Glória à Humanidade (RT20 #23, p. 30)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Monólito fullgori erguido pelo sacrifício do Frade Kalhast em Izmorra.</p>${ftr(31)}`
    }
  ];

  for (const npc of npcs) {
    const cnt = await saveNpcToPack(db, npc);
    console.log(`✓ Ator "${npc.name} (ND ${npc.nd})" salvo com ${cnt} subdocumentos.`);
  }
  await db.close();
}

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 23 (rt20-023-diarios) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-023-diarios`);
  await saveJournalToPack(db, {
    _id: 'fld23DiarioGlori',
    name: 'Fúlgor dos Deuses — Edição 23: Glória à Humanidade',
    sort: 300000,
    pages: [
      { _id: 'pg23Sinopse00001', name: '1. Sinopse & Silêncio de Izmorra', content: '<h2>Glória à Humanidade (Nível 3)</h2><p>Em Izmorra, a medusa <strong>Velmira</strong> pede ajuda contra o Templo da Pureza Divina e seus @UUID[Compendium.compendios-para-t20.rt20-023-ameacas.Actor.fld23CarvarelEnf]{Carvareis Enfraquecidos (ND 1)}.</p>' },
      { _id: 'pg23Parte2Segred', name: '2. Parte 2: Segredo Terrível', content: '<h2>Segredo Terrível</h2><p>Confrontos contra @UUID[Compendium.compendios-para-t20.rt20-023-ameacas.Actor.fld23CultistaPur]{Cultistas (ND 1/2)}, @UUID[Compendium.compendios-para-t20.rt20-023-ameacas.Actor.fld23EspiaoPuris]{Espião Purista (ND 1)} e @UUID[Compendium.compendios-para-t20.rt20-023-ameacas.Actor.fld23CarvarelFul]{Carvarel Fullgori (ND 2)}.</p>' },
      { _id: 'pg23Parte3Pureza', name: '3. Parte 3: Pureza Divina', content: '<h2>Pureza Divina</h2><p>O Frade Kalhast invoca o @UUID[Compendium.compendios-para-t20.rt20-023-ameacas.Actor.fld23IdoloFullgo]{Ídolo Fullgori (ND 1)} protegido por @UUID[Compendium.compendios-para-t20.rt20-023-ameacas.Actor.fld23AcolitoPure]{Acólitos da Pureza Divina (ND 2)}.</p>' },
      { _id: 'pg23Bestiario004', name: '4. Bestiário & Macro', content: '<h2>Recursos da Edição 23</h2><p>Tabela: @UUID[Compendium.compendios-para-t20.rt20-023-tabelas.RollTable.fld23TabIzmorraP]{Izmorra — Ocorrências (1d4)} • Macro: @UUID[Compendium.compendios-para-t20.rt20-023-macros.Macro.fld23MacroGloria]{Rastreador: Glória à Humanidade}.</p>' }
    ]
  });
  await db.close();
}

async function injectTables() {
  console.log('\n--- Injetando Tabela da Edição 23 (rt20-023-tabelas) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-023-tabelas`);
  await saveTableToPack(db, {
    id: 'fld23TabIzmorraP',
    name: 'Izmorra — Patrulhas & Ritos Puristas (Edição 23)',
    formula: '1d4',
    img: 'systems/tormenta20/icons/classes/clerigo.webp',
    description: '<p>Referência rápida para encontros e mecânicas em Izmorra (RT20 #23).</p>',
    results: [
      { id: 'res23Izm00000001', name: 'Patrulha Purista', text: 'Cultistas e Acólito da Pureza Divina.', range: [1, 2] },
      { id: 'res23Izm00000002', name: 'Infiltração', text: 'Espião Purista disfarçado (+10 Enganação).', range: [3, 3] },
      { id: 'res23Izm00000003', name: 'Rito do Ídolo', text: 'Ídolo Fullgori ativa Sinos Infinitos e Grilhões Luminosos (CD 18).', range: [4, 4] }
    ]
  });
  await db.close();
}

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 23 (rt20-023-macros) ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-023-macros`);
  await saveMacroToPack(db, {
    _id: 'fld23MacroGloria',
    name: 'Rastreador: Ídolo Fullgori & Gema da Purificação (Edição 23)',
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    command: `
const msg = \`<div style="border:2px solid #800000;padding:8px;border-radius:6px;background:#fff8f8;">
  <h4 style="margin:0 0 4px 0;color:#800000;">🔔 Glória à Humanidade (Edição 23)</h4>
  <p><strong>Ídolo Fullgori:</strong> 19–20 em perícia sempre passa; <strong>Grilhões Luminosos</strong> (Ref CD 18); <strong>Sinos Infinitos</strong> (4d8+4 essência, surdo/atordoado, Fort CD 18).</p>
</div>\`;
if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({ window: { title: "Edição 23 — Glória à Humanidade" }, content: msg, buttons: [{ action: "chat", label: "Enviar Lembrete", default: true, callback: () => ChatMessage.create({ content: msg }) }] });
} else {
  new Dialog({ title: "Edição 23 — Glória à Humanidade", content: msg, buttons: { chat: { label: "Enviar Lembrete", callback: () => ChatMessage.create({ content: msg }) } }, default: "chat" }).render(true);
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
