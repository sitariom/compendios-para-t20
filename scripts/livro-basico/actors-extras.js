#!/usr/bin/env node
/**
 * Atores Extras de PUB-LIVRO-BASICO (Tormenta 20 — Livro Básico JdA)
 *
 * Contém 36 atores:
 *  - 3 Trolls Variantes (type: 'npc', PDF p. 315 / impressa p. 309)
 *  - 23 Armadilhas (type: 'hazard', PDF pp. 323–324 / impressas pp. 317–318)
 *  - 10 Perigos Simples / Ambientais (type: 'hazard', PDF pp. 323–325 / impressas pp. 317–319)
 */

const {
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildCanonicalBiography
} = require('./helpers');

const fonte = (p) => `${FONTE_LABEL}, p. ${p}`;

const AI = (file) => safeIcon(`systems/tormenta20/icons/ameacas/${file}`, ICONS.svgSkills);
const PA = (file) => safeIcon(`systems/tormenta20/icons/poderes/ameacas/${file}`, ICONS.combate);
const SP = (file) => safeIcon(`systems/tormenta20/icons/magias/${file}`, ICONS.svgPotion);
const EQ = (file) => safeIcon(`systems/tormenta20/icons/itens/equipamentos/${file}`, ICONS.combate);
const GE = (file) => safeIcon(`systems/tormenta20/icons/itens/gerais/${file}`, ICONS.svgSkills);

function bio(nome, citacao, observador, descricao, page, citacaoAutor = nome) {
  return buildCanonicalBiography({
    nome,
    citacao,
    citacaoAutor,
    observador: String(observador || '').replace(/\s*—\s*/g, ', '),
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao,
    fonte: fonte(page)
  });
}

function simpleHazard(opts) {
  const entry = buildHazardActor({ ...opts, nd: '1' });
  entry.actorDoc.system.attributes.nd = '';
  return entry;
}

function trollBaseAttacks() {
  return [
    buildWeaponAttack({
      name: 'Mordida',
      img: PA('mordida.webp'),
      dano: '1d8+6',
      tipoDano: 'perfuracao',
      periciaAtaque: 'luta',
      description: '<p>Dentes irregulares e sujos de seiva verde.</p>',
      flavorPhrase: 'Hoje tem ensopado de aventureiro!',
      flavorAction: 'O troll avança com a bocarra aberta tentando arrancar um pedaço.'
    }),
    buildWeaponAttack({
      name: 'Garra',
      img: PA('garras.webp'),
      dano: '1d6+6',
      tipoDano: 'corte',
      ataques: 2,
      periciaAtaque: 'luta',
      description: '<p>Dois ataques de garra; acertar ambos no mesmo alvo ativa Dilacerar.</p>',
      flavorPhrase: 'Unhas grossas como raízes afiadas rasgam o couro.',
      flavorAction: 'Os braços longos varrem o alvo em dupla investida.'
    }),
    buildSpecialPower({
      name: 'Dilacerar',
      img: PA('dilacerar.webp'),
      execucao: 'passive',
      description: '<p>Se o troll acerta os dois ataques de garra em uma mesma criatura na mesma rodada, causa mais 2d6+6 pontos de dano.</p>',
      flavorPhrase: 'As garras prendem nos ombros e puxam em sentidos opostos.',
      flavorAction: 'Causa 2d6+6 de dano extra ao acertar ambas as garras.'
    })
  ];
}

function buildActorsExtras() {
  return [
    // =========================================================================
    // TROLLS VARIANTES (PDF p. 315 | impressa p. 309) — 3 NPCs
    // =========================================================================
    buildNpcActor({
      name: 'Troll Ghillanin',
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Troll',
      tamanho: 'gra',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'cura acelerada 15/ácido ou fogo',
      img: AI('troll-subterraneo.png'),
      tokenTexture: T('2mtt/troll2.png'),
      atributos: { for: 6, des: 2, con: 6, int: -2, sab: -1, car: -2 },
      attributes: { pv: { value: 165, max: 165 }, pm: { value: 0, max: 0 }, defesa: { value: 25 } },
      pericias: { inic: 4, perc: 3, fort: 14, refl: 10, vont: 6, luta: 17 },
      ataquescac: 'Mordida +17 (1d8+6) e duas garras +17 (1d6+6)',
      biography: bio(
        'Troll Ghillanin',
        'Pedra não sangra, anão — pedra esmaga!',
        'No escuro de Doherimm, uma parede que respira quase sempre é um ghillanin. Traga uma lâmpada forte ou uma tocha bem acesa: a luz é o que faz essas feras pararem de se costurar sozinhas.',
        'é uma variante subterrânea dos trolls comuns, reconhecível pela pele cinzenta de textura rochosa capaz de aparar golpes que atravessariam um troll da superfície. Empregados em massa pelos finntrolls, vastas hordas de ghillanin marcharam contra o reino anão de Doherimm durante o Chamado às Armas, combinando força brutal, regeneração feroz e sensibilidade à luz solar.',
        309
      ),
      items: [
        ...trollBaseAttacks(),
        buildSpecialPower({
          name: 'Cura Acelerada 15/ácido ou fogo',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O troll ghillanin recupera 15 PV por rodada. Apenas dano causado por fogo ou ácido impede sua regeneração. Esta habilidade também não funciona quando o ghillanin está exposto à luz do sol ou similar.</p>',
          flavorPhrase: 'Fendas de rocha e seiva cinzenta se fecham num estalo seco.',
          flavorAction: 'Regeneração subterrânea implacável que exige ácido, fogo ou luz solar para ser interrompida.'
        }),
        buildSpecialPower({
          name: 'Pele Dura',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O ghillanin possui pele cinzenta com textura de rocha, conferindo Defesa 25 (já contabilizada na ficha).</p>',
          flavorPhrase: 'A lâmina faisca como se tivesse atingido um paredão de granito.',
          flavorAction: 'A couraça mineralizada do troll eleva sua Defesa para 25.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PA('sensibilidade-luz.webp'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o ghillanin fica ofuscado e sua cura acelerada não funciona.</p>',
          flavorPhrase: 'Arrrgh! Esse clarão rasga os olhos!',
          flavorAction: 'A exposição solar ofusca o troll subterrâneo e suspende sua cura acelerada.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Troll Glacioll',
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Troll',
      tamanho: 'gra',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'cura acelerada 15/ácido ou fogo, imunidade a frio, vulnerabilidade a fogo',
      resistencias: { imunidadesDano: ['frio'], vulnerabilidadesDano: ['fogo'] },
      img: AI('troll-do-gelo.png'),
      tokenTexture: T('2mtt/icetroll.png'),
      atributos: { for: 6, des: 2, con: 6, int: -2, sab: -1, car: -2 },
      attributes: { pv: { value: 165, max: 165 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
      pericias: { inic: 4, perc: 3, fort: 14, refl: 10, vont: 6, luta: 17 },
      ataquescac: 'Mordida +17 (1d8+6) e duas garras +17 (1d6+6)',
      biography: bio(
        'Troll Glacioll',
        'Jogue mais gelo em mim... eu adoro crescer!',
        'Um mago novato da nossa expedição lançou um Raio Polar nele nas Uivantes. Nunca vi uma criatura ficar tão feliz — e tão enorme — em cinco segundos. Use fogo, pelo amor de Valkaria!',
        'é uma variante glacial dos trolls encontrada nas Montanhas Uivantes e em outras regiões geladas de Arton. De pele azulada recoberta por geada eterna, não apenas ignora completamente ataques de frio como absorve essa energia para se fortalecer e crescer em combate. Em compensação, chamas devoram sua carne congelada com ferocidade dobrada.',
        309
      ),
      items: [
        ...trollBaseAttacks(),
        buildSpecialPower({
          name: 'Cura Acelerada 15/ácido ou fogo',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O troll glacioll recupera 15 PV por rodada. Apenas dano causado por fogo ou ácido impede sua regeneração.</p>',
          flavorPhrase: 'Cristais de geada costuram os cortes em instantes.',
          flavorAction: 'Regeneração implacável que exige fogo ou ácido para ser detida.'
        }),
        buildSpecialPower({
          name: 'Absorver Frio',
          img: SP('erupcao-glacial.webp'),
          execucao: 'passive',
          description: '<p>O glacioll é imune a frio. Quando sofre dano de frio, em vez disso recebe uma quantidade de PV temporários igual ao dano que sofreria. Para cada 10 PV temporários recebidos desta forma, o troll glacioll recebe +1 em testes de ataque e rolagens de dano até o fim da cena.</p>',
          flavorPhrase: 'O vento congelante estala nos ombros dele e o faz inchar de vigor!',
          flavorAction: 'Converte dano de frio em PV temporários e acumula +1 em ataque e dano a cada 10 PV temporários recebidos.'
        }),
        buildSpecialPower({
          name: 'Vulnerabilidade a Fogo',
          img: PA('vulnerabilidade.webp'),
          execucao: 'passive',
          description: '<p>O glacioll sofre +50% de dano de fogo.</p>',
          flavorPhrase: 'O vapor sobe aos gritos quando a chama lambe o couro azulado.',
          flavorAction: 'O troll do gelo sofre metade a mais de todo dano de fogo recebido.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Troll Vrakoll',
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Troll',
      tamanho: 'gra',
      deslocamento: '9m (6q), natação 9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'cura acelerada 15/ácido ou fogo',
      img: AI('troll-aquatico.png'),
      tokenTexture: T('2mtt/mosstroll.png'),
      atributos: { for: 6, des: 2, con: 6, int: -2, sab: -1, car: -2 },
      attributes: { pv: { value: 165, max: 165 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
      pericias: { inic: 4, perc: 3, fort: 14, refl: 10, vont: 6, luta: 17 },
      ataquescac: 'Mordida +17 (1d8+6) e duas garras +17 (1d6+6)',
      biography: bio(
        'Troll Vrakoll',
        'Embaixo d\'água, o seu fogo não acende.',
        'Pescadores do Mar Negro juram que eles arrastam barcaças inteiras pela quilha. Em terra firme até tropeçam nas próprias patas, mas tente matar um troll regenerativo no fundo de um rio!',
        'é uma variante aquática dos trolls, encontrada tanto em rios e lagos de água doce quanto nas profundezas salgadas. Capaz de respirar e nadar com desenvoltura sob a superfície, torna-se um predador praticamente invencível em seu elemento, já que fogo e ácido raramente funcionam bem debaixo d\'água. Em terra firme, porém, sua anatomia desajeitada o deixa em desvantagem.',
        309
      ),
      items: [
        ...trollBaseAttacks(),
        buildSpecialPower({
          name: 'Cura Acelerada 15/ácido ou fogo',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O troll vrakoll recupera 15 PV por rodada. Apenas dano causado por fogo ou ácido impede sua regeneração.</p>',
          flavorPhrase: 'A carne encharcada se fecha antes mesmo de o sangue turvar a água.',
          flavorAction: 'Regeneração implacável que exige fogo ou ácido para ser detida.'
        }),
        buildSpecialPower({
          name: 'Aquático',
          img: SP('controlar-agua.webp'),
          execucao: 'passive',
          description: '<p>O vrakoll possui deslocamento de natação 9m e pode respirar debaixo d\'água. Entretanto, sofre –2 em testes de ataque em terra firme.</p>',
          flavorPhrase: 'Splash! Ele desliza pelas correntes como uma sombra esfomeada.',
          flavorAction: 'Move-se livremente e respira sob a água, mas sofre –2 em ataques quando luta em terra firme.'
        })
      ]
    }),

    // =========================================================================
    // ARMADILHAS (PDF pp. 323–324 | impressas pp. 317–318) — 23 HAZARDS
    // =========================================================================
    // --- Página 323 / impressa 317 (12 armadilhas) ---
    buildHazardActor({
      name: 'Agulha Envenenada',
      nd: '1/4',
      img: GE('veneno.webp'),
      tokenTexture: T('2mtt/koboldtraptinker1.png'),
      goal: `<p>Ferir e envenenar quem acionar o mecanismo (como uma fechadura ou baú). <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>1 ponto de dano de perfuração e perde 1d12 PV por veneno; Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Arame Farpado',
      nd: '1/4',
      img: EQ('corrente-de-espinhos.webp'),
      tokenTexture: T('2mtt/pincushiongolem1.png'),
      goal: `<p>Retardar e dilacerar invasores que tentem atravessar a passagem. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Conta como terreno difícil e causa 1d6+2 pontos de dano de corte em quem atravessá-lo.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 10.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Fosso Camuflado',
      nd: '1/4',
      img: SP('area-escorregadia.webp'),
      tokenTexture: T('2mtt/dustgolem1.png'),
      goal: `<p>Derrubar a criatura que pisar na cobertura oculta. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Queda de 3m causa 2d6 pontos de dano de impacto (Atletismo CD 20 para escalar de volta); Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li><li><strong>Escalar de volta:</strong> Atletismo CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Rede',
      nd: '1/4',
      img: EQ('rede.webp'),
      tokenTexture: T('2mtt/swamptrapper1.png'),
      goal: `<p>Imobilizar a criatura que disparar a armadilha. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Criatura fica agarrada (ação completa e Acrobacia CD 20 para escapar); Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li><li><strong>Escapar:</strong> ação completa e Acrobacia CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Virote',
      nd: '1/4',
      img: EQ('virotes.webp'),
      tokenTexture: T('2mtt/clockworkgolem3.png'),
      goal: `<p>Disparar um projétil oculto contra quem acionar o gatilho. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>1d10+2 pontos de dano de perfuração; Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Fosso Profundo',
      nd: '1/2',
      img: SP('buraco-negro.webp'),
      tokenTexture: T('2mtt/claygolem.png'),
      goal: `<p>Derrubar a criatura em uma queda profunda. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Queda de 6m causa 4d6 pontos de dano de impacto (Atletismo CD 20 para escalar de volta); Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li><li><strong>Escalar de volta:</strong> Atletismo CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Lâmina na Parede',
      nd: '1/2',
      img: EQ('espada-longa.webp'),
      tokenTexture: T('2mtt/irongolem.png'),
      goal: `<p>Golpear intrusos com uma lâmina oculta que salta da parede. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>2d6+5 pontos de dano de corte; Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Bloco de Pedra',
      nd: '1',
      img: EQ('pedras.webp'),
      tokenTexture: T('2mtt/bouldergolem.png'),
      goal: `<p>Esmagar quem passar sob o bloco suspenso. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>6d6 pontos de dano de impacto; Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Pêndulo de Teto',
      nd: '1',
      img: EQ('gadanho.webp'),
      tokenTexture: T('2mtt/cubicgolem1.png'),
      goal: `<p>Ceifar invasores com uma lâmina pendular acionada do teto. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>1d12+10 pontos de dano de corte; Reflexos CD 25 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Fosso com Estacas',
      nd: '2',
      img: PA('espinhos.webp'),
      tokenTexture: T('2mtt/thornymoss.png'),
      goal: `<p>Derrubar e empalar a criatura em um fosso guarnecido de estacas. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Queda de 9m causa 6d6 pontos de dano de impacto mais estacas causam 2d4+5 de perfuração (Atletismo CD 20 para escalar de volta); Reflexos CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li><li><strong>Escalar de volta:</strong> Atletismo CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Runa de Proteção',
      nd: '2',
      img: SP('runa-de-protecao.webp'),
      tokenTexture: T('2mtt/curseboundgolem1.png'),
      goal: `<p>Detonar energia mágica sobre intrusos (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>6d6 pontos de dano de fogo (ou ácido, eletricidade, frio, luz ou trevas) em todas as criaturas a até 3m; Reflexos CD 20 reduz à metade (a criatura que ativou não tem direito).</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 25 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    buildHazardActor({
      name: 'Símbolo do Medo',
      nd: '2',
      img: SP('amedrontar.webp'),
      tokenTexture: T('2mtt/nobleghost.png'),
      goal: `<p>Aterrorizar invasores ao revelar o glifo arcano (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Criaturas em alcance curto ficam abaladas até o fim da cena; Vontade CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 25 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    // --- Página 324 / impressa 318 (11 armadilhas) ---
    buildHazardActor({
      name: 'Estátua Executora',
      nd: '3',
      img: EQ('espada-longa.webp'),
      tokenTexture: T('2mtt/statuejadevampire.png'),
      goal: `<p>Desferir dois cortes letais contra quem passar diante da estátua. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>1d12+10 mais 1d12+10 pontos de dano de corte; dois testes de Reflexos CD 25 (cada teste evita um dos danos).</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Gás Venenoso',
      nd: '3',
      img: PA('fumos-toxicos.webp'),
      tokenTexture: T('2mtt/pestilenceelemental1.png'),
      goal: `<p>Liberar vapores tóxicos persistentes no ambiente. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Perde 1d12 PV por veneno por rodada durante 2d4 rodadas; Fortitude CD 20 reduz à metade.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 25.</li></ul>'
    }),

    buildHazardActor({
      name: 'Símbolo do Sono',
      nd: '3',
      img: SP('sono.webp'),
      tokenTexture: T('2mtt/glacialghost.png'),
      goal: `<p>Adormecer invasores ao ativar o símbolo mágico (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Criaturas em alcance curto com 8 níveis ou menos caem inconscientes (como na magia Sono); Vontade CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 25 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    buildHazardActor({
      name: 'Parede Instável',
      nd: '4',
      img: SP('controlar-terra.webp'),
      tokenTexture: T('2mtt/brickgolem1.png'),
      goal: `<p>Desabar uma parede sobre quem perturbar sua estrutura. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>8d6 pontos de dano de impacto num quadrado de 3m de lado; Reflexos CD 25 reduz à metade.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 20.</li><li><strong>Desarmar:</strong> Ladinagem CD 20.</li></ul>'
    }),

    buildHazardActor({
      name: 'Símbolo da Dor',
      nd: '4',
      img: SP('desespero-esmagador.webp'),
      tokenTexture: T('2mtt/bloodcrystalelemental1.png'),
      goal: `<p>Infligir agonia debilitante em quem ativar o glifo (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Criaturas em alcance curto sofrem dores terríveis, que impõem uma penalidade de –5 em todos os testes até o fim da cena; Fortitude CD 25 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 30.</li><li><strong>Desarmar:</strong> Ladinagem CD 30 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    buildHazardActor({
      name: 'Bruma da Insanidade',
      nd: '5',
      img: SP('nevoa.webp'),
      tokenTexture: T('2mtt/vaporelemental1.png'),
      goal: `<p>Envolver a área em névoa alucinógena capaz de enlouquecer vítimas. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Criaturas em um cubo de 6m de lado ficam confusas até o fim da cena; Fortitude CD 20 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 25.</li></ul>'
    }),

    buildHazardActor({
      name: 'Símbolo do Atordoamento',
      nd: '5',
      img: SP('explosao-caleidoscopica.webp'),
      tokenTexture: T('2mtt/ectoplasmghoul1.png'),
      goal: `<p>Paralisar invasores com uma descarga mental mágica (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Criaturas em alcance curto ficam atordoadas por 1d6 rodadas; Fortitude CD 25 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 30.</li><li><strong>Desarmar:</strong> Ladinagem CD 30 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    buildHazardActor({
      name: 'Desabamento do Teto',
      nd: '6',
      img: SP('terremoto.webp'),
      tokenTexture: T('2mtt/rockslidegolem1.png'),
      goal: `<p>Fazer o teto desabar sobre toda a área abaixo do mecanismo. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>15d6 pontos de dano de impacto em todas as criaturas num quadrado de 6m de lado; Reflexos CD 30 reduz à metade.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 25.</li><li><strong>Desarmar:</strong> Ladinagem CD 25.</li></ul>'
    }),

    buildHazardActor({
      name: 'Símbolo da Insanidade',
      nd: '6',
      img: SP('sussurros-insanos.webp'),
      tokenTexture: T('2mtt/skeletonshade1.png'),
      goal: `<p>Estilhaçar permanentemente a mente dos invasores (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Criaturas em alcance curto ficam confusas permanentemente; Vontade CD 25 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 30.</li><li><strong>Desarmar:</strong> Ladinagem CD 30 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    buildHazardActor({
      name: 'Abismo da Morte',
      nd: '8',
      img: SP('buraco-negro.webp'),
      tokenTexture: T('2mtt/stonegolem.png'),
      goal: `<p>Abrir o piso sob os invasores para uma queda mortal sobre estacas. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Um quadrado de 6m de lado no chão se abre para uma queda de 30m sobre estacas, causando 20d6 pontos de dano de impacto e 2d8+10 pontos de dano de perfuração (Atletismo CD 25 para escalar de volta); Reflexos CD 30 evita.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 30.</li><li><strong>Desarmar:</strong> Ladinagem CD 30.</li><li><strong>Escalar de volta:</strong> Atletismo CD 25.</li></ul>'
    }),

    buildHazardActor({
      name: 'Símbolo da Morte',
      nd: '8',
      img: SP('toque-da-morte.webp'),
      tokenTexture: T('2mtt/cathedraldemon1.png'),
      goal: `<p>Exterminar intrusos com energia necromântica letal (armadilha mágica: pode ser anulada com <em>Dissipar Magia</em>). <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p>Criaturas em alcance curto são reduzidas a –1 PV; Fortitude CD 30 reduz para 10d6 pontos de dano de trevas.</p>',
      actions: '<ul><li><strong>Encontrar:</strong> Investigação CD 30.</li><li><strong>Desarmar:</strong> Ladinagem CD 30 (ou <em>Dissipar Magia</em>).</li></ul>'
    }),

    // =========================================================================
    // PERIGOS SIMPLES / AMBIENTAIS (PDF pp. 323–325 | impressas pp. 317–319) — 10 HAZARDS
    // =========================================================================
    simpleHazard({
      name: 'Ácido',
      img: GE('acido.webp'),
      tokenTexture: T('2mtt/crystalslime1.png'),
      goal: `<p>Corroer criaturas expostas ou submersas em ácido. <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Ácidos corrosivos causam 1d6 pontos de dano por rodada de exposição. Imersão total (por exemplo, cair dentro de um poço de ácido) causa 10d6 pontos de dano por rodada e o dano persiste por uma rodada adicional. Por exemplo, se um personagem fica duas rodadas no ácido e depois sai, sofre um total de 30d6 pontos de dano.</p>',
      actions: '<ul><li><strong>Evitar exposição:</strong> sair da área de ácido ou remover substância corrosiva o quanto antes (o dano de imersão persiste por uma rodada após sair).</li></ul>'
    }),

    simpleHazard({
      name: 'Areia Movediça',
      img: SP('controlar-terra.webp'),
      tokenTexture: T('2mtt/sandcastlegolem2.png'),
      goal: `<p>Engolir criaturas ou objetos em pântanos e desertos (geralmente um quadrado com 6m de lado). <em>(Fonte: ${fonte(317)})</em></p>`,
      effects: '<p>Se entrar na área da areia, o personagem fica agarrado. Se passar uma rodada inteira agarrado, submerge e precisa prender a respiração (veja Sufocamento).</p>',
      actions: '<ul><li><strong>Notar antes de entrar:</strong> Sobrevivência CD 25.</li><li><strong>Escapar:</strong> ação completa e Atletismo CD 25. Se estava submersa, fica agarrada. Se estava agarrada, fica livre na margem da areia. Falhar por 5 ou mais deixa a criatura fatigada (se já fatigada, exausta; se já exausta, inconsciente).</li><li><strong>Ajudar aliado:</strong> personagens fora da areia movediça podem ajudar no teste de Atletismo (alcançando galho, vara ou corda).</li></ul>'
    }),

    simpleHazard({
      name: 'Clima, Calor e Frio',
      img: SP('controlar-clima.webp'),
      tokenTexture: T('2mtt/snowglobeelemental1.png'),
      goal: `<p>Expor viajantes e combatentes a temperaturas extremas, precipitações ou ventos violentos. <em>(Fonte: ${fonte(318)}; regras em p. 267)</em></p>`,
      effects: '<p><strong>Calor e Frio:</strong> clima muito quente (acima de 50º C) ou muito frio (abaixo de –10º C) exige Fortitude por dia (CD 15 +1 por teste anterior); falha causa 1d6 pontos de dano de fogo ou frio que só pode ser curado após sair do clima. Em calor ou frio extremos (acima de 60º C ou abaixo de –20º C), o teste é feito por minuto. <strong>Neblina:</strong> fornece camuflagem leve (espessa: leve a 1,5m e total acima de 1,5m). <strong>Precipitações:</strong> Chuva (–5 Percepção e vento forte); Granizo (como chuva + 1 dano de impacto/rodada); Neve (como chuva + terreno difícil); Tempestade (–10 Percepção, vendaval e 10%/rodada de raio de 8d10 eletricidade em alvo aleatório). <strong>Ventos:</strong> Forte (–2 ataques à distância, 50% apagar chamas/dissipar névoas); Vendaval (–5 ataques à distância, apaga chamas e dissipa névoas); Furacão (ataques à distância impossíveis; Médias ou menores fazem Fortitude CD 15/rodada ou caem, arrastadas 1d4 × 1,5m e 1d6 impacto/1,5m); Tornado (como furacão para Grandes ou menores, Fortitude CD 25, 1d12 × 1,5m em direção aleatória).</p>',
      actions: '<ul><li><strong>Resistir a calor/frio:</strong> Fortitude CD 15 (+1 por teste anterior) por dia ou por minuto em temperaturas extremas.</li><li><strong>Resistir a furacão/tornado:</strong> Fortitude CD 15 (furacão) ou CD 25 (tornado) no início de cada rodada.</li></ul>'
    }),

    simpleHazard({
      name: 'Escuridão',
      img: SP('escuridao.webp'),
      tokenTexture: T('2mtt/skeletonshade2.png'),
      goal: `<p>Ocultar criaturas e dificultar a visão em ambientes sem iluminação adequada. <em>(Fonte: ${fonte(318)})</em></p>`,
      effects: '<p><strong>Escuridão Leve:</strong> penumbra (noite enluarada ou cantos afastados dos postes). Fornece camuflagem leve. <strong>Escuridão Total:</strong> breu sem estrelas ou luar, longe de qualquer fonte de luz, ou câmara/subterrâneo fechado. Fornece camuflagem total.</p>',
      actions: '<ul><li><strong>Mitigar:</strong> utilizar fontes de luz, magia ou sentidos especiais capazes de ignorar penumbra ou escuridão.</li></ul>'
    }),

    simpleHazard({
      name: 'Fogo',
      img: SP('explosao-de-chamas.webp'),
      tokenTexture: T('2mtt/fireelemental.png'),
      goal: `<p>Incendiar personagens expostos a chamas contínuas. <em>(Fonte: ${fonte(319)})</em></p>`,
      effects: '<p>Exige teste de Reflexos (CD 15). Se falhar, fica em chamas, sofrendo 1d6 pontos de dano de fogo no início de seus turnos. Fogo provocado por efeitos instantâneos (como Explosão de Chamas e Bola de Fogo) não dura o suficiente para incendiar alguém.</p>',
      actions: '<ul><li><strong>Evitar chamas:</strong> Reflexos CD 15.</li><li><strong>Apagar o fogo:</strong> gastar uma ação padrão para apagar com as mãos, ou imersão em água.</li></ul>'
    }),

    simpleHazard({
      name: 'Lava',
      img: SP('coluna-de-chamas.webp'),
      tokenTexture: T('2mtt/magmaelemental11.png'),
      goal: `<p>Queimar e incinerar criaturas expostas a magma ou metal derretido. <em>(Fonte: ${fonte(319)})</em></p>`,
      effects: '<p>Lava, magma e outros materiais incandescentes (como metal derretido) causam 2d6 pontos de dano de fogo por rodada de exposição direta. Imersão total (por exemplo, cair na cratera de um vulcão) causa 20d6 pontos de dano de fogo por rodada e o dano persiste por uma rodada adicional. Por exemplo, se um personagem fica duas rodadas na lava e depois sai, sofre um total de 60d6 pontos de dano de fogo.</p>',
      actions: '<ul><li><strong>Evitar exposição:</strong> sair imediatamente da área incandescente (o dano de imersão persiste por uma rodada adicional após sair).</li></ul>'
    }),

    simpleHazard({
      name: 'Queda',
      img: SP('queda-suave.webp'),
      tokenTexture: T('2mtt/dustdevil1.png'),
      goal: `<p>Causar dano de impacto a criaturas ou objetos que caiam de alturas elevadas. <em>(Fonte: ${fonte(319)})</em></p>`,
      effects: '<p>Uma queda causa 1d6 pontos de dano de impacto para cada 1,5m, até um máximo de 40d6 para uma queda de 60m. Em caso de queda na água, reduza o dano em 6m (ou seja, –4d6). Um objeto pesado (pedra, baú, barril...) que caia sobre uma criatura também causa 1d6 pontos de dano para cada 1,5m da queda. Dobre o dano para um objeto muito pesado (rocha, altar, carroça...).</p>',
      actions: '<ul><li><strong>Amortecer:</strong> cair na água reduz o dano em 6m (–4d6), ou usar habilidades e magias apropriadas (como Queda Suave).</li></ul>'
    }),

    simpleHazard({
      name: 'Sono',
      img: SP('sono.webp'),
      tokenTexture: T('2mtt/airelemental.png'),
      goal: `<p>Esgotar personagens privados de descanso adequado. <em>(Fonte: ${fonte(319)})</em></p>`,
      effects: '<p>Um personagem pode ficar uma noite sem dormir sem problemas — embora não recupere PV e PM. Depois disso, deve fazer um teste de Fortitude por dia sem dormir (CD 15 +1 por teste anterior). Se falhar, fica fatigado. Se já estiver fatigado, fica exausto. Se já estiver exausto, cai inconsciente e não pode ser acordado até dormir pelo menos oito horas.</p>',
      actions: '<ul><li><strong>Resistir à privação:</strong> Fortitude CD 15 (+1 por teste anterior) a cada dia sem dormir.</li><li><strong>Recuperar-se:</strong> dormir pelo menos oito horas.</li></ul>'
    }),

    simpleHazard({
      name: 'Sufocamento',
      img: PA('sopro-gas.webp'),
      tokenTexture: T('2mtt/waterelemental.png'),
      goal: `<p>Privar de ar personagens submersos, soterrados ou sem respiração. <em>(Fonte: ${fonte(319)})</em></p>`,
      effects: '<p>Um personagem pode prender a respiração por um número de rodadas igual a 1 + sua Constituição (por exemplo, 3 rodadas se tem Con 2). Depois disso, deve fazer um teste de Fortitude por rodada (CD 15 +1 por teste anterior). Se falhar, cai inconsciente e perde 1d6 PV por rodada até respirar novamente ou morrer. Metabolismo.</p>',
      actions: '<ul><li><strong>Prender a respiração:</strong> 1 + Constituição rodadas.</li><li><strong>Resistir:</strong> Fortitude CD 15 (+1 por teste anterior) por rodada após esgotar o fôlego.</li></ul>'
    }),

    simpleHazard({
      name: 'Tormenta',
      img: safeIcon('systems/tormenta20/icons/poderes/tormenta.webp', ICONS.tormenta),
      tokenTexture: T('2mtt/spiderdemon.png'),
      goal: `<p>Corromper mente, corpo, mana e itens mágicos em uma área de Tormenta. <em>(Fonte: ${fonte(319)})</em></p>`,
      effects: '<p>Ao entrar em uma área de Tormenta, uma criatura fica automaticamente frustrada. No início de cada dia na área, deve fazer um teste de Vontade (CD 25 + 2 por dia anterior consecutivo) ou ficará esmorecida pelo dia; se já esmorecida, fica confusa pelo dia; se já confusa, fica completamente insana (se era um personagem, torna-se um NPC maligno sob controle do mestre). Enquanto estiver na área, habilidades com custo em PM têm seu custo aumentado em 2 PM e itens mágicos encantados perdem um de seus encantamentos (à escolha do portador). A recuperação de PV e PM por descanso é reduzida à metade (após aplicar outros efeitos). Lefeu e lefou são imunes a todos esses efeitos.</p>',
      actions: '<ul><li><strong>Resistir à insanidade:</strong> Vontade CD 25 (+2 por dia anterior consecutivo) no início de cada dia na área de Tormenta.</li><li><strong>Escapar:</strong> abandonar a área de Tormenta o mais rápido possível.</li></ul>'
    })
  ];
}

module.exports = buildActorsExtras;
