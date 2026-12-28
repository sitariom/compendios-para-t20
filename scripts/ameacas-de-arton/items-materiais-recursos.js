#!/usr/bin/env node
/**
 * Capítulo 3 (Bazar Monstruoso) — Melhorias, Encanto Opcional, Materiais Especiais e Recursos Naturais
 * Fonte: Tormenta 20 — Ameaças de Arton (JdA), pp. 399–403 (PDF pp. 401–405).
 *
 * Total: 18 itens (type: 'tesouro', pack pub-ameacas-art-tesouros):
 *  - Novas Melhorias & Encantos (3)
 *  - Materiais Especiais (8)
 *  - Recursos Naturais (7)
 */

const { ICONS, makeGearEntry } = require('./helpers');

function buildMateriaisRecursos() {
  return [
    // =========================================================================
    // MELHORIAS & ENCANTOS (3)
    // =========================================================================
    makeGearEntry({
      name: 'Melhoria: Multifuncional',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 0,
      img: ICONS.ferramenta,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Melhoria'],
      folderPath: ['Melhorias & Encantos'],
      description:
        '<p><strong>Multifuncional (ferramenta ou vestuário):</strong> esta melhoria só pode ser aplicada em um item que modifica uma perícia (fornecendo bônus ou reduzindo penalidade). Escolha outra perícia que usa o mesmo atributo-chave; o item passa a funcionar também para a segunda perícia escolhida (mas não se aplica a testes de ataque).</p>'
    }),
    makeGearEntry({
      name: 'Melhoria: Penetrante',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 0,
      img: ICONS.combate,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Melhoria'],
      folderPath: ['Melhorias & Encantos'],
      description:
        '<p><strong>Penetrante (arma):</strong> a arma ignora <strong>5 pontos da redução de dano</strong>. <strong>Pré-requisito:</strong> cruel.</p>'
    }),
    makeGearEntry({
      name: 'Encanto: Lancinante Revisado',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 0,
      img: ICONS.combate,
      page: 403,
      tags: ['Ameaças de Arton', 'JdA', 'Encanto', 'Regra Opcional'],
      folderPath: ['Melhorias & Encantos'],
      description:
        '<p>Em algumas campanhas, o encanto <em>lancinante</em> (<em>Tormenta20</em>, p. 336) pode gerar valores de dano bastante elevados. Se quiser limitar esses valores, particularmente para campanhas mais desafiadoras, use esta versão opcional.</p><p><strong>Lancinante:</strong> a arma inflige ferimentos mortais. Quando faz um acerto crítico, o bônus em dano fornecido pelo encanto <em>dilacerante</em> também é multiplicado. Por exemplo, um machado de batalha lancinante causa +30 pontos de dano em um acerto crítico. <strong>Pré-requisito:</strong> dilacerante.</p>'
    }),

    // =========================================================================
    // MATERIAIS ESPECIAIS (8)
    // =========================================================================
    makeGearEntry({
      name: 'Casco de Monstro',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 750,
      espacos: 1,
      img: ICONS.adamante,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Os cascos protetores de certos monstros podem substituir aço e outros materiais rígidos, embora sejam mais frágeis; ao sofrer dano de impacto, um item mundano feito de casco de monstro sofre 1 ponto a mais por dado de dano.</p><ul><li><strong>Arma (+T$ 750):</strong> conta como uma arma primitiva para a magia <em>Armamento da Natureza</em> e efeitos semelhantes.</li><li><strong>Armadura Leve e Escudo (+T$ 750) / Armadura Pesada (+T$ 6.000):</strong> têm sua penalidade de armadura diminuída em 1. Armaduras pesadas de casco permitem aplicar 1 ponto de Destreza na Defesa.</li><li><strong>Esotérico (+T$ 6.000):</strong> quando lança uma magia, você recebe redução de dano 5 contra o próximo dano que sofrer até sua próxima rodada.</li></ul>'
    }),
    makeGearEntry({
      name: 'Couraça de Kaiju',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 1,
      img: ICONS.carapacaDemoniaca,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial', 'Raro'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Ainda mais raro que couro dracônico, este material pode ser empregado para fabricar itens superiores de grande poder. Jamais encontrado à venda, sendo obtido apenas a partir de um kaiju abatido.</p><ul><li><strong>Arma (exige 1 peça):</strong> o dano aumenta um passo. Além disso, quando faz um ataque, se o alvo usar um efeito que reduz o dano desse ataque (como <em>Durão</em> ou <em>Escamas Supremas</em>), você pode gastar 2 PM para ignorar o efeito. Isso não se aplica a RD.</li><li><strong>Armadura e Escudo:</strong> armadura leve e escudo (exigem 1 peça): RD 10/mágico. Armadura pesada (exige 3 peças): RD 20/mágico.</li><li><strong>Esotérico (exige 1 peça):</strong> quando lança uma magia que causa dano, você pode gastar 2 PM para ignorar efeitos dos alvos que reduzem o dano dessa magia, como <em>Durão</em> ou <em>Evasão</em> (exceto RD e o efeito de passar no teste de resistência contra a magia).</li></ul>'
    }),
    makeGearEntry({
      name: 'Couro de Bulette',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 1,
      img: ICONS.armaduraCouro,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial', 'Raro'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Este couro raramente é encontrado à venda; quando não é curtido e tratado logo após a extração, perde suas qualidades especiais.</p><ul><li><strong>Armadura:</strong> armadura leve (exige 1 peça): fornece deslocamento de escavação igual à metade de seu deslocamento normal e redução de ácido 5. Armadura pesada (exige 3 peças): como acima, mas a redução de ácido é 10.</li><li><strong>Esotérico (exige 1 peça):</strong> quando lança uma magia de ácido que causa dano, você pode rolar novamente qualquer resultado 1 nas rolagens de dano (mesmo em rodadas subsequentes).</li></ul>'
    }),
    makeGearEntry({
      name: 'Cristal de Sol',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 1,
      img: ICONS.gema,
      page: 400,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial', 'Raro'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Utilizados pelos ursos das neves para armazenar calor, estes cristais perdem suas propriedades em algumas semanas quando não utilizados, tornando difícil encontrá-los à venda.</p><ul><li><strong>Arma (exige 1 peça):</strong> só pode ser aplicado a armas de corte ou perfuração. A arma causa +2 pontos de dano por fogo.</li><li><strong>Armadura e Escudo (exige 1 peça):</strong> quando faz um teste de resistência contra um efeito de frio, você pode rolar dois dados e usar o melhor resultado.</li><li><strong>Esotérico (exige 1 peça):</strong> quando lança uma magia de fogo, você pode gastar 1 PM. Se fizer isso, criaturas que falhem em seu teste de resistência contra a magia ficam em chamas (se a magia já deixa a vítima em chamas, em vez disso o dano das chamas aumenta em +1d6 cumulativo).</li></ul>'
    }),
    makeGearEntry({
      name: 'Lanajuste',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 600,
      espacos: 1,
      img: ICONS.adamante,
      page: 400,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial', 'Oceano'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Também chamado de coral-de-ferro, é encontrado em paredões afiados banhados pelo mar em Khubar. Mais conhecido por seu uso em lâminas afiadas, o lanajuste também é empregado em outros itens.</p><ul><li><strong>Arma (+T$ 600):</strong> ataques com a arma ignoram penalidades por combate submerso. Além disso, pode ser utilizada por devotos do Oceano sem violar suas obrigações e restrições.</li><li><strong>Armadura Leve e Escudo (+T$ 1.500) / Armadura Pesada (+T$ 3.000):</strong> fornece redução de corte (5 em leves/escudos; 10 em pesadas).</li><li><strong>Esotérico (+T$ 3.000):</strong> quando lança uma magia que causa dano de corte, você pode rolar novamente qualquer resultado 1 na rolagem de dano.</li></ul>'
    }),
    makeGearEntry({
      name: 'Pena de Kraken',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 1,
      img: ICONS.gema,
      page: 400,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial', 'Raro'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Esse material vítreo extraído da concha interna de um kraken é extremamente afiado. Em seu estado bruto, é quebradiço e difícil de transportar sem equipamento adequado, sendo assim raramente encontrado à venda.</p><ul><li><strong>Arma (exige 1 peça):</strong> quando faz um acerto crítico, o dano aumenta dois passos (antes de ser multiplicado).</li><li><strong>Armadura e Escudo:</strong> armadura leve e escudo (exigem 1 peça): quando uma criatura erra um ataque corpo a corpo contra você, perde 5 PV. Armadura pesada (exige 3 peças): perde 10 PV.</li><li><strong>Esotérico (exige 1 peça):</strong> se o item fornece algum bônus numérico, ele aumenta em +1.</li></ul>'
    }),
    makeGearEntry({
      name: 'Prata',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 600,
      espacos: 1,
      img: ICONS.adamante,
      page: 400,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Embora seja muito maleável, a prata pode ser usada para revestir objetos e conceder propriedades quase mágicas. Por ser usada como revestimento, prata pode ser combinada com um segundo material especial (cada um contando como uma melhoria separada).</p><ul><li><strong>Arma (+T$ 600):</strong> causa +2 pontos de dano em espíritos e mortos-vivos e é considerada mágica para atacar essas criaturas.</li><li><strong>Armadura Leve e Escudo (+T$ 1.500) / Armadura Pesada (+T$ 3.000):</strong> fornece redução de dano causado por espíritos e mortos-vivos (RD 5 em leves/escudos; RD 10 em pesadas).</li><li><strong>Esotérico (+T$ 400):</strong> suas magias causam +2 pontos de dano em espíritos e mortos-vivos.</li></ul>'
    }),
    makeGearEntry({
      name: 'Quitina Razza',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 0,
      espacos: 1,
      img: ICONS.materiaVermelha,
      page: 401,
      tags: ['Ameaças de Arton', 'JdA', 'Material Especial', 'Raro'],
      folderPath: ['Materiais Especiais'],
      description:
        '<p>Cobiçada por caçadores de monstros, que a consideram um grande troféu, esta quitina raramente é encontrada à venda; a única forma de obter este material é abater um razza’kham.</p><ul><li><strong>Arma (exige 1 peça):</strong> sempre que rolar o resultado máximo em um dado do dano básico da arma, role um dado extra, repetindo o processo a cada resultado máximo.</li><li><strong>Armadura e Escudo:</strong> armadura leve e escudo (exigem 1 peça): concede +2 em Percepção e seu bônus na Defesa aumenta em +1. Armadura pesada (exige 3 peças): concede +5 em Percepção e seu bônus na Defesa aumenta em +2.</li><li><strong>Esotérico (exige 1 peça):</strong> sempre que rolar o resultado máximo em um dado do dano básico da magia (sem contar aprimoramentos e outros efeitos), role um dado extra, repetindo o processo a cada resultado máximo.</li></ul>'
    }),

    // =========================================================================
    // RECURSOS NATURAIS (7)
    // =========================================================================
    makeGearEntry({
      name: 'Carapaça',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 1,
      img: ICONS.adamante,
      page: 401,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Diversos tipos de carapaças servem como matéria-prima para couraças, lorigas segmentadas, meias armaduras, armaduras completas e escudos pesados. Esses itens contam como itens naturais para devotos de Allihanna, mas são mais frágeis que metal; cada vez que você sofre um acerto crítico, há 10% (1 em 1d10) de chance de que o item seja destruído. Um item mágico ou feito inteiramente de peças de uma criatura lenda não sofre esse efeito.</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    }),
    makeGearEntry({
      name: 'Couro',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 1,
      img: ICONS.armaduraCouro,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Serve como matéria-prima para armaduras acolchoadas, armaduras de couro, gibões de peles e escudos leves. Ao fabricar uma versão mágica desses itens, você pode gastar <strong>10 peças de couro de lendas</strong> para reduzir o custo do item em <strong>–1 PM</strong>.</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    }),
    makeGearEntry({
      name: 'Fonte',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 1,
      img: ICONS.essencia,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Das penas de uma fênix às presas de um vampiro, várias criaturas carregam uma fagulha mística que pode ser usada como matéria-prima de itens esotéricos. Além disso, ao fabricar um acessório mágico, você pode gastar <strong>10 fontes de lendas</strong> para reduzir o custo do item em <strong>–1 PM</strong>.</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    }),
    makeGearEntry({
      name: 'Ingrediente',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 0.5,
      img: ICONS.balsamo,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Diversas criaturas produzem substâncias que podem ser empregadas como ingredientes para itens alquímicos e poções mágicas, independente de seu patamar.</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    }),
    makeGearEntry({
      name: 'Mantimento',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 1,
      img: ICONS.racao,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Carne, leite, ovos e outros materiais podem ser usados como alimentos. Cada porção alimenta quatro pessoas; mantimentos de uma criatura <strong>iniciante</strong> contam como uma refeição comum, de uma criatura <strong>veterana ou campeã</strong> contam como um prato especial (determinado pelo mestre) e de uma criatura <strong>lenda</strong> contam como dois pratos especiais (com efeitos cumulativos).</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    }),
    makeGearEntry({
      name: 'Osso',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 1,
      img: ICONS.dente,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Ossos das mais variadas partes de criaturas servem como matéria-prima de armas. Peças de patamar <strong>veterano</strong> também podem ser usadas nas melhorias <em>espinhoso</em> ou <em>macabro</em>. Além disso, ao fabricar uma <em>maça do terror</em> ou um item <em>tumular</em> ou <em>assustador</em>, você pode gastar <strong>10 peças de osso de lendas</strong> para reduzir o custo do item em <strong>–1 PM</strong>.</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    }),
    makeGearEntry({
      name: 'Sucata',
      type: 'tesouro',
      tipo: 'tesouro',
      preco: 20,
      espacos: 1,
      img: ICONS.ferramenta,
      page: 402,
      tags: ['Ameaças de Arton', 'JdA', 'Recurso Natural'],
      folderPath: ['Recursos Naturais'],
      description:
        '<p>Partes de golens e outras criaturas artificiais servem como matéria-prima de engenhocas e itens de metal. Além disso, quando fabrica uma engenhoca, você pode gastar uma peça de sucata para receber um bônus no teste de Ofício (cumulativo com bônus de outros itens), conforme o patamar da criatura: <strong>veterano, +2</strong>; <strong>campeão, +5</strong>; <strong>lenda, +10</strong>.</p><p><strong>Valor por patamar:</strong> Iniciante T$ 20 (normais) | Veterano T$ 100 (superiores) | Campeão T$ 500 (mágicos) | Lenda T$ 2.500 (mágicos).</p>'
    })
  ];
}

module.exports = buildMateriaisRecursos();
