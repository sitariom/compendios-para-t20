#!/usr/bin/env node
/**
 * Habilidades e Poderes de Raça declarativos v3.1.1 — Tormenta 20: Livro Básico (JdA)
 * Capítulo 1: Raças (pp. 18–31; PDF pp. 24–37)
 *
 * Cobre 100% das 17 raças (55 habilidades raciais):
 *  humano (1), anao (4), dahllan (3), elfo (3), goblin (4), lefou (2),
 *  minotauro (4), qareen (3), golem (4), hynne (3), kliren (4), medusa (3),
 *  osteon (4), sereia (3), silfide (3), suraggel (3), trog (4).
 *
 * Desambiguações contra poderes de classe/gerais existentes:
 *  - `Empatia Selvagem (Dahllan)` (evita colisão com Caçador/Druida)
 *  - `Engenhosidade (Kliren)` (evita colisão com Inventor)
 *  - `Luz Sagrada (Aggelus)` e `Sombras Profanas (Sulfure)` (sub-linhagens Suraggel)
 *
 * Exporta `buildPoderesRacas()` (também como `module.exports`) retornando
 * entradas `{ item, effects }` com `type: 'poder'`, `system.tipo: 'racial'`,
 * `system.subtipo: '<racaSlug>'`, `system.chatFlavor: ''`.
 */

const { makePowerEntry, buildActiveEffect, ICONS } = require('./helpers');

const R = (slug) => `systems/tormenta20/icons/racas/${slug}.webp`;

const RACE_ICO = {
  humano: R('humano'),
  anao: R('anao'),
  dahllan: R('dahllan'),
  elfo: R('elfo'),
  goblin: R('goblin'),
  lefou: R('lefou'),
  minotauro: R('minotauro'),
  qareen: R('qareen'),
  golem: R('golem'),
  hynne: R('hynne'),
  kliren: R('kliren'),
  medusa: R('medusa'),
  osteon: R('osteon'),
  sereia: R('sereia'),
  silfide: R('silfide'),
  suraggel: R('suraggel'),
  trog: R('trog'),
  // Ícones específicos verificados em scripts/valid-system-icons.json
  empatiaSelvagem: 'systems/tormenta20/icons/poderes/classes/conjuradores/empatia-selvagem.webp',
  engenhosidade: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhosidade.webp',
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  medoAltura: 'systems/tormenta20/icons/poderes/ameacas/medo-de-altura.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  olhar: 'systems/tormenta20/icons/poderes/ameacas/olhar-petrificante.webp',
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  soproGas: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp'
};

function fx(name, img, description, changes, disabled = false) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled,
    description,
    origin: name,
    changes
  });
}

function fxOn(name, img, description, changes) {
  return fx(name, img, description, changes, false);
}

function fxOff(name, img, description, changes) {
  return fx(name, img, description, changes, true);
}

function racPower(subtipo, name, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  magico = false,
  img = null,
  effects = []
}) {
  const chosenImg = img || RACE_ICO[subtipo] || ICONS.svgSkills;
  const htmlDesc = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${htmlDesc}<p><em>Efeito mágico.</em></p>` : htmlDesc;
  const normEffects = effects.map((ef) => (ef.img ? ef : { ...ef, img: chosenImg }));
  return makePowerEntry({
    name,
    tipo: 'racial',
    subtipo,
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img: chosenImg,
    page,
    effects: normEffects
  });
}

function buildHumano() {
  const r = 'humano';
  return [
    racPower(r, 'Versátil', {
      page: 19,
      description: 'Você se torna treinado em duas perícias a sua escolha (não precisam ser da sua classe). Você pode trocar uma dessas perícias por um poder geral a sua escolha.'
    })
  ];
}

function buildAnao() {
  const r = 'anao';
  const ico = RACE_ICO.anao;
  return [
    racPower(r, 'Conhecimento das Rochas', {
      page: 20,
      description: 'Você recebe visão no escuro e +2 em testes de Percepção e Sobrevivência realizados no subterrâneo.',
      effects: [
        fxOff('Conhecimento das Rochas (+2 Percepção/Sobrevivência)', ico, 'Ative quando realizar testes de Percepção ou Sobrevivência no subterrâneo.', [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Devagar e Sempre', {
      page: 20,
      description: 'Seu deslocamento é 6m (em vez de 9m). Porém, seu deslocamento não é reduzido por uso de armadura ou excesso de carga.',
      effects: [
        fxOn('Devagar e Sempre (Deslocamento 6m)', ico, 'Deslocamento terrestre fixo de 6m, imune a redução por armadura ou excesso de carga.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '6' }
        ])
      ]
    }),
    racPower(r, 'Duro como Pedra', {
      page: 20,
      description: 'Você recebe +3 pontos de vida no 1º nível e +1 por nível seguinte.',
      effects: [
        fxOn('Duro como Pedra (+3 PV no 1º nível, +1/nível)', ico, 'Concede +3 pontos de vida no 1º nível e +1 PV por nível seguinte (2 + @nivel).', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '2 + @nivel' }
        ])
      ]
    }),
    racPower(r, 'Tradição de Heredrimm', {
      page: 20,
      description: 'Você é perito nas armas tradicionais anãs, seja por ter treinado com elas, seja por usá-las como ferramentas de ofício. Para você, todos os machados, martelos, marretas e picaretas são armas simples. Você recebe +2 em ataques com essas armas.',
      effects: [
        fxOff('Tradição de Heredrimm (+2 ataque)', ico, 'Ative ao atacar com machados, martelos, marretas ou picaretas.', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildDahllan() {
  const r = 'dahllan';
  const ico = RACE_ICO.dahllan;
  return [
    racPower(r, 'Amiga das Plantas', {
      page: 21,
      magico: true,
      description: 'Você pode lançar a magia <em>Controlar Plantas</em> (atributo-chave Sabedoria). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    }),
    racPower(r, 'Armadura de Allihanna', {
      page: 21,
      execucao: 'move',
      custo: 1,
      description: 'Você pode gastar uma ação de movimento e 1 PM para transformar sua pele em casca de árvore, recebendo +2 na Defesa até o fim da cena.',
      effects: [
        fxOff('Armadura de Allihanna (+2 Defesa)', ico, 'Ative ao gastar uma ação de movimento e 1 PM (+2 na Defesa até o fim da cena).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Empatia Selvagem (Dahllan)', {
      page: 21,
      img: RACE_ICO.empatiaSelvagem,
      description: 'Você pode se comunicar com animais por meio de linguagem corporal e vocalizações. Você pode usar Adestramento para mudar atitude e persuasão com animais (veja Diplomacia, p. 118). Caso receba esta habilidade novamente, recebe +2 em Adestramento.',
      effects: [
        fxOff('Empatia Selvagem (+2 Adestramento)', RACE_ICO.empatiaSelvagem, 'Ative caso receba Empatia Selvagem novamente por outra fonte.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildElfo() {
  const r = 'elfo';
  const ico = RACE_ICO.elfo;
  return [
    racPower(r, 'Graça de Glórienn', {
      page: 22,
      description: 'Seu deslocamento é 12m (em vez de 9m).',
      effects: [
        fxOn('Graça de Glórienn (Deslocamento 12m)', ico, 'Seu deslocamento terrestre base é 12m.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ])
      ]
    }),
    racPower(r, 'Sangue Mágico', {
      page: 22,
      description: 'Você recebe +1 ponto de mana por nível.',
      effects: [
        fxOn('Sangue Mágico (+1 PM/nível)', ico, 'Concede +1 ponto de mana por nível (@nivel).', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '@nivel' }
        ])
      ]
    }),
    racPower(r, 'Sentidos Élficos', {
      page: 22,
      description: 'Você recebe visão na penumbra e +2 em Misticismo e Percepção.',
      effects: [
        fxOn('Sentidos Élficos (+2 Misticismo e Percepção)', ico, 'Concede +2 em Misticismo e Percepção permanentemente.', [
          { key: 'system.pericias.mist.outros', mode: 2, value: '2' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildGoblin() {
  const r = 'goblin';
  const ico = RACE_ICO.goblin;
  return [
    racPower(r, 'Engenhoso', {
      page: 23,
      description: 'Você não sofre penalidades em testes de perícia por não usar ferramentas. Se usar a ferramenta necessária, recebe +2 no teste de perícia.',
      effects: [
        fxOff('Engenhoso (+2 com ferramenta)', ico, 'Ative quando realizar um teste de perícia usando a ferramenta necessária.', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Espelunqueiro', {
      page: 23,
      description: 'Você recebe visão no escuro e deslocamento de escalada igual ao seu deslocamento terrestre.',
      effects: [
        fxOn('Espelunqueiro (Escalada 9m)', ico, 'Deslocamento de escalada igual ao deslocamento terrestre (9m padrão). Ajuste se o deslocamento terrestre mudar.', [
          { key: 'system.attributes.movement.climb.base', mode: 5, value: '9' }
        ])
      ]
    }),
    racPower(r, 'Peste Esguia', {
      page: 23,
      description: 'Seu tamanho é Pequeno (veja a p. 106), mas seu deslocamento se mantém 9m. Apesar de pequenos, goblins são rápidos.',
      effects: [
        fxOn('Peste Esguia (Deslocamento 9m)', ico, 'Mantém deslocamento terrestre de 9m mesmo sendo de tamanho Pequeno.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ])
      ]
    }),
    racPower(r, 'Rato das Ruas', {
      page: 23,
      description: 'Você recebe +2 em Fortitude e sua recuperação de PV e PM nunca é inferior ao seu nível.',
      effects: [
        fxOn('Rato das Ruas (+2 Fortitude)', ico, 'Concede +2 em Fortitude permanentemente.', [
          { key: 'system.pericias.fort.outros', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildLefou() {
  const r = 'lefou';
  const ico = RACE_ICO.lefou;
  return [
    racPower(r, 'Cria da Tormenta', {
      page: 24,
      description: 'Você é uma criatura do tipo monstro e recebe +5 em testes de resistência contra efeitos causados por lefeu e pela Tormenta.',
      effects: [
        fxOff('Cria da Tormenta (+5 resistências vs. Tormenta)', ico, 'Ative em testes de resistência contra efeitos causados por lefeu e pela Tormenta.', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower(r, 'Deformidade', {
      page: 24,
      description: 'Todo lefou possui defeitos físicos que, embora desagradáveis, conferem certas vantagens. Você recebe +2 em duas perícias a sua escolha. Cada um desses bônus conta como um poder da Tormenta (exceto para perda de Carisma). Você pode trocar um desses bônus por um poder da Tormenta a sua escolha (ele também não conta para perda de Carisma).'
    })
  ];
}

function buildMinotauro() {
  const r = 'minotauro';
  const ico = RACE_ICO.minotauro;
  return [
    racPower(r, 'Chifres', {
      page: 25,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.chifres,
      description: 'Você possui uma arma natural de chifres (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os chifres.'
    }),
    racPower(r, 'Couro Rígido', {
      page: 25,
      description: 'Sua pele é dura como a de um touro. Você recebe +1 na Defesa.',
      effects: [
        fxOn('Couro Rígido (+1 Defesa)', ico, 'Concede +1 na Defesa permanentemente.', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    racPower(r, 'Faro', {
      page: 25,
      description: 'Você tem olfato apurado. Contra inimigos em alcance curto que não possa perceber, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.'
    }),
    racPower(r, 'Medo de Altura', {
      page: 25,
      img: RACE_ICO.medoAltura,
      description: 'Se estiver adjacente a uma queda de 3m ou mais de altura (como um buraco ou penhasco), você fica abalado.',
      effects: [
        fxOff('Medo de Altura (Abalado: -2 perícias)', RACE_ICO.medoAltura, 'Ative quando estiver adjacente a uma queda de 3m ou mais (condição abalado).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '-2' }
        ])
      ]
    })
  ];
}

function buildQareen() {
  const r = 'qareen';
  const ico = RACE_ICO.qareen;
  return [
    racPower(r, 'Desejos', {
      page: 26,
      execucao: 'free',
      custo: 0,
      description: 'Se lançar uma magia que alguém tenha pedido desde seu último turno, o custo da magia diminui em –1 PM. Fazer um desejo ao qareen é uma ação livre.',
      effects: [
        fxOff('Desejos (–1 PM em magia pedida)', ico, 'Ative ao lançar uma magia que alguém tenha pedido desde seu último turno.', [
          { key: 'system.modificadores.custoPM', mode: 2, value: '-1' }
        ])
      ]
    }),
    racPower(r, 'Resistência Elemental', {
      page: 26,
      description: 'Conforme sua ascendência, você recebe redução 10 a um tipo de dano. Escolha uma: frio (qareen da água), eletricidade (do ar), fogo (do fogo), ácido (da terra), luz (da luz) ou trevas (qareen das trevas).',
      effects: [
        fxOff('Resistência Elemental — Água (RD Frio 10)', ico, 'Ative se sua ascendência for qareen da água.', [
          { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '10' }
        ]),
        fxOff('Resistência Elemental — Ar (RD Eletricidade 10)', ico, 'Ative se sua ascendência for qareen do ar.', [
          { key: 'system.tracos.resistencias.eletricidade.bonus', mode: 2, value: '10' }
        ]),
        fxOff('Resistência Elemental — Fogo (RD Fogo 10)', ico, 'Ative se sua ascendência for qareen do fogo.', [
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '10' }
        ]),
        fxOff('Resistência Elemental — Terra (RD Ácido 10)', ico, 'Ative se sua ascendência for qareen da terra.', [
          { key: 'system.tracos.resistencias.acido.bonus', mode: 2, value: '10' }
        ]),
        fxOff('Resistência Elemental — Luz (RD Luz 10)', ico, 'Ative se sua ascendência for qareen da luz.', [
          { key: 'system.tracos.resistencias.luz.bonus', mode: 2, value: '10' }
        ]),
        fxOff('Resistência Elemental — Trevas (RD Trevas 10)', ico, 'Ative se sua ascendência for qareen das trevas.', [
          { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '10' }
        ])
      ]
    }),
    racPower(r, 'Tatuagem Mística', {
      page: 26,
      magico: true,
      description: 'Você pode lançar uma magia de 1º círculo a sua escolha (atributo-chave Carisma). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    })
  ];
}

function buildGolem() {
  const r = 'golem';
  const ico = RACE_ICO.golem;
  return [
    racPower(r, 'Chassi', {
      page: 27,
      description: 'Seu corpo artificial é resistente, mas rígido. Seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Você recebe +2 na Defesa, mas possui penalidade de armadura –2. Você leva um dia para vestir ou remover uma armadura (pois precisa acoplar as peças dela a seu chassi). Por ser acoplada, sua armadura não conta no limite de itens que você pode usar (mas você continua só podendo usar uma armadura).',
      effects: [
        fxOn('Chassi (Desloc. 6m, +2 Def, –2 PDA)', ico, 'Deslocamento fixo 6m, +2 na Defesa e penalidade de armadura –2 (Acrobacia, Furtividade, Ladinagem).', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '6' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
        ])
      ]
    }),
    racPower(r, 'Criatura Artificial', {
      page: 27,
      description: 'Você é uma criatura do tipo construto. Recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos e de veneno. Além disso, não precisa respirar, alimentar-se ou dormir, mas não se beneficia de cura mundana e de itens da categoria alimentação. Você precisa ficar inerte por oito horas por dia para recarregar sua fonte de energia. Se fizer isso, recupera PV e PM por descanso em condições normais (golens não são afetados por condições boas ou ruins de descanso). Por fim, a perícia Cura não funciona em você, mas Ofício (artesão) pode ser usada no lugar dela.'
    }),
    racPower(r, 'Fonte Elemental', {
      page: 27,
      description: 'Você possui um espírito elemental preso em seu corpo. Escolha entre água (frio), ar (eletricidade), fogo (fogo) e terra (ácido). Você é imune a dano desse tipo. Se fosse sofrer dano mágico desse tipo, em vez disso cura PV em quantidade igual à metade do dano.',
      effects: [
        fxOff('Fonte Elemental — Água (Imune a Frio)', ico, 'Ative se seu espírito elemental for da água (cura metade do dano mágico de frio).', [
          { key: 'system.tracos.resistencias.frio.imunidade', mode: 5, value: 'true' }
        ]),
        fxOff('Fonte Elemental — Ar (Imune a Eletricidade)', ico, 'Ative se seu espírito elemental for do ar (cura metade do dano mágico de eletricidade).', [
          { key: 'system.tracos.resistencias.eletricidade.imunidade', mode: 5, value: 'true' }
        ]),
        fxOff('Fonte Elemental — Fogo (Imune a Fogo)', ico, 'Ative se seu espírito elemental for do fogo (cura metade do dano mágico de fogo).', [
          { key: 'system.tracos.resistencias.fogo.imunidade', mode: 5, value: 'true' }
        ]),
        fxOff('Fonte Elemental — Terra (Imune a Ácido)', ico, 'Ative se seu espírito elemental for da terra (cura metade do dano mágico de ácido).', [
          { key: 'system.tracos.resistencias.acido.imunidade', mode: 5, value: 'true' }
        ])
      ]
    }),
    racPower(r, 'Propósito de Criação', {
      page: 27,
      description: 'Você foi construído “pronto” para um propósito específico e não teve uma infância. Você não tem direito a escolher uma origem, mas recebe um poder geral a sua escolha.'
    })
  ];
}

function buildHynne() {
  const r = 'hynne';
  const ico = RACE_ICO.hynne;
  return [
    racPower(r, 'Arremessador', {
      page: 28,
      description: 'Quando faz um ataque à distância com uma funda ou uma arma de arremesso, seu dano aumenta em um passo.'
    }),
    racPower(r, 'Pequeno e Rechonchudo', {
      page: 28,
      description: 'Seu tamanho é Pequeno (veja a p. 106) e seu deslocamento é 6m. Você recebe +2 em Enganação e pode usar Destreza como atributo-chave de Atletismo (em vez de Força).',
      effects: [
        fxOn('Pequeno e Rechonchudo (6m, +2 Enganação, Atletismo Des)', ico, 'Deslocamento terrestre 6m, +2 em Enganação e usa Destreza em Atletismo.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '6' },
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
          { key: 'system.pericias.atle.atributo', mode: 5, value: 'des' }
        ])
      ]
    }),
    racPower(r, 'Sorte Salvadora', {
      page: 28,
      execucao: 'reaction',
      custo: 1,
      description: 'Quando faz um teste de resistência, você pode gastar 1 PM para rolar este teste novamente.'
    })
  ];
}

function buildKliren() {
  const r = 'kliren';
  return [
    racPower(r, 'Híbrido', {
      page: 28,
      description: 'Sua natureza multifacetada fez com que você aprendesse conhecimentos variados. Você se torna treinado em uma perícia a sua escolha (não precisa ser da sua classe).'
    }),
    racPower(r, 'Engenhosidade (Kliren)', {
      page: 28,
      execucao: 'free',
      custo: 2,
      img: RACE_ICO.engenhosidade,
      description: 'Quando faz um teste de perícia, você pode gastar 2 PM para somar sua Inteligência no teste. Você não pode usar esta habilidade em testes de ataque. Caso receba esta habilidade novamente, seu custo é reduzido em –1 PM.',
      effects: [
        fxOff('Engenhosidade (Kliren) (+Int em perícia)', RACE_ICO.engenhosidade, 'Ative ao gastar 2 PM em um teste de perícia (exceto ataques).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '@int' }
        ])
      ]
    }),
    racPower(r, 'Ossos Frágeis', {
      page: 28,
      description: 'Você sofre 1 ponto de dano adicional por dado de dano de impacto. Por exemplo, se for atingido por uma clava (dano 1d6), sofre 1d6+1 pontos de dano. Se cair de 3m de altura (dano 2d6), sofre 2d6+2 pontos de dano.'
    }),
    racPower(r, 'Vanguardista', {
      page: 28,
      description: 'Você recebe proficiência em armas de fogo e +2 em Ofício (um qualquer, a sua escolha).'
    })
  ];
}

function buildMedusa() {
  const r = 'medusa';
  return [
    racPower(r, 'Cria de Megalokk', {
      page: 29,
      description: 'Você é uma criatura do tipo monstro e recebe visão no escuro.'
    }),
    racPower(r, 'Natureza Venenosa', {
      page: 29,
      execucao: 'move',
      custo: 1,
      img: RACE_ICO.veneno,
      description: 'Você recebe resistência a veneno +5 e pode gastar uma ação de movimento e 1 PM para envenenar uma arma que esteja usando. A arma causa perda de 1d12 pontos de vida. O veneno dura até você acertar um ataque ou até o fim da cena (o que acontecer primeiro). <em>Veneno.</em>',
      effects: [
        fxOff('Natureza Venenosa (+5 resistência vs. veneno)', RACE_ICO.veneno, 'Ative em testes de resistência contra veneno.', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower(r, 'Olhar Atordoante', {
      page: 29,
      execucao: 'move',
      custo: 1,
      img: RACE_ICO.olhar,
      description: 'Você pode gastar uma ação de movimento e 1 PM para forçar uma criatura em alcance curto a fazer um teste de Fortitude (CD Car). Se a criatura falhar, fica atordoada por uma rodada (apenas uma vez por cena).'
    })
  ];
}

function buildOsteon() {
  const r = 'osteon';
  const ico = RACE_ICO.osteon;
  return [
    racPower(r, 'Armadura Óssea', {
      page: 29,
      description: 'Você recebe redução de corte, frio e perfuração 5.',
      effects: [
        fxOn('Armadura Óssea (RD 5 corte/frio/perfuração)', ico, 'Concede redução de dano 5 contra corte, frio e perfuração.', [
          { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.perfuracao.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower(r, 'Memória Póstuma', {
      page: 29,
      description: 'Você se torna treinado em uma perícia (não precisa ser da sua classe) ou recebe um poder geral a sua escolha. Como alternativa, você pode ser um osteon de outra raça humanoide que não humano. Neste caso, ganha uma habilidade dessa raça a sua escolha. Se a raça era de tamanho diferente de Médio, você também possui sua categoria de tamanho.'
    }),
    racPower(r, 'Natureza Esquelética', {
      page: 29,
      description: 'Você é uma criatura do tipo morto-vivo. Recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno. Além disso, não precisa respirar, alimentar-se ou dormir. Por fim, efeitos mágicos de cura de luz causam dano a você e você não se beneficia de itens da categoria alimentação, mas dano de trevas recupera seus PV.'
    }),
    racPower(r, 'Preço da Não Vida', {
      page: 29,
      description: 'Você precisa passar oito horas sob a luz de estrelas ou no subterrâneo. Se fizer isso, recupera PV e PM por descanso em condições normais (osteon não são afetados por condições boas ou ruins de descanso). Caso contrário, sofre os efeitos de fome.'
    })
  ];
}

function buildSereia() {
  const r = 'sereia';
  const ico = RACE_ICO.sereia;
  return [
    racPower(r, 'Canção dos Mares', {
      page: 30,
      magico: true,
      description: 'Você pode lançar duas das magias a seguir: <em>Amedrontar</em>, <em>Comando</em>, <em>Despedaçar</em>, <em>Enfeitiçar</em>, <em>Hipnotismo</em> ou <em>Sono</em> (atributo-chave Carisma). Caso aprenda novamente uma dessas magias, seu custo diminui em –1 PM.'
    }),
    racPower(r, 'Mestre do Tridente', {
      page: 30,
      description: 'Para você, o tridente é uma arma simples. Além disso, você recebe +2 em rolagens de dano com azagaias, lanças e tridentes.',
      effects: [
        fxOff('Mestre do Tridente (+2 dano)', ico, 'Ative ao atacar com azagaias, lanças ou tridentes.', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Transformação Anfíbia', {
      page: 30,
      description: 'Você pode respirar debaixo d’água e possui uma cauda que fornece deslocamento de natação 12m. Quando fora d’água, sua cauda desaparece e dá lugar a pernas (deslocamento 9m). Se permanecer mais de um dia sem contato com água, você não recupera PM com descanso até voltar para a água (ou, pelo menos, tomar um bom banho!).',
      effects: [
        fxOn('Transformação Anfíbia (Natação 12m / Terra 9m)', ico, 'Deslocamento de natação 12m e terrestre 9m.', [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '12' },
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ])
      ]
    })
  ];
}

function buildSilfide() {
  const r = 'silfide';
  return [
    racPower(r, 'Asas de Borboleta', {
      page: 30,
      img: RACE_ICO.asas,
      description: 'Seu tamanho é Minúsculo. Você pode pairar a 1,5m do chão com deslocamento 9m. Isso permite que você ignore terreno difícil e o torna imune a dano por queda (a menos que esteja inconsciente). Você pode gastar 1 PM por rodada para voar com deslocamento de 12m.',
      effects: [
        fxOn('Asas de Borboleta (Pairar 9m)', RACE_ICO.asas, 'Paira a 1,5m do chão com deslocamento 9m, ignorando terreno difícil e dano de queda.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ]),
        fxOff('Asas de Borboleta (Voo 12m — 1 PM/rodada)', RACE_ICO.asas, 'Ative ao gastar 1 PM por rodada para voar com deslocamento de 12m.', [
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
        ])
      ]
    }),
    racPower(r, 'Espírito da Natureza', {
      page: 30,
      description: 'Você é uma criatura do tipo espírito, recebe visão na penumbra e pode falar com animais livremente.'
    }),
    racPower(r, 'Magia das Fadas', {
      page: 30,
      magico: true,
      description: 'Você pode lançar duas das magias a seguir (atributo-chave Carisma): <em>Criar Ilusão</em>, <em>Enfeitiçar</em>, <em>Luz</em> (como uma magia arcana) e <em>Sono</em>. Caso aprenda novamente uma dessas magias, seu custo diminui em –1 PM.'
    })
  ];
}

function buildSuraggel() {
  const r = 'suraggel';
  const ico = RACE_ICO.suraggel;
  return [
    racPower(r, 'Herança Divina', {
      page: 31,
      description: 'Você é uma criatura do tipo espírito e recebe visão no escuro.'
    }),
    racPower(r, 'Luz Sagrada (Aggelus)', {
      page: 31,
      magico: true,
      description: 'Você recebe +2 em Diplomacia e Intuição. Além disso, pode lançar <em>Luz</em> (como uma magia divina; atributo-chave Carisma). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.',
      effects: [
        fxOn('Luz Sagrada (+2 Diplomacia e Intuição)', ico, 'Concede +2 em Diplomacia e Intuição permanentemente.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.intu.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Sombras Profanas (Sulfure)', {
      page: 31,
      magico: true,
      description: 'Você recebe +2 em Enganação e Furtividade. Além disso, pode lançar <em>Escuridão</em> (como uma magia divina; atributo-chave Inteligência). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.',
      effects: [
        fxOn('Sombras Profanas (+2 Enganação e Furtividade)', ico, 'Concede +2 em Enganação e Furtividade permanentemente.', [
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildTrog() {
  const r = 'trog';
  const ico = RACE_ICO.trog;
  return [
    racPower(r, 'Mau Cheiro', {
      page: 31,
      execucao: 'action',
      custo: 2,
      img: RACE_ICO.soproGas,
      description: 'Você pode gastar uma ação padrão e 2 PM para expelir um gás fétido. Todas as criaturas (exceto trogs) em alcance curto devem passar em um teste de Fortitude contra veneno (CD Con) ou ficarão enjoadas durante 1d6 rodadas. Uma criatura que passe no teste de resistência fica imune a esta habilidade por um dia.'
    }),
    racPower(r, 'Mordida', {
      page: 31,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.mordida,
      description: 'Você possui uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.'
    }),
    racPower(r, 'Reptiliano', {
      page: 31,
      description: 'Você é uma criatura do tipo monstro e recebe visão no escuro, +1 na Defesa e, se estiver sem armadura ou roupas pesadas, +5 em Furtividade.',
      effects: [
        fxOn('Reptiliano (+1 Defesa)', ico, 'Concede +1 na Defesa permanentemente.', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ]),
        fxOff('Reptiliano (+5 Furtividade sem armadura)', ico, 'Ative quando estiver sem armadura ou roupas pesadas.', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower(r, 'Sangue Frio', {
      page: 31,
      description: 'Você sofre 1 ponto de dano adicional por dado de dano de frio.'
    })
  ];
}

function buildPoderesRacas() {
  return [
    ...buildHumano(),
    ...buildAnao(),
    ...buildDahllan(),
    ...buildElfo(),
    ...buildGoblin(),
    ...buildLefou(),
    ...buildMinotauro(),
    ...buildQareen(),
    ...buildGolem(),
    ...buildHynne(),
    ...buildKliren(),
    ...buildMedusa(),
    ...buildOsteon(),
    ...buildSereia(),
    ...buildSilfide(),
    ...buildSuraggel(),
    ...buildTrog()
  ];
}

module.exports = buildPoderesRacas;
module.exports.buildPoderesRacas = buildPoderesRacas;
