#!/usr/bin/env node
/**
 * Capítulo 3 (Bazar Monstruoso) — Novos Itens Mágicos e Artefatos
 * Fonte: Tormenta 20 — Ameaças de Arton (JdA), pp. 402–403 (PDF pp. 404–405).
 *
 * Total: 8 itens (6 Itens Mágicos + 2 Artefatos).
 */

const {
  ICONS,
  safeIcon,
  makeGearEntry,
  makeArmorEntry,
  makeWeaponEntry,
  buildActiveEffect
} = require('./helpers');

function eff({ name, img, changes, description, disabled = false, transfer = true, origin = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    transfer,
    disabled,
    description: description || name,
    origin,
    changes
  });
}

function buildMagicosArtefatos() {
  return [
    // =========================================================================
    // NOVOS ITENS MÁGICOS (6)
    // =========================================================================
    makeGearEntry({
      name: 'Chifre de Unicórnio',
      type: 'equipamento',
      tipo: 'geral',
      preco: 120000,
      espacos: 1,
      img: ICONS.varinhaArcana,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Item Mágico', 'Acessório Maior'],
      folderPath: ['Itens Mágicos', 'Acessórios'],
      description:
        '<p>Um chifre de unicórnio é um poderoso item mágico de cura. Se estiver empunhando o chifre, você pode lançar <em>Curar Ferimentos</em> e <em>Purificação</em>; caso já conheça essas magias, seu custo diminui em <strong>–1 PM</strong>, cumulativo com outras reduções. Ele também pode ser usado para lançar a magia <em>Segunda Chance</em>, mas perde todos os poderes após isso. Por fim, ele pode ser empunhado como uma <strong>espada curta formidável</strong> (+2 em ataque e dano).</p><p>Mesmo sem seus poderes, o chifre pode ser transformado em 12 doses de pó de chifre, um poderoso ingrediente para preparados e poções. Misturar uma dose desse pó aos ingredientes de um preparado ou poção aumenta cada dado de cura do efeito do item em dois passos (até um máximo de d12).</p><p>Ainda que o simples ato de portar um chifre de unicórnio não seja necessariamente maligno, muitos devotos, sobretudo de Allihanna e Marah, poderão questionar a origem do chifre. Chifres de unicórnio não podem ser fabricados, e são obtidos apenas de um unicórnio morto. <strong>Acessório maior, T$ 120.000.</strong></p>',
      effects: [
        eff({
          name: 'Chifre de Unicórnio (como espada curta formidável: +2 ataque/dano)',
          img: ICONS.varinhaArcana,
          disabled: true,
          origin: 'Chifre de Unicórnio',
          description: 'Ative quando empunhar o chifre como espada curta formidável.',
          changes: [
            { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' },
            { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Fragmento de Filactério',
      type: 'equipamento',
      tipo: 'geral',
      preco: 90000,
      espacos: 1,
      img: ICONS.caveiraMaldita,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Item Mágico', 'Acessório Maior'],
      folderPath: ['Itens Mágicos', 'Acessórios'],
      description:
        '<p>Mesmo após a destruição do filactério de um lich, uma parte do poder mágico da criatura pode permanecer, geralmente em seu maior fragmento. Um fragmento de filactério conta como uma <em>costela de lich</em> poderosa que fornece <strong>+20 PM</strong> (somente após um dia de uso). Um fragmento só pode ser obtido de um filactério estilhaçado e não pode ser fabricado. <strong>Acessório maior, T$ 90.000.</strong></p>',
      effects: [
        eff({
          name: 'Fragmento de Filactério (+20 PM)',
          img: ICONS.caveiraMaldita,
          disabled: true,
          origin: 'Fragmento de Filactério',
          description: 'Ative após um dia completo de uso.',
          changes: [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '20' }]
        })
      ]
    }),
    (() => {
      const entry = makeArmorEntry({
        name: 'Grilhão de Descrença',
        tipo: 'pesada',
        defesa: 10,
        penalidade: -5,
        espacos: 5,
        preco: 24000,
        img: ICONS.armaduraCompleta,
        page: 402,
        tags: ['Ameaças de Arton', 'JdA', 'Item Mágico', 'Armadura Específica Menor', 'Amaldiçoado'],
        folderPath: ['Itens Mágicos', 'Armaduras'],
        description:
          '<p>Esta armadura completa <strong>reforçada e selada</strong> contém uma forte maldição divina: uma vez vestida, não pode ser retirada. Qualquer criatura que chegue a 0 PV vestindo esta armadura não pode ser ressuscitada e se torna um <em>guerreiro perpétuo</em> (p. 139). Se de alguma forma a maldição for removida (como por dissipar o item ou quebrar a maldição), ela se transforma numa armadura completa reforçada e selada com um encanto aleatório (<em>Tormenta20</em>, p. 338). Uma armadura grilhão de descrença não pode ser fabricada e é encontrada apenas em guerreiros perpétuos. <strong>Armadura específica menor, T$ 24.000.</strong></p>'
      });
      // Armadura completa base (+10 Defesa, -5 penalidade) + reforçada (+1 Defesa, -1 penalidade) + selada (+1 em testes de resistência)
      entry.item.system.armadura.value = 11;
      entry.item.system.defesa = 11;
      entry.item.system.armadura.penalidade = -6;
      entry.item.system.penalidade = -6;
      entry.item.system.armadura.maxAtr = 0;
      entry.effects.push(
        eff({
          name: 'Grilhão de Descrença (Selada: +1 em testes de resistência)',
          img: ICONS.armaduraCompleta,
          origin: 'Grilhão de Descrença',
          description: 'Benefício da melhoria selada (+1 em Fortitude, Reflexos e Vontade).',
          changes: [
            { key: 'system.pericias.fort.outros', mode: 2, value: '1' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '1' }
          ]
        })
      );
      return entry;
    })(),
    makeGearEntry({
      name: 'Pilão Conspurcado',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 21000,
      espacos: 1,
      img: ICONS.dente,
      page: 403,
      tags: ['Ameaças de Arton', 'JdA', 'Item Mágico', 'Acessório Médio', 'Esotérico'],
      folderPath: ['Itens Mágicos', 'Acessórios'],
      description:
        '<p>Este pequeno pilão de madeira de aparência sinistra é decorado com símbolos místicos entalhados e fragmentos de ossos encravados. Conta como uma <em>costela de lich</em>. Além dos benefícios desse esotérico, o custo de suas magias de <strong>encantamento e necromancia</strong> lançadas pela varinha diminui em <strong>–1 PM</strong> e a CD para resistir a elas aumenta em <strong>+2</strong>. <strong>Acessório médio, T$ 21.000.</strong></p>',
      effects: [
        eff({
          name: 'Pilão Conspurcado (+2 CD Encantamento/Necromancia)',
          img: ICONS.dente,
          disabled: true,
          origin: 'Pilão Conspurcado',
          description: 'Ative ao calcular a CD de magias de encantamento ou necromancia.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    (() => {
      const entry = makeWeaponEntry({
        name: 'Pistola Demoníaca',
        empunhadura: 'leve',
        dano: '2d6',
        tipoDano: 'perfuracao',
        criticoMargem: 17,
        criticoMultiplicador: 3,
        alcance: 'curto',
        proposito: 'distancia',
        proficiencia: 'fogo',
        preco: 72250,
        espacos: 1,
        img: ICONS.pistola,
        page: 403,
        tags: ['Ameaças de Arton', 'JdA', 'Item Mágico', 'Arma Específica Média', 'Arma de Fogo', 'Amaldiçoado'],
        folderPath: ['Itens Mágicos', 'Armas'],
        description:
          '<p>Esta pistola <strong>ameaçadora, formidável e profana</strong> não pode ser fabricada por nenhum meio conhecido por mortais e só pode ser obtida através de um pacto com um demônio da pólvora (p. 255). Uma pistola demoníaca está sempre carregada e não precisa de munição.</p><p>Uma vez por dia, em um momento escolhido pelo mestre (ou na primeira ocasião em que houver outras pessoas próximas), o portador da arma é atingido pelo impulso homicida de disparar contra uma criatura inteligente aleatória à vista (incluindo aliados). O portador pode resistir a esse impulso por este dia passando em um teste de Vontade (CD 25). Qualquer medida para evitar acidentes (manter a pistola guardada, descarregada ou mesmo trancada e fora de alcance) fracassa automaticamente; quando o portador cede ao impulso assassino, a arma surge magicamente em suas mãos. Caso o portador da pistola seja morto, a arma desaparece. <strong>Arma específica média, T$ 72.250.</strong></p>',
        effects: [
          eff({
            name: 'Pistola Demoníaca (Formidável: +2 ataque/dano)',
            img: ICONS.pistola,
            origin: 'Pistola Demoníaca',
            description: 'Bônus do encanto formidável (+2 em testes de ataque e rolagens de dano).',
            changes: [
              { key: 'system.modificadores.ataque.ad', mode: 2, value: '2' },
              { key: 'system.modificadores.dano.ad', mode: 2, value: '2' }
            ]
          })
        ]
      });
      return entry;
    })(),
    (() => {
      const entry = makeWeaponEntry({
        name: 'Uyzrrak Da’ukthra',
        empunhadura: 'duas',
        dano: '3d6',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        proposito: 'corpo-a-corpo',
        proficiencia: 'marcial',
        preco: 78050,
        espacos: 3,
        img: ICONS.machadoGuerra,
        page: 403,
        tags: ['Ameaças de Arton', 'JdA', 'Item Mágico', 'Arma Específica Média', 'Adamante', 'Duyshidakk'],
        folderPath: ['Itens Mágicos', 'Armas'],
        description:
          '<p>Este machado de guerra <strong>magnífico, aumentado, atroz de adamante</strong> é marcado com escrita goblinoide em sua lâmina e aparenta já ter visto inúmeras batalhas. Quando empunhado por um duyshidakk, causa <strong>+2d8 pontos de dano</strong> contra qualquer criatura não duyshidakk e recebe um encanto adicional, conforme o elemento do círculo intermediário do Akzath mais próximo do portador: <em>Luz</em>, Sagrado; <em>Nós</em>, Piedoso; <em>Dentro</em>, Defensor; <em>Estagnação</em>, Excruciante; <em>Trevas</em>, Profano; <em>Fora</em>, Arremesso; <em>Eles</em>, Dilacerante; <em>Movimento</em>, Energético. A critério do mestre, se o portador do machado se tornar mais próximo de outro elemento, o encanto muda de acordo. <strong>Arma específica média, T$ 78.050.</strong></p>',
        effects: [
          eff({
            name: 'Uyzrrak Da’ukthra (Magnífico e Atroz: +4 ataque / +6 dano)',
            img: ICONS.machadoGuerra,
            origin: 'Uyzrrak Da’ukthra',
            description: 'Bônus de magnífico (+4 em ataque e dano) e atroz (+2 dano, já refletido na descrição).',
            changes: [
              { key: 'system.modificadores.ataque.cac', mode: 2, value: '4' },
              { key: 'system.modificadores.dano.cac', mode: 2, value: '6' }
            ]
          })
        ]
      });
      entry.item.system.rolls.push({
        name: 'Dano extra (empunhado por duyshidakk vs. não duyshidakk)',
        key: 'dano2',
        type: 'dano',
        parts: [['2d8', 'corte', '']],
        versatil: ''
      });
      return entry;
    })(),

    // =========================================================================
    // NOVOS ARTEFATOS (2)
    // =========================================================================
    makeGearEntry({
      name: 'Amuleto do Abutre',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0.5,
      img: ICONS.amuleto,
      page: 403,
      tags: ['Ameaças de Arton', 'JdA', 'Artefato', 'Amaldiçoado'],
      folderPath: ['Artefatos'],
      description:
        '<p>Este pingente de ouro em formato de abutre é um poderoso amuleto arcano, cuja origem sombria é cercada de mistério. Sabe-se que ele surgiu na mesma época em que Ferren Asloth realizou seu famigerado ritual e que é um dos mais poderosos itens do Arquilich Ferren Asloth. Capaz de conceder habilidades arcanas incríveis, fornece ao usuário <strong>+50 PM</strong> (somente após um dia de uso), aumenta em <strong>+5 a CD para resistir a suas magias arcanas</strong> e permite utilizar a habilidade <em>Conhecimento Sequestrado</em> (CD Int, veja p. 294).</p><p>Tamanho poder, entretanto, não passa de uma armadilha. Em sua obsessão pela vida eterna, Ferren aprisionou uma pequena parte de sua essência neste amuleto, fazendo com que ele funcione como um segundo filactério. No início de cada dia em que estiver usando o amuleto, o portador deve fazer um teste de Vontade (CD 20 + 1 por dia adicional). Se falhar, começa a ter pensamentos cruéis, que o incentivam a buscar mais poder a qualquer custo. Se falhar uma segunda vez, torna-se dependente do amuleto e não consegue mais removê-lo por vontade própria (e fica agressivo caso outra pessoa tente fazê-lo). Por fim, se falhar uma terceira vez, sua alma é destruída. Quando isso acontecer, se Ferren estiver destruído, o fragmento de sua alma armazenado no amuleto se apossa do corpo do portador, trazendo o Arquilich de volta à existência. O portador passa automaticamente no teste de Vontade sempre que tiver matado um conjurador arcano no dia anterior.</p>',
      effects: [
        eff({
          name: 'Amuleto do Abutre (+50 PM, +5 CD arcana)',
          img: ICONS.amuleto,
          disabled: true,
          origin: 'Amuleto do Abutre',
          description: 'Ative após um dia completo de uso.',
          changes: [
            { key: 'system.attributes.pm.bonus.total', mode: 2, value: '50' },
            { key: 'system.attributes.cd', mode: 2, value: '5' }
          ]
        })
      ]
    }),
    (() => {
      const entry = makeWeaponEntry({
        name: 'Rompedor da Realidade',
        empunhadura: 'duas',
        dano: '4d6',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        proposito: 'corpo-a-corpo',
        proficiencia: 'marcial',
        preco: 0,
        espacos: 5,
        img: ICONS.machadoGuerra,
        page: 403,
        tags: ['Ameaças de Arton', 'JdA', 'Artefato', 'Lefeu', 'Matéria Vermelha'],
        folderPath: ['Artefatos'],
        description:
          '<p>Este artefato lefeu é um machado de guerra <strong>gigante, atroz, pungente, anticriatura (não lefeu), magnífico de matéria vermelha</strong>. Ataques com ele ignoram redução de dano, fortificação e imunidade a acertos críticos. Além disso, seus golpes distorcem a vítima: uma criatura atingida pela arma perde <strong>1 ponto cumulativo de um atributo aleatório permanentemente</strong> (Fort CD For evita). Um não lefeu que empunhe o Rompedor fica <strong>debilitado até o fim da cena</strong>.</p>',
        effects: [
          eff({
            name: 'Rompedor da Realidade (Magnífico, Pungente, Atroz)',
            img: ICONS.machadoGuerra,
            origin: 'Rompedor da Realidade',
            description: 'Bônus de magnífico (+4), pungente (+2) e atroz (+2 dano).',
            changes: [
              { key: 'system.modificadores.ataque.cac', mode: 2, value: '6' },
              { key: 'system.modificadores.dano.cac', mode: 2, value: '6' }
            ]
          })
        ]
      });
      return entry;
    })()
  ];
}

module.exports = buildMagicosArtefatos();
