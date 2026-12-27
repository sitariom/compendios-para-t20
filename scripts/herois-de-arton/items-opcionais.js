#!/usr/bin/env node
/**
 * Regras Opcionais declarativas v3.2.1 — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA), Capítulo 4 (livro pp. 282–327; PDF pp. 284–329).
 *
 * Inventário exato (225 entradas, 0 duplicatas):
 *  - Complicações:          54 (32 gerais + 22 de classe — Tabela 4-1, p. 283)
 *  - Complicações de Idade: 19 (O Peso da Idade, pp. 290–291)
 *  - Objetivos Heroicos:     7 (pp. 292–293)
 *  - Papéis no Grupo:        9 (pp. 294–295)
 *  - Ingredientes:          20 (Tabela 4-7, p. 305)
 *  - Pratos Especiais:      27 (Tabela 4-8, p. 307)
 *  - Poderes de Culinária:   2 (p. 309: Ás da Cozinha, Bom de Garfo)
 *  - Construções:           80 (Tabela 4-10, pp. 318–319: 40 Nobreza, 10 Guerra, 10 Enganação, 10 Religião, 10 Misticismo)
 *  - Unidades Militares:     7 (Tabela 4-11, p. 323)
 */

const {
  makePowerEntry,
  makeGearEntry,
  buildActiveEffect,
  safeIcon,
  ICONS
} = require('./helpers');

const CAR_SKILLS = ['ades', 'atua', 'dipl', 'enga', 'inti', 'joga'];
const RESIST_SKILLS = ['fort', 'refl', 'vont'];

const VERIFIED = {
  prato: safeIcon('systems/tormenta20/icons/itens/gerais/prato-aventureiro.webp', ICONS.comida),
  sopa: safeIcon('systems/tormenta20/icons/itens/gerais/sopa-peixe.webp', ICONS.comida),
  racao: safeIcon('systems/tormenta20/icons/itens/gerais/racao-viagem.webp', ICONS.comida),
  ovo: safeIcon('systems/tormenta20/icons/itens/gerais/ovo.webp', ICONS.comida),
  bebida: safeIcon('systems/tormenta20/icons/itens/gerais/bebida-comum.webp', ICONS.comida),
  sal: safeIcon('systems/tormenta20/icons/itens/gerais/saco-de-sal.webp', ICONS.comida),
  ervas: safeIcon('systems/tormenta20/icons/itens/gerais/gorro-de-ervas.webp', ICONS.comida),
  alimentoMag: safeIcon('systems/tormenta20/icons/magias/abencoar-alimentos.webp', ICONS.comida),
  insignia: safeIcon('systems/tormenta20/icons/itens/gerais/insignia-do-exercito.webp', ICONS.combate),
  cavaleiro: safeIcon('systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-montaria.webp', ICONS.combate),
  bastiao: safeIcon('systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-bastiao.webp', ICONS.combate),
  inspiracao: safeIcon('systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp', ICONS.destino),
  porta: safeIcon('systems/tormenta20/icons/svg/door.svg', ICONS.svgChair),
  caveira: safeIcon('systems/tormenta20/icons/itens/itens-magicos/caveira-maldita.webp', ICONS.destino),
  livros: safeIcon('systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp', ICONS.livro)
};

function mkEff({ name, img, description, changes = [], statuses = [], disabled = false, transfer = true, duration = null }) {
  const opts = {
    name,
    img: safeIcon(img, ICONS.svgSkills),
    transfer,
    disabled,
    description: description || name,
    origin: name,
    changes,
    statuses
  };
  if (duration) opts.duration = duration;
  return buildActiveEffect(opts);
}

function addCh(key, value) {
  return { key, mode: 2, value: String(value) };
}

function complicacao(nome, { page, classe = null, comportamental = false, requisitos = '', description, changes = [], statuses = [], img = null, effDesc = null, disabled = false }) {
  const fullName = `Complicação: ${nome}`;
  const icon = safeIcon(img, classe ? ICONS.ataqueEsp : VERIFIED.caveira);
  const tags = ['Complicação'];
  if (classe) tags.push(classe);
  if (comportamental) tags.push('Comportamental');
  const tipoHtml = classe
    ? `<p><strong>Tipo:</strong> Complicação de Classe (${classe})${comportamental ? ' †' : ''}</p>`
    : `<p><strong>Tipo:</strong> Complicação Geral${comportamental ? ' †' : ''}</p>`;
  const effects = [];
  if (changes.length || statuses.length) {
    effects.push(mkEff({
      name: fullName,
      img: icon,
      disabled,
      description: effDesc || (statuses.length ? `Impõe condição: ${statuses.join(', ')}.` : `Penalidade da complicação ${nome}.`),
      changes,
      statuses
    }));
  }
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    tags,
    folderPath: ['Geral', 'Geral', 'Complicações'],
    page,
    requisitos,
    img: icon,
    description: `${tipoHtml}<p>${description}</p>`,
    effects
  });
}

function complicacaoIdade(nome, { page, description, changes = [], effDesc = null }) {
  const fullName = `Complicação de Idade: ${nome}`;
  const icon = VERIFIED.caveira;
  const effects = changes.length
    ? [mkEff({
        name: fullName,
        img: icon,
        description: effDesc || `Penalidade da complicação de idade ${nome}.`,
        changes
      })]
    : [];
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Complicação', 'Complicação de Idade'],
    folderPath: ['Geral', 'Geral', 'Complicações de Idade'],
    page,
    img: icon,
    description: `<p><strong>Tipo:</strong> Complicação de Idade (O Peso da Idade)</p><p>${description}</p>`,
    effects
  });
}

function objetivo(nome, { page, conceito, beneficio, penalidade, conclusao, img = null, effChanges = [], effDesc = null }) {
  const fullName = `Objetivo Heroico: ${nome}`;
  const icon = safeIcon(img, VERIFIED.inspiracao);
  const effects = effChanges.length
    ? [mkEff({
        name: `${fullName} (Benefício em Cena)`,
        img: icon,
        disabled: true,
        description: effDesc || beneficio,
        changes: effChanges
      })]
    : [];
  const description = [
    `<p>${conceito}</p>`,
    `<p><strong>Benefício:</strong> ${beneficio}</p>`,
    `<p><strong>Penalidade:</strong> ${penalidade}</p>`,
    `<p><strong>Conclusão:</strong> ${conclusao}</p>`
  ].join('');
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Objetivo Heroico'],
    folderPath: ['Geral', 'Geral', 'Objetivos Heroicos'],
    page,
    img: icon,
    description,
    effects
  });
}

function papel(nome, { page, description, beneficio, img = null, changes = [] }) {
  const fullName = `Papel no Grupo: ${nome}`;
  const icon = safeIcon(img, ICONS.destino);
  const effects = changes.length
    ? [mkEff({
        name: fullName,
        img: icon,
        description: beneficio,
        changes
      })]
    : [];
  return makePowerEntry({
    name: fullName,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Papel no Grupo'],
    folderPath: ['Geral', 'Geral', 'Papéis no Grupo'],
    page,
    img: icon,
    description: `<p>${description}</p><p><strong>Benefício:</strong> ${beneficio}</p>`,
    effects
  });
}

function ingrediente(nome, { page, preco, description, img = null }) {
  return makeGearEntry({
    name: nome,
    type: 'consumivel',
    tipo: 'alimentacao',
    preco,
    espacos: 0.5,
    tags: ['Culinária Avançada', 'Ingrediente'],
    folderPath: ['Culinária Avançada', 'Ingredientes'],
    page,
    img: safeIcon(img, VERIFIED.racao),
    description: `<p>${description}</p><p><strong>Uso:</strong> Ingrediente de ótima qualidade para preparo de pratos especiais (Culinária Avançada).</p>`
  });
}

function prato(nome, { page, preco, custoIngredientes, cd, ingredientes, beneficio, description, img = null, changes = [] }) {
  const icon = safeIcon(img, VERIFIED.prato);
  const effects = changes.length
    ? [mkEff({
        name: `Alimentação: ${nome}`,
        img: icon,
        disabled: true,
        transfer: true,
        description: beneficio,
        changes,
        duration: { seconds: 86400, rounds: null, startTime: null, combat: null, turns: null, startRound: null, startTurn: null }
      })]
    : [];
  const fullDesc = [
    `<p>${description}</p>`,
    `<p><strong>Benefício:</strong> ${beneficio} (dura 1 dia; apenas um bônus de alimentação por dia).</p>`,
    `<p><strong>Preparo (Ofício — Cozinheiro):</strong> CD ${cd}, 1 hora de trabalho. Ingredientes: ${ingredientes} (custo total: T$ ${custoIngredientes}; rende para o grupo inteiro, cerca de 5 pessoas). Porção individual pronta: T$ ${preco}.</p>`
  ].join('');
  return makeGearEntry({
    name: nome,
    type: 'consumivel',
    tipo: 'alimentacao',
    preco,
    espacos: 0,
    tags: ['Culinária Avançada', 'Prato Especial'],
    folderPath: ['Culinária Avançada', 'Pratos Especiais'],
    page,
    img: icon,
    description: fullDesc,
    effects
  });
}

function construcao(nome, { page, categoria, custo, resumo, requisitos = '', description, img = null }) {
  const catIcons = {
    Nobreza: VERIFIED.bastiao,
    Guerra: ICONS.combate,
    Enganação: ICONS.destino,
    Religião: ICONS.concedido,
    Misticismo: ICONS.magiaPoder
  };
  const icon = safeIcon(img, catIcons[categoria] || ICONS.svgChair);
  const fullDesc = [
    `<p><strong>Perícia / Categoria:</strong> ${categoria} | <strong>Custo:</strong> ${custo}</p>`,
    `<p><strong>Resumo:</strong> ${resumo}</p>`,
    `<p>${description}</p>`
  ].join('');
  return makePowerEntry({
    name: `Construção: ${nome}`,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Domínio', 'Construção', categoria],
    folderPath: ['Geral', 'Geral', 'Domínios', 'Construções'],
    page,
    requisitos,
    img: icon,
    description: fullDesc
  });
}

function unidade(nome, { page, construcaoReq, custo, manutencao, poder, deslocamento, defesa, dano, observacao = '' }) {
  const icon = nome === 'Cavaleiros' ? VERIFIED.cavaleiro : VERIFIED.insignia;
  const fullDesc = [
    `<p><strong>Construção Necessária:</strong> ${construcaoReq} | <strong>Custo de Recrutamento:</strong> ${custo} | <strong>Manutenção:</strong> ${manutencao}</p>`,
    `<p><strong>Poder:</strong> ${poder} | <strong>Deslocamento:</strong> ${deslocamento} | <strong>Defesa:</strong> ${defesa} | <strong>Dano:</strong> ${dano}</p>`,
    `<p>Unidade militar (10 membros) usada na defesa do domínio e como capanga em aventuras (não conta no limite de parceiros; máximo de unidades igual ao nível do domínio; cada unidade pode ser usada em apenas uma cena por aventura).${observacao ? ` ${observacao}` : ''}</p>`
  ].join('');
  return makePowerEntry({
    name: `Unidade Militar: ${nome}`,
    tipo: 'geral',
    subtipo: 'geral',
    tags: ['Domínio', 'Unidade Militar'],
    folderPath: ['Geral', 'Geral', 'Domínios', 'Unidades Militares'],
    page,
    img: icon,
    description: fullDesc
  });
}

function buildOpcionais() {
  const entries = [];

  // =========================================================================
  // 1. COMPLICAÇÕES (PDF pp. 284–289; book pp. 282–287; Tabela 4-1, p. 283)
  // =========================================================================
  // 1a. Complicações Gerais (32)
  entries.push(
    complicacao('Amaldiçoado', {
      page: 282,
      description: 'Você foi amaldiçoado por uma entidade poderosa, como um lich, um nobre feérico, um Lorde da Tormenta ou mesmo um deus. No início de cada cena envolvendo qualquer tipo de risco ou perigo, role 1d6. Em um resultado 1, você não consegue usar seus pontos de mana nessa cena.'
    }),
    complicacao('Apetitoso', {
      page: 282,
      description: 'Por algum motivo, feras salivam ao farejá-lo. Animais e monstros recebem +5 em testes de ataque e rolagens de dano contra você.'
    }),
    complicacao('Assombrado', {
      page: 282,
      description: 'Você é assombrado por um ser desagradável, como o fantasma de um ancestral, uma fada travessa ou um diabrete zombeteiro. Ele conta no seu limite de parceiros, mas não fornece nenhum benefício. Além disso, no início de cada cena envolvendo qualquer tipo de risco ou perigo, role um dado. Em um resultado ímpar, você fica alquebrado até o fim da cena.'
    }),
    complicacao('Cabeça Quente', {
      page: 282,
      description: 'Sempre que você sofre dano, seu próximo turno deve ser dedicado a atacar a fonte do dano. Se não puder atacá-la — por exemplo, se a fonte do dano for um inimigo fora do seu alcance ou algo que por definição não possa ser atacado, como um raio proveniente de uma tempestade — você deve gastar sua próxima ação de movimento esbravejando contra o ar.'
    }),
    complicacao('Caolho', {
      page: 282,
      description: 'Você não tem um dos olhos. Você sofre –2 em Iniciativa, Percepção, Pontaria e Reflexos e fica automaticamente flanqueado por dois ou mais oponentes em corpo a corpo.',
      changes: [
        addCh('system.pericias.inic.outros', -2),
        addCh('system.pericias.perc.outros', -2),
        addCh('system.pericias.pont.outros', -2),
        addCh('system.pericias.refl.outros', -2)
      ],
      effDesc: '–2 em Iniciativa, Percepção, Pontaria e Reflexos.'
    }),
    complicacao('Chato', {
      page: 283,
      description: 'Sempre que você sai de uma aldeia, uma festa acontece. Você sofre –5 em Diplomacia e a atitude inicial de NPCs em relação a você é uma categoria pior.',
      changes: [addCh('system.pericias.dipl.outros', -5)],
      effDesc: '–5 em Diplomacia.'
    }),
    complicacao('Combalido', {
      page: 283,
      description: 'Por alguma razão, natural ou sobrenatural, sua saúde é frágil. Você sofre –5 em Fortitude e recebe –1 PV por nível de personagem.',
      changes: [addCh('system.pericias.fort.outros', -5)],
      effDesc: '–5 em Fortitude (aplique manualmente –1 PV por nível).'
    }),
    complicacao('Covarde', {
      page: 283,
      description: 'Seu lema é “aquele que foge hoje vive para lutar amanhã”. Claro, se puder evitar a luta de amanhã também, melhor ainda! Você sofre –5 em testes de resistência contra efeitos de medo e, no início de cada cena envolvendo qualquer tipo de risco ou perigo, deve rolar um dado. Em um resultado ímpar, você fica abalado (mesmo que seja imune a isso).',
      changes: [addCh('system.tracos.resistencias.medo.bonus', -5)],
      effDesc: '–5 em resistência contra medo.'
    }),
    complicacao('Cria de Nimb', {
      page: 283,
      description: 'Você tem um parafuso a menos (talvez literalmente, se for um golem). Você sofre –5 em testes de perícias baseadas em Carisma. Além disso, no início de cada cena de ação, role 1d6. Com um resultado 1, você fica confuso (mesmo que seja imune a essa condição). Você não pode escolher esta complicação se for devoto de Nimb ou se, por algum outro motivo, seguir suas Obrigações & Restrições.',
      changes: CAR_SKILLS.map((sk) => addCh(`system.pericias.${sk}.outros`, -5)),
      effDesc: '–5 em perícias baseadas em Carisma (Adestramento, Atuação, Diplomacia, Enganação, Intimidação e Jogatina).'
    }),
    complicacao('Criado na Cidade', {
      page: 283,
      description: 'Você não se dá bem no mato. Você sofre –5 em Sobrevivência e, quando descansa nos ermos, sua recuperação é uma categoria pior (se já era ruim, você recupera apenas 1 PV e 1 PM, independentemente do seu nível).',
      changes: [addCh('system.pericias.sobr.outros', -5)],
      effDesc: '–5 em Sobrevivência.'
    }),
    complicacao('Crise de Fé', {
      page: 283,
      comportamental: true,
      description: 'Você segue um dos deuses do Panteão, mas no fundo se pergunta se isso é o certo a fazer. Você sofre –2 em Vontade e segue as Obrigações & Restrições de um deus, mas não recebe nenhum poder concedido por isso nem conta como devoto dessa divindade para cumprir pré-requisitos. Você não pode ser devoto de outro deus. †',
      changes: [addCh('system.pericias.vont.outros', -2)],
      effDesc: '–2 em Vontade.'
    }),
    complicacao('Desprotegido', {
      page: 283,
      description: 'Você nunca aprendeu a se defender. Você sofre –2 na Defesa e em testes de resistência.',
      changes: [
        addCh('system.attributes.defesa.outros', -2),
        ...RESIST_SKILLS.map((sk) => addCh(`system.pericias.${sk}.outros`, -2))
      ],
      effDesc: '–2 na Defesa e em testes de resistência (Fortitude, Reflexos e Vontade).'
    }),
    complicacao('Distraído', {
      page: 283,
      description: 'Você é muito desligado e... Hein? Do que estávamos falando? Você sofre –5 em Iniciativa e Percepção.',
      changes: [
        addCh('system.pericias.inic.outros', -5),
        addCh('system.pericias.perc.outros', -5)
      ],
      effDesc: '–5 em Iniciativa e Percepção.'
    }),
    complicacao('Emotivo', {
      page: 284,
      description: 'Fadado a sofrer, você não se beneficia de efeitos que forneçam bônus numéricos (em atributos, testes, Defesa etc.) usados por outros personagens.'
    }),
    complicacao('Expurgo de Wynna', {
      page: 284,
      description: 'Algo em você não agrada à Deusa da Magia. Você sofre –5 em testes de resistência contra efeitos mágicos.',
      changes: [addCh('system.tracos.resistencias.magia.bonus', -5)],
      effDesc: '–5 em resistência contra efeitos mágicos.'
    }),
    complicacao('Fracote', {
      page: 284,
      description: 'Você cresceu dentro dos muros de um palácio ou enfurnado na torre de um mago e nunca praticou atividades físicas. Você está permanentemente fraco (mesmo que seja imune a essa condição).',
      statuses: ['fraco'],
      effDesc: 'Permanentemente fraco.'
    }),
    complicacao('Hedonista', {
      page: 284,
      description: 'Você está acostumado a viver no luxo e não aceita nada abaixo disso. Em condições luxuosas, sua recuperação de PV e PM é igual ao seu nível. Em condições confortáveis, sua recuperação é igual à metade do seu nível. Em condições normais ou ruins, você recupera apenas 1 PV e 1 PM, independentemente do seu nível.'
    }),
    complicacao('Ímpio', {
      page: 284,
      description: 'Você odeia os deuses — e eles sabem disso. Você sofre –5 em testes de resistência contra magias divinas e não pode se beneficiar de efeitos dessas magias.'
    }),
    complicacao('Impulsivo', {
      page: 284,
      description: 'Você age primeiro e pensa depois (ou nunca). Você sofre –5 em Furtividade e Investigação, e não pode fazer as ações atrasar e preparar.',
      changes: [
        addCh('system.pericias.furt.outros', -5),
        addCh('system.pericias.inve.outros', -5)
      ],
      effDesc: '–5 em Furtividade e Investigação.'
    }),
    complicacao('Inculto', {
      page: 284,
      description: 'Você não teve acesso à educação. Você é analfabeto e recebe duas perícias treinadas a menos (isso pode reduzir as perícias que você pode escolher a zero, mas não afeta as perícias fixas de sua classe).'
    }),
    complicacao('Indolente', {
      page: 284,
      description: 'Você é apático e preguiçoso. Você sofre –5 em Reflexos e –3m em seu deslocamento.',
      changes: [
        addCh('system.pericias.refl.outros', -5),
        addCh('system.attributes.movement.walk.bonus', -3)
      ],
      effDesc: '–5 em Reflexos e –3m em deslocamento.'
    }),
    complicacao('Ingênuo', {
      page: 284,
      description: 'Não há maldade em seu coração. Você sofre –5 em Enganação, Intuição, Investigação e Ladinagem.',
      changes: [
        addCh('system.pericias.enga.outros', -5),
        addCh('system.pericias.intu.outros', -5),
        addCh('system.pericias.inve.outros', -5),
        addCh('system.pericias.ladi.outros', -5)
      ],
      effDesc: '–5 em Enganação, Intuição, Investigação e Ladinagem.'
    }),
    complicacao('Maneta', {
      page: 284,
      description: 'Você não tem uma das mãos. Você só pode empunhar um item (e, obviamente, não pode usar armas de duas mãos).'
    }),
    complicacao('Marcado pelo Passado', {
      page: 284,
      description: 'Um evento em seu passado o deixou taciturno e sombrio. Você sofre –5 em Diplomacia e recebe –1 PM por nível de personagem.',
      changes: [addCh('system.pericias.dipl.outros', -5)],
      effDesc: '–5 em Diplomacia (aplique manualmente –1 PM por nível).'
    }),
    complicacao('Matugo', {
      page: 284,
      description: 'Você não se dá bem em cidades. Você fica alquebrado em ambientes urbanos e, quando descansa nesses ambientes, sua recuperação é uma categoria pior (se já era ruim, você recupera apenas 1 PV e 1 PM, independentemente do seu nível).'
    }),
    complicacao('Míope', {
      page: 284,
      description: 'Você tem dificuldade de enxergar objetos distantes. Como alternativa, acha covardia atacar de longe e nunca treinou com armas de ataque à distância. Você sofre –5 em Percepção e Pontaria, e fica desprevenido contra efeitos que se originem além de alcance curto.',
      changes: [
        addCh('system.pericias.perc.outros', -5),
        addCh('system.pericias.pont.outros', -5)
      ],
      effDesc: '–5 em Percepção e Pontaria.'
    }),
    complicacao('Mouco', {
      page: 284,
      description: 'Sua audição é ruim. Você sofre –2 em Iniciativa, Intuição, Percepção e Reflexos.',
      changes: [
        addCh('system.pericias.inic.outros', -2),
        addCh('system.pericias.intu.outros', -2),
        addCh('system.pericias.perc.outros', -2),
        addCh('system.pericias.refl.outros', -2)
      ],
      effDesc: '–2 em Iniciativa, Intuição, Percepção e Reflexos.'
    }),
    complicacao('Paladar Infantil', {
      page: 284,
      description: 'Você é chato para comer. Não se beneficia de itens da categoria alimentação, nem de poções. Além disso, sofre –2 em testes de perícias baseadas em Carisma durante situações sociais baseadas em refeições, como um banquete no palácio ou uma noite na taverna.'
    }),
    complicacao('Paranoico', {
      page: 284,
      description: 'Você não confia em ninguém, nem em seus aliados. Você precisa passar em um teste de Vontade (CD 20 + seu nível) para aceitar qualquer ajuda — até mesmo cura! Se falhar no teste, recusa a ajuda e, se for ajudado mesmo assim (contra sua vontade), fica alquebrado até o fim da cena. Além disso, você não dorme direito: sua condição de descanso é sempre uma categoria pior do que seria pelas circunstâncias (se já era ruim, você recupera apenas 1 PV e 1 PM, independentemente do seu nível).'
    }),
    complicacao('Temeroso', {
      page: 284,
      description: 'Você tem medo de se machucar. Como alternativa, treinou apenas com armas de ataque à distância e não sabe o que fazer quando as coisas ficam mais “pessoais”. Você sofre –5 em Luta e, enquanto estiver adjacente a um inimigo, fica abalado.',
      changes: [addCh('system.pericias.luta.outros', -5)],
      effDesc: '–5 em Luta.'
    }),
    complicacao('Tolo', {
      page: 284,
      description: 'É fácil enganá-lo e manipulá-lo. Você sofre –5 em Intuição e Vontade.',
      changes: [
        addCh('system.pericias.intu.outros', -5),
        addCh('system.pericias.vont.outros', -5)
      ],
      effDesc: '–5 em Intuição e Vontade.'
    }),
    complicacao('Vagaroso', {
      page: 285,
      description: '“Devagar e sempre vence a corrida” é o que você diz. E, se não vencer, pelo menos você não se cansou. Você está permanentemente sob efeito da condição lento (todas as suas formas de deslocamento são reduzidas à metade e você não pode correr ou fazer investidas).',
      statuses: ['lento'],
      effDesc: 'Permanentemente lento.'
    })
  );

  // 1b. Complicações de Classe (22)
  entries.push(
    complicacao('Arcanista de Rotina', {
      page: 285,
      classe: 'Arcanista',
      description: 'Você não está acostumado a lançar magias sob pressão. Se estiver em alcance curto de qualquer ameaça, é considerado sob condição ruim para lançar magias. Se já estiver sob efeito de uma condição ruim ou terrível para conjurar, a CD do teste aumenta em +2.'
    }),
    complicacao('Foco Exigente', {
      page: 285,
      classe: 'Arcanista',
      requisitos: 'Bruxo.',
      description: 'Seu foco o pune quando você falha. Sempre que uma criatura passa em um teste de resistência contra uma magia sua, você perde 1 PV por PM gasto na magia.'
    }),
    complicacao('Linhagem Prepotente', {
      page: 285,
      classe: 'Arcanista',
      requisitos: 'Feiticeiro.',
      description: 'Sua magia inata rejeita auxílio de cacarecos. Você não pode usar catalisadores e itens esotéricos mundanos. Você ainda pode usar itens esotéricos mágicos, já que esses são verdadeiramente imbuídos de magia — como você!'
    }),
    complicacao('Mente Cansada', {
      page: 285,
      classe: 'Arcanista',
      requisitos: 'Mago.',
      description: 'Quanto mais magias você aprende, mais difícil fica lembrar de todas! Para cada círculo de magia que você pode lançar, o total de magias que pode memorizar diminui em 1.'
    }),
    complicacao('De Peito Aberto', {
      page: 285,
      classe: 'Bárbaro',
      comportamental: true,
      description: 'Você tem tatuagens tribais que quer exibir, confia na sua resistência natural ou só acha seu corpo lindo. Seja qual for o motivo, você não pode vestir armaduras e seu limite de itens vestidos diminui em dois. †'
    }),
    complicacao('Totem Gigante', {
      page: 285,
      classe: 'Bárbaro',
      comportamental: true,
      description: 'Você interpreta a orientação de levar o totem de sua tribo consigo muito literalmente. Você carrega uma grande coluna de madeira esculpida que jamais pode abandonar. A coluna ocupa 10 espaços e impõe penalidade de armadura –5. †',
      changes: [
        addCh('system.pericias.acro.outros', -5),
        addCh('system.pericias.furt.outros', -5),
        addCh('system.pericias.ladi.outros', -5)
      ],
      effDesc: 'Penalidade de armadura –5 (Acrobacia, Furtividade e Ladinagem; demais perícias de armadura aplicam manualmente).'
    }),
    complicacao('Estrelismo', {
      page: 286,
      classe: 'Bardo',
      description: 'Você é lindo, talentoso e… extremamente egocêntrico. Você sofre –5 em testes de Diplomacia e Intuição. Além disso, sempre que falha em um teste de Atuação, fica alquebrado até o fim da cena.',
      changes: [
        addCh('system.pericias.dipl.outros', -5),
        addCh('system.pericias.intu.outros', -5)
      ],
      effDesc: '–5 em Diplomacia e Intuição.'
    }),
    complicacao('Falastrão', {
      page: 286,
      classe: 'Bardo',
      description: 'Você está sempre dando suas palestrinhas. Você não consegue ficar quieto e deve ser sempre o primeiro a falar, por mais inconveniente que isso possa ser. Você sofre –5 em testes de Furtividade e Nobreza e pode se envolver em diversos problemas, especialmente se estiver diante de certas autoridades ou tentando passar discretamente por alguém.',
      changes: [
        addCh('system.pericias.furt.outros', -5),
        addCh('system.pericias.nobr.outros', -5)
      ],
      effDesc: '–5 em Furtividade e Nobreza.'
    }),
    complicacao('Coragem Líquida', {
      page: 286,
      classe: 'Bucaneiro',
      description: 'No início do seu turno, em cenas envolvendo qualquer risco ou perigo, role 1d4. Em um resultado 1, você precisa gastar uma ação de movimento para tomar um gole de bebida. Se não puder, fica pasmo pela rodada (mesmo se for imune a isso). Hic!'
    }),
    complicacao('Esbanjador', {
      page: 286,
      classe: 'Bucaneiro',
      description: 'Você tem certas necessidades, que alguns chamam de “luxo” — mas, para você, são o motivo de viver! Para subir de nível, além de acumular XP suficiente, você deve “torrar” tibares em festas e frivolidades, em um valor igual a 20% da diferença do dinheiro inicial do nível que vai alcançar para o nível atual (por exemplo, T$ 200 para subir para o 5° nível).'
    }),
    complicacao('Limitado a (Criatura)', {
      page: 286,
      classe: 'Caçador',
      description: 'Você se especializou em lutar contra um inimigo específico — e só. Escolha um tipo de criatura do poder Inimigo de (Criatura). O custo base para usar Marca da Presa contra criaturas de outros tipos muda para 3 PM.'
    }),
    complicacao('Superprotetor', {
      page: 286,
      classe: 'Cavaleiro',
      description: 'Você se preocupa com o bem-estar do seu grupo e faz questão de ficar perto de seus companheiros — mesmo que isso não seja a melhor estratégia! Durante qualquer cena envolvendo qualquer tipo de risco ou perigo, você sempre deve terminar seu turno adjacente a um aliado. Se não fizer isso, fica alquebrado e sofre –2 em seus testes por 1 rodada.'
    }),
    complicacao('Divindade Exigente', {
      page: 286,
      classe: 'Clérigo',
      description: 'Você serve a sua divindade com afinco, mas às vezes ela quer sua atenção exclusiva. Sempre que lançar uma magia divina, role 1d6. Em um resultado 1, você fica frustrado (essa condição é cumulativa).'
    }),
    complicacao('Preparação Litúrgica', {
      page: 286,
      classe: 'Clérigo',
      description: 'Você só pode lançar magias preparadas; suas outras magias não podem ser lançadas, mesmo que você tenha pontos de mana para isso. Para preparar magias, você precisa gastar uma hora de seu dia orando, meditando, entoando mantras ou fazendo qualquer outro tipo de ritual litúrgico. Ao fazer isso, você escolhe metade das magias que conhece (por exemplo, se conhece 5 magias, escolhe 2) e só pode lançar as magias escolhidas. Caso não possa se preparar, não pode trocar as magias escolhidas no dia anterior.'
    }),
    complicacao('Tosco', {
      page: 287,
      classe: 'Druida',
      comportamental: true,
      description: 'Você não se dá bem com objetos civilizados. Você não pode usar itens superiores. †'
    }),
    complicacao('Precavido', {
      page: 287,
      classe: 'Guerreiro',
      description: 'Enquanto não conhece as capacidades do inimigo, você prefere lutar de maneira cautelosa. Tanta preocupação causa –2 em testes de ataque e resistência. A partir da segunda rodada de combate, você pode se livrar dessa penalidade até o fim da cena gastando uma ação de movimento e passando em um teste de Guerra (CD 15 + ND do inimigo mais poderoso na cena).',
      changes: [
        addCh('system.modificadores.ataque.geral', -2),
        ...RESIST_SKILLS.map((sk) => addCh(`system.pericias.${sk}.outros`, -2))
      ],
      effDesc: '–2 em testes de ataque e de resistência (desative ao passar no teste de Guerra).'
    }),
    complicacao('Trabalhador Ocupado', {
      page: 287,
      classe: 'Inventor',
      description: 'Você está tão ocupado trabalhando para os outros que não tem tempo de fazer seus próprios projetos! Você não recebe a habilidade Protótipo e, quando recebe a habilidade Fabricar Item Superior, não recebe um item gratuito.'
    }),
    complicacao('Honra de Ladrão', {
      page: 287,
      classe: 'Ladino',
      comportamental: true,
      description: 'Você pode ser um bandido e salafrário, mas tem seus princípios. Você sempre cumpre suas promessas e nunca rouba ou tira vantagem de pessoas com menos recursos que você e seu grupo. O mestre tem a palavra final sobre o que é “tirar vantagem” de alguém. †'
    }),
    complicacao('Firula', {
      page: 287,
      classe: 'Lutador',
      comportamental: true,
      description: 'Na primeira rodada de cada combate, você deve gastar uma ação padrão apresentando-se, fazendo uma coreografia ou informando seu peso, altura e cartel. †'
    }),
    complicacao('Filantropo', {
      page: 287,
      classe: 'Nobre',
      description: 'Você doa parte de sua riqueza para fazer o bem. Você não recebe a habilidade Espólio e, quando usa sua habilidade Riqueza, recebe apenas metade do valor normal.'
    }),
    complicacao('Mimado', {
      page: 287,
      classe: 'Nobre',
      description: 'Bajulado desde criança, você fica desconcertado sempre que percebe que não é tão bom quanto lhe diziam. Na primeira vez em cada cena que falha em um teste de perícia, você perde 1 PM por patamar. Se já estiver sem PM, você fica frustrado por 1 rodada.'
    }),
    complicacao('Certinho', {
      page: 287,
      classe: 'Paladino',
      description: 'Você faz tudo do jeito correto e fica desconfortável quando um de seus companheiros não age dessa forma. Sempre que um aliado fizer algo que violaria seu Código do Herói, isso conta como uma violação sua — a menos que você não note, o que exige dele um teste de Enganação ou Furtividade contra a sua Percepção ou Intuição (o que for maior).'
    })
  );

  // 1c. Complicações de Idade — O Peso da Idade (PDF pp. 292–293; book pp. 290–291) — 19
  entries.push(
    complicacaoIdade('Abatido', {
      page: 290,
      description: 'Seu vigor se foi. Você recebe –2 PV por nível.'
    }),
    complicacaoIdade('Catarata', {
      page: 290,
      description: 'Seus olhos já não são os mesmos. Você sofre –5 em Percepção e Pontaria.',
      changes: [
        addCh('system.pericias.perc.outros', -5),
        addCh('system.pericias.pont.outros', -5)
      ],
      effDesc: '–5 em Percepção e Pontaria.'
    }),
    complicacaoIdade('Dedos Trêmulos', {
      page: 290,
      description: 'Você sofre –2 em Luta e Pontaria. Além disso, quando usa um item que esteja empunhando, role 1d4. Em um resultado 1, você derruba esse item.',
      changes: [
        addCh('system.pericias.luta.outros', -2),
        addCh('system.pericias.pont.outros', -2)
      ],
      effDesc: '–2 em Luta e Pontaria.'
    }),
    complicacaoIdade('Definhamento', {
      page: 290,
      description: 'A idade roubou seu peso, deixando-o um fiapo do que era antes. Você sofre –5 em Fortitude e em testes de manobras de combate.',
      changes: [addCh('system.pericias.fort.outros', -5)],
      effDesc: '–5 em Fortitude (aplique manualmente –5 em testes de manobras de combate).'
    }),
    complicacaoIdade('Desatento', {
      page: 290,
      description: 'Você já não é mais tão atento quanto outrora. Na primeira rodada de qualquer cena de ação, role um dado. Em um resultado ímpar, você fica surpreendido (mesmo que um efeito possa evitar isso).'
    }),
    complicacaoIdade('"Devagar, Jovem!"', {
      page: 290,
      description: 'Você já não anda no mesmo ritmo que antes. Seu deslocamento diminui em –3m e você não pode correr ou fazer investidas.',
      changes: [addCh('system.attributes.movement.walk.bonus', -3)],
      effDesc: '–3m em deslocamento (não pode correr ou fazer investidas).'
    }),
    complicacaoIdade('Gota', {
      page: 290,
      description: 'Sempre que faz um teste de Destreza ou de perícias baseadas nesse atributo você perde 1d6 pontos de vida. Você só pode recuperar esses PV com descanso.'
    }),
    complicacaoIdade('Juntas Duras', {
      page: 290,
      description: 'Suas articulações doem. Você sofre –5 em testes de Acrobacia e Reflexos.',
      changes: [
        addCh('system.pericias.acro.outros', -5),
        addCh('system.pericias.refl.outros', -5)
      ],
      effDesc: '–5 em Acrobacia e Reflexos.'
    }),
    complicacaoIdade('Melancólico', {
      page: 290,
      description: 'Você já não tem mais tanta motivação para realizar grandes façanhas. Você perde 1 PM por nível.'
    }),
    complicacaoIdade('Memórias Tristes', {
      page: 291,
      description: 'Você passou por um trauma, como a perda de um ente querido ou a culpa por um erro que cometeu e pelo qual nunca se perdoou. Sempre que rola um resultado 1 natural em qualquer teste, você fica pasmo por 1 rodada e frustrado até o fim do dia (cumulativo).'
    }),
    complicacaoIdade('"No Meu Tempo…"', {
      page: 291,
      description: 'Você se prende a visões idealizadas de um passado que nunca existiu e se torna presa fácil para manipulação. Você sofre –5 em Intuição e Vontade.',
      changes: [
        addCh('system.pericias.intu.outros', -5),
        addCh('system.pericias.vont.outros', -5)
      ],
      effDesc: '–5 em Intuição e Vontade.'
    }),
    complicacaoIdade('Pulmão Ruim', {
      page: 291,
      description: 'Quando corre ou prende a respiração, você precisa fazer testes de Fortitude para não ficar fatigado a partir da primeira rodada (normalmente, personagens só precisam fazer esses testes após um número de rodadas igual a sua Constituição +1). Além disso, sempre que faz uma investida, você fica fatigado até o fim da cena.'
    }),
    complicacaoIdade('Rabugento', {
      page: 291,
      description: 'Você reclama de tudo. Você sofre –5 em testes de Carisma e de perícias baseadas nesse atributo, exceto Intimidação.',
      changes: ['ades', 'atua', 'dipl', 'enga', 'joga'].map((sk) => addCh(`system.pericias.${sk}.outros`, -5)),
      effDesc: '–5 em perícias baseadas em Carisma, exceto Intimidação (Adestramento, Atuação, Diplomacia, Enganação e Jogatina).'
    }),
    complicacaoIdade('Recurvado', {
      page: 291,
      description: 'A idade dobrou suas costas. Você conta como uma categoria de tamanho menor para alcance natural, modificador de manobras e armas que pode empunhar (mas não para espaço ocupado, modificador de Furtividade ou dano de armas naturais).'
    }),
    complicacaoIdade('Sono Ruim', {
      page: 291,
      description: 'Você acorda várias vezes no meio da noite, o que atrapalha seu descanso. Sua recuperação de PM e PV é sempre uma categoria pior. Se a condição de descanso já é ruim, você recupera apenas 1 PM e 1 PV, independentemente do seu nível. Se já recupera apenas 1 PM e 1 PV, não recupera nada!'
    }),
    complicacaoIdade('Teimoso', {
      page: 291,
      description: 'Sempre que falha em um teste de atributo ou de perícia que possa tentar novamente, você é obrigado a tentar pelo menos mais uma vez (mesmo que isso possa prejudicá-lo). Teimoso é quem teima com você!'
    }),
    complicacaoIdade('Tosse', {
      page: 291,
      description: 'Em cenas de ação, role 1d6 no início de cada rodada. Num resultado 1, você tem uma crise de tosse e fica atordoado por 1 rodada. Em cenas de interpretação, role 1d6 sempre que fizer um teste de perícia baseada em Carisma. Num resultado 1, você tem uma crise de tosse e sofre uma penalidade de –5 nesse teste.'
    }),
    complicacaoIdade('Turrão', {
      page: 291,
      description: 'Você faz tudo sempre do seu jeito e tem dificuldade de lidar com coisas nas quais não é perito. Você não recebe o bônus de metade do nível em perícias nas quais não é treinado.'
    }),
    complicacaoIdade('Velha Ferida', {
      page: 291,
      description: 'Você tem um machucado antigo, que nunca cicatrizou direito. Sempre que você sofre um acerto crítico, o multiplicador de dano aumenta em +1 e você fica fraco (mesmo que seja imune, cumulativo).'
    })
  );

  // =========================================================================
  // 2. OBJETIVOS HEROICOS (PDF pp. 294–295; book pp. 292–293) — 7
  // =========================================================================
  entries.push(
    objetivo('Desafio', {
      page: 292,
      conceito: 'Você quer fazer algo muito difícil, apenas porque é difícil. Deseja escalar o Monte do Dragão Adormecido sem equipamento, sem magias e vendado; ou vencer Laan numa corrida a pé; ou derrotar Maquius em combate desarmado após ter bebido mais do que ele.',
      beneficio: 'Você recebe +2d4 PM temporários.',
      penalidade: 'Você fica fatigado.',
      conclusao: 'Você recebe +1 em dois atributos diferentes a sua escolha.'
    }),
    objetivo('Descoberta', {
      page: 293,
      conceito: 'Você deseja aprender um conhecimento específico, formular uma teoria ou desvendar um mistério: quer visitar todos os reinos dos deuses, descobrir como criar uma nova raça de seres vivos ou solucionar o assassinato do Rei de Salistick.',
      beneficio: 'Você recebe um bônus de +2 em testes de Inteligência e de perícias baseadas nesse atributo.',
      penalidade: 'Você fica frustrado.',
      conclusao: 'Você recebe +1 em Inteligência e um poder geral a sua escolha.',
      effChanges: ['conh', 'guer', 'inve', 'mist', 'nobr'].map((sk) => addCh(`system.pericias.${sk}.outros`, 2)),
      effDesc: '+2 em perícias baseadas em Inteligência (Ofícios aplicam manualmente).'
    }),
    objetivo('Liderança', {
      page: 293,
      conceito: 'Você quer ascender socialmente e conquistar uma posição de destaque: Alto Comandante da Ordem da Luz, irmão mais velho da Companhia dos Irmãos ou o próximo Ayrrak de Lamnor. Você é movido pela ambição, ou talvez seja o legítimo herdeiro de algum título.',
      beneficio: 'Você recebe +2 em testes de Carisma e de perícias baseadas nesse atributo.',
      penalidade: 'Você fica alquebrado.',
      conclusao: 'Você recebe +1 em Carisma e uma estrutura ou benefício equivalente, a critério do mestre.',
      effChanges: CAR_SKILLS.map((sk) => addCh(`system.pericias.${sk}.outros`, 2)),
      effDesc: '+2 em perícias baseadas em Carisma.'
    }),
    objetivo('Obra', {
      page: 293,
      conceito: 'Você deseja construir uma obra monumental, algo nunca visto em Arton. Por exemplo, uma estátua maior que a de Sckhar, uma ponte ligando os dois continentes ou uma embarcação capaz de cruzar o éter divino.',
      beneficio: 'Você recebe +2 em testes de resistência e 1d4 PM temporários.',
      penalidade: 'Você fica abalado.',
      conclusao: 'Você recebe +1 em Constituição e os benefícios de sua obra (provavelmente uma base, domínio, negócio ou veículo, a critério do mestre).',
      effChanges: RESIST_SKILLS.map((sk) => addCh(`system.pericias.${sk}.outros`, 2)),
      effDesc: '+2 em testes de resistência (Fortitude, Reflexos e Vontade).'
    }),
    objetivo('Riqueza', {
      page: 293,
      conceito: 'Você quer dinheiro, pura e simplesmente. Não é o mesmo que ascensão social, pois não envolve reconhecimento ou legitimidade. Para cumprir este objetivo, você deve acumular uma quantidade de tibares decidida pelo mestre (provavelmente um milhão!). Equipamento, patrimônio, domínios, propriedades e outros bens não contam para o cumprimento do objetivo, apenas dinheiro vivo!',
      beneficio: 'O custo em PM de suas habilidades é reduzido em –1.',
      penalidade: 'Você fica alquebrado.',
      conclusao: 'Escolha uma habilidade com custo em PM. O custo em PM para usá-la é reduzido em –2 PM (cumulativo com outras reduções). Além disso, agora você pode gastar o dinheiro guardado!'
    }),
    objetivo('Salvação', {
      page: 293,
      conceito: 'Você deseja ajudar, encontrar ou resgatar uma pessoa necessitada, perdida ou aprisionada. Como alternativa, pode querer ajudar toda uma população. Por exemplo, quer libertar seu irmão da Fortaleza Hardof, devolver a divindade a Tilliann ou reformar toda a Favela dos Goblins.',
      beneficio: 'Você recebe +2 na Defesa.',
      penalidade: 'Você fica vulnerável.',
      conclusao: 'Você recebe +2 na Defesa e em testes de resistência, além de um parceiro mestre de um tipo a sua escolha.',
      effChanges: [addCh('system.attributes.defesa.outros', 2)],
      effDesc: '+2 na Defesa.'
    }),
    objetivo('Vingança', {
      page: 293,
      conceito: 'Você quer matar, prender ou punir uma pessoa ou monstro que lhe fez um grande mal. Seja quem for, deve ser um vilão poderoso: Hermann Von Krauser, Ferren Asloth ou mesmo Gatzvalith!',
      beneficio: 'Uma vez por rodada, você recebe +5 em uma rolagem de dano.',
      penalidade: 'Você fica fraco.',
      conclusao: 'Você recebe +1 em Força e um poder de combate a sua escolha.'
    })
  );

  // =========================================================================
  // 3. PAPÉIS NO GRUPO (PDF pp. 296–297; book pp. 294–295) — 9
  // =========================================================================
  entries.push(
    papel('Advogado', {
      page: 294,
      description: 'O papel do advogado é simples: ajudar o grupo com regras. O jogador deve conhecer bem o sistema e saber onde encontrar a maior parte das informações, auxiliando novatos, achando regras no livro quando o mestre pede e opinando (quando solicitado) sobre otimização de fichas.',
      beneficio: 'Se for o advogado, você recebe +1 ponto de mana.',
      changes: [addCh('system.attributes.pm.bonus', 1)]
    }),
    papel('Arquivista', {
      page: 294,
      description: 'O arquivista anota nomes de NPCs e lugares, acontecimentos importantes, objetivos que outros jogadores tenham declarado e as relações entre os coadjuvantes mais importantes, impedindo que informações da história sejam ignoradas ou confundidas.',
      beneficio: 'Se for o arquivista, você recebe +1 em Diplomacia.',
      changes: [addCh('system.pericias.dipl.outros', 1)]
    }),
    papel('Bibliotecário', {
      page: 294,
      description: 'O bibliotecário é o guardião das informações que o grupo possui sobre o cenário. Assim que o grupo descobre algo digno de nota, faz uma anotação com o livro e a página onde a informação pode ser encontrada para consulta.',
      beneficio: 'Se for o bibliotecário, você recebe +1 em Conhecimento.',
      img: VERIFIED.livros,
      changes: [addCh('system.pericias.conh.outros', 1)]
    }),
    papel('Cartógrafo', {
      page: 294,
      description: 'O cartógrafo mapeia o terreno onde o grupo está — masmorras ou ermos —, controla posições relativas em combate quando não há mapas de batalha, sabe a distância aproximada entre pontos de interesse e pode auxiliar o tesoureiro a controlar mantimentos.',
      beneficio: 'Se for o cartógrafo, você recebe +1 em Sobrevivência.',
      changes: [addCh('system.pericias.sobr.outros', 1)]
    }),
    papel('Enfermeiro', {
      page: 295,
      description: 'O enfermeiro mantém o controle de condições e penalidades que afetam os membros do grupo, totais de PV e suprimentos de cura. Se houver personagens sangrando, lembra dos testes de Constituição e alerta sobre companheiros prestes a morrer.',
      beneficio: 'Se for o enfermeiro, você recebe +1 em Cura.',
      changes: [addCh('system.pericias.cura.outros', 1)]
    }),
    papel('Estrategista', {
      page: 295,
      description: 'O estrategista mantém o controle da iniciativa e dos efeitos que afetam os personagens em combate, lembrando bônus temporários e principais poderes de combate de cada membro do grupo.',
      beneficio: 'Se for o estrategista, você recebe +1 em Guerra.',
      img: ICONS.combate,
      changes: [addCh('system.pericias.guer.outros', 1)]
    }),
    papel('Teratólogo', {
      page: 295,
      description: 'O teratólogo mantém o controle sobre habilidades e fraquezas de monstros e inimigos que os personagens conheçam, registrando estratégias e vulnerabilidades e ajudando também a lembrar o mestre.',
      beneficio: 'Se for o teratólogo, você recebe +1 em Misticismo.',
      img: ICONS.magiaPoder,
      changes: [addCh('system.pericias.mist.outros', 1)]
    }),
    papel('Tesoureiro', {
      page: 295,
      description: 'Responsável por anotar os bens do grupo, dividir o tesouro encontrado igualmente e controlar bens de propriedade coletiva, incluindo quanto cada personagem investiu.',
      beneficio: 'Se for o tesoureiro, você recebe +1 em Nobreza ou em um Ofício.'
    }),
    papel('Xerife', {
      page: 295,
      description: 'O xerife é um auxiliar do mestre que pode ser contactado discretamente para ajudar a empurrar o grupo para a frente em momentos de indecisão exagerada, conter excesso de piadas ou servir de “voz do bom senso”.',
      beneficio: 'Se for o xerife, você recebe +1 em Iniciativa.',
      img: VERIFIED.insignia,
      changes: [addCh('system.pericias.inic.outros', 1)]
    })
  );

  // =========================================================================
  // 4. CULINÁRIA AVANÇADA (PDF pp. 307–311; book pp. 305–309)
  // =========================================================================
  // 4a. Ingredientes (Tabela 4-7, p. 305) — 20
  entries.push(
    ingrediente('Açúcar das Fadas', {
      page: 305,
      preco: 50,
      img: VERIFIED.alimentoMag,
      description: 'Um pó prateado, brilhante e doce. Alguns dizem que é tirado de frutas que nascem apenas na Pondsmânia; outros, que cai das asas de certas criaturas feéricas. Seja como for, é raro e caro.'
    }),
    ingrediente('Ave', {
      page: 305,
      preco: 4,
      description: 'Carne de aves comuns, como frango e ganso.'
    }),
    ingrediente('Avelã de Norba', {
      page: 305,
      preco: 40,
      description: 'Um tipo específico de avelã, que apenas os esquilos de Norba (nas Repúblicas Livres de Sambúrdia) conseguem encontrar.'
    }),
    ingrediente('Carne', {
      page: 306,
      preco: 16,
      description: 'De ovelha, gado ou trobo. Um alimento caro, pois esses animais são criados primariamente para outros usos — respectivamente, lã, leite e tração.'
    }),
    ingrediente('Carne de Caça', {
      page: 306,
      preco: 32,
      description: 'De animais como cervo, javali e faisão, ou mesmo de monstros como urso-coruja, serpe e lobo-das-cavernas. É ainda mais cara que a carne de animais de criação, mas também é mais nutritiva e possui sabor mais pronunciado.'
    }),
    ingrediente('Cereal', {
      page: 306,
      preco: 1,
      description: 'A base da alimentação artoniana. Os mais comuns são o trigo, o centeio e a cevada, embora outros, como o arroz, o milho e a aveia, sejam consumidos em reinos e regiões específicos.'
    }),
    ingrediente('Cogumelo', {
      page: 306,
      preco: 5,
      img: VERIFIED.ervas,
      description: 'Um alimento comum e acessível. Contudo, por sua ligação com a natureza e a magia, é visto com maus olhos em certos ambientes.'
    }),
    ingrediente('Especiarias', {
      page: 306,
      preco: 100,
      img: VERIFIED.sal,
      description: 'Pimentas, ervas, flores e outros tipos de temperos trazidos de terras distantes, ou até mesmo com origem mágica. São valorizadas por casas nobres, tanto por seu sabor quanto por serem um símbolo de poder e riqueza.'
    }),
    ingrediente('Farinha', {
      page: 306,
      preco: 1,
      img: VERIFIED.sal,
      description: 'Pó obtido da moagem de certos cereais. Crucial para pães, mingaus e bolos, alimentos comuns entre camponeses artonianos.'
    }),
    ingrediente('Fruta', {
      page: 306,
      preco: 3,
      description: 'Das mais comuns, como maçãs, peras e pêssegos, às mais raras (do ponto de vista de um habitante do Reinado), como melões, tâmaras e figos, podem ser servidas cozidas, como acompanhamento, ou cruas, como sobremesa.'
    }),
    ingrediente('Gorad', {
      page: 306,
      preco: 30,
      description: 'Uma iguaria doce originária da pequena província de Tragematum, no Império de Tauron.'
    }),
    ingrediente('Legume', {
      page: 306,
      preco: 1,
      img: VERIFIED.ervas,
      description: 'Inclui cebola, alho, nabo, cenoura, ervilha, feijão e outros.'
    }),
    ingrediente('Leite', {
      page: 306,
      preco: 1,
      img: VERIFIED.bebida,
      description: 'Um alimento importante por si só, além de ser a base de manteigas e queijos.'
    }),
    ingrediente('Molho Tamuraniano', {
      page: 306,
      preco: 30,
      img: VERIFIED.bebida,
      description: 'Um molho escuro, salgado e forte, fabricado apenas no Império de Jade (e no bairro de Nitamu-ra, em Valkaria). O segredo do molho nunca foi revelado a estrangeiros, motivo pelo qual é raro e caro.'
    }),
    ingrediente('Óleo', {
      page: 306,
      preco: 3,
      img: ICONS.oleo,
      description: 'De origem vegetal, o óleo é usado para cozinhar, temperar e conservar alimentos.'
    }),
    ingrediente('Ovo de Monstro', {
      page: 306,
      preco: 50,
      img: VERIFIED.ovo,
      description: 'Ovos de criaturas monstruosas, como grifos, serpes e ursos-corujas.'
    }),
    ingrediente('Peixe', {
      page: 306,
      preco: 7,
      description: 'Consumidos frescos, salgados ou defumados. Os mais apreciados são o salmão, a enguia e a lampreia.'
    }),
    ingrediente('Porco', {
      page: 306,
      preco: 8,
      description: 'A carne de açougue mais comum no Reinado — ao contrário de outros animais, o porco é criado primariamente para o abate.'
    }),
    ingrediente('Queijo', {
      page: 306,
      preco: 6,
      description: 'Fortes ou suaves, com ou sem aromatizantes, são comuns tanto em tavernas quanto em banquetes nobres.'
    }),
    ingrediente('Verdura', {
      page: 306,
      preco: 1,
      img: VERIFIED.ervas,
      description: 'Inclui repolho, couve, urtiga, acelga, espinafre, alface e outras.'
    })
  );

  // 4b. Pratos Especiais (Tabela 4-8, p. 307; descrições pp. 306, 308–309) — 27
  entries.push(
    prato('Assado de Carnes', {
      page: 306,
      preco: 60,
      custoIngredientes: 56,
      cd: 25,
      ingredientes: 'Carne, carne de caça, porco',
      beneficio: '+2 em rolagens de dano corpo a corpo',
      description: 'Um prato muito apreciado no Reinado, mas mal visto no Império de Tauron. Pura proteína, deixa qualquer um mais forte.',
      changes: [addCh('system.modificadores.dano.cac', 2)]
    }),
    prato('Balinhas', {
      page: 306,
      preco: 60,
      custoIngredientes: 53,
      cd: 25,
      ingredientes: 'Açúcar das fadas, fruta',
      beneficio: '+2 em rolagens de dano de magias',
      img: VERIFIED.alimentoMag,
      description: 'Balas coloridas e doces. Arcanistas gostam delas — dizem que o açúcar feérico usado nas balinhas potencializa suas magias.',
      changes: [addCh('system.modificadores.dano.mag', 2)]
    }),
    prato('Banquete dos Heróis', {
      page: 306,
      preco: 150,
      custoIngredientes: 82,
      cd: 30,
      ingredientes: 'Carne de caça, ovo de monstro, avelã de Norba',
      beneficio: '+1 em um atributo a sua escolha (não oferece PV, PM e perícias adicionais)',
      img: VERIFIED.alimentoMag,
      description: 'Uma mesa repleta das melhores comidas que o dinheiro pode pagar.'
    }),
    prato('Batata Valkariana', {
      page: 306,
      preco: 2,
      custoIngredientes: 4,
      cd: 15,
      ingredientes: 'Óleo, legume',
      beneficio: '+1d6 em um teste a sua escolha realizado até o fim do dia',
      description: 'Batatas cortadas em tiras e mergulhadas em óleo fervente. Gordurentas e pouco nutritivas, são o tipo de prato que só é servido numa metrópole como Valkaria. Apesar disso, são saborosas e deixam qualquer um empolgado.'
    }),
    prato('Bolo de Cenoura', {
      page: 306,
      preco: 4,
      custoIngredientes: 7,
      cd: 20,
      ingredientes: 'Farinha, fruta, óleo',
      beneficio: '+2 em Percepção',
      description: 'Uma sobremesa simples, que “faz bem para a vista”, segundo anciões de todo o Reinado.',
      changes: [addCh('system.pericias.perc.outros', 2)]
    }),
    prato('Bolo do Panteão', {
      page: 306,
      preco: 200,
      custoIngredientes: 121,
      cd: 30,
      ingredientes: 'Açúcar das fadas, avelã de Norba, farinha, gorad',
      beneficio: 'Reduz em –1 PM o custo de uma habilidade escolhida ao comer (mínimo 1)',
      img: VERIFIED.alimentoMag,
      description: 'Uma sobremesa divina! Este bolo de gorad é preparado com os melhores ingredientes, por isso é caríssimo, servido apenas em banquetes reais — ou em tavernas que atendem aventureiros famosos.'
    }),
    prato('Ensopado Reforçado', {
      page: 308,
      preco: 12,
      custoIngredientes: 12,
      cd: 20,
      ingredientes: 'Fruta, porco, verdura',
      beneficio: '+20 PV temporários, –1,5m no deslocamento (Tabela 4-8 indica –3m; texto da p. 308 indica –1,5m)',
      img: VERIFIED.sopa,
      description: 'Um prato nutritivo e pesado.',
      changes: [
        addCh('system.attributes.pv.temp', 20),
        addCh('system.attributes.movement.walk.bonus', -1.5)
      ]
    }),
    prato('Estrogonofe', {
      page: 308,
      preco: 18,
      custoIngredientes: 22,
      cd: 20,
      ingredientes: 'Carne, cogumelo, leite',
      beneficio: '+2 em Vontade',
      img: VERIFIED.sopa,
      description: 'Essa iguaria deliciosa foi inventada nas cortes do antigo Reino de Yudennach — dizem que é uma das poucas coisas boas a sair daquele lugar. Comer estrogonofe deixa você firme em suas convicções.',
      changes: [addCh('system.pericias.vont.outros', 2)]
    }),
    prato('Futomaki', {
      page: 308,
      preco: 12,
      custoIngredientes: 8,
      cd: 20,
      ingredientes: 'Cereal, peixe',
      beneficio: '+2 em Diplomacia',
      description: 'Criado no Império de Jade, este prato consiste em um rolo de arroz recheado com peixes, folhas e raízes. Uma refeição elegante, que deixa todos dispostos a dialogar.',
      changes: [addCh('system.pericias.dipl.outros', 2)]
    }),
    prato('Gorad Quente', {
      page: 308,
      preco: 18,
      custoIngredientes: 31,
      cd: 25,
      ingredientes: 'Gorad, leite',
      beneficio: '+2 PM temporários',
      img: VERIFIED.bebida,
      description: 'Gorad e leite, servidos fumegando. Não tem erro. O gorad ativa o cérebro.',
      changes: [addCh('system.attributes.pm.temp', 2)]
    }),
    prato('Gorvelã', {
      page: 308,
      preco: 90,
      custoIngredientes: 70,
      cd: 30,
      ingredientes: 'Gorad, avelã de Norba',
      beneficio: '+5 PM temporários',
      img: VERIFIED.alimentoMag,
      description: 'Gorad com avelã de Norba. É uma sobremesa cara, mas deliciosa.',
      changes: [addCh('system.attributes.pm.temp', 5)]
    }),
    prato('Javali do Bosque Enevoado', {
      page: 308,
      preco: 60,
      custoIngredientes: 38,
      cd: 20,
      ingredientes: 'Carne de caça, cogumelo, farinha',
      beneficio: '+2 na Defesa',
      description: 'Um ensopado de javali cozido em caldo de cerveja escura e mel, servido com pão rústico recheado de cogumelos. Quem experimenta este prato de sabor forte fica mais confiante para encarar qualquer luta.',
      changes: [addCh('system.attributes.defesa.outros', 2)]
    }),
    prato('Macarrão de Yuvalin', {
      page: 308,
      preco: 6,
      custoIngredientes: 10,
      cd: 20,
      ingredientes: 'Farinha, leite, porco',
      beneficio: '+5 PV temporários',
      description: 'Yuvalin é uma cidade mineradora em Zakharov, na fronteira com as Montanhas Uivantes. Seus habitantes criaram este prato reforçado (macarrão, bacon e creme de leite) para encarar suas árduas jornadas de trabalho nas minas.',
      changes: [addCh('system.attributes.pv.temp', 5)]
    }),
    prato('Manjar dos Titãs', {
      page: 308,
      preco: 150,
      custoIngredientes: 91,
      cd: 30,
      ingredientes: 'Avelã de Norba, farinha, ovo de monstro',
      beneficio: '+1d4 em testes de perícias baseadas em Força, Destreza ou Constituição',
      img: VERIFIED.alimentoMag,
      description: 'Pão de trigo fermentado com leveduras alquimicamente tratadas, recheado com pasta de nozes e queijo de leite de urso-coruja. Este prato robusto deixa qualquer um ousado e disposto.'
    }),
    prato('Ovo de Monstro Frito', {
      page: 308,
      preco: 30,
      custoIngredientes: 53,
      cd: 25,
      ingredientes: 'Ovo de monstro, óleo',
      beneficio: '+10 PV temporários',
      img: VERIFIED.ovo,
      description: 'A receita é simples — o segredo está nos ingredientes. Feito com ovos de monstros, este ovo frito é extremamente nutritivo.',
      changes: [addCh('system.attributes.pv.temp', 10)]
    }),
    prato('Pão de Queijo', {
      page: 308,
      preco: 10,
      custoIngredientes: 7,
      cd: 20,
      ingredientes: 'Farinha, queijo',
      beneficio: '+2 em Fortitude',
      description: 'Um bom pão de queijo deixa qualquer aventureiro bem nutrido e saudável.',
      changes: [addCh('system.pericias.fort.outros', 2)]
    }),
    prato('Pavão Celestial', {
      page: 308,
      preco: 150,
      custoIngredientes: 85,
      cd: 30,
      ingredientes: 'Açúcar das fadas, carne de caça, fruta',
      beneficio: '+1d4 em testes de perícias baseadas em Inteligência, Sabedoria e Carisma',
      img: VERIFIED.alimentoMag,
      description: 'Feito de ave de caça marinada em vinho e acompanhada de um molho espesso de pêssegos e figos, este prato é extremamente elegante.'
    }),
    prato('Pizza', {
      page: 308,
      preco: 6,
      custoIngredientes: 10,
      cd: 20,
      ingredientes: 'Farinha, fruta, queijo',
      beneficio: '+1 em todos os testes de resistência',
      description: 'Um disco de massa coberto com molho de tomate e queijo, criado por Guido Venusto, um nobre de Ahlen que resolveu manipular a corte pela barriga.',
      changes: RESIST_SKILLS.map((sk) => addCh(`system.pericias.${sk}.outros`, 1))
    }),
    prato('Porco Deheoni', {
      page: 308,
      preco: 36,
      custoIngredientes: 12,
      cd: 20,
      ingredientes: 'Porco, fruta, legume',
      beneficio: '+1 em testes de ataque corpo a corpo',
      description: 'Um prato típico e popular em Deheon, que já se alastrou pelo Reinado. Comer um porco assado deixa-o valente e brigão.',
      changes: [addCh('system.modificadores.ataque.cac', 1)]
    }),
    prato('Prato do Aventureiro', {
      page: 308,
      preco: 2,
      custoIngredientes: 5,
      cd: 15,
      ingredientes: 'Ave, legume',
      beneficio: '+1 por nível na recuperação de PV na próxima noite de sono',
      description: 'Um cozido de frango com legumes, esta é uma refeição simples, mas mantém qualquer um bem alimentado.'
    }),
    prato('Salada de Salistick', {
      page: 308,
      preco: 4,
      custoIngredientes: 8,
      cd: 20,
      ingredientes: 'Ave, fruta, legume',
      beneficio: '+1,5m no deslocamento',
      description: 'Com folhas e carne de frango, esta salada foi criada no Reino sem Deuses, onde a saúde é uma grande preocupação. Uma alimentação leve, mas nutritiva.',
      changes: [addCh('system.attributes.movement.walk.bonus', 1.5)]
    }),
    prato('Salada Élfica', {
      page: 308,
      preco: 4,
      custoIngredientes: 5,
      cd: 20,
      ingredientes: 'Fruta, legume, verdura',
      beneficio: '+1 em testes de ataque à distância',
      description: 'Esta salada vegetariana leva uma mistura de folhas, frutas e legumes. Inventada em Lenórienn, é leve, equilibrada e inspira disparos precisos.',
      changes: [addCh('system.modificadores.ataque.ad', 1)]
    }),
    prato('Salada Imperial', {
      page: 308,
      preco: 6,
      custoIngredientes: 15,
      cd: 20,
      ingredientes: 'Porco, queijo, verdura',
      beneficio: '+2 em Iniciativa',
      description: 'Uma mistura de folhas com bacon e queijo, esta salada é leve, mas empolgante.',
      changes: [addCh('system.pericias.inic.outros', 2)]
    }),
    prato('Sashimi', {
      page: 309,
      preco: 60,
      custoIngredientes: 37,
      cd: 25,
      ingredientes: 'Peixe, molho tamuraniano',
      beneficio: '+2 em rolagens de dano à distância',
      description: 'Uma iguaria da culinária tamuraniana, consistindo de peixes e frutos do mar fatiados em pequenos pedaços e servidos com um molho do Império de Jade.',
      changes: [addCh('system.modificadores.dano.ad', 2)]
    }),
    prato('Sopa de Cogumelos', {
      page: 309,
      preco: 6,
      custoIngredientes: 7,
      cd: 20,
      ingredientes: 'Cogumelo, legume, verdura',
      beneficio: '+2 em Misticismo',
      img: VERIFIED.sopa,
      description: 'Esta sopa expande sua percepção mística.',
      changes: [addCh('system.pericias.mist.outros', 2)]
    }),
    prato('Sopa de Peixe', {
      page: 309,
      preco: 3,
      custoIngredientes: 8,
      cd: 15,
      ingredientes: 'Verdura, peixe',
      beneficio: '+1 por nível na recuperação de PM na próxima noite de sono',
      img: VERIFIED.sopa,
      description: 'Um cozido de peixe com verduras, este é um prato humilde, mas garante descanso relaxante.'
    }),
    prato('Torta de Maçã', {
      page: 309,
      preco: 2,
      custoIngredientes: 4,
      cd: 20,
      ingredientes: 'Farinha, fruta',
      beneficio: 'Resistência a veneno +5',
      description: 'Dizem que, após uma bruxa usar uma maçã envenenada para matar uma princesa, Thantalla-Dhaedelin, a Rainha das Fadas, decretou que maçãs nunca mais fariam mal a ninguém.'
    })
  );

  // 4c. Poderes Gerais de Culinária Avançada (PDF p. 311; book p. 309) — 2
  entries.push(
    makePowerEntry({
      name: 'Ás da Cozinha',
      tipo: 'geral',
      subtipo: 'geral',
      tags: ['Culinária Avançada'],
      folderPath: ['Geral', 'Geral', 'Culinária Avançada'],
      page: 309,
      requisitos: 'Treinado em Ofício (cozinheiro), 5º nível de personagem.',
      img: VERIFIED.prato,
      description: 'Você aprende três novas receitas. Quando atinge o patamar campeão, e novamente quando atinge o patamar lendário, aprende mais três novas receitas. Além disso, quando prepara um prato especial, você pode acumular os benefícios de dois pratos (bônus iguais não se acumulam). Por exemplo, pode preparar um sashimi com salada élfica que fornece +1 em testes de ataque à distância e +2 em rolagens de dano. A CD do teste de Ofício (cozinheiro) é igual à CD do prato mais difícil +5 e você deve gastar os ingredientes de ambos os pratos.'
    }),
    makePowerEntry({
      name: 'Bom de Garfo',
      tipo: 'geral',
      subtipo: 'geral',
      tags: ['Culinária Avançada'],
      folderPath: ['Geral', 'Geral', 'Culinária Avançada'],
      page: 309,
      requisitos: 'Con 1.',
      img: VERIFIED.prato,
      description: 'Você recebe +3 PV por patamar e pode comer até dois pratos especiais por dia, recebendo os benefícios de ambos (bônus iguais não se acumulam).'
    })
  );

  // =========================================================================
  // 5. DOMÍNIOS — CONSTRUÇÕES (PDF pp. 318–324; book pp. 316–322; Tabela 4-10)
  // =========================================================================
  // 5a. Construções de Nobreza (40)
  entries.push(
    construcao('Adega', {
      page: 316, categoria: 'Nobreza', custo: '4 LO',
      resumo: '+3 pontos de mana',
      description: 'Um espaço no porão com barris e garrafas de vinhos selecionados. Usufruir de uma adega fornece +3 pontos de mana.'
    }),
    construcao('Aqueduto', {
      page: 316, categoria: 'Nobreza', custo: '15 LO',
      resumo: 'Rola duas vezes para encontros aleatórios e usa o melhor resultado',
      description: 'Este canal construído sobre arcos de pedra com dezenas de metros de altura traz água para o coração do domínio. Quando você rola encontros aleatórios, rola duas vezes e escolhe um resultado.'
    }),
    construcao('Banhos Públicos', {
      page: 316, categoria: 'Nobreza', custo: '7 LO',
      resumo: '+5 em testes de governar',
      description: 'Estas fontes termais trazem conforto e higiene aos habitantes do domínio. Você recebe +5 em testes da ação governar.'
    }),
    construcao('Biblioteca', {
      page: 316, categoria: 'Nobreza', custo: '10 LO',
      resumo: 'Torna-se treinado em uma perícia',
      img: VERIFIED.livros,
      description: 'Com uma coleção de pergaminhos, livros e tomos variados, este lugar tem muito a ensinar. Você se torna treinado em uma perícia.'
    }),
    construcao('Universidade', {
      page: 322, categoria: 'Nobreza', custo: '25 LO',
      requisitos: 'Biblioteca.',
      resumo: 'Recebe um poder geral',
      img: VERIFIED.livros,
      description: 'Uma instituição de ensino e pesquisa, onde conhecimento é gerado e distribuído. Quando constrói uma universidade, você recebe um poder geral.'
    }),
    construcao('Botica', {
      page: 317, categoria: 'Nobreza', custo: '3 LO',
      resumo: '+1 em Fortitude',
      description: 'Esta cabana de madeira possui diversas ervas medicinais, que fortalecem sua saúde ao serem consumidas com sabedoria. Fornece +1 em Fortitude.'
    }),
    construcao('Cabana de Caça', {
      page: 317, categoria: 'Nobreza', custo: '2 LO',
      resumo: 'Dano de Marca da Presa aumenta em um passo',
      description: 'Esta choupana permite que você passe dias nos ermos, treinando suas habilidades de caça. O dano de sua Marca da Presa aumenta em um passo (por exemplo, de 1d12 para 3d6).'
    }),
    construcao('Cadafalso', {
      page: 317, categoria: 'Nobreza', custo: '1 LO',
      resumo: '+2 em Intimidação',
      description: 'Um palanque de madeira para a execução de condenados. Fornece +2 em Intimidação — todos levam a sério um regente acostumado a executar pessoas em praça pública.'
    }),
    construcao('Campo de Treinamento', {
      page: 317, categoria: 'Nobreza', custo: '2 LO',
      resumo: 'Recruta milícia',
      description: 'Um descampado próximo, onde camponeses podem treinar manobras militares básicas. Permite recrutar milícias.'
    }),
    construcao('Corte de Lei', {
      page: 317, categoria: 'Nobreza', custo: '5 LO',
      resumo: 'Rola dois dados em testes de resistência contra efeitos mentais',
      description: 'Uma sala ou prédio onde o regente julga disputas entre seus súditos. Quando faz um teste de resistência contra um efeito mental, você rola dois dados e usa o melhor resultado.'
    }),
    construcao('Curtume', {
      page: 317, categoria: 'Nobreza', custo: '4 LO',
      resumo: '+2 na Defesa de capangas',
      description: 'Este estabelecimento fornece couro curtido, útil para a produção de armaduras. Seus capangas (incluindo aqueles invocados por poderes) recebem +2 na Defesa.'
    }),
    construcao('Estátua', {
      page: 320, categoria: 'Nobreza', custo: '2 LO',
      resumo: 'Aumenta gasto máximo de PM em +1',
      description: 'Este monumento de um herói do passado — ou do próprio regente, se ele não for modesto — o impulsiona a atos impressionantes. O máximo de pontos de mana que você pode gastar em uma habilidade passa a ser seu nível +1.'
    }),
    construcao('Estrada', {
      page: 320, categoria: 'Nobreza', custo: '10 LO',
      resumo: '+2 em Iniciativa',
      description: 'Este caminho de terra cruza todo o domínio, conta com marcadores de distância e possui valetas para que não vire um lamaçal. Fornece +2 em Iniciativa.'
    }),
    construcao('Estalagem', {
      page: 320, categoria: 'Nobreza', custo: '8 LO',
      requisitos: 'Estrada.',
      resumo: 'Uma ação padrão adicional uma vez por aventura',
      img: VERIFIED.porta,
      description: 'Um lugar onde lendas e canções são compartilhadas, fazendo com que todos se sintam mais heroicos. Uma vez por aventura, você pode realizar uma ação padrão adicional.'
    }),
    construcao('Fazenda', {
      page: 320, categoria: 'Nobreza', custo: '2 LO',
      resumo: '+1d6–2 LO por turno',
      description: 'Este campo arado aumenta a produção agrícola do domínio e a arrecadação de impostos. Fornece 1d6–2 LO por turno de domínio (sujeito a secas, tempestades e pestes; veja Celeiro).'
    }),
    construcao('Celeiro', {
      page: 317, categoria: 'Nobreza', custo: '3 LO',
      requisitos: 'Fazenda.',
      resumo: 'Elimina penalidade no ganho da fazenda',
      description: 'Este depósito garante que sua produção agrícola não se perca. Elimina a penalidade no ganho da fazenda (torna-se 1d6 LO, ou 1d8 LO se você possuir um moinho).'
    }),
    construcao('Moinho', {
      page: 320, categoria: 'Nobreza', custo: '5 LO',
      requisitos: 'Fazenda.',
      resumo: 'Muda dado de ganho da fazenda para d8',
      description: 'Um engenho movido por vento ou água para moer grãos. O ganho da fazenda aumenta para 1d8–2 LO (ou 1d8 LO, se você também tiver um celeiro).'
    }),
    construcao('Feira', {
      page: 320, categoria: 'Nobreza', custo: '5 LO',
      resumo: '+1d4 LO por turno',
      description: 'Um espaço no centro da comunidade onde, uma vez por semana, fazendeiros e artesãos trazem seus produtos. Fornece 1d4 LO por turno de domínio.'
    }),
    construcao('Mercado', {
      page: 320, categoria: 'Nobreza', custo: '10 LO',
      requisitos: 'Feira.',
      resumo: 'Muda ganho da feira para 1d8 LO',
      description: 'Como uma feira, mas com mais produtos e dinheiro circulando, sempre aberto exceto em dias sagrados. Muda o ganho da feira para 1d8 LO.'
    }),
    construcao('Forja', {
      page: 320, categoria: 'Nobreza', custo: '6 LO',
      resumo: '+1 nas rolagens de dano de capangas',
      description: 'Possuir uma forja garante que as armas de suas tropas estejam sempre afiadas. Seus capangas recebem +1 nas rolagens de dano.'
    }),
    construcao('Forte', {
      page: 320, categoria: 'Nobreza', custo: '10 LO',
      resumo: 'Fortificação +2',
      description: 'Uma torre de madeira erguida em uma posição elevada, símbolo de poder e sede da corte. Fornece +2 em Fortificação.'
    }),
    construcao('Armorial', {
      page: 316, categoria: 'Nobreza', custo: '3 LO',
      requisitos: 'Forte.',
      resumo: 'Diminui custo de Orgulho em –1 PM',
      description: 'Esta sala repleta de brasões heráldicos e livros de genealogia ensina a importância de linhagens distintas. O custo de Orgulho diminui em –1 PM.'
    }),
    construcao('Castelo', {
      page: 317, categoria: 'Nobreza', custo: '25 LO',
      requisitos: 'Forte.',
      resumo: 'Muda fortificação do forte para +5',
      description: 'Esta construção imponente é protegida por fossos, muralhas e torres, servindo de residência para o regente, sua família e seus conselheiros. Muda o bônus de fortificação do forte para +5.'
    }),
    construcao('Ordem de Cavalaria', {
      page: 320, categoria: 'Nobreza', custo: '20 LO',
      requisitos: 'Forte.',
      resumo: 'Diminui custo de Baluarte em –1 PM',
      img: VERIFIED.cavaleiro,
      description: 'A sede de uma irmandade devotada à honra e à justiça. Estar perto de pessoas tão exemplares motiva-o a defender o bem. O custo de Baluarte diminui em –1 PM.'
    }),
    construcao('Sala do Trono', {
      page: 322, categoria: 'Nobreza', custo: '5 LO',
      requisitos: 'Forte.',
      resumo: '+2 em Diplomacia',
      img: ICONS.coroa,
      description: 'Uma sala ostentando flâmulas com o brasão do regente e um assento elevado. Fornece +2 em Diplomacia.'
    }),
    construcao('Madeireira', {
      page: 320, categoria: 'Nobreza', custo: '15 LO',
      requisitos: 'Terreno floresta.',
      resumo: '+1d8 LO, –10% em eventos, apenas florestas',
      description: 'Um campo encravado na mata para extração de madeira. Fornece 1d8 LO por turno de domínio, mas impõe –10% nas rolagens de eventos aleatórios.'
    }),
    construcao('Masmorra', {
      page: 320, categoria: 'Nobreza', custo: '20 LO',
      resumo: '+2 na CD de habilidades de classe (exceto magias)',
      img: VERIFIED.porta,
      description: 'Um conjunto de túneis, salas e armadilhas construído para proteger um tesouro. Fornece +2 na CD de suas habilidades (exceto magias).'
    }),
    construcao('Mina', {
      page: 320, categoria: 'Nobreza', custo: '20 LO',
      requisitos: 'Terreno montanha ou subterrâneo.',
      resumo: '+1d12 LO, –20% em eventos, apenas montanhas e subterrâneos',
      description: 'Extrai minérios valiosos da terra. Fornece 1d12 LO por turno de domínio, mas impõe –20% nas rolagens de eventos aleatórios.'
    }),
    construcao('Obra de Arte', {
      page: 320, categoria: 'Nobreza', custo: '3 LO',
      resumo: '+1 em Vontade',
      description: 'Um quadro, escultura ou outra criação inspiradora. Fornece +1 em Vontade.'
    }),
    construcao('Oficina', {
      page: 320, categoria: 'Nobreza', custo: '2 LO',
      resumo: '+2 em Ofício',
      img: ICONS.ferramenta,
      description: 'Um galpão repleto de bancadas de trabalho e ferramentas. Fornece +2 em Ofício (qualquer).'
    }),
    construcao('Sede de Guilda', {
      page: 322, categoria: 'Nobreza', custo: '15 LO',
      requisitos: 'Oficina.',
      resumo: 'Adiciona uma melhoria a um item, uma vez por aventura',
      img: ICONS.ferramenta,
      description: 'Esta associação reúne mestres de diversos ofícios. No início de cada aventura, um item a sua escolha recebe uma melhoria (exceto material especial), até um máximo de quatro.'
    }),
    construcao('Palácio', {
      page: 321, categoria: 'Nobreza', custo: '100 LO',
      resumo: 'Aumenta limite de parceiros em +1',
      img: ICONS.coroa,
      description: 'Esta construção luxuosa é feita para ostentar o poder do regente, influenciando as pessoas a segui-lo. Aumenta seu limite de parceiros em +1.'
    }),
    construcao('Paliçada', {
      page: 321, categoria: 'Nobreza', custo: '4 LO',
      resumo: 'Fortificação +2',
      description: 'Uma cerca feita de estacas pontiagudas fincadas no chão. Fornece +2 em Fortificação.'
    }),
    construcao('Muralha', {
      page: 320, categoria: 'Nobreza', custo: '10 LO',
      requisitos: 'Paliçada.',
      resumo: 'Muda fortificação da paliçada para +5',
      description: 'Um muro alto formado por grandes blocos de pedra, com passadiço no topo protegido por merlões e ameias. Muda o bônus de Fortificação da paliçada para +5.'
    }),
    construcao('Poço de Piche', {
      page: 321, categoria: 'Nobreza', custo: '6 LO',
      requisitos: 'Terreno pântano.',
      resumo: 'Bônus em alquímicos, apenas pântanos',
      description: 'Um buraco no chão onde substâncias valiosas emergem da terra. As matérias-primas extraídas do poço fornecem +2 na CD de seus preparados e venenos.'
    }),
    construcao('Porto', {
      page: 321, categoria: 'Nobreza', custo: '10 LO',
      resumo: 'Ganha 1d6 LO por turno',
      description: 'Um porto marítimo ou fluvial que permite que barcos e navios atraquem, trazendo pesca e comércio. Fornece 1d6 LO por turno de domínio.'
    }),
    construcao('Docas', {
      page: 317, categoria: 'Nobreza', custo: '4 LO',
      requisitos: 'Porto.',
      resumo: 'Bônus de Audácia aumenta em +1 e pode ser usado em ataques',
      description: 'Aqui marujos se reúnem contando histórias de aventuras. Seu bônus de Audácia aumenta em +1 e pode ser usado em testes de ataque.'
    }),
    construcao('Povoado Afastado', {
      page: 322, categoria: 'Nobreza', custo: '4 LO',
      resumo: 'Permite uma construção de outro terreno',
      description: 'Esta pequena comunidade fica afastada do centro do domínio — longe o bastante para estar perto de outro tipo de terreno. Permite erguer uma construção com pré-requisito de terreno diferente do seu.'
    }),
    construcao('Quarto Luxuoso', {
      page: 322, categoria: 'Nobreza', custo: '2 LO',
      resumo: '+5 pontos de vida',
      img: ICONS.svgChair,
      description: 'Um quarto com cama enorme, colchão de plumas de ganso, dossel, penteadeira e espelho. Por estar sempre descansado e bem-disposto, você recebe +5 pontos de vida.'
    }),
    construcao('Torre de Vigia', {
      page: 322, categoria: 'Nobreza', custo: '2 LO',
      resumo: '+2 em Percepção',
      description: 'Uma torre na fronteira, perfeita para avistar bandidos, monstros e outros invasores. Fornece +2 em Percepção.'
    })
  );

  // 5b. Construções de Guerra (10)
  entries.push(
    construcao('Canil', {
      page: 317, categoria: 'Guerra', custo: '4 LO',
      resumo: 'Recruta cães de guerra',
      description: 'Em troca de pulgas e cheiro forte, esta construção fornece companheiros tão ferozes quanto leais. Permite recrutar cães de guerra.'
    }),
    construcao('Estrebaria', {
      page: 320, categoria: 'Guerra', custo: '10 LO',
      resumo: 'Recebe montaria',
      img: ICONS.animal,
      description: 'Você recebe um cavalo de guerra veterano. Caso já possua um, ele muda para mestre ou, se já o for, recebe os benefícios de outro tipo de parceiro iniciante (aprovado pelo mestre).'
    }),
    construcao('Pista de Justa', {
      page: 321, categoria: 'Guerra', custo: '10 LO',
      requisitos: 'Estrebaria.',
      resumo: 'Recruta cavaleiros',
      img: VERIFIED.cavaleiro,
      description: 'Uma faixa de terra onde torneios de cavalaria são disputados. Permite recrutar cavaleiros.'
    }),
    construcao('Pátio de Treinamento', {
      page: 321, categoria: 'Guerra', custo: '6 LO',
      resumo: '+1 em testes de ataque (ou uma proficiência)',
      description: 'Um espaço para guardas praticarem seus golpes. Você recebe uma proficiência a sua escolha ou +1 em testes de ataque.'
    }),
    construcao('Liças', {
      page: 320, categoria: 'Guerra', custo: '2 LO',
      requisitos: 'Pátio de treinamento.',
      resumo: 'Aumenta bônus de Fúria em +1',
      description: 'Um campo de areia onde combates brutais são travados. O bônus que você recebe nos testes de ataque e rolagens de dano quando usa Fúria ou Fúria Divina aumenta em +1.'
    }),
    construcao('Salão de Guerreiros', {
      page: 322, categoria: 'Guerra', custo: '4 LO',
      requisitos: 'Pátio de treinamento.',
      resumo: 'Diminui custo de Ataque Especial em –1 PM',
      description: 'Um salão de madeira comprido, com mesas longas e braseiros no fundo, onde soldados se reúnem. O custo de Ataque Especial diminui em –1 PM.'
    }),
    construcao('Pista de Arquearia', {
      page: 321, categoria: 'Guerra', custo: '2 LO',
      resumo: 'Recruta arqueiros',
      description: 'Um campo para a prática de tiro ao alvo. Permite recrutar arqueiros.'
    }),
    construcao('Posto de Pedágio', {
      page: 321, categoria: 'Guerra', custo: '2 LO',
      requisitos: 'Estrada.',
      resumo: 'Aumenta ganho de impostos altos (+1 LO/nível)',
      description: 'Quando você cobra impostos altos, recebe +1 LO por nível do domínio — postos de pedágio não são usados em impostos baixos ou médios.'
    }),
    construcao('Sala de Mapas', {
      page: 322, categoria: 'Guerra', custo: '8 LO',
      resumo: 'Recebe uma ação de movimento adicional no primeiro turno de cada combate',
      description: 'Além de mapas dos reinos, esta sala armazena reconstituições de batalhas e relatos de estrategistas. Você recebe uma ação de movimento adicional no primeiro turno de combate.'
    }),
    construcao('Torre de Guarnição', {
      page: 322, categoria: 'Guerra', custo: '5 LO',
      resumo: 'Recruta guardas',
      description: 'Esta torre serve de dormitório, área de convivência e depósito de equipamento para as tropas que defendem o domínio. Permite recrutar guardas.'
    })
  );

  // 5c. Construções de Enganação (10)
  entries.push(
    construcao('Bazar', {
      page: 316, categoria: 'Enganação', custo: '5 LO',
      resumo: '+10% ao negociar itens comuns',
      description: 'Uma loja de artigos variados. Quando compra ou vende itens mundanos (não superiores e não mágicos), você muda o preço em 10% a seu favor.'
    }),
    construcao('Caravançará', {
      page: 317, categoria: 'Enganação', custo: '10 LO',
      requisitos: 'Bazar, estrada.',
      resumo: 'Cria caravanas',
      description: 'Um pátio cercado de hospedarias e armazéns. Você pode gastar uma ação de domínio e até 1d4 LO por nível de domínio para criar uma caravana; na próxima etapa de impostos, faça um teste de Nobreza (CD 20 + dados gastos) para receber 1d4+1 LO por dado (+5: 1d6+1 LO; +10: 2d4+1 LO). Se falhar, a caravana se perde.'
    }),
    construcao('Empório', {
      page: 317, categoria: 'Enganação', custo: '10 LO',
      requisitos: 'Bazar.',
      resumo: '+10% ao negociar um item especial, uma vez por aventura',
      description: 'Uma grande loja onde tudo pode ser encontrado. Uma vez por aventura, você pode comprar ou vender um item superior e mudar o preço em 10% a seu favor.'
    }),
    construcao('Esconderijo', {
      page: 320, categoria: 'Enganação', custo: '8 LO',
      resumo: 'Recruta bandidos',
      description: 'Um covil de bandoleiros. Permite que você recrute bandidos.'
    }),
    construcao('Taverna', {
      page: 322, categoria: 'Enganação', custo: '10 LO',
      resumo: 'Interrogar como ação livre uma vez por aventura',
      description: 'Este lugar de confraternização, música e bebida é o ambiente perfeito para que as pessoas soltem a língua. Uma vez por aventura, você pode interrogar (T20, p. 120) como uma ação livre e sem gastar dinheiro.'
    }),
    construcao('Antro de Jogatina', {
      page: 316, categoria: 'Enganação', custo: '10 LO',
      requisitos: 'Taverna.',
      resumo: '+2 em Enganação',
      description: 'Uma sala discreta, onde muito ouro pode ser ganho e muito mais que ouro pode ser perdido. Frequentá-la melhora seus blefes, fornecendo +2 em Enganação.'
    }),
    construcao('Arena Clandestina', {
      page: 316, categoria: 'Enganação', custo: '15 LO',
      requisitos: 'Taverna.',
      resumo: 'Recebe Ataque Furtivo +1d6',
      description: 'Esta arena abriga lutas ilegais nas quais a única regra é que não há regras. Frequentá-la fornece Ataque Furtivo +1d6 (cumulativo).'
    }),
    construcao('Casa de Prazeres', {
      page: 317, categoria: 'Enganação', custo: '10 LO',
      requisitos: 'Taverna.',
      resumo: 'Recebe um favor uma vez por aventura',
      description: 'Um lugar onde sonhos podem ser comprados, pelo menos por algumas horas. Uma vez por aventura, você pode usar a habilidade Favor (T20, p. 79). Se já possuí-la, recebe +5 no teste de Diplomacia para usá-la.'
    }),
    construcao('Palco', {
      page: 321, categoria: 'Enganação', custo: '4 LO',
      resumo: '+2 em Atuação',
      description: 'Um tablado elevado para espetáculos artísticos. Apresentar-se com frequência mantém suas habilidades afiadas, fornecendo +2 em Atuação.'
    }),
    construcao('Trupe de Malabaristas', {
      page: 322, categoria: 'Enganação', custo: '4 LO',
      resumo: '+1 em Reflexos',
      description: 'Estes acrobatas, mágicos e outros artistas podem divertir o regente e toda a sua corte, além de ensinar alguns truques úteis. Fornece +1 em Reflexos.'
    })
  );

  // 5d. Construções de Religião (10)
  entries.push(
    construcao('Abadia', {
      page: 316, categoria: 'Religião', custo: '12 LO',
      resumo: 'Aprende uma magia divina',
      description: 'Um centro de estudos repleto de livros sagrados que podem lhe ensinar os mistérios da fé. Você aprende uma magia divina de sua lista.'
    }),
    construcao('Capela', {
      page: 317, categoria: 'Religião', custo: '5 LO',
      resumo: '+2 em Religião',
      description: 'Uma pequena construção voltada para preces. Fornece +2 em Religião.'
    }),
    construcao('Relicário', {
      page: 322, categoria: 'Religião', custo: '8 LO',
      requisitos: 'Capela.',
      resumo: '+5 num teste de resistência uma vez por aventura',
      description: 'Uma caixa, cofre ou armário onde um objeto sagrado é guardado. Uma vez por aventura, você recebe +5 num teste de resistência.'
    }),
    construcao('Mosteiro', {
      page: 320, categoria: 'Religião', custo: '15 LO',
      resumo: '+3 pontos de mana (apenas para conjuradores divinos)',
      description: 'Uma habitação onde monges vivem em isolamento. Você recebe +3 pontos de mana, mas apenas se for um conjurador divino (como um clérigo ou druida).'
    }),
    construcao('Santuário', {
      page: 322, categoria: 'Religião', custo: '4 LO',
      resumo: 'Fornece um poder de druida',
      description: 'Um lugar isolado, como uma gruta ou clareira escondida, ideal para venerar espíritos da natureza. Você recebe um poder de druida.'
    }),
    construcao('Bosque Sagrado', {
      page: 317, categoria: 'Religião', custo: '5 LO',
      requisitos: 'Santuário.',
      resumo: 'Um companheiro animal não conta no limite de parceiros',
      description: 'Esta mata isolada possui árvores entalhadas com runas. Se você possuir um ou mais companheiros animais, um deles não conta em seu limite de parceiros.'
    }),
    construcao('Círculo de Pedras', {
      page: 317, categoria: 'Religião', custo: '10 LO',
      requisitos: 'Santuário.',
      resumo: 'Aumenta bônus de atributo de Forma Selvagem em +2',
      description: 'Um círculo de pedras dispostas de forma a canalizar os poderes da natureza. Quando você usa Forma Selvagem, aumenta um dos bônus de atributo em +2.'
    }),
    construcao('Templo', {
      page: 322, categoria: 'Religião', custo: '15 LO',
      resumo: 'Fornece um poder de clérigo',
      description: 'Um centro de devoção. Quando constrói um templo, você recebe um poder de clérigo.'
    }),
    construcao('Altar', {
      page: 316, categoria: 'Religião', custo: '3 LO',
      requisitos: 'Templo.',
      resumo: 'Canalizar Energia aumenta para d8',
      description: 'Esta mesa de pedra esculpida com um símbolo sagrado é o centro do culto em um templo. Quando usa a habilidade Canalizar Energia, o tipo de dado que você rola muda para d8.'
    }),
    construcao('Catedral', {
      page: 317, categoria: 'Religião', custo: '20 LO',
      requisitos: 'Templo.',
      resumo: 'Dobra os efeitos de uma Missa',
      description: 'Esta igreja grandiosa sedia grandes ritos. Uma vez por dia, os efeitos de uma de suas Missas são dobrados.'
    })
  );

  // 5e. Construções de Misticismo (10)
  entries.push(
    construcao('Estante de Pergaminhos', {
      page: 320, categoria: 'Misticismo', custo: '12 LO',
      resumo: 'Aprende uma magia arcana',
      img: ICONS.pergaminho,
      description: 'Esta coleção de textos místicos permite que você descubra novos mistérios. Você aprende uma magia arcana.'
    }),
    construcao('Poço de Adivinhação', {
      page: 321, categoria: 'Misticismo', custo: '10 LO',
      resumo: 'Rola 2d20 num teste e usa o melhor uma vez por aventura',
      description: 'Permite que o regente observe lugares ou épocas distantes. Uma vez por aventura, quando faz um teste, você pode rolar dois dados e usar o melhor resultado.'
    }),
    construcao('Salão dos Mistérios', {
      page: 322, categoria: 'Misticismo', custo: '15 LO',
      resumo: '+2 em Misticismo',
      description: 'Um ambiente repleto de objetos do oculto, como livros, pergaminhos, cristais, ervas, runas e ossos. Fornece +2 em Misticismo.'
    }),
    construcao('Pedra de Maldições', {
      page: 321, categoria: 'Misticismo', custo: '6 LO',
      requisitos: 'Salão dos mistérios.',
      resumo: 'Alvo sofre –5 em sua próxima resistência uma vez por aventura',
      description: 'Uma pedra com símbolos pintados em sangue. Uma vez por aventura, uma criatura em alcance curto sofre –5 em seu próximo teste de resistência, se for realizado até o fim de seu próximo turno.'
    }),
    construcao('Sala de Meditação', {
      page: 322, categoria: 'Misticismo', custo: '5 LO',
      resumo: '+3 pontos de mana (apenas para conjuradores arcanos)',
      description: 'Uma sala silenciosa onde você pode se conectar com suas energias místicas. Você recebe +3 pontos de mana, mas apenas se for um conjurador arcano (como um arcanista ou bardo).'
    }),
    construcao('Torre de Estudos', {
      page: 322, categoria: 'Misticismo', custo: '10 LO',
      resumo: 'Fornece um poder de arcanista',
      description: 'Esta torre isolada permite que você se dedique ao aprendizado místico. Quando constrói uma torre de estudos, recebe um poder de arcanista cujos pré-requisitos cumpra.'
    }),
    construcao('Arena Arcana', {
      page: 316, categoria: 'Misticismo', custo: '6 LO',
      requisitos: 'Salão dos mistérios (Tabela 4-10 a lista sob Torre de Estudos).',
      resumo: '+1 ponto de dano por dado de Raio Arcano',
      description: 'Com espelhos capazes de conter efeitos destrutivos, esta sala é feita para treinar ataques mágicos. Você recebe +1 no dano de cada dado de seu Raio Arcano.'
    }),
    construcao('Câmara Mística', {
      page: 317, categoria: 'Misticismo', custo: '15 LO',
      requisitos: 'Torre de estudos.',
      resumo: 'Pode usar um poder de aprimoramento uma vez por aventura',
      description: 'Uma sala onde espirais de puro poder flutuam. Uma vez por aventura, você pode usar um poder de magia de aprimoramento, mesmo que não o possua, sem pagar PM por isso.'
    }),
    construcao('Círculo de Poder', {
      page: 317, categoria: 'Misticismo', custo: '10 LO',
      resumo: '+1 na CD de magias arcanas',
      description: 'Um círculo de runas esculpidas no chão. A CD para resistir às suas magias arcanas aumenta em +1.'
    }),
    construcao('Linhas Místicas', {
      page: 320, categoria: 'Misticismo', custo: '25 LO',
      resumo: 'Recuperação de PM aumenta em +1/nível',
      description: 'Você acessa linhas de energia que cruzam a terra e as canaliza para seu domínio. Sempre que você descansa, sua recuperação de pontos de mana aumenta em +1 por nível.'
    })
  );

  // =========================================================================
  // 6. DOMÍNIOS — UNIDADES MILITARES (PDF pp. 324–325; book pp. 322–323; Tabela 4-11) — 7
  // =========================================================================
  entries.push(
    unidade('Camponeses', {
      page: 323, construcaoReq: '—', custo: 'Convocar camponeses (1 LO gera 1d6 unidades)',
      manutencao: '—', poder: '1/2', deslocamento: '9m', defesa: '10', dano: '1d6',
      observacao: 'Convocados com a ação convocar camponeses; ficam disponíveis até o fim do turno e reduzem a popularidade em uma categoria.'
    }),
    unidade('Milícia', {
      page: 323, construcaoReq: 'Campo de treinamento', custo: '1 LO',
      manutencao: '0,25 LO', poder: '1', deslocamento: '9m', defesa: '16', dano: '1d8+1'
    }),
    unidade('Bandidos', {
      page: 323, construcaoReq: 'Esconderijo', custo: '2 LO',
      manutencao: '0,5 LO', poder: '1', deslocamento: '9m', defesa: '15', dano: '2d6'
    }),
    unidade('Guardas', {
      page: 323, construcaoReq: 'Torre de guarnição', custo: '2 LO',
      manutencao: '0,5 LO', poder: '2', deslocamento: '6m', defesa: '19', dano: '1d8+2'
    }),
    unidade('Arqueiros', {
      page: 323, construcaoReq: 'Pista de arquearia', custo: '2 LO',
      manutencao: '0,5 LO', poder: '2', deslocamento: '9m', defesa: '15', dano: '1d8',
      observacao: 'Podem causar dano a criaturas em alcance médio.'
    }),
    unidade('Cães de Guerra', {
      page: 323, construcaoReq: 'Canil', custo: '2 LO',
      manutencao: '0,25 LO', poder: '2', deslocamento: '15m', defesa: '14', dano: '1d6+3'
    }),
    unidade('Cavaleiros', {
      page: 323, construcaoReq: 'Pista de justa', custo: '6 LO',
      manutencao: '1 LO', poder: '5', deslocamento: '12m', defesa: '24', dano: '1d8+3',
      observacao: 'Se causarem dano na mesma rodada em que ficarem adjacentes ao alvo, causam +1d8 pontos de dano.'
    })
  );

  return entries;
}

module.exports = buildOpcionais;
