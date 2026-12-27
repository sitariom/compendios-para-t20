#!/usr/bin/env node
/**
 * PUB-DEUSES-DE-ARTON (Tormenta 20 — Deuses de Arton JdA):
 *  - Nova Classe: Frade (p. 38–41) + Tabela 1-1
 *  - Habilidades de Classe do Frade (6)
 *  - Poderes de Frade (29)
 *  - Nova Linhagem de Feiticeiro: Abençoada (3, p. 33)
 *  - Suraggel Variantes: Heranças Planares (22, pp. 36–37)
 *  - Autoridades Divinas: Autoridade Eclesiástica por Divindade (20, pp. 22–23)
 *  - Dádivas de Deuses Menores (16, pp. 234–236)
 *
 * Total: 97 itens (1 classe + 96 poderes/habilidades).
 * Regras estritas (Gates D1–D17 / tormenta20 1.5.015):
 *  - Zero `icons/svg/*` (todos os ícones e ActiveEffects usam `.webp` verificados).
 *  - Zero `chatFlavor` inventado (sempre vazio `""`).
 *  - Zero `...` ASCII no texto (usa reticências Unicode `…`).
 *  - Zero nomes duplicados.
 *  - ActiveEffects reais (`type: 'base'`, `transfer: true`) com chaves oficiais:
 *    `system.atributos.<atr>.bonus`, `system.attributes.(pv|pm).bonus.total`,
 *    `system.pericias.<skill>.outros`, `system.attributes.defesa.outros`,
 *    `system.attributes.carga.bonus`, `system.tracos.resistencias.<tipo>.bonus`,
 *    `system.modificadores.(ataque|dano|pericias).*`.
 */

const {
  makeClassEntry,
  makePowerEntry,
  buildActiveEffect,
  ICONS,
  deityIcon,
  safeIcon
} = require('./helpers');

function mkEff({
  name,
  img,
  description,
  origin,
  changes,
  disabled = false
}) {
  const icon = safeIcon(img, ICONS.defaultWebp);
  return buildActiveEffect({
    name,
    img: icon,
    type: 'base',
    transfer: true,
    disabled: Boolean(disabled),
    description,
    origin,
    changes: changes.map(([key, value, mode = 2]) => ({
      key,
      mode,
      value: String(value),
      priority: 20
    }))
  });
}

function buildTabelaFradeHtml() {
  const rows = [
    ['1º', 'Devoto fiel, erudição, magias (1º círculo)'],
    ['2º', 'Poder de frade, versiculário'],
    ['3º', 'Poder de frade'],
    ['4º', 'Poder de frade'],
    ['5º', 'Dádiva da fé, magias (2º círculo), poder de frade'],
    ['6º', 'Poder de frade'],
    ['7º', 'Poder de frade'],
    ['8º', 'Poder de frade'],
    ['9º', 'Magias (3º círculo), poder de frade'],
    ['10º', 'Poder de frade'],
    ['11º', 'Poder de frade'],
    ['12º', 'Poder de frade'],
    ['13º', 'Magias (4º círculo), poder de frade'],
    ['14º', 'Poder de frade'],
    ['15º', 'Poder de frade'],
    ['16º', 'Poder de frade'],
    ['17º', 'Magias (5º círculo), poder de frade'],
    ['18º', 'Poder de frade'],
    ['19º', 'Poder de frade'],
    ['20º', 'Poder de frade, solo santificado']
  ];
  return [
    '<h3>Tabela 1-1: O Frade</h3>',
    '<table><thead><tr><th>Nível</th><th>Habilidades de Classe</th></tr></thead><tbody>',
    ...rows.map(([n, h]) => `<tr><td>${n}</td><td>${h}</td></tr>`),
    '</tbody></table>'
  ].join('');
}

function buildClasseFradeItem() {
  const description = [
    '<p>Um tipo de sacerdote, o frade é um conjurador divino focado em suporte, cura e conhecimento. É similar ao clérigo, mas enquanto este é mais combativo, valendo-se de armas e armaduras, o frade prefere mantos esvoaçantes e ostenta poder mágico superior. Como se fosse um tipo de arcanista divino, costuma ser conhecido em alguns círculos como “mago sagrado”.</p>',
    '<p>Clérigos e frades servem aos mesmos deuses, mas agem de formas diferentes — na verdade, eles se complementam. Em vez de lutar na linha de frente, frades juntam-se aos arcanistas na retaguarda, provendo suporte, proteção, erudição e estratégia. Também são investigadores ferrenhos, valiosos decifrando escrituras e identificando maldições.</p>',
    '<p><strong>Frades Famosos:</strong> Belinda Arting, Khorr’benn An-ug’atz, Nekapeth, Nichaela, Tella Andoren.</p>',
    '<h3>Características de Classe</h3>',
    '<ul>',
    '<li><strong>Pontos de Vida:</strong> Um frade começa com 12 pontos de vida (+ Constituição) e ganha 3 PV (+ Constituição) por nível.</li>',
    '<li><strong>Pontos de Mana:</strong> 6 PM por nível (e soma sua Sabedoria no total de PM, pela habilidade <em>Magias</em>).</li>',
    '<li><strong>Perícias:</strong> Religião (Sab) e Vontade (Sab), mais 4 a sua escolha entre Adestramento (Car), Atuação (Car), Conhecimento (Int), Cura (Sab), Diplomacia (Car), Fortitude (Con), Guerra (Int), Iniciativa (Des), Intimidação (Car), Intuição (Sab), Investigação (Int), Misticismo (Int), Nobreza (Int), Ofício (Int) e Percepção (Sab).</li>',
    '<li><strong>Proficiências:</strong> Nenhuma.</li>',
    '</ul>',
    buildTabelaFradeHtml(),
    '<h3>Regras de Sacrários</h3>',
    '<p>Alguns poderes de frade são <strong>sacrários</strong> — uma área consagrada pelo poder divino. Esses poderes compartilham das seguintes regras:</p>',
    '<ul>',
    '<li>Criar um sacrário gasta uma ação padrão e 3 PM.</li>',
    '<li>Um sacrário ocupa uma esfera de 3m de raio em alcance curto.</li>',
    '<li>Um sacrário dura até o fim da cena, a menos que sua descrição diga o contrário.</li>',
    '<li>Você pode ter um número de sacrários ativos simultâneos igual à sua Sabedoria.</li>',
    '<li>Um sacrário não pode ser criado em uma área afetada por outro sacrário ou onde haja um símbolo visível de uma divindade diferente da sua.</li>',
    '<li>Para ser afetada, uma criatura precisa estar inteiramente dentro da área do sacrário.</li>',
    '</ul>',
    '<p><strong>Dom da Ressurreição e Frades:</strong> O poder concedido <em>Dom da Ressurreição</em> (<em>Tormenta20</em>, p. 133), originalmente limitado a clérigos, também pode ser escolhido por frades de Thyatis.</p>'
  ].join('');

  return makeClassEntry({
    name: 'Frade',
    pvPorNivel: 3,
    pmPorNivel: 6,
    niveis: 20,
    inicial: true,
    page: 38,
    img: ICONS.clerigo,
    tags: ['Deuses de Arton', 'JdA', 'Frade'],
    folderPath: ['Classe', 'Frade'],
    description
  });
}

function buildFradeHabilidades() {
  const fp = ['Classe', 'Frade'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Frade', 'Habilidade de Classe'];
  return [
    makePowerEntry({
      name: 'Devoto Fiel (Frade)',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 39,
      img: ICONS.devotoC,
      tags: baseTags,
      folderPath: fp,
      description: [
        '<p>Você se torna devoto de um deus maior. Veja as regras de devotos em <em>Tormenta20</em>, p. 96. Ao contrário de devotos normais, você recebe dois poderes concedidos por se tornar devoto, em vez de apenas um.</p>',
        '<p>Como alternativa, você pode cultuar o Panteão como um todo. Não recebe nenhum Poder Concedido, mas sua única obrigação e restrição é não usar armas cortantes ou perfurantes (porque derramam sangue, algo que frades do Panteão consideram proibido). Sua arma preferida é a maça e você pode canalizar energia positiva ou negativa a sua escolha (uma vez feita, essa escolha não pode ser mudada). Cultuar o Panteão conta como sua devoção. Pela regra opcional <em>Devoção Ampla</em> (p. 11), frades do Panteão recebem +2 PM por patamar.</p>',
        '<p><strong>Dom da Ressurreição:</strong> O poder concedido <em>Dom da Ressurreição</em> (<em>Tormenta20</em>, p. 133), originalmente limitado a clérigos, também pode ser escolhido por frades de Thyatis.</p>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Erudição',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'free',
      custo: 0,
      page: 39,
      img: ICONS.livro,
      tags: baseTags,
      folderPath: fp,
      description: '<p>Quando faz um teste de perícia (exceto de ataque), você pode gastar uma quantidade de PM a sua escolha (limitada pela sua Inteligência). Para cada PM que gastar, recebe +2 no teste.</p>',
      effects: [
        mkEff({
          name: 'Erudição (+2 por PM em perícia — exceto ataque)',
          img: ICONS.livro,
          origin: 'Erudição',
          disabled: true,
          description: 'Ative ao gastar PM em teste de perícia (exceto ataque). Ajuste o valor para +2 por PM gasto (limite: Inteligência).',
          changes: [['system.modificadores.pericias.geral', 2]]
        })
      ]
    }),

    makePowerEntry({
      name: 'Magias (Frade)',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 39,
      img: ICONS.magiasD,
      tags: baseTags,
      folderPath: fp,
      description: [
        '<p>Você pode lançar magias divinas de 1º círculo. A cada quatro níveis, pode lançar magias de um círculo maior (2º círculo no 5º nível, 3º círculo no 9º nível, 4º círculo no 13º nível e 5º círculo no 17º nível).</p>',
        '<p>Você começa com três magias de 1º círculo. A cada nível, aprende uma magia de qualquer círculo que possa lançar. Você pode lançar essas magias vestindo armaduras leves mas, se estiver usando armadura pesada, precisará fazer um teste de Misticismo como se fosse um conjurador arcano (veja “Armaduras e Magia Arcana”, em <em>Tormenta20</em>, p. 171).</p>',
        '<p>Seu atributo-chave para lançar magias é <strong>Sabedoria</strong> e você soma sua Sabedoria no seu total de PM. Veja o Capítulo 4 de <em>Tormenta20</em> para as regras de magia.</p>'
      ].join(''),
      effects: [
        mkEff({
          name: 'Magias (Frade): +Sab PM',
          img: ICONS.magiasD,
          origin: 'Magias (Frade)',
          disabled: false,
          description: 'Frades somam sua Sabedoria no total de Pontos de Mana.',
          changes: [['system.attributes.pm.bonus.total', '@sab']]
        })
      ]
    }),

    makePowerEntry({
      name: 'Versiculário',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 39,
      img: ICONS.grimorio,
      tags: baseTags,
      folderPath: fp,
      description: '<p>No 2º nível, você recebe um versiculário, um livro de anotações religiosas pessoais. Uma vez por dia, você pode gastar 1 hora estudando suas anotações no versiculário. Quando faz isso, escolha uma quantidade de magias igual à sua Inteligência (limitada pelo seu nível). Até o próximo dia, quando lança uma dessas magias, você recebe +1 PM para gastar em aprimoramentos. Se perder seu versiculário, você pode escrever outro com 1 semana de trabalho e o gasto de T$ 100.</p>'
    }),

    makePowerEntry({
      name: 'Dádiva da Fé',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'move',
      custo: 0,
      page: 41,
      img: ICONS.simbolo,
      tags: baseTags,
      folderPath: fp,
      description: [
        '<p>No 5º nível, você recebe <strong>Proteção Sagrada</strong> (se sua divindade canaliza energia positiva) ou <strong>Cólera Divina</strong> (se canaliza energia negativa).</p>',
        '<ul>',
        '<li><strong>Proteção Sagrada:</strong> Você pode gastar uma ação de movimento e até 2 PM por círculo de magia a que tem acesso para energizar seu símbolo sagrado até o fim da cena. Enquanto você estiver empunhando o símbolo, ele projeta uma aura com 9m de raio. Criaturas a sua escolha dentro dessa aura recebem redução de dano igual à metade do total de PM gastos.</li>',
        '<li><strong>Cólera Divina:</strong> Você pode gastar uma ação de movimento e até 2 PM por círculo de magia a que tem acesso para energizar seu símbolo sagrado até o fim da cena. Enquanto você estiver empunhando o símbolo, ele projeta uma aura com 9m de raio. Criaturas a sua escolha dentro dessa aura recebem um bônus em suas rolagens de dano igual à metade do total de PM gastos.</li>',
        '</ul>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Proteção Sagrada',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'move',
      custo: 0,
      page: 41,
      img: ICONS.auraSagrada,
      tags: [...baseTags, 'Dádiva da Fé'],
      folderPath: fp,
      requisitos: 'Dádiva da Fé (divindade que canaliza energia positiva).',
      description: '<p>Você pode gastar uma ação de movimento e até 2 PM por círculo de magia a que tem acesso para energizar seu símbolo sagrado até o fim da cena. Enquanto você estiver empunhando o símbolo, ele projeta uma aura com 9m de raio. Criaturas a sua escolha dentro dessa aura recebem redução de dano igual à metade do total de PM gastos.</p>'
    }),

    makePowerEntry({
      name: 'Cólera Divina',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'move',
      custo: 0,
      page: 41,
      img: ICONS.concedido,
      tags: [...baseTags, 'Dádiva da Fé'],
      folderPath: fp,
      requisitos: 'Dádiva da Fé (divindade que canaliza energia negativa).',
      description: '<p>Você pode gastar uma ação de movimento e até 2 PM por círculo de magia a que tem acesso para energizar seu símbolo sagrado até o fim da cena. Enquanto você estiver empunhando o símbolo, ele projeta uma aura com 9m de raio. Criaturas a sua escolha dentro dessa aura recebem um bônus em suas rolagens de dano igual à metade do total de PM gastos.</p>'
    }),

    makePowerEntry({
      name: 'Solo Santificado',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 41,
      img: ICONS.auraSagrada,
      tags: baseTags,
      folderPath: fp,
      description: '<p>No 20º nível, o raio de sua <em>Dádiva da Fé</em> muda para 30m e criaturas afetadas por ela também somam o bônus concedido pela habilidade na CD de suas próprias habilidades.</p>'
    })
  ];
}

function buildFradePoderes() {
  const fp = ['Classe', 'Frade'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Frade', 'Poder de Frade'];
  const sacrTags = [...baseTags, 'Sacrário'];
  const magTags = [...baseTags, 'Mágico'];
  const sacrMagTags = [...sacrTags, 'Mágico'];

  return [
    // Página 39
    makePowerEntry({
      name: 'Acelerar Sacrário',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'free',
      custo: 2,
      page: 39,
      img: ICONS.clerigo,
      tags: sacrTags,
      folderPath: fp,
      requisitos: '5º nível de frade.',
      description: '<p>Quando cria um sacrário, você pode gastar +2 PM para criá-lo como uma ação de movimento (em vez de uma ação padrão).</p>'
    }),

    makePowerEntry({
      name: 'Ampliar Sacrário',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 39,
      img: ICONS.clerigo,
      tags: sacrTags,
      folderPath: fp,
      requisitos: '10º nível de frade.',
      description: '<p>Você pode criar sacrários em alcance médio e eles passam a ocupar uma esfera de 6m de raio.</p>'
    }),

    makePowerEntry({
      name: 'Aumento de Atributo (Frade)',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 39,
      img: ICONS.clerigo,
      tags: baseTags,
      folderPath: fp,
      description: '<p>Você recebe +1 em um atributo. Você pode escolher este poder várias vezes, mas apenas uma vez por patamar para um mesmo atributo.</p>'
    }),

    makePowerEntry({
      name: 'Autoridade Eclesiástica',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 39,
      img: ICONS.simbolo,
      tags: baseTags,
      folderPath: fp,
      requisitos: '5º nível de frade, devoto de um deus maior.',
      description: '<p>Você possui uma posição formal em uma igreja reconhecida pelos outros membros de sua fé. Você recebe +5 em testes de Diplomacia e Intimidação ao lidar com devotos de sua divindade, além do benefício específico de sua divindade (veja <em>Autoridades Divinas</em>, pp. 22–23).</p>'
    }),

    // Página 40
    makePowerEntry({
      name: 'Bênção Fortalecedora',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.magiaProtecao,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Bênção.',
      description: '<p>Quando você lança <em>Bênção</em>, os aliados abençoados recebem uma quantidade de PV temporários igual a 5 vezes o bônus em testes de ataque fornecido pela magia. Esses PV temporários duram enquanto a magia durar.</p>'
    }),

    makePowerEntry({
      name: 'Canto Monástico',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 1,
      page: 40,
      img: ICONS.trajeSacerdote,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Treinado em Atuação.',
      description: '<p>Você pode gastar uma ação padrão e 1 PM para entoar um cântico religioso. Faça um teste de Atuação para ajudar (<em>Tormenta20</em>, p. 221). Seus aliados em alcance curto recebem um bônus igual ao bônus de ajuda em um teste de perícia feito até o fim da cena ou na CD para resistir a uma de suas habilidades usada até o fim da cena.</p>'
    }),

    makePowerEntry({
      name: 'Comunhão Vital',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'free',
      custo: 2,
      page: 40,
      img: ICONS.magiaCura,
      tags: magTags,
      folderPath: fp,
      description: '<p>Quando lança uma magia que cure uma criatura, você pode pagar +2 PM para que outra criatura em alcance curto (incluindo você mesmo) recupere uma quantidade de pontos de vida igual à metade dos PV da cura original.</p>'
    }),

    makePowerEntry({
      name: 'Copista',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.organizadorPerg,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Treinado em Ofício (escriba).',
      description: '<p>Você pode criar pergaminhos, como se tivesse o poder <em>Escrever Pergaminho</em>. Se tiver ambos, pode fabricar o dobro de pergaminhos ao mesmo tempo (pagando o custo de matéria-prima de ambos).</p>'
    }),

    makePowerEntry({
      name: 'Conhecimento Mágico (Frade)',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.magiasD,
      tags: baseTags,
      folderPath: fp,
      description: '<p>Você aprende duas magias de qualquer círculo que possa lançar. Você pode escolher este poder quantas vezes quiser.</p>'
    }),

    makePowerEntry({
      name: 'Cozinheiro da Abadia',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.racao,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Treinado em Ofício (cozinheiro).',
      description: '<p>Quando prepara um prato especial, você pode combinar os efeitos de dois pratos. Você faz apenas um teste de Ofício, mas paga o custo de ambos.</p>'
    }),

    makePowerEntry({
      name: 'Estudante Diligente',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.livro,
      tags: baseTags,
      folderPath: fp,
      description: '<p>No começo do dia você pode escolher uma perícia em que não seja treinado. Se fizer isso, até o fim do dia você sofre uma penalidade de –2 PM, mas pode fazer testes da perícia escolhida como se fosse treinado nela.</p>',
      effects: [
        mkEff({
          name: 'Estudante Diligente (–2 PM)',
          img: ICONS.livro,
          origin: 'Estudante Diligente',
          disabled: true,
          description: 'Ative enquanto usar uma perícia escolhida por Estudante Diligente até o fim do dia.',
          changes: [['system.attributes.pm.bonus.total', -2]]
        })
      ]
    }),

    makePowerEntry({
      name: 'Fé e Razão',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'free',
      custo: 0,
      page: 40,
      img: ICONS.maoDivindade,
      tags: baseTags,
      folderPath: fp,
      description: '<p>Quando usa uma habilidade de frade, você pode gastar uma quantidade de PM limitada por sua Inteligência. Se fizer isso, a CD dessa habilidade aumenta em +1 por PM gasto.</p>'
    }),

    makePowerEntry({
      name: 'Mago Branco',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.magiaCura,
      tags: baseTags,
      folderPath: fp,
      requisitos: '3º nível de frade.',
      description: '<p>Suas magias de cura de luz custam –1 PM e curam +1 PV por dado de cura.</p>'
    }),

    makePowerEntry({
      name: 'Memorizar Liturgia',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.grimorio,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Copista, 8º nível de frade.',
      description: '<p>Uma vez por dia, você pode gastar 1 hora de estudo e um número de pergaminhos que contenham magias divinas igual ou menor que sua Inteligência. Até o fim do dia, você pode lançar as magias contidas nesses pergaminhos como se as conhecesse ou, se já conhecia a magia, você soma sua Inteligência no limite de PM para lançá-la.</p>'
    }),

    makePowerEntry({
      name: 'Ofício do Mosteiro',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.ferramenta,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Treinado em Ofício (artesão).',
      description: '<p>Você pode fabricar itens de vestuário com Ofício (artesão) e pode usar essa perícia para fabricar itens com uma melhoria.</p>'
    }),

    makePowerEntry({
      name: 'Psicografia',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 40,
      img: ICONS.organizadorPerg,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Copista, 5º nível de frade.',
      description: '<p>Seus textos recebem inspiração divina. Você pode fabricar pergaminhos de qualquer magia divina (mesmo uma que não conheça) de quaisquer círculos a que tenha acesso. A CD para fabricar um desses pergaminhos aumenta em +5.</p>'
    }),

    makePowerEntry({
      name: 'Sacrário da Erudição',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 40,
      img: ICONS.livro,
      tags: sacrMagTags,
      folderPath: fp,
      description: '<p>Quando lançam magias a partir de pergaminhos, você e seus aliados dentro do sacrário recebem +1 PM para gastar em aprimoramentos (mesmo que não conheçam a magia).</p>'
    }),

    makePowerEntry({
      name: 'Sacrário da Misericórdia',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 40,
      img: ICONS.magiaCura,
      tags: sacrMagTags,
      folderPath: fp,
      requisitos: '5º nível de frade.',
      description: '<p>No início dos seus turnos, cada criatura a sua escolha dentro do sacrário recupera uma quantidade de PV igual a 5 + sua Sabedoria. Este sacrário tem duração sustentada.</p>'
    }),

    // Página 41
    makePowerEntry({
      name: 'Sacrário da Resiliência',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.magiaProtecao,
      tags: sacrMagTags,
      folderPath: fp,
      requisitos: '5º nível de frade.',
      description: '<p>Você e seus aliados dentro do sacrário recebem +2 em testes de resistência e na Defesa. Quando cria este sacrário, você pode gastar mais PM para fortalecer seu efeito; para cada 2 PM adicionais gastos, o bônus concedido pelo sacrário aumenta em +1 (bônus máximo limitado pelo círculo máximo de magias que você pode lançar).</p>',
      effects: [
        mkEff({
          name: 'Sacrário da Resiliência (+2 Def e Resistências)',
          img: ICONS.magiaProtecao,
          origin: 'Sacrário da Resiliência',
          disabled: true,
          description: 'Ative enquanto estiver dentro do Sacrário da Resiliência. Ajuste +1 para cada 2 PM adicionais gastos (máximo = círculo máximo).',
          changes: [
            ['system.attributes.defesa.outros', 2],
            ['system.modificadores.pericias.resistencia', 2]
          ]
        })
      ]
    }),

    makePowerEntry({
      name: 'Sacrário da Solenidade',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.simbolo,
      tags: sacrMagTags,
      folderPath: fp,
      description: '<p>Criaturas dentro da área ficam sob condição terrível para lançar magias e sofrem –2 na Defesa. Quando cria este sacrário você pode gastar mais PM para fortalecer seu efeito; para cada 2 PM adicionais gastos, a penalidade causada pelo sacrário aumenta em 1 (penalidade máxima limitada pelo círculo máximo de magias que você pode lançar).</p>'
    }),

    makePowerEntry({
      name: 'Sacrário da Verdade',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.magiaLuz,
      tags: sacrMagTags,
      folderPath: fp,
      description: '<p>Sempre que uma criatura na área passa em um teste de Acrobacia, Enganação, Furtividade ou Ladinagem, ou acerta um ataque contra uma criatura sob efeito de uma ou mais condições, ela sofre 2d6 pontos de dano psíquico por círculo de magia a que você tem acesso.</p>'
    }),

    makePowerEntry({
      name: 'Sacrário das Sombras',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.magiaTrevas,
      tags: sacrMagTags,
      folderPath: fp,
      description: '<p>A área do sacrário é coberta por sombras; criaturas dentro dela recebem camuflagem leve e, se forem mortos-vivos, também recebem +2 na Defesa e em testes de perícia.</p>',
      effects: [
        mkEff({
          name: 'Sacrário das Sombras (+2 Def e Perícias — morto-vivo)',
          img: ICONS.magiaTrevas,
          origin: 'Sacrário das Sombras',
          disabled: true,
          description: 'Ative apenas se a criatura for um morto-vivo dentro do Sacrário das Sombras.',
          changes: [
            ['system.attributes.defesa.outros', 2],
            ['system.modificadores.pericias.geral', 2]
          ]
        })
      ]
    }),

    makePowerEntry({
      name: 'Sacrário do Compartilhamento',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.estolaSerenidade,
      tags: sacrTags,
      folderPath: fp,
      requisitos: '7º nível de frade.',
      description: '<p>Este sacrário tem duração sustentada. Quando lança uma magia de 1º ou 2º círculo que tenha apenas você como alvo, se estiver em alcance curto deste sacrário você pode gastar 2 PM para que um aliado dentro dele receba o efeito básico dessa magia.</p>'
    }),

    makePowerEntry({
      name: 'Sacrário do Ocaso',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.caveiraMaldita,
      tags: sacrMagTags,
      folderPath: fp,
      description: '<p>Este sacrário é criado com 60 pontos de ocaso. No início de seus turnos, o sacrário perde 1d10 pontos de ocaso, e cada criatura dentro dele perde esse valor em PV. A perda de PV aumenta em +1d10 para cada círculo de magia que você possa lançar além do 1º. Quando cria o sacrário, você pode gastar mais PM para fortalecer seu efeito; para cada PM adicional gasto, o sacrário é criado com +20 pontos de ocaso. O sacrário desaparece quando seus pontos de ocaso terminam.</p>'
    }),

    makePowerEntry({
      name: 'Sermão da Celeridade',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'free',
      custo: 5,
      page: 41,
      img: ICONS.botasAladas,
      tags: magTags,
      folderPath: fp,
      requisitos: '8º nível de frade.',
      description: '<p>Uma vez por rodada, você pode gastar 5 PM para fazer um aliado em alcance curto ganhar uma ação padrão adicional no próximo turno dele. Você só pode usar esta habilidade uma vez por cena em cada aliado.</p>'
    }),

    makePowerEntry({
      name: 'Sermão da Égide',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'action',
      custo: 3,
      page: 41,
      img: ICONS.escudoLeve,
      tags: magTags,
      folderPath: fp,
      description: '<p>Você pode gastar uma ação padrão e 3 PM para orar por proteção para uma criatura em alcance curto. Até o seu próximo turno, quando essa criatura sofrer dano, ela pode gastar essa proteção para reduzir esse dano à metade.</p>'
    }),

    makePowerEntry({
      name: 'Teologia Aplicada',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'free',
      custo: 1,
      page: 41,
      img: ICONS.livro,
      tags: baseTags,
      folderPath: fp,
      description: '<p>Escolha duas perícias. Quando faz um teste de uma dessas perícias (exceto testes de ataque), você pode gastar 1 PM para rolar novamente esse teste, usando Religião. Você pode escolher este poder outras vezes para perícias diferentes.</p>'
    }),

    makePowerEntry({
      name: 'Transferir Sacrário',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'move',
      custo: 1,
      page: 41,
      img: ICONS.clerigo,
      tags: sacrTags,
      folderPath: fp,
      description: '<p>Você pode gastar uma ação de movimento e 1 PM para transferir um de seus sacrários no alcance em que você pode criá-lo para outro ponto no mesmo alcance.</p>'
    }),

    makePowerEntry({
      name: 'Zelador dos Vinhedos',
      tipo: 'classe',
      subtipo: 'frade',
      execucao: 'passive',
      custo: 0,
      page: 41,
      img: ICONS.pocao,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Treinado em Ofício (cozinheiro).',
      description: '<p>Você pode usar Ofício (cozinheiro) para preparar poções de magias que você conheça e cujo alvo seja 1 criatura. As poções tomam a forma de bebidas e seguem as regras desses itens (<em>Heróis de Arton</em>, Capítulo 3), exceto que ingeri-las é uma ação padrão. A bebida pode ser comum ou especial. No segundo caso, a CD para fabricá-la aumenta em +5 e o custo aumenta conforme a bebida especial, mas consumi-la gera ambos os efeitos (da poção e da bebida especial).</p>'
    })
  ];
}

function buildLinhagemAbencoada() {
  const fp = ['Classe', 'Arcanista (Linhagem Abençoada)'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Arcanista', 'Feiticeiro', 'Linhagem Abençoada'];
  return [
    makePowerEntry({
      name: 'Linhagem Abençoada: Básica',
      tipo: 'classe',
      subtipo: 'arcanista',
      execucao: 'passive',
      custo: 0,
      page: 33,
      img: ICONS.abencoado,
      tags: baseTags,
      folderPath: fp,
      description: '<p>Escolha um deus maior. Uma vez feita, essa escolha não pode ser mudada. Você aprende uma magia divina de 1º círculo e pode aprender magias divinas de 1º círculo como magias de feiticeiro. No 2º nível, você recebe um poder concedido do deus escolhido, aprovado pelo mestre, sem precisar ser devoto dele (mas você ainda pode ser devoto desse ou de outro deus). Feiticeiros abençoados sempre podem ser devotos do deus de sua herança de linhagem.</p>'
    }),

    makePowerEntry({
      name: 'Linhagem Abençoada: Aprimorada',
      tipo: 'classe',
      subtipo: 'arcanista',
      execucao: 'passive',
      custo: 0,
      page: 33,
      img: ICONS.abencoado,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Linhagem Abençoada: Básica.',
      description: '<p>Suas magias divinas de círculo igual ou menor que sua Sabedoria custam –1 PM e você pode aprender magias divinas de 2º e 3º círculos como magias de feiticeiro.</p>'
    }),

    makePowerEntry({
      name: 'Linhagem Abençoada: Superior',
      tipo: 'classe',
      subtipo: 'arcanista',
      execucao: 'passive',
      custo: 0,
      page: 33,
      img: ICONS.abencoado,
      tags: baseTags,
      folderPath: fp,
      requisitos: 'Linhagem Abençoada: Aprimorada.',
      description: '<p>Você recebe +1 em Sabedoria e aprende uma magia divina de cada círculo a que tenha acesso, limitado por sua Sabedoria. A cada dia, após descansar, pode trocar essas magias por outras dos mesmos círculos. Por fim, pode aprender magias divinas de 4º e 5º círculos como magias de feiticeiro.</p>',
      effects: [
        mkEff({
          name: 'Linhagem Abençoada: Superior (+1 Sab)',
          img: ICONS.abencoado,
          origin: 'Linhagem Abençoada: Superior',
          disabled: false,
          description: 'Concede +1 em Sabedoria.',
          changes: [['system.atributos.sab.bonus', 1]]
        })
      ]
    })
  ];
}

function buildSuraggelVariantes() {
  const fp = ['Racial', 'Suraggel'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Suraggel', 'Herança Planar'];
  const heranca = (name, deity, page, desc, { execucao = 'passive', custo = 0, effects = [], img = null } = {}) => {
    const icon = img ? safeIcon(img, ICONS.suraggel) : (deity ? deityIcon(deity, ICONS.suraggel) : ICONS.suraggel);
    return makePowerEntry({
      name,
      tipo: 'racial',
      subtipo: 'suraggel',
      execucao,
      custo,
      page,
      img: icon,
      tags: deity ? [...baseTags, deity] : baseTags,
      folderPath: fp,
      description: `<p>${desc}</p><p><em>Substitui a habilidade racial Luz Sagrada ou Sombra Profana do suraggel.</em></p>`,
      effects
    });
  };

  return [
    // Página 36
    heranca(
      'Herança de Al-Gazara',
      'Nimb',
      36,
      'Devido à presença do puro caos primordial de Nimb em seu sangue, você recebe +1 em um atributo aleatório.'
    ),

    heranca(
      'Herança de Arbória',
      'Allihanna',
      36,
      'Como parte do Grande Ciclo de Allihanna, você recebe a habilidade <em>Forma Selvagem</em> para uma única forma, escolhida entre Ágil, Sorrateira e Veloz. Caso adquira essa habilidade novamente, o custo dessa forma diminui em –1 PM.'
    ),

    heranca(
      'Herança de Chacina',
      'Megalokk',
      36,
      'Pela ferocidade de Megalokk, você recebe a habilidade <em>Forma Selvagem</em> para uma única forma, escolhida entre Feroz e Resistente. Caso adquira essa habilidade novamente, o custo dessa forma diminui em –1 PM.'
    ),

    heranca(
      'Herança de Deathok',
      null,
      36,
      'A mudança constante faz parte de sua alma. Você recebe +2 em duas perícias a sua escolha. A cada manhã, você pode trocar essas perícias.',
      { img: ICONS.suraggel }
    ),

    heranca(
      'Herança de Drashantyr',
      'Kallyadranoch',
      36,
      'Graças ao poder elemental dos dragões, você recebe +1 PM e redução de ácido, eletricidade, fogo, frio, luz e trevas 5.',
      {
        effects: [
          mkEff({
            name: 'Herança de Drashantyr (+1 PM e RD Elemental 5)',
            img: deityIcon('Kallyadranoch', ICONS.suraggel),
            origin: 'Herança de Drashantyr',
            disabled: false,
            description: '+1 PM e redução de ácido, eletricidade, fogo, frio, luz e trevas 5.',
            changes: [
              ['system.attributes.pm.bonus.total', 1],
              ['system.tracos.resistencias.acido.bonus', 5],
              ['system.tracos.resistencias.eletricidade.bonus', 5],
              ['system.tracos.resistencias.fogo.bonus', 5],
              ['system.tracos.resistencias.frio.bonus', 5],
              ['system.tracos.resistencias.luz.bonus', 5],
              ['system.tracos.resistencias.trevas.bonus', 5]
            ]
          })
        ]
      }
    ),

    heranca(
      'Herança de Kundali',
      null,
      36,
      'Pelo espírito protetor, mas também opressor, de Tauron, você recebe +2 na Defesa e em testes de manobras de combate.',
      {
        img: ICONS.suraggel,
        effects: [
          mkEff({
            name: 'Herança de Kundali (+2 Defesa)',
            img: ICONS.suraggel,
            origin: 'Herança de Kundali',
            disabled: false,
            description: 'Concede +2 na Defesa (e +2 em testes de manobras de combate).',
            changes: [['system.attributes.defesa.outros', 2]]
          })
        ]
      }
    ),

    heranca(
      'Herança de Magika',
      'Wynna',
      36,
      'Você aprende e pode lançar uma magia arcana de 1º círculo a sua escolha (atributo-chave Inteligência ou Carisma, a sua escolha). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.'
    ),

    heranca(
      'Herança de Nivenciuén',
      null,
      36,
      'Mesmo que o Reino de Glórienn tenha sofrido um destino terrível, a antiga soberania élfica ainda permeia seu sangue. Você recebe +2 em Misticismo e uma habilidade racial dos elfos entre <em>Graça de Glórienn</em> e <em>Sangue Mágico</em>.',
      {
        img: ICONS.suraggel,
        effects: [
          mkEff({
            name: 'Herança de Nivenciuén (+2 Misticismo)',
            img: ICONS.suraggel,
            origin: 'Herança de Nivenciuén',
            disabled: false,
            description: 'Concede +2 em Misticismo.',
            changes: [['system.pericias.mist.outros', 2]]
          })
        ]
      }
    ),

    heranca(
      'Herança de Odisseia',
      'Valkaria',
      36,
      'Sua alma tocada por Valkaria está sempre preparada para problemas! Você recebe +2 em Iniciativa e Percepção, e sua capacidade de carga aumenta em 2 espaços.',
      {
        effects: [
          mkEff({
            name: 'Herança de Odisseia (+2 Inic/Perc, +2 Carga)',
            img: deityIcon('Valkaria', ICONS.suraggel),
            origin: 'Herança de Odisseia',
            disabled: false,
            description: '+2 em Iniciativa e Percepção, e +2 espaços na capacidade de carga.',
            changes: [
              ['system.pericias.inic.outros', 2],
              ['system.pericias.perc.outros', 2],
              ['system.attributes.carga.bonus', 2]
            ]
          })
        ]
      }
    ),

    heranca(
      'Herança de Ordine',
      'Khalmyr',
      36,
      'As forças da lei e ordem de Khalmyr afetam suas ações. Você recebe +2 em Intuição, em Investigação e em testes sem rolagens de dados (ao escolher 0, 10 ou 20).',
      {
        effects: [
          mkEff({
            name: 'Herança de Ordine (+2 Intuição e Investigação)',
            img: deityIcon('Khalmyr', ICONS.suraggel),
            origin: 'Herança de Ordine',
            disabled: false,
            description: '+2 em Intuição e Investigação (também +2 ao escolher 0, 10 ou 20).',
            changes: [
              ['system.pericias.intu.outros', 2],
              ['system.pericias.inve.outros', 2]
            ]
          })
        ]
      }
    ),

    heranca(
      'Herança de Pelágia',
      'Oceano',
      36,
      'Mesmo nas situações mais desesperadoras, seu espírito se mantém plácido e imperturbável como o próprio Oceano. Escolha três perícias. Com elas, você pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.',
      { execucao: 'free', custo: 1 }
    ),

    heranca(
      'Herança de Pyra',
      'Thyatis',
      36,
      'Em algum lugar dentro de você, sempre existe uma segunda chance. Quando faz um teste de resistência ou um teste de atributo para remover uma condição, você pode gastar 2 PM para rolá-lo novamente.',
      { execucao: 'reaction', custo: 2 }
    ),

    heranca(
      'Herança de Ramknal',
      'Hyninn',
      36,
      'Escolha duas perícias entre Acrobacia, Enganação, Furtividade, Jogatina e Ladinagem. Quando faz um teste da perícia escolhida, você pode gastar 2 PM para receber +5 nesse teste.',
      { execucao: 'free', custo: 2 }
    ),

    // Página 37
    heranca(
      'Herança de Serena',
      'Marah',
      37,
      'Pela proteção de Marah, você recebe +2 na Defesa e em testes de resistência contra oponentes aos quais não tenha causado dano, perda de PV ou condições (exceto enfeitiçado, fascinado e pasmo) nessa cena.',
      {
        effects: [
          mkEff({
            name: 'Herança de Serena (+2 Def e Resistências — condicional)',
            img: deityIcon('Marah', ICONS.suraggel),
            origin: 'Herança de Serena',
            disabled: true,
            description: 'Ative contra oponentes aos quais não causou dano, perda de PV ou condições (exceto enfeitiçado, fascinado e pasmo) na cena.',
            changes: [
              ['system.attributes.defesa.outros', 2],
              ['system.modificadores.pericias.resistencia', 2]
            ]
          })
        ]
      }
    ),

    heranca(
      'Herança de Skerry',
      null,
      37,
      'Você carrega a força de criatividade. Quando faz um teste de Ofício, pode gastar 1 PM para ser treinado na perícia em questão ou para rolar dois dados e usar o melhor resultado.',
      { execucao: 'free', custo: 1, img: ICONS.suraggel }
    ),

    heranca(
      'Herança de Solaris',
      'Azgher',
      37,
      'Pelo poder de Azgher, durante o dia você recebe +1 em todos os testes de perícia. Se estiver diretamente sob a luz do sol, esse bônus aumenta para +2.',
      {
        effects: [
          mkEff({
            name: 'Herança de Solaris (+1 Perícias — dia / +2 sol direto)',
            img: deityIcon('Azgher', ICONS.suraggel),
            origin: 'Herança de Solaris',
            disabled: true,
            description: 'Ative durante o dia (+1 em todas as perícias). Ajuste para +2 diretamente sob a luz do sol.',
            changes: [['system.modificadores.pericias.geral', 1]]
          })
        ]
      }
    ),

    heranca(
      'Herança de Sombria',
      'Tenebra',
      37,
      'Pelo poder de Tenebra, durante a noite você recebe +1 em todos os testes de perícia. Se estiver num local sem nenhuma iluminação artificial (como tochas ou magia), esse bônus aumenta para +2.',
      {
        effects: [
          mkEff({
            name: 'Herança de Sombria (+1 Perícias — noite / +2 sem luz)',
            img: deityIcon('Tenebra', ICONS.suraggel),
            origin: 'Herança de Sombria',
            disabled: true,
            description: 'Ative durante a noite (+1 em todas as perícias). Ajuste para +2 sem iluminação artificial.',
            changes: [['system.modificadores.pericias.geral', 1]]
          })
        ]
      }
    ),

    heranca(
      'Herança de Sora',
      'Lin-Wu',
      37,
      'Os honrados espíritos ancestrais de Lin-Wu abençoam sua perseverança. Você recebe +2 em Nobreza, Vontade e em testes de perícia estendidos (incluindo contra perigos complexos).',
      {
        effects: [
          mkEff({
            name: 'Herança de Sora (+2 Nobreza e Vontade)',
            img: deityIcon('Lin-Wu', ICONS.suraggel),
            origin: 'Herança de Sora',
            disabled: false,
            description: '+2 em Nobreza e Vontade (também +2 em testes de perícia estendidos e contra perigos complexos).',
            changes: [
              ['system.pericias.nobr.outros', 2],
              ['system.pericias.vont.outros', 2]
            ]
          })
        ]
      }
    ),

    heranca(
      'Herança de Terápolis',
      'Tanna-Toh',
      37,
      'Você recebe +2 em Intuição e Vontade, e pode fazer testes dessas perícias contra ilusões automaticamente, sem precisar interagir com elas.',
      {
        effects: [
          mkEff({
            name: 'Herança de Terápolis (+2 Intuição e Vontade)',
            img: deityIcon('Tanna-Toh', ICONS.suraggel),
            origin: 'Herança de Terápolis',
            disabled: false,
            description: '+2 em Intuição e Vontade (testes automáticos contra ilusões).',
            changes: [
              ['system.pericias.intu.outros', 2],
              ['system.pericias.vont.outros', 2]
            ]
          })
        ]
      }
    ),

    heranca(
      'Herança de Venomia',
      'Sszzaas',
      37,
      'Ser escorregadio como Sszzaas faz parte de sua natureza, mesmo que você não goste disso. Você recebe +2 em Enganação e em testes para evitar manobras de combate e efeitos de movimento.',
      {
        effects: [
          mkEff({
            name: 'Herança de Venomia (+2 Enganação)',
            img: deityIcon('Sszzaas', ICONS.suraggel),
            origin: 'Herança de Venomia',
            disabled: false,
            description: '+2 em Enganação (e +2 para evitar manobras de combate e efeitos de movimento).',
            changes: [['system.pericias.enga.outros', 2]]
          })
        ]
      }
    ),

    heranca(
      'Herança de Vitalia',
      'Lena',
      37,
      'A força da vida corre intensa em seu sangue. Você recebe +5 PV por patamar e sua recuperação de pontos de vida com descanso aumenta em uma categoria.',
      {
        effects: [
          mkEff({
            name: 'Herança de Vitalia (+5 PV por patamar)',
            img: deityIcon('Lena', ICONS.suraggel),
            origin: 'Herança de Vitalia',
            disabled: false,
            description: 'Base Iniciante (+5 PV). Ajuste conforme o patamar (+10 Veterano, +15 Campeão, +20 Lenda).',
            changes: [['system.attributes.pv.bonus.total', 5]]
          })
        ]
      }
    ),

    heranca(
      'Herança de Werra',
      'Arsenal',
      37,
      'Você possui um conhecimento intuitivo para armas. Você recebe +1 em testes de ataque com armas e proficiência com armas marciais ou com duas armas exóticas.',
      {
        effects: [
          mkEff({
            name: 'Herança de Werra (+1 Ataque)',
            img: deityIcon('Arsenal', ICONS.suraggel),
            origin: 'Herança de Werra',
            disabled: false,
            description: 'Concede +1 em testes de ataque com armas.',
            changes: [['system.modificadores.ataque.geral', 1]]
          })
        ]
      }
    )
  ];
}

function buildAutoridadesDivinas() {
  const fp = ['Geral', 'Geral', 'Autoridades Divinas'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Autoridade Divina', 'Autoridade Eclesiástica'];
  const aut = (deity, page, desc, { effects = [] } = {}) => {
    const icon = deityIcon(deity, ICONS.simbolo);
    return makePowerEntry({
      name: `Autoridade Eclesiástica: ${deity}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page,
      img: icon,
      tags: [...baseTags, deity],
      folderPath: fp,
      requisitos: `5º nível de clérigo ou frade, devoto de ${deity}.`,
      description: `<p>Você possui uma posição formal e reconhecida na igreja de ${deity} e recebe +5 em testes de Diplomacia e Intimidação ao lidar com devotos de sua divindade.</p><p>${desc}</p>`,
      effects
    });
  };

  return [
    // Página 22
    aut(
      'Aharadak',
      22,
      'Você aprende e pode lançar <em>Sussurros Insanos</em> (<em>Tormenta20</em>, p. 207) como uma magia divina. Além disso, se estiver em um templo de Aharadak, ou com pelo menos 5 outros devotos do Deus da Tormenta, pode gastar 1 hora para executar um ritual que o aproxima da Anticriação. Se fizer isso, você recebe um embrião rubro, uma larva que se aloja em seu corpo e ocupa 1 espaço. Até o fim da aventura, ou até executar esse ritual novamente, você pode despertar essa larva para receber 1 poder da Tormenta a sua escolha, cujos pré-requisitos cumpra, até o fim da cena. Ao fim da cena, a larva se desaloja e cai no chão como uma pequena poça de visco rubro.'
    ),

    aut(
      'Allihanna',
      22,
      'Você recebe +5 em Adestramento e Cavalgar, e pode usar essas perícias com animais mesmo sem ser treinado. Além disso, quando descansa em terreno natural, recebe uma bênção dos espíritos locais. Para cada patamar, você recebe 1d4 de auxílio que pode ser adicionado como um bônus em um teste de perícia feito até o fim do dia.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Allihanna (+5 Ades/Cava)',
            img: deityIcon('Allihanna'),
            origin: 'Autoridade Eclesiástica: Allihanna',
            disabled: false,
            description: '+5 em Adestramento e Cavalgar.',
            changes: [
              ['system.pericias.ades.outros', 5],
              ['system.pericias.cava.outros', 5]
            ]
          })
        ]
      }
    ),

    aut(
      'Arsenal',
      22,
      'Quando visita um templo do Deus da Guerra, você pode orar para que ele abençoe seu… arsenal. Escolha uma arma, armadura ou escudo; o item recebe uma melhoria a sua escolha (exceto material especial) cujos pré-requisitos ele cumpra. Essa melhoria não conta no limite de melhorias do item. Se tiver o poder <em>Conjurar Arma</em>, você pode aplicar esse benefício às armas ou munições conjuradas com ele. Esses efeitos duram até o fim da aventura ou até você orar por outra melhoria. <em>(Habilidade mágica.)</em>'
    ),

    aut(
      'Azgher',
      22,
      'Você recebe +5 em Sobrevivência. Além disso, uma vez por aventura, se visitar um templo de Azgher, você pode medir o peso de sua alma. Faça um teste de Religião com CD definida pelo mestre: 15 se você seguiu os preceitos de Azgher à risca durante o último mês; 20 se seguiu-os, mas não perfeitamente; 25 se quebrou suas Obrigações &amp; Restrições. Você recebe 1 TO por patamar para cada ponto do resultado acima da CD.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Azgher (+5 Sobrevivência)',
            img: deityIcon('Azgher'),
            origin: 'Autoridade Eclesiástica: Azgher',
            disabled: false,
            description: '+5 em Sobrevivência.',
            changes: [['system.pericias.sobr.outros', 5]]
          })
        ]
      }
    ),

    aut(
      'Hyninn',
      22,
      'Quando chega a uma comunidade, você pode fazer um teste de Sabedoria (CD 10). Se passar, faz contato com ladrões locais; até partir desse lugar, você recebe +5 em testes de Diplomacia para barganha e de Investigação para interrogar. Além disso, uma vez durante sua estadia pode ganhar a ajuda de um parceiro veterano de um tipo a sua escolha entre ajudante (Enganação, Furtividade e Ladinagem), assassino, fortão, perseguidor ou vigilante, que não conta em seu limite de parceiros.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Hyninn (+5 Dipl/Inve — contato)',
            img: deityIcon('Hyninn'),
            origin: 'Autoridade Eclesiástica: Hyninn',
            disabled: true,
            description: 'Ative após fazer contato com ladrões locais (Diplomacia para barganha e Investigação para interrogar).',
            changes: [
              ['system.pericias.dipl.outros', 5],
              ['system.pericias.inve.outros', 5]
            ]
          })
        ]
      }
    ),

    aut(
      'Kallyadranoch',
      22,
      'Você recebe +5 em Intimidação. Além disso, se visitar um templo de Kallyadranoch, você recebe uma fração da energia dominante do Deus dos Dragões. Durante uma cena a sua escolha, sempre que aplicar uma condição de medo em um ou mais inimigos, você recupera 1d4 PM.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Kallyadranoch (+5 Intimidação)',
            img: deityIcon('Kallyadranoch'),
            origin: 'Autoridade Eclesiástica: Kallyadranoch',
            disabled: false,
            description: '+5 em Intimidação.',
            changes: [['system.pericias.inti.outros', 5]]
          })
        ]
      }
    ),

    aut(
      'Khalmyr',
      22,
      'Você recebe +5 em testes de Diplomacia e Intimidação com agentes da lei (cavaleiros, paladinos, guardas e outros, a critério do mestre). Além disso, uma vez por aventura, se estiver em um templo de Khalmyr, você pode solicitar uma escolta: até dois parceiros iniciantes, cada um de um tipo a sua escolha entre combatente, guardião ou médico. Eles o acompanham até o fim da aventura.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Khalmyr (+5 Dipl/Inti — lei)',
            img: deityIcon('Khalmyr'),
            origin: 'Autoridade Eclesiástica: Khalmyr',
            disabled: true,
            description: 'Ative ao lidar com agentes da lei.',
            changes: [
              ['system.pericias.dipl.outros', 5],
              ['system.pericias.inti.outros', 5]
            ]
          })
        ]
      }
    ),

    aut(
      'Lena',
      22,
      'Você recebe o poder <em>Aparência Inofensiva</em> (se já possuí-lo, a CD para resistir a ele aumenta em +2). Além disso, quando passa um dia descansando em um templo da Deusa da Vida, recebe +1 em testes de resistência e +1 PV por nível até o fim da aventura. A seu critério, aliados que façam o mesmo podem receber esses benefícios.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Lena (+1 Res, +1 PV/nível)',
            img: deityIcon('Lena'),
            origin: 'Autoridade Eclesiástica: Lena',
            disabled: true,
            description: 'Ative após descansar 1 dia em um templo de Lena (até o fim da aventura).',
            changes: [
              ['system.modificadores.pericias.resistencia', 1],
              ['system.attributes.pv.bonus.total', '@nivel']
            ]
          })
        ]
      }
    ),

    aut(
      'Lin-Wu',
      22,
      'Você recebe +2 em testes de perícia e na CD de suas habilidades contra criaturas treinadas em ao menos uma perícia desonrada (Enganação, Furtividade e Ladinagem) ou que possuam a habilidade <em>Ataque Furtivo</em>.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Lin-Wu (+2 vs. desonrados)',
            img: deityIcon('Lin-Wu'),
            origin: 'Autoridade Eclesiástica: Lin-Wu',
            disabled: true,
            description: 'Ative contra criaturas treinadas em perícia desonrada ou com Ataque Furtivo.',
            changes: [['system.modificadores.pericias.geral', 2]]
          })
        ]
      }
    ),

    // Página 23
    aut(
      'Marah',
      23,
      'Você é um conduíte para a beleza de Marah e recebe +1 em Carisma. Além disso, quando usa uma habilidade que cause uma condição entre enfeitiçado, fascinado ou pasmo, pode gastar 2 PM para fazer com que as criaturas afetadas rolem dois dados para seus testes de resistência e usem o pior resultado.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Marah (+1 Car)',
            img: deityIcon('Marah'),
            origin: 'Autoridade Eclesiástica: Marah',
            disabled: false,
            description: 'Concede +1 em Carisma.',
            changes: [['system.atributos.car.bonus', 1]]
          })
        ]
      }
    ),

    aut(
      'Megalokk',
      23,
      'Você tem autoridade até mesmo sobre monstros irracionais. A atitude de qualquer monstro com Int –3 ou menor em relação a você aumenta em uma categoria. Se mesmo assim o monstro atacá-lo, você recebe +1 em testes de ataque e rolagens de dano contra ele.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Megalokk (+1 Atq/Dano vs. monstro)',
            img: deityIcon('Megalokk'),
            origin: 'Autoridade Eclesiástica: Megalokk',
            disabled: true,
            description: 'Ative contra monstro com Int –3 ou menor que o atacou.',
            changes: [
              ['system.modificadores.ataque.geral', 1],
              ['system.modificadores.dano.geral', 1]
            ]
          })
        ]
      }
    ),

    aut(
      'Nimb',
      23,
      'Essa conversa de autoridade não tem muito a ver com Nimb. Você está fora! Uma vez por dia, você pode conferir o status de autoridade de Nimb a outra criatura em alcance curto, que não seja devota do Deus do Caos. A vítima faz um teste de Vontade (CD Sab). Se ela passar, você fica confuso. Contudo, se ela falhar, fica sob efeito das Obrigações &amp; Restrições de Nimb. Além disso, devotos do Deus do Caos procuram a vítima instintivamente, pedindo conselhos, infernizando sua vida e criando caos generalizado. Esse efeito dura um dia e, durante esse tempo, você fica livre das Obrigações &amp; Restrições de Nimb. Conveniente, não?'
    ),

    aut(
      'Oceano',
      23,
      'Você tem autoridade sobre as águas. Seu deslocamento nadando é dobrado. Além disso, uma vez por dia, se estiver em uma extensão de água natural, como um mar, lago ou rio, pode gastar 1 PM para convocar um animal anfíbio ou aquático, um parceiro iniciante a sua escolha entre combatente, fortão ou guardião, que não conta no seu limite de parceiros. O animal o acompanha até o fim do dia.'
    ),

    aut(
      'Sszzaas',
      23,
      'Você pode conduzir uma cerimônia especial com devotos do Deus da Traição. Você precisa de no mínimo 3 outros devotos para essa cerimônia, ela dura 1 hora e precisa ser realizada num local totalmente escondido (envolve cânticos profanos e exaltações a Sszzaas). Se fizer isso, para cada outro devoto na cerimônia seu total de PM aumenta em +1 até o fim da aventura e você recebe +1 em Enganação (ambos limitados pelo seu nível). O bônus em Enganação dura indefinidamente, mas diminui em 1 sempre que você fizer um teste dessa perícia.'
    ),

    aut(
      'Tanna-Toh',
      23,
      'Você recebe +5 em Conhecimento e em testes de perícia para identificar criatura, item e magia (veja Misticismo em <em>Tormenta20</em>, p. 121). Além disso, se visitar um templo da Deusa do Conhecimento, tem acesso a todo o conteúdo de sua biblioteca. Escolha uma perícia em que não seja treinado. Até o fim da aventura, ou até usar esse benefício novamente, você recebe os benefícios de ser treinado na perícia escolhida.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Tanna-Toh (+5 Conhecimento)',
            img: deityIcon('Tanna-Toh'),
            origin: 'Autoridade Eclesiástica: Tanna-Toh',
            disabled: false,
            description: '+5 em Conhecimento (e +5 para identificar criatura, item e magia).',
            changes: [['system.pericias.conh.outros', 5]]
          })
        ]
      }
    ),

    aut(
      'Tenebra',
      23,
      'Se estiver em um templo de Tenebra à noite, você pode conduzir uma cerimônia especial: <em>Súplica à Deusa das Trevas</em>. Isso é uma Missa (veja <em>Tormenta20</em>, p. 57), mas seus efeitos duram uma semana. Os participantes recebem redução de luz e fogo 5 e seus efeitos de trevas causam um dado extra de dano. À noite, esses benefícios são dobrados.'
    ),

    aut(
      'Thwor',
      23,
      'Você recebe +5 em qualquer teste de perícias baseadas em Carisma feito para convencer alguém a ajudar a causa duyshidakk (o mestre tem a palavra final sobre as situações em que esse bônus se aplica). Além disso, se visitar um templo de Thwor ou um local qualquer em que haja um diagrama do Akzath como parte da arquitetura, você e quaisquer aliados a sua escolha podem escolher se colocar mais próximos a um lado do Akzath. Escolha entre +10 PV e +1 em testes de perícias, exceto ataques (Vida, Início, Continuidade…) ou +1 em testes de ataque e rolagens de dano (Morte, Fim, Mudança…). Esse benefício dura até o fim da aventura, ou até ser trocado.',
      {
        effects: [
          mkEff({
            name: 'Akzath — Vida (+10 PV, +1 Perícias)',
            img: deityIcon('Thwor'),
            origin: 'Autoridade Eclesiástica: Thwor',
            disabled: true,
            description: 'Ative ao escolher o lado Vida/Início/Continuidade do Akzath (até o fim da aventura).',
            changes: [
              ['system.attributes.pv.bonus.total', 10],
              ['system.modificadores.pericias.geral', 1]
            ]
          }),
          mkEff({
            name: 'Akzath — Morte (+1 Ataque e Dano)',
            img: deityIcon('Thwor'),
            origin: 'Autoridade Eclesiástica: Thwor',
            disabled: true,
            description: 'Ative ao escolher o lado Morte/Fim/Mudança do Akzath (até o fim da aventura).',
            changes: [
              ['system.modificadores.ataque.geral', 1],
              ['system.modificadores.dano.geral', 1]
            ]
          })
        ]
      }
    ),

    aut(
      'Thyatis',
      23,
      'Você recebe um ícone da fênix, um item esotérico especial que reduz o custo de magias de adivinhação e de fogo em –1 PM (cumulativo com outras reduções) e que conta como um símbolo sagrado de Thyatis. Se perder esse ícone, você pode receber outro visitando um templo do Deus da Ressurreição e da Profecia e fazendo uma doação de T$ 100.'
    ),

    aut(
      'Valkaria',
      23,
      'Você pode permanecer por uma aventura inteira em um mesmo local, desde que haja um templo de Valkaria a no máximo um dia de distância. Além disso, ao visitar um templo de Valkaria, pode decretar que está em uma “demanda”, uma missão envolvendo viagens com um objetivo definido, como recuperar um tesouro ou capturar um vilão. Em uma demanda, você recebe +1 PV por nível e dormir ao relento conta como uma condição de descanso confortável para você, mas dormir sob um teto conta como condição ruim. Esse efeito dura até que a demanda seja cumprida. Se você abandonar a demanda, fica alquebrado até fazer uma penitência.',
      {
        effects: [
          mkEff({
            name: 'Autoridade Eclesiástica: Valkaria (+1 PV/nível — demanda)',
            img: deityIcon('Valkaria'),
            origin: 'Autoridade Eclesiástica: Valkaria',
            disabled: true,
            description: 'Ative enquanto estiver em uma demanda decretada em templo de Valkaria.',
            changes: [['system.attributes.pv.bonus.total', '@nivel']]
          })
        ]
      }
    ),

    aut(
      'Wynna',
      23,
      'Você paga metade do preço por pergaminhos, poções e serviços em templos de Wynna. Além disso, se passar um dia meditando em um templo da Deusa da Magia, recebe uma fração de seu conhecimento místico. Escolha uma magia que você não conheça, arcana ou divina, de até 2º círculo. Até o fim da aventura, ou até usar esse benefício novamente, você pode lançar essa magia pagando seu custo normal.'
    )
  ];
}

function buildDadivasDeusesMenores() {
  const fp = ['Geral', 'Geral', 'Dádivas de Deuses Menores'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Deus Menor', 'Dádiva Divina'];
  const dadiva = (name, page, desc, { requisitos = '', execucao = 'passive', custo = 0, img = null, effects = [], tags = [] } = {}) => {
    const icon = safeIcon(img, ICONS.concedido);
    return makePowerEntry({
      name,
      tipo: 'geral',
      subtipo: 'geral',
      execucao,
      custo,
      page,
      img: icon,
      tags: [...baseTags, ...tags],
      folderPath: fp,
      requisitos,
      description: `<p>${desc}</p>`,
      effects
    });
  };

  return [
    // Página 234
    dadiva(
      'Ampliar Conhecimento',
      234,
      'Você se torna treinado em até três perícias associadas ao seu conceito (aprovadas pelo mestre).',
      { requisitos: 'Conceito vivo.', img: ICONS.livro }
    ),

    dadiva(
      'Aprimoramento Divino',
      234,
      'Você recebe +1 em um atributo.',
      { requisitos: 'Status divino 2.', img: ICONS.coroa }
    ),

    dadiva(
      'Aptidão Divina',
      234,
      'Você recebe +5 em uma perícia relacionada ao seu conceito, exceto Luta ou Pontaria. Você pode escolher esta dádiva outras vezes para perícias diferentes.',
      { requisitos: 'Entidade primordial, Dragão-Real ou mortal ascendido.', img: ICONS.destino }
    ),

    // Página 235
    dadiva(
      'Clero',
      235,
      'Você passa a ser acompanhado por um sacerdote de sua fé. Ele é um parceiro iniciante de um tipo a sua escolha entre adepto, magivocador ou médico, que fornece +2 em Religião e em uma segunda perícia relacionada ao seu conceito (exceto Luta ou Pontaria). Quando você alcança status divino 3, esse sacerdote se torna veterano e, quando alcança status divino 5, ele se torna mestre. Caso o sacerdote morra, você pode treinar outro com uma semana de trabalho.',
      { requisitos: 'Paróquia.', img: ICONS.trajeSacerdote }
    ),

    dadiva(
      'Defesa Divina',
      235,
      'Você recebe +2 na Defesa.',
      {
        img: ICONS.armaduraLuz,
        effects: [
          mkEff({
            name: 'Defesa Divina (+2 Defesa)',
            img: ICONS.armaduraLuz,
            origin: 'Defesa Divina',
            disabled: false,
            description: 'Concede +2 na Defesa.',
            changes: [['system.attributes.defesa.outros', 2]]
          })
        ]
      }
    ),

    dadiva(
      'Essência Divina',
      235,
      'Você recebe +1 PM por status divino.',
      {
        img: ICONS.essencia,
        effects: [
          mkEff({
            name: 'Essência Divina (+1 PM por status divino)',
            img: ICONS.essencia,
            origin: 'Essência Divina',
            disabled: false,
            description: 'Base status divino 1 (+1 PM). Ajuste o valor conforme seu status divino (1 a 5).',
            changes: [['system.attributes.pm.bonus.total', 1]]
          })
        ]
      }
    ),

    dadiva(
      'Imortal',
      235,
      'Você se torna imune a efeitos de cansaço, metabólicos e de veneno. Além disso, não tem longevidade máxima: pode viver para sempre, morrendo apenas de causas violentas ou por razões excepcionais (como escolher deixar de viver).',
      { requisitos: 'Semi-Imortal.', img: ICONS.auraSagrada }
    ),

    dadiva(
      'Intuição Divina',
      235,
      'Você soma seu status divino em Intuição. Além disso, quando fica surpreendido, você pode fazer um teste de Intuição para pressentimento (<em>Tormenta20</em>, p. 120). Se passar, ignora essa condição.',
      {
        img: ICONS.bolaCristal,
        effects: [
          mkEff({
            name: 'Intuição Divina (+status em Intuição)',
            img: ICONS.bolaCristal,
            origin: 'Intuição Divina',
            disabled: false,
            description: 'Base status divino 1 (+1 Intuição). Ajuste o valor conforme seu status divino (1 a 5).',
            changes: [['system.pericias.intu.outros', 1]]
          })
        ]
      }
    ),

    dadiva(
      'Manifestação Divina',
      235,
      'Você é capaz de manifestar sua divindade na forma de ajuda a seus fiéis. Você pode gastar 1 PM e uma ação de movimento para conceder a uma criatura +5 em um teste de perícia, ou +1 em todos os testes de uma perícia durante uma cena. Também pode encantar um item para que forneça +1 em determinados testes durante uma cena. Além disso, pode executar pequenas manifestações de poder divino relacionadas ao seu conceito, como intensificar o sabor de uma bebida, mover objetos próximos ou embelezar uma canção. O mestre define exatamente o que você pode fazer, mas em geral esses pequenos efeitos sem custo são narrativos. Em todos os casos, a manifestação deve estar relacionada a suas crenças e objetivos divinos. <em>(Habilidade mágica; pode ser concedida ao usuário se o deus menor for um item desperto.)</em>',
      { execucao: 'move', custo: 1, img: ICONS.maoDivindade, tags: ['Mágico', 'Item Desperto'] }
    ),

    // Página 236
    dadiva(
      'Milagre',
      236,
      'Você aprende e pode lançar uma magia divina de 1º círculo (atributo-chave Sabedoria). Você pode escolher esta dádiva outras vezes. Se fizer isso, a nova magia pode ser de um círculo igual ao número de Milagres que possui (limitado por seu status divino). Além disso, você pode cumprir pré-requisitos de círculo igual ao número de Milagres que possui (limitado por seu status divino). <em>(Pode ser concedida ao usuário se o deus menor for um item desperto.)</em>',
      { img: ICONS.magiasD, tags: ['Mágico', 'Item Desperto'] }
    ),

    dadiva(
      'Paladino Único',
      236,
      'Você passa a ser acompanhado pelo paladino único de sua fé. Ele é um parceiro iniciante (veja abaixo). Quando você alcança status divino 4, seu paladino se torna veterano e, quando alcança status divino 5, ele se torna mestre. Caso o paladino morra, você pode sagrar outro com uma semana de oração. Você não pode escolher esta dádiva se você ou outro membro do grupo for o paladino único.</p><p><strong>Parceiro Paladino Único:</strong> <em>Iniciante:</em> +2 em testes de ataque e na Defesa. <em>Veterano:</em> você pode usar <em>Golpe Divino</em>* como um paladino de nível igual ao seu. <em>Mestre:</em> muda para +3 em testes de ataque e na Defesa, e você pode usar <em>Cura Pelas Mãos</em>* como um paladino de nível igual ao seu. <em>(*Se já tiver alguma dessas habilidades, em vez disso seu custo diminui em –1 PM.)</em>',
      { requisitos: 'Aceitar paladinos entre seus devotos.', img: ICONS.paladino }
    ),

    dadiva(
      'Paróquia',
      236,
      'Você passa a ser acompanhado por um grupo de devotos fervorosos que o auxiliam em tarefas cotidianas. Sua condição de descanso é uma categoria acima do padrão pelos cuidados que eles prestam e eles podem executar pequenas tarefas, como entregar mensagens e comprar itens. Quando você alcança status divino 2, seus devotos se tornam veteranos e, quando alcança status divino 3, eles se tornam mestres. Se os devotos morrerem, você pode conclamar outros com uma semana de pregação.</p><p><strong>Capangas — Devotos Fervorosos:</strong> <em>Iniciante:</em> 6 devotos (deslocamento 9m, Defesa 10 + Sab, 1 PV, dano 1d6+1 perfuração cada). <em>Veterano:</em> 7 devotos. <em>Mestre:</em> 9 devotos e dano 1d8+1. Ação completa para posicionar em alcance curto; ação de movimento para mover; ação padrão para dano automático a adjacentes. Falham automaticamente em testes opostos.',
      { img: ICONS.mantoEclesiastico }
    ),

    dadiva(
      'Presença Divina',
      236,
      'Você emana uma aura que impressiona aqueles que possuem alguma conexão com os deuses. Você recebe +5 em Diplomacia e Intimidação contra pessoas treinadas em Religião ou devotos de qualquer deus. No início de cada cena, você pode gastar 1 PM para fazer um teste de uma dessas perícias com essas pessoas. <em>(Pode ser concedida ao usuário se o deus menor for um item desperto.)</em>',
      {
        img: ICONS.auraSagrada,
        tags: ['Item Desperto'],
        effects: [
          mkEff({
            name: 'Presença Divina (+5 Dipl/Inti vs. religiosos)',
            img: ICONS.auraSagrada,
            origin: 'Presença Divina',
            disabled: true,
            description: 'Ative contra pessoas treinadas em Religião ou devotos de qualquer deus.',
            changes: [
              ['system.pericias.dipl.outros', 5],
              ['system.pericias.inti.outros', 5]
            ]
          })
        ]
      }
    ),

    dadiva(
      'Resiliência Divina',
      236,
      'Você recebe +2 em testes de resistência.',
      {
        img: ICONS.magiaProtecao,
        effects: [
          mkEff({
            name: 'Resiliência Divina (+2 Resistências)',
            img: ICONS.magiaProtecao,
            origin: 'Resiliência Divina',
            disabled: false,
            description: 'Concede +2 em testes de resistência.',
            changes: [['system.modificadores.pericias.resistencia', 2]]
          })
        ]
      }
    ),

    dadiva(
      'Semi-imortal',
      236,
      'Você recebe um bônus igual ao seu status divino em testes de resistência contra efeitos de cansaço, metabólicos e de veneno.',
      { requisitos: 'Entidade primordial, Dragão-Real ou mortal ascendido.', img: ICONS.amuleto }
    ),

    dadiva(
      'Vigor Divino',
      236,
      'Você recebe +10 PV por status divino.',
      {
        img: ICONS.curaPelasMaos,
        effects: [
          mkEff({
            name: 'Vigor Divino (+10 PV por status divino)',
            img: ICONS.curaPelasMaos,
            origin: 'Vigor Divino',
            disabled: false,
            description: 'Base status divino 1 (+10 PV). Ajuste o valor conforme seu status divino (1 a 5).',
            changes: [['system.attributes.pv.bonus.total', 10]]
          })
        ]
      }
    )
  ];
}

function buildClasseFrade() {
  return [
    buildClasseFradeItem(),
    ...buildFradeHabilidades(),
    ...buildFradePoderes(),
    ...buildLinhagemAbencoada(),
    ...buildSuraggelVariantes(),
    ...buildAutoridadesDivinas(),
    ...buildDadivasDeusesMenores()
  ];
}

module.exports = buildClasseFrade;
