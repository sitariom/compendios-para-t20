#!/usr/bin/env node
/**
 * Parceiros (Tabela A-2 + Engenhômatos + Familiares, p. 183, com Errata p. 190)
 * e poderes modulares de Chefes Finais (pp. 175–182) de PUB-BESTIARIO-DE-ARTON:
 *   - 26 entradas de Parceiro / Familiar / Engenhômato (Tabela A-2)
 *   - 6 Fontes de Poder (Mestre da Fonte)
 *   - 4 Emanações (Mestre da Fonte)
 *   - 12 Partes do Vilão Modular
 */

const { ICONS, makePowerEntry } = require('./helpers');

const PARCEIROS_A2 = [
  {
    name: 'Abelha-Grifo',
    tipo: 'Montaria (Grande)',
    page: 19,
    img: ICONS.natureza,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Grande)</strong>.</p><ul><li><strong>Iniciante:</strong> deslocamento muda para 15m e recebe escalada 15m.</li><li><strong>Veterano:</strong> como acima, mais +2 em testes de agarrar e deslocamento de voo 15m.</li><li><strong>Mestre:</strong> deslocamentos fornecidos aumentam para 18m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).</li></ul>',
    effects: [
      { name: 'Parceiro: Abelha-Grifo — Iniciante (15m, escalada 15m)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '15', priority: 20 }, { key: 'system.attributes.movement.climb.base', mode: 5, value: '15', priority: 20 }] },
      { name: 'Parceiro: Abelha-Grifo — Veterano (+2 agarrar, voo 15m)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '15', priority: 20 }, { key: 'system.attributes.movement.climb.base', mode: 5, value: '15', priority: 20 }, { key: 'system.attributes.movement.fly.base', mode: 5, value: '15', priority: 20 }] },
      { name: 'Parceiro: Abelha-Grifo — Mestre (18m, ação mov extra)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '18', priority: 20 }, { key: 'system.attributes.movement.climb.base', mode: 5, value: '18', priority: 20 }, { key: 'system.attributes.movement.fly.base', mode: 5, value: '18', priority: 20 }] }
    ]
  },
  {
    name: 'Alce',
    tipo: 'Montaria (Grande)',
    page: 21,
    img: ICONS.natureza,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Grande)</strong>.</p><ul><li><strong>Iniciante:</strong> deslocamento muda para 12m e +2 em testes de ataque ao fazer investidas.</li><li><strong>Veterano:</strong> 1×/rodada, recebe +1d6 em uma rolagem de dano corpo a corpo (+2d6 em investida).</li><li><strong>Mestre:</strong> ao fazer uma investida, pode usar <em>Ataque Pesado</em>.</li></ul>',
    effects: [
      { name: 'Parceiro: Alce — Iniciante (12m, +2 ataque em investida)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }] },
      { name: 'Parceiro: Alce — Veterano (+1d6 dano / +2d6 investida)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }] },
      { name: 'Parceiro: Alce — Mestre (Ataque Pesado em investida)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }] }
    ]
  },
  {
    name: 'Aranha Engenhoca',
    tipo: 'Engenhômato',
    page: 67,
    img: ICONS.destino,
    tags: ['Engenhômato'],
    desc: '<p>Parceiro <strong>engenhômato</strong> (requer poder <em>Autômato</em>). Conta como uma engenhoca de <em>Teia</em> e aumenta em <strong>+1</strong> a CD dos testes de Reflexos para resistir às suas engenhocas.</p>',
    effects: [
      { name: 'Parceiro: Aranha Engenhoca (Teia, +1 CD Reflexos)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Aspecto de Azgher',
    tipo: 'Especial (Veterano — Devoto de Azgher)',
    page: 27,
    img: ICONS.luz,
    tags: ['Aspecto Divino'],
    desc: '<p>Parceiro <strong>veterano</strong> exclusivo para devotos de Azgher de nível maior que o dele. Fornece redução de luz, fogo, frio e trevas 5 e permite usar <em>Espada Solar</em> (ou +1 dado de dano se já possuir).</p>',
    effects: [{
      name: 'Aspecto de Azgher (RD Elemental)',
      changes: [
        { key: 'system.tracos.resistencias.luz.bonus', mode: 2, value: '5', priority: 20 },
        { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5', priority: 20 },
        { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '5', priority: 20 },
        { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '5', priority: 20 }
      ]
    }]
  },
  {
    name: 'Aspecto de Hyninn',
    tipo: 'Especial (Veterano — Devoto de Hyninn)',
    page: 28,
    img: ICONS.destino,
    tags: ['Aspecto Divino'],
    desc: '<p>Parceiro <strong>veterano</strong> exclusivo para devotos de Hyninn. Fornece <strong>+2 em Jogatina e Ladinagem</strong> e permite usar um poder de <em>Armadilha</em> do caçador (mágica, sem materiais; +2 CD se já possuir um poder de Armadilha).</p>',
    effects: [{
      name: 'Aspecto de Hyninn (+2 Jogatina/Ladinagem)',
      changes: [
        { key: 'system.pericias.joga.outros', mode: 2, value: '2', priority: 20 },
        { key: 'system.pericias.ladi.outros', mode: 2, value: '2', priority: 20 }
      ]
    }]
  },
  {
    name: 'Aspecto de Megalokk',
    tipo: 'Especial (Veterano — Devoto de Megalokk)',
    page: 28,
    img: ICONS.monstros,
    tags: ['Aspecto Divino'],
    desc: '<p>Parceiro <strong>veterano</strong> exclusivo para devotos de Megalokk. Concede os benefícios de 4 parceiros iniciantes diferentes (exceto montaria), usando 2 por vez (troca livre no início do turno), e permite rolar 2 dados em testes de Percepção.</p>',
    effects: [
      { name: 'Parceiro: Aspecto de Megalokk — Veterano (4 iniciantes, 2× Percepção)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Aspecto de Sszzaas',
    tipo: 'Especial (Veterano — Falso Amigo)',
    page: 32,
    img: ICONS.tormenta,
    tags: ['Aspecto Divino'],
    desc: '<p>Parceiro <strong>veterano</strong> que pode agir como um falso amigo veterano de qualquer tipo (ver <em>Ameaças de Arton</em>, p. 327). Quando usa <em>Mudar Forma</em>, recebe +10 em Enganação.</p>',
    effects: [
      { name: 'Parceiro: Aspecto de Sszzaas — Veterano (Falso Amigo, +10 Enganação)', disabled: true, transfer: true, changes: [{ key: 'system.pericias.enga.outros', mode: 2, value: '10', priority: 20 }] }
    ]
  },
  {
    name: 'Aspecto de Tenebra',
    tipo: 'Familiar / Especial (Veterano — Devoto de Tenebra)',
    page: 33,
    img: ICONS.trevas,
    tags: ['Aspecto Divino', 'Familiar'],
    desc: '<p>Parceiro <strong>veterano</strong> exclusivo para devotos de Tenebra. Atua como familiar gato e permite lançar <em>Escuridão</em> e <em>Toque Vampírico</em> (se já conhecer, custo –1 PM cumulativo).</p>',
    effects: [
      { name: 'Parceiro: Aspecto de Tenebra — Familiar / Veterano (Escuridão, Toque Vampírico)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Aspecto de Thwor',
    tipo: 'Especial (Veterano — Devoto de Thwor)',
    page: 34,
    img: ICONS.combate,
    tags: ['Aspecto Divino'],
    desc: '<p>Parceiro <strong>veterano</strong> exclusivo para devotos de Thwor. Fornece <strong>+2 na Defesa</strong> e em testes para empurrar; em ataques corpo a corpo, pode gastar 1 PM para causar +1d12 de impacto e empurrar (livre).</p>',
    effects: [{
      name: 'Aspecto de Thwor (+2 Defesa)',
      changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2', priority: 20 }]
    }]
  },
  {
    name: 'Canifado',
    tipo: 'Especial (vigilante) ou Familiar',
    page: 39,
    img: ICONS.natureza,
    tags: ['Familiar'],
    desc: '<p><strong>Familiar:</strong> permite lançar <em>Leque Cromático</em> (–1 PM se aprender novamente).</p><p><strong>Parceiro especial (vigilante):</strong></p><ul><li><strong>Iniciante:</strong> +2 em Percepção e Sobrevivência.</li><li><strong>Veterano:</strong> pode lançar <em>Leque Cromático</em> (Car).</li><li><strong>Mestre:</strong> 1×/rodada, aumenta alcance de habilidade de toque em aliado para curto.</li></ul>',
    effects: [{
      name: 'Canifado (+2 Percepção/Sobrevivência)',
      changes: [
        { key: 'system.pericias.perc.outros', mode: 2, value: '2', priority: 20 },
        { key: 'system.pericias.sobr.outros', mode: 2, value: '2', priority: 20 }
      ]
    }]
  },
  {
    name: 'Cão Engenhoca',
    tipo: 'Engenhômato',
    page: 68,
    img: ICONS.destino,
    tags: ['Engenhômato'],
    desc: '<p>Parceiro <strong>engenhômato</strong> (requer poder <em>Autômato</em>). Conta como uma engenhoca de <em>Arma Espiritual</em> e fornece <strong>+1 em testes de ataque corpo a corpo</strong>.</p>',
    effects: [
      { name: 'Parceiro: Cão Engenhoca (Arma Espiritual, +1 ataque corpo a corpo)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Chacal',
    tipo: 'Montaria (Pequeno)',
    page: 47,
    img: ICONS.natureza,
    tags: ['Montaria', 'Errata'],
    desc: '<p>Parceiro <strong>montaria (Pequeno)</strong> (<em>Errata p. 190</em>).</p><ul><li><strong>Iniciante:</strong> deslocamento muda para 12m e recebe uma ação de movimento extra por turno (apenas deslocar).</li><li><strong>Veterano:</strong> como acima, mais +2 em Furtividade e +1d6 em dano corpo a corpo (1×/rodada).</li><li><strong>Mestre:</strong> como acima, mais 1×/rodada ao acertar corpo a corpo pode usar <em>Derrubar</em> (livre).</li></ul>',
    effects: [
      { name: 'Parceiro: Chacal — Iniciante (12m, ação mov extra)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }] },
      { name: 'Parceiro: Chacal — Veterano (+2 Furtividade, +1d6 dano)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }, { key: 'system.pericias.furt.outros', mode: 2, value: '2', priority: 20 }] },
      { name: 'Parceiro: Chacal — Mestre (Derrubar livre 1×/rodada)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }, { key: 'system.pericias.furt.outros', mode: 2, value: '2', priority: 20 }] }
    ]
  },
  {
    name: 'Corcel das Trevas',
    tipo: 'Montaria (Grande — Devoto de Tenebra)',
    page: 51,
    img: ICONS.trevas,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Grande)</strong> exclusivo para devotos de Tenebra.</p><ul><li><strong>Iniciante:</strong> deslocamento muda para 12m e recebe uma ação de movimento extra por turno (apenas deslocar).</li><li><strong>Veterano:</strong> deslocamento muda para voo 15m e +1d6 de dano de frio (1×/rodada).</li><li><strong>Mestre:</strong> recebe redução de frio 10 e o dano de frio sobe para +1d8.</li></ul>',
    effects: [
      { name: 'Parceiro: Corcel das Trevas — Iniciante (12m, ação mov extra)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }] },
      { name: 'Parceiro: Corcel das Trevas — Veterano (voo 15m, +1d6 frio)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.fly.base', mode: 5, value: '15', priority: 20 }] },
      { name: 'Parceiro: Corcel das Trevas — Mestre (RD frio 10, +1d8 frio)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.fly.base', mode: 5, value: '15', priority: 20 }, { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '10', priority: 20 }] }
    ]
  },
  {
    name: 'Coruja Engenhoca',
    tipo: 'Engenhômato',
    page: 67,
    img: ICONS.destino,
    tags: ['Engenhômato'],
    desc: '<p>Parceiro <strong>engenhômato</strong> (requer poder <em>Autômato</em>). Conta como engenhoca de <em>Orientação</em> e fornece <strong>+2</strong> em uma perícia originalmente baseada em Sabedoria.</p>',
    effects: [
      { name: 'Parceiro: Coruja Engenhoca (Orientação, +2 perícia Sab)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Coruja-Gigante',
    tipo: 'Montaria (Grande)',
    page: 51,
    img: ICONS.natureza,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Grande)</strong>.</p><ul><li><strong>Iniciante:</strong> resistência a magia +2 e +2 em Intuição (jovem demais para montar).</li><li><strong>Veterano:</strong> pode ser montada, mudando deslocamento para 9m (voo 12m).</li><li><strong>Mestre:</strong> voo 15m, resistência a magia +5 e +5 em Intuição.</li></ul>',
    effects: [
      {
        name: 'Coruja-Gigante (+2 Intuição)',
        changes: [{ key: 'system.pericias.intu.outros', mode: 2, value: '2', priority: 20 }]
      },
      {
        name: 'Coruja-Gigante (RM +2 — situacional)',
        disabled: true,
        changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2', priority: 20 }]
      }
    ]
  },
  {
    name: 'Golfinho',
    tipo: 'Especial (combatente)',
    page: 87,
    img: ICONS.natureza,
    tags: ['Combate'],
    desc: '<p>Parceiro <strong>especial (combatente)</strong>.</p><ul><li><strong>Iniciante:</strong> 1×/rodada, recebe +1d8 em uma rolagem de dano corpo a corpo.</li><li><strong>Veterano:</strong> pode usar <em>Ímpeto</em> (ou deslocamento +9m se já possuir).</li><li><strong>Mestre:</strong> 1×/rodada, gasta 1 PM para emitir um raio sônico em criatura em alcance curto.</li></ul>',
    effects: [
      { name: 'Parceiro: Golfinho — Iniciante (+1d8 dano corpo a corpo)', disabled: true, transfer: true, changes: [] },
      { name: 'Parceiro: Golfinho — Veterano (Ímpeto / +9m)', disabled: true, transfer: true, changes: [] },
      { name: 'Parceiro: Golfinho — Mestre (1 PM: raio sônico)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Grifilho',
    tipo: 'Especial (perseguidor) ou Familiar',
    page: 88,
    img: ICONS.natureza,
    tags: ['Familiar'],
    desc: '<p><strong>Familiar:</strong> permite gastar 1 PM ao lançar magia de alcance toque para +2 na CD.</p><p><strong>Parceiro especial (perseguidor):</strong></p><ul><li><strong>Iniciante:</strong> +2 em Furtividade e Percepção.</li><li><strong>Veterano:</strong> pode usar <em>Esquiva</em> (+1 bônus se já possuir).</li><li><strong>Mestre:</strong> em investidas, causa +3d4 pontos de dano.</li></ul>',
    effects: [{
      name: 'Grifilho (+2 Furtividade/Percepção)',
      changes: [
        { key: 'system.pericias.furt.outros', mode: 2, value: '2', priority: 20 },
        { key: 'system.pericias.perc.outros', mode: 2, value: '2', priority: 20 }
      ]
    }]
  },
  {
    name: 'Grifo Celestial',
    tipo: 'Montaria (Enorme — Devoto de Allihanna)',
    page: 89,
    img: ICONS.luz,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Enorme)</strong> exclusivo para devotos de Allihanna.</p><ul><li><strong>Iniciante:</strong> deslocamento muda para 12m (terrestre e voo).</li><li><strong>Veterano:</strong> recebe ação de movimento extra por turno (deslocar) e +1d6 em dano corpo a corpo (1×/rodada).</li><li><strong>Mestre:</strong> deslocamento (terrestre e voo) muda para 18m e dano adicional sobe para +2d6.</li></ul>',
    effects: [
      { name: 'Parceiro: Grifo Celestial — Iniciante (12m / voo 12m)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }, { key: 'system.attributes.movement.fly.base', mode: 5, value: '12', priority: 20 }] },
      { name: 'Parceiro: Grifo Celestial — Veterano (ação mov extra, +1d6 dano)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }, { key: 'system.attributes.movement.fly.base', mode: 5, value: '12', priority: 20 }] },
      { name: 'Parceiro: Grifo Celestial — Mestre (18m / voo 18m, +2d6 dano)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '18', priority: 20 }, { key: 'system.attributes.movement.fly.base', mode: 5, value: '18', priority: 20 }] }
    ]
  },
  {
    name: 'Hipogrifo',
    tipo: 'Montaria (Grande)',
    page: 94,
    img: ICONS.natureza,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Grande)</strong>.</p><ul><li><strong>Iniciante:</strong> +1 em Iniciativa, Reflexos e Defesa (filhote, não pode montar).</li><li><strong>Veterano:</strong> pode ser montado, mudando deslocamento para voo 18m.</li><li><strong>Mestre:</strong> como acima, mais uma ação de movimento extra por turno (apenas deslocar).</li></ul>',
    effects: [{
      name: 'Hipogrifo (+1 Inic/Refl/Def)',
      changes: [
        { key: 'system.pericias.inic.outros', mode: 2, value: '1', priority: 20 },
        { key: 'system.pericias.refl.outros', mode: 2, value: '1', priority: 20 },
        { key: 'system.attributes.defesa.outros', mode: 2, value: '1', priority: 20 }
      ]
    }]
  },
  {
    name: 'Hipogrifo de Nimb',
    tipo: 'Montaria (Grande — Especial)',
    page: 95,
    img: ICONS.magia,
    tags: ['Montaria'],
    desc: '<p>Parceiro <strong>montaria (Grande)</strong> que escolhe quem pode montá-lo. Muda deslocamento para 18m (voo 36m), concede ação de movimento extra (apenas deslocar) e permite lançar <em>Sussurros Insanos</em> (–1 PM se já conhecer).</p>',
    effects: [
      { name: 'Parceiro: Hipogrifo de Nimb (18m / voo 36m, Sussurros Insanos)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '18', priority: 20 }, { key: 'system.attributes.movement.fly.base', mode: 5, value: '36', priority: 20 }] }
    ]
  },
  {
    name: 'Lagarto-Elétrico',
    tipo: 'Especial (destruidor) ou Familiar',
    page: 100,
    img: ICONS.magia,
    tags: ['Familiar'],
    desc: '<p><strong>Familiar:</strong> fornece +1 PM para aprimoramentos ao lançar magias de eletricidade.</p><p><strong>Parceiro especial (destruidor):</strong></p><ul><li><strong>Iniciante:</strong> 1×/rodada, gaste 1 PM para causar 2d6 de eletricidade em alcance curto.</li><li><strong>Veterano:</strong> pode lançar <em>Toque Chocante</em> (–1 PM se já conhecer).</li><li><strong>Mestre:</strong> recebe redução de eletricidade 20.</li></ul>',
    effects: [
      { name: 'Parceiro: Lagarto-Elétrico — Iniciante (1 PM: 2d6 eletricidade)', disabled: true, transfer: true, changes: [] },
      { name: 'Parceiro: Lagarto-Elétrico — Veterano (Toque Chocante)', disabled: true, transfer: true, changes: [] },
      { name: 'Parceiro: Lagarto-Elétrico — Mestre (RD eletricidade 20)', disabled: true, transfer: true, changes: [{ key: 'system.tracos.resistencias.eletricidade.bonus', mode: 2, value: '20', priority: 20 }] }
    ]
  },
  {
    name: 'Texugo',
    tipo: 'Especial (combatente)',
    page: 156,
    img: ICONS.combate,
    tags: ['Combate'],
    desc: '<p>Parceiro <strong>especial (combatente)</strong>.</p><ul><li><strong>Iniciante:</strong> 1×/rodada, +1d4 em um teste de ataque corpo a corpo.</li><li><strong>Veterano:</strong> margem de ameaça corpo a corpo aumenta em +1.</li><li><strong>Mestre:</strong> quando sofre dano, recebe +2 em ataques e dano até o fim do próximo turno.</li></ul>',
    effects: [
      { name: 'Parceiro: Texugo — Iniciante (+1d4 ataque 1×/rodada)', disabled: true, transfer: true, changes: [] },
      { name: 'Parceiro: Texugo — Veterano (+1 margem de ameaça)', disabled: true, transfer: true, changes: [] },
      { name: 'Parceiro: Texugo — Mestre (+2 ataque/dano ao sofrer dano)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Urso Engenhoca',
    tipo: 'Engenhômato / Montaria (Grande)',
    page: 68,
    img: ICONS.destino,
    tags: ['Engenhômato', 'Montaria'],
    desc: '<p>Parceiro <strong>engenhômato</strong> (requer poder <em>Autômato</em>). Conta como engenhoca de <em>Salto Dimensional</em> e como <strong>montaria (Grande)</strong> que muda seu deslocamento para 12m.</p>',
    effects: [
      { name: 'Parceiro: Urso Engenhoca (Salto Dimensional, 12m)', disabled: true, transfer: true, changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }] }
    ]
  },
  {
    name: 'Vestígio da Encruzilhada',
    tipo: 'Familiar',
    page: 167,
    img: ICONS.magia,
    tags: ['Familiar'],
    desc: '<p><strong>Familiar:</strong> reduz em <strong>–1 PM</strong> o custo de habilidades que permitem rolar dois dados e usar o melhor resultado (como <em>Orientação</em>).</p>',
    effects: [
      { name: 'Parceiro: Vestígio da Encruzilhada (–1 PM vantagem em rolagens)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Vestígio da Transformação',
    tipo: 'Familiar',
    page: 167,
    img: ICONS.magia,
    tags: ['Familiar'],
    desc: '<p><strong>Familiar:</strong> reduz em <strong>–1 PM</strong> o custo de habilidades com efeitos de metamorfose (como <em>Forma Selvagem</em> ou <em>Metamorfose</em>).</p>',
    effects: [
      { name: 'Parceiro: Vestígio da Transformação (–1 PM metamorfose)', disabled: true, transfer: true, changes: [] }
    ]
  },
  {
    name: 'Vestígio do Limiar',
    tipo: 'Familiar',
    page: 167,
    img: ICONS.magia,
    tags: ['Familiar'],
    desc: '<p><strong>Familiar:</strong> quando uma habilidade causar ao menos dois tipos de dano, aumenta o dano de dois desses tipos em <strong>+2 pontos cada</strong>.</p>',
    effects: [
      { name: 'Parceiro: Vestígio do Limiar (+2 em dois tipos de dano)', disabled: true, transfer: true, changes: [] }
    ]
  }
];

const FONTES_DE_PODER = [
  {
    name: 'Engenhoca Alimentadora',
    desc: '<p>Aparato mecânico imóvel (Defesa e resistências = chefe –10, 25/100/250/400 PV, RD 0/5/10/20, imunidade a psíquico e veneno). Ação completa: <strong>Ladinagem</strong> ou <strong>Ofício (engenhoqueiro)</strong> contra CD do patamar (15/25/30/35) causa perda de PV igual ao teste.</p>'
  },
  {
    name: 'Fluxo Divino',
    desc: '<p>Concentração de poder divino. Exige <strong>3 sucessos</strong> em <strong>Religião</strong> ou <strong>Vontade</strong> (ação completa; devotos têm +5 ou –5 conforme a divindade). <em>Canalizar Energia</em> (1/2/4/5 PM) garante 1 sucesso automático por cena.</p>'
  },
  {
    name: 'Fúria dos Ermos',
    desc: '<p>Inúmeras criaturas naturais sustentam o chefe. Exige <strong>3 sucessos</strong> em <strong>Adestramento</strong> ou <strong>Sobrevivência</strong> (ação completa; <em>Empatia Selvagem</em> dá +5).</p>'
  },
  {
    name: 'Labirinto da Mente',
    desc: '<p>Efeito psíquico (usado por <em>Ankhenaten como Chefe Final</em>). Exige <strong>3 sucessos</strong> em <strong>Diplomacia</strong> ou <strong>Intuição</strong> (ação completa). Alternativamente, cada condição mental ou de medo distinta aplicada conta como 1 sucesso.</p>'
  },
  {
    name: 'Ruptura Planar',
    desc: '<p>Fenda ligada a outro plano. Exige <strong>3 sucessos</strong> em <strong>Conhecimento</strong> ou <strong>Misticismo</strong> (ação completa). <em>Tranca Arcana, Dissipar Magia, Selo de Mana, Campo Antimagia</em> ou <em>Buraco Negro</em> somam seu custo básico em PM ao teste.</p>'
  },
  {
    name: 'Vítimas Inconscientes',
    desc: '<p>Fonte alimentada por seres inconscientes. Exige <strong>3 sucessos</strong> em <strong>Cura</strong> ou <strong>Investigação</strong> (ação completa). Curar 10/30/60/100 PV (ou causar 5/15/30/50 de dano às vítimas, com consequências) conta como 1 sucesso.</p>'
  }
];

const EMANACOES = [
  {
    name: 'Campo Repulsor',
    desc: '<p><strong>Benefícios:</strong> +5 Defesa, <em>Campo de Força</em> livre 1×/rodada (limite ND), ataques à distância sofrem –5 e metade do dano, avançar usa metade do deslocamento.</p><ul><li><strong>Estágio 1:</strong> 1d6/2d6/3d6/5d6 de dano e lento (Fort reduz/evita).</li><li><strong>Estágio 2:</strong> estendido Atletismo/Fortitude (3 sucessos); falha causa 1d4/2d4/3d4/5d4; falha total –2 em testes (teletransporte = 1 sucesso).</li><li><strong>Estágio 3:</strong> dois testes distintos (Acro/Atle/Fort/Refl); cada falha causa 1d6/2d6/3d6/5d6 e faz perder 1 item empunhado/vestido até o fim da cena.</li></ul>'
  },
  {
    name: 'Profanação Mefítica',
    desc: '<p><strong>Benefícios:</strong> imunidade a trevas e veneno; dano do chefe ou falha em resistência impõe –1 cumulativo em todos os testes.</p><ul><li><strong>Estágio 1:</strong> perde 1d4/2d4/3d4/5d4 PV e fica enjoado (Fort reduz/evita).</li><li><strong>Estágio 2:</strong> estendido Religião/Vontade (3 sucessos); falha reduz PV máx em 1/2/5/10 (maldição; <em>Consagrar/Purificação</em> = 1 sucesso).</li><li><strong>Estágio 3:</strong> três testes (Fort/Religião); falhas causam fraco / debilitado / debilitado e vulnerável (doença).</li></ul>'
  },
  {
    name: 'Tempestade Energética',
    desc: '<p><strong>Benefícios:</strong> inimigos sofrem –5 em Percepção, concentração e ataques à distância; 1×/rodada ação livre causa 3d6/6d6/9d6/12d6 (Refl metade). <em>Resistência a Energia</em> dá +5 nos estágios.</p><ul><li><strong>Estágio 1:</strong> resistência escolhida ou vulnerável (remove imunidade).</li><li><strong>Estágio 2:</strong> estendido Acrobacia/Atletismo/resistência (5 sucessos); falha 1d6/2d6/3d6/5d6.</li><li><strong>Estágio 3:</strong> três testes da resistência; 2+ falhas deixam enredado e –5 contra o elemento.</li></ul>'
  },
  {
    name: 'Vórtice de Mana',
    desc: '<p><strong>Benefícios:</strong> custo em PM do chefe reduzido em –1; no início de cada turno do chefe, cada personagem perde 1d4/1d4/2d4/2d4 PM (cada 4 recupera 10 PV do chefe).</p><ul><li><strong>Estágio 1:</strong> estendido Misticismo/Vontade (3 sucessos); cada falha perde 1/2/3/5 PM.</li><li><strong>Estágio 2:</strong> teste de Misticismo/Vontade ou fica alquebrado.</li><li><strong>Estágio 3:</strong> três testes de Misticismo/Vontade; 2+ falhas fazem gastar/perder PM também perder o mesmo valor em PV.</li></ul>'
  }
];

const PARTES_MODULARES = [
  ['Aparato Sensorial', '+5 Percepção e Percepção às Cegas (médio); <em>Antecipar Ameaça</em> (Mov, +5 Def/resistência vs alvo); <em>Travar Mira</em> (Padrão, vantagem de ataque e desvantagem de resistência do alvo).'],
  ['Asas', 'Deslocamento de voo = dobro ou 15m; <em>Bater Asas</em> (Padrão, <em>Sopro das Uivantes</em> em cone 9m, Recarga padrão); <em>Investida Alada</em> (Comp, +1d8/+2d6/+2d8/+2d12).'],
  ['Blindagem Reforçada', 'Esta parte recebe +5 Defesa, +5 resistências, +5 RD e o dobro dos PV de uma parte normal, mas não fornece turno extra ao chefe.'],
  ['Braço Adicional', 'Pode ser escolhida até 2×. Empunha item de uma mão adicional; concede <em>Ataque Extra</em> (Padrão) e <em>Manipular Item</em> (Mov).'],
  ['Conjunto Propulsor', 'Ignora terreno difícil e +6m em todos os deslocamentos; <em>Atropelamento</em> (Comp, 2d6/2d8/3d10/4d12 e caído, Refl metade); <em>Investida Agressiva</em> (+2d8/+2d10/+2d12/+4d12).'],
  ['Disparador Acoplado', 'Rola 2 dados em ataques à distância; <em>Acumular Munição</em> (+2 dados); <em>Disparo Explosivo</em> (Comp, esfera 6m, 2d6/4d6/6d6/10d6, Recarga mov); <em>Disparo Unificado</em> (Padrão, 2d8/4d8/6d8/10d8 e caído).'],
  ['Emaranhado Tentacular', 'Raio de 9m é terreno difícil; <em>Agarrar Aprimorado</em> (Mov, alcance curto, 1 alvo/patamar); <em>Arremesso Tentacular</em> (Padrão, 1d6×1,5m e caído).'],
  ['Escudo Mental', '+5 Vontade e imunidade a efeitos mentais/psíquico; <em>Erguer Defesas</em> (Reação, 2d20 em Vontade, sucesso gera carga psíquica); <em>Rajada Mental</em> (Padrão, <em>Adaga Mental</em> +2d6/carga, Recarga mov).'],
  ['Gerador de Aura', 'Aura de 9m concede camuflagem leve (chefe ignora); <em>Pulso Agressivo</em> (Padrão, 2d6/4d6/6d6/10d6 em inimigos na aura, Fort/Refl/Von metade).'],
  ['Matriz Regeneradora', 'Rola 2 dados em Fortitude; <em>Curar-se</em> (Padrão, recupera 10/25/50/100 PV de uma parte ativa); <em>Recuperar-se</em> (Mov, refaz teste contra condição).'],
  ['Oubliette Portátil', '25% de chance de ataque atingir criatura engolida (ou –5 ataque); <em>Engolir</em> (Padrão, 2d6/2d8/4d6/4d12/turno; escape 10/25/50/75 PV, 1 alvo/patamar).'],
  ['Projetor Sonoro', 'Aura 30m deixa inimigos surdos; <em>Pulso Sônico</em> (Padrão, <em>Despedaçar</em>, Recarga mov); <em>Ruptura Sonora</em> (Padrão, perde 1d4/1d6/2d4/2d6 PM, Von metade).']
];

function buildParceirosEChefes() {
  const out = [];

  for (const p of PARCEIROS_A2) {
    out.push(makePowerEntry({
      name: `Parceiro: ${p.name}`,
      subtipo: 'geral',
      page: p.page,
      img: p.img,
      tags: ['Parceiro', 'Tabela A-2', ...(p.tags || [])],
      folderPath: ['Parceiros (Tabela A-2)'],
      description: p.desc,
      effects: p.effects || []
    }));
  }

  for (const f of FONTES_DE_PODER) {
    out.push(makePowerEntry({
      name: `Fonte de Poder: ${f.name}`,
      subtipo: 'geral',
      page: 176,
      img: ICONS.magia,
      execucao: 'full',
      tags: ['Chefe Final', 'Mestre da Fonte'],
      folderPath: ['Chefes Finais', 'Fontes de Poder'],
      description: f.desc
    }));
  }

  for (const e of EMANACOES) {
    out.push(makePowerEntry({
      name: `Emanação: ${e.name}`,
      subtipo: 'geral',
      page: 177,
      img: ICONS.tormenta,
      execucao: 'free',
      tags: ['Chefe Final', 'Mestre da Fonte'],
      folderPath: ['Chefes Finais', 'Emanações'],
      description: e.desc
    }));
  }

  for (const [nm, desc] of PARTES_MODULARES) {
    const exec = /Padrão/.test(desc) ? 'action' : (/Mov\)/.test(desc) ? 'move' : (/Reação/.test(desc) ? 'reaction' : (/Comp/.test(desc) ? 'full' : 'passive')));
    out.push(makePowerEntry({
      name: `Parte Modular: ${nm}`,
      subtipo: 'geral',
      page: 180,
      img: ICONS.combate,
      execucao: exec,
      tags: ['Chefe Final', 'Vilão Modular'],
      folderPath: ['Chefes Finais', 'Vilão Modular'],
      description: `<p>${desc}</p>`
    }));
  }

  return out;
}

module.exports = { buildParceirosEChefes, PARCEIROS_A2, FONTES_DE_PODER, EMANACOES, PARTES_MODULARES };
