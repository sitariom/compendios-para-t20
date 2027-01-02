#!/usr/bin/env node
/**
 * Poderes Gerais declarativos v3.2.1 — Tormenta 20: Heróis de Arton (JdA)
 * Capítulo 1: Novos Poderes Gerais (livro pp. 78–83; PDF pp. 80–85)
 *             Poderes de Grupo (livro pp. 92–95; PDF pp. 94–97)
 *
 * Inventário exato conferido contra Tabelas 1-18, 1-19, 1-20, 1-21 e 1-23 (78 poderes, 0 duplicatas):
 *  - Combate  (Tabela 1-18): 25 (tipo: 'geral', subtipo: 'combate')
 *  - Destino  (Tabela 1-19): 13 (tipo: 'geral', subtipo: 'destino')
 *  - Magia    (Tabela 1-20): 14 (tipo: 'geral', subtipo: 'magia')
 *  - Tormenta (Tabela 1-21):  6 (tipo: 'geral', subtipo: 'tormenta')
 *  - Grupo    (Tabela 1-23): 20 (tipo: 'geral', subtipo: 'geral', tags: ['Poder de Grupo'])
 */

const { makePowerEntry, buildActiveEffect, ICONS } = require('./helpers');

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

function combate(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'combate',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.combate,
    page,
    effects
  });
}

function destino(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'destino',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.destino,
    page,
    effects
  });
}

function magia(name, { page, execucao = 'passive', custo = 0, description, requisitos = 'Lançar magias.', magico = false, aprimoramento = false, effects = [] }) {
  const baseHtml = description.startsWith('<') ? description : `<p>${description}</p>`;
  const withTag = aprimoramento ? `<p><em>Aprimoramento.</em></p>${baseHtml}` : baseHtml;
  const finalDesc = magico ? `${withTag}<p><em>Efeito mágico.</em></p>` : withTag;
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'magia',
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img: ICONS.magiaPoder,
    page,
    effects
  });
}

function tormenta(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'tormenta',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.tormenta,
    page,
    effects
  });
}

function grupo(name, { page, execucao = 'passive', custo = 0, description, requisitos = '', effects = [] }) {
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'geral',
    execucao,
    custo,
    description,
    requisitos,
    img: ICONS.svgSkills,
    page,
    tags: ['Poder de Grupo'],
    folderPath: ['Geral', 'Geral', 'Poderes de Grupo'],
    effects
  });
}

function buildPoderesGerais() {
  return [
    // =========================================================================
    // PODERES DE COMBATE (25) — livro pp. 78–79 (PDF pp. 80–81) | Tabela 1-18
    // =========================================================================
    combate('Arremesso Devastador', {
      page: 78,
      execucao: 'free',
      custo: 1,
      description: '<p>Quando faz um ataque à distância com uma arma de arremesso, você pode gastar 1 PM. Se fizer isso e acertar o ataque, além do dano você faz uma manobra derrubar ou empurrar contra o alvo, usando o resultado do ataque como o teste de manobra.</p>',
      requisitos: 'Arremesso Potente.'
    }),
    combate('Ataque com o Cabo', {
      page: 78,
      execucao: 'free',
      custo: 1,
      description: '<p>Uma vez por rodada, quando usa a ação agredir enquanto empunha uma arma alongada, você pode gastar 1 PM. Se fizer isso, pode fazer um ataque extra com o cabo da arma. Você usa as mesmas estatísticas de um ataque normal da arma, mas seu dano básico se torna 1d6 (impacto) e seu crítico se torna x2.</p>',
      requisitos: 'Estilo de Arma Longa.'
    }),
    combate('Ataque em Arco', {
      page: 78,
      execucao: 'free',
      custo: 2,
      description: '<p>Quando faz um ataque corpo a corpo, você pode gastar 2 PM. Se fizer isso, seu ataque pode acertar até três criaturas adjacentes entre si que estejam em seu alcance (faça um único teste de ataque e compare-o com a Defesa de cada criatura). Se você estiver atacando um bando, em vez disso seu ataque causa 50% a mais de dano.</p>',
      requisitos: 'Treinado em Luta, 4º nível de personagem.'
    }),
    combate('Bravura Indômita', {
      page: 78,
      description: '<p>Se estiver adjacente a dois ou mais inimigos aptos a atacá-lo, você recebe +2 em testes de ataque e na margem de ameaça.</p>',
      requisitos: 'Treinado em Vontade.',
      effects: [
        effOff('Bravura Indômita (+2 Ataque)', ICONS.combate, 'Ative quando estiver adjacente a dois ou mais inimigos aptos a atacá-lo (+2 em testes de ataque e +2 na margem de ameaça).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Briga de Rua', {
      page: 78,
      execucao: 'free',
      custo: 1,
      description: '<p>Você sabe chutar áreas sensíveis dos inimigos e usar outros truques sujos. Uma vez por rodada, quando faz uma finta, você pode gastar 1 PM. Se fizer isso e vencer o teste oposto da finta, além dos efeitos de fintar, você pode fazer um ataque desarmado contra o alvo como uma ação livre. Se acertar esse ataque, causa +2d6 pontos de dano.</p>',
      requisitos: 'Briga ou Estilo Desarmado.'
    }),
    combate('Chuva de Golpes', {
      page: 78,
      description: '<p>Quando ataca com duas armas empunhadas usando o poder Estilo de Duas Armas, você pode fazer um ataque desarmado adicional.</p>',
      requisitos: 'Briga ou Estilo Desarmado, Estilo de Duas Armas.'
    }),
    combate('Catafractário', {
      page: 78,
      description: '<p>Antigos guerreiros montados de Lamnor, os catafractários eram famosos por suas táticas defensivas. Embora suas unidades não existam mais, suas técnicas perduraram. Se estiver montado e vestindo armadura pesada, você recebe +1 na Defesa por nível de parceiro de sua montaria.</p>',
      requisitos: 'Encouraçado, Ginete.',
      effects: [
        effOff('Catafractário (+1 Def por nível da montaria)', ICONS.combate, 'Ative quando estiver montado e vestindo armadura pesada. Ajuste o valor conforme o nível de parceiro da montaria (Iniciante +1, Veterano +2, Mestre +3).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    combate('Contra-Ataque', {
      page: 78,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Uma vez por rodada, se uma criatura atacá-lo e errar, você pode gastar 2 PM para fazer um ataque corpo a corpo contra essa criatura.</p>',
      requisitos: 'Combate Defensivo.'
    }),
    combate('Coragem Aguerrida', {
      page: 78,
      description: '<p>Quando estiver com metade ou menos de seus PV totais, você recebe +2 em testes de perícia e na Defesa.</p>',
      requisitos: 'Treinado em Vontade.',
      effects: [
        effOff('Coragem Aguerrida (+2 Perícias e Defesa)', ICONS.combate, 'Ative quando estiver com metade ou menos de seus PV totais (+2 em testes de perícia e na Defesa).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Corte Lacerante', {
      page: 78,
      execucao: 'free',
      custo: 2,
      description: '<p>Quando ataca com uma arma corpo a corpo de corte, você pode gastar 2 PM. Se acertar o ataque, você causa +1d10 pontos de dano e o alvo fica sangrando.</p>',
      requisitos: 'Treinado em Luta.'
    }),
    combate('Defesa Armada', {
      page: 78,
      description: '<p>Sua arma é tão grande que funciona como um escudo, protegendo-o dos ataques de seus inimigos! Se estiver usando uma arma corpo a corpo de duas mãos, você recebe +2 na Defesa e em Fortitude.</p>',
      requisitos: 'Estilo de Duas Mãos.',
      effects: [
        effOff('Defesa Armada (+2 Defesa e Fortitude)', ICONS.combate, 'Ative enquanto estiver usando uma arma corpo a corpo de duas mãos (+2 na Defesa e em Fortitude).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Encastelado', {
      page: 78,
      description: '<p>Se estiver usando uma armadura pesada, você recebe redução de dano 2. Essa RD aumenta em +1 para cada outro poder que você possua que tenha Encouraçado como pré-requisito.</p>',
      requisitos: 'Encouraçado, 5º nível de personagem.',
      effects: [
        effOff('Encastelado (RD 2+)', ICONS.combate, 'Ative enquanto estiver usando armadura pesada (RD 2, aumentando em +1 para cada outro poder que tenha Encouraçado como pré-requisito).', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Escudo Heroico', {
      page: 79,
      execucao: 'free',
      custo: 1,
      description: '<p>Você pode empunhar e soltar seu escudo como ação livre e, quando ataca com ele, pode tratá-lo como uma arma de arremesso com alcance curto. Sempre que arremessa o escudo, você pode gastar 1 PM. Se fizer isso e acertar o ataque, você pode fazer com que ele retorne à sua mão (pegá-lo é uma reação) ou ricocheteie contra outro alvo; nesse caso, você faz um novo ataque à distância com uma penalidade cumulativa de –5. Você pode continuar atacando novos alvos até recuperar o escudo ou errar um ataque.</p>',
      requisitos: 'Ataque com Escudo.'
    }),
    combate('Estocada Pungente', {
      page: 79,
      execucao: 'free',
      custo: 2,
      description: '<p>Quando ataca com uma arma corpo a corpo de perfuração, você pode gastar 2 PM. Se acertar, o alvo sofre –5 em rolagens de dano por 1 rodada.</p>',
      requisitos: 'Treinado em Luta.'
    }),
    combate('Estudar o Adversário', {
      page: 79,
      description: '<p>Na primeira vez na rodada em que erra um ataque, você recebe um bônus cumulativo de +2 em testes de ataque contra o mesmo alvo até o fim da cena.</p>',
      requisitos: 'Int 1.',
      effects: [
        effOff('Estudar o Adversário (+2 Ataque cumulativo)', ICONS.combate, 'Ative ao errar seu primeiro ataque na rodada (+2 cumulativo em testes de ataque contra o mesmo alvo até o fim da cena).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Firula Inspiradora', {
      page: 79,
      execucao: 'move',
      custo: 1,
      description: '<p>Você pode gastar uma ação de movimento e 1 PM para realizar uma firula qualquer (girar sua arma, fazer uma dancinha…). Faça um teste de Atuação (CD 10). Se passar, você recebe +1 em testes de perícia e na Defesa, +1 adicional para cada 10 pontos pelos quais o resultado do teste exceder a CD, até o início do seu próximo turno.</p>',
      effects: [
        effOff('Firula Inspiradora (+1 Perícias e Defesa)', ICONS.combate, 'Ative após passar no teste de Atuação (CD 10). Ajuste para +1 adicional a cada 10 pontos acima da CD, até o início do próximo turno.', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    combate('Matador de Monstros', {
      page: 79,
      description: '<p>Você recebe +1d10 nas rolagens de dano contra criaturas de tamanho Grande ou maior, e essas criaturas não recebem bônus por tamanho em testes de manobras de combate contra você.</p>',
      requisitos: '5º nível de personagem.',
      effects: [
        effOff('Matador de Monstros (+1d10 Dano)', ICONS.combate, 'Ative ao atacar criaturas de tamanho Grande ou maior (+1d10 nas rolagens de dano).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1d10' }
        ])
      ]
    }),
    combate('Mobilidade', {
      page: 79,
      description: '<p>Quando usa a ação movimentar-se e percorre pelo menos 6m, você recebe +2 em testes de ataque e na Defesa até o início do seu próximo turno.</p>',
      requisitos: 'Esquiva.',
      effects: [
        effOff('Mobilidade (+2 Ataque e Defesa)', ICONS.combate, 'Ative após usar a ação movimentar-se e percorrer pelo menos 6m (+2 em ataques e na Defesa até o início do próximo turno).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    combate('Na Mosca', {
      page: 79,
      execucao: 'free',
      custo: 1,
      description: '<p>Se fizer um ataque à distância, você pode gastar 1 PM. Se acertar o ataque, você causa um dado extra de dano do mesmo tipo (por exemplo, com uma besta pesada, causa +1d12).</p>',
      requisitos: 'Estilo de Arremesso ou Estilo de Disparo.'
    }),
    combate('Pancada Estonteante', {
      page: 79,
      execucao: 'free',
      custo: 2,
      description: '<p>Quando ataca com uma arma corpo a corpo de impacto, você pode gastar 2 PM. Se você acertar o ataque, o alvo fica desprevenido por uma rodada (ou seja, até o fim do seu próximo turno).</p>',
      requisitos: 'Treinado em Luta.'
    }),
    combate('Precisão Letal', {
      page: 79,
      description: '<p>A margem de ameaça de seus ataques aumenta em +1.</p>',
      requisitos: '11º nível de personagem.'
    }),
    combate('Sanguinário', {
      page: 79,
      description: '<p>Sempre que você causar 10 ou mais pontos de dano em um ou mais inimigos, recebe um bônus cumulativo de +1 em rolagens de dano até o fim da cena (limitado pela sua Força).</p>',
      effects: [
        effOff('Sanguinário (+1 Dano cumulativo)', ICONS.combate, 'Ative e incremente ao causar 10 ou mais pontos de dano (cumulativo até o limite de sua Força, até o fim da cena).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    combate('Sentinela Implacável', {
      page: 79,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Uma vez por rodada, se você estiver empunhando uma arma de disparo carregada e um inimigo se mover dentro do alcance da arma, você pode gastar 2 PM para fazer um ataque contra essa criatura usando essa arma.</p>',
      requisitos: 'Sab 1, treinado em Iniciativa e Percepção, Estilo de Disparo.'
    }),
    combate('Sequência de Golpes', {
      page: 79,
      description: '<p>Você desfere uma tempestade de golpes, usando a força de um movimento para impulsionar o outro, sem dar chance para sua vítima reagir. Quando você acerta um ataque corpo a corpo em uma criatura, recebe um bônus cumulativo de +1 em testes de ataque e rolagens de dano contra a mesma criatura nesse turno (limitado pela sua Força).</p>',
      effects: [
        effOff('Sequência de Golpes (+1 Ataque e Dano CaC)', ICONS.combate, 'Ative ao acertar ataques corpo a corpo na mesma criatura no mesmo turno (cumulativo até o limite de sua Força).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1' }
        ])
      ]
    }),
    combate('Truque da Mão Lesta', {
      page: 79,
      execucao: 'free',
      custo: 0,
      description: '<p>Se estiver usando uma arma corpo a corpo em uma mão e nada na outra, você pode trocar a arma de mãos rapidamente para confundir um inimigo adjacente. Esse inimigo fica desprevenido até o fim do seu turno e, se você acertá-lo nesse turno, seu dano com a arma aumenta em dois passos. Você pode usar este poder uma vez por inimigo em cada cena.</p>',
      requisitos: 'Estilo de Uma Arma.'
    }),

    // =========================================================================
    // PODERES DE DESTINO (13) — livro pp. 80 e 82 (PDF pp. 82 e 84) | Tabela 1-19
    // =========================================================================
    destino('Alma Livre', {
      page: 80,
      description: '<p>Arton tem muitas maravilhas a serem exploradas, muitos caminhos a serem percorridos — e você não é louco de se prender a um só. Escolha uma classe. Você pode escolher um poder dessa classe como se pertencesse a ela (para efeitos de nível na classe desse poder, considere seu nível de personagem −4). Note que você não recebe o poder, apenas o direito de escolhê-lo mais tarde.</p>'
    }),
    destino('Andarilho Urbano', {
      page: 80,
      description: '<p>Nas tavernas mais sujas e nos becos mais escuros... você está em casa. Se estiver em uma cidade, você recebe +2 na Defesa, em Enganação e em Investigação.</p>',
      effects: [
        effOff('Andarilho Urbano (+2 Def, Enganação e Investigação)', ICONS.destino, 'Ative quando estiver em uma cidade (+2 na Defesa, em Enganação e em Investigação).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inve.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    destino('Carícias Revigorantes', {
      page: 80,
      execucao: 'minute',
      custo: 2,
      description: '<p>Você sabe como aliviar as dores e tristezas de uma pessoa. Você pode gastar 1 minuto e 2 PM para recuperar 2d4 PM de uma criatura adjacente. Uma mesma criatura só pode receber os benefícios deste poder uma vez por dia.</p>',
      requisitos: 'Car 2, Sedução Lasciva.'
    }),
    destino('Diligente', {
      page: 80,
      execucao: 'move',
      custo: 0,
      description: '<p>Você pode gastar uma ação de movimento para se concentrar na tarefa à frente. Se fizer isso, recebe +2 em um teste de perícia (exceto testes de ataque) que exija no máximo uma ação completa para ser realizado e que seja realizado até o fim do seu próximo turno.</p>',
      effects: [
        effOff('Diligente (+2 em perícia)', ICONS.destino, 'Ative após gastar uma ação de movimento para se concentrar (+2 em um teste de perícia, exceto ataque, realizado até o fim do próximo turno).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    destino('Foco em Habilidade', {
      page: 80,
      description: '<p>Escolha uma habilidade. A CD para resistir a essa habilidade aumenta em +2. Você pode escolher este poder outras vezes para habilidades diferentes. Este poder não pode ser aplicado a magias (mas veja Foco em Magia e Especialização em Magia).</p>'
    }),
    destino('Grandão', {
      page: 80,
      description: '<p>Você conta como uma categoria de tamanho maior para propósitos do modificador de Furtividade e manobras, espaço ocupado e alcance natural. Além disso, sua capacidade de carga aumenta em 5 espaços.</p>',
      requisitos: 'Con 2.',
      effects: [
        effOn('Grandão (+5 Espaços de Carga)', ICONS.destino, 'Sua capacidade de carga aumenta em 5 espaços.', [
          { key: 'system.attributes.carga.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    destino('Herói dos Sete Instrumentos', {
      page: 80,
      description: '<p>Você aprendeu de tudo um pouco e um pouco de tudo. Você recebe um bônus de +1 em testes de perícias nas quais não é treinado. No 7º nível esse bônus aumenta para +2 e, no 15º nível, aumenta para +3.</p>',
      effects: [
        effOff('Herói dos Sete Instrumentos (+1/+2/+3 não treinadas)', ICONS.destino, 'Ative ao realizar testes de perícias nas quais você não é treinado (+1; +2 no 7º nível; +3 no 15º nível).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    destino('Impostor', {
      page: 80,
      execucao: 'free',
      custo: 2,
      description: '<p>Graças a seu extremo charme e autoconfiança, você consegue convencer outras pessoas — e você mesmo! — de que tem certas habilidades que, na verdade, não possui. Uma vez por cena, quando faz um teste de perícia que exija no máximo uma ação completa para ser realizado, você pode gastar 2 PM para usar Enganação no lugar dessa perícia.</p>',
      requisitos: 'Car 3, Foco em Perícia (Enganação).'
    }),
    destino('Liderança Inspiradora', {
      page: 80,
      description: '<p>Seu magnetismo pessoal deixa seus seguidores ávidos para ajudá-lo. Você gasta uma ação padrão (em vez de completa) para posicionar seus capangas em combate. Além disso, uma vez por rodada, pode gastar uma ação livre para fazê-los movimentar-se ou causar dano (mas continua só podendo fazê-los causar dano uma vez por rodada; veja p. 240).</p>',
      requisitos: 'Car 1.'
    }),
    destino('Meditação Autoafirmativa', {
      page: 80,
      execucao: 'day',
      custo: 0,
      description: '<p>Você pode entrar em um transe hipnótico no qual convence a si mesmo de que possui certas habilidades. Para usar este poder, você deve escolher um benefício da tabela abaixo e meditar por 1 dia. No fim do dia, faça um teste de Carisma (CD conforme o benefício escolhido). Se passar, você adquire esse benefício por uma semana ou até usar este poder novamente.</p><table><thead><tr><th>Benefício</th><th>CD</th></tr></thead><tbody><tr><td>“Eu sei lutar.” +1 em testes de ataque</td><td>15</td></tr><tr><td>“Eu sei lutar muito bem.” +2 em testes de ataque</td><td>20</td></tr><tr><td>“Por Anilatir, como eu luto bem!” +3 em testes de ataque</td><td>25</td></tr><tr><td>“Ninguém toca em mim.” +2 na Defesa</td><td>20</td></tr><tr><td>“Nada me afeta.” +5 em testes de resistência</td><td>20</td></tr><tr><td>“Eu sei fazer isso.” Torna-se treinado em uma perícia</td><td>17</td></tr><tr><td>“Eu sou bom demais!” Pode usar um poder cujos pré-requisitos você cumpra</td><td>22</td></tr></tbody></table><p>Enquanto medita, você fica fascinado. Você pode meditar por mais de um dia; nesse caso, cada dia fornece um bônus de +1 no teste de Carisma, até um máximo de +7 para uma semana. Mestres malvados podem exigir testes de Fortitude para personagens que passem vários dias sem se alimentar (veja “Fome e Sede”, Tormenta20, p. 319).</p>',
      requisitos: 'Sab 1, Car 1, 5º nível de personagem.',
      effects: [
        effOff('Meditação: “Eu sei lutar.” (+1 Ataque)', ICONS.destino, 'CD 15. +1 em testes de ataque por 1 semana.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }
        ]),
        effOff('Meditação: “Eu sei lutar muito bem.” (+2 Ataque)', ICONS.destino, 'CD 20. +2 em testes de ataque por 1 semana.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ]),
        effOff('Meditação: “Por Anilatir, como eu luto bem!” (+3 Ataque)', ICONS.destino, 'CD 25. +3 em testes de ataque por 1 semana.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '3' }
        ]),
        effOff('Meditação: “Ninguém toca em mim.” (+2 Defesa)', ICONS.destino, 'CD 20. +2 na Defesa por 1 semana.', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ]),
        effOff('Meditação: “Nada me afeta.” (+5 Resistências)', ICONS.destino, 'CD 20. +5 em testes de resistência por 1 semana.', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    }),
    destino('Pose Assustadora', {
      page: 80,
      execucao: 'move',
      custo: 1,
      description: '<p>Você recebe +2 em Intimidação e pode gastar 1 PM para assustar como uma ação de movimento.</p>',
      requisitos: 'Car 1, treinado em Intimidação.',
      effects: [
        effOn('Pose Assustadora (+2 Intimidação)', ICONS.destino, 'Você recebe +2 em Intimidação.', [
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    destino('Sedução Lasciva', {
      page: 82,
      execucao: 'minute',
      custo: 3,
      description: '<p>Você pode seduzir pessoas com olhares, palavras, dança… Faça um teste de Enganação oposto pelo teste de Vontade de seu alvo. Se você vencer, o alvo fica enfeitiçado por 1 dia (se você falhar, não pode mais tentar com esse alvo nessa cena). Usar este poder gasta alguns minutos de interação e 3 PM.</p>',
      requisitos: 'Car 1, treinado em Enganação.'
    }),
    destino('Ventriloquismo', {
      page: 82,
      execucao: 'free',
      custo: 1,
      description: '<p>Você pode gastar 1 PM para fazer sua voz parecer vir de outro lugar (como de outra criatura, de uma estátua, de trás de uma porta, do fim de um corredor...) por 1 rodada. De acordo com o mestre, se um uso deste poder gerar uma situação muito suspeita, você precisará fazer um teste de Enganação oposto pela Intuição de quem está tentando enganar. Se a criatura vencê-lo, percebe que o som vem de você.</p>',
      requisitos: 'Treinado em Atuação e Enganação.'
    }),

    // =========================================================================
    // PODERES DE MAGIA (14) — livro pp. 82–83 (PDF pp. 84–85) | Tabela 1-20
    // =========================================================================
    magia('Barreira Mística', {
      page: 82,
      execucao: 'reaction',
      custo: 1,
      magico: true,
      description: '<p>Você usa a energia residual da conjuração de feitiços para materializar escudos capazes de protegê-lo de ataques físicos. Quando lança uma magia, você pode gastar 1 PM. Se fizer isso, você recebe +4 na Defesa até o início do seu próximo turno.</p>',
      requisitos: 'Lançar magias.',
      effects: [
        effOff('Barreira Mística (+4 Defesa)', ICONS.magiaPoder, 'Ative ao gastar 1 PM após lançar uma magia (+4 na Defesa até o início do próximo turno).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '4' }
        ])
      ]
    }),
    magia('Esoterismo', {
      page: 82,
      execucao: 'free',
      custo: 2,
      description: '<p>Quando lança uma magia, você pode pagar 2 PM para canalizá-la através de dois itens esotéricos diferentes simultaneamente, recebendo os benefícios de ambos.</p>',
      requisitos: 'Lançar magias de 2º círculo.'
    }),
    magia('Estilo Esotérico', {
      page: 82,
      execucao: 'free',
      custo: 2,
      description: '<p>Uma vez por rodada, quando faz a ação agredir em corpo a corpo enquanto empunha um item esotérico, você pode gastar 2 PM para lançar uma magia como uma ação livre. A magia precisa ter execução original de movimento, padrão ou completa.</p>',
      requisitos: 'Treinado em Luta e Misticismo, 5º nível de personagem.'
    }),
    magia('Encantar Itens Menores', {
      page: 82,
      magico: true,
      description: '<p>Você pode encantar itens mágicos menores permanentes. Fazer isso segue as mesmas regras para fabricar esses itens, mas você usa Misticismo (se lança magias arcanas) ou Religião (se lança magias divinas) no lugar de Ofício e precisa já possuir o item base (você não fabrica o item, apenas adiciona os efeitos mágicos a ele).</p>',
      requisitos: 'Lançar magias de 3º círculo, treinado em Misticismo ou Religião.'
    }),
    magia('Encantar Itens Médios', {
      page: 82,
      magico: true,
      description: '<p>Como Encantar Itens Menores, mas você pode encantar itens médios.</p>',
      requisitos: 'Lançar magias de 4º círculo, Encantar Itens Menores.'
    }),
    magia('Encantar Itens Maiores', {
      page: 82,
      magico: true,
      description: '<p>Como Encantar Itens Menores, mas você pode encantar itens maiores.</p>',
      requisitos: 'Lançar magias de 5º círculo, Encantar Itens Médios.'
    }),
    magia('Especialização em Magia', {
      page: 82,
      description: '<p>Escolha uma magia que possa lançar. A CD para resistir a essa magia aumenta em +2.</p>',
      requisitos: 'Foco em Magia com a magia escolhida.'
    }),
    magia('Explosão Fulgente', {
      page: 82,
      execucao: 'free',
      custo: 1,
      aprimoramento: true,
      description: '<p>Suas chamas mágicas emitem um brilho intenso. Um alvo que falhe no teste de resistência fica cego por 1 rodada (ou ofuscado, se já ficou cego por este aprimoramento nessa cena). Este aprimoramento só pode ser aplicado em magias que causam dano de fogo e permitem testes de resistência. <strong>Custo:</strong> +1 PM.</p>',
      requisitos: 'Lançar magias.'
    }),
    magia('Gênese Elemental', {
      page: 82,
      execucao: 'free',
      custo: 3,
      aprimoramento: true,
      description: '<p>Além do normal, a magia cria 1d4 (+1 por círculo) capangas elementais Pequenos em espaços desocupados adjacentes ao alvo ou dentro da área de efeito da magia (deslocamento 9m, Defesa 15, dano 1d6+1 do tipo da magia, imunidade a atordoamento, cansaço, dano do seu elemento, dano não letal, efeitos de metabolismo e paralisia). Eles desaparecem quando são reduzidos a 0 PV ou no fim da cena. <strong>Custo:</strong> +3 PM.</p>',
      requisitos: 'Lançar magias de 2º círculo.'
    }),
    magia('Magia Dividida', {
      page: 82,
      execucao: 'free',
      custo: 2,
      aprimoramento: true,
      description: '<p>A área da magia é dividida em duas, cada uma com metade do tamanho da original, que não podem se sobrepor. Por exemplo, uma <em>Bola de Fogo</em> (raio de 6m) pode ser dividida em duas áreas com 3m de raio. <strong>Custo:</strong> +2 PM.</p>',
      requisitos: 'Lançar magias de 2º círculo.'
    }),
    magia('Magia Suspensa', {
      page: 82,
      execucao: 'full',
      custo: 0,
      description: '<p>Quando lança uma magia com execução de ação de movimento ou padrão, você pode aumentar sua execução para uma ação completa ou para 2 ou 3 rodadas. Se fizer isso, a CD para resistir à magia aumenta respectivamente em +1, +2 ou +5.</p>',
      requisitos: 'Lançar magias de 2º círculo.',
      effects: [
        effOff('Magia Suspensa (Completa: +1 CD)', ICONS.magiaPoder, 'Ative ao aumentar a execução da magia para uma ação completa (+1 na CD).', [
          { key: 'system.attributes.cd', mode: 2, value: '1' }
        ]),
        effOff('Magia Suspensa (2 rodadas: +2 CD)', ICONS.magiaPoder, 'Ative ao aumentar a execução da magia para 2 rodadas (+2 na CD).', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ]),
        effOff('Magia Suspensa (3 rodadas: +5 CD)', ICONS.magiaPoder, 'Ative ao aumentar a execução da magia para 3 rodadas (+5 na CD).', [
          { key: 'system.attributes.cd', mode: 2, value: '5' }
        ])
      ]
    }),
    magia('Miasma Tóxico', {
      page: 82,
      execucao: 'free',
      custo: 1,
      aprimoramento: true,
      description: '<p>A magia exala vapores nocivos. Um alvo que falhe no teste de resistência fica enjoado por 1 rodada. Este aprimoramento só pode ser aplicado em magias que causam dano de ácido e permitem testes de resistência. <strong>Custo:</strong> +1 PM.</p>',
      requisitos: 'Lançar magias.'
    }),
    magia('Prisão Gélida', {
      page: 83,
      execucao: 'free',
      custo: 1,
      aprimoramento: true,
      description: '<p>A magia cobre os alvos com cristais de gelo. Um alvo que falhe no teste de resistência fica enredado por 1 rodada. Este aprimoramento só pode ser aplicado em magias que causam dano de frio e permitem testes de resistência. <strong>Custo:</strong> +1 PM.</p>',
      requisitos: 'Lançar magias.'
    }),
    magia('Trovão Retumbante', {
      page: 83,
      execucao: 'free',
      custo: 1,
      aprimoramento: true,
      description: '<p>A magia emite um estrondo poderoso. Um alvo que falhe no teste de resistência fica caído (apenas uma vez por cena) e surdo. Este aprimoramento só pode ser aplicado em magias que causam dano de eletricidade e permitem testes de resistência. <strong>Custo:</strong> +1 PM.</p>',
      requisitos: 'Lançar magias.'
    }),

    // =========================================================================
    // PODERES DA TORMENTA (6) — livro p. 83 (PDF p. 85) | Tabela 1-21
    // =========================================================================
    tormenta('Bolsões Insanos', {
      page: 83,
      description: '<p>Seu corpo possui espaços vazios sob sua pele ou carapaça, possibilitando que você carregue mais itens, em lugares nos quais eles dificilmente serão achados. Seu limite de carga aumenta em 2 espaços, mais 1 espaço para cada outro poder da Tormenta que você possui, e você recebe +5 em testes de Ladinagem para ocultar itens nesses espaços.</p>',
      effects: [
        effOn('Bolsões Insanos (+2 Espaços de Carga)', ICONS.tormenta, 'Limite de carga +2 espaços (+1 espaço adicional para cada outro poder da Tormenta que você possui).', [
          { key: 'system.attributes.carga.bonus', mode: 2, value: '2' }
        ]),
        effOff('Bolsões Insanos (+5 Ladinagem para ocultar)', ICONS.tormenta, 'Ative ao fazer testes de Ladinagem para ocultar itens em seus bolsões (+5).', [
          { key: 'system.pericias.ladi.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    tormenta('Carapaça Corrompida', {
      page: 83,
      description: '<p>As placas quitinosas que recobrem seu corpo são especialmente grossas, formadas por matéria vermelha que parece repelir os elementos físicos de Arton. Você recebe redução de dano 1. Essa RD aumenta em +1 para cada dois outros poderes da Tormenta que você possui.</p>',
      requisitos: 'Carapaça.',
      effects: [
        effOn('Carapaça Corrompida (RD 1+)', ICONS.tormenta, 'Você recebe redução de dano 1 (+1 para cada dois outros poderes da Tormenta que você possui).', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '1' }
        ])
      ]
    }),
    tormenta('Repulsivo', {
      page: 83,
      description: '<p>A presença da Tempestade Rubra em você é tão forte que é difícil olhar em sua direção. O primeiro ataque de cada inimigo contra você em cada cena sofre uma penalidade igual ao total de poderes da Tormenta que você possui (incluindo este). Após o primeiro ataque, os inimigos já se acostumaram com sua aparência atroz e não sofrem mais essa penalidade.</p>',
      requisitos: 'Car –1 ou menor.'
    }),
    tormenta('Secreção Cicatrizante', {
      page: 83,
      execucao: 'action',
      custo: 2,
      description: '<p>Você pode gastar uma ação padrão e 2 PM para secretar um fluido rubro e viscoso sobre você mesmo ou uma criatura adjacente. O alvo recupera 2d6+2 PV mas fica enjoado por 1 rodada (Fort CD Con evita). Para cada dois outros poderes da Tormenta que você possui, a cura aumenta em +1d6+1 e a CD aumenta em +1.</p>'
    }),
    tormenta('Simetria Radial', {
      page: 83,
      description: '<p>Aos poucos, seu físico se rearranjou, abandonando a anatomia artoniana quase que por completo. Seus olhos ficam em lados opostos da cabeça e sua boca fica no topo. Seu tórax adquiriu forma tubular e seus braços e pernas são distribuídos em seu corpo de forma que você não tem mais dois “lados”. Você não pode ser flanqueado ou ficar caído e recebe um bônus de +5 para evitar ser agarrado.</p>',
      requisitos: 'Quatro outros poderes da Tormenta.'
    }),
    tormenta('Tempo Místico', {
      page: 83,
      execucao: 'free',
      custo: 2,
      description: '<p>Você é capaz de acessar uma pequena parte do controle dos lefeu sobre o tempo. Uma vez por rodada, quando você lança uma magia com execução de movimento, padrão ou completa, pode gastar 2 PM e perder 1d6, 1d8 ou 1d12 PV para diminuir o tempo de execução da magia em um, dois ou três passos, respectivamente (até um mínimo de ação livre). Essa perda de vida só pode ser curada com descanso.</p>',
      requisitos: 'Dois outros poderes da Tormenta.'
    }),

    // =========================================================================
    // PODERES DE GRUPO (20) — livro pp. 92–95 (PDF pp. 94–97) | Tabela 1-23
    // =========================================================================
    grupo('Abrir a Guarda', {
      page: 92,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Numa luta individual, as mãos e pés de um combatente agem em conjunto, bloqueando, fintando e golpeando. Seu grupo é como um só corpo: em combate, cada um assume um papel, de forma perfeitamente coordenada. Quando você agarra ou derruba um inimigo, aliados com este poder em alcance curto desse inimigo podem gastar 2 PM para fazer um ataque contra ele. Cada personagem só pode fazer um ataque dessa forma por rodada.</p>',
      requisitos: 'Treinado em Luta ou Pontaria.'
    }),
    grupo('Ajuda do Amador', {
      page: 92,
      execucao: 'action',
      custo: 0,
      description: '<p>Num bom grupo de aventureiros, nem todos precisam ser combatentes letais. Alguns podem apenas auxiliar em combate, então brilhar em outras áreas. Você pode gastar uma ação padrão e fazer um teste para ajudar, mas para atrapalhar um inimigo em alcance curto, usando qualquer perícia que possa justificar e que seja aprovada pelo mestre. Se fizer isso, seus aliados com este poder aplicam o bônus da ajuda em seus testes de ataque contra esse inimigo por 1 rodada.</p>'
    }),
    grupo('Apontar Fraqueza', {
      page: 92,
      execucao: 'free',
      custo: 2,
      description: '<p>Alguns membros do grupo são curandeiros, outros são diplomatas, outros são furtivos… E outros sabem bater onde dói. Vocês estão acostumados a seguir o exemplo deles — ainda bem que esses desgraçados estão do seu lado! Quando você faz um acerto crítico, cada aliado com este poder pode gastar 2 PM em seu primeiro ataque contra o mesmo alvo nessa rodada. Se acertar, o ataque é um crítico. Cada personagem só pode fazer um acerto crítico dessa forma por cena.</p>'
    }),
    grupo('Barragem de Golpes', {
      page: 92,
      description: '<p>Quando um de vocês acerta, o golpe é duro. Quando dois acertam, é ainda mais. E quanto mais membros do grupo acertam, mais cada um castiga o oponente. Quando você causa dano em um inimigo, seus aliados com este poder recebem um bônus de +1 em rolagens de dano contra o mesmo alvo pela cena (limitado, para cada personagem, pelo nível dele). O bônus acaba se nenhum personagem com este poder causar dano ao inimigo em uma rodada.</p>',
      effects: [
        effOff('Barragem de Golpes (+1 Dano cumulativo)', ICONS.svgSkills, 'Ative quando aliados com este poder causarem dano ao alvo (cumulativo até o limite do nível, pela cena).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    grupo('Bode Expiatório', {
      page: 93,
      execucao: 'reaction',
      custo: 0,
      description: '<p>Você e seu grupo estão sempre dispostos a assumir a culpa uns pelos outros, mesmo que precisem “forçar os limites da verdade” para isso. Sempre que a categoria de atitude de um NPC piorar em relação a um personagem com este poder, você pode automaticamente assumir a culpa por qualquer evento ou interação que tenha causado isso. A categoria de atitude do NPC piora para você, permanecendo a mesma para seu aliado.</p>'
    }),
    grupo('Bote Coletivo', {
      page: 93,
      description: '<p>Seu grupo é especialista em saltar para a ação como um só, surpreendendo os inimigos com uma saraivada de ataques antes que eles consigam se preparar. Você recebe um bônus igual ao número de aliados com este poder em testes de Iniciativa e, na primeira rodada de cada combate, em testes de perícia e na CD de suas habilidades.</p>',
      requisitos: 'Treinado em Iniciativa.',
      effects: [
        effOff('Bote Coletivo (+Iniciativa por aliado)', ICONS.svgSkills, 'Ajuste o valor para o número de aliados com este poder na cena (+1 por aliado em Iniciativa).', [
          { key: 'system.pericias.inic.outros', mode: 2, value: '1' }
        ]),
        effOff('Bote Coletivo (1ª rodada: +Perícias e +CD)', ICONS.svgSkills, 'Ative na primeira rodada de cada combate. Ajuste conforme o número de aliados com este poder na cena.', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' },
          { key: 'system.attributes.cd', mode: 2, value: '1' }
        ])
      ]
    }),
    grupo('Conforto Familiar', {
      page: 93,
      description: '<p>Sabendo que podem contar uns com os outros, você e seu grupo conseguem relaxar e descansar melhor quando estão juntos. Independente das condições de descanso, sempre que você dorme perto de aliados com este poder (na mesma estalagem, no mesmo acampamento, na mesma ala do castelo...), para cada um desses aliados com este poder, você começa o dia seguinte com 3 PV e 1 PM temporários por patamar. Por exemplo, se você e outros dois personagens com este poder em patamar veterano dormirem juntos, os três começarão o dia seguinte com 18 PV e 6 PM temporários.</p>'
    }),
    grupo('Conselhos Salvadores', {
      page: 93,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Você e seu grupo sabem reconhecer as forças e fraquezas uns dos outros, e ouvem os especialistas quando suas vidas estão em jogo. Você pode gastar 2 PM para fazer um teste de resistência usando o valor de perícia de um aliado em alcance curto que tenha este poder.</p>'
    }),
    grupo('Corrente de Corpos', {
      page: 94,
      execucao: 'free',
      custo: 0,
      description: '<p>No campo de batalha, entregar rapidamente itens como preparados alquímicos, poções e até armas pode ser a diferença entre a vida e a morte. Uma vez por rodada, você pode entregar um item que esteja empunhando a qualquer aliado com este poder como uma ação livre. Para isso, vocês devem estar em alcance curto um do outro ou deve haver outros aliados com este poder entre os dois.</p>'
    }),
    grupo('Defesa do Mártir', {
      page: 94,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Lutando juntos há muito tempo, você e seu grupo aprenderam a defender uns aos outros em momentos de necessidade. Uma vez por rodada, quando um aliado em alcance curto que também tenha este poder sofrer dano, você pode gastar 2 PM para sofrer esse dano no lugar dele.</p>'
    }),
    grupo('Dinheiro Atrai Dinheiro', {
      page: 94,
      description: '<p>Cada um de vocês, sozinho, poderia fazer trabalhos lucrativos... Mas juntos vocês são uma mina de ouro! Cada personagem com este poder adiciona 5% ao resultado das tabelas em todas as rolagens de tesouro do grupo. Esse benefício só vale para tesouro rolado (não recompensas fixas) e só para tesouro encontrado por todo o grupo (não para algo que tenha surgido num momento em que só um personagem está presente).</p>'
    }),
    grupo('Escudo Vivo', {
      page: 94,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Você e seu grupo são mais do que companheiros de aventuras — são amigos leais, que dariam a vida um pelo outro. Quando mais de um personagem com este poder for afetado por dano em área, você pode gastar 2 PM para sofrer o dano no lugar desses aliados que estejam em alcance curto. Cada um faz um teste de resistência normalmente. Você sofre todo o dano que seus aliados sofreriam de acordo com seus testes de resistência. Suas próprias imunidades e RD se aplicam normalmente.</p>'
    }),
    grupo('Espírito de União', {
      page: 94,
      execucao: 'free',
      custo: 2,
      description: '<p>Seu grupo luta junto até o fim! Este poder é diferente de outros poderes de grupo — ele só funciona se todos os membros do grupo o tiverem escolhido, independente de quantos sejam. No início da rodada, cada personagem com este poder pode gastar 2 PM. Se fizerem isso, até o fim da cena, em vez de pontos de vida individuais, esses personagens compartilham de um total de PV igual à soma dos PV de cada um. Dano, recuperação e perda de vida são todos aplicados a esse total (após aplicar quaisquer habilidades, como RD do alvo original do efeito). Entretanto, se o total de PV acabar, todos os personagens sofrem os efeitos de serem reduzidos a 0 PV ou menos (cada um ainda morre no seu limite individual de pontos de vida). No fim da cena, divida os PV restantes igualmente entre os personagens.</p>',
      requisitos: 'Exército de Um Grupo Só, outro poder de grupo.'
    }),
    grupo('Exército de Um Grupo Só', {
      page: 95,
      execucao: 'action',
      custo: 2,
      description: '<p>Você e seu grupo são mais que um bando de aventureiros — com disciplina inquebrável, estratégias coordenadas e planejamento meticuloso, são soldados e generais de seu próprio exército. Juntos, lutam como uma tropa organizada. Você pode gastar uma ação padrão e 2 PM para formar um bando com seus aliados com este poder, desde que cada um gaste uma ação padrão e 2 PM na mesma rodada. Enquanto estiverem formando um bando com você, os aliados não podem executar ações (exceto reações), mas cada um fornece +2 em seus testes de ataque. Quando você ataca, causa metade do dano mesmo que erre e, se acertar por 10 ou mais, seus aliados podem rolar o dano de um único ataque que poderiam fazer com uma ação padrão e somar ao dano do seu ataque (esse dano não é multiplicado em caso de acerto crítico). O bando se mantém até um personagem desfazer a formação (uma ação livre) ou ficar inconsciente, ou até o fim da cena.</p>',
      requisitos: 'Treinado em Guerra.',
      effects: [
        effOff('Exército de Um Grupo Só (+2 Ataque por aliado)', ICONS.svgSkills, 'Ative enquanto liderar o bando. Ajuste conforme o número de aliados formando bando com você (+2 por aliado em testes de ataque).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    grupo('Magia Comunitária', {
      page: 95,
      execucao: 'free',
      custo: 0,
      description: '<p>Você e seu grupo são tão íntimos que sua magia trata seus companheiros como se fossem você mesmo. Uma vez por rodada, quando você lança uma magia com alvo você ou 1 criatura, para cada aliado em alcance curto com este poder você pode pagar o custo da magia novamente para que ele também se beneficie do efeito. Se o efeito tiver duração sustentada, cada personagem afetado precisa pagar seu custo individualmente.</p>'
    }),
    grupo('Mão Amiga', {
      page: 95,
      description: '<p>Você e seu grupo de aventureiros sabem assumir o papel de ajudantes uns para os outros, facilitando tarefas longas e maçantes. Sempre que você fizer uma ação que demora mais de uma semana, seus aliados com este poder podem ajudá-lo. Cada aliado que gastar uma semana ao mesmo tempo que você adiciona uma semana ao tempo de sua ação. Por exemplo, se você quiser fabricar um item superior (uma tarefa que exige um mês), três aliados com este poder podem gastar cada um uma semana, ao mesmo tempo que você. Assim, a fabricação demora apenas uma semana (pois quatro semanas equivalem a um mês).</p>'
    }),
    grupo('Parede de Escudos', {
      page: 95,
      execucao: 'move',
      custo: 0,
      description: '<p>Você e seu grupo treinaram em uma das táticas mais consagradas e eficientes da história militar artoniana, sendo capazes de proteger uns aos outros e formar uma muralha intransponível contra os inimigos. Se você estiver usando um escudo, pode gastar uma ação de movimento para formar uma parede de escudos com um ou mais aliados adjacentes com este poder que também estejam usando escudos. Enquanto permanecerem adjacentes, os participantes da parede recebem +5 na Defesa e RD 5.</p>',
      effects: [
        effOff('Parede de Escudos (+5 Defesa e RD 5)', ICONS.svgSkills, 'Ative enquanto permanecer adjacente a um ou mais aliados com este poder em parede de escudos (+5 na Defesa e RD 5).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    grupo('Presença Luminosa', {
      page: 95,
      execucao: 'free',
      custo: 2,
      description: '<p>Todo grupo de aventureiros pode ter um druida que não toma banho, um ladino que não sabe a hora de calar a boca, um paladino rígido demais... Mas os heróis carismáticos compensam por esses chatos. Todos os personagens com este poder podem gastar 2 PM. Se fizerem isso, até o fim da cena, cada personagem pode usar o maior valor de cada perícia baseada em Carisma de cada personagem com este poder em suas rolagens.</p>'
    }),
    grupo('Saúde Coletiva', {
      page: 95,
      description: '<p>Os sacerdotes e curandeiros de seu grupo conhecem muito bem seus pacientes, seu histórico e seu organismo, sendo capazes de curá-los melhor do que qualquer curandeiro desconhecido. Sempre que você curar outro membro do grupo que também possui este poder, os PV recuperados aumentam em +2 por dado de cura.</p>'
    }),
    grupo('Uma Mão Lava a Outra', {
      page: 95,
      execucao: 'free',
      custo: 1,
      description: '<p>É sempre mais fácil encarar desafios cercado de companheiros. Mesmo quando tudo parece perdido, basta uma olhada para seus amigos para saber que tudo ficará bem. Quando faz um teste de perícia, você pode gastar 1 PM para rolar novamente esse teste. Você pode usar este poder um número de vezes por cena igual ao total de membros do grupo com este poder. Este poder não funciona em cenas de combate.</p>',
      requisitos: 'Mão Amiga.'
    }),
    makePowerEntry({
      name: 'Parceiro: Melhor Amigo',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 20,
      img: 'systems/tormenta20/icons/poderes/ameacas/taticas-alcateia.webp',
      folderPath: ['Geral', 'Geral', 'Parceiros'],
      tags: ['Heróis de Arton', 'Parceiro', 'Treinador'],
      description: '<p><strong>Parceiro Especial (Treinador, pp. 20–21):</strong> O melhor amigo é um parceiro especial com ficha própria (<em>Animal</em>, <em>Construto</em>, <em>Espírito</em>, <em>Monstro</em> ou <em>Morto-Vivo</em>; porte Pequeno, Médio ou Grande). Age em alcance curto, começa com <strong>2 truques</strong> e recebe +1 truque a cada 3 níveis do treinador (4º, 7º, 10º, 13º, 16º e 19º). Se morrer, você ficou atordoado por 1d4 rodadas e precisa de 1 mês de trabalho para treinar um novo.</p>',
      effects: [
        buildActiveEffect({
          name: 'Parceiro: Melhor Amigo — Especial (Treinador)',
          img: 'systems/tormenta20/icons/poderes/ameacas/taticas-alcateia.webp',
          disabled: true,
          transfer: true,
          origin: 'Parceiro: Melhor Amigo',
          description: 'Ative para lembrar que seu Melhor Amigo atua em alcance curto (2 truques iniciais, +1 a cada 3 níveis).',
          changes: []
        })
      ]
    })
  ];
}

const { enrichPowerEntries } = require('./power-enrichment');
module.exports = () => enrichPowerEntries(buildPoderesGerais());
