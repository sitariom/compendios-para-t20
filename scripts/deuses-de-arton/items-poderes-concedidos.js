#!/usr/bin/env node
/**
 * Poderes Concedidos declarativos v3.3.3 — Tormenta 20: Deuses de Arton (JdA)
 * Capítulo 1: Novos Poderes Concedidos (Tabela 1-2; livro pp. 42–47; PDF pp. 44–49)
 * Capítulo 3: Deuses Menores de Arton — Gwendolynn, Mauziell, Tibar (livro pp. 231–233; PDF pp. 233–235)
 *
 * Inventário exato conferido contra a Tabela 1-2 (75 poderes únicos dos 20 deuses maiores, 0 duplicatas)
 * + 3 poderes concedidos dos deuses menores em destaque = 78 poderes únicos.
 *
 * Nota de desambiguação (Gate de colisão de nome):
 *  - O poder originalmente intitulado apenas "Nimb" (p. 46) é nomeado "Nimb (Poder Concedido)".
 */

const { makePowerEntry, buildActiveEffect, deityIcon, ICONS, safeIcon } = require('./helpers');

function effOn(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: false,
    description,
    origin: name,
    changes
  });
}

function effOff(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: true,
    description,
    origin: name,
    changes
  });
}

function power(name, {
  deities,
  page,
  execucao = 'passive',
  custo = 0,
  description,
  magico = false,
  minor = false,
  img = null,
  effects = []
}) {
  const deityList = Array.isArray(deities) ? deities : [deities];
  const primaryDeity = deityList[0];
  const chosenImg = safeIcon(img || (minor ? ICONS.concedido : deityIcon(primaryDeity)), ICONS.defaultWebp);
  const folderPath = minor
    ? ['Geral', 'Concedido', 'Deuses Menores']
    : (deityList.length > 1
        ? ['Geral', 'Concedido', 'Múltiplos Deuses']
        : ['Geral', 'Concedido', primaryDeity]);
  const tags = minor
    ? ['Poder Concedido', 'Deus Menor', ...deityList]
    : ['Poder Concedido', ...deityList];
  const devocaoLabel = deityList.join(', ');
  const body = description.startsWith('<') ? description : `<p>${description}</p>`;
  const magicTag = magico ? '<p><em>Efeito mágico.</em></p>' : '';
  const fullDesc = `<p><strong>Devoção:</strong> ${devocaoLabel}.</p>${body}${magicTag}`;

  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'concedido',
    execucao,
    custo,
    description: fullDesc,
    img: chosenImg,
    page,
    tags,
    folderPath,
    effects
  });
}

module.exports = function buildPoderesConcedidos() {
  return [
    // =========================================================================
    // CAPÍTULO 1 — NOVOS PODERES CONCEDIDOS (Tabela 1-2; livro pp. 42–47)
    // =========================================================================

    power('Abraço da Fênix', {
      deities: ['Thyatis'],
      page: 42,
      description: 'Você se torna imune a fogo. Se fosse sofrer dano mágico de fogo, em vez disso cura PV em quantidade igual à metade desse dano (se já faz isso por outro efeito, cura a quantidade completa).',
      effects: [
        effOn(
          'Abraço da Fênix (Imunidade a Fogo)',
          deityIcon('Thyatis'),
          'Imune a dano de fogo (dano mágico de fogo cura metade, ou o total se já possuir efeito semelhante).',
          [{ key: 'system.tracos.resistencias.fogo.imunidade', mode: 5, value: 'true' }]
        )
      ]
    }),

    power('Adaga Noturna', {
      deities: ['Tenebra'],
      page: 42,
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para fazer uma arma de perfuração que esteja usando causar +1d6 pontos de dano de frio até o fim da cena.',
      effects: [
        effOff(
          'Adaga Noturna (+1d6 Frio)',
          deityIcon('Tenebra'),
          'Ative ao usar uma arma de perfuração (+1d6 pontos de dano de frio até o fim da cena).',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1d6' }]
        )
      ]
    }),

    power('A Ferramenta Certa', {
      deities: ['Hyninn'],
      page: 42,
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para fazer uma ferramenta ou um equipamento de aventura de até T$ 400 aparecer na sua mão ou em um espaço adjacente. O item dura até o fim da cena, ou até deixar sua posse.'
    }),

    power('Alimentar-se do Pavor', {
      deities: ['Kallyadranoch', 'Megalokk'],
      page: 42,
      description: 'Quando uma criatura em alcance curto sob efeito de uma condição de medo morre, você recebe pontos de vida temporários iguais ao dobro do seu ND, que duram até o fim da cena.'
    }),

    power('Alma de Mudança', {
      deities: ['Thwor', 'Valkaria'],
      page: 42,
      description: 'No início de cada aventura, você pode trocar uma quantidade de poderes (limitada por sua Sabedoria) por poderes diferentes cujos pré-requisitos cumpra. Você não pode trocar este poder.'
    }),

    power('Andarilho Carregado', {
      deities: ['Valkaria'],
      page: 42,
      description: 'Sua mochila de aventureiro não conta no seu limite de itens vestidos e, se estiver vestindo uma dessas mochilas, você pode usar Sabedoria para estabelecer seu limite de carga (em vez de Força). A critério do mestre, este poder pode ser aplicado a outro item equivalente (como uma mochila de carga).'
    }),

    power('Armadilha Divina', {
      deities: ['Hyninn'],
      page: 42,
      magico: true,
      description: 'Você recebe um poder de Armadilha do caçador (Tormenta20, p. 50) a sua escolha. Por ser criada a partir de energia divina, essa armadilha pode ser preparada em locais sem os materiais propícios.'
    }),

    power('Armadura de Ossos', {
      deities: ['Tenebra'],
      page: 42,
      execucao: 'move',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 2 PM para receber +2 na Defesa e em Intimidação, e redução de corte, frio e trevas 5 até o fim da cena.',
      effects: [
        effOff(
          'Armadura de Ossos (+2 Def/Inti, RD 5)',
          deityIcon('Tenebra'),
          'Até o fim da cena: +2 na Defesa, +2 em Intimidação e RD 5 a corte, frio e trevas.',
          [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
            { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: '5' },
            { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '5' },
            { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '5' }
          ]
        )
      ]
    }),

    power('Armas da Destruição', {
      deities: ['Arsenal'],
      page: 42,
      description: 'Você recebe +1 nas rolagens de dano e no multiplicador de crítico com armas nas quais é proficiente.',
      effects: [
        effOn(
          'Armas da Destruição (+1 Dano)',
          deityIcon('Arsenal'),
          'Concede +1 nas rolagens de dano (e +1 no multiplicador de crítico, ajuste na arma) com armas nas quais é proficiente.',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1' }]
        )
      ]
    }),

    power('Armas da Selvageria', {
      deities: ['Megalokk'],
      page: 42,
      description: 'Para você, armas naturais são armas favoritas de Megalokk. Você recebe +2 em rolagens de dano com elas, pode usar Abençoar Arma (Tormenta20, p. 57) nelas e, quando usa esse poder ou a magia Armamento da Natureza, pode aplicar seus benefícios a todas as suas armas naturais (sem custo adicional).',
      effects: [
        effOff(
          'Armas da Selvageria (+2 Dano natural)',
          deityIcon('Megalokk'),
          'Ative para ataques com armas naturais (+2 em rolagens de dano).',
          [{ key: 'system.modificadores.dano.cac', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Aventureiro Inquieto', {
      deities: ['Valkaria'],
      page: 42,
      description: 'Uma vez por busca (Tormenta20, p. 278), você pode rolar novamente um teste recém-realizado (mas deve aceitar o novo resultado) e, quando recebe uma recompensa ou um castigo aleatório por uma busca (incluindo rolagens na Tabela 8-1; Tormenta20, p. 328), rola dois dados e escolhe entre os dois resultados.'
    }),

    power('Baforada Dracônica', {
      deities: ['Kallyadranoch'],
      page: 42,
      execucao: 'action',
      custo: 1,
      description: 'Escolha um elemento entre ácido, eletricidade, fogo, frio, luz ou trevas (uma vez feita, essa escolha não pode ser mudada). Uma vez por rodada, você pode gastar PM (limitados por sua Constituição) para desferir um sopro elemental em uma criatura em alcance curto. Para cada PM que você gastar, o alvo sofre 1d10 pontos de dano do tipo escolhido (Reflexos CD Con reduz à metade). Recarga (movimento).'
    }),

    power('Barreira de Coral', {
      deities: ['Oceano'],
      page: 42,
      execucao: 'move',
      custo: 3,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 3 PM para cobrir seu corpo de coral. Até o fim da cena, você recebe +5 na Defesa e, sempre que sofrer um ataque corpo a corpo, o atacante sofre dano de perfuração igual a 1d6 + sua Constituição. Para cada patamar acima de iniciante, esse dano aumenta em +1d6.',
      effects: [
        effOff(
          'Barreira de Coral (+5 Defesa)',
          deityIcon('Oceano'),
          'Até o fim da cena: +5 na Defesa (e atacantes corpo a corpo sofrem 1d6 + Con de perfuração, +1d6 por patamar acima de iniciante).',
          [{ key: 'system.attributes.defesa.outros', mode: 2, value: '5' }]
        )
      ]
    }),

    power('Belo Presente', {
      deities: ['Wynna'],
      page: 42,
      execucao: 'action',
      custo: 0,
      description: 'Uma vez por cena, você pode pedir a Wynna o conhecimento de uma magia que tenha visto sendo lançada nessa aventura e que seja de um círculo a que você tenha acesso. Gaste uma ação padrão e faça um teste de Religião (CD 15 + custo em PM da magia). Se passar, você pode lançar essa magia até o fim do seu próximo turno (pagando seus custos normais).'
    }),

    power('Biblioteca Divina', {
      deities: ['Tanna-Toh'],
      page: 43,
      description: 'Você recebe uma perícia treinada. A cada patamar de jogo (Tormenta20, p. 35) acima de iniciante, recebe mais uma perícia treinada.'
    }),

    power('Cancioneiro da Esperança', {
      deities: ['Marah'],
      page: 43,
      execucao: 'action',
      custo: 2,
      description: 'Você pode gastar uma ação padrão e 2 PM para entoar uma canção de superação e paz. Criaturas escolhidas (limitadas por seu Carisma) em alcance curto recebem +2 em testes (exceto testes de ataque) e +3m de deslocamento até o fim da cena. Se uma criatura afetada for executar uma ação hostil, perde esses bônus.',
      effects: [
        effOff(
          'Cancioneiro da Esperança (+2 Perícias, +3m)',
          deityIcon('Marah'),
          'Até o fim da cena (encerrado por ação hostil): +2 em testes de perícia (exceto ataques) e +3m de deslocamento.',
          [
            { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' },
            { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
          ]
        )
      ]
    }),

    power('Cerimonialista Divino', {
      deities: ['Lin-Wu'],
      page: 43,
      execucao: 'full',
      custo: 0,
      description: 'Uma vez por dia, você pode gastar 1 hora para executar uma cerimônia tradicional que afeta até 1 + seu Carisma criaturas por 1 dia. Faça um teste de Religião com um bônus igual ao seu Carisma. Para cada 10 pontos do resultado, cada criatura afetada recebe um dado de auxílio. Quando faz um teste de atributo ou perícia (exceto Enganação, Furtividade e Ladinagem), a criatura pode gastar um deles para receber +1d6 de bônus no teste. Para criaturas que gastarem T$ 25 em oferendas no ritual, esse bônus muda para +1d8.'
    }),

    power('Chamado Monstruoso', {
      deities: ['Megalokk'],
      page: 43,
      magico: true,
      description: 'Você aprende e pode lançar Conjurar Monstro e pode lançar e sustentar essa magia sem violar suas Obrigações & Restrições. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.',
      effects: [
        effOff(
          'Chamado Monstruoso (–1 PM Conjurar Monstro)',
          deityIcon('Megalokk'),
          'Ative ao lançar Conjurar Monstro caso tenha aprendido a magia novamente.',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        )
      ]
    }),

    power('Companheiro Celeste', {
      deities: ['Lena', 'Marah'],
      page: 43,
      description: 'Você possui um luminar (veja p. 277) que o acompanha como um parceiro iniciante. Se perder esse luminar, você pode receber outro com uma cerimônia que exige 1 dia e T$ 100 em oferendas.'
    }),

    power('Companheiro Silvestre', {
      deities: ['Allihanna'],
      page: 43,
      description: 'Você possui um espírito da natureza que o acompanha como um parceiro perseguidor iniciante. Alternativamente, se você tiver o suplemento Ameaças de Arton, pode receber um bogum iniciante (p. 190). Se perder esse parceiro, você pode receber outro com uma cerimônia que exige 1 dia e T$ 100 em oferendas.'
    }),

    power('Convicção Ambiciosa', {
      deities: ['Valkaria'],
      page: 44,
      description: 'Quando luta em desvantagem (um encontro contra o dobro de inimigos que seu grupo, ou com ND maior que o do grupo), você recebe +2 em testes de perícia até o fim da cena. Além disso, se houver um ou mais inimigos de ND igual ou maior que seu nível, você recebe uma ação padrão extra em seu primeiro turno de combate.',
      effects: [
        effOff(
          'Convicção Ambiciosa (+2 Perícias)',
          deityIcon('Valkaria'),
          'Ative ao lutar em desvantagem (+2 em testes de perícia até o fim da cena).',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Corromper Equipamento', {
      deities: ['Aharadak'],
      page: 44,
      execucao: 'free',
      custo: 2,
      description: 'Você pode gastar 2 PM para cobrir uma arma, um escudo ou um esotérico que esteja empunhando com carapaça quitinosa. Até o fim da cena, o item recebe os benefícios de matéria vermelha (Tormenta20, p. 167), cumulativo com outros materiais especiais. Se usar este poder em uma arma produzida com Armamento Aberrante, seu custo é reduzido em –1 PM.'
    }),

    power('Curar o Espírito', {
      deities: ['Lena'],
      page: 44,
      execucao: 'full',
      custo: 0,
      description: 'Você pode gastar uma ação completa para inspirar esperança em uma criatura que possa tocar. Faça um teste de Carisma (CD 10). Se você passar, a criatura recupera 1d4+1 PM. Você só pode usar este poder uma vez por dia numa mesma criatura.'
    }),

    power('Discurso Conciliador', {
      deities: ['Marah'],
      page: 44,
      description: 'Quando faz um teste de Diplomacia para mudar atitude, você pode rolar dois dados e usar o melhor resultado ou ambos (como se tivesse usado mudar atitude duas vezes). Se passar em ambos, as mudanças de atitude são cumulativas.'
    }),

    power('Dom da Furtividade', {
      deities: ['Hyninn'],
      page: 44,
      description: 'Você soma sua Sabedoria em Furtividade e, para você, lançar magias é um ato pouco chamativo, o que reduz a penalidade para se esconder após conjurar para –10 (mas você ainda precisa de gestos e palavras).',
      effects: [
        effOn(
          'Dom da Furtividade (+Sab em Furtividade)',
          deityIcon('Hyninn'),
          'Soma sua Sabedoria nos testes de Furtividade.',
          [{ key: 'system.pericias.furt.outros', mode: 2, value: '@sab' }]
        )
      ]
    }),

    power('Dom da Vontade', {
      deities: ['Khalmyr'],
      page: 44,
      description: 'Você recebe +2 em Vontade e, uma vez por cena, quando passa em um teste de Vontade contra um efeito de um inimigo ou de um perigo apresentado pelo mestre, recebe 1d4 PM temporários.',
      effects: [
        effOn(
          'Dom da Vontade (+2 Vontade)',
          deityIcon('Khalmyr'),
          'Concede +2 em testes de Vontade.',
          [{ key: 'system.pericias.vont.outros', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Dom dos Segredos', {
      deities: ['Sszzaas'],
      page: 44,
      execucao: 'action',
      custo: 2,
      description: 'Você pode gastar uma ação padrão e 2 PM para suplicar a Sszzaas por um segredo místico. Faça um teste de Carisma (CD 10, +2 para cada vez que usou este poder no mesmo dia). Se passar, você aprende e pode lançar uma magia de 1º círculo até o fim da cena (atributo-chave Car ou o seu atributo de conjuração, se houver).'
    }),

    power('Égide dos Mares', {
      deities: ['Oceano'],
      page: 44,
      description: 'Você possui um espírito das águas que o acompanha como um parceiro guardião iniciante. Alternativamente, se você tiver o suplemento Ameaças de Arton, pode receber um escudeiro iniciante (p. 191). Em ambos os casos, se perder esse parceiro, você pode receber outro com uma cerimônia que exige 1 dia e T$ 100 em oferendas.'
    }),

    power('Espalhar a Corrupção', {
      deities: ['Aharadak'],
      page: 44,
      description: 'Quando chega em uma comunidade, você pode gastar um dia e fazer um teste de Religião (CD 20). Se passar, você planta a semente da corrupção no coração das pessoas em uma área equivalente a uma aldeia, um castelo ou um bairro de uma cidade grande. Por uma semana, ou até você partir do lugar, a categoria de atitude dessas pessoas em relação umas às outras piora em um passo, à medida que o senso moral delas se deteriora e seus piores desejos vêm à tona. Isso pode ser útil para gerar conflitos entre elas, embora caiba a você descobrir exatamente como se aproveitar deles.'
    }),

    power('Espírito Animal', {
      deities: ['Allihanna'],
      page: 44,
      execucao: 'move',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 2 PM para conjurar um espírito animal que o envolve e luta com você. Até o fim da cena, você não pode ser flanqueado e recebe 10 PV temporários e uma arma natural (dano 1d6, crítico x2, tipo a sua escolha entre corte, impacto ou perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com essa arma. Quando usa este poder, você pode gastar PM adicionais (custo total limitado por sua Sabedoria). Para cada PM adicional, os PV temporários aumentam em +5.',
      effects: [
        effOff(
          'Espírito Animal (10 PV temp)',
          deityIcon('Allihanna'),
          'Ative ao conjurar o espírito animal (+10 PV temporários base; +5 por PM adicional até limite de Sab).',
          [{ key: 'system.attributes.pv.temp', mode: 2, value: '10' }]
        )
      ]
    }),

    power('Espírito do Conhecimento', {
      deities: ['Tanna-Toh'],
      page: 44,
      execucao: 'action',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação padrão e 2 PM para invocar uma manifestação do saber em um espaço desocupado em alcance curto. Ela é um espírito Minúsculo que tem deslocamento de voo 6m, Força nula, Defesa 15, 1 PV, visão no escuro e falha em qualquer teste oposto. No início de seus turnos, ela pode usar a ação movimentar-se uma vez. Você pode perceber tudo que a manifestação for capaz de perceber e pode lançar magias a partir dela (exceto magias de alcance pessoal com alvo você). A manifestação desaparece quando morre ou no fim da cena.'
    }),

    power('Estouro da Trobada', {
      deities: ['Allihanna'],
      page: 44,
      execucao: 'full',
      custo: 2,
      description: 'Você pode gastar uma ação completa e 2 PM para convocar uma manada de trobos (ou outro animal da região) em um ponto desocupado a sua escolha em alcance curto com duração sustentada. A manada é Enorme e pode passar pelo espaço de outras criaturas. Você pode gastar uma ação de movimento para mover a manada 12m em linha reta. Criaturas pelas quais ela passar sofrem 3d6 pontos de dano de impacto e ficam caídas (Fort CD Sab reduz à metade e evita a condição).'
    }),

    power('Exaltar Honra', {
      deities: ['Lin-Wu'],
      page: 45,
      execucao: 'free',
      custo: 2,
      description: 'Você pode gastar 2 PM para gerar uma aura de honradez de 9m de raio que dura até o fim da cena. Dentro dessa área, devotos de Lin-Wu e personagens que sigam algum código de conduta (como Código de Honra ou Código do Herói) recebem +5 em Diplomacia e Nobreza, e todas as criaturas na área sofrem –5 em perícias desonradas (Enganação, Furtividade e Ladinagem). Apenas personagens com a habilidade Abençoado ou Devoto Fiel podem escolher este poder.',
      effects: [
        effOff(
          'Exaltar Honra (+5 Diplomacia e Nobreza)',
          deityIcon('Lin-Wu'),
          'Dentro da aura de 9m para devotos de Lin-Wu e portadores de código de conduta.',
          [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '5' },
            { key: 'system.pericias.nobr.outros', mode: 2, value: '5' }
          ]
        ),
        effOff(
          'Exaltar Honra (–5 Perícias desonradas)',
          deityIcon('Lin-Wu'),
          'Dentro da aura de 9m: –5 em Enganação, Furtividade e Ladinagem.',
          [
            { key: 'system.pericias.enga.outros', mode: 2, value: '-5' },
            { key: 'system.pericias.furt.outros', mode: 2, value: '-5' },
            { key: 'system.pericias.ladi.outros', mode: 2, value: '-5' }
          ]
        )
      ]
    }),

    power('Expurgar a Derrota', {
      deities: ['Arsenal'],
      page: 45,
      description: 'Se estiver com 0 PM, você pode gastar seus pontos de vida (exceto PV temporários) no lugar de mana, à taxa de 3 PV por 1 PM. Você não pode reduzir seus PV a 0 ou menos dessa forma e não pode usar este poder se estiver sob efeito de ter descumprido suas Obrigações & Restrições. Pontos de vida gastos dessa forma só podem ser recuperados com descanso.'
    }),

    power('Familiar Elemental', {
      deities: ['Wynna'],
      page: 45,
      description: 'Você possui um espírito arcano que o acompanha como um familiar com as habilidades de um adepto iniciante. Alternativamente, se você tiver o suplemento Ameaças de Arton, pode receber um familiar elemental iniciante, escolhido entre aquin’ne, t’peel, pakk ou terrier (p. 88). Em ambos os casos, se perder esse parceiro, você pode receber outro com uma cerimônia que exige 1 dia e T$ 100 em oferendas.'
    }),

    power('Ferramentas da Guerra', {
      deities: ['Arsenal'],
      page: 45,
      execucao: 'full',
      custo: 0,
      magico: true,
      description: 'Uma vez por dia, você pode gastar 1 hora e T$ 10 por item para abençoar uma quantidade de itens limitada por sua Sabedoria. Armas abençoadas dessa forma fornecem +2 em rolagens de dano, e armaduras e escudos fornecem RD 2. Se o usuário de um item abençoado for derrotado em combate, o item é destruído. Os efeitos da bênção duram 1 dia.',
      effects: [
        effOff(
          'Ferramentas da Guerra — Arma (+2 Dano)',
          deityIcon('Arsenal'),
          'Ative ao empunhar arma abençoada por 1 dia (+2 em rolagens de dano).',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '2' }]
        ),
        effOff(
          'Ferramentas da Guerra — Proteção (RD 2)',
          deityIcon('Arsenal'),
          'Ative ao usar armadura ou escudo abençoado por 1 dia (RD 2).',
          [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Golpe Semântico', {
      deities: ['Tanna-Toh'],
      page: 45,
      description: 'Você pode substituir testes de Diplomacia e Intimidação por Conhecimento.'
    }),

    power('Golpe Tempestuoso', {
      deities: ['Oceano'],
      page: 45,
      execucao: 'reaction',
      custo: 2,
      description: 'Quando acerta um ataque corpo a corpo, você pode gastar 2 PM. Se fizer isso, a criatura é empurrada 3m em uma direção a sua escolha e fica desprevenida por 1 rodada.'
    }),

    power('Imolação Sagrada', {
      deities: ['Azgher', 'Thyatis'],
      page: 45,
      execucao: 'action',
      custo: 1,
      magico: true,
      description: 'Você pode gastar uma ação padrão e 1 PM para cobrir seus braços com chamas com duração sustentada. Nesse estado, seus ataques corpo a corpo causam +1d6 pontos de dano de fogo.',
      effects: [
        effOff(
          'Imolação Sagrada (+1d6 Fogo CaC)',
          deityIcon('Azgher'),
          'Enquanto sustentada: ataques corpo a corpo causam +1d6 pontos de dano de fogo.',
          [{ key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' }]
        )
      ]
    }),

    power('Júbilo na Dor', {
      deities: ['Aharadak'],
      page: 45,
      description: 'Quando causa ou sofre dano, você recebe redução de dano 1. Esse efeito é cumulativo e limitado por sua Sabedoria e termina se você passar 1 rodada sem causar ou sofrer dano.',
      effects: [
        effOff(
          'Júbilo na Dor (RD 1 por acúmulo)',
          deityIcon('Aharadak'),
          'Ative ao causar ou sofrer dano (RD +1 cumulativo, limitado por Sabedoria).',
          [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '1' }]
        )
      ]
    }),

    power('Jurista Divino', {
      deities: ['Khalmyr', 'Lin-Wu'],
      page: 45,
      description: 'Você pode usar Sabedoria para Nobreza (em vez de Inteligência) e pode usar essa perícia no lugar de Diplomacia e Intimidação.',
      effects: [
        effOn(
          'Jurista Divino (Sab em Nobreza)',
          deityIcon('Khalmyr'),
          'Permite usar Sabedoria como atributo-base de Nobreza (em vez de Inteligência).',
          [{ key: 'system.pericias.nobr.atributo', mode: 5, value: 'sab' }]
        )
      ]
    }),

    power('Magia Caótica', {
      deities: ['Nimb'],
      page: 45,
      execucao: 'free',
      custo: 2,
      description: 'Quando lança uma magia, você pode gastar +2 PM. Se fizer isso, a CD para resistir a essa magia é calculada com 1d20 + seus modificadores, em vez de 10 + seus modificadores.'
    }),

    power('Magia Piedosa', {
      deities: ['Lena', 'Thyatis'],
      page: 45,
      description: 'Quando lança uma magia que causa dano, você pode fazer com que ela cause dano não letal.'
    }),

    power('Magia Venenosa', {
      deities: ['Sszzaas'],
      page: 45,
      description: 'Suas magias com resistência Fortitude recebem o seguinte aprimoramento. +1 PM: além do normal, criaturas que falharem perdem 1d12 PV por veneno, ou 1d6 se passarem na resistência.'
    }),

    power('Manto Ardiloso', {
      deities: ['Sszzaas'],
      page: 45,
      magico: true,
      description: 'Você aprende a magia Disfarce Ilusório (CD Car). Na primeira vez que interage com alguém enquanto está sob efeito dessa magia, você recebe +10 no teste de Diplomacia para mudar a atitude dela. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.',
      effects: [
        effOff(
          'Manto Ardiloso (+10 Diplomacia)',
          deityIcon('Sszzaas'),
          'Ative na primeira interação com alguém sob Disfarce Ilusório para mudar atitude (+10 em Diplomacia).',
          [{ key: 'system.pericias.dipl.outros', mode: 2, value: '10' }]
        )
      ]
    }),

    power('Mar Revolto', {
      deities: ['Oceano'],
      page: 45,
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você pode gastar 1 PM para gerar uma aura de 6m de raio com duração sustentada. No início de seus turnos, criaturas a sua escolha na área devem passar em um teste de Acrobacia (CD Sab, +5 se a criatura estiver dentro da água) para não cair.'
    }),

    power('Mediador da Tempestade', {
      deities: ['Aharadak'],
      page: 46,
      description: 'Você pode se comunicar com lefeu inteligentes (Int –3 ou maior) livremente e recebe +5 em testes de Diplomacia e Intuição com criaturas da Tormenta e devotos de Aharadak.',
      effects: [
        effOff(
          'Mediador da Tempestade (+5 Dipl/Intu)',
          deityIcon('Aharadak'),
          'Ative contra criaturas da Tormenta e devotos de Aharadak (+5 em Diplomacia e Intuição).',
          [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '5' },
            { key: 'system.pericias.intu.outros', mode: 2, value: '5' }
          ]
        )
      ]
    }),

    power('Mestre de Si', {
      deities: ['Lin-Wu'],
      page: 46,
      description: 'Você passa automaticamente no primeiro teste de Vontade contra um efeito de um inimigo que fizer a cada cena.'
    }),

    power('Mordida de Víbora', {
      deities: ['Sszzaas'],
      page: 46,
      description: 'Você recebe uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Suas presas são retráteis e podem armazenar até 2 doses de veneno de contato. Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida. Se acertar, pode inocular uma das doses de veneno no alvo.'
    }),

    power('Navegador Sagrado', {
      deities: ['Oceano'],
      page: 46,
      description: 'Você pode usar Sabedoria para Pilotagem (em vez de Destreza) e, enquanto estiver em uma embarcação aquática, suas magias divinas custam –2 PM.',
      effects: [
        effOn(
          'Navegador Sagrado (Sab em Pilotagem)',
          deityIcon('Oceano'),
          'Permite usar Sabedoria como atributo-base de Pilotagem (em vez de Destreza).',
          [{ key: 'system.pericias.pilo.atributo', mode: 5, value: 'sab' }]
        ),
        effOff(
          'Navegador Sagrado (–2 PM em embarcação)',
          deityIcon('Oceano'),
          'Ative enquanto estiver em uma embarcação aquática (magias divinas custam –2 PM).',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-2' }]
        )
      ]
    }),

    power('Nimb (Poder Concedido)', {
      deities: ['Nimb'],
      page: 46,
      execucao: 'action',
      custo: 2,
      magico: true,
      description: '<p><em>(No livro original, este poder tem o título “Nimb”.)</em> Você é Nimb. Ou um filho ou filha dele. Ou uma casca de banana na qual ele escorregou certa vez. Você pode gastar uma ação padrão e 2 PM para gerar uma habilidade única. Para isso, role 1d6 em cada coluna abaixo.</p><table><thead><tr><th>1d6</th><th>Área/Alvo</th><th>Efeito</th></tr></thead><tbody><tr><td>1</td><td>Criaturas em um cone de 6m.</td><td>Ficam verdes por 1 dia; sofrem –2 em testes baseados em Carisma.</td></tr><tr><td>2</td><td>Até 1d3 criaturas em alcance médio.</td><td>Curam 3d6 PV.</td></tr><tr><td>3</td><td>Criaturas em um raio de 9m.</td><td>Em seu próximo teste, rolam 2 dados e você escolhe o resultado.</td></tr><tr><td>4</td><td>Criaturas em uma esfera com 6m de raio em alcance curto.</td><td>Perdem 3d6+3 pontos de vida.</td></tr><tr><td>5</td><td>Criaturas em 1d3 linhas de 15m.</td><td>Recebem 1d4 PM temporários que duram 1 rodada.</td></tr><tr><td>6</td><td>Criaturas escolhidas em alcance curto.</td><td>Podem usar Poder Oculto (Tormenta20, p. 134) até o fim da cena.</td></tr></tbody></table>'
    }),

    power('O Dobro ou Nada', {
      deities: ['Hyninn', 'Nimb'],
      page: 46,
      description: 'Quando usa uma habilidade com custo em PM, você pode pagar o dobro desse custo (após aplicar efeitos que alterem o custo) para aumentar a CD da habilidade em +5. Se pelo menos um alvo passar no teste de resistência, você fica alquebrado. Este poder não pode ser usado em magias, incluindo simuladas.',
      effects: [
        effOff(
          'O Dobro ou Nada (+5 CD)',
          deityIcon('Hyninn'),
          'Ative ao pagar o dobro de PM em habilidade não mágica (+5 na CD; fica alquebrado se algum alvo passar).',
          [{ key: 'system.attributes.cd', mode: 2, value: '5' }]
        )
      ]
    }),

    power('O Futuro que Vier Disso', {
      deities: ['Thwor'],
      page: 46,
      description: 'Quando faz um teste, você pode rolar um dado a sua escolha (d4 a d20) e somar o resultado a esse teste. Quando você faz isso, o mestre recebe um dado do mesmo tipo, que pode gastar para aplicar como penalidade em um de seus testes até o fim da próxima sessão. Você não pode usar este poder novamente na mesma sessão até que o mestre use o dado que recebeu.'
    }),

    power('O Sol que nos Aquece', {
      deities: ['Allihanna', 'Azgher'],
      page: 46,
      execucao: 'action',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação padrão e 2 PM para projetar uma aura de luz solar em um raio de 6m. Nessa área, habilidades mágicas de fogo ou luz e relacionadas a plantas (como Controlar Plantas) custam –1 PM (cumulativo com outras reduções) e criaturas com sensibilidade a luz e mortos-vivos ficam vulneráveis.',
      effects: [
        effOff(
          'O Sol que nos Aquece (–1 PM fogo/luz/plantas)',
          deityIcon('Azgher'),
          'Dentro da aura de 6m: habilidades mágicas de fogo, luz ou relacionadas a plantas custam –1 PM.',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        )
      ]
    }),

    power('Palavra de Poder', {
      deities: ['Tanna-Toh'],
      page: 46,
      magico: true,
      description: 'Você aprende e pode lançar Comando. Caso aprenda novamente essa magia, seu custo diminui em –1 PM.',
      effects: [
        effOff(
          'Palavra de Poder (–1 PM Comando)',
          deityIcon('Tanna-Toh'),
          'Ative ao lançar Comando caso tenha aprendido a magia novamente.',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        )
      ]
    }),

    power('Passo Sombrio', {
      deities: ['Tenebra'],
      page: 46,
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Uma vez por rodada, você pode gastar 2 PM para se teleportar para um espaço desocupado em alcance curto. Se tanto você quanto esse espaço estiverem sob escuridão, o custo deste poder diminui em –1 PM. Você não pode usar este poder se estiver imóvel.'
    }),

    power('Perceber Farsas', {
      deities: ['Tanna-Toh'],
      page: 46,
      description: 'Você recebe +5 em Intuição e se torna imune a efeitos de ilusão.',
      effects: [
        effOn(
          'Perceber Farsas (+5 Intuição, Imune a Ilusão)',
          deityIcon('Tanna-Toh'),
          'Concede +5 em Intuição e imunidade a efeitos de ilusão.',
          [
            { key: 'system.pericias.intu.outros', mode: 2, value: '5' },
            { key: 'system.tracos.ic.value', mode: 2, value: 'ilusao' }
          ]
        )
      ]
    }),

    power('Pilar de Heredrimm', {
      deities: ['Khalmyr'],
      page: 46,
      execucao: 'free',
      custo: 2,
      description: 'Você pode gastar 2 PM para receber +2 na Defesa e redução de dano 5 até o fim da cena ou até encerrar este poder (uma ação livre). Enquanto esse efeito estiver ativo, seu deslocamento é reduzido à metade.',
      effects: [
        effOff(
          'Pilar de Heredrimm (+2 Defesa, RD 5)',
          deityIcon('Khalmyr'),
          'Enquanto ativo (deslocamento reduzido à metade): +2 na Defesa e RD 5.',
          [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
            { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
          ]
        )
      ]
    }),

    power('Poder do Vínculo', {
      deities: ['Wynna'],
      page: 46,
      execucao: 'move',
      custo: 1,
      description: 'Você pode gastar uma ação de movimento e uma quantidade de PM (limitada ao círculo de magias a que tem acesso) para tocar em uma criatura capaz de lançar magias. O custo em PM da próxima magia que ela lançar diminui em um valor igual aos PM que você gastou.'
    }),

    power('Poder Sem Limites', {
      deities: ['Kallyadranoch'],
      page: 47,
      description: 'A CD e os limites de PM de suas habilidades (exceto magias e habilidades que as simulem) aumentam em um valor igual ao seu patamar.',
      effects: [
        effOff(
          'Poder Sem Limites (+CD por patamar)',
          deityIcon('Kallyadranoch'),
          'Aumenta a CD de habilidades não mágicas em +1 por patamar (ajuste o valor conforme seu patamar).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        )
      ]
    }),

    power('Proeminência Solar', {
      deities: ['Azgher'],
      page: 47,
      description: 'Suas magias que causam dano de fogo e que têm um teste de resistência recebem o seguinte aprimoramento: +1 PM: criaturas que falhem na resistência ficam em chamas e lentas até apagarem as chamas.'
    }),

    power('Quebrar Encanto', {
      deities: ['Khalmyr'],
      page: 47,
      magico: true,
      description: 'Você recebe +2 em testes de ataque para quebrar. Quando usa essa manobra, você pode gastar 2 PM. Se você acertar o ataque, o item e seu portador sofrem o efeito de Dissipar Magia, usando o resultado do teste de quebrar como teste de Misticismo e CD para resistir.',
      effects: [
        effOff(
          'Quebrar Encanto (+2 para quebrar)',
          deityIcon('Khalmyr'),
          'Ative ao realizar a manobra quebrar (+2 em testes de ataque).',
          [{ key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Redirecionar Destino', {
      deities: ['Thyatis'],
      page: 47,
      execucao: 'reaction',
      custo: 3,
      magico: true,
      description: 'No início de cada dia, role um d20 e anote seu valor. Uma vez por rodada, quando uma criatura em alcance curto faz um teste, você pode gastar 3 PM para substituir o resultado do d20 desse teste pelo último valor anotado para este poder. O resultado do d20 substituído se torna seu novo valor anotado.'
    }),

    power('Remorso do Belicista', {
      deities: ['Marah'],
      page: 47,
      execucao: 'reaction',
      custo: 1,
      description: 'Uma vez por rodada, quando sofre dano de um inimigo, você pode gastar 1 PM. Se fizer isso, ele sofre uma penalidade cumulativa de –2 em testes de ataque e rolagens de dano até o fim da cena. Mental.'
    }),

    power('Resplendor Divino', {
      deities: ['Azgher'],
      page: 47,
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Você pode gastar 2 PM para gerar uma aura de luz solar com 9m de raio que dura até o fim da cena. Além de sofrer os efeitos de exposição à luz, criaturas dentro da aura perdem toda camuflagem por escuridão e efeitos semelhantes (como da cobertura de sombras do aprimoramento da magia Escuridão).'
    }),

    power('Saque Celestial', {
      deities: ['Lin-Wu'],
      page: 47,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para sacar ou guardar uma arma como uma ação livre. Se sacar sua arma e fizer um ataque corpo a corpo no mesmo turno, você recebe +2 nesse teste de ataque e seu dano aumenta em dois passos (apenas uma vez contra cada criatura por cena).',
      effects: [
        effOff(
          'Saque Celestial (+2 Ataque CaC)',
          deityIcon('Lin-Wu'),
          'Ative ao sacar e atacar corpo a corpo no mesmo turno (+2 no ataque; dano aumenta em dois passos).',
          [{ key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Só os Loucos Sabem', {
      deities: ['Nimb'],
      page: 47,
      description: 'Role duas perícias na Tabela 6-6 (Tormenta20, p. 279). Você se torna treinado nelas (se já for, recebe +3 nessa perícia). No começo de cada dia, você pode gastar 3 PM para rolar novas perícias.'
    }),

    power('Sorvo de Mana', {
      deities: ['Wynna'],
      page: 47,
      description: 'Sempre que falhar no teste de resistência contra uma magia de um inimigo, você recupera uma quantidade de PM igual ao círculo dela.'
    }),

    power('Temor Arcano', {
      deities: ['Kallyadranoch'],
      page: 47,
      description: 'Quando um inimigo em alcance médio sob efeito de uma condição de medo falha em um teste de resistência contra uma de suas magias, você recebe 1 PM temporário cumulativo. Você pode ganhar um máximo de PM temporários por cena igual ao seu nível, e eles desaparecem no fim da cena.'
    }),

    power('Terror Profundo', {
      deities: ['Kallyadranoch', 'Megalokk', 'Thwor'],
      page: 47,
      description: 'Você recebe +2 em Intimidação e na CD de seus efeitos de medo.',
      effects: [
        effOn(
          'Terror Profundo (+2 Intimidação)',
          deityIcon('Kallyadranoch'),
          'Concede +2 em Intimidação.',
          [{ key: 'system.pericias.inti.outros', mode: 2, value: '2' }]
        ),
        effOff(
          'Terror Profundo (+2 CD efeitos de medo)',
          deityIcon('Kallyadranoch'),
          'Ative ao usar efeitos de medo (+2 na CD).',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Toque de Não Vida', {
      deities: ['Tenebra'],
      page: 47,
      execucao: 'move',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 2 PM para fornecer a si mesmo ou a uma criatura adjacente 2d12 PV temporários (que são sempre os primeiros a serem perdidos) e, enquanto os PV temporários durarem, camuflagem leve.'
    }),

    power('Transbordar Cura', {
      deities: ['Lena'],
      page: 47,
      description: 'Quando você usa um efeito de cura, quaisquer pontos de vida excedentes desse efeito se tornam pontos de vida temporários, até um valor máximo igual ao dobro do nível do alvo.'
    }),

    power('Trilha Desimpedida', {
      deities: ['Allihanna'],
      page: 47,
      magico: true,
      description: 'Você aprende e pode lançar a magia Caminhos da Natureza. Se aprender essa magia, o custo dela diminui em –1 PM.',
      effects: [
        effOff(
          'Trilha Desimpedida (–1 PM Caminhos da Natureza)',
          deityIcon('Allihanna'),
          'Ative ao lançar Caminhos da Natureza caso tenha aprendido a magia novamente.',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        )
      ]
    }),

    power('Ushultt', {
      deities: ['Thwor'],
      page: 47,
      description: 'Escolha um de seus aliados como seu ushultt. Enquanto estiverem em alcance curto um do outro, vocês recebem +2 em testes de ataque e rolagens de dano (esse bônus aumenta para +3 se o ushultt também for duyshidakk). Você pode trocar seu ushultt uma vez por aventura.',
      effects: [
        effOff(
          'Ushultt (+2 Ataque/Dano)',
          deityIcon('Thwor'),
          'Ative enquanto estiver em alcance curto do seu ushultt (+2 em ataques e dano).',
          [
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
          ]
        ),
        effOff(
          'Ushultt Duyshidakk (+3 Ataque/Dano)',
          deityIcon('Thwor'),
          'Ative enquanto estiver em alcance curto de um ushultt duyshidakk (+3 em ataques e dano).',
          [
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '3' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '3' }
          ]
        )
      ]
    }),

    power('Vitória a Qualquer Custo', {
      deities: ['Arsenal'],
      page: 47,
      execucao: 'reaction',
      custo: 2,
      description: 'Quando faz um teste de ataque, de resistência ou de Guerra, você pode gastar 2 PM para rolar novamente esse teste. Você pode fazer isso várias vezes no mesmo teste, mas cada novo uso aumenta o custo em +1 PM.'
    }),

    // =========================================================================
    // CAPÍTULO 3 — PODERES CONCEDIDOS DE DEUSES MENORES (livro pp. 231–233)
    // =========================================================================

    power('Liberdade Irrestrita', {
      deities: ['Gwendolynn'],
      minor: true,
      page: 231,
      description: 'Você recebe +2 em testes de manobra para evitar ser agarrado e de resistência contra efeitos mentais, de medo, de metamorfose e de movimento. Além disso, se falhar num desses testes, pode rolá-lo novamente. Se ainda assim falhar, no início de cada um de seus turnos pode rolar esse teste novamente, como uma ação livre e com um bônus cumulativo de +2, até se libertar.',
      effects: [
        effOff(
          'Liberdade Irrestrita (+2 Resistência)',
          ICONS.concedido,
          'Ative em testes de resistência contra efeitos mentais, de medo, metamorfose e movimento (+2).',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }]
        )
      ]
    }),

    power('Guardei para Você', {
      deities: ['Mauziell'],
      minor: true,
      page: 233,
      execucao: 'move',
      custo: 1,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 1 PM para produzir uma lembrança, na forma de uma memória ou de um objeto, para um aliado em alcance curto. Uma memória fornece +1d4 em um teste de perícia feito até o fim da cena, enquanto um objeto é uma versão mundana e não superior de um item não consumível a sua escolha, que dura até o fim da cena ou até ser largado pelo aliado. Você só pode produzir uma lembrança para cada aliado na mesma cena.'
    }),

    power('Incentivador da Economia', {
      deities: ['Tibar'],
      minor: true,
      page: 233,
      description: 'A cada T$ 50 x seu nível que gastar em uma aventura, você recebe +1 PM cumulativo até o fim da aventura.',
      effects: [
        effOff(
          'Incentivador da Economia (+1 PM)',
          ICONS.concedido,
          'Ative e ajuste +1 PM para cada T$ 50 × nível gasto na aventura.',
          [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }]
        )
      ]
    })
  ];
};
