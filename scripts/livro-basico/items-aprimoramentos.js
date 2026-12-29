#!/usr/bin/env node
/**
 * Melhorias, Materiais Especiais & Encantos — PUB-LIVRO-BASICO
 * Tormenta 20 — Livro Básico (Jogo do Ano)
 *
 * Fontes:
 *   - Melhorias (Tabela 3-7 & 3-8, pp. 164–166; PDF pp. 170–172)
 *   - Materiais Especiais (Tabela 3-9, pp. 166–167; PDF pp. 172–173)
 *   - Encantos de Armas (Tabela 8-7 & 8-8, pp. 334–336; PDF pp. 340–342)
 *   - Encantos de Armaduras & Escudos (Tabela 8-10, pp. 338–339; PDF pp. 344–345)
 *
 * Todos os ActiveEffects anexados usam BaseEffect (`type: 'base'`) com
 * `disabled: true` para aplicação seletiva (drag/apply) pelo jogador ou mestre.
 */

const fs = require('fs');
const path = require('path');
const {
  ROOT,
  FONTE_LABEL,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const EQ = 'systems/tormenta20/icons/itens/equipamentos/';
const GE = 'systems/tormenta20/icons/itens/gerais/';
const IM = 'systems/tormenta20/icons/itens/itens-magicos/';
const MG = 'systems/tormenta20/icons/magias/';
const PD = 'systems/tormenta20/icons/poderes/';
const SVG = 'systems/tormenta20/icons/svg/';

const REGRA_MELHORIAS_HTML =
  '<p><small><strong>Regra (Tabela 3-7):</strong> 1ª melhoria +T$ 300 (CD +5) &nbsp;|&nbsp; 2ª +T$ 3.000 (CD +10) &nbsp;|&nbsp; 3ª +T$ 9.000 (CD +15) &nbsp;|&nbsp; 4ª +T$ 18.000 (CD +20). Cada melhoria só pode ser aplicada uma vez ao mesmo item.</small></p>';

const REGRA_ENCANTOS_HTML =
  '<p><small><strong>Regra (Tabela 8-7):</strong> 1 encanto +T$ 18.000 (CD +10, 1 PM) &nbsp;|&nbsp; 2 encantos +T$ 36.000 (CD +15, 2 PM) &nbsp;|&nbsp; 3 encantos +T$ 72.000 (CD +20, 3 PM). Bônus por encantos não se acumulam.</small></p>';

function effect(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: true,
    description,
    origin: name,
    changes: changes.map((c) => ({
      key: c.key,
      mode: c.mode ?? 2,
      value: String(c.value),
      priority: c.priority ?? 20
    }))
  });
}

function makeEntry({
  name,
  type = 'equipamento',
  tipo,
  subtipo = '',
  preco = 0,
  espacos = 0,
  img,
  page,
  headerHtml = '',
  description,
  footerHtml = '',
  effects = []
}) {
  const desc = `${headerHtml}${description}${footerHtml}`;
  const entry = makeGearEntry({
    name,
    type,
    tipo,
    subtipo,
    preco,
    espacos,
    qtd: 1,
    img,
    description: desc,
    page,
    effects
  });
  entry.item.system.chatFlavor = '';
  entry.item.effects = effects.map((e) => e._id);
  return entry;
}

function melhoria({ name, categoria, efeitoResumo, page, img, description, prereq = '', effects = [] }) {
  const fullName = `Melhoria: ${name}`;
  const prereqHtml = prereq ? `<p><strong>Pré-requisito:</strong> ${prereq}.</p>` : '';
  const headerHtml = `<p><strong>Categoria:</strong> ${categoria} &nbsp;|&nbsp; <strong>Efeito:</strong> ${efeitoResumo} &nbsp;|&nbsp; <strong>Fonte:</strong> ${FONTE_LABEL}, p. ${page}</p>`;
  const body = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  return makeEntry({
    name: fullName,
    type: 'equipamento',
    tipo: 'melhoria',
    preco: 0,
    espacos: 0,
    img,
    page,
    headerHtml,
    description: `${body}${prereqHtml}`,
    footerHtml: REGRA_MELHORIAS_HTML,
    effects
  });
}

function materialEspecial({ name, precosHtml, page, img, description, effects = [] }) {
  const fullName = `Material Especial: ${name}`;
  const headerHtml = `<p><strong>Tipo:</strong> Material Especial (requer a melhoria Material Especial) &nbsp;|&nbsp; <strong>Fonte:</strong> ${FONTE_LABEL}, p. ${page}</p>`;
  const tabelaHtml = `<p><small><strong>Preço adicional (Tabela 3-9):</strong> ${precosHtml}</small></p>`;
  const body = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  return makeEntry({
    name: fullName,
    type: 'tesouro',
    tipo: 'material',
    preco: 0,
    espacos: 0,
    img,
    page,
    headerHtml,
    description: `${body}${tabelaHtml}`,
    effects
  });
}

function encantoArma({ name, d100, efeitoResumo, duplo = false, prereq = '', page, img, description, effects = [] }) {
  const fullName = `Encanto de Arma: ${name}`;
  const custoTag = duplo ? ' &nbsp;|&nbsp; <strong>Conta como 2 encantos</strong> (não aplicável a itens menores)' : '';
  const prereqHtml = prereq ? `<p><strong>Pré-requisito:</strong> ${prereq}.</p>` : '';
  const headerHtml = `<p><strong>Tabela 8-8 (d% ${d100}):</strong> ${efeitoResumo}${custoTag} &nbsp;|&nbsp; <strong>Fonte:</strong> ${FONTE_LABEL}, p. ${page}</p>`;
  const body = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  return makeEntry({
    name: fullName,
    type: 'equipamento',
    tipo: 'encanto',
    subtipo: 'arma',
    preco: 0,
    espacos: 0,
    img,
    page,
    headerHtml,
    description: `${body}${prereqHtml}`,
    footerHtml: REGRA_ENCANTOS_HTML,
    effects
  });
}

function encantoArmadura({ name, d100, efeitoResumo, restricao = '', duplo = false, prereq = '', page, img, description, effects = [] }) {
  const fullName = `Encanto de Armadura: ${name}`;
  const restTag = restricao ? ` &nbsp;|&nbsp; <strong>Restrição:</strong> ${restricao}` : '';
  const custoTag = duplo ? ' &nbsp;|&nbsp; <strong>Conta como 2 encantos</strong> (não aplicável a itens menores)' : '';
  const prereqHtml = prereq ? `<p><strong>Pré-requisito:</strong> ${prereq}.</p>` : '';
  const headerHtml = `<p><strong>Tabela 8-10 (d% ${d100}):</strong> ${efeitoResumo}${restTag}${custoTag} &nbsp;|&nbsp; <strong>Fonte:</strong> ${FONTE_LABEL}, p. ${page}</p>`;
  const body = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  return makeEntry({
    name: fullName,
    type: 'equipamento',
    tipo: 'encanto',
    subtipo: 'armadura',
    preco: 0,
    espacos: 0,
    img,
    page,
    headerHtml,
    description: `${body}${prereqHtml}`,
    footerHtml: REGRA_ENCANTOS_HTML,
    effects
  });
}

function buildMelhorias() {
  return [
    // === Armas (Tabela 3-8) ===
    melhoria({
      name: 'Certeira',
      categoria: 'Arma',
      efeitoResumo: '+1 nos testes de ataque',
      page: 164,
      img: `${EQ}espada-longa.webp`,
      description: 'Fabricada para ser mais precisa e balanceada, a arma fornece +1 nos testes de ataque.',
      effects: [effect(
        'Melhoria: Certeira (+1 Ataque)',
        `${EQ}espada-longa.webp`,
        'Fornece +1 nos testes de ataque.',
        [{ key: 'system.modificadores.ataque.geral', value: '1' }]
      )]
    }),
    melhoria({
      name: 'Pungente',
      categoria: 'Arma',
      efeitoResumo: '+2 nos testes de ataque',
      prereq: 'Certeira',
      page: 166,
      img: `${EQ}florete.webp`,
      description: 'Temperada diversas vezes para adquirir o fio ou o equilíbrio perfeito, a arma fornece +2 nos testes de ataque.',
      effects: [effect(
        'Melhoria: Pungente (+2 Ataque)',
        `${EQ}florete.webp`,
        'Fornece +2 nos testes de ataque.',
        [{ key: 'system.modificadores.ataque.geral', value: '2' }]
      )]
    }),
    melhoria({
      name: 'Cruel',
      categoria: 'Arma',
      efeitoResumo: '+1 nas rolagens de dano',
      page: 164,
      img: `${EQ}machado-de-batalha.webp`,
      description: 'Rebarbas, espinhos e até mesmo lâminas adicionais compõem uma arma cruel. Ela fornece +1 nas rolagens de dano.',
      effects: [effect(
        'Melhoria: Cruel (+1 Dano)',
        `${EQ}machado-de-batalha.webp`,
        'Fornece +1 nas rolagens de dano.',
        [{ key: 'system.modificadores.dano.geral', value: '1' }]
      )]
    }),
    melhoria({
      name: 'Atroz',
      categoria: 'Arma',
      efeitoResumo: '+2 nas rolagens de dano',
      prereq: 'Cruel',
      page: 164,
      img: `${EQ}machado-de-guerra.webp`,
      description: 'A arma é um amontoado de pontas, ganchos e protuberâncias. É difícil empunhá-la sem se machucar, mas ela fornece +2 nas rolagens de dano.',
      effects: [effect(
        'Melhoria: Atroz (+2 Dano)',
        `${EQ}machado-de-guerra.webp`,
        'Fornece +2 nas rolagens de dano.',
        [{ key: 'system.modificadores.dano.geral', value: '2' }]
      )]
    }),
    melhoria({
      name: 'Equilibrada',
      categoria: 'Arma',
      efeitoResumo: '+2 em testes de manobras',
      page: 165,
      img: `${EQ}espada-curta.webp`,
      description: 'Uma arma equilibrada é forjada com o balanço perfeito, o que facilita movimentos complexos. Ela fornece +2 em testes de manobras (desarmar, quebrar etc.).'
    }),
    melhoria({
      name: 'Harmonizada (Arma)',
      categoria: 'Arma',
      efeitoResumo: 'Custo de uma habilidade de ataque diminui em –1 PM',
      prereq: 'Outra melhoria qualquer',
      page: 165,
      img: `${EQ}espada-bastarda.webp`,
      description: 'A arma foi banhada em óleos alquímicos que a deixaram sintonizada com a aura de seu usuário. Escolha uma habilidade ativada ao se fazer um ataque ou usar a ação agredir e que custe pontos de mana. Esta habilidade tem seu custo em PM reduzido em –1 se utilizada com esta arma.'
    }),
    melhoria({
      name: 'Injeção Alquímica',
      categoria: 'Arma',
      efeitoResumo: 'Gera efeito de preparado ou água benta',
      page: 165,
      img: `${GE}fogo-alquimico.webp`,
      description: 'Um minúsculo frasco de cerâmica ou vidro é inserido ao longo da arma, junto com um mecanismo injetor ativado por impacto. Um ataque que acerte causa seu dano normal e libera uma carga de um preparado (como ácido ou fogo alquímico) ou de água benta, que atinge o alvo automaticamente. A melhoria tem espaço para 2 doses. Carregá-la exige uma ação completa e o gasto dos itens com os quais você quiser carregá-la.'
    }),
    melhoria({
      name: 'Maciça',
      categoria: 'Arma',
      efeitoResumo: '+1 no multiplicador de crítico',
      page: 165,
      img: `${EQ}martelo-de-guerra.webp`,
      description: 'A arma é feita com material denso, fazendo com que seus golpes tenham impacto terrível. O multiplicador de crítico da arma aumenta em 1 ponto. Uma arma não pode ser maciça e precisa.'
    }),
    melhoria({
      name: 'Mira Telescópica',
      categoria: 'Arma de disparo (exceto fundas)',
      efeitoResumo: 'Aumenta alcance da arma e de Ataque Furtivo',
      page: 166,
      img: `${GE}luneta.webp`,
      description: 'Aumenta o alcance da arma em uma categoria (de curto para médio, de médio para longo) e o alcance da habilidade Ataque Furtivo para médio. Esta melhoria só pode ser aplicada em armas de disparo (exceto fundas).'
    }),
    melhoria({
      name: 'Precisa',
      categoria: 'Arma',
      efeitoResumo: '+1 na margem de ameaça',
      page: 166,
      img: `${EQ}katana.webp`,
      description: 'Cuidado especial foi tomado ao temperar o aço desta arma, para que seu fio se mantenha sempre como uma navalha. A margem de ameaça aumenta em 1 ponto. Uma arma não pode ser precisa e maciça.'
    }),

    // === Armaduras e Escudos (Tabela 3-8) ===
    melhoria({
      name: 'Ajustada',
      categoria: 'Armadura ou Escudo',
      efeitoResumo: '–1 na penalidade de armadura',
      page: 164,
      img: `${EQ}armadura-couro.webp`,
      description: 'Feito com peças medidas com precisão, o item tem a sua penalidade de armadura diminuída em 1.',
      effects: [effect(
        'Melhoria: Ajustada (–1 PDA)',
        `${EQ}armadura-couro.webp`,
        'Reduz a penalidade de armadura em 1 (Acrobacia, Furtividade e Ladinagem +1).',
        [
          { key: 'system.pericias.acro.outros', value: '1' },
          { key: 'system.pericias.furt.outros', value: '1' },
          { key: 'system.pericias.ladi.outros', value: '1' }
        ]
      )]
    }),
    melhoria({
      name: 'Sob Medida',
      categoria: 'Armadura ou Escudo',
      efeitoResumo: '–2 na penalidade de armadura (usuário específico)',
      prereq: 'Ajustada',
      page: 166,
      img: `${EQ}couraca.webp`,
      description: 'Embora muitas armaduras sejam feitas especificamente para um usuário, esta passou por um período extenso de ajustes e refinamento, adequando-se com perfeição ao seu corpo. Reduz a penalidade de armadura em 2, mas apenas para o usuário específico (para outros, comporta-se como um item ajustado).',
      effects: [effect(
        'Melhoria: Sob Medida (–2 PDA)',
        `${EQ}couraca.webp`,
        'Reduz a penalidade de armadura em 2 para o usuário específico (Acrobacia, Furtividade e Ladinagem +2).',
        [
          { key: 'system.pericias.acro.outros', value: '2' },
          { key: 'system.pericias.furt.outros', value: '2' },
          { key: 'system.pericias.ladi.outros', value: '2' }
        ]
      )]
    }),
    melhoria({
      name: 'Delicada',
      categoria: 'Armadura Pesada',
      efeitoResumo: 'Aplica até 1 ponto de Destreza na Defesa (+1 maxAtr)',
      page: 164,
      img: `${EQ}cota-malha.webp`,
      description: 'Apenas os materiais mais leves foram usados nesta armadura. As placas têm a espessura mínima necessária para oferecer a proteção que devem. Esta melhoria só pode ser aplicada a armaduras pesadas e permite que o personagem aplique 1 ponto de sua Destreza na Defesa (ou de outro atributo, caso o utilize em vez de Des). Uma armadura não pode ser delicada e reforçada.',
      effects: [effect(
        'Melhoria: Delicada (+1 maxAtr)',
        `${EQ}cota-malha.webp`,
        'Permite aplicar 1 ponto de Destreza (ou atributo substituto) na Defesa.',
        [{ key: 'system.armadura.maxAtr', value: '1' }]
      )]
    }),
    melhoria({
      name: 'Espinhosa (Armadura)',
      categoria: 'Armadura',
      efeitoResumo: 'Causa dano de perfuração igual à Força ao agarrar',
      page: 165,
      img: `${EQ}loriga-segmentada.webp`,
      description: 'Uma armadura coberta de espinhos é uma visão impressionante — principalmente se os espinhos estiverem banhados com o sangue dos inimigos! Se o usuário agarrar ou for agarrado por uma criatura, causa dano de perfuração nesta criatura igual a sua Força. O dano é causado quando a manobra é feita e no início de cada turno do personagem, enquanto ela for mantida.'
    }),
    melhoria({
      name: 'Espinhoso (Escudo)',
      categoria: 'Escudo',
      efeitoResumo: 'Aumenta dano de ataque com escudo em um passo',
      page: 165,
      img: `${EQ}escudo-pesado.webp`,
      description: 'Aumenta o dano de um ataque com escudo em um passo.'
    }),
    melhoria({
      name: 'Polida',
      categoria: 'Armadura ou Escudo',
      efeitoResumo: '+5 na Defesa na primeira rodada (ambiente iluminado)',
      page: 166,
      img: `${EQ}meia-armadura.webp`,
      description: 'A armadura ou escudo foi feito com metais reluzentes. Além de bonita, a luz refletida ofusca inimigos. Em ambientes iluminados, o bônus de Defesa do item aumenta em +5, mas apenas na primeira rodada de combate — após isso, os inimigos se acostumam ao reflexo.',
      effects: [effect(
        'Melhoria: Polida (+5 Def, 1ª rodada)',
        `${EQ}meia-armadura.webp`,
        'Ativar apenas na 1ª rodada de combate em ambientes iluminados.',
        [{ key: 'system.attributes.defesa.bonus', value: '5' }]
      )]
    }),
    melhoria({
      name: 'Reforçada',
      categoria: 'Armadura ou Escudo',
      efeitoResumo: '+1 na Defesa, +1 na penalidade de armadura',
      page: 166,
      img: `${EQ}armadura-completa.webp`,
      description: 'Se for uma armadura, o item possui uma camada adicional de tecido, malha mais densa ou placas mais grossas. Se for um escudo, possui uma chapa mais espessa. O bônus na Defesa e a penalidade de armadura do item aumentam em 1. Um item não pode ser reforçado e delicado.',
      effects: [effect(
        'Melhoria: Reforçada (+1 Def / +1 PDA)',
        `${EQ}armadura-completa.webp`,
        '+1 na Defesa e +1 na penalidade de armadura (Acrobacia, Furtividade e Ladinagem –1).',
        [
          { key: 'system.attributes.defesa.bonus', value: '1' },
          { key: 'system.pericias.acro.outros', value: '-1' },
          { key: 'system.pericias.furt.outros', value: '-1' },
          { key: 'system.pericias.ladi.outros', value: '-1' }
        ]
      )]
    }),
    melhoria({
      name: 'Selada',
      categoria: 'Armadura Pesada',
      efeitoResumo: '+1 nos testes de resistência',
      page: 166,
      img: `${EQ}armadura-completa.webp`,
      description: 'A armadura foi forjada de forma a proteger todo o corpo do usuário, sem deixar espaço para nem mesmo um alfinete! Esta melhoria fornece um bônus de +1 em testes de resistência, mas só pode ser aplicado em armaduras pesadas.',
      effects: [effect(
        'Melhoria: Selada (+1 Resistências)',
        `${EQ}armadura-completa.webp`,
        'Fornece +1 em testes de resistência (Fortitude, Reflexos e Vontade).',
        [{ key: 'system.modificadores.pericias.resistencia', value: '1' }]
      )]
    }),

    // === Esotéricos (Tabela 3-8) ===
    melhoria({
      name: 'Canalizador',
      categoria: 'Esotérico',
      efeitoResumo: '+1 no limite de PM gasto em magias',
      page: 164,
      img: `${GE}orbe-cristalina.webp`,
      description: 'O esotérico possui uma gema mística que permite que você canalize mais mana do que normalmente seria capaz. O máximo de PM que você pode gastar em magias aumenta em +1.'
    }),
    melhoria({
      name: 'Energético',
      categoria: 'Esotérico',
      efeitoResumo: '+1d6 no dano de magias',
      page: 165,
      img: `${GE}varinha-arcana.webp`,
      description: 'Catalisadores alquímicos inseridos no item fazem com que ele potencialize energias mágicas. Suas magias que causam dano causam +1d6 pontos de dano do mesmo tipo.'
    }),
    melhoria({
      name: 'Harmonizado (Esotérico)',
      categoria: 'Esotérico',
      efeitoResumo: 'Custo de uma magia diminui em –1 PM',
      page: 165,
      img: `${GE}cajado-arcano.webp`,
      description: 'Escolha uma magia. Seu custo diminui em –1 PM. Você pode mudar a magia afetada pelo item com um ritual que exige um dia e T$ 100 em ingredientes.'
    }),
    melhoria({
      name: 'Poderoso',
      categoria: 'Esotérico',
      efeitoResumo: '+1 na CD de suas magias',
      page: 166,
      img: `${PD}magia.webp`,
      description: 'A CD para resistir a suas magias aumenta em +1.',
      effects: [effect(
        'Melhoria: Poderoso (+1 CD Magias)',
        `${PD}magia.webp`,
        'Aumenta a CD para resistir a suas magias em +1.',
        [{ key: 'system.attributes.cd', value: '1' }]
      )]
    }),
    melhoria({
      name: 'Vigilante',
      categoria: 'Esotérico',
      efeitoResumo: '+2 na Defesa',
      page: 166,
      img: `${EQ}escudo-leve.webp`,
      description: 'O item usa parte de sua mana pessoal para gerar um campo que desvia ataques. Você recebe +2 na Defesa.',
      effects: [effect(
        'Melhoria: Vigilante (+2 Defesa)',
        `${EQ}escudo-leve.webp`,
        'Fornece +2 na Defesa.',
        [{ key: 'system.attributes.defesa.bonus', value: '2' }]
      )]
    }),

    // === Ferramentas e Vestuário (Tabela 3-8) ===
    melhoria({
      name: 'Aprimorado',
      categoria: 'Ferramenta ou Vestuário',
      efeitoResumo: '+1 em testes de perícia',
      page: 164,
      img: `${GE}instrumentos-de-oficio.webp`,
      description: 'O item é construído de forma cuidadosa e com os melhores materiais. Esta melhoria só pode ser aplicada a uma ferramenta ou vestuário que modifique uma perícia (reduza uma penalidade ou forneça um bônus) e fornece um bônus de +1 nessa perícia (ou aumenta o bônus fornecido em +1). Por exemplo, uma maleta de medicamentos aprimorada fornece +1 em Cura e uma luva de pelica aprimorada fornece +2 em Ladinagem.'
    }),

    // === Qualquer das categorias acima (Tabela 3-8) ===
    melhoria({
      name: 'Banhado a Ouro',
      categoria: 'Qualquer (arma, armadura, escudo, esotérico, ferramenta ou vestuário)',
      efeitoResumo: '+2 em Diplomacia',
      page: 164,
      img: `${GE}joia-familia.webp`,
      description: 'Uma melhoria favorita de nobres pomposos ou de aventureiros que acabaram de enriquecer. Fornece +2 em Diplomacia. O mestre pode mudar o bônus para uma penalidade de –2 contra pessoas que desprezam ostentação. Além disso, pode atrair a cobiça de ladrões.',
      effects: [effect(
        'Melhoria: Banhado a Ouro (+2 Diplomacia)',
        `${GE}joia-familia.webp`,
        'Fornece +2 em Diplomacia (pode virar –2 contra quem despreza ostentação).',
        [{ key: 'system.pericias.dipl.outros', value: '2' }]
      )]
    }),
    melhoria({
      name: 'Cravejado de Gemas',
      categoria: 'Qualquer (arma, armadura, escudo, esotérico, ferramenta ou vestuário)',
      efeitoResumo: '+2 em Enganação',
      page: 164,
      img: `${GE}gemas-preciosas.webp`,
      description: 'É fácil ser persuadido por alguém opulento o bastante para ostentar um item cravejado de gemas. Fornece +2 em Enganação. Assim como um item banhado a ouro, um item cravejado de gemas pode atrair a cobiça de ladrões.',
      effects: [effect(
        'Melhoria: Cravejado de Gemas (+2 Enganação)',
        `${GE}gemas-preciosas.webp`,
        'Fornece +2 em Enganação.',
        [{ key: 'system.pericias.enga.outros', value: '2' }]
      )]
    }),
    melhoria({
      name: 'Discreto',
      categoria: 'Qualquer (arma, armadura, escudo, esotérico, ferramenta ou vestuário)',
      efeitoResumo: '–1 espaço (mín. 1), +5 para ocultar',
      page: 164,
      img: `${EQ}adaga.webp`,
      description: 'O item é disfarçado como outro item inócuo (como um florete escondido em uma bengala) ou modificado para ser telescópico (podendo se dobrar em si mesmo para ocupar menos espaço). O item ocupa –1 espaço (mínimo 1) e fornece +5 em testes de Ladinagem para ser ocultado.'
    }),
    melhoria({
      name: 'Macabro',
      categoria: 'Qualquer (arma, armadura, escudo, esotérico, ferramenta ou vestuário)',
      efeitoResumo: '+2 em Intimidação, –2 em Diplomacia',
      page: 165,
      img: `${IM}caveira-maldita.webp`,
      description: 'O macabro é pintado com sangue seco, esculpido na forma de uma caveira ou decorado com pedaços de orelhas, dedos e olhos. Essa aparência assustadora fornece +2 em Intimidação, mas impõe uma penalidade de –2 em Diplomacia.',
      effects: [effect(
        'Melhoria: Macabro (+2 Intimidação / –2 Diplomacia)',
        `${IM}caveira-maldita.webp`,
        'Fornece +2 em Intimidação e –2 em Diplomacia.',
        [
          { key: 'system.pericias.inti.outros', value: '2' },
          { key: 'system.pericias.dipl.outros', value: '-2' }
        ]
      )]
    }),

    // === Material Especial (categoria múltipla na Tabela 3-8) ===
    melhoria({
      name: 'Material Especial',
      categoria: 'Arma, Armadura, Escudo ou Esotérico',
      efeitoResumo: 'Conforme o material escolhido (Tabela 3-9)',
      page: 165,
      img: `${GE}componentes-materiais.webp`,
      description: 'A arma, armadura, escudo ou item esotérico é feito de, ou banhado com, um material especial. Cada material fornece um benefício, cumulativo com outros benefícios de melhorias, mas possui um preço adicional que deve ser pago além do preço da melhoria (veja os itens <em>Material Especial</em>). Fabricar um item de material especial é uma melhoria porque materiais especiais exigem um trabalho mais complexo do que materiais comuns.'
    })
  ];
}

function buildMateriaisEspeciais() {
  return [
    materialEspecial({
      name: 'Aço-Rubi',
      page: 166,
      img: `${GE}aco-rubi.webp`,
      precosHtml: 'Arma +T$ 6.000 | Armadura leve +T$ 3.000 | Armadura pesada +T$ 6.000 | Escudo +T$ 3.000 | Esotérico +T$ 6.000',
      description:
        '<p>Este metal tem a aparência de vidro avermelhado, mas é duro como aço. Aço-rubi é caríssimo e comercializado apenas por uma guilda de ferreiros de Doherimm. Os anões mantêm a origem deste material em segredo, mas suspeita-se de que ele seja minerado das profundezas de uma área de Tormenta.</p>' +
        '<p><strong>Arma.</strong> Ignora 10 pontos de redução de dano, além de ignorar a imunidade a crítico de lefeu.</p>' +
        '<p><strong>Armadura e Escudo.</strong> Fornece uma chance de ignorar o dano extra de acertos críticos e ataques furtivos: armaduras leves e escudos, 25% (1 em 1d4); armaduras pesadas, 50% (qualquer valor par em qualquer dado), cumulativas entre si.</p>' +
        '<p><strong>Esotérico.</strong> Quando lança uma magia que causa dano, ela ignora 10 pontos de redução de dano, além de ignorar as imunidades a dano de lefeu.</p>'
    }),
    materialEspecial({
      name: 'Adamante',
      page: 166,
      img: `${GE}adamante.webp`,
      precosHtml: 'Arma +T$ 3.000 | Armadura leve +T$ 6.000 | Armadura pesada +T$ 18.000 | Escudo +T$ 6.000 | Esotérico +T$ 3.000',
      description:
        '<p>Encontrado apenas em meteoritos (e por isso também chamado de “ferro-meteórico”), o adamante é um metal escuro, fosco e mais denso que o aço.</p>' +
        '<p><strong>Arma.</strong> Aumenta o dano em um passo.</p>' +
        '<p><strong>Armadura e Escudo.</strong> Fornece redução de dano: armaduras leves e escudos, RD 2; armaduras pesadas, RD 5.</p>' +
        '<p><strong>Esotérico.</strong> Quando lança uma magia que causa dano, você pode pagar +1 PM para rolar novamente qualquer resultado 1 na rolagem de dano dela.</p>',
      effects: [
        effect(
          'Adamante — Armadura Leve/Escudo (RD 2)',
          `${GE}adamante.webp`,
          'Fornece redução de dano 2.',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '2' }]
        ),
        effect(
          'Adamante — Armadura Pesada (RD 5)',
          `${GE}adamante.webp`,
          'Fornece redução de dano 5.',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '5' }]
        )
      ]
    }),
    materialEspecial({
      name: 'Gelo Eterno',
      page: 166,
      img: `${GE}gelo-eterno.webp`,
      precosHtml: 'Arma +T$ 600 | Armadura leve +T$ 1.500 | Armadura pesada +T$ 3.000 | Escudo +T$ 1.500 | Esotérico +T$ 3.000',
      description:
        '<p>As gélidas Montanhas Uivantes produzem gelo que nunca derrete. Expedições de aventureiros exploram essa região glacial perigosa à caça deste material fantástico.</p>' +
        '<p><strong>Arma.</strong> Causa +2 pontos de dano por frio.</p>' +
        '<p><strong>Armadura e Escudo.</strong> Fornece redução de fogo: armaduras leves e escudos, redução 5; armaduras pesadas, redução 10.</p>' +
        '<p><strong>Esotérico.</strong> Quando lança uma magia de frio que causa dano, você pode rolar novamente qualquer resultado 1 na rolagem de dano dela.</p>',
      effects: [
        effect(
          'Gelo Eterno — Arma (+2 Dano de Frio)',
          `${GE}gelo-eterno.webp`,
          'Causa +2 pontos de dano por frio.',
          [{ key: 'system.modificadores.dano.geral', value: '2' }]
        ),
        effect(
          'Gelo Eterno — Armadura Leve/Escudo (Redução de Fogo 5)',
          `${GE}gelo-eterno.webp`,
          'Fornece redução de fogo 5.',
          [{ key: 'system.tracos.resistencias.fogo.bonus', value: '5' }]
        ),
        effect(
          'Gelo Eterno — Armadura Pesada (Redução de Fogo 10)',
          `${GE}gelo-eterno.webp`,
          'Fornece redução de fogo 10.',
          [{ key: 'system.tracos.resistencias.fogo.bonus', value: '10' }]
        )
      ]
    }),
    materialEspecial({
      name: 'Madeira Tollon',
      page: 167,
      img: `${GE}madeira-magica.webp`,
      precosHtml: 'Arma +T$ 1.500 | Armadura leve — | Armadura pesada — | Escudo +T$ 1.500 | Esotérico +T$ 1.500',
      description:
        '<p>A Floresta de Tollon produz um tipo de madeira negra, dura como aço e dotada de propriedades mágicas. Apenas armas de madeira — arcos, bordões, clavas, lanças, piques e tacapes —, escudos leves e esotéricos podem ser feitos com madeira Tollon.</p>' +
        '<p><strong>Arma.</strong> Conta como mágica para vencer redução de dano. Além disso, habilidades ativadas ao se fazer um ataque ou usar a ação agredir têm seu custo em PM reduzido em –1.</p>' +
        '<p><strong>Escudo e Esotérico.</strong> Fornece resistência a magia +2.</p>'
    }),
    materialEspecial({
      name: 'Matéria Vermelha',
      page: 167,
      img: `${GE}materia-vermelha.webp`,
      precosHtml: 'Arma +T$ 1.500 | Armadura leve +T$ 6.000 | Armadura pesada +T$ 18.000 | Escudo +T$ 6.000 | Esotérico +T$ 3.000',
      description:
        '<p>Qualquer material de origem lefeu — desde suas garras e carapaças, até minérios e partes de estruturas encontradas em áreas de Tormenta — apresenta propriedades parecidas, sendo conhecido como “matéria vermelha”. Estes itens assustadores impõem ao usuário penalidade de –2 em perícias baseadas em Carisma (exceto Intimidação).</p>' +
        '<p><strong>Arma.</strong> Causa +1d6 de dano extra. Porém, sempre que você acerta um ataque com a arma, perde 1 ponto de vida. Lefou e lefeu são imunes tanto ao dano extra de matéria vermelha quanto à perda de vida por usar armas desse material.</p>' +
        '<p><strong>Armadura e Escudo.</strong> Por sua aparência “borrada”, fornecem chance de falha para cada ataque: 10% para escudos e armaduras leves, 25% para armaduras pesadas (cumulativas entre si). Lefeu ignoram este efeito.</p>' +
        '<p><strong>Esotérico.</strong> Você e todos os seus inimigos em alcance curto sofrem –2 em testes de resistência contra efeitos mágicos.</p>',
      effects: [
        effect(
          'Matéria Vermelha (–2 em perícias de Carisma, exceto Intimidação)',
          `${GE}materia-vermelha.webp`,
          'Impõe –2 em perícias baseadas em Carisma (exceto Intimidação).',
          [
            { key: 'system.pericias.ades.outros', value: '-2' },
            { key: 'system.pericias.atua.outros', value: '-2' },
            { key: 'system.pericias.dipl.outros', value: '-2' },
            { key: 'system.pericias.enga.outros', value: '-2' },
            { key: 'system.pericias.joga.outros', value: '-2' }
          ]
        )
      ]
    }),
    materialEspecial({
      name: 'Mitral',
      page: 167,
      img: `${GE}mitral.webp`,
      precosHtml: 'Arma +T$ 1.500 | Armadura leve +T$ 1.500 | Armadura pesada +T$ 12.000 | Escudo +T$ 1.500 | Esotérico +T$ 3.000',
      description:
        '<p>Metal raro e valioso, o mitral é prateado, brilhante e mais leve que aço. Itens de mitral ocupam –1 espaço (mínimo 1).</p>' +
        '<p><strong>Arma.</strong> Aumenta sua margem de ameaça em 1. Por exemplo, uma espada longa de mitral tem margem de ameaça 18-20.</p>' +
        '<p><strong>Armadura e Escudo.</strong> Tem sua penalidade de armadura diminuída em 2. Armaduras pesadas de mitral permitem que você aplique até dois pontos de sua Destreza na Defesa.</p>' +
        '<p><strong>Esotérico.</strong> Permite que você pague +2 PM ao lançar uma magia para aumentar a CD dela em +2.</p>',
      effects: [
        effect(
          'Mitral — Armadura Leve/Escudo (–2 PDA)',
          `${GE}mitral.webp`,
          'Reduz a penalidade de armadura em 2 (Acrobacia, Furtividade e Ladinagem +2).',
          [
            { key: 'system.pericias.acro.outros', value: '2' },
            { key: 'system.pericias.furt.outros', value: '2' },
            { key: 'system.pericias.ladi.outros', value: '2' }
          ]
        ),
        effect(
          'Mitral — Armadura Pesada (–2 PDA, +2 maxAtr)',
          `${GE}mitral.webp`,
          'Reduz a penalidade de armadura em 2 e permite aplicar até 2 pontos de Destreza na Defesa.',
          [
            { key: 'system.pericias.acro.outros', value: '2' },
            { key: 'system.pericias.furt.outros', value: '2' },
            { key: 'system.pericias.ladi.outros', value: '2' },
            { key: 'system.armadura.maxAtr', value: '2' }
          ]
        )
      ]
    })
  ];
}

function buildEncantosArmas() {
  return [
    encantoArma({
      name: 'Ameaçadora',
      d100: '01-05',
      efeitoResumo: 'Duplica margem de ameaça',
      page: 335,
      img: `${EQ}cimitarra.webp`,
      description: 'A margem de ameaça da arma duplica. Por exemplo, uma espada longa ameaçadora tem margem de ameaça 17. Efeitos que duplicam a margem de ameaça são aplicados antes de quaisquer efeitos que a aumentem.'
    }),
    encantoArma({
      name: 'Anticriatura',
      d100: '06-10',
      efeitoResumo: 'Bônus contra tipo de criatura',
      page: 335,
      img: `${EQ}lanca.webp`,
      description: 'A arma é letal contra um tipo de criatura (ou uma raça de humanoides). Uma vez por rodada, quando ataca uma criatura desse tipo, você pode gastar 2 PM. Se fizer isso e acertar o ataque, causa +4d8 de dano. Para determinar o tipo de criatura aleatoriamente, role 1d6: 1) animal; 2) construto; 3) espírito; 4) monstro; 5) morto-vivo; 6) uma raça de humanoides.'
    }),
    encantoArma({
      name: 'Arremesso',
      d100: '11-12',
      efeitoResumo: 'Pode ser arremessada e retorna',
      page: 335,
      img: `${EQ}azagaia.webp`,
      description: 'A arma pode ser arremessada em alcance curto. Caso já pudesse ser arremessada, seu alcance aumenta em uma categoria. Após o ataque, se estiver livre, a arma volta voando para você. Pegá-la é uma reação.'
    }),
    encantoArma({
      name: 'Assassina',
      d100: '13-14',
      efeitoResumo: 'Aumenta ataque furtivo',
      page: 335,
      img: `${IM}punhal-traicoeiro.webp`,
      description: 'A arma aumenta os dados de dano extra de um ataque furtivo para d8. Além disso, quando faz um Ataque Furtivo, você pode gastar 2 PM. Se fizer isso, pode rolar novamente quaisquer resultados 1 nesses dados de dano extra.'
    }),
    encantoArma({
      name: 'Caçadora',
      d100: '15-16',
      efeitoResumo: 'Ignora camuflagem leve e total e cobertura leve',
      page: 335,
      img: `${IM}arco-do-juramento.webp`,
      description: 'A arma persegue o alvo, anulando penalidades por camuflagem leve e total e por cobertura leve. Caso a arma seja de ataque à distância, seu alcance também aumenta em uma categoria.'
    }),
    encantoArma({
      name: 'Congelante',
      d100: '17-21',
      efeitoResumo: '+1d6 de dano de frio',
      page: 335,
      img: `${MG}raio-polar.webp`,
      description: 'A arma causa +1d6 de dano de frio. Uma vez por rodada, quando ataca, você pode gastar 2 PM. Se fizer isso e acertar o ataque, a vítima fica enredada por uma rodada. Uma arma congelante é coberta por uma camada de gelo e névoa.'
    }),
    encantoArma({
      name: 'Conjuradora',
      d100: '22-23',
      efeitoResumo: 'Pode guardar e lançar magias',
      page: 335,
      img: `${MG}selo-de-mana.webp`,
      description: 'Um conjurador pode lançar na arma uma magia que tenha como alvo uma criatura ou que afete uma área. A magia não gera efeito na hora; em vez disso, fica guardada no item. Quando acerta um ataque com a arma, você pode descarregar a magia guardada como uma ação livre e sem pagar seu custo. Ela tem como alvo (ou como ponto de origem de sua área) a criatura ou ponto atingido pelo ataque. Uma vez que a magia seja descarregada, outra pode ser armazenada.'
    }),
    encantoArma({
      name: 'Corrosiva',
      d100: '24-28',
      efeitoResumo: '+1d6 de dano de ácido',
      page: 335,
      img: `${GE}acido.webp`,
      description: 'A arma causa +1d6 de dano de ácido. Uma vez por rodada, quando ataca, você pode gastar 2 PM. Se fizer isso e acertar o ataque, a vítima sofre 4d4 pontos de dano de ácido na próxima rodada. Uma arma corrosiva exala vapores e goteja líquido tóxico.'
    }),
    encantoArma({
      name: 'Dançarina',
      d100: '29-30',
      efeitoResumo: 'Ataca sozinha',
      page: 335,
      img: `${IM}florete-fugaz.webp`,
      description: 'Você pode gastar uma ação de movimento e 1 PM para fazer a arma flutuar e atacar uma criatura em alcance curto a sua escolha, com as mesmas estatísticas que teria se você a estivesse empunhando. Este efeito tem duração sustentada; se parar de sustentá-lo, a arma cai no chão.'
    }),
    encantoArma({
      name: 'Defensora',
      d100: '31-34',
      efeitoResumo: 'Defesa +2',
      page: 335,
      img: `${EQ}espada-longa.webp`,
      description: 'A arma se movimenta para aparar ataques contra você. Você recebe +2 na Defesa.',
      effects: [effect(
        'Encanto de Arma: Defensora (+2 Defesa)',
        `${EQ}espada-longa.webp`,
        'Fornece +2 na Defesa.',
        [{ key: 'system.attributes.defesa.bonus', value: '2' }]
      )]
    }),
    encantoArma({
      name: 'Destruidora',
      d100: '35-36',
      efeitoResumo: 'Bônus contra construtos e objetos',
      page: 335,
      img: `${IM}martelo-de-doherimm.webp`,
      description: 'Se usada contra construtos e objetos (com a manobra quebrar), a arma fornece +2 no teste de ataque e causa +2d8 de dano.'
    }),
    encantoArma({
      name: 'Dilacerante',
      d100: '37-38',
      efeitoResumo: '+10 de dano em acertos críticos',
      page: 335,
      img: `${EQ}gadanho.webp`,
      description: 'A arma inflige ferimentos profundos. Quando faz um acerto crítico com a arma, você causa +10 pontos de dano.'
    }),
    encantoArma({
      name: 'Drenante',
      d100: '39-40',
      efeitoResumo: 'Crítico drena vítima',
      page: 335,
      img: `${MG}toque-vampirico.webp`,
      description: 'Quando você faz um acerto crítico em uma criatura viva, a criatura fica fraca e você ganha 2d10 pontos de vida temporários. Uma arma drenante emite um brilho púrpura.'
    }),
    encantoArma({
      name: 'Elétrica',
      d100: '41-45',
      efeitoResumo: '+1d6 de dano de eletricidade',
      page: 335,
      img: `${MG}relampago.webp`,
      description: 'A arma causa +1d6 de dano de eletricidade. Uma vez por rodada, quando ataca, você pode gastar 2 PM. Se fizer isso e acertar o ataque, um raio atinge outra criatura em alcance curto, causando 3d8 pontos de dano de eletricidade. Uma arma elétrica emite faíscas e é coberta de arcos voltaicos.'
    }),
    encantoArma({
      name: 'Energética',
      d100: '46',
      efeitoResumo: '+4 em ataque, ignora RD 20 e converte dano para essência',
      duplo: true,
      prereq: 'Formidável',
      page: 335,
      img: `${IM}lamina-da-luz.webp`,
      description: 'A arma tem sua parte perigosa (a lâmina de uma espada, a ponta de uma lança...) transformada em magia pura. Ela fornece +4 em testes de ataque, ignora 20 pontos de redução de dano, converte todo o dano causado para essência e emana luz como uma tocha.',
      effects: [effect(
        'Encanto de Arma: Energética (+4 Ataque)',
        `${IM}lamina-da-luz.webp`,
        'Fornece +4 em testes de ataque (ignora RD 20 e converte dano para essência).',
        [{ key: 'system.modificadores.ataque.geral', value: '4' }]
      )]
    }),
    encantoArma({
      name: 'Excruciante',
      d100: '47-48',
      efeitoResumo: 'Causa fraqueza',
      page: 335,
      img: `${EQ}corrente-de-espinhos.webp`,
      description: 'A arma inflige dor terrível. Uma criatura viva atingida fica fraca. Se já estiver fraca, mesmo por este efeito, fica debilitada (a condição máxima que esta arma pode causar).'
    }),
    encantoArma({
      name: 'Flamejante',
      d100: '49-53',
      efeitoResumo: '+1d6 de dano de fogo',
      page: 335,
      img: `${IM}lingua-do-deserto.webp`,
      description: 'A arma causa +1d6 de dano de fogo. Uma vez por rodada, quando ataca, você pode gastar 2 PM. Se fizer isso, em vez do ataque normal você dispara uma bola de fogo contra um alvo em alcance médio. O alvo sofre 6d6 pontos de dano. Um teste de Reflexos (CD For ou Des, à sua escolha) reduz à metade. Uma arma flamejante emana chamas como uma tocha.'
    }),
    encantoArma({
      name: 'Formidável',
      d100: '54-63',
      efeitoResumo: 'Ataque e dano +2',
      page: 336,
      img: `${IM}espada-baronial.webp`,
      description: 'A arma é encantada para desferir golpes precisos. Ela fornece +2 em testes de ataque e rolagens de dano.',
      effects: [effect(
        'Encanto de Arma: Formidável (+2 Ataque / +2 Dano)',
        `${IM}espada-baronial.webp`,
        'Fornece +2 em testes de ataque e rolagens de dano.',
        [
          { key: 'system.modificadores.ataque.geral', value: '2' },
          { key: 'system.modificadores.dano.geral', value: '2' }
        ]
      )]
    }),
    encantoArma({
      name: 'Lancinante',
      d100: '64',
      efeitoResumo: 'Causa crítico terrível',
      duplo: true,
      prereq: 'Dilacerante',
      page: 336,
      img: `${EQ}montante.webp`,
      description: 'A arma inflige ferimentos mortais. Quando faz um acerto crítico com a arma, você causa +10 pontos de dano ou, além de multiplicar os dados de dano, multiplica também quaisquer bônus numéricos, a sua escolha. Este efeito substitui o efeito de dilacerante.'
    }),
    encantoArma({
      name: 'Magnífica',
      d100: '65-72',
      efeitoResumo: 'Ataque e dano +4',
      duplo: true,
      prereq: 'Formidável',
      page: 336,
      img: `${IM}espada-sortuda.webp`,
      description: 'A arma é encantada para desferir golpes perfeitos. Ela fornece +4 em testes de ataque e rolagens de dano.',
      effects: [effect(
        'Encanto de Arma: Magnífica (+4 Ataque / +4 Dano)',
        `${IM}espada-sortuda.webp`,
        'Fornece +4 em testes de ataque e rolagens de dano.',
        [
          { key: 'system.modificadores.ataque.geral', value: '4' },
          { key: 'system.modificadores.dano.geral', value: '4' }
        ]
      )]
    }),
    encantoArma({
      name: 'Piedosa',
      d100: '73-74',
      efeitoResumo: '+1d8 de dano não letal',
      page: 336,
      img: `${EQ}maca.webp`,
      description: 'A arma causa +1d8 de dano, mas todo o dano causado é não letal. Você pode gastar 1 PM para desativar e ativar este encanto.'
    }),
    encantoArma({
      name: 'Profana',
      d100: '75-76',
      efeitoResumo: 'Bônus contra devotos do Bem',
      page: 336,
      img: `${MG}profanar.webp`,
      description: 'A arma causa +2d8 de dano contra devotos de deuses que canalizam apenas energia positiva e criaturas bondosas (a critério do mestre). Uma arma profana emite luz rubra pulsante.'
    }),
    encantoArma({
      name: 'Sagrada',
      d100: '77-78',
      efeitoResumo: 'Bônus contra devotos do Mal',
      page: 336,
      img: `${IM}vingadora-sagrada.webp`,
      description: 'A arma causa +2d8 de dano contra devotos de deuses que canalizam apenas energia negativa e criaturas malignas (a critério do mestre). Uma arma sagrada emite uma sutil luz pura.'
    }),
    encantoArma({
      name: 'Sanguinária',
      d100: '79-80',
      efeitoResumo: 'Causa sangramento cumulativo',
      page: 336,
      img: `${EQ}alfange.webp`,
      description: 'Uma criatura viva atingida fica sangrando. A perda de PV por sangramento causada pela arma é cumulativa — uma criatura atingida duas vezes perde 2d6 PV por sangramento por rodada.'
    }),
    encantoArma({
      name: 'Trovejante',
      d100: '81-82',
      efeitoResumo: 'Causa atordoamento no crítico',
      page: 336,
      img: `${EQ}marreta.webp`,
      description: 'A arma emite um trovão ribombante a cada golpe. Quando você faz um acerto crítico, a vítima fica atordoada por uma rodada (apenas uma vez por cena; Fort CD For ou Des, a sua escolha, evita).'
    }),
    encantoArma({
      name: 'Tumular',
      d100: '83-84',
      efeitoResumo: '+1d8 de dano de trevas',
      page: 336,
      img: `${EQ}foice.webp`,
      description: 'A arma causa +1d8 de dano de trevas. Uma vez por rodada, quando ataca, você pode gastar 2 PM. Se fizer isso, o bônus de dano aumenta para +2d8, mas você perde 1d8 pontos de vida. Uma arma tumular drena o calor ao redor.'
    }),
    encantoArma({
      name: 'Veloz',
      d100: '85-88',
      efeitoResumo: 'Fornece ataque extra',
      page: 336,
      img: `${MG}velocidade.webp`,
      description: 'Você recebe a habilidade Ataque Extra, do guerreiro, mas só pode usá-la com esta arma. Se já a possui, em vez disso, o custo para usá-la com esta arma diminui em –1 PM.'
    }),
    encantoArma({
      name: 'Venenosa',
      d100: '89-90',
      efeitoResumo: 'Causa envenenamento',
      page: 336,
      img: `${PD}ameacas/veneno.webp`,
      description: 'Uma vez por rodada, quando ataca, você pode gastar 2 PM. Se fizer isso e acertar o ataque, a vítima fica envenenada, perdendo 1d12 pontos de vida por rodada durante 3 rodadas. Uma arma venenosa verte um líquido verde e viscoso.'
    })
  ];
}

function buildEncantosArmaduras() {
  return [
    encantoArmadura({
      name: 'Abascanto',
      d100: '01-06',
      efeitoResumo: 'Resistência contra magia +5',
      page: 338,
      img: `${MG}protecao-contra-magia.webp`,
      description: 'Você recebe resistência a magia +5.',
      effects: [effect(
        'Encanto de Armadura: Abascanto (Resistência a Magia +5)',
        `${MG}protecao-contra-magia.webp`,
        'Ative em testes de resistência contra magia (+5).',
        [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
      )]
    }),
    encantoArmadura({
      name: 'Abençoado',
      d100: '07-10',
      efeitoResumo: 'Redução de trevas 10 e +5 vs. necromancia',
      page: 338,
      img: `${IM}armadura-da-luz.webp`,
      description: 'Você recebe redução de trevas 10 e +5 em testes de resistência contra efeitos de necromancia. Um item abençoado é decorado com gravuras de símbolos sagrados de deuses do Bem.',
      effects: [effect(
        'Encanto de Armadura: Abençoado (Redução de Trevas 10)',
        `${IM}armadura-da-luz.webp`,
        'Fornece redução de trevas 10.',
        [{ key: 'system.tracos.resistencias.trevas.bonus', value: '10' }]
      )]
    }),
    encantoArmadura({
      name: 'Acrobático',
      d100: '11-12',
      efeitoResumo: '+5 em Acrobacia e ignora PDA na perícia',
      page: 338,
      img: `${IM}botas-velozes.webp`,
      description: 'Você recebe +5 em Acrobacia e ignora a penalidade de armadura do item para testes dessa perícia.',
      effects: [effect(
        'Encanto de Armadura: Acrobático (+5 Acrobacia)',
        `${IM}botas-velozes.webp`,
        'Fornece +5 em Acrobacia (lembre-se também de ignorar a PDA da armadura nesta perícia).',
        [{ key: 'system.pericias.acro.outros', value: '5' }]
      )]
    }),
    encantoArmadura({
      name: 'Alado',
      d100: '13-14',
      efeitoResumo: 'Deslocamento de voo 12m (sustentada)',
      page: 338,
      img: `${IM}botas-aladas.webp`,
      description: 'Você pode gastar 2 PM para fazer asas emergirem de suas costas e receber deslocamento de voo 12m com duração sustentada.'
    }),
    encantoArmadura({
      name: 'Animado',
      d100: '15-16',
      efeitoResumo: 'Escudo defende sozinho',
      restricao: 'Apenas escudos',
      page: 338,
      img: `${IM}escudo-do-conjurador.webp`,
      description: 'Você pode gastar uma ação de movimento e 1 PM para fazer o escudo flutuar ao seu redor até o fim da cena. Você recebe o mesmo bônus na Defesa que receberia se estivesse empunhando o escudo, mas fica com as duas mãos livres. Você só pode ser protegido por um escudo ao mesmo tempo.'
    }),
    encantoArmadura({
      name: 'Assustador',
      d100: '17-18',
      efeitoResumo: 'Causa efeito de medo',
      page: 338,
      img: `${IM}carapaca-demoniaca.webp`,
      description: 'Você pode gastar uma ação de movimento e 2 PM para gerar uma onda de medo. Inimigos em alcance curto devem passar num teste de Vontade (CD Car) ou ficarão abalados até o fim da cena. Um item assustador possui manchas de sangue, ossos pendurados e outras decorações horripilantes.'
    }),
    encantoArmadura({
      name: 'Cáustica',
      d100: '19-22',
      efeitoResumo: 'Redução de ácido 10',
      page: 338,
      img: `${GE}acido.webp`,
      description: 'Você recebe redução de ácido 10 e pode gastar uma ação de movimento e 2 PM para fazer o item gotejar ácido. Se fizer isso, seus ataques causam +1d4 de dano de ácido até o fim da cena.',
      effects: [effect(
        'Encanto de Armadura: Cáustica (Redução de Ácido 10)',
        `${GE}acido.webp`,
        'Fornece redução de ácido 10.',
        [{ key: 'system.tracos.resistencias.acido.bonus', value: '10' }]
      )]
    }),
    encantoArmadura({
      name: 'Defensor',
      d100: '23-32',
      efeitoResumo: 'Defesa +2',
      page: 338,
      img: `${EQ}armadura-completa.webp`,
      description: 'O item é encantado para desviar golpes. O bônus na Defesa do item aumenta em +2.',
      effects: [effect(
        'Encanto de Armadura: Defensor (+2 Defesa)',
        `${EQ}armadura-completa.webp`,
        'Aumenta o bônus de Defesa do item em +2.',
        [{ key: 'system.attributes.defesa.bonus', value: '2' }]
      )]
    }),
    encantoArmadura({
      name: 'Escorregadio',
      d100: '33-34',
      efeitoResumo: '+10 para escapar e contra agarrar',
      page: 338,
      img: `${GE}oleo.webp`,
      description: 'Você recebe +10 em testes de Acrobacia para escapar e em testes de manobra contra agarrar. Um item escorregadio parece estar sempre coberto de óleo levemente gorduroso.'
    }),
    encantoArmadura({
      name: 'Esmagador',
      d100: '35-36',
      efeitoResumo: 'Escudo +2 em ataque/dano e +1 passo',
      restricao: 'Apenas escudos',
      page: 339,
      img: `${IM}escudo-espinhoso.webp`,
      description: 'Este escudo fornece +2 em ataques e dano e tem seu dano aumentado em um passo.'
    }),
    encantoArmadura({
      name: 'Fantasmagórico',
      d100: '37-38',
      efeitoResumo: 'Lança Manto de Sombras',
      page: 339,
      img: `${IM}manto-da-noite.webp`,
      description: 'Você pode lançar a magia <em>Manto de Sombras</em>. Um item fantasmagórico é cinzento e esfumaçado.'
    }),
    encantoArmadura({
      name: 'Fortificado',
      d100: '39-40',
      efeitoResumo: 'Chance de ignorar crítico e ataque furtivo',
      page: 339,
      img: `${EQ}couraca.webp`,
      description: 'Você recebe 25% de chance (para escudos) e 50% de chance (para armaduras) de ignorar o dano extra de acertos críticos e ataques furtivos.'
    }),
    encantoArmadura({
      name: 'Gélido',
      d100: '41-44',
      efeitoResumo: 'Redução de frio 10',
      page: 339,
      img: `${GE}gelo-eterno.webp`,
      description: 'Você recebe redução de frio 10 e pode gastar uma ação de movimento e 2 PM para se cobrir de gelo até o fim da cena. Se fizer isso, recebe 10 PV temporários. Um item gélido é azulado e frio ao toque.',
      effects: [effect(
        'Encanto de Armadura: Gélido (Redução de Frio 10)',
        `${GE}gelo-eterno.webp`,
        'Fornece redução de frio 10.',
        [{ key: 'system.tracos.resistencias.frio.bonus', value: '10' }]
      )]
    }),
    encantoArmadura({
      name: 'Guardião',
      d100: '45-54',
      efeitoResumo: 'Defesa +4',
      duplo: true,
      prereq: 'Defensor',
      page: 339,
      img: `${IM}baluarte-anao.webp`,
      description: 'O item emite um campo de força que desvia ataques. O bônus na Defesa do item aumenta em +4.',
      effects: [effect(
        'Encanto de Armadura: Guardião (+4 Defesa)',
        `${IM}baluarte-anao.webp`,
        'Aumenta o bônus de Defesa do item em +4.',
        [{ key: 'system.attributes.defesa.bonus', value: '4' }]
      )]
    }),
    encantoArmadura({
      name: 'Hipnótico',
      d100: '55-56',
      efeitoResumo: 'Fascina inimigos',
      page: 339,
      img: `${IM}manto-do-fascinio.webp`,
      description: 'Você pode gastar uma ação padrão e 3 PM para emitir luzes coloridas. Inimigos em alcance curto devem passar num teste de Vontade (CD Car) ou ficarão fascinados por 1d6 rodadas. O efeito termina se qualquer criatura afetada for atacada. Um item hipnótico é espalhafatoso e colorido.'
    }),
    encantoArmadura({
      name: 'Ilusório',
      d100: '57-58',
      efeitoResumo: 'Camufla-se como roupa comum',
      page: 339,
      img: `${GE}traje-da-corte.webp`,
      description: 'Você pode gastar uma ação de movimento e 1 PM para fazer o item adquirir a aparência de uma roupa comum, mas mantendo suas propriedades (bônus na Defesa, penalidade de armadura...). A magia <em>Visão da Verdade</em> revela o item disfarçado.'
    }),
    encantoArmadura({
      name: 'Incandescente',
      d100: '59-62',
      efeitoResumo: 'Redução de fogo 10',
      page: 339,
      img: `${IM}loriga-do-centuriao.webp`,
      description: 'Você recebe redução de fogo 10 e pode gastar uma ação de movimento e 2 PM para fazer o item emitir labaredas até o fim da cena. Se fizer isso, no início de cada um de seus turnos você causa 1d6 pontos de dano de fogo em todas as criaturas adjacentes. Um item incandescente é avermelhado e quente ao toque.',
      effects: [effect(
        'Encanto de Armadura: Incandescente (Redução de Fogo 10)',
        `${IM}loriga-do-centuriao.webp`,
        'Fornece redução de fogo 10.',
        [{ key: 'system.tracos.resistencias.fogo.bonus', value: '10' }]
      )]
    }),
    encantoArmadura({
      name: 'Invulnerável',
      d100: '63-68',
      efeitoResumo: 'RD 2 (escudos) ou RD 5 (armaduras)',
      page: 339,
      img: `${PD}classes/combatentes/resistencia-dano.webp`,
      description: 'Você recebe redução de dano 2 (para escudos) ou 5 (para armaduras).',
      effects: [
        effect(
          'Encanto de Armadura: Invulnerável — Escudo (RD 2)',
          `${PD}classes/combatentes/resistencia-dano.webp`,
          'Fornece redução de dano 2 (escudos).',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '2' }]
        ),
        effect(
          'Encanto de Armadura: Invulnerável — Armadura (RD 5)',
          `${PD}classes/combatentes/resistencia-dano.webp`,
          'Fornece redução de dano 5 (armaduras).',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '5' }]
        )
      ]
    }),
    encantoArmadura({
      name: 'Opaco',
      d100: '69-72',
      efeitoResumo: 'Redução de ácido, eletricidade, fogo e frio 10',
      page: 339,
      img: `${MG}resistencia-a-energia.webp`,
      description: 'Você recebe redução de ácido, eletricidade, fogo e frio 10. Um item opaco parece sem cor, totalmente comum e desinteressante.',
      effects: [effect(
        'Encanto de Armadura: Opaco (Redução Elemental 10)',
        `${MG}resistencia-a-energia.webp`,
        'Fornece redução de ácido, eletricidade, fogo e frio 10.',
        [
          { key: 'system.tracos.resistencias.acido.bonus', value: '10' },
          { key: 'system.tracos.resistencias.eletricidade.bonus', value: '10' },
          { key: 'system.tracos.resistencias.fogo.bonus', value: '10' },
          { key: 'system.tracos.resistencias.frio.bonus', value: '10' }
        ]
      )]
    }),
    encantoArmadura({
      name: 'Protetor',
      d100: '73-78',
      efeitoResumo: 'Resistência +2',
      page: 339,
      img: `${IM}manto-da-resistencia.webp`,
      description: 'Você recebe +2 em testes de resistência.',
      effects: [effect(
        'Encanto de Armadura: Protetor (+2 Resistências)',
        `${IM}manto-da-resistencia.webp`,
        'Fornece +2 em todos os testes de resistência.',
        [{ key: 'system.modificadores.pericias.resistencia', value: '2' }]
      )]
    }),
    encantoArmadura({
      name: 'Refletor',
      d100: '79-80',
      efeitoResumo: 'Reflete magia',
      page: 339,
      img: `${IM}anel-refletor.webp`,
      description: 'Uma vez por rodada, quando você é alvo de uma magia, pode gastar PM igual ao custo dela para refleti-la de volta ao conjurador. As características da magia (efeitos, CD...) se mantêm, mas você toma qualquer decisão exigida por ela. Um item refletor parece espelhado.'
    }),
    encantoArmadura({
      name: 'Relampejante',
      d100: '81-84',
      efeitoResumo: 'Redução de eletricidade 10',
      page: 339,
      img: `${IM}escudo-do-deus-sol.webp`,
      description: 'Você recebe redução de eletricidade 10 e pode gastar uma ação de movimento e 2 PM para gerar arcos voltaicos até o fim da cena. Se fizer isso, qualquer criatura que o ataque em corpo a corpo sofre 2d6 pontos de dano de eletricidade. Um item relampejante é decorado com ouro, prata e cobre.',
      effects: [effect(
        'Encanto de Armadura: Relampejante (Redução de Eletricidade 10)',
        `${IM}escudo-do-deus-sol.webp`,
        'Fornece redução de eletricidade 10.',
        [{ key: 'system.tracos.resistencias.eletricidade.bonus', value: '10' }]
      )]
    }),
    encantoArmadura({
      name: 'Reluzente',
      d100: '85-86',
      efeitoResumo: 'Causa efeito de cegueira',
      page: 339,
      img: `${MG}raio-solar.webp`,
      description: 'Você pode gastar uma ação de movimento e 2 PM para emitir um clarão de luz. Todos os inimigos em alcance curto devem passar num teste de Reflexos (CD Car) ou ficarão cegos por uma rodada. Um item reluzente é polido e brilhante.'
    }),
    encantoArmadura({
      name: 'Sombrio',
      d100: '87-88',
      efeitoResumo: '+5 em Furtividade e ignora PDA na perícia',
      page: 339,
      img: `${IM}manto-elfico.webp`,
      description: 'Você recebe +5 em Furtividade e ignora a penalidade de armadura do item para testes dessa perícia. Um item sombrio é escuro, fosco e bem lubrificado, para não fazer barulho.',
      effects: [effect(
        'Encanto de Armadura: Sombrio (+5 Furtividade)',
        `${IM}manto-elfico.webp`,
        'Fornece +5 em Furtividade (lembre-se também de ignorar a PDA da armadura nesta perícia).',
        [{ key: 'system.pericias.furt.outros', value: '5' }]
      )]
    }),
    encantoArmadura({
      name: 'Zeloso',
      d100: '89-90',
      efeitoResumo: 'Atrai ataques em aliados adjacentes',
      page: 339,
      img: `${IM}escudo-do-leao.webp`,
      description: 'Uma vez por rodada, se um aliado adjacente for alvo de um ataque, você pode gastar 1 PM para se tornar o alvo do ataque, que então é resolvido normalmente.'
    })
  ];
}

function buildAprimoramentos() {
  return [
    ...buildMelhorias(),
    ...buildMateriaisEspeciais(),
    ...buildEncantosArmas(),
    ...buildEncantosArmaduras()
  ];
}

function verify() {
  const { validateSpec } = require('../lib/v3-pack-writer');
  const validIcons = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'valid-system-icons.json'), 'utf8')));

  const melhorias = buildMelhorias();
  const materiais = buildMateriaisEspeciais();
  const encArmas = buildEncantosArmas();
  const encArmaduras = buildEncantosArmaduras();
  const all = [...melhorias, ...materiais, ...encArmas, ...encArmaduras];

  const names = new Set();
  const duplicates = [];
  const badIcons = [];
  const badFlavor = [];
  const badEffects = [];

  for (const e of all) {
    const doc = e.item;
    if (names.has(doc.name)) duplicates.push(doc.name);
    names.add(doc.name);
    if (!validIcons.has(doc.img)) badIcons.push(`${doc.name} -> ${doc.img}`);
    if (doc.system.chatFlavor !== '') badFlavor.push(`${doc.name} -> ${JSON.stringify(doc.system.chatFlavor)}`);
    for (const ef of e.effects) {
      if (ef.type !== 'base' || ef.disabled !== true) {
        badEffects.push(`${doc.name}/${ef.name}: type=${ef.type} disabled=${ef.disabled}`);
      }
      if (!validIcons.has(ef.img)) badIcons.push(`${doc.name}/${ef.name} (effect) -> ${ef.img}`);
    }
  }

  const specErrors = validateSpec({
    id: 'PUB-LIVRO-BASICO',
    packPrefix: 'pub-livro-base',
    basePath: 'packs/publicacoes/livro-basico',
    items: all
  });

  const countEff = (arr) => arr.reduce((acc, e) => acc + e.effects.length, 0);
  const report = {
    counts: {
      melhorias: melhorias.length,
      materiaisEspeciais: materiais.length,
      encantosArmas: encArmas.length,
      encantosArmaduras: encArmaduras.length,
      totalItems: all.length
    },
    baseEffects: {
      melhorias: countEff(melhorias),
      materiaisEspeciais: countEff(materiais),
      encantosArmas: countEff(encArmas),
      encantosArmaduras: countEff(encArmaduras),
      total: countEff(all)
    },
    duplicates,
    badIcons,
    badFlavor,
    badEffects,
    validateSpecErrors: specErrors
  };

  console.log(JSON.stringify(report, null, 2));
  const ok = !duplicates.length && !badIcons.length && !badFlavor.length && !badEffects.length && !specErrors.length;
  if (!ok) process.exit(1);
}

module.exports = buildAprimoramentos;
module.exports.buildAprimoramentos = buildAprimoramentos;

if (require.main === module) {
  verify();
}
