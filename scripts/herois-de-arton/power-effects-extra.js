/**
 * ActiveEffects complementares auditados (chaves oficiais tormenta20 1.5.015)
 * para os 5 módulos de poderes/origens de PUB-HEROIS-DE-ARTON.
 *
 * Regras:
 * - disabled: false apenas para bônus passivos incondicionais.
 * - disabled: true para efeitos condicionais, ativáveis, de forma, aura, combinação ou escolha.
 * - NUNCA usar pericias.atr.* nem atributos.(mentais|fisicos).
 * - criticoM é emitido exclusivamente com onuse: true.
 */

const { buildActiveEffect } = require('./helpers');

function mk(name, img, description, origin, changes, { disabled = true, onuse = false } = {}) {
  const flags = onuse ? { tormenta20: { onuse: true } } : {};
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled,
    description,
    origin,
    flags,
    changes: changes.map(([key, value, mode = 2]) => ({
      key,
      mode,
      value: String(value),
      priority: 20
    }))
  });
}

// Cada entrada mapeia nome exato do item -> função (img, itemName) => ActiveEffect[]
const EXTRA_EFFECTS = {
  // =========================================================================
  // ORIGENS (items-origens.js)
  // =========================================================================
  'Curtume Mestre': (img, o) => [
    mk('Curtume Mestre (+1 Def armadura de couro)', img, 'Ative enquanto usar uma armadura de couro tratada por Curtume Mestre (+1 Defesa e –2 penalidade de armadura por 1 dia).', o, [
      ['system.attributes.defesa.outros', 1]
    ])
  ],
  'Tortura Calculada': (img, o) => [
    mk('Tortura Calculada (+1 margem vs. feridos)', img, 'Ative contra criaturas feridas (PV abaixo do total).', o, [
      ['criticoM', 1]
    ], { onuse: true })
  ],
  'Auxílio de Campanha': (img, o) => [
    mk('Auxílio de Campanha (+2 ataque adicional flanqueando)', img, 'Ative quando flanquear um inimigo (total +4 com o bônus normal de flanquear).', o, [
      ['system.modificadores.ataque.cac', 2]
    ])
  ],

  // =========================================================================
  // PODERES GERAIS (items-poderes-gerais.js)
  // =========================================================================
  'Precisão Letal': (img, o) => [
    mk('Precisão Letal (+1 margem de ameaça)', img, 'A margem de ameaça de seus ataques aumenta em +1.', o, [
      ['criticoM', 1]
    ], { disabled: false, onuse: true })
  ],
  'Foco em Habilidade': (img, o) => [
    mk('Foco em Habilidade (+2 CD)', img, 'Aumenta em +2 a CD da habilidade escolhida (não aplicável a magias).', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Especialização em Magia': (img, o) => [
    mk('Especialização em Magia (+2 CD)', img, 'Aumenta em +2 a CD da magia escolhida.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Simetria Radial': (img, o) => [
    mk('Simetria Radial (Imune a caído)', img, 'Você não pode ser flanqueado ou ficar caído, e recebe +5 para evitar ser agarrado.', o, [
      ['system.tracos.ic.value', 'caido']
    ], { disabled: false })
  ],

  // =========================================================================
  // RAÇAS & PODERES DE RAÇA (items-poderes-racas.js)
  // =========================================================================
  'Natureza: Vegetal (Duende)': (img, o) => [
    mk('Natureza Vegetal (Imune atordoado/metamorfose)', img, 'Imunidade a atordoamento e metamorfose.', o, [
      ['system.tracos.ic.value', 'atordoado'],
      ['system.tracos.ic.value', 'metamorfose']
    ], { disabled: false })
  ],
  'Ajudante Nato': (img, o) => [
    mk('Ajudante Nato (+1 ataque flanqueando)', img, 'Ative para aliados flanqueando com você (total +3 no ataque).', o, [
      ['system.modificadores.ataque.cac', 1]
    ])
  ],
  'Arma Natural Aprimorada': (img, o) => [
    mk('Arma Natural Aprimorada (+1 margem)', img, 'Ative ao atacar com a arma natural escolhida.', o, [
      ['criticoM', 1]
    ], { onuse: true })
  ],
  'Exaltação do Rejeitado': (img, o) => [
    mk('Exaltação do Rejeitado (+círculo em resistências)', img, 'Ative após lançar uma magia divina (ajuste o valor ao círculo da magia lançada).', o, [
      ['system.modificadores.pericias.resistencia', 1]
    ])
  ],
  'Fúria Natural': (img, o) => [
    mk('Fúria Natural (+1 margem em fúria)', img, 'Ative ao atacar com armas naturais enquanto estiver em fúria.', o, [
      ['criticoM', 1]
    ], { onuse: true })
  ],
  'Gavinhas': (img, o) => [
    mk('Gavinhas (+2 desarmar/derrubar)', img, 'Ative em testes de manobra para desarmar ou derrubar com as gavinhas sob Armadura de Allihanna.', o, [
      ['system.pericias.luta.outros', 2]
    ])
  ],
  'Golpe no Joelho': (img, o) => [
    mk('Golpe no Joelho (+2 margem)', img, 'Ative ao atacar uma criatura maior ocupando o mesmo espaço.', o, [
      ['criticoM', 2]
    ], { onuse: true })
  ],
  'Magia Ofídica': (img, o) => [
    mk('Magia Ofídica (+1 CD veneno por círculo)', img, 'Ajuste o valor ao total de círculos de magia que você lança.', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Marrada Poderosa': (img, o) => [
    mk('Marrada Poderosa (+2 ataque investida)', img, 'Ative durante uma investida com chifres (aplica +2 ao ataque extra).', o, [
      ['system.modificadores.ataque.cac', 2]
    ])
  ],
  'Protetor Táurico': (img, o) => [
    mk('Protetor Táurico (+5 Def cobertura leve)', img, 'Aplique no aliado Médio ou menor carregado.', o, [
      ['system.attributes.defesa.outros', 5]
    ])
  ],
  'Saliva Corrosiva': (img, o) => [
    mk('Saliva Corrosiva (+1d6 ácido)', img, 'Ative com mordida ou arma coberta de saliva corrosiva.', o, [
      ['system.modificadores.dano.cac', '1d6']
    ])
  ],

  // =========================================================================
  // TREINADOR & CLASSES VARIANTES (items-poderes-variantes.js)
  // =========================================================================
  'Direcionar': (img, o) => [
    mk('Direcionar (+Car em perícia do amigo)', img, 'Aplique no melhor amigo em alcance curto (2 PM).', o, [
      ['system.modificadores.pericias.geral', '@car']
    ])
  ],
  'Treino Especializado: Treino Intensivo': (img, o) => [
    mk('Treino Intensivo (RD 5 melhor amigo)', img, 'Aplique no melhor amigo (RD 5; 10 no 11º; 15 no 17º).', o, [
      ['system.tracos.resistencias.dano.bonus', 5]
    ])
  ],
  'Mascote': (img, o) => [
    mk('Mascote: Gekko Malhado (+2 Def e Reflexos)', img, 'Ative se seu mascote for Gekko Malhado.', o, [
      ['system.attributes.defesa.outros', 2],
      ['system.pericias.refl.outros', 2]
    ]),
    mk('Mascote: Camundongo Espiritual (+1 CD)', img, 'Ative se seu mascote for Camundongo Espiritual.', o, [
      ['system.attributes.cd', 1]
    ]),
    mk('Mascote: Minivaca (+1 ataque)', img, 'Ative se seu mascote for Minivaca (dobra em investidas).', o, [
      ['system.modificadores.ataque.geral', 1]
    ]),
    mk('Mascote: Ossinhos (RD 2 corte/frio/perf.)', img, 'Ative se seu mascote for Ossinhos.', o, [
      ['system.tracos.resistencias.corte.bonus', 2],
      ['system.tracos.resistencias.frio.bonus', 2],
      ['system.tracos.resistencias.perfuracao.bonus', 2]
    ])
  ],
  'Alado': (img, o) => [
    mk('Alado (Voo 15m)', img, 'Aplique no melhor amigo.', o, [
      ['system.attributes.movement.fly.base', 15, 5]
    ])
  ],
  'Amigo Feroz': (img, o) => [
    mk('Amigo Feroz (+2 ataque natural)', img, 'Aplique no melhor amigo (+2 em ataque e margem com armas naturais).', o, [
      ['system.modificadores.ataque.cac', 2]
    ])
  ],
  'Asas': (img, o) => [
    mk('Asas (Voo 12m)', img, 'Aplique no melhor amigo (1 PM/rodada para voar).', o, [
      ['system.attributes.movement.fly.base', 12, 5]
    ])
  ],
  'Deslocamento Especial': (img, o) => [
    mk('Deslocamento Especial (Escalada 12m)', img, 'Aplique no melhor amigo (ajuste para natação se escolhido).', o, [
      ['system.attributes.movement.climb.base', 12, 5]
    ])
  ],
  'Manobra Ensaiada': (img, o) => [
    mk('Manobra Ensaiada (+2 manobra)', img, 'Aplique no melhor amigo ao realizar a manobra ensaiada.', o, [
      ['system.pericias.luta.outros', 2]
    ])
  ],
  'Táticas de Matilha': (img, o) => [
    mk('Táticas de Matilha (+2 ataque/dano flanqueando)', img, 'Ative quando flanquear com o melhor amigo (total +4 no ataque).', o, [
      ['system.modificadores.ataque.cac', 2],
      ['system.modificadores.dano.cac', 2]
    ])
  ],
  'Treinamento Marcial': (img, o) => [
    mk('Treinamento Marcial (+2 ataque/dano)', img, 'Aplique no melhor amigo (+1 por patamar acima de iniciante).', o, [
      ['system.modificadores.ataque.cac', 2],
      ['system.modificadores.dano.cac', 2]
    ])
  ],
  'Ostentação': (img, o) => [
    mk('Ostentação (+1 CD burguês)', img, 'Ajuste de +1 até +3 conforme modificações ostentosas (ouro/gemas/mitral).', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Duelo (Duelista)': (img, o) => [
    mk('Duelo (+2 ataque/dano)', img, 'Ative contra o oponente escolhido (2 PM; +1/PM adicional nos níveis 6/11/16).', o, [
      ['system.modificadores.ataque.geral', 2],
      ['system.modificadores.dano.geral', 2]
    ])
  ],
  'Truques de Capa': (img, o) => [
    mk('Truque: Distração Oportuna (+5 Ref/Von)', img, 'Ative como reação (2 PM) usando capa esvoaçante.', o, [
      ['system.pericias.refl.outros', 5],
      ['system.pericias.vont.outros', 5]
    ]),
    mk('Truque: Efeito Dramático (+5 perícias Car)', img, 'Ative como ação livre (2 PM) nesse turno.', o, [
      ['system.pericias.atua.outros', 5],
      ['system.pericias.dipl.outros', 5],
      ['system.pericias.enga.outros', 5],
      ['system.pericias.inti.outros', 5],
      ['system.pericias.joga.outros', 5]
    ]),
    mk('Truque: Impulso (+9m desl., +5 Acro/Atle)', img, 'Ative como ação livre (2 PM) por 1 rodada.', o, [
      ['system.attributes.movement.walk.bonus', 9],
      ['system.pericias.acro.outros', 5],
      ['system.pericias.atle.outros', 5]
    ])
  ],
  'Técnica Avançada': (img, o) => [
    mk('Técnica Avançada: Clássica (+5 dano)', img, 'Ative se seguir a Escola Clássica de Duelo.', o, [
      ['system.modificadores.dano.cac', 5]
    ])
  ],
  'Sítio Sagrado': (img, o) => [
    mk('Sítio Sagrado (+Sab perícias no terreno)', img, 'Ative quando estiver em um terreno associado ao seu sítio sagrado.', o, [
      ['system.pericias.furt.outros', '@sab'],
      ['system.pericias.perc.outros', '@sab'],
      ['system.pericias.mist.outros', '@sab'],
      ['system.pericias.reli.outros', '@sab'],
      ['system.pericias.sobr.outros', '@sab']
    ])
  ],
  'Vínculo com a Terra': (img, o) => [
    mk('Vínculo com a Terra (–1 PM em magias)', img, 'Ative em terreno associado (altere para –2 dentro do sítio sagrado).', o, [
      ['system.modificadores.custoPM', -1]
    ])
  ],
  'Temperado pelo Clima': (img, o) => [
    mk('Temperado pelo Clima (RD 5)', img, 'Ajuste para o tipo de dano elemental do terreno do sítio sagrado.', o, [
      ['system.tracos.resistencias.dano.bonus', 5]
    ])
  ],
  'Sequência Especial': (img, o) => [
    mk('Sequência Especial (+1 ataque/dano)', img, 'Ajuste conforme o bônus acumulado na sequência.', o, [
      ['system.modificadores.ataque.geral', 1],
      ['system.modificadores.dano.geral', 1]
    ])
  ],
  'Machado de Pedra (Habilidade)': (img, o) => [
    mk('Machado de Pedra (+1 ataque/dano)', img, 'Ative ao empunhar armas da tradição, naturais ou desarmado.', o, [
      ['system.modificadores.ataque.geral', 1],
      ['system.modificadores.dano.geral', 1]
    ])
  ],
  'Tanga de Peles': (img, o) => [
    mk('Tanga de Peles (+Con na Defesa)', img, 'Ative se não estiver usando armadura (+1 adicional nos níveis 3/7/11/15/19).', o, [
      ['system.attributes.defesa.outros', '@con']
    ])
  ],
  'Fúria Primitiva': (img, o) => [
    mk('Fúria Primitiva (–1 PM Fúria)', img, 'Ative sem armadura empunhando arma de Machado de Pedra.', o, [
      ['system.modificadores.custoPM', -1]
    ])
  ],
  'Magificação': (img, o) => [
    mk('Magificação (+2 ataque/dano)', img, 'Ative com pelo menos 1 carga arcana e 1 marcial (+1 nos níveis 6/11/16).', o, [
      ['system.modificadores.ataque.geral', 2],
      ['system.modificadores.dano.geral', 2]
    ])
  ],
  'Bravado Magimarcial': (img, o) => [
    mk('Bravado Magimarcial (+1d6 dano)', img, 'Ative ao gastar 1 carga arcana em um ataque.', o, [
      ['system.modificadores.dano.geral', '1d6']
    ])
  ],
  'Dança Defensiva': (img, o) => [
    mk('Dança Defensiva (+5 resistência)', img, 'Ative ao gastar 1 carga marcial em um teste de resistência.', o, [
      ['system.modificadores.pericias.resistencia', 5]
    ]),
    mk('Dança Defensiva (RD 10)', img, 'Ative ao gastar 1 carga arcana contra um dano.', o, [
      ['system.tracos.resistencias.dano.bonus', 10]
    ])
  ],
  'Ritual do Lich': (img, o) => [
    mk('Ritual do Lich (+Int/Sab/Car, –Con, +5 Def, RD 10)', img, 'Ative após concluir o Ritual do Lich.', o, [
      ['system.atributos.int.bonus', 1],
      ['system.atributos.sab.bonus', 1],
      ['system.atributos.car.bonus', 1],
      ['system.atributos.con.bonus', -1],
      ['system.attributes.defesa.outros', 5],
      ['system.tracos.resistencias.dano.bonus', 10]
    ])
  ],
  'Ladainha de Combate': (img, o) => [
    mk('Ladainha de Combate (+1 ataque/dano/Def)', img, 'Ative enquanto na aura de 9m (+1 a cada 4 níveis pagando +2 PM).', o, [
      ['system.modificadores.ataque.geral', 1],
      ['system.modificadores.dano.geral', 1],
      ['system.attributes.defesa.outros', 1]
    ])
  ],
  'Vaso do Espírito': (img, o) => [
    mk('Vaso do Espírito (+Car em resistência)', img, 'Ative como reação (1 PM) em um teste de resistência.', o, [
      ['system.modificadores.pericias.resistencia', '@car']
    ])
  ],
  'Mártir': (img, o) => [
    mk('Mártir (+Car em resistência de aliado)', img, 'Aplique no aliado em alcance médio (1 PM).', o, [
      ['system.modificadores.pericias.resistencia', '@car']
    ])
  ],
  'Vingador Santificado': (img, o) => [
    mk('Vingador Santificado (RD 5 + Car)', img, 'Ative ao gastar +5 PM em Ladainha de Combate.', o, [
      ['system.tracos.resistencias.dano.bonus', '5 + @car']
    ])
  ],
  'Suserano': (img, o) => [
    mk('Suserano (+5 Dipl/Inti com vassalos)', img, 'Ative ao interagir com vassalos de seu suserano de nível inferior.', o, [
      ['system.pericias.dipl.outros', 5],
      ['system.pericias.inti.outros', 5]
    ])
  ],
  'Escudeiro Aprendiz': (img, o) => [
    mk('Escudeiro Aprendiz (+2 Def armadura pesada)', img, 'Ative usando armadura pesada (se já possuía proficiência).', o, [
      ['system.attributes.defesa.outros', 2]
    ])
  ],
  'Visconde': (img, o) => [
    mk('Visconde: Governante (+1 Int)', img, 'Ative se escolheu o Caminho do Governante.', o, [
      ['system.atributos.int.bonus', 1]
    ]),
    mk('Visconde: Soldado (+1 PV/nível)', img, 'Ative se escolheu o Caminho do Soldado (ajuste para o nível de vassalo).', o, [
      ['system.attributes.pv.bonus.total', '@nivel']
    ])
  ],
  'Marquês': (img, o) => [
    mk('Marquês: Soldado (RD 5 e +2 Def)', img, 'Ative se escolheu o Caminho do Soldado.', o, [
      ['system.tracos.resistencias.dano.bonus', 5],
      ['system.attributes.defesa.outros', 2]
    ]),
    mk('Marquês: Governante (+Car resistências)', img, 'Ative se escolheu o Caminho do Governante.', o, [
      ['system.modificadores.pericias.resistencia', '@car']
    ])
  ],
  'Charme': (img, o) => [
    mk('Charme (+Car em PM)', img, 'Você soma seu Carisma em seu total de PM.', o, [
      ['system.attributes.pm.bonus.total', '@car']
    ], { disabled: false })
  ],

  // =========================================================================
  // PODERES DE CLASSE (items-poderes-classes.js)
  // =========================================================================
  'Alquimia Arcana': (img, o) => [
    mk('Alquimia Arcana (+1 CD/círculo)', img, 'Ajuste conforme o maior círculo de magia que você acessa.', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Magia Performática (Arcanista)': (img, o) => [
    mk('Magia Performática (+1 CD)', img, 'Ative ao passar em Atuação (CD 20 + custo PM; +1 a cada 10 acima).', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'O Próprio Sangue': (img, o) => [
    mk('O Próprio Sangue (+2 CD)', img, 'Ative na magia aprendida novamente como feiticeiro.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Ampliar Brado': (img, o) => [
    mk('Ampliar Brado (+2 CD brados)', img, 'Ative ao emitir um brado.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Enigma do Aço': (img, o) => [
    mk('Enigma do Aço (+5 ataque mundano)', img, 'Ative ao empunhar uma arma mundana.', o, [
      ['system.modificadores.ataque.geral', 5]
    ])
  ],
  'Espiritualista': (img, o) => [
    mk('Espiritualista (+1 PM nível ímpar)', img, 'Você recebe +1 PM a cada nível ímpar.', o, [
      ['system.attributes.pm.bonus.total', 'ceil(@nivel / 2)']
    ], { disabled: false })
  ],
  'Fúria Elemental': (img, o) => [
    mk('Fúria Elemental (+1d12 dano)', img, 'Ative enquanto estiver em fúria (dano do elemento escolhido).', o, [
      ['system.modificadores.dano.geral', '1d12']
    ])
  ],
  'Impiedoso': (img, o) => [
    mk('Impiedoso (+2 ataque/dano/CD)', img, 'Ative contra criaturas vulneráveis.', o, [
      ['system.modificadores.ataque.geral', 2],
      ['system.modificadores.dano.geral', 2],
      ['system.attributes.cd', 2]
    ])
  ],
  'Invocar os Ancestrais': (img, o) => [
    mk('Invocar os Ancestrais (+2 dano)', img, 'Ajuste conforme o número de ancestrais adjacentes.', o, [
      ['system.modificadores.dano.geral', 2]
    ])
  ],
  'Rigidez Selvagem': (img, o) => [
    mk('Rigidez Selvagem (+2 Def/Fort/RD em fúria)', img, 'Ative em fúria (ajuste ao bônus atual da fúria).', o, [
      ['system.attributes.defesa.outros', 2],
      ['system.pericias.fort.outros', 2],
      ['system.tracos.resistencias.dano.bonus', 2]
    ])
  ],
  'Celebridade Artoniana': (img, o) => [
    mk('Celebridade Artoniana (+5 perícias vs. fã)', img, 'Ative contra a criatura que se revelou sua fã.', o, [
      ['system.modificadores.pericias.geral', 5]
    ])
  ],
  'Inspiração Resoluta': (img, o) => [
    mk('Inspiração Resoluta (+1 Def Inspiração)', img, 'Ative sob efeito de Inspiração (ajuste ao bônus atual).', o, [
      ['system.attributes.defesa.outros', 1]
    ])
  ],
  'Magia Performática (Bardo)': (img, o) => [
    mk('Magia Performática (+1 CD)', img, 'Ative ao passar em Atuação (CD 20 + custo PM; +1 a cada 10 acima).', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Música: Marcha Vitoriosa': (img, o) => [
    mk('Marcha Vitoriosa (+1 dano/10 Atuação)', img, 'Ajuste conforme o teste de Atuação (+1 a cada 10 pontos).', o, [
      ['system.modificadores.dano.geral', 1]
    ])
  ],
  'Triunfo do Amor': (img, o) => [
    mk('Triunfo do Amor (+1 PM/nível)', img, 'Ative após conquistar romanticamente um NPC (até 2× por aventura).', o, [
      ['system.attributes.pm.bonus.total', '@nivel']
    ])
  ],
  'Dançar nas Cordas': (img, o) => [
    mk('Dançar nas Cordas (+5 ataque)', img, 'Ative após passar pelo espaço do inimigo com Ataque Acrobático.', o, [
      ['system.modificadores.ataque.cac', 5]
    ])
  ],
  'Introdução Calorosa': (img, o) => [
    mk('Introdução Calorosa (+2 perícias Car)', img, 'Ative após Apresentar o próprio nome (ação de movimento).', o, [
      ['system.pericias.atua.outros', 2],
      ['system.pericias.dipl.outros', 2],
      ['system.pericias.enga.outros', 2],
      ['system.pericias.inti.outros', 2],
      ['system.pericias.joga.outros', 2]
    ]),
    mk('Introdução Calorosa (+2 dano)', img, 'Ative após Declarar uma ligação pessoal (ação padrão).', o, [
      ['system.modificadores.dano.geral', 2]
    ])
  ],
  'Lobo do Mar': (img, o) => [
    mk('Lobo do Mar (–1 PM Audácia)', img, 'Ative em um lugar no qual nunca esteve antes.', o, [
      ['system.modificadores.custoPM', -1]
    ])
  ],
  'Sucesso Atrai Sucesso': (img, o) => [
    mk('Sucesso Atrai Sucesso (+2 dano/crítico)', img, 'Ajuste conforme acertos críticos na cena (limite: Car).', o, [
      ['system.modificadores.dano.geral', 2]
    ])
  ],
  'Identificar Presas': (img, o) => [
    mk('Identificar Presas (+1 dano/informação)', img, 'Ajuste conforme informações obtidas ao identificar a espécie.', o, [
      ['system.modificadores.dano.geral', 1]
    ])
  ],
  'Lanceiro': (img, o) => [
    mk('Lanceiro (+2 ataque/dano com lanças)', img, 'Ative ao empunhar lanças (exceto montadas e de justa).', o, [
      ['system.modificadores.ataque.cac', 2],
      ['system.modificadores.dano.cac', 2]
    ])
  ],
  'Primeiro Sangue': (img, o) => [
    mk('Primeiro Sangue (+2 ataque 1ª rodada)', img, 'Ative na primeira rodada de cada combate.', o, [
      ['system.modificadores.ataque.geral', 2]
    ])
  ],
  'Sequência Dilaceradora': (img, o) => [
    mk('Sequência Dilaceradora (+2d8 dano)', img, 'Ative no segundo ataque de Ambidestria após acertar o primeiro (1 PM).', o, [
      ['system.modificadores.dano.geral', '2d8']
    ])
  ],
  'Tiro de Abate': (img, o) => [
    mk('Tiro de Abate (+2 ataque e margem à dist.)', img, 'Ative após usar a ação mirar.', o, [
      ['system.modificadores.ataque.ad', 2]
    ])
  ],
  'Tocaia Habilidosa': (img, o) => [
    mk('Tocaia Habilidosa (+1 CD/PM Marca da Presa)', img, 'Ajuste conforme PM gastos em Marca da Presa (dobra com Inimigo).', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Armas da Cavalaria': (img, o) => [
    mk('Armas da Cavalaria (+2 ataque/dano)', img, 'Ative ao empunhar espadas longas/bastardas, escudos, lanças montadas/justa, maças ou alabardas.', o, [
      ['system.modificadores.ataque.cac', 2],
      ['system.modificadores.dano.cac', 2]
    ])
  ],
  'Duelista Escudado': (img, o) => [
    mk('Duelista Escudado (RD = Duelo)', img, 'Ative empunhando escudo sob efeito de Duelo (ajuste ao bônus atual).', o, [
      ['system.tracos.resistencias.dano.bonus', 2]
    ])
  ],
  'Investida Convicta': (img, o) => [
    mk('Investida Convicta (+Car ataque/dano)', img, 'Ative durante uma investida (1 PM).', o, [
      ['system.modificadores.ataque.cac', '@car'],
      ['system.modificadores.dano.cac', '@car']
    ])
  ],
  'Paixão: Hospitalidade': (img, o) => [
    mk('Paixão: Hospitalidade (+Duelo Def/Resist.)', img, 'Ative na aura de 6m após evocar Hospitalidade (ajuste ao Duelo máx.).', o, [
      ['system.attributes.defesa.outros', 2],
      ['system.modificadores.pericias.resistencia', 2]
    ])
  ],
  'Paixão: Lealdade': (img, o) => [
    mk('Paixão: Lealdade (+Duelo ataque/dano)', img, 'Ative após evocar Lealdade (ajuste ao bônus máximo de Duelo).', o, [
      ['system.modificadores.ataque.geral', 2],
      ['system.modificadores.dano.geral', 2]
    ])
  ],
  'Postura de Combate: Quebra-Magia': (img, o) => [
    mk('Quebra-Magia (RM +2)', img, 'Ative assumindo a postura (+1 por PM adicional).', o, [
      ['system.modificadores.pericias.resistencia', 2]
    ])
  ],
  'Canalizar Concentrado': (img, o) => [
    mk('Canalizar Concentrado (+2 CD)', img, 'Ative ao afetar apenas uma criatura com Canalizar Energia.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Força da Devoção': (img, o) => [
    mk('Força da Devoção (+1 CD / 2 poderes concedidos)', img, 'Ajuste conforme poderes concedidos da sua divindade.', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Liturgia Marcial': (img, o) => [
    mk('Liturgia Marcial (+2 ataque/dano)', img, 'Ative no próximo ataque corpo a corpo após ação de movimento.', o, [
      ['system.modificadores.ataque.cac', 2],
      ['system.modificadores.dano.cac', 2]
    ])
  ],
  'Missa: Imposição da Vontade': (img, o) => [
    mk('Missa: Imposição da Vontade (+1 CD)', img, 'Aplique aos participantes da missa.', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Missa: Mente Abençoada': (img, o) => [
    mk('Missa: Mente Abençoada (+2 perícias Sab)', img, 'Aplique aos participantes da missa.', o, [
      ['system.pericias.cura.outros', 2],
      ['system.pericias.intu.outros', 2],
      ['system.pericias.perc.outros', 2],
      ['system.pericias.reli.outros', 2],
      ['system.pericias.sobr.outros', 2],
      ['system.pericias.vont.outros', 2]
    ])
  ],
  'Solo Sagrado': (img, o) => [
    mk('Solo Sagrado (RD 2× círculo)', img, 'Ajuste para o dobro do círculo da magia de luz lançada em Consagrar.', o, [
      ['system.tracos.resistencias.dano.bonus', 2]
    ])
  ],
  'Auspício da Meia-Noite': (img, o) => [
    mk('Auspício da Meia-Noite (+1 CD druida)', img, 'Ative por 2 PM (altere para +2 sob escuridão).', o, [
      ['system.attributes.cd', 1]
    ])
  ],
  'Auspício do Crepúsculo': (img, o) => [
    mk('Auspício do Crepúsculo (+1d6 trevas)', img, 'Ative por 1 PM na arma coberta de sombras.', o, [
      ['system.modificadores.dano.geral', '1d6']
    ])
  ],
  'Forma Vegetal': (img, o) => [
    mk('Forma Vegetal (RD 5, Imune atordoado/metamorfose)', img, 'Ative sob Forma Selvagem Vegetal (+2 PM).', o, [
      ['system.tracos.resistencias.dano.bonus', 5],
      ['system.tracos.ic.value', 'atordoado'],
      ['system.tracos.ic.value', 'metamorfose']
    ])
  ],
  'Oráculo da Natureza': (img, o) => [
    mk('Oráculo da Natureza (+2 CD magias)', img, 'Ative enquanto permanecer conectado no mesmo lugar.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Xamã Místico': (img, o) => [
    mk('Xamã Místico (+1 PM/nível e +1 CD)', img, 'Você recebe +1 PM por nível de druida e +1 na CD de suas magias.', o, [
      ['system.attributes.pm.bonus.total', '@nivel'],
      ['system.attributes.cd', 1]
    ], { disabled: false })
  ],
  'Criar Oportunidade': (img, o) => [
    mk('Criar Oportunidade (+1d10 dano)', img, 'Ative ao atacar criatura sob Xadrez de Batalha (1 PM).', o, [
      ['system.modificadores.dano.geral', '1d10']
    ])
  ],
  'Defesa Estratégica': (img, o) => [
    mk('Defesa Estratégica (+Int na Defesa)', img, 'Você soma sua Inteligência na Defesa (limitada pelo seu nível).', o, [
      ['system.attributes.defesa.outros', '@int']
    ], { disabled: false })
  ],
  'Executor': (img, o) => [
    mk('Executor (+1d6 dano vs. ferido)', img, 'Ative contra criaturas com menos da metade dos PV (+1 passo a cada 4 níveis).', o, [
      ['system.modificadores.dano.geral', '1d6']
    ])
  ],
  'Resiliência Marcial': (img, o) => [
    mk('Resiliência Marcial (RD 1 cumulativa)', img, 'Ajuste conforme dano letal sofrido na cena (limite: nível).', o, [
      ['system.tracos.resistencias.dano.bonus', 1]
    ])
  ],
  'Golpe Pessoal: Carregado': (img, o) => [
    mk('Golpe Pessoal: Carregado (+2d8 dano)', img, 'Ative após energizar o golpe com ação padrão.', o, [
      ['system.modificadores.dano.cac', '2d8']
    ])
  ],
  'Golpe Pessoal: Sequencial': (img, o) => [
    mk('Golpe Pessoal: Sequencial (+1d6 dano)', img, 'Ative ao desferir Golpe Pessoal Sequencial (+1 passo a cada acerto).', o, [
      ['system.modificadores.dano.cac', '1d6']
    ])
  ],
  'Alquimista Exímio': (img, o) => [
    mk('Alquimista Exímio (+2 CD)', img, 'Ative ao usar preparados alquímicos ou poções.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Estilista': (img, o) => [
    mk('Estilista (+1 Dipl/Enga)', img, 'Ative vestindo item de vestuário feito por você.', o, [
      ['system.pericias.dipl.outros', 1],
      ['system.pericias.enga.outros', 1]
    ])
  ],
  'Explicação Científica': (img, o) => [
    mk('Explicação Científica (RM = PM gastos)', img, 'Ajuste conforme PM gastos até o fim da cena (limite: Int).', o, [
      ['system.modificadores.pericias.resistencia', 1]
    ])
  ],
  'Forçar a Calibragem': (img, o) => [
    mk('Forçar a Calibragem (+2 CD engenhoca)', img, 'Ative ao assumir –5 no teste de ativação.', o, [
      ['system.attributes.cd', 2]
    ])
  ],
  'Precisão Furtiva': (img, o) => [
    mk('Precisão Furtiva (+2 margem)', img, 'Ative contra criatura desprevenida ou flanqueada.', o, [
      ['criticoM', 2]
    ], { onuse: true })
  ],
  'Sabotagem Corrosiva': (img, o) => [
    mk('Sabotagem Corrosiva (+5 Ladinagem)', img, 'Ative ao gastar um ácido para abrir fechaduras ou sabotar.', o, [
      ['system.pericias.ladi.outros', 5]
    ])
  ],
  'Aquecimento': (img, o) => [
    mk('Aquecimento (+Con ataques desarmados)', img, 'Ative após ação completa de aquecimento (limitado pelo nível).', o, [
      ['system.modificadores.ataque.cac', '@con']
    ])
  ],
  'Caminho Suave': (img, o) => [
    mk('Caminho Suave (+2 manobra/PM)', img, 'Ative em manobra desarmada (ajuste +2 por PM gasto, limite Sab).', o, [
      ['system.pericias.luta.outros', 2]
    ])
  ],
  'Combinação: Boca do Estômago': (img, o) => [
    mk('Boca do Estômago (+combinação dano)', img, 'Ajuste o valor à sua contagem de combinações.', o, [
      ['system.modificadores.dano.cac', 1]
    ])
  ],
  'Combinação: Chute Circular': (img, o) => [
    mk('Chute Circular (+1d6/combinação)', img, 'Ajuste conforme sua contagem de combinações.', o, [
      ['system.modificadores.dano.cac', '1d6']
    ])
  ],
  'Combinação: Esquiva Técnica': (img, o) => [
    mk('Esquiva Técnica (+5 ataque desarmado)', img, 'Ative após evitar um ataque com Esquiva Técnica.', o, [
      ['system.modificadores.ataque.cac', 5]
    ])
  ],
  'Combinação: Quebra-Guarda': (img, o) => [
    mk('Quebra-Guarda (+combinação ataque)', img, 'Ajuste o valor à sua contagem de combinações.', o, [
      ['system.modificadores.ataque.cac', 1]
    ])
  ],
  'Combinação: Um-Dois': (img, o) => [
    mk('Um-Dois (+combinação Defesa)', img, 'Ajuste o valor à sua contagem de combinações.', o, [
      ['system.attributes.defesa.outros', 1]
    ])
  ],
  'Corpo Fechado': (img, o) => [
    mk('Corpo Fechado (+Con resistência)', img, 'Ative como reação (1 PM) em um teste de resistência.', o, [
      ['system.modificadores.pericias.resistencia', '@con']
    ])
  ],
  'Rilhar os Dentes': (img, o) => [
    mk('Rilhar os Dentes (RD 5 + Con)', img, 'Ative como reação (1 PM) contra ataque corpo a corpo.', o, [
      ['system.tracos.resistencias.dano.bonus', '5 + @con']
    ])
  ],
  'Sequência Defensiva': (img, o) => [
    mk('Sequência Defensiva (+2 Def cumulativa)', img, 'Ative após acertar ataque desarmado contra a criatura.', o, [
      ['system.attributes.defesa.outros', 2]
    ])
  ],
  'Líder Enérgico': (img, o) => [
    mk('Líder Enérgico (+Car em Iniciativa)', img, 'Você soma seu Carisma em Iniciativa.', o, [
      ['system.pericias.inic.outros', '@car']
    ], { disabled: false })
  ],
  'Linhagem Distinta': (img, o) => [
    mk('Linhagem Distinta (–1 PM Orgulho)', img, 'Ative ao usar Orgulho.', o, [
      ['system.modificadores.custoPM', -1]
    ])
  ],
  'Palavras de Efeito': (img, o) => [
    mk('Palavras de Efeito (+Car dano)', img, 'Ative ao causar dano com Palavras Afiadas.', o, [
      ['system.modificadores.dano.geral', '@car']
    ])
  ],
  'Senescal': (img, o) => [
    mk('Senescal (+1/patamar base/domínio)', img, 'Ative em testes para ações de base, domínio ou negócio.', o, [
      ['system.modificadores.pericias.geral', 1]
    ])
  ],
  'Voz Límpida': (img, o) => [
    mk('Voz Límpida (–1 PM hab. aliado)', img, 'Ative em habilidades de nobre que afetem aliados.', o, [
      ['system.modificadores.custoPM', -1]
    ])
  ],
  'Aura Vingadora': (img, o) => [
    mk('Aura Vingadora (+1d6 luz)', img, 'Ative 1×/rodada em ataque corpo a corpo dentro da aura.', o, [
      ['system.modificadores.dano.cac', '1d6']
    ])
  ],
  'Escudo Sagrado': (img, o) => [
    mk('Escudo Sagrado (RD = Car)', img, 'Ative sustentando a barreira sagrada com escudo (1 PM).', o, [
      ['system.tracos.resistencias.dano.bonus', '@car']
    ])
  ],
  'Expurgo Sagrado': (img, o) => [
    mk('Expurgo Sagrado (–1 PM Golpe Divino)', img, 'Ative ao usar Golpe Divino contra abissal ou morto-vivo.', o, [
      ['system.modificadores.custoPM', -1]
    ])
  ],
  'Investida Sagrada': (img, o) => [
    mk('Investida Sagrada (+1d8 dano)', img, 'Ative em investida montada (1 PM).', o, [
      ['system.modificadores.dano.cac', '1d8']
    ])
  ],
  'Sacrifício': (img, o) => [
    mk('Sacrifício (+1d10 dano/patamar)', img, 'Ative sacrificando 5 PV por patamar em ataque corpo a corpo.', o, [
      ['system.modificadores.dano.cac', '1d10']
    ])
  ],
  'Investida Defensiva': (img, o) => [
    mk('Investida Defensiva (anula –2 Def da investida)', img, 'Ative durante uma investida para anular a penalidade de –2 na Defesa.', o, [
      ['system.attributes.defesa.outros', 2]
    ])
  ],
  'Ciclo da Vida': (img, o) => [
    mk('Ciclo da Vida (+2 PM por cadáver)', img, 'Ação padrão (1×/cena): decompõe cadáver em alcance curto para receber +2 PM.', o, [
      ['system.attributes.pm.bonus.total', 2]
    ])
  ],
  'Herança Erudita': (img, o) => [
    mk('Herança Erudita (soma Car em perícia Int)', img, 'Situacional: escolha 1 perícia originalmente baseada em Inteligência e aplique seu Carisma nela.', o, [
      ['system.modificadores.pericias.geral', '@car']
    ])
  ],
  'Golpe Humilhante': (img, o) => [
    mk('Golpe Humilhante (–1 Defesa por acerto no alvo)', img, 'Aplique no alvo humilhado (ajuste conforme acertos na cena).', o, [
      ['system.attributes.defesa.outros', -1]
    ])
  ]
};

module.exports = { EXTRA_EFFECTS };
