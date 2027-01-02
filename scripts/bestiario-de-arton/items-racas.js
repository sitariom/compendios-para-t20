#!/usr/bin/env node
/**
 * 7 Raças jogáveis, traços raciais (incl. 11 Bênçãos Vampíricas), 9 novos poderes
 * de raça (8 Baú Secreto p. 3 + Alma da Fornalha p. 151) e 2 Chassis de Golem
 * (Palha e Topiaria, Baú Secreto p. 4) de PUB-BESTIARIO-DE-ARTON.
 *
 * Errata oficial (p. 190) aplicada:
 *   - Manotauro: Sabedoria –1 (antes –2)
 *   - Vampiro: Car +1, +1 em dois atributos (exceto Con), Con –1 (antes +2 em dois)
 */

const { ICONS, safeIcon, detId, sourceLabel, makePowerEntry, buildItem } = require('./helpers');

const MATERIAL_ID = 'PUB-BESTIARIO-DE-ARTON';
const PACK_PODERES = 'compendios-para-t20.pub-best-art-poderes';

function makeRace({ name, page, img, atributos, dynDesc = '', size = 'med', displacement = 9, description, powerNames = [], tags = [] }) {
  const chosenImg = safeIcon(img, ICONS.racaDefault);
  const grants = powerNames.map((pName) => ({
    title: pName,
    desc: '',
    type: 'Item',
    choices: [{
      uuid: `Compendium.${PACK_PODERES}.Item.${detId(`${MATERIAL_ID}:item:poder:${pName}`)}`
    }]
  }));

  const item = buildItem({
    name,
    type: 'race',
    img: chosenImg,
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      source: page === 'bau2' ? `${sourceLabel()} (Baú Secreto, p. 2)` : sourceLabel(page),
      tags: ['Bestiário de Arton', 'JdA', ...tags],
      chatFlavor: '',
      atributos: {
        for: Number(atributos.for || 0),
        des: Number(atributos.des || 0),
        con: Number(atributos.con || 0),
        int: Number(atributos.int || 0),
        sab: Number(atributos.sab || 0),
        car: Number(atributos.car || 0)
      },
      atributosDinamicos: { value: {}, description: dynDesc },
      skills: [],
      size,
      displacement,
      grants
    }
  });
  item.effects = [];
  return { item, effects: [], folderPath: ['Raças'] };
}

function buildRacas() {
  const powers = [];
  const addP = (opts) => {
    const entry = makePowerEntry({ ...opts, tipo: 'racial', subtipo: opts.subtipo === 'racial' ? '' : opts.subtipo });
    powers.push(entry);
    return opts.name;
  };

  // --- 1. ELFO-DO-GELO (p. 61) ---
  const egPowers = [
    addP({
      name: 'Graça de Beluhga (Elfo-do-Gelo)',
      subtipo: 'racial',
      page: 62,
      img: ICONS.racaElfo,
      tags: ['Raça', 'Elfo-do-Gelo'],
      folderPath: ['Racial', 'Elfo-do-Gelo'],
      description: 'Seu deslocamento é 12m (em vez de 9m) e não é reduzido por terreno difícil natural.',
      effects: [{
        name: 'Graça de Beluhga (12m)',
        disabled: false,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }]
      }]
    }),
    addP({
      name: 'Herança Gélida (Elfo-do-Gelo)',
      subtipo: 'racial',
      page: 62,
      img: ICONS.racaElfo,
      tags: ['Raça', 'Elfo-do-Gelo'],
      folderPath: ['Racial', 'Elfo-do-Gelo'],
      description: 'Você recebe redução de frio 10 e, quando causa dano, causa +1d4 pontos de dano de frio.',
      effects: [{
        name: 'Herança Gélida (Redução de Frio 10)',
        disabled: false,
        changes: [{ key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '10', priority: 20 }]
      }]
    }),
    addP({
      name: 'Sentidos Glaciais (Elfo-do-Gelo)',
      subtipo: 'racial',
      page: 62,
      img: ICONS.racaElfo,
      tags: ['Raça', 'Elfo-do-Gelo'],
      folderPath: ['Racial', 'Elfo-do-Gelo'],
      description: 'Você recebe visão na penumbra e +2 em Percepção e Sobrevivência.',
      effects: [{
        name: 'Sentidos Glaciais (+2 Percepção/Sobrevivência)',
        disabled: false,
        changes: [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2', priority: 20 }
        ]
      }]
    })
  ];

  // --- 2. LÂMIA (p. 101) ---
  const lamiaPowers = [
    addP({
      name: 'Corpo Felino (Lâmia)',
      subtipo: 'racial',
      page: 101,
      img: ICONS.racaMedusa,
      tags: ['Raça', 'Lâmia'],
      folderPath: ['Racial', 'Lâmia'],
      description: 'Seu tamanho é Grande e seu deslocamento é 12m. Devido ao porte de sua metade humanoide, você conta como Média para fins das armas que usa.',
      effects: [{
        name: 'Corpo Felino (12m)',
        disabled: false,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }]
      }]
    }),
    addP({
      name: 'Magia das Lâmias (Lâmia)',
      subtipo: 'racial',
      page: 101,
      img: ICONS.magia,
      tags: ['Raça', 'Lâmia'],
      folderPath: ['Racial', 'Lâmia'],
      description: 'Você pode lançar duas das magias a seguir (atributo-chave Carisma): Criar Ilusão, Compreensão, Disfarce Ilusório ou Visão Mística. Caso aprenda novamente a magia, seu custo diminui em –1 PM.'
    }),
    addP({
      name: 'Natureza Predadora (Lâmia)',
      subtipo: 'racial',
      page: 101,
      img: ICONS.racaMedusa,
      tags: ['Raça', 'Lâmia'],
      folderPath: ['Racial', 'Lâmia'],
      description: 'Você é uma criatura do tipo monstro e recebe visão no escuro e +2 em Enganação e Furtividade.',
      effects: [{
        name: 'Natureza Predadora (+2 Enganação/Furtividade)',
        disabled: false,
        changes: [
          { key: 'system.pericias.enga.outros', mode: 2, value: '2', priority: 20 },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2', priority: 20 }
        ]
      }]
    }),
    addP({
      name: 'Toque Psíquico (Lâmia)',
      subtipo: 'racial',
      page: 101,
      img: ICONS.magia,
      tags: ['Raça', 'Lâmia'],
      folderPath: ['Racial', 'Lâmia'],
      execucao: 'free',
      custo: 1,
      description: 'Você possui uma arma natural de toque psíquico (1d6, crítico x2, psíquico). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque extra com o toque psíquico.'
    })
  ];

  // --- 3. MANOTAURO (p. 113, Errata Sab -1) ---
  const manoPowers = [
    addP({
      name: 'Cascos (Manotauro)',
      subtipo: 'racial',
      page: 113,
      img: ICONS.racaMinotauro,
      tags: ['Raça', 'Manotauro'],
      folderPath: ['Racial', 'Manotauro'],
      execucao: 'free',
      custo: 1,
      description: 'Você possui uma arma natural de cascos (1d8, crítico x2, impacto). Uma vez por rodada, ao usar agredir com outra arma, pode gastar 1 PM para um ataque extra com os cascos.'
    }),
    addP({
      name: 'Chifres (Manotauro)',
      subtipo: 'racial',
      page: 113,
      img: ICONS.racaMinotauro,
      tags: ['Raça', 'Manotauro'],
      folderPath: ['Racial', 'Manotauro'],
      execucao: 'free',
      custo: 1,
      description: 'Você possui uma arma natural de chifres (1d8, crítico x2, perfuração). Uma vez por rodada, ao usar agredir com outra arma, pode gastar 1 PM para um ataque extra com os chifres.'
    }),
    addP({
      name: 'Corpulento (Manotauro)',
      subtipo: 'racial',
      page: 113,
      img: ICONS.racaMinotauro,
      tags: ['Raça', 'Manotauro'],
      folderPath: ['Racial', 'Manotauro'],
      description: 'Seu tamanho é Grande e seu deslocamento é 12m. Não pode se beneficiar de montaria e, ao carregar cavaleiro, sofre –2 em testes e fica em condição ruim para lançar magias.',
      effects: [{
        name: 'Corpulento (12m)',
        disabled: false,
        changes: [{ key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 }]
      }]
    }),
    addP({
      name: 'Medo de Altura (Manotauro)',
      subtipo: 'racial',
      page: 113,
      img: ICONS.racaMinotauro,
      tags: ['Raça', 'Manotauro'],
      folderPath: ['Racial', 'Manotauro'],
      description: 'Se estiver adjacente a uma queda de 3m ou mais (como um buraco ou penhasco), você fica abalado.'
    })
  ];

  // --- 4. SALAMANDRA (p. 151) ---
  const salaPowers = [
    addP({
      name: 'Calor Natural (Salamandra)',
      subtipo: 'racial',
      page: 151,
      img: ICONS.racaTrog,
      tags: ['Raça', 'Salamandra'],
      folderPath: ['Racial', 'Salamandra'],
      execucao: 'free',
      custo: 2,
      description: 'Você recebe +2 em Ofício (ferreiro) e pode gastar 2 PM para causar +1d6 pontos de dano de fogo com seus ataques até o fim da cena.',
      effects: [{
        name: 'Calor Natural (+2 Ofício ferreiro — ajuste ofi0..ofi9)',
        disabled: true,
        description: 'Ative e direcione para o slot específico de Ofício (ferreiro) do personagem (ofi0..ofi9 no Tormenta20 1.5.015).',
        changes: [{ key: 'system.pericias.ofic.outros', mode: 2, value: '2', priority: 20 }]
      }]
    }),
    addP({
      name: 'Cauda (Salamandra)',
      subtipo: 'racial',
      page: 151,
      img: ICONS.racaTrog,
      tags: ['Raça', 'Salamandra'],
      folderPath: ['Racial', 'Salamandra'],
      execucao: 'free',
      custo: 1,
      description: 'Você possui uma arma natural de cauda (1d6, crítico x2, perfuração). Uma vez por rodada, ao usar agredir com outra arma, pode gastar 1 PM para um ataque extra com a cauda.'
    }),
    addP({
      name: 'Cria das Chamas (Salamandra)',
      subtipo: 'racial',
      page: 151,
      img: ICONS.racaTrog,
      tags: ['Raça', 'Salamandra'],
      folderPath: ['Racial', 'Salamandra'],
      description: 'Você é uma criatura do tipo espírito (salamandra) e recebe redução de fogo 10 e visão no escuro.',
      effects: [{
        name: 'Cria das Chamas (Redução de Fogo 10)',
        disabled: false,
        changes: [{ key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '10', priority: 20 }]
      }]
    }),
    addP({
      name: 'Fraqueza Glacial (Salamandra)',
      subtipo: 'racial',
      page: 151,
      img: ICONS.racaTrog,
      tags: ['Raça', 'Salamandra'],
      folderPath: ['Racial', 'Salamandra'],
      description: 'Você sofre –5 em testes contra efeitos de frio e sofre 1 ponto de dano adicional por dado de dano de frio.'
    })
  ];

  // --- 5. VAMPIRO (pp. 162–163, Errata +1 em dois) + 11 Bênçãos Vampíricas ---
  const vampCore = [
    addP({
      name: 'Resquícios da Outra Vida (Vampiro)',
      subtipo: 'racial',
      page: 162,
      img: ICONS.racaOsteon,
      tags: ['Raça', 'Vampiro'],
      folderPath: ['Racial', 'Vampiro'],
      description: 'Você se torna treinado em uma perícia (não precisa ser da sua classe) ou recebe um poder geral à sua escolha. Como alternativa, pode ser um vampiro de outra raça e herdar uma habilidade dela.'
    }),
    addP({
      name: 'Natureza Não Viva (Vampiro)',
      subtipo: 'racial',
      page: 162,
      img: ICONS.racaOsteon,
      tags: ['Raça', 'Vampiro'],
      folderPath: ['Racial', 'Vampiro'],
      description: 'Você é do tipo morto-vivo, recebe visão no escuro e imunidade a cansaço, efeitos metabólicos, trevas e veneno. Não precisa respirar, alimenta-se apenas de sangue, dano de trevas recupera PV e cura mágica de luz causa dano.'
    }),
    addP({
      name: 'Perda da Humanidade (Vampiro)',
      subtipo: 'racial',
      page: 163,
      img: ICONS.trevas,
      tags: ['Raça', 'Vampiro'],
      folderPath: ['Racial', 'Vampiro'],
      description: 'Fraquezas que escalam com o número de Bênçãos Vampíricas: Chamado das Trevas (repousar 8h na terra ou –1/bênção em perícias), Sede de Sangue (1 dose/semana, –1 dia por bênção extra até mín. 1/dia) e Sensibilidade ao Sol (ofuscado e 1d6 PV/rodada por bênção).'
    })
  ];

  const bencaos = [
    ['Cura Acelerada', 'No início de cada um dos seus turnos, você pode gastar 1 PM para recuperar 5 PV (10 PV por PM a partir do 11º nível).', 1, 'free'],
    ['Dominação Vampírica', 'Ação completa e 3 PM: um humanoide em alcance curto fica confuso, enfeitiçado ou fascinado até o fim da cena ou perde memórias da última hora (Vontade CD Car evita). Pré-requisito: Presença Majestosa.', 3, 'full'],
    ['Drenar Sangue', 'Ação padrão: drena sangue de criatura viva agarrada, causando 2d6 de perfuração por patamar e recuperando a mesma quantidade de PV. Não conta como alimentação.', 0, 'action'],
    ['Forma de Lobo', 'Ação padrão e 3 PM: transforma-se em lobo (como Forma Selvagem Feroz, tamanho Médio, +3m deslocamento e mordida 1d6).', 3, 'action'],
    ['Forma de Morcego', 'Ação padrão e 3 PM: transforma-se em morcego Minúsculo (deslocamento 3m, voo 12m, sem arma natural). Termina ao atacar, lançar magia ou sofrer dano.', 3, 'action'],
    ['Garras', 'Suas mãos são duas armas naturais de garras (1d6, crítico x2, corte). 1×/rodada, ao agredir com outra arma, gaste 1 PM para atacar com uma garra livre.', 1, 'free'],
    ['Manto das Sombras', 'Você pode lançar Invisibilidade (apenas em você; –1 PM se aprender novamente). Pré-requisito: 5º nível.', 0, 'passive'],
    ['Passo Vampírico', 'Você recebe +3m em seu deslocamento e deslocamento de escalada igual ao padrão.', 0, 'passive'],
    ['Predador Sorrateiro', 'Você recebe +5 em Furtividade e não sofre penalidade de armadura nesta perícia.', 0, 'passive'],
    ['Presença Majestosa', 'Você recebe a habilidade Presença Aristocrática (ou –1 PM e +2 CD se já possuir).', 0, 'passive'],
    ['Resiliência Sombria', 'Você recebe redução de dano 5/luz. Pré-requisito: Presença Majestosa, 5º nível.', 0, 'passive']
  ];
  for (const [bName, bDesc, bCusto, bExec] of bencaos) {
    const effects = [];
    if (bName === 'Predador Sorrateiro') {
      effects.push({ name: 'Predador Sorrateiro (+5 Furtividade)', disabled: false, changes: [{ key: 'system.pericias.furt.outros', mode: 2, value: '5', priority: 20 }] });
    } else if (bName === 'Passo Vampírico') {
      effects.push({ name: 'Passo Vampírico (+3m)', disabled: false, changes: [{ key: 'system.attributes.movement.walk.base', mode: 2, value: '3', priority: 20 }] });
    } else if (bName === 'Resiliência Sombria') {
      effects.push({ name: 'Resiliência Sombria (RD 5/luz)', disabled: false, changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }] });
    }
    addP({
      name: `Bênção Vampírica: ${bName}`,
      subtipo: 'racial',
      page: 162,
      img: ICONS.trevas,
      execucao: bExec,
      custo: bCusto,
      tags: ['Raça', 'Vampiro', 'Bênção Vampírica'],
      folderPath: ['Racial', 'Vampiro'],
      description: bDesc,
      effects
    });
  }

  // --- 6. DRIGG (Baú Secreto p. 2) ---
  const driggPowers = [
    addP({
      name: 'Arsenal Primitivo (Drigg)',
      subtipo: 'racial',
      page: 61,
      img: ICONS.racaGoblin,
      tags: ['Raça', 'Drigg', 'Baú Secreto'],
      folderPath: ['Racial', 'Drigg'],
      description: 'A CD para resistir aos venenos usados por você aumenta em +2 e você trata todas as armas primitivas (sem custo em T$) ou de osso entalhado como ágeis.'
    }),
    addP({
      name: 'Faro (Drigg)',
      subtipo: 'racial',
      page: 61,
      img: ICONS.racaGoblin,
      tags: ['Raça', 'Drigg', 'Baú Secreto'],
      folderPath: ['Racial', 'Drigg'],
      description: 'Você tem olfato apurado. Contra inimigos em alcance curto que não possa perceber, não fica desprevenido e camuflagem total tem apenas 20% de falha.'
    }),
    addP({
      name: 'Ribeirinho Diminuto (Drigg)',
      subtipo: 'racial',
      page: 61,
      img: ICONS.racaGoblin,
      tags: ['Raça', 'Drigg', 'Baú Secreto'],
      folderPath: ['Racial', 'Drigg'],
      description: 'Seu tamanho é Pequeno e seu deslocamento é 6m. Você recebe deslocamento de natação igual ao terrestre e não sofre redução por terreno difícil natural.',
      effects: [{
        name: 'Ribeirinho Diminuto (Natação 6m)',
        disabled: false,
        changes: [{ key: 'system.attributes.movement.swim.base', mode: 5, value: '6', priority: 20 }]
      }]
    })
  ];

  // --- 7. KHELK'KAR (Baú Secreto p. 2) ---
  const khelkPowers = [
    addP({
      name: 'Fera das Sanguinárias (Khelk’kar)',
      subtipo: 'racial',
      page: 98,
      img: ICONS.racaLefou,
      tags: ['Raça', 'Khelk’kar', 'Baú Secreto'],
      folderPath: ['Racial', 'Khelk’kar'],
      description: 'Você é uma criatura do tipo monstro (khelk’kar) e recebe imunidade a veneno e visão no escuro.'
    }),
    addP({
      name: 'Ferrão (Khelk’kar)',
      subtipo: 'racial',
      page: 98,
      img: ICONS.racaLefou,
      tags: ['Raça', 'Khelk’kar', 'Baú Secreto'],
      folderPath: ['Racial', 'Khelk’kar'],
      execucao: 'free',
      custo: 1,
      description: 'Arma natural de ferrão (1d6, crítico x2, perfuração, mais veneno que causa perda de 1d6 PV). 1×/rodada, ao agredir com outra arma, gaste 1 PM para um ataque extra com o ferrão.'
    }),
    addP({
      name: 'Pinças (Khelk’kar)',
      subtipo: 'racial',
      page: 98,
      img: ICONS.racaLefou,
      tags: ['Raça', 'Khelk’kar', 'Baú Secreto'],
      folderPath: ['Racial', 'Khelk’kar'],
      execucao: 'free',
      custo: 1,
      description: 'Duas pinças no lugar das mãos (não empunham itens; –2 em testes de manipulação). Livres, funcionam como arma natural única (1d10, crítico x2, corte; ataque extra por 1 PM).'
    }),
    addP({
      name: 'Anatomia Incomum (Khelk’kar)',
      subtipo: 'racial',
      page: 98,
      img: ICONS.racaLefou,
      tags: ['Raça', 'Khelk’kar', 'Baú Secreto'],
      folderPath: ['Racial', 'Khelk’kar'],
      description: 'Seu tamanho é Grande, seu deslocamento é 12m e você recebe escalada igual ao terrestre. Não pode vestir itens, exceto mágicos ou adaptados (1 dia e +50% do preço base).',
      effects: [{
        name: 'Anatomia Incomum (12m / Escalada 12m)',
        disabled: false,
        changes: [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12', priority: 20 },
          { key: 'system.attributes.movement.climb.base', mode: 5, value: '12', priority: 20 }
        ]
      }]
    })
  ];

  // --- 9 NOVOS PODERES DE RAÇA (Alma da Fornalha p. 151 + 8 Baú Secreto p. 3) ---
  const novosPoderesRaca = [
    ['Alma da Fornalha', 'Salamandra', 151, 'Sua redução de fogo se torna imunidade a fogo e, ao usar Calor Natural, pode pagar +2 PM para aumentar o dano de fogo para +2d6. Pré-requisito: 7º nível.', 2, 'free'],
    ['Artesão de Ossos', 'Drigg', null, 'Você sabe empregar as técnicas de artesanato de ossos dos driggs em qualquer item que consiga fabricar (habilita Bomba Óssea e Osso Entalhado).', 0, 'passive'],
    ['Braços Mutantes', 'Khelk’kar', null, 'Você desenvolveu dois braços extras com mãos funcionais que empunham itens normalmente (não fornecem ações ou ataques extras).', 0, 'passive'],
    ['Cauda Preênsil', 'Nagah, Salamandra', null, 'Sua cauda funciona como um braço adicional para empunhar um objeto (sem ações extras). Se empunhar arma leve, pode substituir o ataque de cauda por ela.', 0, 'passive'],
    ['Chifrada Revidante', 'Várias', null, '1×/rodada, ao sofrer dano corpo a corpo em fúria, gaste 1 PM para um ataque de chifres contra o atacante. Pré-requisitos: Fúria ou Fúria Divina, chifres naturais raciais.', 1, 'reaction'],
    ['Galope Atropelador', 'Várias', null, '2 PM e ação completa: percorra até o dobro do deslocamento atravessando inimigos menores. Causa dano igual aos cascos e deixa caído (Reflexos CD For reduz à metade e evita). Pré-requisito: cascos naturais raciais.', 2, 'full'],
    ['Magia Sedutora', 'Lâmia, Nagah', null, 'Criaturas que possam se sentir fisicamente atraídas por você sofrem –2 em testes de resistência contra suas magias. Pré-requisito: Car 1.', 0, 'passive'],
    ['Marca de Beluhga', 'Elfo-do-Gelo', null, '1 PM: cria camada de gelo em um item até o fim da cena, concedendo os benefícios de gelo eterno (cumulativo com outros materiais especiais).', 1, 'action'],
    ['Pressionar', 'Khelk’kar', null, 'Se agarrar criatura com suas pinças, no início de cada turno causa automaticamente o dano das pinças, com dados explosivos no resultado máximo (limite = valor máximo do dado).', 0, 'passive']
  ];
  for (const [nm, raca, pg, desc, custo, exec] of novosPoderesRaca) {
    addP({
      name: `${nm} (Poder de Raça)`,
      subtipo: 'racial',
      page: pg,
      img: ICONS.combate,
      execucao: exec,
      custo,
      tags: ['Poder de Raça', raca, ...(pg ? [] : ['Baú Secreto'])],
      folderPath: ['Poderes de Raça'],
      description: `<p><strong>Raça(s):</strong> ${raca}.</p><p>${desc}</p>`
    });
  }

  // --- 2 NOVOS CHASSIS DE GOLEM (Baú Secreto p. 4) ---
  addP({
    name: 'Chassi de Golem: Palha',
    subtipo: 'racial',
    page: null,
    img: ICONS.racaGolem,
    tags: ['Golem', 'Chassi', 'Baú Secreto'],
    folderPath: ['Chassis de Golem'],
    description: '<p>Força +1 e Destreza +1. Você recebe <strong>redução de dano 5/corte ou fogo</strong>, +2 em Furtividade em florestas e pode lançar <em>Controlar Plantas</em> (CD For; –1 PM se aprender novamente). Tamanho inicial máximo: Médio.</p>',
    effects: [{
      name: 'Chassi Palha (For +1, Des +1)',
      disabled: false,
      changes: [
        { key: 'system.atributos.for.bonus', mode: 2, value: '1', priority: 20 },
        { key: 'system.atributos.des.bonus', mode: 2, value: '1', priority: 20 }
      ]
    }]
  });
  addP({
    name: 'Chassi de Golem: Topiaria',
    subtipo: 'racial',
    page: null,
    img: ICONS.racaGolem,
    tags: ['Golem', 'Chassi', 'Baú Secreto'],
    folderPath: ['Chassis de Golem'],
    description: '<p>Destreza +2, Sabedoria +1 e Inteligência –1. Você recebe <em>Natureza Vegetal</em> e +2 em agarrar e desarmar. Como ação de movimento, assume pose de planta (+10 em Enganação/Furtividade contra Percepção). Não pode escolher elemental (fogo) ou vapor.</p>',
    effects: [{
      name: 'Chassi Topiaria (Des +2, Sab +1, Int -1)',
      disabled: false,
      changes: [
        { key: 'system.atributos.des.bonus', mode: 2, value: '2', priority: 20 },
        { key: 'system.atributos.sab.bonus', mode: 2, value: '1', priority: 20 },
        { key: 'system.atributos.int.bonus', mode: 2, value: '-1', priority: 20 }
      ]
    }]
  });

  // --- 7 ITEM:RACE ---
  const races = [
    makeRace({
      name: 'Elfo-do-Gelo',
      page: 61,
      img: ICONS.racaElfo,
      atributos: { sab: 2, des: 1, con: -1 },
      displacement: 12,
      description: '<p>Descendentes de elfos que migraram para as Montanhas Uivantes após a queda de Glórienn, abençoados pelo legado glacial de Beluhga. Longevidade x5. Devotos: Allihanna, Beluhga, Kallyadranoch, Marah, Megalokk.</p>',
      powerNames: egPowers
    }),
    makeRace({
      name: 'Lâmia',
      page: 101,
      img: ICONS.racaMedusa,
      atributos: { car: 2, sab: 1, con: -1 },
      size: 'lg',
      displacement: 12,
      description: '<p>Seres táuricos de torso humanoide e corpo leonino comuns nos desertos de Ubani e Halak-Tûr. Longevidade x2. Devotos: Canastra, Hyninn, Irione, Kallyadranoch, Sszzaas.</p>',
      powerNames: lamiaPowers
    }),
    makeRace({
      name: 'Manotauro',
      page: 112,
      img: ICONS.racaMinotauro,
      atributos: { for: 2, con: 1, int: -1, sab: -1 }, // Errata p. 190: Sab -1
      size: 'lg',
      displacement: 12,
      tags: ['Errata'],
      description: '<p>Forjados pela maldição de Megalokk que fundiu centauros e minotauros. <em>Errata p. 190: Sabedoria –1.</em> Longevidade normal. Devotos: Allihanna, Deus do Medo, Hippion, Keenn, Lamashtu, Megalokk, Sszzaas, Tauron.</p>',
      powerNames: manoPowers
    }),
    makeRace({
      name: 'Salamandra',
      page: 151,
      img: ICONS.racaTrog,
      atributos: { con: 2, des: 1, car: -1 },
      description: '<p>Espíritos reptilianos ligados ao fogo e às fornalhas, nativos de Solaris e Pyra. Longevidade x2. Devotos: Azgher, Kallyadranoch, Klangor, Kurur Lianth, Rhond, Sckhar, Thyatis.</p>',
      powerNames: salaPowers
    }),
    makeRace({
      name: 'Vampiro',
      page: 160,
      img: ICONS.racaOsteon,
      atributos: { car: 1, con: -1 },
      dynDesc: '+1 em dois atributos à sua escolha (exceto Constituição).', // Errata p. 190
      tags: ['Errata'],
      description: '<p>Mortos-vivos que buscam dominar sua fome ou redimir seus pecados. <em>Errata p. 190: Car +1, +1 em dois atributos (exceto Con), Con –1.</em> Inclui 11 Bênçãos Vampíricas disponíveis como poderes raciais.</p>',
      powerNames: vampCore
    }),
    makeRace({
      name: 'Drigg',
      page: 'bau2',
      img: ICONS.racaGoblin,
      atributos: { des: 2, sab: 1, for: -1 },
      size: 'sm',
      displacement: 6,
      tags: ['Baú Secreto'],
      description: '<p>Pequenos seres ribeirinhos mestres no artesanato de ossos e venenos. Longevidade normal. Devotos: Allihanna, Canastra, Hyninn, Megalokk, Nerelim, Oceano.</p>',
      powerNames: driggPowers
    }),
    makeRace({
      name: 'Khelk’kar',
      page: 'bau2',
      img: ICONS.racaLefou,
      atributos: { for: 2, con: 1, car: -2 },
      size: 'lg',
      displacement: 12,
      tags: ['Baú Secreto'],
      description: '<p>Feras escorpioides das Sanguinárias dotadas de ferrão venenoso e pinças poderosas. Longevidade x2. Devotos: Altair, Kallyadranoch, Lamashtu, Megalokk, O Deus do Medo.</p>',
      powerNames: khelkPowers
    })
  ];

  return [...races, ...powers];
}

module.exports = buildRacas;
