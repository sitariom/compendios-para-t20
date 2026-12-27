#!/usr/bin/env node
/**
 * Parceiros, Montarias e Familiares Arcanos declarativos v3.1.1 — Tormenta 20: Livro Básico (JdA)
 *
 * Fontes oficiais:
 *  - Parceiros (12):          Capítulo 6, pp. 260–261 (PDF pp. 266–267)
 *  - Montarias (6):           Capítulo 6, p. 262 (PDF p. 268)
 *  - Familiares Arcanos (10): Capítulo 1, quadro p. 38 (PDF p. 44)
 *
 * Inventário exato (28 itens, 0 duplicatas, 64 BaseEffects):
 *  - Parceiros:  12 × 3 BaseEffects alternáveis (Iniciante / Veterano / Mestre, disabled: true) = 36
 *  - Montarias:   6 × 3 BaseEffects alternáveis (Iniciante / Veterano / Mestre, disabled: true) = 18
 *  - Familiares: 10 × 1 BaseEffect passivo (disabled: false)                                      = 10
 */

const { makePowerEntry, buildActiveEffect, ICONS, safeIcon } = require('./helpers');

const PARCEIRO_ICONS = {
  adepto: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-a.webp',
  ajudante: 'systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp',
  assassino: 'systems/tormenta20/icons/poderes/ameacas/ataque-furtivo.webp',
  atirador: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
  combatente: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  destruidor: 'systems/tormenta20/icons/poderes/magia.webp',
  fortao: 'systems/tormenta20/icons/poderes/classes/combatentes/briga.webp',
  guardiao: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  magivocador: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-d.webp',
  medico: 'systems/tormenta20/icons/poderes/classes/combatentes/cura-pelas-maos.webp',
  perseguidor: 'systems/tormenta20/icons/poderes/classes/especialistas/rastreador.webp',
  vigilante: 'systems/tormenta20/icons/poderes/classes/especialistas/olhos-costas.webp',
  // Montarias
  cavalo: 'systems/tormenta20/icons/itens/gerais/cavalo.webp',
  caoDeCaca: 'systems/tormenta20/icons/itens/gerais/cao.webp',
  loboDasCavernas: 'systems/tormenta20/icons/itens/gerais/lobo-das-cavernas.webp',
  grifo: 'systems/tormenta20/icons/itens/gerais/grifo.webp',
  gorlogg: 'systems/tormenta20/icons/itens/gerais/gorlogg.webp',
  trobo: 'systems/tormenta20/icons/itens/gerais/trobo.webp',
  // Familiares Arcanos
  borboleta: 'systems/tormenta20/icons/itens/gerais/animal-de-estimacao.webp',
  cobra: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  coruja: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
  corvo: 'systems/tormenta20/icons/itens/gerais/animal-urbano.webp',
  falcao: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  gato: 'systems/tormenta20/icons/itens/gerais/animal-de-estimacao.webp',
  lagarto: 'systems/tormenta20/icons/itens/gerais/animal-comum.webp',
  morcego: 'systems/tormenta20/icons/itens/itens-magicos/manto-do-morcego.webp',
  rato: 'systems/tormenta20/icons/ameacas/rato-gigante.png',
  sapo: 'systems/tormenta20/icons/itens/gerais/animal-comum.webp'
};

function tierEffect(itemName, tier, img, description, changes = []) {
  const fullName = `${itemName} — ${tier}`;
  return buildActiveEffect({
    name: fullName,
    img: safeIcon(img, ICONS.svgSkills),
    transfer: true,
    disabled: true,
    description,
    origin: itemName,
    changes
  });
}

function parceiro(nome, { page, img, flavor, iniciante, veterano, mestre }) {
  const fullName = `Parceiro: ${nome}`;
  const icon = safeIcon(img, ICONS.svgSkills);
  const description = [
    `<p>${flavor}</p>`,
    `<p><strong>Iniciante:</strong> ${iniciante.text}</p>`,
    `<p><strong>Veterano:</strong> ${veterano.text}</p>`,
    `<p><strong>Mestre:</strong> ${mestre.text}</p>`,
    `<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro (Iniciante, Veterano ou Mestre).</em></p>`
  ].join('');
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'parceiro',
    execucao: 'passive',
    custo: 0,
    description,
    img: icon,
    page,
    effects: [
      tierEffect(fullName, 'Iniciante', icon, iniciante.text, iniciante.changes),
      tierEffect(fullName, 'Veterano', icon, veterano.text, veterano.changes),
      tierEffect(fullName, 'Mestre', icon, mestre.text, mestre.changes)
    ]
  });
}

function montaria(nome, { page, tamanho, img, flavor, nota = '', iniciante, veterano, mestre }) {
  const fullName = `Montaria: ${nome}`;
  const icon = safeIcon(img, ICONS.animal);
  const description = [
    `<p><em>Tamanho: ${tamanho}.</em> ${flavor}</p>`,
    `<p><strong>Iniciante:</strong> ${iniciante.text}</p>`,
    `<p><strong>Veterano:</strong> ${veterano.text}</p>`,
    `<p><strong>Mestre:</strong> ${mestre.text}</p>`,
    nota ? `<p><em>${nota}</em></p>` : '',
    `<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Sem treinamento em Cavalgar, exige ação de movimento e teste de Cavalgar (CD 10) por turno para receber os benefícios. Atacar à distância sofre –2 e lançar magias conta como condição ruim, salvo se possuir o poder Ginete. Ative apenas o efeito do nível atual da montaria.</em></p>`
  ].join('');
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'parceiro',
    execucao: 'passive',
    custo: 0,
    description,
    img: icon,
    page,
    effects: [
      tierEffect(fullName, 'Iniciante', icon, iniciante.text, iniciante.changes),
      tierEffect(fullName, 'Veterano', icon, veterano.text, veterano.changes),
      tierEffect(fullName, 'Mestre', icon, mestre.text, mestre.changes)
    ]
  });
}

function familiar(nome, { page = 38, img, beneficio, changes = [] }) {
  const fullName = `Familiar: ${nome}`;
  const icon = safeIcon(img, ICONS.svgSkills);
  const description = [
    `<p><strong>Benefício:</strong> ${beneficio}</p>`,
    `<p><em>Familiar Arcano (parceiro especial): você pode se comunicar telepaticamente com ele em alcance longo. Se morrer, você fica atordoado por 1 rodada; invocar um novo exige um dia e T$ 100 em ingredientes.</em></p>`
  ].join('');
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'parceiro',
    execucao: 'passive',
    custo: 0,
    description,
    img: icon,
    page,
    effects: [
      buildActiveEffect({
        name: `${fullName} (Passivo)`,
        img: icon,
        transfer: true,
        disabled: false,
        description: beneficio,
        origin: fullName,
        changes
      })
    ]
  });
}

function buildParceiros() {
  const parceiros = [
    parceiro('Adepto', {
      page: 260,
      img: PARCEIRO_ICONS.adepto,
      flavor: 'Um conjurador capaz de ajudá-lo a lançar suas magias.',
      iniciante: {
        text: 'O custo para lançar suas magias de 1º círculo diminui –1 PM.',
        changes: []
      },
      veterano: {
        text: 'O custo para lançar suas magias de 1º e 2º círculos diminui –1 PM.',
        changes: []
      },
      mestre: {
        text: 'O custo para lançar suas magias de 1º e 2º círculos diminui –1 PM, e esta redução se torna cumulativa com outras reduções.',
        changes: []
      }
    }),
    parceiro('Ajudante', {
      page: 260,
      img: PARCEIRO_ICONS.ajudante,
      flavor: 'Um bardo, nobre ou sábio que ajuda com palavras firmes ou encorajadoras. As perícias são definidas pelo parceiro (não pode fornecer bônus em Luta ou Pontaria).',
      iniciante: {
        text: 'Você recebe +2 em duas perícias definidas pelo parceiro (exceto Luta ou Pontaria).',
        changes: []
      },
      veterano: {
        text: 'Você recebe +2 em três perícias definidas pelo parceiro (exceto Luta ou Pontaria).',
        changes: []
      },
      mestre: {
        text: 'Você recebe +4 em três perícias definidas pelo parceiro (exceto Luta ou Pontaria).',
        changes: []
      }
    }),
    parceiro('Assassino', {
      page: 260,
      img: PARCEIRO_ICONS.assassino,
      flavor: 'Um ladino ou outro tipo furtivo e letal.',
      iniciante: {
        text: 'Você pode usar a habilidade Ataque Furtivo +1d6. Se já possui a habilidade, o bônus é cumulativo.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' }
        ]
      },
      veterano: {
        text: 'Você pode usar Ataque Furtivo +1d6 (cumulativo) e recebe bônus por flanquear (+2 em testes de ataque corpo a corpo) contra um inimigo por rodada.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' },
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ]
      },
      mestre: {
        text: 'Você pode usar Ataque Furtivo +2d6 (cumulativo) e recebe bônus por flanquear (+2 em testes de ataque corpo a corpo) contra um inimigo por rodada.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2d6' },
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ]
      }
    }),
    parceiro('Atirador', {
      page: 261,
      img: PARCEIRO_ICONS.atirador,
      flavor: 'Um arqueiro, besteiro ou outro combatente à distância.',
      iniciante: {
        text: 'Uma vez por rodada, você recebe +1d6 em uma rolagem de dano à distância.',
        changes: [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '1d6' }
        ]
      },
      veterano: {
        text: 'Uma vez por rodada, você recebe +1d10 em uma rolagem de dano à distância.',
        changes: [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '1d10' }
        ]
      },
      mestre: {
        text: 'Uma vez por rodada, você recebe +2d8 em uma rolagem de dano à distância.',
        changes: [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2d8' }
        ]
      }
    }),
    parceiro('Combatente', {
      page: 261,
      img: PARCEIRO_ICONS.combatente,
      flavor: 'Um bucaneiro, guerreiro, paladino ou animal de caça.',
      iniciante: {
        text: 'Você recebe +2 em testes de ataque.',
        changes: [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ]
      },
      veterano: {
        text: 'Você recebe +3 em testes de ataque.',
        changes: [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '3' }
        ]
      },
      mestre: {
        text: 'Você recebe +4 em testes de ataque e, uma vez por rodada, pode gastar 5 PM para fazer um ataque extra.',
        changes: [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '4' }
        ]
      }
    }),
    parceiro('Destruidor', {
      page: 261,
      img: PARCEIRO_ICONS.destruidor,
      flavor: 'Um arcanista ou inventor especializado em dano elemental.',
      iniciante: {
        text: 'Uma vez por rodada, como uma ação livre, você pode gastar 1 PM para causar 2d6 pontos de dano de ácido, eletricidade, fogo ou frio (de acordo com o parceiro) em um alvo em alcance curto.',
        changes: []
      },
      veterano: {
        text: 'Como Iniciante, mas você também pode gastar 2 PM para causar 4d6 pontos de dano.',
        changes: []
      },
      mestre: {
        text: 'Como Veterano, mas você também pode gastar 4 PM para causar 6d6 pontos de dano em uma área de 6m de raio em alcance médio.',
        changes: []
      }
    }),
    parceiro('Fortão', {
      page: 261,
      img: PARCEIRO_ICONS.fortao,
      flavor: 'Um bárbaro, lutador ou outro tipo que bate primeiro e pensa depois.',
      iniciante: {
        text: 'Uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ]
      },
      veterano: {
        text: 'Uma vez por rodada, você recebe +1d12 em uma rolagem de dano corpo a corpo.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d12' }
        ]
      },
      mestre: {
        text: 'Uma vez por rodada, você recebe +3d6 em uma rolagem de dano corpo a corpo.',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '3d6' }
        ]
      }
    }),
    parceiro('Guardião', {
      page: 261,
      img: PARCEIRO_ICONS.guardiao,
      flavor: 'Um cavaleiro, cão de guarda ou outro NPC cuja função primária é proteger.',
      iniciante: {
        text: 'Você recebe +2 na Defesa.',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      },
      veterano: {
        text: 'Você recebe +3 na Defesa.',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '3' }
        ]
      },
      mestre: {
        text: 'Você recebe +4 na Defesa e +2 em testes de resistência.',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '4' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ]
      }
    }),
    parceiro('Magivocador', {
      page: 261,
      img: PARCEIRO_ICONS.magivocador,
      flavor: 'Um conjurador especializado em magias ofensivas.',
      iniciante: {
        text: 'O dano de suas magias aumenta em +1 dado do mesmo tipo.',
        changes: []
      },
      veterano: {
        text: 'O dano de suas magias aumenta em +1 dado do mesmo tipo e a CD para resistir a suas magias aumenta em +1.',
        changes: [
          { key: 'system.attributes.cd', mode: 2, value: '1' }
        ]
      },
      mestre: {
        text: 'O dano de suas magias aumenta em +2 dados do mesmo tipo e a CD para resistir a suas magias aumenta em +2.',
        changes: [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ]
      }
    }),
    parceiro('Médico', {
      page: 261,
      img: PARCEIRO_ICONS.medico,
      flavor: 'Um clérigo, druida, herbalista ou outro NPC com capacidades curativas.',
      iniciante: {
        text: 'Uma vez por rodada você pode gastar 1 PM para curar 1d8+1 PV de uma criatura adjacente.',
        changes: []
      },
      veterano: {
        text: 'Como Iniciante, mas você pode gastar 3 PM para curar 3d8+3 PV ou remover uma condição prejudicial (como abalado ou fatigado).',
        changes: []
      },
      mestre: {
        text: 'Como Veterano, mas você também pode gastar 5 PM para curar 6d8+6 PV.',
        changes: []
      }
    }),
    parceiro('Perseguidor', {
      page: 261,
      img: PARCEIRO_ICONS.perseguidor,
      flavor: 'Um caçador, animal farejador ou outro especialista em localizar alvos.',
      iniciante: {
        text: 'Você recebe +2 em Percepção e Sobrevivência.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      veterano: {
        text: 'Você recebe +2 em Percepção e Sobrevivência e pode usar Sentidos Aguçados.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      },
      mestre: {
        text: 'Você recebe +2 em Percepção e Sobrevivência, pode usar Sentidos Aguçados e pode usar Percepção às Cegas.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ]
      }
    }),
    parceiro('Vigilante', {
      page: 261,
      img: PARCEIRO_ICONS.vigilante,
      flavor: 'Um vigia ou animal de guarda, sempre atento aos arredores.',
      iniciante: {
        text: 'Você recebe +2 em Percepção e Iniciativa.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inic.outros', mode: 2, value: '2' }
        ]
      },
      veterano: {
        text: 'Você recebe +2 em Percepção e Iniciativa e pode usar Esquiva Sobrenatural.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inic.outros', mode: 2, value: '2' }
        ]
      },
      mestre: {
        text: 'Você recebe +2 em Percepção e Iniciativa, pode usar Esquiva Sobrenatural e pode usar Olhos nas Costas.',
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inic.outros', mode: 2, value: '2' }
        ]
      }
    })
  ];

  const montarias = [
    montaria('Cavalo', {
      page: 262,
      tamanho: 'Grande',
      img: PARCEIRO_ICONS.cavalo,
      flavor: 'A montaria mais comum do Reinado.',
      nota: 'Estas estatísticas também se aplicam a pôneis (tamanho Médio).',
      iniciante: {
        text: 'Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      veterano: {
        text: 'Seu deslocamento muda para 15m, você recebe uma ação de movimento extra por turno (apenas para se deslocar) e recebe +2 em ataques corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ]
      },
      mestre: {
        text: 'Seu deslocamento muda para 15m, você recebe +2 em ataques corpo a corpo e recebe duas ações de movimento extras por turno (apenas para se deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ]
      }
    }),
    montaria('Cão de Caça', {
      page: 262,
      tamanho: 'Médio ou Pequeno',
      img: PARCEIRO_ICONS.caoDeCaca,
      flavor: 'Cães de porte adequado são montarias comuns para personagens Pequenos ou Minúsculos.',
      iniciante: {
        text: 'Seu deslocamento muda para 9m, você pode usar faro e recebe uma ação de movimento extra por turno (apenas para se deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]
      },
      veterano: {
        text: 'Seu deslocamento muda para 12m, você pode usar faro, recebe uma ação de movimento extra por turno (apenas para se deslocar) e recebe +2 na Defesa.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      },
      mestre: {
        text: 'Como Veterano; além disso, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]
      }
    }),
    montaria('Lobo-das-Cavernas', {
      page: 262,
      tamanho: 'Grande',
      img: PARCEIRO_ICONS.loboDasCavernas,
      flavor: 'Primos primitivos e maiores dos lobos comuns, lobos-das-cavernas são usados como montaria por goblinoides e aventureiros selvagens.',
      nota: 'Estas estatísticas também se aplicam a lobos comuns (tamanho Médio).',
      iniciante: {
        text: 'Seu deslocamento muda para 12m e você recebe uma ação de movimento extra por turno (apenas para se deslocar).',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]
      },
      veterano: {
        text: 'Seu deslocamento muda para 15m, você recebe uma ação de movimento extra por turno (apenas para se deslocar) e, uma vez por rodada, recebe +1d8 em uma rolagem de dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ]
      },
      mestre: {
        text: 'Como Veterano; além disso, uma vez por rodada, quando acerta um ataque corpo a corpo, você pode fazer a manobra derrubar como uma ação livre.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ]
      }
    }),
    montaria('Grifo', {
      page: 262,
      tamanho: 'Grande',
      img: PARCEIRO_ICONS.grifo,
      flavor: 'Esta fera majestosa é muito cobiçada por heróis.',
      iniciante: {
        text: 'Uma vez por rodada, você recebe +1d8 em uma rolagem de dano corpo a corpo (um grifo iniciante é um filhote e não pode ser usado como montaria).',
        changes: [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ]
      },
      veterano: {
        text: 'Pode ser usado como montaria, mudando seu deslocamento para voo 18m, e uma vez por rodada você recebe +1d8 em uma rolagem de dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '18' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ]
      },
      mestre: {
        text: 'Como Veterano; além disso, você recebe uma ação de movimento extra por turno (apenas para se deslocar).',
        changes: [
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '18' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ]
      }
    }),
    montaria('Gorlogg', {
      page: 262,
      tamanho: 'Grande',
      img: PARCEIRO_ICONS.gorlogg,
      flavor: 'Esta besta primitiva é usada como montaria pelos mais selvagens.',
      iniciante: {
        text: 'Seu deslocamento muda para 12m e, uma vez por rodada, você recebe +1d6 em uma rolagem de dano corpo a corpo.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' }
        ]
      },
      veterano: {
        text: 'Seu deslocamento muda para 12m e o bônus em rolagens de dano corpo a corpo (1×/rodada) muda para +1d10.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d10' }
        ]
      },
      mestre: {
        text: 'Seu deslocamento muda para 15m e o bônus em rolagens de dano corpo a corpo (1×/rodada) muda para +2d8.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2d8' }
        ]
      }
    }),
    montaria('Trobo', {
      page: 262,
      tamanho: 'Grande',
      img: PARCEIRO_ICONS.trobo,
      flavor: 'Usados como animais de carga e tração, trobos também servem como montarias.',
      iniciante: {
        text: 'Seu deslocamento muda para 9m e você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +1 em testes de resistência.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
        ]
      },
      veterano: {
        text: 'Seu deslocamento muda para 12m, você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +2 em testes de resistência.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ]
      },
      mestre: {
        text: 'Seu deslocamento muda para 12m, você recebe uma ação de movimento extra por turno (apenas para se deslocar) e +5 em testes de resistência.',
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ]
      }
    })
  ];

  const familiares = [
    familiar('Borboleta', {
      img: PARCEIRO_ICONS.borboleta,
      beneficio: 'A CD dos testes de Vontade para resistir a suas magias aumenta em +1.'
    }),
    familiar('Cobra', {
      img: PARCEIRO_ICONS.cobra,
      beneficio: 'A CD dos testes de Fortitude para resistir a suas magias aumenta em +1.'
    }),
    familiar('Coruja', {
      img: PARCEIRO_ICONS.coruja,
      beneficio: 'Quando lança uma magia com alcance de toque, você pode pagar 1 PM para aumentar seu alcance para curto.'
    }),
    familiar('Corvo', {
      img: PARCEIRO_ICONS.corvo,
      beneficio: 'Quando faz um teste de Misticismo ou Vontade, você pode pagar 1 PM para rolar dois dados e usar o melhor resultado.'
    }),
    familiar('Falcão', {
      img: PARCEIRO_ICONS.falcao,
      beneficio: 'Você não pode ser surpreendido e nunca fica desprevenido.'
    }),
    familiar('Gato', {
      img: PARCEIRO_ICONS.gato,
      beneficio: 'Você recebe visão no escuro e +2 em Furtividade.',
      changes: [
        { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
      ]
    }),
    familiar('Lagarto', {
      img: PARCEIRO_ICONS.lagarto,
      beneficio: 'A CD dos testes de Reflexos para resistir a suas magias aumenta em +1.'
    }),
    familiar('Morcego', {
      img: PARCEIRO_ICONS.morcego,
      beneficio: 'Você adquire percepção às cegas em alcance curto.'
    }),
    familiar('Rato', {
      img: PARCEIRO_ICONS.rato,
      beneficio: 'Você pode usar seu atributo-chave em Fortitude, no lugar de Constituição.'
    }),
    familiar('Sapo', {
      img: PARCEIRO_ICONS.sapo,
      beneficio: 'Você soma seu atributo-chave ao seu total de pontos de vida (cumulativo).'
    })
  ];

  return [...parceiros, ...montarias, ...familiares];
}

module.exports = buildParceiros;
