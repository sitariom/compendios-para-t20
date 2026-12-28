#!/usr/bin/env node
/**
 * Distinções (Parte 2 de 2) declarativas v3.3.3 — PUB-DEUSES-DE-ARTON
 * Tormenta 20 — Deuses de Arton (JdA)
 * Capítulo 2: Distinções (PDF pp. 110–143; livro pp. 108–141)
 *
 * Cobre as últimas 11 Distinções (11 Distinções + 11 Marcas + 58 poderes = 80 itens):
 *  1. Mestre de Armearia (pp. 108–111) — 5 poderes + quadro Inovações
 *  2. Numeromante (pp. 112–114) — 5 poderes
 *  3. Pacificador (pp. 115–117) — 5 poderes + quadro Código da Paz
 *  4. Pregador (pp. 118–120) — 6 poderes
 *  5. Sombra de Tenebra (pp. 121–123) — 6 poderes
 *  6. Sortudo de Nimb (pp. 124–126) — 6 poderes
 *  7. Sumo-Sacerdote (pp. 127–129) — 5 poderes
 *  8. Taumaturgista (pp. 130–132) — 5 poderes
 *  9. Teurgista Hermético (pp. 133–135) — 5 poderes
 * 10. Tibarita (pp. 136–138) — 5 poderes
 * 11. Tirano do Terceiro (pp. 139–141) — 5 poderes + quadro Companheiro Dragão
 */

const { makePowerEntry, buildActiveEffect, deityIcon, ICONS, safeIcon } = require('./helpers');

// Ícones .webp verificados em scripts/valid-system-icons.json
const P = {
  pistola: safeIcon(ICONS.pistola),
  mosquete: safeIcon(ICONS.mosquete),
  bomba: safeIcon(ICONS.bomba),
  engrenagens: safeIcon('systems/tormenta20/icons/itens/gerais/engrenagens.webp', ICONS.ferramenta),
  ferramentaPesada: safeIcon('systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp', ICONS.ferramenta),
  ferramenta: safeIcon(ICONS.ferramenta),
  espadaSortuda: safeIcon('systems/tormenta20/icons/itens/itens-magicos/espada-sortuda.webp', ICONS.espadaLonga),
  bolaCristal: safeIcon(ICONS.bolaCristal),
  grimorio: safeIcon(ICONS.grimorio),
  colecaoLivros: safeIcon(ICONS.livro),
  organizadorPerg: safeIcon(ICONS.organizadorPerg),
  orientacao: safeIcon(ICONS.magiaDefault),
  engenhoMana: safeIcon('systems/tormenta20/icons/magias/engenho-de-mana.webp', ICONS.magiaPoder),
  alterarDestino: safeIcon('systems/tormenta20/icons/magias/alterar-destino.webp', ICONS.destino),
  dissiparMagia: safeIcon('systems/tormenta20/icons/magias/dissipar-magia.webp', ICONS.magiaPoder),
  estolaSerenidade: safeIcon(ICONS.estolaSerenidade),
  combate: safeIcon(ICONS.combate),
  derrubar: safeIcon(ICONS.derrubar),
  maoDivindade: safeIcon(ICONS.maoDivindade),
  curarFerimentos: safeIcon(ICONS.magiaCura),
  auraSagrada: safeIcon(ICONS.auraSagrada),
  trajeSacerdote: safeIcon(ICONS.trajeSacerdote),
  simbolo: safeIcon(ICONS.simbolo),
  devotoC: safeIcon(ICONS.devotoC),
  cajadoVida: safeIcon(ICONS.cajadoVida),
  destino: safeIcon(ICONS.destino),
  mantoEclesiastico: safeIcon(ICONS.mantoEclesiastico),
  joia: safeIcon(ICONS.joia),
  ataqueFurtivoEsp: safeIcon('systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp', ICONS.furtivo),
  mantoSombras: safeIcon('systems/tormenta20/icons/magias/manto-de-sombras.webp', ICONS.manto),
  escuridao: safeIcon(ICONS.magiaTrevas),
  mantoNoite: safeIcon(ICONS.manto),
  mantoMorcego: safeIcon('systems/tormenta20/icons/itens/itens-magicos/manto-do-morcego.webp', ICONS.manto),
  punhalTraicoeiro: safeIcon('systems/tormenta20/icons/itens/itens-magicos/punhal-traicoeiro.webp', ICONS.adaga),
  ataqueTrevas: safeIcon(ICONS.ataqueTrevas),
  sorteLouco: safeIcon('systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp', ICONS.destino),
  amuleto: safeIcon(ICONS.amuleto),
  coroa: safeIcon(ICONS.coroa),
  mantoCerimonial: safeIcon(ICONS.mantoCerimonial),
  protecaoDivina: safeIcon(ICONS.magiaProtecao),
  abencoado: safeIcon(ICONS.abencoado),
  luz: safeIcon(ICONS.magiaLuz),
  cajadoPoder: safeIcon(ICONS.cajadoPoder),
  comandar: safeIcon(ICONS.comandar),
  essenciaAbissal: safeIcon(ICONS.essenciaAbissal),
  conjurarMonstro: safeIcon('systems/tormenta20/icons/magias/conjurar-monstro.webp', ICONS.magiaPoder),
  gemaElemental: safeIcon('systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp', ICONS.gema),
  materiaVermelha: safeIcon(ICONS.materiaVermelha),
  terceiroBraco: safeIcon('systems/tormenta20/icons/poderes/ameacas/terceiro-braco.webp', ICONS.tormenta),
  magiaPoder: safeIcon(ICONS.magiaPoder),
  armaMagica: safeIcon(ICONS.magiaArma),
  essencia: safeIcon(ICONS.essencia),
  resistenciaMagia: safeIcon('systems/tormenta20/icons/poderes/ameacas/resistencia-magia.webp', ICONS.magiaPoder),
  explosaoChamas: safeIcon(ICONS.magiaFogo),
  gema: safeIcon(ICONS.gema),
  braceleteOuro: safeIcon(ICONS.braceleteOuro),
  anel: safeIcon(ICONS.anel),
  asas: safeIcon(ICONS.asas),
  imunidadeDraconica: safeIcon('systems/tormenta20/icons/poderes/ameacas/imunidade-draconica.webp', deityIcon('Kallyadranoch')),
  metamorfoseDraconica: safeIcon('systems/tormenta20/icons/poderes/ameacas/metamorfose-draconica.webp', deityIcon('Kallyadranoch')),
  linhagemDraconica: safeIcon('systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-draconica.webp', deityIcon('Kallyadranoch')),
  denteDragao: safeIcon('systems/tormenta20/icons/itens/gerais/dente-de-dragao.webp', deityIcon('Kallyadranoch')),
  cospeChamas: safeIcon(ICONS.cospeChamas)
};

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

function distSummary(nome, { page, img = P.coroa, lore = '', admissao, marcaNome, poderes = [], extras = '' }) {
  const fullMarcaNome = marcaNome.startsWith('Marca da Distinção: ')
    ? marcaNome
    : `Marca da Distinção: ${marcaNome}`;
  const poderesHtml = poderes.length
    ? `<h3>Poderes da Distinção</h3><ul>${poderes.map((p) => `<li>${p}</li>`).join('')}</ul>`
    : '';
  const html = [
    lore ? (lore.startsWith('<') ? lore : `<p>${lore}</p>`) : '',
    '<h3>Admissão</h3>',
    admissao.startsWith('<') ? admissao : `<p>${admissao}</p>`,
    poderesHtml,
    extras
  ].filter(Boolean).join('');

  const entry = makePowerEntry({
    name: `Distinção: ${nome}`,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    description: html,
    img,
    page,
    tags: ['Distinção'],
    folderPath: ['Geral', 'Geral', 'Distinções']
  });
  entry.effects = [];
  entry.distMeta = { marcaNome: fullMarcaNome };
  return entry;
}

function distMarca(distincao, marcaNome, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  magico = false,
  img = P.coroa,
  effects = []
}) {
  const fullMarcaNome = marcaNome.startsWith('Marca da Distinção: ')
    ? marcaNome
    : `Marca da Distinção: ${marcaNome}`;
  const baseDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${baseDesc}<p><em>Efeito mágico.</em></p>` : baseDesc;
  return makePowerEntry({
    name: fullMarcaNome,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao,
    custo,
    description: finalDesc,
    img,
    page,
    tags: ['Distinção', 'Marca da Distinção', distincao],
    folderPath: ['Geral', 'Distinção', 'Marcas'],
    effects
  });
}

function distPower(distincao, name, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  magico = false,
  extraTags = [],
  img = P.coroa,
  effects = []
}) {
  const baseDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${baseDesc}<p><em>Efeito mágico.</em></p>` : baseDesc;
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img,
    page,
    tags: ['Distinção', distincao, ...extraTags],
    folderPath: ['Geral', 'Distinção', distincao],
    effects
  });
}

function buildDistincoes2() {
  return [
    // =========================================================================
    // 1. MESTRE DE ARMEARIA (livro pp. 108–111)
    // =========================================================================
    distSummary('Mestre de Armearia', {
      page: 108,
      img: P.pistola,
      marcaNome: 'Domínio da Pólvora',
      lore: '<p>Um armeiro que, pertencendo ou não à raça dos anões, domina as técnicas anãs de criação e aprimoramento de armas de fogo. Misto de combatente, artesão, cientista e mercador, mantém sua própria armearia — negócio ilegal no Reinado e no Império de Tauron — e sai a campo para testar suas peças únicas.</p>',
      admissao: '<p>Para se tornar um mestre de armearia é preciso ingressar numa armearia seguindo as práticas das guildas (como a Guilda dos Armeiros de Doherimm): primeiro como aprendiz, depois companheiro e por fim mestre. Candidatos não anões devem provar seu valor (disciplina e resiliência, ou espírito de rebeldia) antes do primeiro teste.</p><p>No primeiro teste, o candidato deve forjar uma arma de fogo sob as vistas do mestre, tornando-se aprendiz. Após no mínimo seis meses de estudos e exercícios, deve forjar uma arma de fogo com melhorias sob supervisão do mestre para tornar-se companheiro. Após mais seis meses, no mínimo, deve forjar uma arma de fogo totalmente nova. Por fim, deve montar sua própria armearia (que pode ser itinerante), dominando fabricação, uso e venda.</p>',
      poderes: [
        'Prata da Casa',
        'Arma de Estimação',
        'Improvisar o Progresso',
        'Inovação Tecnológica',
        'Profissional Completo'
      ],
      extras: [
        '<h3>Inovações</h3>',
        '<p>Inovações são técnicas experimentais conhecidas apenas por seu criador (não funcionam nas mãos de outra pessoa e não têm valor comercial). Funcionam de forma semelhante a melhorias: uma arma pode ter até quatro inovações, com CD e preço seguindo a Tabela 3-7 (<em>Tormenta20</em>, p. 164). Só podem ser aplicadas a armas de fogo, armas híbridas (afetando apenas ataques em modo arma de fogo) e suas munições.</p>',
        '<ul>',
        '<li><strong>Câmara de Bala (Arma):</strong> Pode ser aplicada a qualquer arma. Ao fazer um ataque corpo a corpo com ela, pode acionar o mecanismo para disparar a bala; se acertar, causa +2d6 pontos de dano. A arma conta como arma de fogo para poderes de mestre de armearia. Recarregar a câmara é uma ação padrão.</li>',
        '<li><strong>Cano Duplo (Arma):</strong> Possui dois canos, cada um com seu carregador, disparados e recarregados individualmente. Pode disparar ambos os canos como se tivesse Disparo Rápido; se já tiver esse poder, não sofre a penalidade em testes de ataque ao usá-lo com a arma.</li>',
        '<li><strong>Cano Serrado (Arma):</strong> Em ataques à distância contra oponente adjacente, causa um dado de dano extra do mesmo tipo. Sofre –2 em testes de ataque contra alvos não adjacentes.</li>',
        '<li><strong>Empunhadura de Segurança (Arma):</strong> Concede +5 nos testes para resistir às manobras desarmar e quebrar contra a arma (cumulativo com outros bônus da arma).</li>',
        '<li><strong>Explosiva (Munição):</strong> Se acertar um ataque, todas as criaturas adjacentes ao alvo sofrem o dano do ataque (Reflexos CD Int reduz à metade). <em>Pré-requisito:</em> Pólvora de Smokestone.</li>',
        '<li><strong>Fragmentável (Munição):</strong> Sempre que rolar o resultado máximo em um dado de dano da arma, role um dado extra.</li>',
        '<li><strong>Mira Calibrável (Arma):</strong> Ao usar a ação mirar, recebe +2 em testes de ataque e na margem de ameaça com a arma até o fim do turno. <em>Pré-requisito:</em> Mira Telescópica.</li>',
        '<li><strong>Pólvora de Smokestone (Munição):</strong> A arma de fogo usando esta munição causa +1 ponto de dano por dado (exceto dados extras).</li>',
        '<li><strong>Tambor (Arma):</strong> Possui tambor giratório que armazena 4 munições. Recarregar exige uma ação completa. <em>Pré-requisito:</em> outra inovação qualquer.</li>',
        '<li><strong>Tanque Flamejante (Arma):</strong> Muda o tipo de dano para fogo e dispara em uma linha de 6m; faça um ataque à distância e compare com a Defesa de cada criatura na área. Recarregar exige uma ação completa, 1 bala e 1 fogo alquímico.</li>',
        '</ul>'
      ].join('')
    }),
    distMarca('Mestre de Armearia', 'Domínio da Pólvora', {
      page: 110,
      img: P.bomba,
      description: '<p>Insatisfeito com o que já existe, o mestre de armearia imagina novas maneiras de destruir.</p><p>Você recebe +2 em testes de perícia (exceto de ataque) relacionados a armas de fogo e suas munições, incluindo testes para esconder, fabricar, identificar e negociar.</p>',
      effects: [
        effOff(
          'Domínio da Pólvora (+2 perícias com armas de fogo)',
          P.bomba,
          'Ative ao realizar testes de perícia (exceto ataque) relacionados a armas de fogo e suas munições.',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower('Mestre de Armearia', 'Prata da Casa', {
      page: 110,
      img: P.mosquete,
      requisitos: 'Balística.',
      description: '<p>O primeiro trabalho do mestre de armearia é se livrar das velharias e criar suas próprias armas.</p><p>Você pode fabricar armas de fogo não mágicas em uma semana, em vez de um mês, e recebe +1 em testes de ataque e rolagens de dano com armas de fogo que tenha fabricado. A cada dois outros poderes da distinção, esses bônus aumentam em +1.</p>',
      effects: [
        effOff(
          'Prata da Casa (+1 ataque e dano — arma fabricada)',
          P.mosquete,
          'Ative ao atacar com armas de fogo que você tenha fabricado (+1 adicional a cada dois outros poderes da distinção).',
          [
            { key: 'system.modificadores.ataque.ad', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.ad', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower('Mestre de Armearia', 'Arma de Estimação', {
      page: 110,
      img: P.espadaSortuda,
      requisitos: 'Profissional Completo, ter feito três acertos críticos no mesmo combate com a arma escolhida.',
      description: '<p>Um mestre de armearia trata suas armas como bichos de estimação — ou filhos!</p><p>Escolha uma arma de fogo que tenha fabricado para receber uma habilidade de classe de 1º nível de uma classe que não seja a sua. Você só pode escolher uma habilidade que seja ativada ao se fazer um ataque ou usar a ação agredir (como Ataque Especial) ou que afete testes de ataque e/ou rolagens de dano e possa ser usada com a arma escolhida (como Duelo ou Marca da Presa). Você pode escolher a habilidade Magias, mas aprende uma única magia (que possa ser usada na arma ou com ela), com as mesmas limitações descritas, e não soma o atributo-chave da habilidade em seu total de PM. Você pode usar a habilidade como se tivesse 1 nível naquela classe, mas apenas com a arma escolhida.</p>'
    }),
    distPower('Mestre de Armearia', 'Improvisar o Progresso', {
      page: 111,
      execucao: 'full',
      custo: 2,
      img: P.engrenagens,
      requisitos: 'Inovação Tecnológica, ter construído pelo menos três armas com melhorias exclusivas.',
      description: '<p>Um mestre de armearia aprende a fazer modificações rápidas para qualquer situação.</p><p>Você pode gastar uma ação completa e 2 PM para aplicar uma melhoria (exceto material especial) em uma arma de fogo que esteja empunhando. Você não precisa pagar o custo nem fazer o teste de Ofício (armeiro), mas a melhoria só dura até o fim da cena. Você também pode gastar +2 PM para aplicar também uma inovação. A melhoria e a inovação não contam nos limites da arma.</p>'
    }),
    distPower('Mestre de Armearia', 'Inovação Tecnológica', {
      page: 111,
      img: P.ferramentaPesada,
      requisitos: 'Prata da Casa.',
      description: '<p>Insatisfeito com suas próprias armas e as de seus companheiros, o mestre de armearia desenvolve formas de aprimorá-las.</p><p>Você adiciona uma inovação a uma arma de fogo que possua e passa a poder fabricar armas de fogo superiores com inovações (veja o quadro na Distinção).</p>'
    }),
    distPower('Mestre de Armearia', 'Profissional Completo', {
      page: 111,
      img: P.ferramenta,
      requisitos: 'Prata da Casa, Maestria em Perícia (Ofício [armeiro]).',
      description: '<p>O mestre de armearia não depende de treinamento para lutar, valendo-se de seu conhecimento e olhar de artesão.</p><p>Quando ataca com uma arma de fogo que tenha fabricado, você pode substituir testes de Pontaria por testes de Ofício (armeiro), e pode usar Maestria em Perícia nos ataques com ela.</p>'
    }),

    // =========================================================================
    // 2. NUMEROMANTE (livro pp. 112–114)
    // =========================================================================
    distSummary('Numeromante', {
      page: 112,
      img: P.bolaCristal,
      marcaNome: 'Matemágica para Iniciantes',
      lore: '<p>Descendentes da tradição matemática dos sábios sar-allan do Deserto da Perdição, numeromantes transformam raciocínio matemático em poder arcano. Para eles, a Criação é um código elegante de números e equações, e alguns dedicam a vida a decifrar a “Equação Final”.</p>',
      admissao: '<p>O candidato deve procurar uma das raras escolas que ensinam numeromancia (como o instituto na Academia Arcana, certos templos de Tanna-Toh ou, segundo os mais puristas, os matemáticos sar-allan na Cidade no Deserto) e conseguir um orientador. Nenhum orientador aceita alguém incapaz de lançar magias arcanas ou sem conhecimento avançado de matemática.</p><p>Depois de concluir disciplinas, provas e trabalhos de conclusão ao longo de meses ou anos, o candidato deve elaborar e defender uma tese original sobre numeromancia perante uma banca avaliadora (com o retorno do orientador, que costuma desaparecer durante a elaboração).</p>',
      poderes: [
        'Aplicar Constante M',
        'Correção do Desvio Padrão',
        'Função Metamágica de M',
        'Magicometria',
        'Matriz da Equação Final'
      ]
    }),
    distMarca('Numeromante', 'Matemágica para Iniciantes', {
      page: 114,
      img: P.grimorio,
      description: '<p>Um numeromante enxerga a magia escondida nos números.</p><p>Sempre que você lançar uma magia com um custo em PM igual a um quadrado perfeito (1, 4, 9, 16, 25, 36 etc.), o custo de sua próxima magia lançada até o fim da cena diminui em –1 PM.</p>',
      effects: [
        effOff(
          'Matemágica para Iniciantes (–1 PM)',
          P.grimorio,
          'Ative na próxima magia lançada até o fim da cena após lançar uma magia com custo em PM igual a um quadrado perfeito.',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        )
      ]
    }),
    distPower('Numeromante', 'Aplicar Constante M', {
      page: 114,
      img: P.orientacao,
      requisitos: 'treinado em Conhecimento e Misticismo, capacidade de lançar magias arcanas de 2º círculo.',
      description: '<p>A Criação foi feita a partir da matemática, que também rege toda magia.</p><p>No início de cada cena, role 1d4 e anote o resultado. Esse número passa a ser sua Constante M. Suas magias com um teste de resistência ganham o seguinte aprimoramento. <strong>+2 PM:</strong> criaturas que falhem no teste de resistência sofrem uma penalidade na Defesa e em testes de resistência igual à sua Constante M.</p>'
    }),
    distPower('Numeromante', 'Correção do Desvio Padrão', {
      page: 114,
      img: P.engenhoMana,
      requisitos: 'Magicometria.',
      description: '<p>Na correção da dispersão natural está a força da concentração mágica.</p><p>Suas magias com efeitos baseados em dados recebem o seguinte aprimoramento. <strong>+3 PM:</strong> para cada dado do efeito que rolar menos da metade de seu valor máximo, você pode considerar o resultado como a metade de seu valor máximo (por exemplo, um d6 que role 2 é considerado 3).</p>'
    }),
    distPower('Numeromante', 'Função Metamágica de M', {
      page: 114,
      img: P.alterarDestino,
      requisitos: 'Magicometria.',
      description: '<p>A interseção da derivada de uma magia com sua constante é uma fonte infindável de poder.</p><p>Você passa a rolar 1d6 para determinar sua Constante M (em vez de 1d4). Além disso, uma vez por rodada, se um ou mais dados forem rolados para definir o efeito de uma habilidade mágica usada em alcance médio e o resultado de um desses dados for sua Constante M, você pode lançar uma magia como ação livre (mas ainda limitado a uma magia como ação livre na rodada) até o fim de seu próximo turno.</p>'
    }),
    distPower('Numeromante', 'Magicometria', {
      page: 114,
      img: P.colecaoLivros,
      requisitos: 'Aplicar Constante M.',
      description: '<p>Os números são o código com o qual o Nada e o Vazio fizeram a Criação.</p><p>Quando uma habilidade mágica com efeito baseado em dados é usada em alcance médio, você pode fazer um teste de Misticismo (CD 15 + o custo em PM da habilidade). Se passar, você pode rolar novamente uma quantidade de dados do efeito igual à sua Constante M.</p>'
    }),
    distPower('Numeromante', 'Matriz da Equação Final', {
      page: 114,
      img: P.dissiparMagia,
      requisitos: 'Correção do Desvio Padrão, dois poderes de magia.',
      description: '<p>Nas magias, Kallyadranoch está para os números naturais assim como Wynna está para os reais. A solução da Equação Final… está num conjunto ainda não imaginado…</p><p>Suas magias que causam dano baseado em dados ganham o seguinte aprimoramento. <strong>+2 PM:</strong> em vez de rolar todos os dados de dano da magia, você pode rolar um único dado e multiplicar seu resultado pela quantidade de dados original do efeito.</p>'
    }),

    // =========================================================================
    // 3. PACIFICADOR (livro pp. 115–117)
    // =========================================================================
    distSummary('Pacificador', {
      page: 115,
      img: deityIcon('Marah'),
      marcaNome: 'Armas da Paz',
      lore: '<p>O pacificador é um combatente que tem a capacidade de matar, mas impõe a si mesmo o dever absoluto de nunca fazê-lo. Recorrendo a técnicas e recursos para subjugar inimigos sem derramar uma gota de sangue, trata o respeito à vida como escolha ativa feita a cada instante.</p>',
      admissao: '<p>A jornada é solitária e começa quando o candidato anuncia sua decisão a seus companheiros ou alguém de confiança. A partir daí, deve passar pelo menos algumas horas todos os dias treinando corpo e mente especificamente para o combate; falhar um único dia obriga a recomeçar tudo do zero.</p><p>Durante esse treinamento, deve participar de dez combates estando na linha de frente, golpeando e sofrendo golpes sem recuar, terminando de pé e em ação, tendo a opção de desferir o golpe final letal mas poupando a vida do inimigo, e sem que nenhum aliado ou inimigo morra. Cumpridos os dez combates, deve realizar uma meditação profunda enquanto treina arduamente por pelo menos doze horas.</p>',
      poderes: [
        'Combate Pacífico',
        'Dor sem Morte',
        'Golpe Paralisante',
        'Pacificação',
        'Presença do Bem'
      ],
      extras: '<h3>Código da Paz</h3><p>Você não acredita na morte como solução de conflitos. Por isso, não aceita matar, nem empregar violência verdadeira (em termos de jogo, causar dano letal). Se violar o código, você perde todos os seus PM e só pode recuperá-los a partir do próximo dia.</p>'
    }),
    distMarca('Pacificador', 'Armas da Paz', {
      page: 117,
      img: P.estolaSerenidade,
      description: '<p>Qualquer um pode matar. Podemos ser melhores que isso.</p><p>Você adota o Código da Paz (veja o quadro na Distinção) e se torna proficiente com qualquer arma que não cause dano ou que tenha a habilidade inata de causar dano não letal. Além disso, recebe +1 em testes de ataque e rolagens de dano com ataques que causam dano não letal.</p>',
      effects: [
        effOff(
          'Armas da Paz (+1 ataque e dano não letal)',
          P.estolaSerenidade,
          'Ative ao realizar ataques que causam dano não letal.',
          [
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower('Pacificador', 'Combate Pacífico', {
      page: 117,
      execucao: 'reaction',
      custo: 1,
      img: P.combate,
      requisitos: 'treinado em Luta.',
      description: '<p>O pacificador acredita que existem várias maneiras de se derrotar alguém sem matar.</p><p>Quando é atingido por um ataque corpo a corpo, você pode gastar 1 PM para fazer um teste de manobra. Se o resultado do seu teste for maior que o do atacante, você evita o ataque. Além disso, quando uma criatura atacá-lo e errar, você pode gastar 1 PM para fazer uma manobra contra essa criatura (desde que ela esteja em seu alcance). Você pode usar cada um desses efeitos uma vez por rodada.</p>'
    }),
    distPower('Pacificador', 'Dor sem Morte', {
      page: 117,
      custo: 1,
      img: P.derrubar,
      requisitos: 'Combate Pacífico.',
      description: '<p>Você domina técnicas complexas e elaboradas para não matar.</p><p>Quando faz um ataque que causa dano não letal, você pode gastar 1 PM. Se fizer isso e acertar o ataque, o oponente sofre uma condição à sua escolha entre fraco, frustrado ou lento (Fortitude CD For ou Des evita). Para cada poder da distinção que você possui, a CD para resistir a este efeito aumenta em +1.</p>'
    }),
    distPower('Pacificador', 'Golpe Paralisante', {
      page: 117,
      execucao: 'action',
      custo: 3,
      img: P.maoDivindade,
      requisitos: 'Dor sem Morte.',
      description: '<p>O melhor jeito de não matar em uma batalha é evitar que ela aconteça.</p><p>Você pode gastar uma ação padrão e 3 PM para interromper o fluxo de energia corporal de uma criatura adjacente. A vítima fica paralisada (Fortitude CD For ou Des reduz para lenta). A cada rodada, a criatura pode gastar uma ação completa para fazer um novo teste de Fortitude. Se passar, liberta-se do efeito. Para cada poder da distinção que você possui, a CD para resistir a este efeito aumenta em +1. <em>Metabolismo.</em></p>'
    }),
    distPower('Pacificador', 'Pacificação', {
      page: 117,
      img: P.curarFerimentos,
      requisitos: 'Presença do Bem.',
      description: '<p>“Ninguém precisa morrer aqui hoje. Nem nós, nem vocês.”</p><p>Sempre que derrotar um inimigo sem matá-lo, você recebe +10 PV e +2 PM cumulativos até o fim da aventura. A cada aventura, você pode receber esse benefício um número de vezes igual ao total de poderes da distinção que possui.</p>',
      effects: [
        effOff(
          'Pacificação (+10 PV e +2 PM temp.)',
          P.curarFerimentos,
          'Ative ao derrotar um inimigo sem matá-lo (cumulativo até o fim da aventura, limitado ao total de poderes da distinção).',
          [
            { key: 'system.attributes.pv.temp', mode: 2, value: '10' },
            { key: 'system.attributes.pm.temp', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower('Pacificador', 'Presença do Bem', {
      page: 117,
      execucao: 'move',
      custo: 1,
      img: P.auraSagrada,
      requisitos: 'Combate Pacífico.',
      description: '<p>Tão importante quanto não matar seus inimigos é garantir que seus amigos não morram.</p><p>Você pode gastar uma ação de movimento e 1 PM para fornecer +2 na Defesa e em testes de resistência a você e todos os aliados adjacentes até o fim da cena. O bônus se encerra para uma criatura se ela causar dano letal.</p>',
      effects: [
        effOff(
          'Presença do Bem (+2 Defesa e Resistências)',
          P.auraSagrada,
          'Ative enquanto sob efeito de Presença do Bem (encerra se causar dano letal).',
          [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
          ]
        )
      ]
    }),

    // =========================================================================
    // 4. PREGADOR (livro pp. 118–120)
    // =========================================================================
    distSummary('Pregador', {
      page: 118,
      img: P.trajeSacerdote,
      marcaNome: 'Vista Grossa',
      lore: '<p>Um devoto real capaz de operar milagres reais, mas que leva a palavra dos deuses a comunidades desesperadas e terras fora da lei com pragmatismo e bom humor. Visto como mau exemplo ou herege por clérigos tradicionais, cultiva uma relação informal com seu patrono.</p>',
      admissao: '<p>O candidato deve abandonar qualquer igreja formal à qual pertença, sem recorrer a recursos da ordem ou ajuda de outros devotos da mesma fé durante uma estação inteira (títulos nobres ou fama pessoal podem ser usados depois desse período). Durante esse tempo, deve forçar os limites dos dogmas de seu deus, descobrindo o que tecnicamente conta ou não como quebra de votos — e ser punido algumas vezes.</p><p>Depois, deve encontrar um grupo ou comunidade (seu grupo de aventureiros não conta) sem clérigo ou frade e atuar como conselheiro espiritual até que a maioria aceite seu patrono como divindade principal. Por fim, deve descumprir algum dos requisitos listados aqui, justificando que tecnicamente fez a coisa certa.</p>',
      poderes: [
        'Sincretismo Oportuno',
        'Abusar da Paciência',
        'Está nas Escrituras',
        'Não Fui Eu',
        'Releitura Conveniente',
        'Vender Indulgências'
      ]
    }),
    distMarca('Pregador', 'Vista Grossa', {
      page: 119,
      img: P.simbolo,
      description: '<p>Se nem os deuses são perfeitos, por que os mortais deveriam ser?</p><p>Sempre que violar as Obrigações &amp; Restrições de uma divindade que precisa cumprir, você pode fazer um teste de Religião (CD 10, +5 para cada outra vez que usou este poder na mesma aventura). Se passar, não sofre nenhuma consequência por essa violação.</p>'
    }),
    distPower('Pregador', 'Sincretismo Oportuno', {
      page: 120,
      execucao: 'action',
      custo: 3,
      img: P.devotoC,
      requisitos: 'treinado em Enganação e Religião, Devoto Fiel.',
      description: '<p>O pregador roga por Khalmyr, acende uma vela para Nimb, faz uma oferenda para Hyninn…</p><p>Você pode gastar uma ação padrão e 3 PM para orar a uma divindade que não seja a sua. Se fizer isso, recebe um poder concedido dela, mas passa a ser considerado seu devoto para efeitos de Obrigações &amp; Restrições. Esse efeito dura até o fim da cena ou até você usá-lo novamente. Se violar as Obrigações &amp; Restrições da divindade, você perde o poder obtido e não pode ganhar poderes dessa divindade até o fim da aventura.</p>'
    }),
    distPower('Pregador', 'Abusar da Paciência', {
      page: 120,
      img: P.cajadoVida,
      requisitos: 'Está nas Escrituras, capacidade de lançar magias divinas de 2º círculo.',
      description: '<p>O pregador consegue alcançar até mesmo os limites da paciência infinita dos deuses.</p><p>Você pode fazer um teste de Religião (CD 15, +5 para cada outra vez que usou este poder no mesmo dia) para incomodar um deus qualquer em troca de poder mágico. Se passar, até o fim da cena pode lançar uma magia divina que não conheça, de qualquer círculo a que tenha acesso, pagando seus custos normalmente. Se falhar, não pode mais usar este poder até o fim do dia.</p>'
    }),
    distPower('Pregador', 'Está nas Escrituras', {
      page: 120,
      execucao: 'reaction',
      custo: 1,
      img: P.organizadorPerg,
      requisitos: 'Sincretismo Oportuno.',
      description: '<p>Para o pregador, a força dos textos sagrados está nas entrelinhas.</p><p>Quando falha em um teste de Enganação ou Religião, você pode gastar 1 PM para repetir esse teste usando a outra perícia (Enganação para um teste de Religião e vice-versa).</p>'
    }),
    distPower('Pregador', 'Não Fui Eu', {
      page: 120,
      execucao: 'reaction',
      custo: 2,
      img: P.destino,
      requisitos: 'Está nas Escrituras.',
      description: '<p>Um sorriso “sincero” e desculpas no momento certo já livraram mais de um pregador.</p><p>Quando é alvo de uma ação hostil de uma criatura inteligente (Int –3 ou maior), você pode gastar 2 PM e fazer um teste de Enganação oposto pelo teste de Vontade dessa criatura. Se o alvo for devoto de uma divindade da qual você é considerado devoto, você recebe +5 nesse teste. Se passar, a ação hostil falha e a criatura perde a ação. Você só pode usar este poder uma vez por criatura por cena.</p>',
      effects: [
        effOff(
          'Não Fui Eu (+5 Enganação contra devoto)',
          P.destino,
          'Ative ao usar Não Fui Eu contra um devoto de uma divindade da qual você é considerado devoto.',
          [{ key: 'system.pericias.enga.outros', mode: 2, value: '5' }]
        )
      ]
    }),
    distPower('Pregador', 'Releitura Conveniente', {
      page: 120,
      custo: 1,
      img: P.mantoEclesiastico,
      requisitos: 'Sincretismo Oportuno.',
      description: '<p>O pregador sabe que a palavra dos deuses está sujeita a “interpretações”.</p><p>Você pode gastar 1 PM para considerar uma característica de uma divindade como parte das características do seu deus. Você pode escolher entre Arma Preferida, Canalizar Energia ou ser considerado devoto desse deus para cumprir requisitos de usar habilidades e itens. Esse efeito dura até o fim da cena ou até você usá-lo novamente.</p>'
    }),
    distPower('Pregador', 'Vender Indulgências', {
      page: 120,
      execucao: 'reaction',
      custo: 0,
      img: P.joia,
      requisitos: 'Sincretismo Oportuno.',
      description: '<p>O perdão dos deuses tem um preço. E na mão do pregador é mais barato.</p><p>Quando um aliado em alcance curto faz um teste de perícia, ele pode gastar 3 PM para rolar novamente esse teste. Se ele fizer isso, você recebe 1 PM temporário cumulativo. Você pode ganhar um máximo de PM temporários por cena igual ao total de poderes da distinção que possui. Esses pontos temporários desaparecem no fim da cena.</p>',
      effects: [
        effOff(
          'Vender Indulgências (+1 PM temp)',
          P.joia,
          'Ative quando um aliado em alcance curto gastar 3 PM para rolar novamente um teste de perícia (cumulativo até o total de poderes da distinção).',
          [{ key: 'system.attributes.pm.temp', mode: 2, value: '1' }]
        )
      ]
    }),

    // =========================================================================
    // 5. SOMBRA DE TENEBRA (livro pp. 121–123)
    // =========================================================================
    distSummary('Sombra de Tenebra', {
      page: 121,
      img: deityIcon('Tenebra'),
      marcaNome: 'Ameaça das Sombras',
      lore: '<p>Infiltradores, assassinos, espiões e ladrões escolhidos a dedo pela própria Deusa das Trevas em sonhos. Enxergam o lado místico de cada sombra como presença viva de Tenebra, tornando-se o mais próximo de um paladino que a Dama da Noite possui — silencioso, traiçoeiro e mortal.</p>',
      admissao: '<p>Todos os escolhidos até hoje são devotos de Tenebra que já dominavam furtividade e técnicas de assassinato. Contactados em sonho pela deusa, recebem uma ou mais missões que devem ser completadas inteiramente na calada da noite, sem jamais serem tocados pelos raios do sol de Azgher. Não existem segundas chances em caso de falha.</p><p>Concluída essa etapa, a deusa revela em sonho o nome de um templo longe de qualquer claridade. O candidato deve viajar sozinho até lá sem ser tocado pela luz solar e meditar na escuridão até que Tenebra surja fisicamente para lhe fazer uma proposta. Aceitando-a, torna-se um sombra de Tenebra.</p>',
      poderes: [
        'Caminhar nas Trevas',
        'Clone Sombrio',
        'Forma de Sombra',
        'Miragem de Sombras',
        'Moldar Sombra',
        'Sombra Espreitadora'
      ]
    }),
    distMarca('Sombra de Tenebra', 'Ameaça das Sombras', {
      page: 123,
      img: P.ataqueFurtivoEsp,
      description: '<p>Para o sombra de Tenebra, as trevas revelam as fraquezas dos inimigos.</p><p>Se estiver em uma área de escuridão, você pode usar a habilidade Ataque Furtivo +1d6. Se já possui a habilidade, o bônus é cumulativo.</p>',
      effects: [
        effOff(
          'Ameaça das Sombras (+1d6 Ataque Furtivo)',
          P.ataqueFurtivoEsp,
          'Ative ao realizar um Ataque Furtivo em uma área de escuridão.',
          [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1d6' }]
        )
      ]
    }),
    distPower('Sombra de Tenebra', 'Caminhar nas Trevas', {
      page: 123,
      magico: true,
      img: P.mantoSombras,
      requisitos: 'treinado em Acrobacia e Furtividade, Passo Sombrio, deve ser capaz de enxergar no escuro.',
      description: '<p>As sombras que tudo cobrem não são mais que caminhos.</p><p>Você aprende e pode lançar <em>Manto de Sombras</em>. Caso aprenda novamente essa magia, seu custo diminui em –1 PM. Para cada dois outros poderes da distinção que você possui, a ação necessária para lançar essa magia diminui em um passo (de padrão para movimento e de movimento para livre).</p>'
    }),
    distPower('Sombra de Tenebra', 'Clone Sombrio', {
      page: 123,
      execucao: 'action',
      custo: 3,
      magico: true,
      img: P.escuridao,
      requisitos: 'treinado em Misticismo, Miragem de Sombras.',
      description: '<p>No gelado abraço da escuridão, encontramos aliados.</p><p>Você pode gastar uma ação padrão e 3 PM para criar um clone de sombras em um espaço desocupado em alcance curto. Ele é uma criatura com características iguais às suas, mas tem Evasão, é imune a efeitos mentais e tem 1 PV. No início dos seus turnos, ele pode usar a ação movimentar-se uma vez. Uma vez por rodada, você pode gastar uma ação de movimento para fazer o clone causar, em uma criatura adjacente, 1d6 pontos de dano de frio por poder da distinção que você possui, ou executar uma manobra de combate. Para cada dois outros poderes da distinção que possui, você pode pagar +3 PM para invocar um clone adicional.</p>'
    }),
    distPower('Sombra de Tenebra', 'Forma de Sombra', {
      page: 123,
      custo: 1,
      img: P.mantoNoite,
      requisitos: 'Ataque Furtivo, Sombra Espreitadora.',
      description: '<p>Um com a escuridão, sempre.</p><p>Enquanto estiver sob efeito de <em>Manto de Sombras</em>, você causa +1 ponto de dano por dado de dano de trevas. Além disso, quando faz um ataque, você pode gastar 1 PM para cobrir sua arma de sombras. Se fizer isso, esse ataque pode afetar uma criatura normal e, se for um ataque furtivo, o dano extra dessa habilidade se torna dano de trevas.</p>'
    }),
    distPower('Sombra de Tenebra', 'Miragem de Sombras', {
      page: 123,
      img: P.mantoMorcego,
      requisitos: 'Caminhar nas Trevas.',
      description: '<p>Aqueles que não enxergam no escuro tentam preencher o vazio com imagens criadas por suas mentes.</p><p>Você aprende a magia <em>Criar Ilusões</em> (CD Int). Se possuir três outros poderes da distinção, a magia recebe o seguinte aprimoramento. <strong>+2 PM:</strong> suas ilusões emanam uma aura de 3m que concede camuflagem leve por escuridão a criaturas adjacentes a elas.</p>'
    }),
    distPower('Sombra de Tenebra', 'Moldar Sombra', {
      page: 123,
      execucao: 'move',
      custo: 2,
      magico: true,
      img: P.punhalTraicoeiro,
      requisitos: 'Miragem de Sombras.',
      description: '<p>Mais que aliadas, as trevas são armas.</p><p>Você pode gastar uma ação de movimento e 2 PM para criar uma arma corpo a corpo ou de arremesso com a qual seja proficiente, ou uma ferramenta. O item surge em sua mão e dura até o fim da cena ou até passar 1 rodada sem ser empunhado por você. Armas criadas dessa forma causam dano de trevas em vez do seu tipo normal e ferramentas fornecem +1 em testes das respectivas perícias (cumulativo com quaisquer bônus já fornecidos pela ferramenta). Para cada dois outros poderes da distinção que você possui, o bônus fornecido pela ferramenta aumenta em +1.</p>',
      effects: [
        effOff(
          'Moldar Sombra (+1 em perícia com ferramenta)',
          P.punhalTraicoeiro,
          'Ative ao usar uma ferramenta criada com Moldar Sombra (+1 adicional a cada dois outros poderes da distinção).',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower('Sombra de Tenebra', 'Sombra Espreitadora', {
      page: 123,
      img: P.ataqueTrevas,
      requisitos: 'Caminhar nas Trevas, Passo Sombrio.',
      description: '<p>Seus inimigos irão aprender a temer a própria sombra.</p><p>Sempre que usar Passo Sombrio para alcançar um espaço adjacente a uma criatura, você pode fazer um teste de Acrobacia oposto ao teste de Percepção ou Reflexos dela. Se você passar, essa criatura fica desprevenida contra seu próximo ataque e esse ataque causa +1 ponto de dano de trevas por dado de dano.</p>'
    }),

    // =========================================================================
    // 6. SORTUDO DE NIMB (livro pp. 124–126)
    // =========================================================================
    distSummary('Sortudo de Nimb', {
      page: 124,
      img: deityIcon('Nimb'),
      marcaNome: 'Sorte Boba',
      lore: '<p>Aventureiros abençoados pelo humor peculiar do Deus do Caos que vencem sem estratégia, sem treinamento e sem esforço — por pura sorte. A personificação viva do ditado “é melhor ter sorte que ser bom”.</p>',
      admissao: '<p>Um candidato a sortudo de Nimb não pode ser muito bom em nada: em termos de regras, não pode montar um personagem otimizado ou com combos (o mestre tem a palavra final), e deve manter a ficha assim — se planejar ou treinar para trocar poderes ruins por sinergias, perde a distinção.</p><p>Além disso, deve vencer três desafios potencialmente letais usando apenas sorte (rolando os dados “secos”, sem modificadores nem habilidades). Por fim, o jogador faz uma aposta com o mestre: ambos rolam 1d20 três vezes. Se o jogador vencer ao menos duas rolagens, torna-se um sortudo de Nimb; se perder, pode treinar para trocar os poderes ou refazer o personagem.</p>',
      poderes: [
        'Sorte Visitante',
        'Bênção de Nimb',
        'Caminhada Descuidada',
        '50/50',
        'Olha Só, Quem Diria?',
        'Sorte É o Que Se Faz'
      ]
    }),
    distMarca('Sortudo de Nimb', 'Sorte Boba', {
      page: 126,
      img: P.sorteLouco,
      description: '<p>Até mesmo a sua sorte tem sorte.</p><p>Quando usa uma habilidade que permite rolar qualquer dado novamente, você rola dois dados desse tipo e usa o melhor resultado.</p>'
    }),
    distPower('Sortudo de Nimb', 'Sorte Visitante', {
      page: 126,
      img: deityIcon('Nimb'),
      requisitos: 'Sortudo ou Sorte dos Loucos, devoto de Nimb.',
      description: '<p>Para o sortudo de Nimb, a sorte é uma visita frequente.</p><p>No início de cada cena, role 1d8. Em um resultado 1, até o fim da cena você pode rolar novamente qualquer teste recém-feito. A cada dois outros poderes da distinção, esse d8 diminui em um passo.</p>'
    }),
    distPower('Sortudo de Nimb', 'Bênção de Nimb', {
      page: 126,
      img: P.alterarDestino,
      requisitos: 'Sorte Visitante.',
      description: '<p>É melhor ser sortudo do que ser bom.</p><p>Sempre que faz um teste ou rola um dado em uma tabela ou para determinar a ocorrência de um evento (como o dado de confusão das Obrigações &amp; Restrições de Nimb), você rola duas vezes e escolhe qual resultado usar. A critério do mestre, este poder pode se aplicar a outras rolagens de eventos aleatórios, como a chance de ocorrer um encontro.</p>'
    }),
    distPower('Sortudo de Nimb', 'Caminhada Descuidada', {
      page: 126,
      execucao: 'reaction',
      custo: 2,
      magico: true,
      img: P.destino,
      requisitos: 'Bênção de Nimb.',
      description: '<p>Com sorte você atravessa o mundo, sem sorte você não atravessa a rua.</p><p>Quando um ataque ou habilidade causa dano a você, você pode gastar 2 PM para fazer um teste de Vontade com CD igual ao resultado do teste de ataque ou à CD para resistir à habilidade. Se passar nesse teste, você não sofre dano e, se passar por 10 ou mais, uma criatura à sua escolha dentro do alcance do ataque ou da habilidade sofre o dano que seria causado.</p>'
    }),
    distPower('Sortudo de Nimb', '50/50', {
      page: 126,
      execucao: 'move',
      custo: 5,
      magico: true,
      img: P.sorteLouco,
      requisitos: 'Sorte É o Que Se Faz.',
      description: '<p>Na vida tudo acontece. Ou não.</p><p>Você pode gastar 5 PM e uma ação de movimento para gerar uma aura com 9m de raio de sorte e azar absolutos, com duração sustentada. Dentro dessa aura, todos os testes são resolvidos com uma rolagem de 1d2; resultados 1 são falhas e 2 são sucessos. Sempre que um teste dentro da aura for um sucesso, você recupera 2 PM e, sempre que for uma falha, você perde 2 PM.</p>'
    }),
    distPower('Sortudo de Nimb', 'Olha Só, Quem Diria?', {
      page: 126,
      execucao: 'full',
      custo: 6,
      magico: true,
      img: P.amuleto,
      requisitos: '50/50.',
      description: '<p>Não é todo dia que se encontra uma vingadora sagrada no chão…</p><p>Uma vez por cena, você pode gastar uma ação completa e 6 PM para fazer um item mágico menor, à sua escolha, surgir em um espaço desocupado em alcance curto. Você não pode escolher itens únicos ou artefatos. O item desaparece ao fim da cena, ou se passar ao controle de outra pessoa. Quando isso acontece, quaisquer benefícios concedidos pelo item desaparecem.</p>'
    }),
    distPower('Sortudo de Nimb', 'Sorte É o Que Se Faz', {
      page: 126,
      execucao: 'reaction',
      custo: 3,
      magico: true,
      img: P.espadaSortuda,
      requisitos: 'Bênção de Nimb.',
      description: '<p>Até a sorte pode receber um empurrãozinho.</p><p>Uma vez por rodada, quando uma criatura em alcance curto faz um teste de perícia, você pode gastar 3 PM para influenciar a sorte, ou o azar, dela. Se fizer isso, role 1d20. Você pode trocar os resultados das duas rolagens (a criatura usa o resultado do seu d20 e você fica com o resultado do d20 dela). Até o fim da cena, você pode usar o resultado trocado como a rolagem de um de seus testes de perícia. Você só pode usar este poder uma vez por teste de perícia na mesma cena para cada criatura.</p>'
    }),

    // =========================================================================
    // 7. SUMO-SACERDOTE (livro pp. 127–129)
    // =========================================================================
    distSummary('Sumo-Sacerdote', {
      page: 127,
      img: P.coroa,
      marcaNome: 'Autoridade Divina',
      lore: '<p>Cada um dos vinte deuses do Panteão tem um sumo-sacerdote — o representante máximo da divindade no mundo material, elo entre o deus e seus fiéis. Uma força política, ideológica e mística singular, respeitada até pelos maiores monarcas de Arton.</p>',
      admissao: '<p>Exceto em raríssimos casos, apenas uma pessoa pode ocupar o posto de sumo-sacerdote de cada divindade por vez. A escolha envolve mistério e exige chamar a atenção direta do deus com um ou mais atos de extrema relevância para as crenças da religião — como desafiar o atual sumo-sacerdote em combate ou outra disputa, ou resolver um conflito que ele falhou em solucionar.</p><p>Qualquer ato dessa magnitude costuma ser sentido por toda Arton, embora escolhidos humildes possam ser elevados discretamente. O candidato pode ser iluminado pelo deus, aclamado por multidões ou recebido em seu reino divino ao assumir o posto.</p>',
      poderes: [
        'Proteção Divina (Sumo-Sacerdote)',
        'Bênção do Patrono',
        'Evolução Espiritual',
        'Presente dos Deuses',
        'Punição Divina'
      ]
    }),
    distMarca('Sumo-Sacerdote', 'Autoridade Divina', {
      page: 129,
      img: P.mantoCerimonial,
      description: '<p>“Eu falo em nome do seu deus. Desrespeitar-me é desrespeitar sua fé.”</p><p>Você é a autoridade máxima em uma igreja reconhecida pelos outros membros de sua fé. Você recebe o poder Autoridade Eclesiástica para sua divindade. Se já tiver esse poder, em vez disso recebe +2 em Religião e na CD de suas magias divinas.</p>',
      effects: [
        effOff(
          'Autoridade Divina (+2 Religião e CD divina)',
          P.mantoCerimonial,
          'Ative se você já possuía Autoridade Eclesiástica.',
          [
            { key: 'system.pericias.reli.outros', mode: 2, value: '2' },
            { key: 'system.attributes.cd', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower('Sumo-Sacerdote', 'Proteção Divina (Sumo-Sacerdote)', {
      page: 129,
      img: P.protecaoDivina,
      requisitos: 'treinado em Religião, devoto de um deus maior.',
      description: '<p>Ofensas de devotos menores não afetam o sumo; ele é o escolhido de seu deus.</p><p>Você passa automaticamente em testes de resistência contra magias divinas lançadas por devotos de sua divindade.</p>'
    }),
    distPower('Sumo-Sacerdote', 'Bênção do Patrono', {
      page: 129,
      execucao: 'move',
      img: P.abencoado,
      requisitos: 'Proteção Divina (Sumo-Sacerdote).',
      description: '<p>Os deuses olham por seus principais mensageiros.</p><p>Você recebe um poder concedido de seu deus, desde que cumpra seus pré-requisitos. Além disso, pode gastar uma ação de movimento para trocar um de seus poderes concedidos por outro. Para cada outro poder da distinção, você recebe um novo poder concedido. Este poder afeta apenas poderes recebidos por sua devoção.</p>'
    }),
    distPower('Sumo-Sacerdote', 'Evolução Espiritual', {
      page: 129,
      img: P.luz,
      requisitos: 'Proteção Divina (Sumo-Sacerdote).',
      description: '<p>Para melhor representar seu deus, o sumo-sacerdote é abençoado com seu poder divino.</p><p>Para cada poder da distinção, você recebe +5 PV e +2 PM, e a CD de suas magias divinas e de seus poderes concedidos por sua divindade aumenta em +1.</p>',
      effects: [
        effOn(
          'Evolução Espiritual (+5 PV, +2 PM, +1 CD base)',
          P.luz,
          'Bônus base deste poder da distinção; ajuste para +5 PV, +2 PM e +1 CD por cada poder da distinção de Sumo-Sacerdote que possuir.',
          [
            { key: 'system.attributes.pv.bonus.total', mode: 2, value: '5' },
            { key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' },
            { key: 'system.attributes.cd', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower('Sumo-Sacerdote', 'Presente dos Deuses', {
      page: 129,
      img: P.cajadoPoder,
      requisitos: 'Bênção do Patrono.',
      description: '<p>Qualquer que seja sua origem, todo sumo-sacerdote é um canal para os milagres divinos.</p><p>Você recebe a habilidade Magias, como um clérigo de nível igual ao dobro dos poderes da distinção que você possui. Se já possui essa habilidade, em vez disso soma sua Sabedoria no limite de PM que pode gastar em magias divinas e em seu total de PM (cumulativo com efeitos que já o fazem).</p>',
      effects: [
        effOff(
          'Presente dos Deuses (+Sab em PM)',
          P.cajadoPoder,
          'Ative se já possuir a habilidade Magias (soma Sabedoria ao total de PM e ao limite de PM em magias divinas).',
          [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '@sab' }]
        )
      ]
    }),
    distPower('Sumo-Sacerdote', 'Punição Divina', {
      page: 129,
      execucao: 'action',
      img: P.comandar,
      requisitos: 'Bênção do Patrono.',
      description: '<p>O sumo-sacerdote é um instrumento da ira de seu deus.</p><p>O sumo-sacerdote pode gastar uma ação padrão para cancelar as magias divinas e os poderes concedidos de um devoto de sua divindade em sua linha de visão (Von CD Sab, +1 por poder da distinção, evita e o devoto não pode mais ser punido por 1 dia). A punição pode ser revertida com uma ação padrão do sumo-sacerdote ou com uma missão sagrada realizada como parte de um rito (veja Religião em <em>Tormenta20</em>, p. 122).</p>'
    }),

    // =========================================================================
    // 8. TAUMATURGISTA (livro pp. 130–132)
    // =========================================================================
    distSummary('Taumaturgista', {
      page: 130,
      img: P.essenciaAbissal,
      marcaNome: 'Auxiliar Divino',
      lore: '<p>Conjuradores ousados especializados na invocação de criaturas de outros Planos. Meio negociantes, meio estudiosos, invertem a narrativa clássica dos mortais que vendem a alma: barganham com entidades extraplanares para que cedam o que têm de mais valioso em Arton.</p>',
      admissao: '<p>O caminho é secreto e solitário. Primeiro, o candidato deve obter tomos raríssimos sobre magias planares, incluindo ao menos um tomo de origem nardmyr recuperado em expedição às ruínas de Lamnor. Depois de estudá-los, deve invocar um extraplanar de poder considerável e levar a melhor em um acordo com ele (enganando-o, pechinchando ou intimidando-o).</p><p>Por fim, deve visitar o Plano do extraplanar contratado, procurar seu superior ou mestre e negociar em território inimigo para trazer a criatura menos poderosa a Arton como servo ou aliado, saindo com o contrato assinado sem perder nada valioso.</p>',
      poderes: [
        'Amigo de Outro Mundo',
        'Barganha Planar',
        'Contrato Planar',
        'Invocação Corrompida',
        'Titereiro Planar'
      ]
    }),
    distMarca('Taumaturgista', 'Auxiliar Divino', {
      page: 132,
      magico: true,
      img: P.conjurarMonstro,
      description: '<p>As primeiras conjurações do taumaturgista envolvem pequenos seres dos mundos divinos.</p><p>Você aprende e pode lançar uma das magias a seguir como uma de suas magias divinas: <em>Conjurar Monstro</em>, <em>Montaria Arcana</em> ou <em>Servos Invisíveis</em>. A cada dois poderes da distinção, você aprende e pode lançar outra dessas magias (caso aprenda novamente uma delas, seu custo diminui em –1 PM).</p>'
    }),
    distPower('Taumaturgista', 'Amigo de Outro Mundo', {
      page: 132,
      execucao: 'move',
      custo: 2,
      magico: true,
      img: P.conjurarMonstro,
      requisitos: 'treinado em Religião, capacidade de lançar magias divinas de 3º círculo, Servo Divino.',
      description: '<p>Ninguém nunca teve um amigo assim.</p><p>Você tem um amigo de outro mundo, uma criatura extraplanar que você pode invocar em momentos de necessidade. Escolha um parceiro entre os parceiros básicos (<em>Tormenta20</em>, p. 260) ou entre um pilly, luminar, pégaso ou dragonete (veja o Capítulo 4). Uma vez feita, essa escolha não pode ser mudada. Você pode gastar uma ação de movimento e 2 PM para invocar seu amigo de outro mundo, que aparece com um brilho de luz mágica ao seu lado e permanece até o fim da cena ou até ser destruído (um amigo destruído não pode ser invocado novamente por 1 dia). Seu amigo é um parceiro iniciante mas, para cada dois outros poderes da distinção, sobe um nível (de iniciante para veterano, de veterano para mestre).</p>'
    }),
    distPower('Taumaturgista', 'Barganha Planar', {
      page: 132,
      magico: true,
      img: P.gemaElemental,
      requisitos: 'Amigo de Outro Mundo.',
      description: '<p>O pacto do taumaturgista infunde suas invocações com poder planar.</p><p>Escolha um dos efeitos a seguir (uma vez feita, essa escolha não pode ser alterada). Quando invoca seu amigo de outro mundo, ele traz uma fração de poder extraplanar do tipo escolhido:</p><ul><li><strong>Abissal:</strong> Criaturas à sua escolha em um raio de 6m dele sofrem 2d8+2 pontos de dano de trevas e ficam abaladas por 1 rodada (Vontade CD Sab reduz à metade e evita a condição).</li><li><strong>Celestial:</strong> Criaturas à sua escolha em um raio de 6m dele recebem 4d8+4 PV temporários.</li><li><strong>Elemental:</strong> Escolha ácido, eletricidade, fogo ou frio. Criaturas à sua escolha em um raio de 6m dele sofrem 2d12+2 pontos de dano do tipo escolhido (Reflexos CD Sab reduz à metade).</li><li><strong>Feérico:</strong> Criaturas à sua escolha em um raio de 6m dele sofrem –2 em testes de Vontade por 1 rodada.</li></ul>'
    }),
    distPower('Taumaturgista', 'Contrato Planar', {
      page: 132,
      img: P.organizadorPerg,
      requisitos: 'Barganha Planar.',
      description: '<p>Um taumaturgista habilidoso mantém mais de um contrato planar ativo, sempre.</p><p>Você tem um segundo amigo de outro mundo. Escolha um efeito de Barganha Planar para esse segundo amigo. Se escolher um igual, ele é cumulativo.</p>'
    }),
    distPower('Taumaturgista', 'Invocação Corrompida', {
      page: 132,
      img: P.materiaVermelha,
      requisitos: 'Amigo de Outro Mundo, dois poderes da Tormenta.',
      description: '<p>Em suas pesquisas, o taumaturgista pode encontrar coisas terríveis… que podem ser invocadas.</p><p>Um ou mais dos seus amigos de outro mundo se tornam corrompidos pela Tormenta. Quando esse amigo é invocado, criaturas à sua escolha em um raio de 6m dele perdem 2d4 PM (CD Sab reduz à metade). Se isso zerar seus PM, a criatura fica confusa. Além disso, enquanto esse amigo estiver presente, você recebe +5 em Percepção e não pode ser flanqueado.</p>',
      effects: [
        effOff(
          'Invocação Corrompida (+5 Percepção)',
          P.materiaVermelha,
          'Ative enquanto o amigo de outro mundo corrompido estiver presente (também não pode ser flanqueado).',
          [{ key: 'system.pericias.perc.outros', mode: 2, value: '5' }]
        )
      ]
    }),
    distPower('Taumaturgista', 'Titereiro Planar', {
      page: 132,
      img: P.terceiroBraco,
      requisitos: 'Conjurar Monstro, Amigo de Outro Mundo.',
      description: '<p>Para o taumaturgista, controlar convocações menores se torna um ato banal.</p><p>Quando lança <em>Conjurar Monstro</em>, você pode dar ordens ao monstro como uma ação de movimento (em vez de uma ação padrão) e a magia não conta no limite de magias que você pode sustentar em um turno.</p>'
    }),

    // =========================================================================
    // 9. TEURGISTA HERMÉTICO (livro pp. 133–135)
    // =========================================================================
    distSummary('Teurgista Hermético', {
      page: 133,
      img: deityIcon('Wynna'),
      marcaNome: 'Princípio Hermético',
      lore: '<p>Conjuradores excepcionais que desafiam as fronteiras entre magia arcana e divina, combinando ambas como aspectos de um mesmo poder universal. Ponderados e versáteis, formam uma ponte viva entre academias arcanas e templos sagrados.</p>',
      admissao: '<p>O candidato deve ser aceito em uma instituição de ensino prestigiosa de magia arcana (como a Academia Arcana, ou escolas em Wynlla e Ubani) para estudar teoria e filosofia arcana por um ou dois meses, em dedicação exclusiva, passando em todas as provas.</p><p>Em seguida, deve localizar e ser aceito em um templo de Wynna ou Kallyadranoch dedicado ao estudo teórico da magia divina, permanecendo ali por ao menos mais um mês. Por fim, deve elaborar uma teoria que una a origem das duas tradições mágicas e apresentá-la a um grupo de estudiosos sem que ninguém durma nem o chame de charlatão ou herege.</p>',
      poderes: [
        'Conjuração Unificada',
        'Conhecimento Adaptável',
        'Teurgia Aplicada',
        'Vontade Sobre Matéria',
        'Zênite Teúrgico'
      ]
    }),
    distMarca('Teurgista Hermético', 'Princípio Hermético', {
      page: 135,
      img: P.magiaPoder,
      description: '<p>O teurgista hermético supera as divisões tradicionais da magia.</p><p>Você é considerado um conjurador tanto arcano quanto divino, e suas magias são consideradas tanto arcanas quanto divinas.</p>'
    }),
    distPower('Teurgista Hermético', 'Conjuração Unificada', {
      page: 135,
      img: P.armaMagica,
      requisitos: 'treinado em Misticismo e Religião, habilidade Magias (arcanas), habilidade Magias (divinas).',
      description: '<p>Nas mãos do teurgista, a magia é uma só.</p><p>Escolha um entre seus atributos-chave de magias. Você pode usar esse atributo como atributo-chave de todas as suas magias e habilidades relacionadas a elas, exceto cálculo de PM. Entretanto, restrições que afetem qualquer um de seus tipos de magias (como o uso de armaduras e magias arcanas) passam a afetar ambos os tipos.</p>'
    }),
    distPower('Teurgista Hermético', 'Conhecimento Adaptável', {
      page: 135,
      execucao: 'reaction',
      custo: 1,
      img: P.grimorio,
      requisitos: 'Conjuração Unificada.',
      description: '<p>Conhecimento é conhecimento. Um teurgista sabe ler o divino através do arcano e o arcano através do divino.</p><p>Quando falha em um teste de Misticismo ou Religião, você pode gastar 1 PM para repetir esse teste usando a outra perícia (Misticismo para um teste de Religião e vice-versa).</p>'
    }),
    distPower('Teurgista Hermético', 'Teurgia Aplicada', {
      page: 135,
      img: P.essencia,
      requisitos: 'Conjuração Unificada.',
      description: '<p>Um teurgista nunca defere um estudo por outro, pois sabe que arcano e divino são um só.</p><p>Escolha duas de suas classes com a habilidade Magias, uma para magias arcanas e outra para magias divinas. Você soma seu total de poderes da distinção no seu nível de cada uma dessas classes (até o limite de seu nível de personagem) para determinar o total de PM que pode gastar nessas magias e os círculos máximos de magia a que tem acesso.</p>'
    }),
    distPower('Teurgista Hermético', 'Vontade Sobre Matéria', {
      page: 135,
      custo: 1,
      img: P.resistenciaMagia,
      requisitos: 'Teurgia Aplicada.',
      description: '<p>O teurgista aprende a lançar magias em sua forma mais pura.</p><p>Quando lança uma magia, você pode pagar +1 PM para que ela ignore imunidades e resistências baseadas em sua escola ou tipo (arcana ou divina).</p>'
    }),
    distPower('Teurgista Hermético', 'Zênite Teúrgico', {
      page: 135,
      img: P.explosaoChamas,
      requisitos: 'Conhecimento Adaptável, Teurgia Aplicada.',
      description: '<p>Fogo ou gelo? Em sua essência, magia é magia.</p><p>Quando lança uma magia que causa dano, você pode aplicar a ela efeitos específicos de um tipo de dano como se ela fosse de todos os tipos. Por exemplo, você pode usar um cetro elemental (fogo) com uma magia <em>Adaga Mental</em>.</p>'
    }),

    // =========================================================================
    // 10. TIBARITA (livro pp. 136–138)
    // =========================================================================
    distSummary('Tibarita', {
      page: 136,
      img: P.gema,
      marcaNome: 'Poder Monetário',
      lore: '<p>Devotos de Tibar que compreendem o aspecto transcendental do gasto, do consumo e do esbanjamento. Para eles, dinheiro parado é uma afronta ao Deus do Comércio — e gastar sem pensar no futuro lhes permite comprar aspectos da própria realidade.</p>',
      admissao: '<p>Apenas devotos de Tibar podem tentar. Após encontrar um tibarita ou texto sagrado que lhe ensine esse caminho, o candidato deve passar três meses gastando absolutamente tudo que ganha: nenhum tibar, barra de ouro ou objeto de escambo pode permanecer com ele por mais de um dia, nem ser doado. O gasto não pode ser utilitário — ao fim da jornada não pode possuir nada novo com utilidade prática em combate ou aventuras.</p><p>Durante esses três meses, deve também adquirir com dinheiro (nunca apenas com façanhas) uma experiência extravagante, uma obra de arte feita por um mestre e uma comida ou bebida única.</p>',
      poderes: [
        'O Preço do Sucesso',
        'Faro para Tesouro',
        'Gostei, Vou Comprar!',
        'Revirar os Bolsos',
        'Saúde Comprada'
      ]
    }),
    distMarca('Tibarita', 'Poder Monetário', {
      page: 138,
      img: P.braceleteOuro,
      description: '<p>Para o tibarita, gastar dinheiro é um ato de devoção e o motivo de sua existência.</p><p>Quando usa uma habilidade com um custo em PM, você pode consumir uma quantidade de tibares de ouro (limitada por seu Carisma). Cada TO consumido dessa forma paga 1 PM do custo da habilidade. Você pode consumir um número de TO por dia igual ao seu nível. Caso já possua essa habilidade, o limite de TO que você pode consumir por dia aumenta em +5.</p>'
    }),
    distPower('Tibarita', 'O Preço do Sucesso', {
      page: 138,
      img: P.gema,
      requisitos: 'devoto de Tibar, Car 3.',
      description: '<p>Quem tem dinheiro não tenta, consegue.</p><p>Quando vai fazer um teste de perícia, você pode comprar um resultado em vez de rolar um dado. Você deve gastar T$ 100 por número desejado no dado (um 18, por exemplo, custa T$ 1.800). Contudo, um resultado comprado dessa forma não é um sucesso automático (deve superar a CD etc.).</p>'
    }),
    distPower('Tibarita', 'Faro para Tesouro', {
      page: 138,
      img: P.anel,
      requisitos: 'O Preço do Sucesso.',
      description: '<p>Para ser capaz de gastar dinheiro, você deve ser capaz de ganhar.</p><p>Sempre que é feita uma rolagem para determinar a chance de você ganhar dinheiro e/ou a quantidade de dinheiro que será obtida (incluindo recompensas aleatórias e rolagens de tesouros), você rola duas vezes e escolhe entre um dos resultados.</p>'
    }),
    distPower('Tibarita', 'Gostei, Vou Comprar!', {
      page: 138,
      execucao: 'reaction',
      custo: 6,
      img: P.joia,
      requisitos: 'O Preço do Sucesso, deve ter gastado pelo menos T$ 100.000 ao longo de sua carreira de aventureiro.',
      description: '<p>Não há nada fora do alcance daqueles que podem pagar.</p><p>Quando uma criatura em alcance curto usa uma habilidade de classe que você possa ver, você pode gastar 6 PM para “comprar” essa habilidade. Até o fim da cena, você pode usá-la como uma habilidade de raça (se ela usar um atributo para algo, use seu Carisma). Se “comprar” outra habilidade, você perde a anterior. Habilidades de ameaças com o mesmo nome de habilidades de classe, bem como cada uma de suas magias, também podem ser “compradas” com este poder.</p>'
    }),
    distPower('Tibarita', 'Revirar os Bolsos', {
      page: 138,
      img: P.braceleteOuro,
      requisitos: 'O Preço do Sucesso.',
      description: '<p>“Então era aqui que estava essa algibeira!?”</p><p>A cada cena, o primeiro tibar de ouro que você consumir para pagar um custo em PM paga 1d4 PM desse custo.</p>'
    }),
    distPower('Tibarita', 'Saúde Comprada', {
      page: 138,
      execucao: 'full',
      img: P.curarFerimentos,
      requisitos: 'O Preço do Sucesso.',
      description: '<p>Tudo tem um preço, até mesmo a vida.</p><p>Você pode gastar uma ação completa e uma quantidade de tibares de ouro (limitada pelo seu Carisma) para “comprar” saúde para uma criatura adjacente. Para cada TO gasto, você recupera 3d8 PV da criatura ou remove uma de suas condições entre abalado, alquebrado, apavorado, atordoado, cego, confuso, enfeitiçado, esmorecido, exausto, fatigado, frustrado, pasmo e surdo.</p>'
    }),

    // =========================================================================
    // 11. TIRANO DO TERCEIRO (livro pp. 139–141)
    // =========================================================================
    distSummary('Tirano do Terceiro', {
      page: 139,
      img: deityIcon('Kallyadranoch'),
      marcaNome: 'Companheiro Dragão',
      lore: '<p>Terríveis guerreiros ligados a Kallyadranoch, o Deus dos Dragões, que dobram a vontade de um dragão jovem e o cavalgam como montaria. Soberbos e dominadores, manifestam aos poucos traços do próprio Terceiro.</p>',
      admissao: '<p>Apenas devotos de Kallyadranoch podem tentar. Existe um único passo, mas extremamente difícil: o candidato deve localizar um dragão jovem e, sem ajuda de companheiros, dobrar sua vontade, forçando-o a aceitá-lo como cavaleiro e mestre (seja pela força bruta, por juramentos sagrados, itens mágicos ou demonstração incontestável de superioridade). Feito isso, forma-se um vínculo místico inquebrável até a morte de um dos dois.</p>',
      poderes: [
        'Aspecto de Kallyadranoch',
        'Apoteose do Terceiro',
        'Dádivas do Dragão',
        'Ira Dracônica',
        'Sopro Compartilhado'
      ],
      extras: '<h3>Companheiro Dragão</h3><p>O companheiro dragão de um tirano do Terceiro é um parceiro montaria especial. Use as estatísticas de um grifo (<em>Tormenta20</em>, p. 262) destruidor iniciante, com o subtipo de criatura dragão. Alternativamente, com <em>Ameaças de Arton</em>, use um dragão jovem (p. 67).</p><p>Se você tiver pelo menos três poderes da distinção, ele se torna veterano; com todos os cinco poderes, se torna mestre e vira um dragão adulto: criatura Enorme que, além dos benefícios normais, fornece Aura Aterradora (CD Car) e recebe Metamorfose Dracônica (<em>Tormenta20</em>, p. 311). Assumir outras formas não altera suas habilidades de parceiro, mas dependendo da forma pode impedi-lo de servir como montaria.</p>'
    }),
    distMarca('Tirano do Terceiro', 'Companheiro Dragão', {
      page: 141,
      img: P.asas,
      description: '<p>Para o tirano, o primeiro passo é o elo com seu dragão.</p><p>Você recebe um companheiro dragão jovem (de um tipo à sua escolha) que serve a você como um parceiro montaria iniciante (veja o quadro na Distinção). Se o seu companheiro dragão morrer, você fica atordoado por 1 rodada. Um companheiro dragão morto pode ser substituído com uma ação entre aventuras.</p>'
    }),
    distPower('Tirano do Terceiro', 'Aspecto de Kallyadranoch', {
      page: 141,
      img: P.imunidadeDraconica,
      requisitos: 'devoto de Kallyadranoch, treinado em Cavalgar.',
      description: '<p>O corpo do tirano manifesta o elemento de seu companheiro dragão.</p><p>Você se torna imune à Aura Aterradora de dragões e recebe redução de dano 10 contra o tipo de dano do sopro do seu companheiro dragão. Além disso, se possuir o poder Escamas Dracônicas, os bônus fornecidos por ele aumentam para +5.</p>',
      effects: [
        effOff(
          'Aspecto de Kallyadranoch (RD 10 — Elemento do Dragão)',
          P.imunidadeDraconica,
          'Ative e ajuste a chave de resistência para o tipo de dano do sopro do companheiro dragão (ácido, eletricidade, fogo ou frio).',
          [{ key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '10' }]
        )
      ]
    }),
    distPower('Tirano do Terceiro', 'Apoteose do Terceiro', {
      page: 141,
      execucao: 'full',
      custo: 10,
      magico: true,
      img: P.metamorfoseDraconica,
      requisitos: 'Dádivas do Dragão, Sopro Compartilhado.',
      description: '<p>Graças à magia do Terceiro, o tirano e seu dragão podem se tornar verdadeiramente um.</p><p>Se estiver com seu companheiro dragão e sob efeito de Ira Dracônica, você pode gastar uma ação completa e 10 PM para se fundir a ele com duração sustentada. Você continua recebendo os benefícios de seu dragão, mas seu tipo muda para monstro e seu tamanho muda para Grande, e você recebe imunidade contra o tipo de dano do seu parceiro, deslocamento de voo 18m e +2 em Força, Constituição, Inteligência e Carisma (esse aumento não oferece PV, PM ou perícias adicionais). Além disso, recebe uma arma natural de mordida (1d8, crítico x2, perfuração); uma vez por rodada, quando usa a ação agredir para atacar com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo de mordida (se já possuir uma mordida, em vez disso seu dano aumenta em dois passos).</p>',
      effects: [
        effOff(
          'Apoteose do Terceiro (+2 For, Con, Int, Car; voo 18m)',
          P.metamorfoseDraconica,
          'Ative enquanto fundido ao companheiro dragão (não oferece PV, PM ou perícias adicionais; também concede tamanho Grande, imunidade elemental e mordida 1d8).',
          [
            { key: 'system.atributos.for.bonus', mode: 2, value: '2' },
            { key: 'system.atributos.con.bonus', mode: 2, value: '2' },
            { key: 'system.atributos.int.bonus', mode: 2, value: '2' },
            { key: 'system.atributos.car.bonus', mode: 2, value: '2' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '18' }
          ]
        )
      ]
    }),
    distPower('Tirano do Terceiro', 'Dádivas do Dragão', {
      page: 141,
      img: P.linhagemDraconica,
      requisitos: 'treinado em Religião, Ira Dracônica.',
      description: '<p>Um combatente devotado, o tirano é recompensado com uma fração de poder divino.</p><p>Você aprende e pode lançar uma magia divina de 1º círculo à sua escolha (atributo-chave Sabedoria). A cada dois outros poderes da distinção, você aprende uma magia divina de 1º círculo adicional. Se for um conjurador divino, essas magias podem ser de qualquer círculo a que tenha acesso.</p>'
    }),
    distPower('Tirano do Terceiro', 'Ira Dracônica', {
      page: 141,
      custo: 3,
      img: P.denteDragao,
      requisitos: 'treinado em Luta, Aspecto de Kallyadranoch.',
      description: '<p>Os músculos do tirano incham enquanto energia arcana corre em suas veias.</p><p>Você pode gastar 3 PM para invocar o aspecto combativo de Kallyadranoch até o fim da cena. Você recebe redução de dano 5 e +2 em testes de ataque, rolagens de dano e na CD de seu Sopro Compartilhado e de suas habilidades mágicas.</p>',
      effects: [
        effOff(
          'Ira Dracônica (RD 5, +2 ataque, dano e CD)',
          P.denteDragao,
          'Ative enquanto sob efeito de Ira Dracônica até o fim da cena.',
          [
            { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' },
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '2' },
            { key: 'system.attributes.cd', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower('Tirano do Terceiro', 'Sopro Compartilhado', {
      page: 141,
      img: P.cospeChamas,
      requisitos: 'Ira Dracônica.',
      description: '<p>A respiração do tirano exala magia elemental.</p><p>Você recebe o poder concedido Baforada Dracônica (p. 42) para o elemento do sopro de seu companheiro dragão. Se você já possui esse poder, seu dano total aumenta em mais dois dados e, quando usa seu sopro, você pode escolher entre afetar uma criatura em alcance médio ou todas as criaturas em um cone de 6m.</p>'
    })
  ];
}

module.exports = buildDistincoes2;
