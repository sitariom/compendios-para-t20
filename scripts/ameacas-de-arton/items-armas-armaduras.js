#!/usr/bin/env node
/**
 * Capítulo 3 (Bazar Monstruoso) — Armas, Armaduras e Escudos
 * Fonte: Tormenta 20 — Ameaças de Arton (JdA), pp. 392–395 e 400 (PDF pp. 394–397 e 402).
 *
 * Total: 21 itens (16 armas Tabela 3-1 + variante Espada de Coral + 4 armaduras/escudos Tabela 3-2).
 */

const {
  ICONS,
  safeIcon,
  makeWeaponEntry,
  makeArmorEntry,
  buildActiveEffect
} = require('./helpers');

function eff({ name, img, changes, description, disabled = false, origin = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    transfer: true,
    disabled,
    description: description || name,
    origin,
    changes
  });
}

function buildArmasArmaduras() {
  const entries = [
    // =========================================================================
    // ARMAS SIMPLES (2)
    // =========================================================================
    makeWeaponEntry({
      name: 'Porrete',
      empunhadura: 'leve',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 2,
      espacos: 1,
      img: ICONS.clava,
      page: 393,
      tags: ['Ameaças de Arton', 'JdA', 'Simples', 'Não letal'],
      folderPath: ['Armas', 'Simples'],
      description:
        '<p>Um pedaço sólido de madeira, coberto por uma camada grossa de lã. Um porrete causa <strong>dano não letal</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Zarabatana',
      empunhadura: 'uma',
      dano: '1d3',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'simples',
      preco: 5,
      espacos: 1,
      img: ICONS.zarabatana,
      page: 394,
      tags: ['Ameaças de Arton', 'JdA', 'Simples', 'Veneno'],
      folderPath: ['Armas', 'Simples'],
      description:
        '<p>Pequeno tubo oco usado para disparar dardos. Causa dano mínimo, mas é excelente para inocular venenos; a CD para resistir ao veneno dos dardos aumenta em <strong>+2</strong>.</p><p><strong>Munição:</strong> um pacote contém 20 dardos, custa T$ 2 e ocupa 0,5 espaço.</p>'
    }),

    // =========================================================================
    // ARMAS MARCIAIS (3)
    // =========================================================================
    makeWeaponEntry({
      name: 'Neko-te',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 10,
      espacos: 1,
      img: ICONS.garra,
      page: 393,
      tags: ['Ameaças de Arton', 'JdA', 'Marcial'],
      folderPath: ['Armas', 'Marciais'],
      description:
        '<p>Uma luva com garras metálicas na palma e no dorso. Fornece <strong>+2 em testes de Atletismo para escalar</strong> e conta como uma mão livre para isso. Além disso, se você estiver usando duas neko-te, seu deslocamento ao escalar aumenta em <strong>+1,5m</strong>.</p>',
      effects: [
        eff({
          name: 'Neko-te (+2 Atletismo para escalar)',
          img: ICONS.garra,
          disabled: true,
          origin: 'Neko-te',
          description: 'Ative ao realizar testes de Atletismo para escalar.',
          changes: [{ key: 'system.pericias.atle.outros', mode: 2, value: '2' }]
        }),
        eff({
          name: 'Par de Neko-te (+1,5m escalada)',
          img: ICONS.garra,
          disabled: true,
          origin: 'Neko-te',
          description: 'Ative se estiver empunhando duas neko-te.',
          changes: [{ key: 'system.attributes.movement.climb', mode: 2, value: '1.5' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Gládio',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 12,
      espacos: 1,
      img: ICONS.espadaCurta,
      page: 392,
      tags: ['Ameaças de Arton', 'JdA', 'Marcial'],
      folderPath: ['Armas', 'Marciais'],
      description:
        '<p>Espada de lâmina curta, mas pesada, sem guarda. A ponta é muito afiada, capaz de infligir ferimentos precisos e letais. É uma das armas padrão dos legionários do Império de Tauron.</p>'
    }),
    makeWeaponEntry({
      name: 'Tetsubo',
      empunhadura: 'duas',
      dano: '1d10',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 20,
      espacos: 2,
      img: ICONS.tacape,
      page: 394,
      tags: ['Ameaças de Arton', 'JdA', 'Marcial', 'Versátil'],
      folderPath: ['Armas', 'Marciais'],
      description:
        '<p>Uma versão mais pesada e sofisticada do tacape, geralmente reforçado com anéis metálicos, rebites e/ou cravos. É uma arma <strong>versátil</strong>, fornecendo <strong>+2 em testes para derrubar ou empurrar</strong>.</p>',
      effects: [
        eff({
          name: 'Tetsubo (Versátil: +2 derrubar/empurrar)',
          img: ICONS.tacape,
          disabled: true,
          origin: 'Tetsubo',
          description: 'Ative em manobras de derrubar ou empurrar.',
          changes: [{ key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }]
        })
      ]
    }),

    // =========================================================================
    // ARMAS DE FOGO (3)
    // =========================================================================
    makeWeaponEntry({
      name: 'Traque',
      empunhadura: 'leve',
      dano: '2d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'fogo',
      preco: 75,
      espacos: 1,
      img: ICONS.pistola,
      page: 394,
      tags: ['Ameaças de Arton', 'JdA', 'Arma de Fogo'],
      folderPath: ['Armas', 'Fogo'],
      description:
        '<p>Esta arma, feita com sucata e materiais de segunda mão, é suscetível a falhar nos piores momentos. Se errar um ataque com um resultado <strong>ímpar no d20</strong>, ela é <strong>avariada</strong>. Recarregá-la é uma <strong>ação padrão</strong>. Usa balas como munição.</p>'
    }),
    makeWeaponEntry({
      name: 'Arcabuz',
      empunhadura: 'duas',
      dano: '2d10',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'fogo',
      preco: 800,
      espacos: 2,
      img: ICONS.mosquete,
      page: 392,
      tags: ['Ameaças de Arton', 'JdA', 'Arma de Fogo', 'Desbalanceada'],
      folderPath: ['Armas', 'Fogo'],
      description:
        '<p>Versão mais pesada e mais potente do mosquete. Por seu peso e recuo, é uma arma <strong>desbalanceada</strong>. Recarregar um arcabuz é uma <strong>ação padrão</strong>. Usa balas como munição.</p>'
    }),
    makeWeaponEntry({
      name: 'Bacamarte',
      empunhadura: 'duas',
      dano: '4d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'especial',
      proposito: 'distancia',
      proficiencia: 'fogo',
      preco: 450,
      espacos: 2,
      img: ICONS.mosquete,
      page: 392,
      tags: ['Ameaças de Arton', 'JdA', 'Arma de Fogo', 'Área'],
      folderPath: ['Armas', 'Fogo'],
      description:
        '<p>Esta arma de fogo tem boca larga, capaz de espalhar a munição como um <strong>cone de 6m</strong> (seu alcance máximo). Para atacar, faça um ataque à distância e compare com a Defesa de cada criatura na área. Recarregar exige uma <strong>ação completa e 2 balas</strong>.</p>'
    }),

    // =========================================================================
    // ARMAS EXÓTICAS (8 + 1 variante)
    // =========================================================================
    makeWeaponEntry({
      name: 'Açoite Finntroll',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 30,
      espacos: 1,
      img: ICONS.chicote,
      page: 392,
      tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Metabolismo'],
      folderPath: ['Armas', 'Exóticas'],
      description:
        '<p>Feito de tiras de couro com farpas de aço nas pontas, é também um instrumento de tortura. Uma criatura que sofra dano do açoite sofre <strong>–2 em testes de perícia e rolagens de dano por 1 rodada</strong> (metabolismo).</p>'
    }),
    makeWeaponEntry({
      name: 'Espada Vespa',
      empunhadura: 'uma',
      dano: '2d4',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 75,
      espacos: 1,
      img: ICONS.cimitarra,
      page: 392,
      tags: ['Ameaças de Arton', 'JdA', 'Exótica'],
      folderPath: ['Armas', 'Exóticas'],
      description:
        '<p>Esta arma estranha é feita com três ferrões de vespas gigantes, presos a uma estrutura de ossos em forma de “H”. Pode-se pressionar a empunhadura para unir os ferrões, como uma arma de <strong>corte</strong>; ou separá-los, para dano de <strong>perfuração</strong>.</p>'
    }),
    (() => {
      const entry = makeWeaponEntry({
        name: 'Pistola-Punhal',
        empunhadura: 'uma',
        dano: '1d6',
        tipoDano: 'perfuracao',
        criticoMargem: 18,
        criticoMultiplicador: 2,
        alcance: 'curto',
        proposito: 'corpo-a-corpo',
        proficiencia: 'exotica',
        preco: 300,
        espacos: 1,
        img: ICONS.pistola,
        page: 393,
        tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Híbrida', 'Ágil', 'Arma de Fogo'],
        folderPath: ['Armas', 'Exóticas'],
        description:
          '<p>Esta arma é formada por uma lâmina pontiaguda com um mecanismo acoplado que armazena uma bala. A pistola-punhal é uma <strong>arma híbrida</strong> que pode ser usada em dois modos: como uma arma corpo a corpo ágil (dano <strong>1d6</strong>, crítico <strong>18</strong>) ou como uma arma de fogo (dano <strong>2d6</strong>, crítico <strong>19/x3</strong>, alcance <strong>curto</strong>).</p><p>Quando faz um ataque com a pistola-punhal em modo corpo a corpo, você pode acionar seu mecanismo para disparar a bala; se acertar, causa <strong>+2d6 pontos de dano</strong>. Para atacar com ela em modo arma de fogo, você deve também ter proficiência em armas de fogo, ou é considerado não proficiente com ela. Recarregar a pistola-punhal é uma <strong>ação padrão</strong>.</p><p><em>Híbrida:</em> trocar de modo é uma ação de movimento (ou livre, com Saque Rápido). Aplicar melhorias e encantos custa o dobro do preço em tibares.</p>'
      });
      entry.item.system.rolls = [
        { name: 'Ataque (Corpo a Corpo)', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], [0, '', '']], versatil: '' },
        { name: 'Dano (Corpo a Corpo)', key: 'dano1', type: 'dano', parts: [['1d6', 'perfuracao', ''], ['padrao', '', '']], versatil: '' },
        { name: 'Ataque (Arma de Fogo)', key: 'ataque2', type: 'ataque', parts: [['1d20', '', ''], ['pont', '', ''], [0, '', '']], versatil: '' },
        { name: 'Dano (Arma de Fogo / Disparo)', key: 'dano3', type: 'dano', parts: [['2d6', 'perfuracao', '']], versatil: '' }
      ];
      return entry;
    })(),
    makeWeaponEntry({
      name: 'Mordida do Diabo',
      empunhadura: 'uma',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: '',
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 30,
      espacos: 1,
      img: ICONS.correnteEspinhos,
      page: 393,
      tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Ágil', 'Versátil', 'Alongada'],
      folderPath: ['Armas', 'Exóticas'],
      description:
        '<p>Esta arma é formada por um aparato em forma de mandíbula preso a uma empunhadura. A mandíbula pode ser usada para agarrar e, graças a uma longa corrente, pode se destacar do cabo e alcançar alvos a até <strong>3m</strong>. Por exigir movimentos precisos e coordenados, é uma arma exótica. A mordida pode ser feita de metal, mas ossos e dentes de feras aquáticas também são usados. É uma arma <strong>ágil</strong> e <strong>versátil</strong>, fornecendo <strong>+2 em testes para agarrar e desarmar</strong>.</p>',
      effects: [
        eff({
          name: 'Mordida do Diabo (Versátil: +2 agarrar/desarmar)',
          img: ICONS.correnteEspinhos,
          disabled: true,
          origin: 'Mordida do Diabo',
          description: 'Ative em manobras de agarrar ou desarmar.',
          changes: [{ key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Presa de Serpente',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 17,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 1000,
      espacos: 1,
      img: ICONS.cimitarra,
      page: 393,
      tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Ágil'],
      folderPath: ['Armas', 'Exóticas'],
      description:
        '<p>Espada de obsidiana, um vidro vulcânico negro formado quando a lava esfria rapidamente. Por sua origem, as voracis acreditam que esse material é uma dádiva da Divina Serpente. Mais afiada que o aço, causa ferimentos terríveis; em um acerto crítico, o dano <strong>aumenta em um passo</strong> (antes de ser multiplicado). Uma presa de serpente não pode receber a melhoria material especial e exige treinamento especial para ser empunhada sem quebrar, por isso é uma arma exótica. É uma arma <strong>ágil</strong>.</p>'
    }),
    (() => {
      const entry = makeWeaponEntry({
        name: 'Lança de Fogo',
        empunhadura: 'duas',
        dano: '1d10',
        tipoDano: 'perfuracao',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        alcance: 'medio',
        proposito: 'corpo-a-corpo',
        proficiencia: 'exotica',
        preco: 1000,
        espacos: 2,
        img: ICONS.lanca,
        page: 392,
        tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Híbrida', 'Alongada', 'Arma de Fogo'],
        folderPath: ['Armas', 'Exóticas'],
        description:
          '<p>Esta arma é formada por um longo cano com uma coronha de madeira e uma lâmina pontiaguda em sua extremidade. A lança de fogo é uma <strong>arma híbrida</strong> que pode ser usada em dois modos: como uma arma corpo a corpo alongada (dano <strong>1d10</strong>, crítico <strong>x3</strong>) ou como uma arma de fogo (dano <strong>2d8</strong>, crítico <strong>19/x3</strong>, alcance <strong>médio</strong>).</p><p>Quando faz um ataque com a lança de fogo em modo corpo a corpo, você pode acionar seu mecanismo para disparar a bala; se acertar, causa <strong>+2d8 pontos de dano</strong>. Quando faz um ataque com ela em modo arma de fogo contra um oponente adjacente, você causa <strong>+1d8 pontos de dano</strong>. Para atacar com ela como arma de fogo, você deve também ter proficiência em armas de fogo, ou é considerado não proficiente na arma. Recarregar a lança de fogo é uma <strong>ação padrão</strong>.</p><p><em>Híbrida:</em> trocar de modo é uma ação de movimento (ou livre, com Saque Rápido). Aplicar melhorias e encantos custa o dobro do preço em tibares.</p>'
      });
      entry.item.system.rolls = [
        { name: 'Ataque (Corpo a Corpo)', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], [0, '', '']], versatil: '' },
        { name: 'Dano (Corpo a Corpo)', key: 'dano1', type: 'dano', parts: [['1d10', 'perfuracao', ''], ['padrao', '', '']], versatil: '' },
        { name: 'Ataque (Arma de Fogo)', key: 'ataque2', type: 'ataque', parts: [['1d20', '', ''], ['pont', '', ''], [0, '', '']], versatil: '' },
        { name: 'Dano (Arma de Fogo / Disparo)', key: 'dano3', type: 'dano', parts: [['2d8', 'perfuracao', '']], versatil: '' },
        { name: 'Dano Adicional (Adjacente)', key: 'dano4', type: 'dano', parts: [['1d8', 'perfuracao', '']], versatil: '' }
      ];
      return entry;
    })(),
    makeWeaponEntry({
      name: 'Shuriken',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 1,
      espacos: 0.5,
      img: ICONS.shuriken,
      page: 394,
      tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Arremesso'],
      folderPath: ['Armas', 'Exóticas'],
      description:
        '<p>Pequenos projéteis metálicos para arremesso, em forma de estrelas ou dardos. Uma vez por rodada, quando ataca com uma shuriken, você pode gastar <strong>1 PM</strong> para fazer um ataque adicional de shuriken contra o mesmo alvo. Se tiver <em>Arremesso Múltiplo</em>, em vez disso você não paga PM para usar esse poder.</p>'
    }),
    makeWeaponEntry({
      name: 'Arpão',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 30,
      espacos: 1,
      img: ICONS.tridente,
      page: 392,
      tags: ['Ameaças de Arton', 'JdA', 'Exótica', 'Arremesso', 'Oceano'],
      folderPath: ['Armas', 'Exóticas'],
      description:
        '<p>Instrumento de pesca convertido em arma, esta haste tem rebarbas em uma extremidade e uma corda na outra. Se causar dano com um ataque, o arpão fica preso no alvo. Enquanto você segura a corda, sempre que o alvo se move, você pode fazer um teste de Força oposto. Se você vencer, o alvo só pode se mover até o limite da corda (9m). Ele pode se soltar gastando uma ação de movimento, mas perde <strong>1d10 PV</strong>. O arpão é uma arma de arremesso; pode ser usado como arma corpo a corpo, mas com penalidade de <strong>–5</strong> no teste de ataque. Esta arma é permitida para devotos do Oceano e se beneficia de poderes concedidos que afetam essas armas.</p>'
    }),
    makeWeaponEntry({
      name: 'Espada de Coral',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 1815,
      espacos: 1,
      img: ICONS.cimitarra,
      page: 400,
      tags: ['Ameaças de Arton', 'JdA', 'Marcial', 'Lanajuste', 'Oceano', 'Material Especial'],
      folderPath: ['Armas', 'Marciais'],
      description:
        '<p>Fabricada com uma técnica secreta mantida pela Irmandade dos Pescadores, uma espada de coral é uma <strong>cimitarra feita de lanajuste</strong>. Além dos benefícios do material especial (ignora penalidades por combate submerso e pode ser usada por devotos do Oceano sem violar suas obrigações e restrições), ela tem fio extremamente agudo; em um <strong>acerto crítico</strong>, deixa a vítima <strong>sangrando</strong>. Quando aplicado desta forma, este material especial custa +T$ 1.800 (em vez de +T$ 600).</p>'
    }),

    // =========================================================================
    // ARMADURAS LEVES (2)
    // =========================================================================
    makeArmorEntry({
      name: 'Armadura de Ossos',
      tipo: 'leve',
      defesa: 3,
      penalidade: -2,
      espacos: 2,
      preco: 120,
      img: ICONS.armaduraBatida,
      page: 395,
      tags: ['Ameaças de Arton', 'JdA', 'Armadura Leve', 'Medo'],
      folderPath: ['Armaduras & Escudos', 'Armaduras Leves'],
      description:
        '<p>Os nezumi e outros povos são conhecidos por produzir estas armaduras sinistras. Combinando um aspecto assustador e energias negativas de ossadas, esta armadura fornece <strong>+1 em Intimidação e na CD de seus efeitos de medo</strong> (cumulativo com a melhoria macabra).</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Ossos (+1 Intimidação)',
          img: ICONS.armaduraBatida,
          origin: 'Armadura de Ossos',
          description: 'Fornece +1 em Intimidação (e +1 na CD de efeitos de medo, cumulativo com macabra).',
          changes: [{ key: 'system.pericias.inti.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Veste de Teia de Aranha',
      tipo: 'leve',
      defesa: 4,
      penalidade: 0,
      espacos: 2,
      preco: 3000,
      img: ICONS.armaduraCouro,
      page: 395,
      tags: ['Ameaças de Arton', 'JdA', 'Armadura Leve'],
      folderPath: ['Armaduras & Escudos', 'Armaduras Leves'],
      description:
        '<p>Feita com teia de aranha gigante, esta veste é cinza-escura, maleável e silenciosa, mas também forte como aço. Fornece <strong>+5 em Furtividade</strong>, mas não pode receber a melhoria material especial.</p>',
      extraEffects: [
        eff({
          name: 'Veste de Teia de Aranha (+5 Furtividade)',
          img: ICONS.armaduraCouro,
          origin: 'Veste de Teia de Aranha',
          description: 'Fornece +5 em Furtividade.',
          changes: [{ key: 'system.pericias.furt.outros', mode: 2, value: '5' }]
        })
      ]
    }),

    // =========================================================================
    // ARMADURAS PESADAS (1)
    // =========================================================================
    (() => {
      const entry = makeArmorEntry({
        name: 'Armadura de Quitina',
        tipo: 'pesada',
        defesa: 7,
        penalidade: -3,
        espacos: 5,
        preco: 350,
        img: ICONS.brunea,
        page: 395,
        tags: ['Ameaças de Arton', 'JdA', 'Armadura Pesada'],
        folderPath: ['Armaduras & Escudos', 'Armaduras Pesadas'],
        description:
          '<p>Feita com carapaças selecionadas de grandes insetos, esta armadura dos povos-trovão é mais leve que suas contrapartes metálicas. Embora seja uma armadura pesada, <strong>não reduz o deslocamento do usuário</strong>.</p>'
      });
      entry.item.system.armadura.maxAtr = 0;
      return entry;
    })(),

    // =========================================================================
    // ESCUDOS (1)
    // =========================================================================
    makeArmorEntry({
      name: 'Escudo de Couro',
      isShield: true,
      tipo: 'escudo',
      defesa: 1,
      penalidade: -1,
      espacos: 1,
      preco: 3,
      img: ICONS.escudoLeve,
      page: 395,
      tags: ['Ameaças de Arton', 'JdA', 'Escudo'],
      folderPath: ['Armaduras & Escudos', 'Escudos'],
      description:
        '<p>Por sua leveza, este escudo é popular entre velocis e ubaneri. É feito com uma armação de madeira esticando uma membrana de couro (ou outro material flexível) e amarrado ao braço, impedindo o uso dessa mão. Contra <strong>ataques à distância</strong>, o bônus na Defesa do escudo aumenta em <strong>+2</strong>. Entretanto, ele é muito leve para ser usado como arma.</p>',
      extraEffects: [
        eff({
          name: 'Escudo de Couro (+2 Defesa vs. ataques à distância)',
          img: ICONS.escudoLeve,
          disabled: true,
          origin: 'Escudo de Couro',
          description: 'Ative contra ataques à distância.',
          changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '2' }]
        })
      ]
    })
  ];

  return entries;
}

module.exports = buildArmasArmaduras();
