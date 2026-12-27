#!/usr/bin/env node
/**
 * Distinções (Parte 2 de 2) declarativas v3.3.0 — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA)
 * Capítulo 2: Distinções (PDF pp. 162–215; livro pp. 160–213)
 *
 * Cobre as últimas 18 Distinções:
 *  - 18 entradas Distinção: <Nome> (lore, quadros/regras & Admissão + distMeta)
 *  - 18 poderes standalone Marca da Distinção: <Nome da Marca>
 *  - 92 poderes de Distinção
 * Total: 128 itens
 *
 *  1. Escapista Magnífico (pp. 160–162) — 5 poderes
 *  2. Gigante Furioso (pp. 163–165) — 5 poderes
 *  3. Ginete de Namalkah (pp. 166–168) — 5 poderes
 *  4. Guerreiro Mágico (pp. 169–171) — 5 poderes
 *  5. Infiltrador de Wynlla (pp. 172–174) — 6 poderes
 *  6. Mago da Ordem do Vazio (pp. 175–177) — 5 poderes
 *  7. Mago de Batalha de Wynlla (pp. 178–180) — 5 poderes
 *  8. Médico de Salistick (pp. 181–183) — 5 poderes
 *  9. Mestre Bêbado (pp. 184–186) — 5 poderes
 * 10. Mestre Cozinheiro (pp. 187–189) — 5 poderes
 * 11. Mestre dos Desejos (pp. 190–192) — 5 poderes
 * 12. Mestre Mahou-Jutsu (pp. 193–195) — 5 poderes
 * 13. Mosqueteiro de Rishantor (pp. 196–198) — 5 poderes
 * 14. Mutagenista (pp. 199–201) — 5 poderes
 * 15. Pistoleiro de Smokestone (pp. 202–204) — 6 poderes
 * 16. Professor de Magia (pp. 205–207) — 5 poderes
 * 17. Senador (pp. 208–210) — 5 poderes
 * 18. Vigarista (pp. 211–213) — 5 poderes
 */

const { makePowerEntry, buildActiveEffect } = require('./helpers');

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

function distSummary(nome, { page, img, lore, admissao, marcaNome, extras = '' }) {
  const html = [
    lore ? (lore.startsWith('<') ? lore : `<p>${lore}</p>`) : '',
    '<h3>Admissão</h3>',
    admissao.startsWith('<') ? admissao : `<p>${admissao}</p>`,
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
    folderPath: ['Geral', 'Geral', 'Distinções'],
    effects: []
  });
  entry.distMeta = { marcaNome: `Marca da Distinção: ${marcaNome}` };
  return entry;
}

function distMarca(distincao, marcaNome, {
  page,
  img,
  description,
  magico = false,
  extraTags = [],
  effects = []
}) {
  const baseDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${baseDesc}<p><em>Efeito mágico.</em></p>` : baseDesc;
  return makePowerEntry({
    name: `Marca da Distinção: ${marcaNome}`,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao: 'passive',
    custo: 0,
    description: finalDesc,
    img,
    page,
    tags: ['Distinção', 'Marca da Distinção', distincao, ...extraTags],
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
  img,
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

// ---------------------------------------------------------------------------
// 1. Escapista Magnífico (PDF pp. 162–164 | livro pp. 160–162)
// ---------------------------------------------------------------------------
function buildEscapistaMagnifico() {
  const D = 'Escapista Magnífico';
  const marca = 'Vantagem Secreta';
  return [
    distSummary(D, {
      page: 162,
      img: 'systems/tormenta20/icons/poderes/concedidos-trapaca.webp',
      lore: '<p>Os ladinos muitas vezes acreditam ser os maiores mestres da furtividade e da fuga — e os escapistas magníficos querem que continuem nessa ilusão. Treinados em segredo pela lendária <strong>Guilda sem Nome</strong>, são espiões supremos e sobreviventes insuperáveis, capazes de agir à vista de todos parecendo tolos ou inofensivos.</p>',
      admissao: '<p>Um candidato não escolhe ser treinado sem antes ser escolhido pela <strong>Guilda sem Nome</strong>, sociedade secreta de infiltradores e ladrões de Valkaria. Ele deve possuir algum “defeito” muito evidente que o torne comum, ordinário ou discreto (ferimento permanente, idade avançada/infantil ou incômodo constante, como roupas com guizos). Aceito, deve pagar um preço elevado em dinheiro ou serviços e passar seis meses (que podem ser divididos) na sede da Guilda em Valkaria. O candidato nunca pode revelar seu treinamento a ninguém — nem a seus companheiros — nem “corrigir” seu defeito aparente; quebrar qualquer uma dessas regras encerra o treinamento ou remove todas as capacidades adquiridas.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 162,
      img: 'systems/tormenta20/icons/itens/itens-magicos/chapeu-do-disfarse.webp',
      description: 'Escolha uma de suas fontes de penalidades (como uma habilidade racial, um poder da Tormenta ou uma complicação). Você não sofre as penalidades da fonte escolhida.',
      effects: [
        effOff('Vantagem Secreta (Ignora 1 fonte de penalidades)', 'systems/tormenta20/icons/itens/itens-magicos/chapeu-do-disfarse.webp', 'Situacional: escolha uma fonte de penalidades (habilidade racial, poder da Tormenta ou complicação) e desative seus efeitos negativos.', [])
      ]
    }),
    distPower(D, 'Não Há Ninguém Aqui', {
      page: 162,
      execucao: 'free',
      custo: 2,
      img: 'systems/tormenta20/icons/itens/gerais/po-do-desaparecimento.webp',
      description: 'Você pode gastar 2 PM para se esconder mesmo sem camuflagem ou cobertura disponível. Se tiver o poder Camuflagem, além disso a penalidade em Furtividade para se esconder quando realiza uma ação chamativa é reduzida à metade (aplicado depois de outras reduções).',
      requisitos: 'Aparência Inofensiva, Escapista.'
    }),
    distPower(D, 'Aparência Insignificante', {
      page: 162,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/andrajos-de-aldeao.webp',
      description: 'Você soma seu total de poderes da distinção na CD para resistir ao seu poder Aparência Inofensiva. Além disso, a cada cena, pode usar esse poder uma vez contra cada inimigo (em vez de apenas uma vez).',
      requisitos: 'Não Há Ninguém Aqui.'
    }),
    distPower(D, 'Fujão', {
      page: 162,
      execucao: 'reaction',
      custo: 2,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao.webp',
      description: 'Quando é atingido por um ataque ou um efeito que exija um teste de resistência, você pode gastar 2 PM para fazer uma pirueta defensiva. Faça um teste de Acrobacia para escapar e use esse resultado no lugar de sua Defesa contra esse ataque, ou do teste de resistência contra o efeito.',
      requisitos: 'treinado em Acrobacia, Não Há Ninguém Aqui.'
    }),
    distPower(D, 'Mão Leve', {
      page: 162,
      execucao: 'free',
      custo: 2,
      img: 'systems/tormenta20/icons/itens/itens-magicos/luvas-da-delicadeza.webp',
      description: 'Quando faz a manobra desarmar, você pode gastar 2 PM para substituir o teste de Luta por Ladinagem. Se vencer o teste de manobra e estiver com ao menos uma mão livre, pode ficar com o item na mão.',
      requisitos: 'Não Há Ninguém Aqui.'
    }),
    distPower(D, 'Peguei um Bobo', {
      page: 162,
      execucao: 'action',
      custo: 2,
      img: 'systems/tormenta20/icons/magias/comando.webp',
      description: 'Você pode gastar uma ação padrão e 2 PM para gerar o efeito da magia Comando (CD Car, +1 para cada dois outros poderes da distinção), ignorando a restrição de tipo de criatura. Este não é um efeito de encantamento ou mental, nem uma habilidade mágica, e provém da sua capacidade de enganar outras pessoas (veja “Magias Simuladas”, p. 44).',
      requisitos: 'Aparência Insignificante.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 2. Gigante Furioso (PDF pp. 165–167 | livro pp. 163–165)
// ---------------------------------------------------------------------------
function buildGiganteFurioso() {
  const D = 'Gigante Furioso';
  const marca = 'Desprezar os Pequenos';
  return [
    distSummary(D, {
      page: 165,
      img: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
      lore: '<p>Herdando tradições sangrentas que remontam à Era de Megalokk e ao reino ancestral de Ked’Rach, os gigantes furiosos canalizam sua ira até romper as limitações do próprio corpo, erguendo-se como colossos imparáveis que desprezam criaturas menores.</p>',
      admissao: '<p>O candidato deve ouvir falar do ritual ancestral (com xamãs de Megalokk ou tradições orais) e derrotar um gigante — ou outro monstro muito maior que ele — em combate corporal, podendo ser auxiliado por companheiros desde que a criatura seja um perigo real e o candidato seja um dos maiores responsáveis pela vitória. Em seguida, deve devorar o coração da criatura cru, ainda quente e inteiro, sem vomitá-lo. Por fim, deve apresentar o cadáver a um clérigo ou druida de Megalokk para um ritual sangrento de transferência e provação (ou sobreviver a uma provação equivalente enviada diretamente pelo próprio Megalokk).</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 165,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/resistencia-dano.webp',
      description: 'Ao passar pelo ritual de transformação, o gigante furioso adquire uma resistência sobrenatural contra seres menores. Contra atacantes menores que você, você recebe redução de dano 2 por categoria de tamanho de diferença entre os dois (por exemplo, se for Enorme, você recebe RD 6 contra ataques de criaturas Pequenas).',
      effects: [
        effOff(
          'Desprezar os Pequenos (RD 2 base)',
          'systems/tormenta20/icons/poderes/classes/combatentes/resistencia-dano.webp',
          'Ativo contra atacantes menores. Ajuste para RD 2 por categoria de tamanho de diferença.',
          [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Fúria dos Gigantes', {
      page: 165,
      execucao: 'free',
      custo: 2,
      magico: true,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/furia-titanica.webp',
      description: 'Quando entra em fúria, você pode gastar 2 PM para aumentar seu tamanho em uma categoria; isso aumenta sua Força em +2 e faz com que seu equipamento aumente para o tamanho adequado. O aumento de tamanho dura até sua fúria terminar. Para cada dois outros poderes da distinção, você pode gastar +2 PM para aumentar seu tamanho em uma categoria adicional, aumentando o bônus na Força em +2. Seu tamanho com este poder nunca pode ser maior que o da maior criatura que você já matou.',
      requisitos: 'Con 3, treinado em Fortitude, Fúria.',
      effects: [
        effOff(
          'Fúria dos Gigantes (+2 Força, +1 tamanho)',
          'systems/tormenta20/icons/poderes/classes/combatentes/furia-titanica.webp',
          'Aumento base de 1 categoria de tamanho (ajuste manualmente para +2 por dois outros poderes da distinção).',
          [{ key: 'system.atributos.for.bonus', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Arremesso de Rochas', {
      page: 165,
      execucao: 'move',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/ameacas/quebrar-tudo.webp',
      description: 'Enquanto estiver em fúria, você pode gastar uma ação de movimento e 1 PM para arrancar uma rocha do chão e arremessá-la contra seus oponentes. Trate essa rocha como uma arma de arremesso com alcance médio (dano 1d12 impacto, crítico x2) que atinge todas as criaturas em um quadrado com 4,5m de lado. Para atacar com a rocha, faça um ataque à distância e compare-o com a Defesa de cada criatura na área. Então faça uma única rolagem de dano e aplique-a em cada inimigo atingido. Para cada categoria de tamanho que você tiver acima de Médio, o dano da rocha aumenta em +1d12.',
      requisitos: 'Fúria dos Gigantes.'
    }),
    distPower(D, 'Golpes Pesados', {
      page: 165,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/ameacas/pancada.webp',
      description: 'Quando faz um ataque corpo a corpo em fúria, você pode gastar 1 PM. Se fizer isso e acertar o ataque, além do dano você faz uma manobra empurrar contra o alvo como uma ação livre (use o resultado do ataque como o teste de manobra). Se houver uma parede ou outro objeto sólido (não uma criatura) no caminho do alvo, ele sofre 1d12 pontos de dano de impacto para cada 3m que for empurrado. Se você possuir o poder Ataque Pesado e usá-lo nesse ataque para empurrar, você executa uma única manobra, mas recebe +5 no teste de manobra.',
      requisitos: 'Fúria dos Gigantes.'
    }),
    distPower(D, 'Salto Tectônico', {
      page: 165,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
      description: 'Quando usa Terremoto da Fúria, como parte da ação para usar esse poder você pode saltar, aterrissando em um ponto qualquer em alcance médio e desencadeando uma onda de choque que fortalece o terremoto. Faça um teste de Atletismo (CD 10). Se passar, você aumenta o raio do terremoto em +3m e seu dano em +2d12. Além disso, para cada 10 pontos em que o resultado superar a CD, o raio do terremoto aumenta em +3m.',
      requisitos: 'treinamento em Atletismo, Terremoto da Fúria.'
    }),
    distPower(D, 'Terremoto da Fúria', {
      page: 165,
      execucao: 'move',
      custo: 3,
      img: 'systems/tormenta20/icons/magias/terremoto.webp',
      description: 'Quando está em fúria, você pode gastar uma ação de movimento e 3 PM para pisotear o chão, gerando uma onda de choque em um raio de 9m ao seu redor. Criaturas na área sofrem dano de impacto igual a 1d12 + sua Força e ficam caídas (Fort CD For reduz à metade e evita a condição). Para cada categoria de tamanho acima de Médio que você tiver, o dano aumenta em +1d12.',
      requisitos: 'Fúria dos Gigantes.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 3. Ginete de Namalkah (PDF pp. 168–170 | livro pp. 166–168)
// ---------------------------------------------------------------------------
function buildGineteDeNamalkah() {
  const D = 'Ginete de Namalkah';
  const marca = 'Amalkhan';
  return [
    distSummary(D, {
      page: 168,
      img: 'systems/tormenta20/icons/itens/gerais/cavalo.webp',
      lore: '<p>Em Namalkah, o vento corre pelas planícies sem fim abençoando os orgulhosos cavaleiros que peregrinam pelos pagos de sua querência. O ginete de Namalkah é o mais formidável desses cavaleiros, unido por um laço quase sobrenatural ao seu irmão equestre.</p>',
      admissao: '<p>Apenas nativos de <strong>Namalkah</strong> ou pessoas que tenham passado seus anos formativos lá podem se tornar ginetes de Namalkah, recebendo seu irmão cavalo ainda na infância. O candidato deve encontrar um mentor ginete, juntar-se a seu tropel e percorrer todos os principais pontos de interesse do reino. Em seguida, deve deixar Namalkah com seu cavalo, viver ao menos uma longa aventura e visitar pelo menos três outros reinos ou territórios além-Reinado. Durante a jornada, deve vencer uma corrida em cancha reta e domar um animal xucro sozinho, além de derrotar um monstro poderoso (podendo ter ajuda do grupo), mantendo seu irmão cavalo vivo. Ao retornar, deve relatar os feitos ao mentor em volta de uma fogueira com postura humilde.</p>',
      marcaNome: marca,
      extras: '<h3>Irmão Cavalo</h3><p>Um irmão cavalo é um parceiro montaria com quem o ginete possui forte vínculo fraterno (adquirido por habilidade como Montaria ou Montaria Sagrada, ou pela história). É indispensável para a admissão. Se perder seu irmão cavalo, você pode transformar outro parceiro cavalo em seu irmão com uma ação entre aventuras.</p>'
    }),
    distMarca(D, marca, {
      page: 168,
      img: 'systems/tormenta20/icons/itens/gerais/sela.webp',
      description: '<p><em>Esse termo é uma das palavras que forma o nome do reino dos cavalos, e descreve ao mesmo tempo saudade e irmandade.</em></p><p>Você e seu irmão cavalo desenvolvem um profundo laço de irmandade. Ele passa a fornecer +1 na Defesa e em Reflexos, além de seus outros benefícios.</p>',
      effects: [
        effOff(
          'Amalkhan (+1 Defesa, +1 Reflexos)',
          'systems/tormenta20/icons/itens/gerais/sela.webp',
          'Ativo enquanto acompanhado/montado com seu irmão cavalo.',
          [
            { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower(D, 'Irmão Campestre', {
      page: 168,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-montaria.webp',
      description: 'Quando faz um teste de perícia enquanto está montado em seu irmão cavalo, você pode gastar 1 PM para receber um bônus de +2 nesse teste. Para cada nível de parceiro da montaria acima de iniciante, você pode gastar +1 PM para aumentar esse bônus em +2.',
      requisitos: 'Ginete, ter um irmão cavalo.',
      effects: [
        effOff(
          'Irmão Campestre (+2 em perícias base)',
          'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-montaria.webp',
          'Ativo ao gastar 1 PM montado no irmão cavalo (+2 por PM adicional conforme nível do parceiro).',
          [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Caminho das Coxilhas', {
      page: 168,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/ferraduras-da-velocidade.webp',
      description: 'O nível de parceiro de seu irmão cavalo aumenta em um (de iniciante para veterano ou de veterano para mestre). Se ele já for um parceiro mestre, esse aumento se aplica a outro de seus tipos. Além disso, enquanto estiver montando seu irmão cavalo, você pode substituir testes de perícias originalmente baseadas em Destreza por testes de Cavalgar.',
      requisitos: 'Cavaleiro Rústico.'
    }),
    distPower(D, 'Cavaleiro Rústico', {
      page: 168,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-montaria.webp',
      description: 'Você soma sua Sabedoria na Defesa e seu irmão cavalo recebe os benefícios de um parceiro guardião iniciante. Este poder exige liberdade de movimentos; você não pode usá-lo se estiver de armadura pesada ou imóvel.',
      requisitos: 'Sab 1, Irmão Campestre.',
      effects: [
        effOff(
          'Cavaleiro Rústico (+Sab na Defesa)',
          'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-montaria.webp',
          'Soma Sabedoria na Defesa enquanto não estiver de armadura pesada ou imóvel.',
          [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '@sab' }]
        )
      ]
    }),
    distPower(D, 'Coice', {
      page: 168,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/ameacas/cascos.webp',
      description: 'Enquanto estiver montado em seu irmão cavalo, você pode usar uma arma natural de cascos (1d8, crítico x2, impacto). Uma vez por rodada, quando usa as ações agredir ou investida montada para atacar com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com os cascos. O dano dos cascos aumenta em um passo para cada nível do irmão cavalo acima de iniciante.',
      requisitos: 'treinado em Luta ou Pontaria, Irmão Campestre.'
    }),
    distPower(D, 'Irmãos Inseparáveis', {
      page: 168,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/ligacao-telepatica.webp',
      description: 'O nível de parceiro de seu irmão cavalo aumenta em um (de veterano para mestre). Se ele já for um parceiro mestre, esse aumento se aplica a outro de seus tipos. Além disso, a conexão entre vocês permite que se comuniquem telepaticamente enquanto estiverem em alcance longo um do outro.',
      requisitos: 'Caminho das Coxilhas.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 4. Guerreiro Mágico (PDF pp. 171–173 | livro pp. 169–171)
// ---------------------------------------------------------------------------
function buildGuerreiroMagico() {
  const D = 'Guerreiro Mágico';
  const marca = 'Arma Arcana';
  return [
    distSummary(D, {
      page: 170,
      img: 'systems/tormenta20/icons/poderes/concedidos-guerra.webp',
      lore: '<p>Para a maioria dos arcanistas, magia e armadura são incompatíveis. Os guerreiros mágicos desafiam essa máxima, unindo o poder arcano concedido por Wynna à força protetiva do aço e à disciplina marcial das lâminas em um único estilo letal.</p>',
      admissao: '<p>O candidato deve estudar, em separado, os caminhos arcanos e os caminhos da guerra (não bastando combiná-los previamente como bardo ou golpe pessoal). Deve então ser aceito em uma instituição que ensine a disciplina (como a Academia Arcana, ou centros de ensino em Wynlla ou Ubani) e suportar um mês de treinamento físico e arcano extremamente intenso. Menos de um quarto dos alunos passa nas provas na primeira tentativa; em caso de falha, deve permanecer meses adicionais até ser aprovado.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 170,
      img: 'systems/tormenta20/icons/magias/arma-magica.webp',
      description: '<p><em>Para o guerreiro mágico, esgrima e magia se unem no mesmo movimento.</em></p><p>Quando lança uma magia empunhando uma arma corpo a corpo, você recebe +2 na rolagem de dano da magia e pode usar a mão que empunha a arma para executar os gestos dela.</p>',
      effects: [
        effOff(
          'Arma Arcana (+2 dano de magia)',
          'systems/tormenta20/icons/magias/arma-magica.webp',
          'Ativo quando lança magia empunhando arma corpo a corpo.',
          [{ key: 'system.modificadores.dano.mag', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Estilo de Combate Arcano', {
      page: 171,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
      description: 'Escolha um estilo de combate entre Encouraçado Místico e Dançarino Marcial. Uma vez feita, essa escolha não pode ser mudada. Se escolher Encouraçado Místico, você pode lançar magias arcanas vestindo armaduras sem precisar de testes de Misticismo e recebe +1 em testes de resistência se estiver de armadura. Se escolher Dançarino Marcial, você recebe +1 na Defesa e em rolagens de dano com armas. Em ambos os casos, os bônus aumentam em +1 para cada outro poder da distinção que você tiver.',
      requisitos: 'habilidade de classe Magias, treinado em Luta.',
      effects: [
        effOff(
          'Encouraçado Místico (+1 Resistências)',
          'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
          'Ative se escolheu Encouraçado Místico e está de armadura. Some +1 por outro poder da distinção.',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }]
        ),
        effOff(
          'Dançarino Marcial (+1 Defesa e Dano)',
          'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
          'Ative se escolheu Dançarino Marcial. Some +1 por outro poder da distinção.',
          [
            { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower(D, 'Aparar Magia', {
      page: 171,
      execucao: 'reaction',
      custo: 2,
      img: 'systems/tormenta20/icons/itens/itens-magicos/escudo-do-conjurador.webp',
      description: 'Uma vez por rodada, quando falha em um teste de resistência contra uma habilidade mágica, você pode gastar 2 PM para fazer um teste de ataque e usar seu resultado como o valor do teste de resistência. Se o resultado do ataque superar a CD do efeito por 10 ou mais, você evita totalmente o efeito e o reflete contra a fonte, que passa a ser afetada em seu lugar (outras partes do efeito, como outros alvos ou o resto de sua área, não são afetadas).',
      requisitos: 'Fogo e Aço.'
    }),
    distPower(D, 'Ataque Arcano', {
      page: 171,
      execucao: 'free',
      custo: 2,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
      description: 'Uma vez por rodada, quando faz um ataque corpo a corpo, você pode gastar 2 PM para desferir um ataque arcano. Se fizer isso e acertar o ataque, você pode lançar uma magia que tenha como alvo uma criatura ou que afete uma área como ação livre, tendo como alvo ou centro de sua área a criatura atingida. Apenas magias com execução de movimento ou padrão podem ser lançadas dessa forma.',
      requisitos: 'Fogo e Aço.'
    }),
    distPower(D, 'Fogo e Aço', {
      page: 171,
      execucao: 'passive',
      custo: 0,
      magico: true,
      img: 'systems/tormenta20/icons/itens/itens-magicos/lamina-da-luz.webp',
      description: 'Quando lança uma magia, você recebe um bônus em testes de ataque e rolagens de dano com armas igual ao círculo da magia lançada até o fim do seu próximo turno.',
      requisitos: 'Estilo de Combate Arcano.',
      effects: [
        effOff(
          'Fogo e Aço (+1 Ataque e Dano base)',
          'systems/tormenta20/icons/itens/itens-magicos/lamina-da-luz.webp',
          'Ativo até o fim do próximo turno após lançar magia (ajuste o valor para o círculo da magia lançada).',
          [
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower(D, 'Preparação Veloz', {
      page: 171,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/velocidade.webp',
      description: 'Na primeira rodada de um combate, você pode lançar uma magia com alcance pessoal como uma ação livre.',
      requisitos: 'Fogo e Aço.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 5. Infiltrador de Wynlla (PDF pp. 174–176 | livro pp. 172–174)
// ---------------------------------------------------------------------------
function buildInfiltradorDeWynlla() {
  const D = 'Infiltrador de Wynlla';
  const marca = 'Ladinagem Mágica';
  return [
    distSummary(D, {
      page: 174,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
      lore: '<p>Por trás das torres e academias arcanas de Wynlla, nobres disputam poder em intrigas implacáveis. Para agir onde os Magos de Batalha não podem entrar, operam os infiltradores de Wynlla — especialistas que mesclam ladinagem refinada e magia arcana sutil.</p>',
      admissao: '<p>Exige capacidade de lançar magia arcana e treinamento exclusivo no Reino da Magia. Forasteiros precisam primeiro conquistar a confiança de um patrono em Wynlla. O candidato deve localizar uma organização secreta (por investigação e intuição), provar talentos arcanos, furtivos e de enganação invadindo locais protegidos por armadilhas mágicas e cumprir missões fora de Wynlla (etiqueta, furtividade, arrombamento e fuga) usando magia arcana, sem revelar demais sobre seu patrono. Concluídas as missões, é reconhecido em segredo como infiltrador.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 174,
      img: 'systems/tormenta20/icons/magias/telecinesia.webp',
      magico: true,
      description: '<p><em>Tudo surge no lugar certo na hora certa… quando você dispõe da magia certa.</em></p><p>Você cria um fluxo de energia capaz de manipular pequenos itens próximos. Você pode gastar uma ação de movimento para mover um objeto em alcance curto até 9m em qualquer direção (você só pode mover objetos que poderia manusear com uma mão). Além disso, pode gastar 1 PM para fazer um teste de Ladinagem para abrir fechaduras, ocultar itens, punga ou sabotar em alcance curto.</p>',
      effects: [
        effOff('Ladinagem Mágica (Mover/Ladinagem em alcance curto)', 'systems/tormenta20/icons/magias/telecinesia.webp', 'Ação de movimento: move objeto leve até 9m (alcance curto). 1 PM: teste de Ladinagem à distância (alcance curto).', [])
      ]
    }),
    distPower(D, 'Trapaça Arcana', {
      page: 174,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/gazua.webp',
      description: 'Você pode lançar magias arcanas de 1º círculo. Se tiver pelo menos três poderes da distinção, pode lançar também magias de 2º círculo. Você começa com duas magias de 1º círculo e, a cada outro poder da distinção, aprende uma magia de qualquer círculo que possa lançar. Você pode lançar essas magias vestindo armaduras leves sem precisar de testes de Misticismo. Seu atributo-chave para essas magias é Inteligência.',
      requisitos: 'treinado em Enganação, Ladinagem e Misticismo, capacidade de lançar pelo menos uma magia arcana.'
    }),
    distPower(D, 'Conjuração Furtiva', {
      page: 174,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/manto-de-sombras.webp',
      description: 'Criaturas desprevenidas sofrem uma penalidade de –5 em testes de resistência contra suas habilidades mágicas.',
      requisitos: 'treinado em Furtividade, Magia Traiçoeira.'
    }),
    distPower(D, 'Criar Armadilha Mágica', {
      page: 174,
      execucao: 'passive',
      custo: 0,
      magico: true,
      img: 'systems/tormenta20/icons/magias/runa-de-protecao.webp',
      description: 'Você aprende a magia Conjurar Armadilha (p. 252) como uma de suas magias arcanas. Se aprender essa magia novamente, seu custo diminui em –1 PM.',
      requisitos: 'Trapaça Arcana.'
    }),
    distPower(D, 'Disfarce Mental', {
      page: 174,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/disfarce-ilusorio.webp',
      description: 'Você pode usar Inteligência no lugar de Carisma para Enganação. Quando usa Disfarce Ilusório em si mesmo, você pode usar Inteligência no lugar do atributo-chave de uma perícia a sua escolha, adequada ao disfarce escolhido, e recebe +5 em testes de resistência contra efeitos mágicos de adivinhação.',
      requisitos: 'Trapaça Arcana, Disfarce Ilusório.',
      effects: [
        effOn(
          'Disfarce Mental (Int em Enganação)',
          'systems/tormenta20/icons/magias/disfarce-ilusorio.webp',
          'Substitui Carisma por Inteligência como atributo-chave de Enganação.',
          [{ key: 'system.pericias.enga.atributo', mode: 5, value: 'int' }]
        ),
        effOff(
          'Disfarce Mental (+5 Resistência vs. Adivinhação)',
          'systems/tormenta20/icons/magias/disfarce-ilusorio.webp',
          'Ativo contra efeitos mágicos de adivinhação enquanto estiver sob Disfarce Ilusório.',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }]
        )
      ]
    }),
    distPower(D, 'Enganar Item Mágico', {
      page: 174,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/anel-refletor.webp',
      description: 'Quando lança uma magia através de um item mágico que só permite o uso de aprimoramentos caso você conheça a magia, você pode usá-los mesmo sem conhecê-la. Além disso, pode ativar itens mágicos sem cumprir requisitos de raça, classe e devoção.',
      requisitos: 'Trapaça Arcana.'
    }),
    distPower(D, 'Magia Traiçoeira', {
      page: 174,
      execucao: 'free',
      custo: 2,
      extraTags: ['Aprimoramento'],
      img: 'systems/tormenta20/icons/itens/itens-magicos/punhal-traicoeiro.webp',
      description: 'Quando lança uma magia de dano em um ou mais alvos desprevenidos, você pode usar seu ataque furtivo com ela em um deles. Custo: +2 PM.',
      requisitos: 'Ataque Furtivo 3d6, Disfarce Mental.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 6. Mago da Ordem do Vazio (PDF pp. 177–179 | livro pp. 175–177)
// ---------------------------------------------------------------------------
function buildMagoDaOrdemDoVazio() {
  const D = 'Mago da Ordem do Vazio';
  const marca = 'Componente Especial';
  return [
    distSummary(D, {
      page: 176,
      img: 'systems/tormenta20/icons/poderes/magia.webp',
      lore: '<p>Enquanto escolas tradicionais de magia se apoiam em protocolos rígidos e fórmulas consolidadas, os magos da Ordem do Vazio abraçam o desvio heterodoxo — empregando componentes banais e experimentos arriscados para dobrar a dádiva volúvel de Wynna além dos limites convencionais.</p>',
      admissao: '<p>Sem sede ativa atualmente, o candidato deve ser um arcanista experiente e redescobrir o método de forma autodidata. Deve escolher um <strong>componente especial único</strong> (que não seja usado por nenhum outro mago do Vazio) e passar meses lançando todas as suas magias usando-o como catalisador sem benefício algum — e sem usar outros catalisadores — até vencer três desafios arcanos avançados. Lançar qualquer magia sem o componente obriga a escolher outro e recomeçar.</p>',
      marcaNome: marca,
      extras: '<h3>Componentes Especiais</h3><p>Um material mundano de preço insignificante (retalhos de tecido, pedaços de queijo, fios de cabelo etc.) empunhado como componente material e consumido da mesma maneira. Uma vez por dia você reúne um punhado enquanto executa outras tarefas; dedicando um dia inteiro encontra 1d3+1 punhados. Cada punhado ocupa 1 espaço e basta para 5 magias.</p>'
    }),
    distMarca(D, marca, {
      page: 176,
      img: 'systems/tormenta20/icons/itens/gerais/componentes-materiais.webp',
      description: '<p><em>“Usamos meios alternativos de conjuração, em honra a Wynna.”</em></p><p>Para lançar magias arcanas, você precisa gastar um componente especial (veja quadro na entrada da distinção), que funciona como um componente material. Se não tiver seu componente especial, você não consegue lançar suas magias. Contudo, quando lança uma magia usando seu componente especial, a CD para resistir a ela aumenta em +2.</p>',
      effects: [
        effOff(
          'Componente Especial (+2 CD de magias)',
          'systems/tormenta20/icons/itens/gerais/componentes-materiais.webp',
          'Ativo ao lançar magias arcanas usando seu componente especial.',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Magia Experimental', {
      page: 177,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/engenho-de-mana.webp',
      description: '<p>Quando lança uma magia, você pode fazer um teste de Misticismo (CD 15 + o custo em PM da magia) para alterar seu funcionamento. Se passar, a magia recebe um dos benefícios a seguir, a sua escolha (ou dois, se o resultado for 20 natural):</p><ul><li>Escolha um poder de aprimoramento que você não possui. Você aplica os efeitos desse poder à magia, pagando seu custo adicional em PM.</li><li>Escolha um poder de aprimoramento que você possui. Você aplica os efeitos desse poder à magia, sem custo adicional.</li><li>O custo da magia diminui em –1 PM (cumulativo com outras reduções de custo).</li></ul><p>Se você falhar no teste de Misticismo, entretanto, a magia não tem efeito, mas você paga o custo dela mesmo assim. Se o resultado do teste for 1 natural, além disso você gera uma explosão arcana que atinge um raio de 9m; criaturas e objetos soltos nessa área sofrem 2d8 pontos de dano de essência por círculo da magia (Reflexos CD da magia reduz à metade; você mesmo não tem direito ao teste de resistência!).</p>',
      requisitos: 'habilidade de classe Magias, treinado em Misticismo, um poder de aprimoramento.'
    }),
    distPower(D, 'Conhecimento Obscuro', {
      page: 177,
      execucao: 'free',
      custo: 2,
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: 'Quando vai fazer um teste de perícia, você pode gastar 2 PM para substituí-la por Misticismo (isso permite fazer testes de perícias que exijam treinamento mesmo sem ser treinado nelas). A cada vez que usar este poder novamente na mesma cena, você fica fatigado (essa condição é cumulativa e o afeta mesmo que você seja imune a ela).',
      requisitos: 'Magia Experimental.'
    }),
    distPower(D, 'Exercitar os Músculos Arcanos', {
      page: 177,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/selo-de-mana.webp',
      description: 'Você pode executar uma rápida série de exercícios mágicos, evocando o treinamento de seus fundamentos arcanos. O custo da sua próxima magia lançada nessa cena diminui em –1 PM (cumulativo com outras reduções de custo). A cada vez que usar este poder novamente na mesma cena, você fica fatigado (essa condição é cumulativa e o afeta mesmo que você seja imune a ela).',
      requisitos: 'Magia Experimental.',
      effects: [
        effOff(
          'Exercitar os Músculos Arcanos (–1 PM)',
          'systems/tormenta20/icons/magias/selo-de-mana.webp',
          'Ativo para a próxima magia lançada na cena (cumulativo; usos repetidos impõem fatigado).',
          [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        )
      ]
    }),
    distPower(D, 'Ingrediente Secreto', {
      page: 177,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/magias/deflagracao-de-mana.webp',
      description: 'Quando lança uma magia de dano que permita um teste de resistência, você pode gastar PM (limitados pelo número de poderes da distinção que você possui) para infundi-la com mana em estado bruto. Para cada PM gasto, cada criatura que falhar no teste de resistência sofre +2d6 pontos de dano de essência.',
      requisitos: 'Magia Experimental.'
    }),
    distPower(D, 'Inovação Particular', {
      page: 177,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
      description: 'Quando uma criatura tenta anular ou dissipar suas magias (como uma contramágica ou Dispersar as Trevas), ela precisa fazer um teste de Vontade (CD da sua magia, +2 para cada poder da distinção que você possui). Se falhar, o efeito que ela estava usando para isso falha.',
      requisitos: 'Magia Experimental.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 7. Mago de Batalha de Wynlla (PDF pp. 180–182 | livro pp. 178–180)
// ---------------------------------------------------------------------------
function buildMagoDeBatalhaDeWynlla() {
  const D = 'Mago de Batalha de Wynlla';
  const marca = 'Armamento Esotérico';
  return [
    distSummary(D, {
      page: 180,
      img: 'systems/tormenta20/icons/poderes/concedidos-magia.webp',
      lore: '<p>Com efetivos reduzidos, mas vitórias espetaculares na Guerra Artoniana, Wynlla é protegida pelos temidos Magos de Batalha — conjuradores endurecidos pela disciplina militar e treinados para transformar artefatos esotéricos em artilharia arcana devastadora.</p>',
      admissao: '<p>Apenas quem lança magias arcanas pode tentar ingressar no <strong>Centro de Treinamento Arcano Militar</strong>, em Sophand (estrangeiros precisam de autorização especial). O candidato deve passar por uma peneira inicial (um dia de exercícios físicos, provas arcanas, lutas, exames e testes de disciplina; cerca de um décimo é aceito) e concluir seis meses de treinamento básico integral (rejeitados nesta fase nunca mais podem tentar). Ao final, serve dois anos no exército de Wynlla — ou passa por um teste adicional de dilemas morais e cinco duelos arcanos sucessivos contra instrutores para obter dispensa especial como Mago de Batalha independente.</p>',
      marcaNome: marca,
      extras: '<h3>Conjuração Magibélica</h3><p>Ao lançar uma magia com conjuração magibélica, faça um teste de Misticismo (CD 10 + custo em PM da magia +5 por teste anterior na mesma cena). Se passar, aplica uma técnica conhecida; se falhar, fica fatigado até o fim da cena (cumulativo, afeta mesmo imunes). O tempo de conjuração aumenta em um passo (livre → movimento → padrão → completa; após reduções; não se aplica a reações ou execuções maiores que padrão).</p><ul><li><strong>Expandir.</strong> A área da magia aumenta em +3m (de raio ou lado), +3m para cada dois outros poderes da distinção.</li><li><strong>Fortalecer.</strong> A magia causa +1 dado de dano do mesmo tipo, +1 dado para cada dois outros poderes da distinção.</li><li><strong>Intensificar.</strong> A magia ignora até 5 pontos de RD dos alvos, +5 para cada dois outros poderes da distinção.</li><li><strong>Potencializar.</strong> O limite de PM da magia aumenta em +2, +1 para cada dois outros poderes da distinção (sem aumentar a CD deste poder).</li></ul>'
    }),
    distMarca(D, marca, {
      page: 180,
      img: 'systems/tormenta20/icons/itens/gerais/cetro-elemental.webp',
      description: 'Nas mãos de um Mago de Batalha, qualquer item esotérico é uma arma. Quando você usa um item esotérico para lançar uma magia, a CD para resistir a ela aumenta em +1.',
      effects: [
        effOff(
          'Armamento Esotérico (+1 CD com esotérico)',
          'systems/tormenta20/icons/itens/gerais/cetro-elemental.webp',
          'Ativo ao lançar magia utilizando item esotérico.',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower(D, 'Conjurador Encouraçado', {
      page: 180,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/armadura-arcana.webp',
      description: 'Você recebe proficiência com armaduras pesadas e pode lançar magias arcanas de armadura sem fazer testes de Misticismo. Para cada outro poder da distinção que possui, você recebe +1 na Defesa com armaduras pesadas.',
      requisitos: 'habilidade de classe Magias, lançar magias arcanas de 2º círculo, treinado em Misticismo, Arcano de Batalha.',
      effects: [
        effOff(
          'Conjurador Encouraçado (+1 Defesa c/ armadura pesada)',
          'systems/tormenta20/icons/magias/armadura-arcana.webp',
          'Ajuste manualmente para +1 por cada outro poder da distinção.',
          [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower(D, 'Arsenal Arcano', {
      page: 180,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/cajado-da-destruicao.webp',
      description: 'Você recebe proficiência com armas marciais e pode usar armas como se fossem itens esotéricos. Quando usa uma arma dessa forma, você pode somar o bônus de dano de melhorias e encantos da arma ao de seu poder Arcano de Batalha. Além disso, o material especial da arma afeta suas magias com seu efeito de esotérico. Por fim, você pode trocar o atributo de dano da arma por seu atributo-chave de magias.',
      requisitos: 'treinado em Luta ou Pontaria, Conjurador Encouraçado.'
    }),
    distPower(D, 'Conjuração Magibélica', {
      page: 180,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/bola-de-fogo.webp',
      description: 'Escolha uma técnica de conjuração magibélica (Expandir, Fortalecer, Intensificar ou Potencializar; veja o quadro na entrada Distinção: Mago de Batalha de Wynlla). Uma vez feita, essa escolha não pode ser mudada. Para cada outro poder da distinção diferente (exceto Conjurador Encouraçado), você pode escolher uma técnica diferente.',
      requisitos: 'Conjurador Encouraçado.'
    }),
    distPower(D, 'Guarda Mágica', {
      page: 180,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/campo-de-forca.webp',
      description: 'Quando lança uma magia arcana, você recebe uma quantidade de PV temporários, que duram até o início do seu próximo turno, igual ao total de PM gastos na magia.',
      requisitos: 'treinado em Fortitude, Conjurador Encouraçado.'
    }),
    distPower(D, 'Infantaria Arcana', {
      page: 180,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/uniforme-militar.webp',
      description: 'Se lançar uma magia empunhando um item esotérico, você soma o número de poderes da distinção que possui ao bônus de dano de seu poder Arcano de Batalha. Além disso, criaturas que rolem um resultado 1 no teste de resistência de uma magia de dano sua sofrem +50% de dano da magia.',
      requisitos: 'treinado em Guerra, Conjurador Encouraçado, vencer dez combates usando um item esotérico pelo menos uma vez em cada um.',
      effects: [
        effOff(
          'Infantaria Arcana (+1 dano de magia base)',
          'systems/tormenta20/icons/itens/gerais/uniforme-militar.webp',
          'Ativo ao lançar magia empunhando item esotérico (ajuste para +1 por poder da distinção que possui).',
          [{ key: 'system.modificadores.dano.mag', mode: 2, value: '1' }]
        )
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 8. Médico de Salistick (PDF pp. 183–185 | livro pp. 181–183)
// ---------------------------------------------------------------------------
function buildMedicoDeSalistick() {
  const D = 'Médico de Salistick';
  const marca = 'Ciências Médicas';
  return [
    distSummary(D, {
      page: 183,
      img: 'systems/tormenta20/icons/poderes/concedidos-vida.webp',
      lore: '<p>Nascida da descrença dos fundadores de Salistick em uma terra onde a magia divina não funcionava, a medicina salistiense substituiu milagres por lógica, anatomia e razão. Formados no Colégio Real, seus médicos salvam vidas onde orações falham.</p>',
      admissao: '<p>O candidato <strong>não pode ser devoto de nenhum deus</strong>. Deve se apresentar ao Colégio Real de Médicos de Salistick e pagar T$ 5.000 por uma audiência de avaliação (provas teóricas e práticas durante uma semana, realizadas em Pomo e Contenda). Se aprovado, deve elaborar e defender um trabalho acadêmico de tema médico perante uma banca. Por fim, deve cursar um semestre presencial intensivo no Colégio Real e passar na temida semana de provas (falhar em uma única prova exige repetir o semestre; duas falhas obrigam ao curso normal de quase dez anos).</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 183,
      img: 'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
      description: '<p><em>Para aqueles formados no Colégio Real, a medicina é uma ciência fundamentada na lógica e na razão.</em></p><p>Você pode usar Inteligência como atributo-chave de Cura (em vez de Sabedoria). Se já faz isso por outro efeito, em vez disso recebe +2 nessa perícia.</p>',
      effects: [
        effOn(
          'Ciências Médicas (Int em Cura)',
          'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
          'Usa Inteligência como atributo-chave de Cura.',
          [{ key: 'system.pericias.cura.atributo', mode: 5, value: 'int' }]
        ),
        effOff(
          'Ciências Médicas (+2 Cura alternativa)',
          'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
          'Ative se já utiliza Inteligência como atributo-chave de Cura por outro efeito.',
          [{ key: 'system.pericias.cura.outros', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Medicina Avançada', {
      page: 183,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/balsamo-restaurador.webp',
      description: 'Cada dado de cura de seu poder Medicina aumenta para d10. Além disso, para cada dois outros poderes da distinção que você possui, pode usar esse poder mais uma vez por criatura a cada dia.',
      requisitos: 'Foco em Perícia (Cura), Medicina.'
    }),
    distPower(D, 'Acompanhamento Médico', {
      page: 183,
      execucao: 'full',
      custo: 5,
      img: 'systems/tormenta20/icons/magias/purificacao.webp',
      description: 'Para você, a ação necessária para prestar primeiros socorros e usar itens alquímicos que recuperam PV, PM ou condições é reduzida em um passo (até um mínimo de ação de movimento). Além disso, você pode gastar 5 PM e uma ação completa para fazer um teste de Cura (CD 30) em uma criatura adjacente que tenha morrido há até uma rodada. Se você passar, a criatura é ressuscitada com 1 PV. Você pode usar esse efeito uma vez por dia por criatura.',
      requisitos: 'Medicina Avançada.'
    }),
    distPower(D, 'Medicina Preventiva', {
      page: 183,
      execucao: 'hour',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/circulo-da-restauracao.webp',
      description: 'Você pode gastar 1 hora para cuidar da saúde de um número de pessoas igual ao seu nível. Para cada poder da distinção que você possui, cada pessoa atendida recebe 5 PV temporários e +1 em testes de resistência por 1 dia. Este poder pode ser usado ao mesmo tempo que cuidados prolongados (veja Cura, Tormenta20, p. 117) se você aplicar ambos às mesmas pessoas.',
      requisitos: 'Medicina Avançada.',
      effects: [
        effOff(
          'Medicina Preventiva (+1 Resistências base)',
          'systems/tormenta20/icons/magias/circulo-da-restauracao.webp',
          'Dura 1 dia (ajuste para +1 por poder da distinção; também concede 5 PV temporários por poder).',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower(D, 'Remédios', {
      page: 183,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/bandoleira-de-pocoes.webp',
      description: 'Quando você usa um preparado alquímico que fornece PV ou PM (temporários ou por cura), esse efeito aumenta em +1 por dado. Além disso, você pode fabricar preparados com esses efeitos em 10 minutos (em vez de 1 dia), mas eles duram apenas até o fim da cena.',
      requisitos: 'treinado em Ofício (alquimista), Medicina Avançada.'
    }),
    distPower(D, 'Saúde Perfeita', {
      page: 183,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/manual-da-saude-corporal.webp',
      description: 'Você recebe +1 em Constituição e imunidade a veneno. Além disso, recebe +2 PM por poder da distinção que possui.',
      requisitos: 'treinado em Fortitude, Acompanhamento Médico.',
      effects: [
        effOn(
          'Saúde Perfeita (+1 Con, +2 PM base)',
          'systems/tormenta20/icons/itens/itens-magicos/manual-da-saude-corporal.webp',
          'Concede +1 Constituição e +2 PM por poder da distinção (ajuste o bônus de PM conforme o total de poderes da distinção).',
          [
            { key: 'system.atributos.con.bonus', mode: 2, value: '1' },
            { key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' }
          ]
        )
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 9. Mestre Bêbado (PDF pp. 186–188 | livro pp. 184–186)
// ---------------------------------------------------------------------------
function buildMestreBebado() {
  const D = 'Mestre Bêbado';
  const marca = 'Felicidade Engarrafada';
  return [
    distSummary(D, {
      page: 186,
      img: 'systems/tormenta20/icons/itens/gerais/caneca.webp',
      lore: '<p>Desafiando o estereótipo ascético das escolas marciais, o mestre bêbado abraça o caos aparente da embriaguez como arma mortal — combinando passos tortuosos, improvisação e humor para desconcertar inimigos física e mentalmente.</p>',
      admissao: '<p>Exige habilidade em combate desarmado e acrobacias, além da capacidade de ficar bêbado (não disponível para osteon, por exemplo). Quem não treinou em uma escola tamuraniana deve passar um mês em uma. Depois, deve encontrar um mestre isolado disfarçado de bêbado comum, convencê-lo de sua perseverança e suportar meses de treinos imprevisíveis com foco total. Ao final, deve tomar três porres — cerveja anã, saquê de Tamu-ra e dilínio de Lamnor — e vencer um combate desafiador realmente bêbado.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 186,
      img: 'systems/tormenta20/icons/itens/gerais/odre.webp',
      description: '<p><em>O mestre bêbado nunca dispensa um traguinho.</em></p><p>Você possui um recipiente (uma garrafa, odre ou equivalente) que ocupa 0,5 espaço e comporta 5 goles de bebida, +2 goles para cada poder da distinção que você possuir. Se estiver empunhando o recipiente, você pode gastar uma ação de movimento para tomar um gole da bebida e ganhar 1 PM temporário. Seu recipiente recupera todos os goles de bebida ao amanhecer, apesar de você nunca se lembrar de como conseguiu mais bebida… Essa bebida não provoca penalidades, mas também não conta como água para saciar fome e sede (Tormenta20, p. 319). A critério do mestre, pode ser compartilhada em interpretação, sem fornecer bônus nem poder ser alterada.</p>',
      effects: [
        effOff('Felicidade Engarrafada (+1 PM temp. por gole)', 'systems/tormenta20/icons/itens/gerais/odre.webp', 'Ação de movimento (empunhando o recipiente): toma 1 gole e recebe +1 PM temporário (5 goles/dia, +2 por poder da distinção).', [])
      ]
    }),
    distPower(D, 'Lógica Alcoólica', {
      page: 186,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp',
      description: 'No início de cada rodada, você recebe um dos benefícios a seguir, que dura por 1 rodada. Role 1d6: 1) +2 em testes de ataque; 2) +2 em rolagens de dano; 3) +3m de deslocamento; 4) +2 na Defesa; 5) +2 na margem de ameaça com ataques desarmados; 6) +2 em testes de resistência. Para cada dois outros poderes da distinção, esses bônus aumentam em +1 (ou +1,5m).',
      requisitos: 'treinado em Fortitude e Luta, Briga ou Estilo Desarmado.',
      effects: [
        effOff('Lógica Alcoólica (1): +2 Ataque', 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp', 'Dura 1 rodada. +1 por dois outros poderes da distinção.', [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }]),
        effOff('Lógica Alcoólica (2): +2 Dano', 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp', 'Dura 1 rodada. +1 por dois outros poderes da distinção.', [{ key: 'system.modificadores.dano.geral', mode: 2, value: '2' }]),
        effOff('Lógica Alcoólica (3): +3m Deslocamento', 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp', 'Dura 1 rodada. +1,5m por dois outros poderes da distinção.', [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }]),
        effOff('Lógica Alcoólica (4): +2 Defesa', 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp', 'Dura 1 rodada. +1 por dois outros poderes da distinção.', [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '2' }]),
        effOff('Lógica Alcoólica (6): +2 Resistências', 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp', 'Dura 1 rodada. +1 por dois outros poderes da distinção.', [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }])
      ]
    }),
    distPower(D, 'Bafo de Dragão', {
      page: 186,
      execucao: 'move',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/ameacas/cospe-chamas.webp',
      description: 'Uma vez por rodada, você pode gastar uma ação de movimento e beber um número de goles do seu recipiente (limitado pelo número de poderes da distinção que você possui) para desferir um sopro flamejante num cone de 9m. Criaturas na área sofrem 2d6 pontos de dano de fogo por gole e ficam em chamas (Reflexos CD Con + número de poderes da distinção que você possui reduz à metade e evita a condição).',
      requisitos: 'Con 3, Bafo de Troll.'
    }),
    distPower(D, 'Bafo de Troll', {
      page: 186,
      execucao: 'action',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/ameacas/fumos-toxicos.webp',
      description: 'Você pode gastar uma ação padrão e tomar um gole do seu recipiente para expelir um hálito horrível contra uma criatura adjacente. O alvo fica enjoado por 1d4+1 rodadas (Fort CD Con + número de poderes da distinção que você possui reduz para 1 rodada). Criaturas com Faro sofrem –5 no teste de Fortitude.',
      requisitos: 'Lógica Alcoólica.'
    }),
    distPower(D, 'Bebida Revigorante', {
      page: 186,
      execucao: 'move',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/bebida-comum.webp',
      description: 'Você pode gastar uma ação de movimento e tomar um gole do seu recipiente para recuperar 4d6 PV ou remover uma condição entre abalado, alquebrado, apavorado, atordoado, cego, confuso, enfeitiçado, esmorecido, exausto, fatigado, frustrado, pasmo ou surdo. Quando usa este poder, você pode beber goles adicionais (limitados pelo número de poderes da distinção que você possui) para remover uma condição adicional ou aumentar a cura em +2d6 PV.',
      requisitos: 'Lógica Alcoólica.'
    }),
    distPower(D, 'Luta Ridícula', {
      page: 186,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/briga.webp',
      description: 'Quando passa em um teste para fintar contra uma criatura inteligente (Int –3 ou maior), além do normal, você faz essa criatura subestimá-lo por 1 rodada. Enquanto o está subestimando, a criatura não pode fazer ações hostis contra você, exceto a ação agredir — mas não pode fazer nenhum ataque adicional ao usá-la! Você pode beber um gole ao fintar para somar o número de poderes da distinção que possui no teste da finta.',
      requisitos: 'treinado em Enganação, Lógica Alcoólica.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 10. Mestre Cozinheiro (PDF pp. 189–191 | livro pp. 187–189)
// ---------------------------------------------------------------------------
function buildMestreCozinheiro() {
  const D = 'Mestre Cozinheiro';
  const marca = 'Panela de Estimação';
  return [
    distSummary(D, {
      page: 188,
      img: 'systems/tormenta20/icons/itens/gerais/prato-aventureiro.webp',
      lore: '<p>Onde aventureiros comuns enxergam apenas monstros e perigos nas masmorras, o mestre cozinheiro enxerga uma despensa inesgotável de sabores fantásticos — transformando presas colossais e ervas místicas em banquetes que curam e fortalecem todo o grupo.</p>',
      admissao: '<p>O candidato deve cozinhar muito bem e conhecer anatomia de diversas criaturas. Deve explorar pelo menos três masmorras, abater ao menos seis monstros diferentes e usar suas partes para cozinhar refeições. Em seguida, deve adquirir uma cópia própria do <em>Tomo Divino de Deauvorimm</em> (nenhum mestre empresta a sua). Por fim, deve preparar um banquete usando apenas ingredientes fantásticos — nada mundano — para no mínimo cinco pessoas, sem nenhum problema estomacal após a refeição.</p>',
      marcaNome: marca,
      extras: '<h3>Ingredientes Monstruosos</h3><p>Adquiridos em ambientes habitados por monstros com 1 dia de trabalho e teste de Ofício (cozinheiro) CD 20 (+1 ingrediente por 10 pontos acima da CD). Cada ingrediente ocupa 0,5 espaço. Efeitos de ingredientes diferentes são cumulativos em pratos especiais.</p><ul><li><strong>Carne Monstruosa.</strong> +5 PV temporários por poder da distinção.</li><li><strong>Ervas Aromáticas.</strong> +1d4 em um teste de Misticismo, Ofício, Percepção ou Vontade até o fim do dia (+1 passo por outro poder da distinção).</li><li><strong>Especiarias Picantes.</strong> (planícies/urbano) +1d4 em um teste de Acrobacia, Atletismo, Iniciativa ou Reflexos até o fim do dia (+1 passo por outro poder da distinção).</li><li><strong>Núcleo de Temperatura.</strong> (temperaturas extremas) Bônus numéricos e em dados do prato aumentam em +1.</li><li><strong>Raízes Curativas.</strong> (pântanos/subterrâneo) +1d4 em um teste de resistência (+1 passo por outro poder da distinção).</li><li><strong>Sal Azul.</strong> (montanhas/aquático) +1 PM temporário (+1 PM por outro poder da distinção).</li></ul>'
    }),
    distMarca(D, marca, {
      page: 188,
      img: 'systems/tormenta20/icons/itens/gerais/panela.webp',
      description: '<p><em>Nas mãos de um mestre cozinheiro, utensílios de cozinha ganham novas utilidades.</em></p><p>Você recebe uma arma ou escudo com o qual seja proficiente, que pode ser usado como instrumentos de cozinheiro e fornece +2 em Ofício (cozinheiro). Se perder esse item, você pode comprar ou produzir outro com 1 dia e o gasto de T$ 100.</p>',
      effects: [
        effOff(
          'Panela de Estimação (+2 Ofício [cozinheiro])',
          'systems/tormenta20/icons/itens/gerais/panela.webp',
          'Ativo ao utilizar sua Panela de Estimação como instrumentos de cozinheiro.',
          [{ key: 'system.pericias.cozi.outros', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Tudo que Há de Bom', {
      page: 188,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/gorro-de-ervas.webp',
      description: 'Você pode coletar e usar ingredientes monstruosos em seus pratos (veja o quadro em Distinção: Mestre Cozinheiro). Quando você fabrica um prato especial, pode adicionar 1 ingrediente monstruoso à receita, +1 ingrediente diferente para cada dois outros poderes da distinção que possui.',
      requisitos: 'Foco em Perícia (Ofício [cozinheiro]).'
    }),
    distPower(D, 'À Moda da Casa', {
      page: 188,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/sopa-peixe.webp',
      description: 'Você pode preparar pratos especiais que combinam os efeitos de dois pratos diferentes — por exemplo, um caldo com os efeitos combinados de um prato de aventureiro e uma sopa de peixe. Fazer isso demora o mesmo tempo que um prato normal, mas consome os ingredientes de ambos e usa a mais alta CD para fabricar entre eles. Além disso, sempre que uma receita pedir um ingrediente específico, você pode substituí-lo por um ingrediente monstruoso.',
      requisitos: 'Tudo que Há de Bom.'
    }),
    distPower(D, 'Banquete de Aventureiros', {
      page: 189,
      execucao: 'special',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/abencoar-alimentos.webp',
      description: 'Uma vez por tempo entre aventuras, você pode gastar uma quantidade de ingredientes monstruosos igual ao número de poderes da distinção que possui para preparar um banquete para seu grupo. Os participantes desse banquete recebem, durante a próxima aventura, uma quantidade de dados de auxílio (d6) igual à quantidade de ingredientes gastos no banquete. Sempre que fizer um teste de perícia, você pode gastar 1 dado de auxílio e adicionar o resultado como bônus no teste. Se 3 ou mais ingredientes diferentes forem usados no banquete, os dados de auxílio tornam-se d8.',
      requisitos: 'três poderes da distinção.'
    }),
    distPower(D, 'Guardar num Potinho', {
      page: 189,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/racao-viagem.webp',
      description: 'Quando prepara um prato especial, você pode gastar 1 ingrediente monstruoso adicional. Se fizer isso, ao fim da refeição você pode embalar os restos do prato na forma de um lanche — que pode ser consumido com uma ação padrão e fornece os mesmos benefícios do prato original. Lanches duram 1 dia por poder da distinção.',
      requisitos: 'À Moda da Casa.'
    }),
    distPower(D, 'Mise en Place', {
      page: 189,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/martelo-carne.webp',
      description: 'Você pode usar Ofício (cozinheiro) para identificar criaturas, exceto construtos e mortos-vivos, e para extrair itens de criaturas mortas. Além disso, quando você passa num teste para extrair itens consumíveis de uma criatura morta, extrai 1 item adicional para cada 10 pontos pelos quais o resultado do teste supera a CD.',
      requisitos: 'Tudo que Há de Bom.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 11. Mestre dos Desejos (PDF pp. 192–194 | livro pp. 190–192)
// ---------------------------------------------------------------------------
function buildMestreDosDesejos() {
  const D = 'Mestre dos Desejos';
  const marca = 'Desejo de Servir';
  return [
    distSummary(D, {
      page: 192,
      img: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
      lore: '<p>Desejos atravessam séculos e moldam o próprio mundo. Herdeiros da dádiva de Wynna e descendentes dos gênios primordiais, os qareen que abraçam o caminho do Mestre dos Desejos transformam o ato de servir em magia pura.</p>',
      admissao: '<p>Exclusivo para <strong>qareen</strong>. O candidato deve encontrar três mortais que desejem profundamente algo aparentemente inatingível e realizar completamente cada desejo, sem pedir ou aceitar nada em troca (sem equivalências, jogos de palavras ou soluções temporárias). Em seguida, deve encontrar um gênio verdadeiro de sua ascendência elemental e ajudá-lo a servir seus amos. Por fim, deve descobrir e realizar — totalmente sozinho — um desejo do próprio gênio.</p>',
      marcaNome: marca,
      extras: '<h3>Desejos Grandiosos</h3><p>São pedidos de impacto profundo sobre quem os faz e que exigem grande esforço para serem cumpridos — geralmente o objetivo de uma aventura, uma missão secundária complexa ou uma solução elaborada que demande recursos e criatividade do grupo.</p>'
    }),
    distMarca(D, marca, {
      page: 192,
      img: 'systems/tormenta20/icons/magias/conceder-milagre.webp',
      description: 'Aproximando-se do seu sangue de gênio, o qareen aprende a empregar a força dos desejos como combustível. A CD para resistir às magias que você lança com sua habilidade Desejos aumenta em +2.',
      effects: [
        effOff(
          'Desejo de Servir (+2 CD em Desejos)',
          'systems/tormenta20/icons/magias/conceder-milagre.webp',
          'Ativo ao lançar magias por meio da habilidade Desejos.',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'O Primeiro Desejo', {
      page: 192,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp',
      description: 'A redução de custo de suas magias lançadas com a habilidade Desejos muda para –2 PM.',
      requisitos: 'treinado em Intuição e Misticismo.'
    }),
    distPower(D, 'O Segundo Desejo', {
      page: 192,
      execucao: 'free',
      custo: 0,
      magico: true,
      img: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
      description: 'Uma vez por rodada, um aliado pode gastar uma ação livre para pedir que você lance uma magia arcana de 1º círculo que você não conheça. Até o fim do seu próximo turno, você pode lançar essa magia.',
      requisitos: 'O Primeiro Desejo.'
    }),
    distPower(D, 'O Último Desejo', {
      page: 192,
      execucao: 'passive',
      custo: 0,
      magico: true,
      img: 'systems/tormenta20/icons/magias/desejo.webp',
      description: 'Uma vez por aventura, você pode lançar a magia Desejo sem pagar seu custo em PM (mas você ainda precisa pagar outros custos da magia, como sacrifício de PM). Você só pode usar esta habilidade em resposta a um pedido feito por um aliado desde seu último turno.',
      requisitos: 'O Segundo Desejo, realizar três desejos grandiosos.'
    }),
    distPower(D, 'Gênio da Lâmpada', {
      page: 192,
      execucao: 'reaction',
      custo: 3,
      magico: true,
      img: 'systems/tormenta20/icons/itens/itens-magicos/garrafa-da-fumaca-eterna.webp',
      description: 'Você recebe uma lâmpada mágica, um item Minúsculo com RD 10 e PV iguais à metade dos seus. Enquanto estiver de posse da lâmpada, você pode lançar a magia Refúgio sem pagar seu custo básico. Além disso, se for reduzido a 0 PV ou menos, você pode gastar 3 PM para ser transportado magicamente para dentro da lâmpada; isso interrompe qualquer perda de vida ou dano contínuo, mas o deixa inconsciente em um transe místico até você voltar a ter pelo menos 1 PV. Dentro da lâmpada, você recupera PV por descanso normalmente e pode ser afetado por efeitos mágicos de cura lançados sobre a lâmpada. Se perder sua lâmpada, você pode criar uma nova com uma semana de trabalho e T$ 100.',
      requisitos: 'O Primeiro Desejo, Refúgio.'
    }),
    distPower(D, 'Sempre Disponível', {
      page: 192,
      execucao: 'passive',
      custo: 0,
      magico: true,
      img: 'systems/tormenta20/icons/magias/salto-dimensional.webp',
      description: 'Você aprende e pode lançar a magia Salto Dimensional. Caso aprenda novamente essa magia, seu custo diminui em –1 PM. Além disso, se um aliado estiver empunhando sua lâmpada e gastar uma ação livre para esfregá-la, até o fim do seu próximo turno você pode lançar essa magia sem pagar seu custo básico, mas deve ter como destino um espaço adjacente à lâmpada.',
      requisitos: 'Gênio da Lâmpada.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 12. Mestre Mahou-Jutsu (PDF pp. 195–197 | livro pp. 193–195)
// ---------------------------------------------------------------------------
function buildMestreMahouJutsu() {
  const D = 'Mestre Mahou-Jutsu';
  const marca = 'Palma Mística';
  return [
    distSummary(D, {
      page: 195,
      img: 'systems/tormenta20/icons/poderes/concedidos-samurai.webp',
      lore: '<p>Segundo as lendas dos jardins de Tamu-ra, foram os gênios os primeiros a notar que artes marciais e magia arcana compartilham a mesma raiz: gestos precisos, disciplina férrea e mestres lendários. O mahou-jutsu funde punho e conjuração em uma dança imparável.</p>',
      admissao: '<p>O candidato deve encontrar um dos raríssimos mestres conhecidos (como Mestre Chibi na Academia Arcana ou Mestre Masaru Yudai em Vectora) e convencê-lo de seu mérito. Precisa provar aptidão desarmada e arcana — tradicionalmente no desafio <em>círculo de luz</em>, derrotando dois mashin de fogo (um imune a magia, outro imune a ataques físicos) antes que todas as velas acendam. Após semanas, meses ou anos de treino, deve vencer um desafio duplo final invertido: usar apenas punhos no desafio arcano e apenas magia no desafio físico.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 195,
      img: 'systems/tormenta20/icons/magias/soco-do-mestre.webp',
      description: '<p><em>A primeira técnica do mahou-jutsu ensina a aplicar a precisão marcial na execução de magias.</em></p><p>Enquanto tiver pelo menos uma mão livre, você recebe +2 em testes de ataque realizados como parte de magias (como o aprimoramento de Toque Chocante) e na CD de suas magias arcanas contra alvos em seu alcance corpo a corpo.</p>',
      effects: [
        effOff(
          'Palma Mística (+2 CD corpo a corpo)',
          'systems/tormenta20/icons/magias/soco-do-mestre.webp',
          'Ativo com ao menos uma mão livre contra alvos em alcance corpo a corpo.',
          [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        ),
        effOff(
          'Palma Mística (+2 Ataque em Magia)',
          'systems/tormenta20/icons/magias/soco-do-mestre.webp',
          'Ativo com ao menos uma mão livre em testes de ataque realizados como parte de magias.',
          [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Mahou-Jutsu', {
      page: 195,
      execucao: 'free',
      custo: 2,
      img: 'systems/tormenta20/icons/magias/toque-chocante.webp',
      description: 'Uma vez por rodada, quando usa uma ação agredir para fazer dois ou mais ataques desarmados, você pode gastar 2 PM para lançar uma magia arcana com execução de ação de movimento ou padrão como ação livre. O círculo máximo de magias que você pode lançar com este poder é limitado pela quantidade de poderes da distinção que possui.',
      requisitos: 'lançar magias arcanas, treinado em Misticismo, Briga ou Estilo Desarmado.'
    }),
    distPower(D, 'Defesa da Magia', {
      page: 195,
      execucao: 'passive',
      custo: 0,
      magico: true,
      img: 'systems/tormenta20/icons/magias/resistencia-a-energia.webp',
      description: 'Quando lança uma magia arcana, você recebe PV temporários iguais a 5x o círculo da magia lançada. Esses PV duram até o início do seu próximo turno.',
      requisitos: 'Mahou-Jutsu.'
    }),
    distPower(D, 'Determinação da Dor', {
      page: 195,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/resoluto.webp',
      description: 'Você soma sua Constituição nos testes de Vontade para concentração em magias (Tormenta20, p. 170). Além disso, quando sofre dano, você soma sua Constituição no seu limite de PM para magias arcanas até o fim do seu próximo turno.',
      requisitos: 'Con 1, Mahou-Jutsu.',
      effects: [
        effOff(
          'Determinação da Dor (+Con em Vontade de concentração)',
          'systems/tormenta20/icons/poderes/classes/combatentes/resoluto.webp',
          'Ativo apenas em testes de Vontade para concentração em magias.',
          [{ key: 'system.pericias.vont.outros', mode: 2, value: '@con' }]
        )
      ]
    }),
    distPower(D, 'Esplendor Vitorioso Inigualável', {
      page: 195,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/mao-poderosa.webp',
      description: 'Quando lança uma magia de dano, você pode gastar 10 PV para infundi-la com sua própria força vital. Se fizer isso, você soma sua Constituição à CD da magia e o dano básico de seu ataque desarmado ao dano dela.',
      requisitos: 'lançar magias arcanas de 2º círculo, Punho Arcano.',
      effects: [
        effOff(
          'Esplendor Vitorioso Inigualável (+Con na CD)',
          'systems/tormenta20/icons/magias/mao-poderosa.webp',
          'Ativo ao gastar 10 PV em uma magia de dano (soma também o dano básico desarmado).',
          [{ key: 'system.attributes.cd', mode: 2, value: '@con' }]
        )
      ]
    }),
    distPower(D, 'Punho Arcano', {
      page: 195,
      execucao: 'free',
      custo: 2,
      img: 'systems/tormenta20/icons/itens/itens-magicos/faixas-do-pugilista.webp',
      description: 'Uma vez por rodada, quando lança uma magia arcana com alcance de toque e execução de ação de movimento ou padrão, você pode gastar 2 PM para fazer um ataque desarmado contra o alvo da magia como ação livre. Se acertar esse ataque, a CD da magia aumenta em +1. Para cada dois outros poderes da distinção que você possui, a CD aumenta em +1.',
      requisitos: 'Mahou-Jutsu.',
      effects: [
        effOff(
          'Punho Arcano (+1 CD base)',
          'systems/tormenta20/icons/itens/itens-magicos/faixas-do-pugilista.webp',
          'Ativo ao acertar o ataque desarmado livre (ajuste para +1 por dois outros poderes da distinção).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        )
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 13. Mosqueteiro de Rishantor (PDF pp. 198–200 | livro pp. 196–198)
// ---------------------------------------------------------------------------
function buildMosqueteiroDeRishantor() {
  const D = 'Mosqueteiro de Rishantor';
  const marca = 'Equipamento Real';
  return [
    distSummary(D, {
      page: 198,
      img: 'systems/tormenta20/icons/itens/gerais/tabardo.webp',
      lore: '<p>Em meio às intrigas de Thartann, os Mosqueteiros de Rishantor ostentam com orgulho seu tabardo das três raposas e chapéus emplumados — espadachins audaciosos que preferem morrer como heróis a viver como covardes.</p>',
      admissao: '<p>O candidato deve se apresentar ao <strong>Palácio Rishantor</strong>, em Ahlen, e encontrar os alojamentos do batalhão apesar das mentiras e armadilhas dos demais guardas. Passa por sabatina ética/moral e investigação de histórico exemplar em sua terra natal. Depois, enfrenta meses de serviço como guarda, exercícios intensos e estudo de esgrima, resistindo a tentativas de corrupção. Por fim, duela contra três Mosqueteiros experientes (provando coragem e postura frente a um desafio impossível), presta juramento e recebe seu chapéu emplumado, tabardo e espada.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 198,
      img: 'systems/tormenta20/icons/itens/itens-magicos/florete-fugaz.webp',
      description: '<p><em>O equipamento de um Mosqueteiro de Rishantor deveria ser um deboche. Mas é ostentado com orgulho.</em></p><p>Você recebe um tabardo, um florete ou rapieira e um chapéu emplumado (veja o Capítulo 3). Enquanto você estiver usando esses itens, recebe um bônus de +1 em Diplomacia, testes de ataque, rolagens de dano e na Defesa. Você não pode ser devoto de divindades capazes de canalizar energia negativa e deve seguir algum código de conduta (como Código de Honra). Se violá-lo, além das consequências normais, não poderá usar seus poderes de mosqueteiro até recuperar seus PM.</p>',
      effects: [
        effOff(
          'Equipamento Real (+1 Dipl, Atk, Dano, Def)',
          'systems/tormenta20/icons/itens/itens-magicos/florete-fugaz.webp',
          'Ativo enquanto usar o tabardo, florete/rapieira e chapéu emplumado.',
          [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '1' },
            { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' }
          ]
        )
      ]
    }),
    distPower(D, 'Mestre Esgrimista', {
      page: 198,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/duelo.webp',
      description: 'Seu multiplicador de crítico com florete e rapieira aumenta em +1. Além disso, quando faz um ataque com uma dessas armas, você pode gastar 1 PM para rolar dois dados e usar o melhor resultado.',
      requisitos: 'proficiência com armas marciais, Estilo de Uma Arma.'
    }),
    distPower(D, 'Heroísmo Galante', {
      page: 198,
      execucao: 'reaction',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/codigo-heroi.webp',
      description: 'Quando um aliado adjacente é alvo de um ataque, você pode gastar 1 PM para se tornar o alvo do ataque, que então é resolvido normalmente. Se você tiver todos os poderes da distinção, quando um aliado em alcance curto é alvo de um ataque, você pode gastar 3 PM para se deslocar até um espaço adjacente a ele e ao atacante (desde que tenha um caminho desimpedido) e se tornar o alvo do ataque. Você só pode usar este poder uma vez por rodada e ele requer liberdade de movimentos; você não pode usá-lo se estiver de armadura pesada ou na condição imóvel.',
      requisitos: 'treinado em Reflexos, Mestre Esgrimista.'
    }),
    distPower(D, 'Todos por Um', {
      page: 198,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/gritar-ordens.webp',
      description: 'Quando você usa Duelo, pode gastar +1 PM para cada aliado a sua escolha em alcance curto (limitado pelo seu Carisma). Aliados escolhidos também recebem os benefícios de Duelo contra o alvo (mas perdem-no se atacarem outro oponente).',
      requisitos: 'Duelo, Um por Todos.'
    }),
    distPower(D, 'Um por Todos', {
      page: 198,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/campeao.webp',
      description: 'Quando você faz um teste para ajudar (exceto para ataques), o bônus que você fornece aumenta em +2. Além disso, uma vez por rodada, quando acerta um ataque de florete ou rapieira em um inimigo, você pode usar o resultado desse ataque como um teste para ajudar um ataque de um aliado feito contra esse inimigo até a próxima rodada.',
      requisitos: 'Mestre Esgrimista.'
    }),
    distPower(D, 'Valentia', {
      page: 198,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/bravura-final.webp',
      description: 'Você pode lançar Heroísmo, mas apenas sobre si mesmo. Esta não é uma habilidade mágica e provém de sua galanteria, panache e ousadia altaneira (veja “Magias Simuladas”, p. 44).',
      requisitos: 'Mestre Esgrimista, dois outros poderes da distinção.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 14. Mutagenista (PDF pp. 201–203 | livro pp. 199–201)
// ---------------------------------------------------------------------------
function buildMutagenista() {
  const D = 'Mutagenista';
  const marca = 'Preparação Corporal';
  return [
    distSummary(D, {
      page: 201,
      img: 'systems/tormenta20/icons/poderes/concedidos-traicao.webp',
      lore: '<p>Os segredos mutagênicos do império reptiliano perdido de Zarkhass jazem soterrados sob as dunas do Deserto da Perdição. O mutagenista decifra essa alquimia proibida e transforma o próprio corpo em laboratório vivo.</p>',
      admissao: '<p>O candidato deve descobrir a existência da técnica zarkhassiana, explorar pessoalmente uma ruína no <strong>Deserto da Perdição</strong> e encontrar uma tabuleta com segredos mutagênicos (contratar terceiros sempre falha). Deve decifrar a língua zarkhassiana perdida sem magias normais, fabricar seu primeiro mutagênico em um laboratório alquímico colocando partes de si mesmo — e ingeri-lo e sobreviver às consequências.</p>',
      marcaNome: marca,
      extras: '<h3>Mutagênicos</h3><p>Preparados alquímicos que só funcionam com seu fabricante e não funcionam se ele for imune a efeitos de metabolismo. Seguem as regras de fabricação de preparados (Tormenta20, p. 121).</p><ul><li><strong>Ativação:</strong> Ação padrão para ingerir. Dura 1 dia. Limite ativo igual ao total de poderes da distinção (ingerir outro encerra o mais antigo).</li><li><strong>Biochoque:</strong> Ao ingerir, teste de Fortitude (CD 10, +5 por teste adicional no mesmo dia). Falha impõe estágio 1; novas falhas avançam estágios: <em>Estágio 1</em> (funciona, mas enjoado); <em>Estágio 2</em> (não funciona e perde 1d12 PV); <em>Estágio 3</em> (não funciona, perde 1d12 PV, fica confuso e em fúria enquanto confuso); <em>Estágio 4</em> (mutações por 1d4 rodadas e morte).</li><li><strong>Exaurir:</strong> Ação livre para aumentar o efeito, mas termina ao fim da cena.</li><li><strong>Sobrecarga:</strong> Acima do limite, teste de biochoque para manter o efeito mais antigo (falha causa biochoque e encerra todos os sobrecarregados). Limite de sobrecarga igual ao limite de mutagênicos.</li><li><strong>Uso Exclusivo:</strong> Outra criatura que ingerir não recebe efeito e perde 2d12 PV por veneno.</li></ul><h4>Tipos de Mutagênicos</h4><ul><li><strong>Tonificante (T$ 60):</strong> +1 em um atributo específico (sem PV, PM ou perícias extras). <em>Exaurir:</em> +1 adicional.</li><li><strong>Energizante (T$ 90):</strong> Lança uma magia arcana de 1º círculo específica (atributo-chave Con) como arcanista de seu nível (Magia Simulada, p. 44). <em>Exaurir:</em> custo –1 PM (cumulativo).</li><li><strong>Despersonalizante (T$ 150):</strong> Fornece uma habilidade de raça específica (exceto construtos e mortos-vivos). <em>Exaurir:</em> +1 em um atributo com modificador positivo dessa raça (sem PV, PM ou perícias extras).</li></ul>'
    }),
    distMarca(D, marca, {
      page: 201,
      img: 'systems/tormenta20/icons/itens/gerais/livro-formulas.webp',
      description: '<p><em>Tendo estudado os textos zarkhassianos, o mutagenista prepara seu corpo para receber seus preparados.</em></p><p>Você recebe +2 em Fortitude e Ofício (alquimista).</p>',
      effects: [
        effOn(
          'Preparação Corporal (+2 Fortitude, +2 Ofício [alquimista])',
          'systems/tormenta20/icons/itens/gerais/livro-formulas.webp',
          'Bônus permanente da Marca da Distinção.',
          [
            { key: 'system.pericias.fort.outros', mode: 2, value: '2' },
            { key: 'system.pericias.alqu.outros', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower(D, 'Fabricar Mutagênicos', {
      page: 201,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
      description: 'Você pode fabricar e usar tonificantes (veja o quadro em Distinção: Mutagenista). Para cada dois outros poderes da distinção, você pode fabricar e usar respectivamente energizantes e despersonalizantes.',
      requisitos: 'treinado em Fortitude e Ofício (alquimista).'
    }),
    distPower(D, 'Ingestão Rápida', {
      page: 201,
      execucao: 'free',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
      description: 'Uma vez por rodada, você pode ingerir uma poção ou preparado como ação livre.',
      requisitos: 'Fabricar Mutagênicos.'
    }),
    distPower(D, 'Mutagenia Adicional', {
      page: 201,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/essencia-abissal.webp',
      description: 'Seu limite de mutagênicos ativos aumenta em +1.',
      requisitos: 'Fabricar Mutagênicos.'
    }),
    distPower(D, 'Organismo Reagente', {
      page: 201,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/vitalidade-fantasma.webp',
      description: 'Quando você ingere um preparado alquímico, se ele fornece um bônus em perícias, esse bônus aumenta em +1 e, se ele fornece PV ou PM (temporários ou por cura), esse efeito aumenta em +1 por dado. Para cada dois outros poderes da distinção, esses efeitos aumentam em +1.',
      requisitos: 'Mutagenia Adicional.'
    }),
    distPower(D, 'Potencializar Mutagênicos', {
      page: 201,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/ferver-sangue.webp',
      description: 'O efeito básico de seus mutagênicos se torna seu efeito de exaurir (você ainda pode exauri-lo com efeitos cumulativos).',
      requisitos: 'Organismo Reagente.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 15. Pistoleiro de Smokestone (PDF pp. 204–206 | livro pp. 202–204)
// ---------------------------------------------------------------------------
function buildPistoleiroDeSmokestone() {
  const D = 'Pistoleiro de Smokestone';
  const marca = 'Honra do Pistoleiro';
  return [
    distSummary(D, {
      page: 204,
      img: 'systems/tormenta20/icons/itens/equipamentos/pistola.webp',
      lore: '<p>Para quem almeja ser um atirador frio, rápido no gatilho e capaz de encarar a morte sem piscar, existe um único destino em Arton: Smokestone, a cidade sem lei onde a pólvora dita a honra.</p>',
      admissao: '<p>O candidato deve encontrar <strong>Smokestone</strong> (ou já ter nascido lá) e sobreviver por pelo menos um ou dois meses respeitando suas leis não escritas até ser aceito pelos locais. Não pode usar armaduras pesadas nem armas que não sejam pistolas/armas de fogo leves ou de uma mão (exceto versões híbridas e adagas), não pode usar magia arcana, nem ter títulos de nobreza/autoridade ou cultuar deuses (devendo renegá-los publicamente se os tiver). Por fim, deve desafiar outro pistoleiro tão ou mais experiente que ele para um duelo de pistolas e matá-lo.</p>',
      marcaNome: marca,
      extras: '<h3>O Código do Pistoleiro</h3><p>Um pistoleiro não usa armaduras pesadas e escudos, nem armas que não sejam pistolas ou outras armas de fogo leves ou de uma mão (exceção para versões híbridas dessas armas e adagas). Pode mentir e trapacear à vontade, mas uma vez que dê sua palavra ou faça uma promessa, ela é lei. Não pode cultuar deuses, seguir organizações formais, ter títulos ou honrarias oficiais, nem lançar magias. Violar o código faz seus PM sumirem até o dia seguinte.</p>'
    }),
    distMarca(D, marca, {
      page: 204,
      img: 'systems/tormenta20/icons/itens/equipamentos/balas.webp',
      description: '<p><em>“Em Smokestone, a honra é fundamental. Você é respeitado de acordo com seus atos e todos acreditam na sua palavra.”</em></p><p>Você recebe +2 em rolagens de dano com armas de fogo leves e de uma mão. Contudo, você passa a seguir o Código do Pistoleiro (veja o quadro em Distinção: Pistoleiro de Smokestone).</p>',
      effects: [
        effOff(
          'Honra do Pistoleiro (+2 dano c/ armas de fogo)',
          'systems/tormenta20/icons/itens/equipamentos/balas.webp',
          'Ativo em rolagens de dano com armas de fogo leves e de uma mão.',
          [{ key: 'system.modificadores.dano.ad', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Rápido no Gatilho', {
      page: 204,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-relampago.webp',
      description: 'Você recebe +2 em Iniciativa para cada poder da distinção que possui e, se for o primeiro na iniciativa, seus inimigos ficam desprevenidos contra você nessa rodada. Além disso, seu multiplicador de crítico contra criaturas desprevenidas aumenta em +1.',
      requisitos: 'proficiência com armas de fogo, Saque Rápido.',
      effects: [
        effOn(
          'Rápido no Gatilho (+2 Iniciativa base)',
          'systems/tormenta20/icons/poderes/classes/combatentes/golpe-relampago.webp',
          'Concede +2 em Iniciativa por poder da distinção (ajuste conforme seu total de poderes da distinção).',
          [{ key: 'system.pericias.inic.outros', mode: 2, value: '2' }]
        )
      ]
    }),
    distPower(D, 'Balada do Pistoleiro', {
      page: 204,
      execucao: 'full',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/bomba-fumaca.webp',
      description: 'Se estiver empunhando uma ou mais armas de fogo, você pode gastar uma ação completa e uma quantidade de PM a sua escolha (limitada pela quantidade de munição dessas armas) para desferir uma série de disparos com elas. Faça um ataque à distância contra cada inimigo a sua escolha, até um limite de inimigos igual ao total de PM gastos. Então faça uma única rolagem de dano com um dado extra de dano do mesmo tipo e aplique-a em cada inimigo atingido.',
      requisitos: 'Morrer Não É Muita Vida.'
    }),
    distPower(D, 'Buscar Cobertura', {
      page: 204,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sagaz.webp',
      description: 'Uma vez por rodada, você pode gastar 1 PM para se mover até uma cobertura que possa alcançar com seu deslocamento (desde que tenha um caminho desimpedido até ela).',
      requisitos: 'Rápido no Gatilho.'
    }),
    distPower(D, 'Fornecedor de Smokestone', {
      page: 204,
      execucao: 'passive',
      custo: 2,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/comerciante.webp',
      description: 'Quando chega em uma comunidade equivalente a uma vila ou maior, você pode gastar 2 PM para fazer um teste de Carisma (CD 10). Se passar, enquanto estiver nessa comunidade, pode comprar armas de fogo de qualquer tipo e suas munições com 20% de desconto (não cumulativo com barganha e outros descontos) e pode conseguir qualquer cuidado ou manutenção necessários para essas armas.',
      requisitos: 'Rápido no Gatilho.'
    }),
    distPower(D, 'Morrer Não É Muita Vida', {
      page: 204,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/medalhao-deusa-da-vida.webp',
      description: 'Quando se move 6m ou mais, você recebe +2 na Defesa e em Reflexos. Além disso, carrega um amuleto da sorte, como um tibar ou uma garrafinha de metal, que já salvou sua vida mais de uma vez. Uma vez por cena, quando sofre dano que o levaria a 0 PV ou menos, você pode ignorar esse dano.',
      requisitos: 'Buscar Cobertura.',
      effects: [
        effOff(
          'Morrer Não É Muita Vida (+2 Defesa, +2 Reflexos)',
          'systems/tormenta20/icons/itens/itens-magicos/medalhao-deusa-da-vida.webp',
          'Ativo quando se move 6m ou mais.',
          [
            { key: 'system.attributes.defesa.bonus', mode: 2, value: '2' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower(D, 'Viajante das Planícies', {
      page: 204,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/capa-esvoacante.webp',
      description: 'Você recebe um cavalo de guerra parceiro veterano. Caso já possua uma montaria fornecida por outra habilidade, em vez disso essa montaria se torna também um parceiro vigilante iniciante. Em ambos os casos, nessa montaria você não sofre a penalidade em testes de ataque à distância enquanto montado. Caso perca sua montaria, você pode treinar outra com uma semana de trabalho.',
      requisitos: 'treinado em Cavalgar, Rápido no Gatilho.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 16. Professor de Magia (PDF pp. 207–209 | livro pp. 205–207)
// ---------------------------------------------------------------------------
function buildProfessorDeMagia() {
  const D = 'Professor de Magia';
  const marca = 'Pena e Pergaminho';
  return [
    distSummary(D, {
      page: 207,
      img: 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp',
      lore: '<p>Para muitos conjuradores estudiosos, a magia é uma ciência feita para ser compreendida e compartilhada. Na Academia Arcana e além, os professores de magia dedicam suas vidas a formar a próxima geração de arcanistas de Arton.</p>',
      admissao: '<p>O candidato deve ter concluído curso completo na <strong>Academia Arcana</strong> ou passar em provas equivalentes (incluindo manipulação e alteração de magias). Então deve permanecer seis meses na Academia em dedicação exclusiva e sem se ausentar, estudando todas as disciplinas ministradas lá (inclusive exploração, combate e fabricação) e sendo aprovado em todas as provas. Por fim, cumpre um semestre probatório montando um currículo e lecionando para uma turma (mesmo viajando com 4 ou 5 alunos supervisionados por comunicação mágica); todos os alunos devem ser aprovados e sobreviver.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 207,
      img: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
      magico: true,
      description: '<p><em>Wynna e Tanna-Toh sorriem para aqueles que se dedicam ao ensino.</em></p><p>Você aprende e pode lançar uma magia de adivinhação, arcana ou divina, a sua escolha, de qualquer círculo a que tenha acesso.</p>',
      effects: [
        effOff('Pena e Pergaminho (1 magia de Adivinhação)', 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp', 'Concede 1 magia de Adivinhação (arcana ou divina) de qualquer círculo acessível.', [])
      ]
    }),
    distPower(D, 'Pedagogia Mágica', {
      page: 207,
      execucao: 'hour',
      custo: 1,
      img: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
      description: 'Você pode gastar 1 hora e 1 PM para lecionar para uma quantidade de alunos igual à sua Inteligência. Escolha uma de suas magias de 1º círculo. Até o próximo dia, cada aluno pode lançar essa magia uma única vez, pagando seu custo normal (atributo-chave Inteligência). Para cada outros dois poderes da distinção que você possui, cada aluno pode lançar a magia “aprendida” uma vez adicional no mesmo dia. Se o aluno já conhecia essa magia, pode lançá-la esse número de vezes com custo diminuído em –1 PM.',
      requisitos: 'lançar magias de 2° círculo, Foco em Perícia (Misticismo).'
    }),
    distPower(D, 'Introdução à Magia', {
      page: 207,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/orientacao.webp',
      description: 'Você e seus aliados em alcance curto recebem +2 em Misticismo e Vontade. Além disso, sempre que você lança uma magia, o custo das magias de seus aliados diminui em –1 PM por 1 rodada.',
      requisitos: 'Pedagogia Mágica.',
      effects: [
        effOn(
          'Introdução à Magia (+2 Misticismo, +2 Vontade)',
          'systems/tormenta20/icons/magias/orientacao.webp',
          'Bônus contínuo para você (aliados em alcance curto também recebem).',
          [
            { key: 'system.pericias.mist.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
          ]
        )
      ]
    }),
    distPower(D, 'Demonstrações Práticas', {
      page: 207,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/visao-mistica.webp',
      description: 'Quando um inimigo falha em um teste de resistência contra uma de suas magias, você pode fazer um teste de Misticismo para ajudar. Até a próxima rodada, cada aliado em alcance curto recebe um bônus em Misticismo e na CD de suas magias igual ao bônus fornecido por essa ajuda.'
    }),
    distPower(D, 'Notório Saber Arcano', {
      page: 207,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/itens-magicos/tomo-dos-grandes-pensamentos.webp',
      description: 'Você recebe um assistente, um parceiro veterano a sua escolha entre adepto e magivocador. Além disso, o custo adicional de seus poderes de aprimoramento diminui em –1 PM (somente com magias arcanas).',
      requisitos: 'Orgulho do Mestre, dois poderes de aprimoramento.'
    }),
    distPower(D, 'Orgulho do Mestre', {
      page: 207,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/chapeu-arcano.webp',
      description: 'Sempre que um inimigo falha em um teste de resistência contra uma magia de um aliado em alcance curto, se essa magia custou pelo menos 1 PM, você recebe 1 PM temporário cumulativo. Você pode ganhar um máximo de PM temporários por cena igual ao dobro do número de poderes da distinção que possui, e eles desaparecem no fim da cena.',
      requisitos: 'Demonstrações Práticas.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 17. Senador (PDF pp. 210–212 | livro pp. 208–210)
// ---------------------------------------------------------------------------
function buildSenador() {
  const D = 'Senador';
  const marca = 'Retórica Impecável';
  return [
    distSummary(D, {
      page: 209,
      img: 'systems/tormenta20/icons/poderes/concedidos-justica.webp',
      lore: '<p>Mesmo com Tiberus assolada pela Tormenta e o Império de Tauron em ruínas, o Senado segue preservando a lei — ou os interesses de seus membros. Figuras ambiciosas e influentes, os senadores lutam não com gládios, mas com decretos, alianças e oratória implacável.</p>',
      admissao: '<p>O candidato deve ser cidadão do <strong>Império de Tauron</strong> com plenos direitos políticos. Deve prestar serviço em uma legião por alguns meses e exercer algum cargo burocrático imperial (etapa dispensável para famílias muito prestigiosas, heróis do Império ou longa carreira nas legiões). Por fim, deve passar alguns meses em Tiberus em campanha política — conquistando favores, discursando e gastando recursos consideráveis — e vencer uma eleição para o Senado.</p>',
      marcaNome: marca,
      extras: '<h3>O Curso de Honra</h3><p>Trajetória pública tradicional do Império de Tauron: <strong>Serviço Militar</strong> (legiões até posto de liderança ou tribuno) → <strong>Serviço Público</strong> (cargo burocrático, impostos, rações, Arena ou clericato oficial) → <strong>Senado</strong> (eleição para vaga de nobres, plebeus ou dinastias) → <strong>Governo</strong> (governador vitalício de província escolhido pelo Triunvirato) → <strong>Triunvirato</strong> (um dos governantes supremos do Império).</p>'
    }),
    distMarca(D, marca, {
      page: 209,
      img: 'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
      description: '<p><em>Enquanto as legiões lutam com gládios e escudos, o senador luta com palavras.</em></p><p>Você recebe +2 em Nobreza e pode usar Carisma como atributo-chave dessa perícia (em vez de Inteligência).</p>',
      effects: [
        effOn(
          'Retórica Impecável (+2 Nobreza, Car)',
          'systems/tormenta20/icons/itens/gerais/traje-da-corte.webp',
          'Concede +2 em Nobreza e substitui Inteligência por Carisma como atributo-chave.',
          [
            { key: 'system.pericias.nobr.outros', mode: 2, value: '2' },
            { key: 'system.pericias.nobr.atributo', mode: 5, value: 'car' }
          ]
        )
      ]
    }),
    distPower(D, 'Cofres Fundos', {
      page: 210,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/riqueza.webp',
      description: 'Uma vez por aventura, você pode receber fundos do Senado. Faça um teste de Carisma com um bônus de +4 por poder da distinção. Você recebe um número de tibares de ouro igual ao resultado do teste. Se tiver pelo menos três poderes da distinção, também pode requisitar um item mágico menor, que deve ser devolvido (ou reembolsado) ao Senado no fim da aventura. Se tiver cinco poderes da distinção, o item requisitado pode ser médio. O uso deste poder é condicionado ao local onde você se encontra e a sua possibilidade de contactar o Senado ou seus representantes.',
      requisitos: 'treinado em Diplomacia e Nobreza.'
    }),
    distPower(D, 'Apoio Popular', {
      page: 210,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/realeza.webp',
      description: 'Você pode usar o poder Autoridade Feudal (Tormenta20, p. 79). Se já o possui, pode conclamar dois parceiros pagando os custos de cada um. Para cada dois outros poderes da distinção, o nível desses parceiros aumenta em um (de iniciante para veterano, de veterano para mestre).',
      requisitos: 'Um Minotauro de Bem.'
    }),
    distPower(D, 'Deliberação Desnorteante', {
      page: 210,
      execucao: 'free',
      custo: 1,
      img: 'systems/tormenta20/icons/magias/marca-da-obediencia.webp',
      description: 'Quando usa uma habilidade que exige um teste de Vontade, você pode gastar 1 PM. Se fizer isso, as criaturas que falharem nesse teste ficam pasmas por 1 rodada (uma vez por cena).',
      requisitos: 'Cofres Fundos.'
    }),
    distPower(D, 'Inocência Convicta', {
      page: 210,
      execucao: 'reaction',
      custo: 2,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/orgulho.webp',
      description: 'Quando falha em um teste de resistência, você pode gastar 2 PM para rolar novamente, usando Nobreza em vez da perícia original, com um bônus igual ao total de poderes da distinção que você possui.',
      requisitos: 'Um Minotauro de Bem.'
    }),
    distPower(D, 'Um Minotauro de Bem', {
      page: 210,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
      description: 'Você recebe +1 em testes de perícias baseadas em Carisma e na CD dos testes de Vontade para resistir às suas habilidades. Para cada outro poder da distinção, esses bônus aumentam em +1.',
      requisitos: 'Cofres Fundos.',
      effects: [
        effOn(
          'Um Minotauro de Bem (+1 Perícias de Carisma base)',
          'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
          'Concede +1 nas perícias baseadas em Carisma. Ajuste manualmente para +1 por outro poder da distinção.',
          [
            { key: 'system.pericias.ades.outros', mode: 2, value: '1' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '1' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '1' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '1' },
            { key: 'system.pericias.nobr.outros', mode: 2, value: '1' }
          ]
        ),
        effOff(
          'Um Minotauro de Bem (+1 CD Vontade base)',
          'systems/tormenta20/icons/itens/gerais/anel-sinete.webp',
          'Ativo na CD de testes de Vontade para resistir às suas habilidades (+1 por outro poder da distinção).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        )
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 18. Vigarista (PDF pp. 213–215 | livro pp. 211–213)
// ---------------------------------------------------------------------------
function buildVigarista() {
  const D = 'Vigarista';
  const marca = 'Tirar Leite de Pedra';
  return [
    distSummary(D, {
      page: 213,
      img: 'systems/tormenta20/icons/poderes/concedidos-ambicao.webp',
      lore: '<p>Uma mentira pequena ou um boato maldoso são apenas desonestidades banais. A verdadeira vigarice pertence a um patamar elevado — grandes golpes e falcatruas engenhosas capazes de esvaziar os bolsos de uma multidão ou de uma cidade inteira.</p>',
      admissao: '<p>Não há organização ou treinamento formal. O candidato deve primeiro aceitar que ainda é um otário e <strong>cair de verdade</strong> em vários golpes de outros golpistas (não vale fingir ou pagar voluntariamente). Quando julgar estar pronto, deve planejar e executar com sucesso um <strong>grande golpe</strong> em várias etapas envolvendo muitas pessoas. Se falhar, perde os “lucros” nos dias seguintes em um golpe alheio e precisa perceber que deve recomeçar do zero.</p>',
      marcaNome: marca
    }),
    distMarca(D, marca, {
      page: 213,
      img: 'systems/tormenta20/icons/itens/gerais/joia-falsificada.webp',
      description: '<p><em>Onde os outros veem miséria, o vigarista vê oportunidade.</em></p><p>Quando está em qualquer tipo de comunidade, você pode usar Enganação para fazer testes de sustento (Tormenta20, p. 128) com pequenos golpes: vendendo poções falsas, lixo como relíquias sagradas ou qualquer outro produto enganoso. Você leva 1 dia, em vez de uma semana, para fazer esse teste, e recebe um bônus de +2 em cidades, +5 em vilas e +10 em aldeias. Se falhar em um teste, não pode tentar de novo na mesma comunidade durante um mês… e, se rolar 1 natural no teste, é desmascarado pela população!</p>',
      effects: [
        effOff(
          'Tirar Leite de Pedra (Cidade: +2 Enganação)',
          'systems/tormenta20/icons/itens/gerais/joia-falsificada.webp',
          'Ativo em testes de sustento com Enganação em cidades.',
          [{ key: 'system.pericias.enga.outros', mode: 2, value: '2' }]
        ),
        effOff(
          'Tirar Leite de Pedra (Vila: +5 Enganação)',
          'systems/tormenta20/icons/itens/gerais/joia-falsificada.webp',
          'Ativo em testes de sustento com Enganação em vilas.',
          [{ key: 'system.pericias.enga.outros', mode: 2, value: '5' }]
        ),
        effOff(
          'Tirar Leite de Pedra (Aldeia: +10 Enganação)',
          'systems/tormenta20/icons/itens/gerais/joia-falsificada.webp',
          'Ativo em testes de sustento com Enganação em aldeias.',
          [{ key: 'system.pericias.enga.outros', mode: 2, value: '10' }]
        )
      ]
    }),
    distPower(D, 'Aquele Papinho', {
      page: 213,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/insolencia.webp',
      description: 'Você recebe +1 em Diplomacia, Enganação e Intuição e na CD de suas habilidades (exceto magias) baseadas em Carisma. Esses bônus aumentam em +1 para cada outro poder da distinção que você possuir.',
      requisitos: 'treinado em Enganação, Aparência Inofensiva.',
      effects: [
        effOn(
          'Aquele Papinho (+1 Dipl, Enga, Intu base)',
          'systems/tormenta20/icons/poderes/classes/especialistas/insolencia.webp',
          'Concede +1 em Diplomacia, Enganação e Intuição. Ajuste para +1 por outro poder da distinção.',
          [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '1' },
            { key: 'system.pericias.intu.outros', mode: 2, value: '1' }
          ]
        ),
        effOff(
          'Aquele Papinho (+1 CD Carisma base)',
          'systems/tormenta20/icons/poderes/classes/especialistas/insolencia.webp',
          'Ativo na CD de habilidades (exceto magias) baseadas em Carisma (+1 por outro poder da distinção).',
          [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        )
      ]
    }),
    distPower(D, 'Calma Lá', {
      page: 213,
      execucao: 'full',
      custo: 0,
      img: 'systems/tormenta20/icons/magias/tranquilidade.webp',
      description: 'Você não sofre a penalidade de –10 por fazer um teste de Diplomacia para mudar atitude como uma ação completa e, quando a primeira rodada de combate se inicia, pode fazer um desses testes antes de todos os participantes agirem. Se mudar a atitude de algum inimigo para indiferente ou melhor dessa forma, em vez disso ele fica pasmo por 1 rodada.',
      requisitos: 'Aquele Papinho.'
    }),
    distPower(D, 'Efeito Placebo', {
      page: 213,
      execucao: 'full',
      custo: 3,
      img: 'systems/tormenta20/icons/itens/gerais/elixir-do-amor.webp',
      description: 'Para cada poder da distinção, escolha uma magia de 1º círculo, arcana ou divina, que possa ser transformada em poção. Você pode gastar uma ação completa e 3 PM para transformar um de seus misteriosos elixires de água com açúcar em uma poção de uma dessas magias instantaneamente (atributo-chave Carisma). O custo do item é reduzido à metade e você não precisa fazer o teste de Ofício (alquimista), mas a poção só dura até o fim da cena.',
      requisitos: 'Aquele Papinho.'
    }),
    distPower(D, 'Na Cara Não!', {
      page: 213,
      execucao: 'passive',
      custo: 0,
      img: 'systems/tormenta20/icons/poderes/classes/especialistas/audacia.webp',
      description: 'Quando usa Rolamento Defensivo, você recebe um uso adicional de Aparência Inofensiva nessa cena.',
      requisitos: 'Aquele Papinho, Rolamento Defensivo.'
    }),
    distPower(D, 'Relíquias Sagradas', {
      page: 213,
      execucao: 'move',
      custo: 2,
      img: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
      description: 'Você pode enfeitar um item mundano com motivos religiosos para que ele se pareça com um acessório mágico menor a sua escolha. Fazer isso gasta 1 hora de trabalho e 1/100 do preço do acessório. Para usar a “relíquia” primeiro você precisa empunhá-la (ou vesti-la) e gastar uma ação de movimento e 2 PM para professar seus poderes em voz alta. Se fizer isso, ela funciona como se fosse verdadeira até o fim da cena, ou até você ativar outra de suas relíquias. Você pode ter até uma relíquia sagrada por poder da distinção que possuir.',
      requisitos: 'Calma Lá, Efeito Placebo.'
    })
  ];
}

module.exports = function buildDistincoes2() {
  return [
    ...buildEscapistaMagnifico(),
    ...buildGiganteFurioso(),
    ...buildGineteDeNamalkah(),
    ...buildGuerreiroMagico(),
    ...buildInfiltradorDeWynlla(),
    ...buildMagoDaOrdemDoVazio(),
    ...buildMagoDeBatalhaDeWynlla(),
    ...buildMedicoDeSalistick(),
    ...buildMestreBebado(),
    ...buildMestreCozinheiro(),
    ...buildMestreDosDesejos(),
    ...buildMestreMahouJutsu(),
    ...buildMosqueteiroDeRishantor(),
    ...buildMutagenista(),
    ...buildPistoleiroDeSmokestone(),
    ...buildProfessorDeMagia(),
    ...buildSenador(),
    ...buildVigarista()
  ];
};
