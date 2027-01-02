#!/usr/bin/env node
/**
 * Itens Mágicos, Poções, Óleos, Granadas, Pergaminhos & Artefatos — PUB-LIVRO-BASICO
 * Tormenta 20 — Livro Básico (Jogo do Ano), Capítulo 8 (pp. 335–349; PDF pp. 341–355).
 *
 * Categorias exportadas:
 *   - Armas Mágicas Específicas (Tabela 8-9, pp. 336–338)
 *   - Armaduras & Escudos Específicos (Tabela 8-11, p. 340)
 *   - Poções, Óleos, Granadas & Pergaminho Mágico (Tabela 8-12, p. 341)
 *   - Acessórios Menores (Tabela 8-13, pp. 342–345)
 *   - Acessórios Médios (Tabela 8-14, pp. 342–345)
 *   - Acessórios Maiores (Tabela 8-15, pp. 342–345)
 *   - Artefatos (pp. 346–349)
 */

const {
  makeWeaponEntry,
  makeArmorEntry,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const IM = 'systems/tormenta20/icons/itens/itens-magicos/';
const EQ = 'systems/tormenta20/icons/itens/equipamentos/';
const GE = 'systems/tormenta20/icons/itens/gerais/';
const SVG = 'systems/tormenta20/icons/svg/';

function magicWeapon(opts, { atkBonus = 0, dmgBonus = 0, extraDice = null, attackSkill = null } = {}) {
  const entry = makeWeaponEntry(opts);
  const rolls = entry.item.system.rolls || [];
  const atk = rolls.find((r) => r.type === 'ataque');
  const dmg = rolls.find((r) => r.type === 'dano');
  if (atk) {
    if (attackSkill) atk.parts[1] = [attackSkill, '', ''];
    if (atkBonus) atk.parts[2] = [atkBonus, '', ''];
  }
  if (dmg) {
    if (dmgBonus) dmg.parts.push([String(dmgBonus), '', '']);
    if (extraDice) dmg.parts.push([extraDice.formula, extraDice.tipo, '']);
  }
  return entry;
}

function passiveEffect(name, img, description, changes, { disabled = false } = {}) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled,
    description,
    origin: name,
    changes
  });
}

function magicArmor({
  name,
  isShield = false,
  tipo = isShield ? 'escudo' : 'leve',
  defesa,
  penalidade,
  espacos,
  preco,
  img,
  description,
  page,
  maxAtr = null,
  extraChanges = []
}) {
  const entry = makeArmorEntry({
    name,
    isShield,
    tipo,
    defesa,
    penalidade,
    espacos,
    preco,
    img,
    description,
    page
  });
  if (maxAtr !== null) {
    entry.item.system.armadura.maxAtr = maxAtr;
  }
  if (extraChanges.length > 0 && entry.effects.length > 0) {
    entry.effects[0].changes.push(
      ...extraChanges.map((c) => ({
        key: c.key,
        mode: c.mode ?? 2,
        value: String(c.value),
        priority: c.priority ?? 20
      }))
    );
  }
  return entry;
}

function acessorio({
  name,
  categoria,
  preco,
  espacos = 1,
  img,
  page,
  description,
  changes = [],
  effectDesc = '',
  effectDisabled = false
}) {
  const fullDesc = `<p><strong>Categoria:</strong> Acessório ${categoria} &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${preco.toLocaleString('pt-BR')} &nbsp;|&nbsp; <strong>Espaços:</strong> ${espacos}</p>${description}`;
  const effects = changes.length
    ? [passiveEffect(name, img, effectDesc || description.replace(/<[^>]+>/g, ''), changes, { disabled: effectDisabled })]
    : [];
  return makeGearEntry({
    name,
    type: 'equipamento',
    tipo: 'acessorio',
    preco,
    espacos,
    img,
    description: fullDesc,
    page,
    effects
  });
}

function pocaoEntry({
  name,
  preco,
  img,
  description,
  page = 341,
  forma = 'poção'
}) {
  const fullDesc = `<p><strong>Tipo:</strong> Uso único (${forma}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${preco.toLocaleString('pt-BR')} &nbsp;|&nbsp; <strong>Espaços:</strong> 0,5</p>${description}`;
  return makeGearEntry({
    name,
    type: 'consumivel',
    tipo: 'pocao',
    preco,
    espacos: 0.5,
    img,
    description: fullDesc,
    page
  });
}

function artefato({
  name,
  img,
  page,
  description,
  espacos = 1,
  changes = [],
  effectDesc = '',
  effectDisabled = false
}) {
  const fullDesc = `<p><strong>Categoria:</strong> Artefato (Único)</p>${description}`;
  const effects = changes.length
    ? [passiveEffect(name, img, effectDesc || description.replace(/<[^>]+>/g, ''), changes, { disabled: effectDisabled })]
    : [];
  return makeGearEntry({
    name,
    type: 'tesouro',
    tipo: 'artefato',
    preco: 0,
    espacos,
    img,
    description: fullDesc,
    page,
    effects
  });
}

function buildItemsMagicos() {
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ARMAS MÁGICAS ESPECÍFICAS (Tabela 8-9, pp. 336–338) — 18 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const armasEspecificas = [
    magicWeapon({
      name: 'Azagaia dos Relâmpagos',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'arremesso',
      proficiencia: 'simples',
      preco: 30000,
      espacos: 1,
      img: `${IM}azagaia-do-relampago.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Azagaia.</p><p>Quando arremessada, esta azagaia se transforma em um <em>Relâmpago</em> (8d6 pontos de dano de eletricidade numa linha com alcance médio; CD For ou Des, à sua escolha). Quando atinge o fim do alcance, ela volta a ser uma azagaia e retorna para você no fim do turno.</p>'
    }, { attackSkill: 'pont' }),

    magicWeapon({
      name: 'Espada Baronial',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 30000,
      espacos: 1,
      img: `${IM}espada-baronial.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Espada longa.</p><p>Esta espada longa de guarda reta fornece +1 em testes de ataque e rolagens de dano. Este bônus aumenta em +1 se você possuir um código de conduta (de honra, do herói...), for devoto de Khalmyr ou for treinado em Nobreza. Os bônus são cumulativos — um personagem que cumpra os três requisitos recebe +4 em ataque e dano.</p>'
    }, { atkBonus: 1, dmgBonus: 1 }),

    magicWeapon({
      name: 'Lâmina da Luz',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 45000,
      espacos: 1,
      img: `${IM}lamina-da-luz.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Espada bastarda formidável (+2 em ataque e dano).</p><p>De lâmina prateada e reluzente, esta espada bastarda formidável é concedida a cavaleiros da Luz de honra e virtude comprovadas. Você pode gastar uma ação de movimento e 2 PM para erguê-la acima de sua cabeça: ela irradia luz brilhante em alcance médio até o fim da cena, deixando todos os inimigos dentro da luz ofuscados.</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Lança Animalesca',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 45000,
      espacos: 1,
      img: `${IM}lanca-animalesca.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Lança formidável (+2 em ataque e dano).</p><p>Espinhos e folhas vivas brotam desta lança formidável. Se você usar a habilidade Forma Selvagem, aplica o bônus de +2 em ataque e dano da lança animalesca em suas armas naturais.</p>'
    }, { atkBonus: 2, dmgBonus: 2, attackSkill: 'luta' }),

    magicWeapon({
      name: 'Maça do Terror',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 45000,
      espacos: 1,
      img: `${IM}maca-do-terror.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Maça formidável (+2 em ataque e dano).</p><p>Esta maça formidável é feita com um osso e um crânio e permite que você lance a magia <em>Amedrontar</em> (CD For ou Car, à sua escolha). Caso já conheça a magia, o custo para lançá-la diminui em –1 PM.</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Florete Fugaz',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 50000,
      espacos: 1,
      img: `${IM}florete-fugaz.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Florete formidável (+2 em ataque e dano).</p><p>Este florete formidável tem o cabo e a guarda trabalhados com prata e pedrarias. Quando usa a ação agredir, você pode gastar 1 PM. Se fizer isso e acertar um crítico no turno, pode fazer um ataque adicional contra a mesma criatura.</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Cajado da Destruição',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 60000,
      espacos: 2,
      img: `${IM}cajado-da-destruicao.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Bordão formidável (+2 em ataque e dano).</p><p>Este bordão formidável escuro e reforçado com ponteiras de metal é procurado por conjuradores de batalha. Conta como um cajado arcano. Além dos benefícios desse esotérico, quando você lança uma magia de dano, ela causa +1 ponto de dano por dado.</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Cajado da Vida',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 60000,
      espacos: 2,
      img: `${IM}cajado-da-vida.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Bordão formidável (+2 em ataque e dano).</p><p>Este bordão formidável branco com runas prateadas é valorizado por curandeiros. Conta como um cajado arcano, mas afeta magias divinas. Além disso, quando você lança uma magia de cura, ela cura +2 pontos de vida por dado.</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Machado Silvestre',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 70000,
      espacos: 1,
      img: `${IM}machado-silvestre.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Machado de batalha formidável (+2 em ataque e dano).</p><p>O cabo e a lâmina deste machado de batalha formidável são cobertos de gravuras representando plantas e animais selvagens. Quando usado em um ambiente ermo e ao ar livre, causa +1d8 de dano e concede o poder Trespassar (ou permite utilizá-lo sem pagar pontos de mana, caso já o possua).</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Martelo de Doherimm',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 70000,
      espacos: 1,
      img: `${IM}martelo-de-doherimm.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Martelo de guerra formidável (+2 em ataque e dano).</p><p>Este martelo de guerra formidável é feito de pedra e aço. Quando empunhado por um anão, adquire o encanto <em>arremesso</em> e aumenta seu dano em +1d8 (ou +2d8 se usado contra criaturas Grandes ou maiores).</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Arco do Poder',
      empunhadura: 'duas',
      dano: '3d8',
      tipoDano: 'essencia',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'marcial',
      preco: 90000,
      espacos: 2,
      img: `${IM}arco-poder.webp`,
      page: 336,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Arco longo formidável (+2 em ataque e dano).</p><p>Não tem corda e não aceita flechas comuns: ao puxar a corda inexistente, cria uma corda e uma flecha de energia dourada à sua escolha:</p><ul><li><strong>Flecha Normal.</strong> 3d8 pontos de dano de essência.</li><li><strong>Flecha Piedosa.</strong> 4d8 pontos de dano de essência não letal.</li><li><strong>Flecha Explosiva.</strong> 3d6 pontos de dano de fogo no alvo e em todas as criaturas adjacentes a ele (Reflexos CD Des reduz à metade).</li><li><strong>Flecha-Rede.</strong> Não causa dano, mas deixa a vítima agarrada por uma rede de energia (Força ou Acrobacia CD 25 para soltar-se; dissipa-se ao soltar-se ou no fim da cena).</li></ul>'
    }, { atkBonus: 2, dmgBonus: 2, attackSkill: 'pont' }),

    magicWeapon({
      name: 'Língua do Deserto',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 90000,
      espacos: 1,
      img: `${IM}lingua-do-deserto.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Cimitarra formidável (+2 em ataque e dano).</p><p>Originária do Deserto da Perdição. Você pode gastar uma ação de movimento e 1 PM para transformar a lâmina em chamas até o fim da cena (o dano aumenta em um passo e passa a ser do tipo fogo). Também pode gastar uma ação de movimento e 2 PM para fazer as chamas brilharem intensamente, deixando inimigos em alcance curto desprevenidos por uma rodada.</p>'
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Besta Explosiva',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'marcial',
      preco: 100000,
      espacos: 2,
      img: `${IM}besta-explosiva.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Besta pesada formidável (+2 em ataque e dano).</p><p>Feita de madeira escurecida, similar a carvão. Você pode gastar 3 PM para transformar o virote disparado em uma <em>Bola de Fogo</em>, mirando em uma criatura ou em um ponto em alcance médio:</p><ul><li><strong>Em uma criatura:</strong> faça um ataque. Se acertar, causa o dano do disparo mais 6d6 de fogo, e criaturas a até 6m do alvo sofrem 6d6 de fogo (Ref CD Des reduz à metade). Se errar, o virote se desfaz em cinzas inofensivas.</li><li><strong>Em um ponto:</strong> funciona como a magia <em>Bola de Fogo</em> (nenhum teste de ataque; 6d6 de fogo em 6m, Ref reduz à metade).</li></ul>'
    }, { atkBonus: 2, dmgBonus: 2, attackSkill: 'pont' }),

    magicWeapon({
      name: 'Punhal Sszzaazita',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 100000,
      espacos: 1,
      img: `${IM}punhal-traicoeiro.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Adaga assassina formidável venenosa (+2 em ataque e dano).</p><p>Possui lâmina negra e ondulada. Você pode gastar uma ação padrão e 2 PM para transformá-lo em um objeto inofensivo de tamanho similar (como uma colher ou pena). Nenhuma magia é capaz de detectar essa transformação. Reverter o punhal para arma é uma ação livre.</p><p><em>Encantos incluídos:</em> Assassina (Ataque Furtivo usa d8; 2 PM para rerrolar 1s), Formidável (+2 ataque/dano), Venenosa (2 PM para envenenar: 1d12 PV/rodada por 3 rodadas).</p>'
    }, { atkBonus: 2, dmgBonus: 2, attackSkill: 'luta' }),

    magicWeapon({
      name: 'Espada Sortuda',
      empunhadura: 'leve',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 110000,
      espacos: 1,
      img: `${IM}espada-sortuda.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Espada curta formidável (+2 em ataque e dano).</p><p>Cravejada de brilhantes. Você recebe +2 nos testes de resistência e, quando faz um teste, pode gastar 3 PM para rolá-lo novamente. Se possuir o poder Sortudo, em vez disso seu custo diminui em –1 PM.</p>',
      effects: [
        passiveEffect(
          'Espada Sortuda (+2 Resistências)',
          `${IM}espada-sortuda.webp`,
          'Concede +2 em todos os testes de resistência (Fortitude, Reflexos e Vontade).',
          [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }]
        )
      ]
    }, { atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Avalanche',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 140000,
      espacos: 2,
      img: `${IM}avalanche.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Machado de guerra de gelo eterno congelante formidável (+2 em ataque e dano; +1d6 de dano de frio).</p><p>Fornece redução de fogo 10. Você pode gastar uma ação padrão e 6 PM para brandi-lo acima da cabeça e invocar uma tempestade de gelo em alcance curto ao seu redor: criaturas na área recebem camuflagem leve e sofrem 3d6 pontos de dano de impacto e 3d6 de frio por rodada. Você é imune aos efeitos nocivos da tempestade e pode gastar 1 PM no início de cada turno para mantê-la.</p>',
      effects: [
        passiveEffect(
          'Avalanche (RD Fogo 10)',
          `${IM}avalanche.webp`,
          'Concede redução de fogo 10.',
          [{ key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '10' }]
        )
      ]
    }, { atkBonus: 2, dmgBonus: 2, extraDice: { formula: '1d6', tipo: 'frio' } }),

    magicWeapon({
      name: 'Cajado do Poder',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 180000,
      espacos: 2,
      img: `${IM}cajado-do-poder.webp`,
      page: 337,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Bordão defensor magnífico (+4 em ataque e dano; +2 na Defesa).</p><p>Tem cabo reto e liso, com uma joia cintilante na ponta. Conta como um cajado arcano. Além dos benefícios desse esotérico, o custo de suas magias arcanas diminui em –1 PM (cumulativo com Mestre em Escola) e a CD para resistir a elas aumenta em +2 (para um aumento total de +3).</p>',
      effects: [
        passiveEffect(
          'Cajado do Poder (Defensor +2 Def)',
          `${IM}cajado-do-poder.webp`,
          'Concede +2 na Defesa.',
          [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '2' }]
        )
      ]
    }, { atkBonus: 4, dmgBonus: 4 }),

    magicWeapon({
      name: 'Vingadora Sagrada',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 200000,
      espacos: 1,
      img: `${IM}vingadora-sagrada.webp`,
      page: 338,
      description: '<p><strong>Arma Específica (Maior)</strong> — Base: Espada longa formidável (+2 em ataque e dano).</p><p>Revela todo o seu poder apenas quando empunhada por um paladino. Se você for um paladino, recebe +5 em testes de ataque e rolagens de dano (substituindo o +2 de formidável), o custo de seu Golpe Divino é reduzido em –1 PM e você e seus aliados em alcance curto recebem resistência a magia +5.</p>'
    }, { atkBonus: 2, dmgBonus: 2 })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. ARMADURAS & ESCUDOS ESPECÍFICOS (Tabela 8-11, p. 340) — 13 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const armadurasEscudosEspecificos = [
    magicArmor({
      name: 'Cota Élfica',
      tipo: 'leve',
      defesa: 8,
      penalidade: 0,
      maxAtr: 0,
      espacos: 5,
      preco: 30000,
      img: `${IM}cota-elfica.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Cota de malha defensora de mitral.</p><p>Composta de anéis finíssimos, parece ser feita de seda. Permite que você aplique sua Destreza na Defesa como se fosse uma armadura leve (sem limite de Destreza).</p>'
    }),

    magicArmor({
      name: 'Couro de Monstro',
      tipo: 'leve',
      defesa: 6,
      penalidade: -3,
      espacos: 2,
      preco: 36000,
      img: `${IM}couro-de-monstro.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Gibão de peles defensor.</p><p>Usado por chefes bárbaros das Montanhas Sanguinárias, feito do couro de monstros como basiliscos e serpes. Se você usar o poder Ataque Poderoso ou fizer uma investida, recebe um bônus de +2d6 nas rolagens de dano.</p>'
    }),

    magicArmor({
      name: 'Escudo do Conjurador',
      isShield: true,
      defesa: 3,
      penalidade: -1,
      espacos: 1,
      preco: 45000,
      img: `${IM}escudo-do-conjurador.webp`,
      page: 340,
      description: '<p><strong>Escudo Específico (Maior)</strong> — Base: Escudo leve defensor.</p><p>Possui uma pequena tira de couro na parte interna, sobre a qual um conjurador pode lançar uma magia. A magia fica inscrita na tira e pode então ser lida como um pergaminho, descarregando-a em seus alvos/área. Uma vez descarregada, outra magia pode ser armazenada.</p>'
    }),

    magicArmor({
      name: 'Loriga do Centurião',
      tipo: 'pesada',
      defesa: 9,
      penalidade: -3,
      espacos: 5,
      preco: 45000,
      img: `${IM}loriga-do-centuriao.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Loriga segmentada defensora.</p><p>Dourada com detalhes em vermelho, possui o símbolo de Tauron gravado no peitoral. Se estiver liderando uma ou mais criaturas (usando o poder Comandar ou similar), seus ataques corpo a corpo causam +2d6 de dano de fogo.</p>'
    }),

    magicArmor({
      name: 'Manto da Noite',
      tipo: 'leve',
      defesa: 5,
      penalidade: 0,
      espacos: 2,
      preco: 45000,
      img: `${IM}manto-da-noite.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Couro batido ajustado defensor sombrio.</p><p>Negro com partes metálicas foscas. Fornece +5 em Furtividade (sombrio). Quando usa esta armadura, você não sofre penalidade em testes de Furtividade por se mover em seu deslocamento normal e a penalidade em Furtividade por atacar diminui para –10.</p>',
      extraChanges: [{ key: 'system.pericias.furt.bonus', mode: 2, value: '5' }]
    }),

    magicArmor({
      name: 'Couraça do Comando',
      tipo: 'leve',
      defesa: 7,
      penalidade: -2,
      espacos: 2,
      preco: 45000,
      img: `${IM}couraca-do-comando.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Couraça banhada a ouro sob medida defensora.</p><p>Irradia uma aura de autoridade. Você recebe +1 em Carisma. Se usar o poder Comandar, o bônus fornecido aumenta para +2.</p>',
      extraChanges: [{ key: 'system.atributos.car.bonus', mode: 2, value: '1' }]
    }),

    magicArmor({
      name: 'Baluarte Anão',
      tipo: 'pesada',
      defesa: 13,
      penalidade: -6,
      espacos: 5,
      preco: 50000,
      img: `${IM}baluarte-anao.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Armadura completa reforçada defensora de adamante (RD 5).</p><p>Fornece proteção sem igual. Se você não se deslocar em seu turno, a RD que ela fornece aumenta para 10 até seu próximo turno.</p>',
      extraChanges: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }]
    }),

    magicArmor({
      name: 'Escudo Espinhoso',
      isShield: true,
      defesa: 4,
      penalidade: -2,
      espacos: 2,
      preco: 50000,
      img: `${IM}escudo-espinhoso.webp`,
      page: 340,
      description: '<p><strong>Escudo Específico (Maior)</strong> — Base: Escudo pesado defensor.</p><p>Coberto de espinhos. Você pode gastar uma ação de movimento e 2 PM para disparar um espinho em um alvo em alcance curto. O espinho acerta automaticamente e causa 1d10+2 pontos de dano de perfuração.</p>'
    }),

    magicArmor({
      name: 'Escudo do Leão',
      isShield: true,
      defesa: 4,
      penalidade: -2,
      espacos: 2,
      preco: 50000,
      img: `${IM}escudo-do-leao.webp`,
      page: 340,
      description: '<p><strong>Escudo Específico (Maior)</strong> — Base: Escudo pesado defensor.</p><p>Forjado como uma cabeça de leão rugindo. Uma vez por rodada, você pode gastar 2 PM para fazer a cabeça criar vida e morder uma criatura adjacente. A mordida acerta automaticamente e causa 2d6+2 pontos de dano de perfuração.</p>'
    }),

    magicArmor({
      name: 'Carapaça Demoníaca',
      tipo: 'pesada',
      defesa: 15,
      penalidade: -6,
      espacos: 5,
      preco: 63000,
      img: `${IM}carapaca-demoniaca.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Armadura completa macabra reforçada guardiã.</p><p>Forjada para fazer o usuário parecer um demônio, com elmo em forma de cabeça demoníaca com chifres. Se você for devoto de uma divindade que canaliza apenas energia negativa, seus ataques corpo a corpo causam +1d8 pontos de dano de trevas.</p>'
    }),

    magicArmor({
      name: 'Escudo do Eclipse',
      isShield: true,
      defesa: 4,
      penalidade: -2,
      espacos: 2,
      preco: 70000,
      img: `${IM}escudo-do-eclipse.webp`,
      page: 340,
      description: '<p><strong>Escudo Específico (Maior)</strong> — Base: Escudo pesado defensor.</p><p>Completamente negro, parece absorver a luz. Fornece redução de trevas 10 e causa +1d8 pontos de dano de trevas num ataque. Além disso, você pode gastar uma ação de movimento e 2 PM para lançar <em>Escuridão</em>.</p>',
      extraChanges: [{ key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '10' }]
    }),

    magicArmor({
      name: 'Escudo de Azgher',
      isShield: true,
      defesa: 6,
      penalidade: -2,
      espacos: 2,
      preco: 140000,
      img: `${IM}escudo-do-deus-sol.webp`,
      page: 340,
      description: '<p><strong>Escudo Específico (Maior)</strong> — Base: Escudo pesado guardião.</p><p>Forjado na forma de um sol estilizado. Você pode gastar uma ação padrão e 10 PM para fazê-lo emitir uma luz brilhante e quente num cone com alcance curto. A luz gera os efeitos da magia <em>Visão da Verdade</em> e causa 6d6 pontos de dano de fogo em todos os seus inimigos (mortos-vivos e criaturas vulneráveis a luz solar sofrem 6d8). Você pode gastar 1 PM no início de cada turno para manter a luz.</p>'
    }),

    magicArmor({
      name: 'Armadura da Luz',
      tipo: 'pesada',
      defesa: 15,
      penalidade: -6,
      espacos: 5,
      preco: 150000,
      img: `${IM}armadura-da-luz.webp`,
      page: 340,
      description: '<p><strong>Armadura Específica (Maior)</strong> — Base: Armadura completa banhada a ouro reforçada guardiã zelosa.</p><p>Possui o símbolo de Khalmyr gravado no peitoral. Se você possuir um código de conduta (de honra, do herói...) ou for devoto de uma divindade que canaliza apenas energia positiva, recebe redução de dano igual ao seu Carisma.</p>'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. POÇÕES, ÓLEOS, GRANADAS & PERGAMINHO (Tabela 8-12, p. 341) — 39 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const pocoes = [
    pocaoEntry({
      name: 'Óleo: Abençoar Alimentos',
      preco: 30,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Abençoar Alimentos</em> ao objeto/alimento untado (ação padrão). d% Tabela 8-12: 01.</p>'
    }),
    pocaoEntry({
      name: 'Granada: Área Escorregadia',
      preco: 30,
      img: `${IM}pocao-granada.webp`,
      forma: 'granada',
      description: '<p>Arremessada em alcance curto (ação padrão), gera o efeito da magia <em>Área Escorregadia</em>. d% Tabela 8-12: 02–03.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Arma Mágica',
      preco: 30,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Arma Mágica</em> a uma arma (ação padrão). d% Tabela 8-12: 04–06.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Compreensão',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Compreensão</em> a quem beber (ação padrão). d% Tabela 8-12: 07.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Curar Ferimentos (2d8+2 PV)',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Cura 2d8+2 pontos de vida em quem beber (ação padrão), conforme a magia <em>Curar Ferimentos</em>. d% Tabela 8-12: 08–15.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Disfarce Ilusório',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Disfarce Ilusório</em> a quem beber (ação padrão). d% Tabela 8-12: 16–18.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Escuridão',
      preco: 30,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Escuridão</em> a um objeto (ação padrão). d% Tabela 8-12: 19–20.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Luz',
      preco: 30,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Luz</em> a um objeto (ação padrão). d% Tabela 8-12: 21–22.</p>'
    }),
    pocaoEntry({
      name: 'Granada: Névoa',
      preco: 30,
      img: `${IM}pocao-granada.webp`,
      forma: 'granada',
      description: '<p>Arremessada em alcance curto (ação padrão), gera o efeito da magia <em>Névoa</em>. d% Tabela 8-12: 23–24.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Primor Atlético',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Primor Atlético</em> a quem beber (ação padrão). d% Tabela 8-12: 25–26.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Proteção Divina',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Proteção Divina</em> a quem beber (ação padrão). d% Tabela 8-12: 27–28.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Resistência a Energia',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Resistência a Energia</em> a quem beber (ação padrão). d% Tabela 8-12: 29–30.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Sono',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Sono</em> a quem beber (ação padrão). d% Tabela 8-12: 31–32.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Suporte Ambiental',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Suporte Ambiental</em> a quem beber (ação padrão). d% Tabela 8-12: 33.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Tranca Arcana',
      preco: 30,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Tranca Arcana</em> a uma porta, baú ou objeto fechável (ação padrão). d% Tabela 8-12: 34.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Visão Mística',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Visão Mística</em> a quem beber (ação padrão). d% Tabela 8-12: 35.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Vitalidade Fantasma',
      preco: 30,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Vitalidade Fantasma</em> a quem beber (ação padrão). d% Tabela 8-12: 36.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Escudo da Fé (Cena)',
      preco: 120,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Escudo da Fé</em> com aprimoramento para duração cena (ação padrão). d% Tabela 8-12: 37–38.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Alterar Tamanho',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Alterar Tamanho</em> a quem beber (ação padrão). d% Tabela 8-12: 39–40.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Aparência Perfeita',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Aparência Perfeita</em> a quem beber (ação padrão). d% Tabela 8-12: 41–42.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Armamento da Natureza',
      preco: 270,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Armamento da Natureza</em> a uma arma ou item natural (ação padrão). d% Tabela 8-12: 43.</p>'
    }),
    pocaoEntry({
      name: 'Granada: Bola de Fogo',
      preco: 270,
      img: `${IM}pocao-granada.webp`,
      forma: 'granada',
      description: '<p>Arremessada em alcance curto (ação padrão), gera o efeito da magia <em>Bola de Fogo</em>. d% Tabela 8-12: 44–49.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Camuflagem Ilusória',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Camuflagem Ilusória</em> a quem beber (ação padrão). d% Tabela 8-12: 50–51.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Concentração de Combate (Cena)',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Concentração de Combate</em> com aprimoramento para duração cena (ação padrão). d% Tabela 8-12: 52–53.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Curar Ferimentos (4d8+4 PV)',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Cura 4d8+4 pontos de vida em quem beber (ação padrão), conforme a magia <em>Curar Ferimentos</em> aprimorada. d% Tabela 8-12: 54–62.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Físico Divino',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Físico Divino</em> a quem beber (ação padrão). d% Tabela 8-12: 63–66.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Mente Divina',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Mente Divina</em> a quem beber (ação padrão). d% Tabela 8-12: 67–68.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Metamorfose',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Metamorfose</em> a quem beber (ação padrão). d% Tabela 8-12: 69–70.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Purificação',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Purificação</em> a quem beber (ação padrão). d% Tabela 8-12: 71–75.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Velocidade',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Velocidade</em> a quem beber (ação padrão). d% Tabela 8-12: 76–77.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Vestimenta da Fé',
      preco: 270,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Vestimenta da Fé</em> a uma armadura ou escudo (ação padrão). d% Tabela 8-12: 78–79.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Voz Divina',
      preco: 270,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Voz Divina</em> a quem beber (ação padrão). d% Tabela 8-12: 80.</p>'
    }),
    pocaoEntry({
      name: 'Óleo: Arma Mágica (+3)',
      preco: 750,
      img: `${IM}pocao-oleo.webp`,
      forma: 'óleo',
      description: '<p>Aplica o efeito da magia <em>Arma Mágica</em> com aprimoramento para bônus +3 (ação padrão). d% Tabela 8-12: 81–82.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Curar Ferimentos (7d8+7 PV)',
      preco: 1080,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Cura 7d8+7 pontos de vida em quem beber (ação padrão), conforme a magia <em>Curar Ferimentos</em> aprimorada. d% Tabela 8-12: 83–88.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Físico Divino (Três Atributos)',
      preco: 1080,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Físico Divino</em> com aprimoramento para afetar três atributos (ação padrão). d% Tabela 8-12: 89.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Invisibilidade (Cena)',
      preco: 1080,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Concede o efeito da magia <em>Invisibilidade</em> com aprimoramento para duração cena (ação padrão). d% Tabela 8-12: 90–92.</p>'
    }),
    pocaoEntry({
      name: 'Granada: Bola de Fogo (10d6)',
      preco: 1470,
      img: `${IM}pocao-granada.webp`,
      forma: 'granada',
      description: '<p>Arremessada em alcance curto (ação padrão), gera o efeito da magia <em>Bola de Fogo</em> aprimorada para 10d6 de dano. d% Tabela 8-12: 93–96.</p>'
    }),
    pocaoEntry({
      name: 'Poção: Curar Ferimentos (11d8+11 PV)',
      preco: 3000,
      img: `${IM}pocao.webp`,
      forma: 'poção',
      description: '<p>Cura 11d8+11 pontos de vida em quem beber (ação padrão), conforme a magia <em>Curar Ferimentos</em> aprimorada. d% Tabela 8-12: 97–100.</p>'
    }),
    pocaoEntry({
      name: 'Pergaminho Mágico',
      preco: 30,
      img: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
      forma: 'pergaminho',
      description: '<p>Um pergaminho mágico pode conter qualquer magia (preço: T$ 30 × custo em PM da magia ao quadrado; fabricação exige CD 20 + custo em PM). Para ativá-lo, leia-o em voz alta (ação padrão ou o tempo de execução da magia, o que for maior). Você deve conhecer a magia escrita ou passar em um teste de Misticismo (CD 20 + custo em PM da magia). Caso conheça a magia, pode aplicar aprimoramentos pagando apenas o custo deles em PM. Após ativado, o pergaminho se desfaz em cinzas.</p>'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. ACESSÓRIOS MENORES (Tabela 8-13, pp. 342–345) — 21 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const acessoriosMenores = [
    acessorio({
      name: 'Anel do Sustento',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Você não precisa comer ou beber e precisa dormir apenas duas horas por noite para descansar. Os efeitos do anel só se ativam após uma semana de uso.</p>'
    }),
    acessorio({
      name: 'Bainha Mágica',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}bainha-magica.webp`,
      page: 342,
      description: '<p>Esta bainha de couro curtido e prata muda de tamanho para acomodar qualquer arma corpo a corpo. Você pode lançar <em>Arma Mágica</em> em qualquer arma na bainha sem pagar seu custo em PM.</p>'
    }),
    acessorio({
      name: 'Corda da Escalada',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}corda-da-escalada.webp`,
      page: 343,
      description: '<p>Esta corda de 15m é bastante fina, mas suporta até seis criaturas Médias (ou 120 espaços). Com um comando (ação de movimento), move-se em qualquer direção (inclusive para cima) a 3m por rodada, fixando-se firmemente onde você quiser. Pode desamarrar-se e retornar da mesma forma.</p>'
    }),
    acessorio({
      name: 'Ferraduras da Velocidade',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}ferraduras-da-velocidade.webp`,
      page: 344,
      description: '<p>Este conjunto de ferraduras pode ser fixado nos cascos de um cavalo (ou outro parceiro montaria, a critério do mestre) para aumentar seu deslocamento em +3m.</p>'
    }),
    acessorio({
      name: 'Garrafa da Fumaça Eterna',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}garrafa-da-fumaca-eterna.webp`,
      page: 344,
      description: '<p>Você pode abrir a tampa desta ânfora de metal para lançar a magia <em>Névoa</em> sem pagar seu custo em PM. A fumaça persiste até a garrafa ser tampada; após isso, dissipa-se no fim da cena (ou em 4 rodadas sob vento forte, ou 1 rodada sob vendaval).</p>'
    }),
    acessorio({
      name: 'Gema da Luminosidade',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}gema-da-luminosidade.webp`,
      page: 344,
      description: '<p>Este cristal tem a aparência de um longo prisma. Com um comando, emite luz equivalente a uma tocha ou então um raio brilhante que deixa uma criatura em alcance curto cega por 1d4 rodadas (Fort CD Car evita).</p>'
    }),
    acessorio({
      name: 'Manto Élfico',
      categoria: 'Menor',
      preco: 3000,
      img: `${IM}manto-elfico.webp`,
      page: 345,
      description: '<p>Indistinguível de um manto cinza comum. Quando usado com o capuz cobrindo o rosto, fornece +5 em Furtividade.</p>',
      changes: [{ key: 'system.pericias.furt.bonus', mode: 2, value: '5' }],
      effectDesc: 'Concede +5 em Furtividade quando usado com o capuz.'
    }),
    acessorio({
      name: 'Mochila de Carga',
      categoria: 'Menor',
      preco: 3000,
      espacos: 0,
      img: `${IM}mochila-carga.webp`,
      page: 345,
      description: '<p>Ligada a um espaço interdimensional, aumenta sua capacidade de carga em 10 espaços (ela própria não gasta um espaço). Se for rasgada, os objetos em seu interior são destruídos. Criaturas vivas colocadas em seu interior sobrevivem por até 10 minutos antes de ficarem sem ar.</p>',
      changes: [{ key: 'system.attributes.carga.bonus', mode: 2, value: '10' }],
      effectDesc: 'Aumenta a capacidade de carga em +10 espaços.'
    }),
    acessorio({
      name: 'Brincos da Sagacidade',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}brincos.webp`,
      page: 342,
      description: '<p>Este par de brincos de safira aguça o raciocínio. Você recebe +1 em Inteligência (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.int.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Inteligência (após um dia de uso).'
    }),
    acessorio({
      name: 'Luvas da Delicadeza',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}luvas-da-delicadeza.webp`,
      page: 344,
      description: '<p>Estas luvas de tecido fino permitem manipulação delicada. Você recebe +1 em Destreza (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Destreza (após um dia de uso).'
    }),
    acessorio({
      name: 'Manoplas da Força do Ogro',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}manoplas-da-forca-do-ogro.webp`,
      page: 344,
      description: '<p>Este par de luvas é feito de couro grosso com rebites de ferro. Você recebe +1 em Força (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Força (após um dia de uso).'
    }),
    acessorio({
      name: 'Manto da Resistência',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}manto-da-resistencia.webp`,
      page: 344,
      description: '<p>Este manto de tecido grosso e pesado protege seu usuário. Você recebe +2 em testes de resistência.</p>',
      changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em todos os testes de resistência.'
    }),
    acessorio({
      name: 'Manto do Fascínio',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}manto-do-fascinio.webp`,
      page: 344,
      description: '<p>Este manto de veludo possui bordados de ouro. Você recebe +1 em Carisma (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Carisma (após um dia de uso).'
    }),
    acessorio({
      name: 'Pingente da Sensatez',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}pingente.webp`,
      page: 345,
      description: '<p>Esta pequena pérola com uma corrente leve é usada como colar. Você recebe +1 em Sabedoria (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Sabedoria (após um dia de uso).'
    }),
    acessorio({
      name: 'Torque do Vigor',
      categoria: 'Menor',
      preco: 4500,
      img: `${IM}torque-do-vigor.webp`,
      page: 345,
      description: '<p>O acabamento deste colar ou bracelete remete a um animal poderoso, como um urso ou lobo. Você recebe +1 em Constituição (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Constituição (após um dia de uso).'
    }),
    acessorio({
      name: 'Chapéu do Disfarce',
      categoria: 'Menor',
      preco: 6000,
      img: `${IM}chapeu-do-disfarse.webp`,
      page: 343,
      description: '<p>Você pode lançar <em>Disfarce Ilusório</em> (CD Car) com o aprimoramento que inclui odores e sensações e muda o bônus em Enganação para disfarces para +20, sem pagar seu custo em PM (sem outros aprimoramentos). Como parte do disfarce, o chapéu pode mudar para elmo, faixa, tiara, gorro, touca etc.</p>'
    }),
    acessorio({
      name: 'Flauta Fantasma',
      categoria: 'Menor',
      preco: 6000,
      img: `${IM}flauta-fantasma.webp`,
      page: 344,
      description: '<p>Se for treinado em Atuação, você pode lançar <em>Esculpir Sons</em> (CD Car) sem pagar seu custo em PM.</p>'
    }),
    acessorio({
      name: 'Lanterna da Revelação',
      categoria: 'Menor',
      preco: 6000,
      img: `${IM}lanterna-da-revelacao.webp`,
      page: 344,
      description: '<p>Funciona como um lampião normal, mas sua luz revela todas as criaturas e objetos invisíveis no alcance.</p>'
    }),
    acessorio({
      name: 'Anel da Proteção',
      categoria: 'Menor',
      preco: 9000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Este anel desvia ataques contra seu usuário. Você recebe +2 na Defesa.</p>',
      changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 na Defesa.'
    }),
    acessorio({
      name: 'Anel do Escudo Mental',
      categoria: 'Menor',
      preco: 9000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Você recebe imunidade a magias de adivinhação.</p>'
    }),
    acessorio({
      name: 'Pingente da Saúde',
      categoria: 'Menor',
      preco: 9000,
      img: `${IM}pingente.webp`,
      page: 345,
      description: '<p>O usuário desta joia verde em um cordão de prata recebe imunidade a doenças e venenos. Os efeitos só se ativam após uma semana de uso.</p>'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. ACESSÓRIOS MÉDIOS (Tabela 8-14, pp. 342–345) — 22 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const acessoriosMedios = [
    acessorio({
      name: 'Anel de Telecinesia',
      categoria: 'Médio',
      preco: 10500,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Você pode lançar <em>Telecinesia</em> (CD Int). Caso já conheça a magia, o custo para lançá-la diminui em –1 PM.</p>'
    }),
    acessorio({
      name: 'Bola de Cristal',
      categoria: 'Médio',
      preco: 10500,
      img: `${IM}bola-de-cristal.webp`,
      page: 342,
      description: '<p>Esta pequena esfera revela pessoas e lugares distantes. Olhar através dela é uma ação completa e gera a magia <em>Vidência</em> (CD Sab).</p>'
    }),
    acessorio({
      name: 'Caveira Maldita',
      categoria: 'Médio',
      preco: 10500,
      img: `${IM}caveira-maldita.webp`,
      page: 343,
      description: '<p>Esta pedra esculpida em formato de crânio gera o efeito da magia <em>Profanar</em>, com o crânio como ponto de origem. Mortos-vivos e devotos de deuses que canalizam apenas energia negativa na área recebem +2 em testes e Defesa.</p>'
    }),
    acessorio({
      name: 'Botas Aladas',
      categoria: 'Médio',
      preco: 15000,
      img: `${IM}botas-aladas.webp`,
      page: 342,
      description: '<p>Você pode gastar 2 PM para fazer asas brotarem dos calcanhares e receber deslocamento de voo 12m por uma rodada. Pode gastar 1 PM no início de cada um de seus turnos para manter o efeito.</p>'
    }),
    acessorio({
      name: 'Braceletes de Bronze',
      categoria: 'Médio',
      preco: 16500,
      img: `${IM}bracelete-bronze.webp`,
      page: 342,
      description: '<p>Geram um campo de força invisível, porém tangível. Você recebe +4 na Defesa, cumulativo com outros itens mágicos, mas não com armaduras.</p>',
      changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '4' }],
      effectDesc: 'Concede +4 na Defesa (não cumulativo com armaduras).'
    }),
    acessorio({
      name: 'Anel da Energia',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Você recebe +5 PM (somente após um dia de uso).</p>'
    }),
    acessorio({
      name: 'Anel da Vitalidade',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Você recebe +10 PV (somente após um dia de uso).</p>'
    }),
    acessorio({
      name: 'Anel de Invisibilidade',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}anel-invisilidade.webp`,
      page: 342,
      description: '<p>Ao colocar este anel de prata, você fica sob efeito de <em>Invisibilidade</em>. O efeito termina se você fizer um ataque ou lançar uma magia ofensiva, mas você pode tirar e recolocar o anel (ação padrão) para reativá-lo.</p>'
    }),
    acessorio({
      name: 'Braçadeiras do Arqueiro',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}bracadeiras-do-arqueiro.webp`,
      page: 342,
      description: '<p>Você recebe +2 em rolagens de dano com armas de ataque à distância (cumulativo com outros itens).</p>',
      changes: [{ key: 'system.modificadores.dano.ad', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em rolagens de dano com armas de ataque à distância.'
    }),
    acessorio({
      name: 'Brincos de Marah',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}brincos.webp`,
      page: 343,
      description: '<p>Abençoados pela Deusa da Paz. A primeira criatura que o atacar em uma cena deve fazer um teste de Vontade (CD Car) ou perderá a ação. Se você atacar uma criatura, o efeito é cancelado por um dia. Acumula com Aparência Inofensiva (ou similar), afetando as duas primeiras criaturas que o atacarem na cena.</p>'
    }),
    acessorio({
      name: 'Faixas do Pugilista',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}faixas-do-pugilista.webp`,
      page: 344,
      description: '<p>Estas faixas surradas são amarradas nos punhos, braços ou testa. Você recebe +2 em testes de ataque e rolagens de dano com ataques desarmados (cumulativo com outros itens).</p>',
      changes: [
        { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
        { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
      ],
      effectDesc: 'Ative ao realizar ataques desarmados (+2 em testes de ataque e rolagens de dano).',
      effectDisabled: true
    }),
    acessorio({
      name: 'Manto da Aranha',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}manto-da-aranha.webp`,
      page: 344,
      description: '<p>Feito de seda negra com fios de prata bordados. Você recebe deslocamento de escalada igual ao terrestre, +5 em testes de resistência contra venenos e imunidade a teias mundanas ou mágicas. Além disso, pode lançar <em>Teia</em> (CD Des); caso já a conheça, o custo diminui em –1 PM.</p>',
      changes: [
        { key: 'system.attributes.movement.climb.base', mode: 4, value: '9' }
      ],
      effectDesc: 'Deslocamento de escalada igual ao terrestre (9m padrão). Também concede +5 contra venenos e imunidade a teias.',
      effectDisabled: false
    }),
    acessorio({
      name: 'Vassoura Voadora',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}vassoura-voadora.webp`,
      page: 345,
      description: '<p>Como um tapete voador (com um comando, fornece deslocamento de voo 12m), mas pode carregar até duas pessoas (ou 40 espaços). Se estiver em alcance longo, pode comandar seu voo.</p>'
    }),
    acessorio({
      name: 'Símbolo Abençoado',
      categoria: 'Médio',
      preco: 21000,
      img: `${IM}simbolo-abencoado.webp`,
      page: 345,
      description: '<p>Conta como um símbolo sagrado. Se você for devoto do deus, o custo de suas magias divinas diminui em –1 PM (cumulativo com Símbolo Sagrado Energizado). Apenas devotos desse deus podem fabricá-lo.</p>'
    }),
    acessorio({
      name: 'Amuleto da Robustez',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}amuleto.webp`,
      page: 342,
      description: '<p>Este disco com corrente de ouro é usado como colar. Você recebe +2 em Constituição (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em Constituição (após um dia de uso).'
    }),
    acessorio({
      name: 'Botas Velozes',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}botas-velozes.webp`,
      page: 342,
      description: '<p>Você recebe +3m em seu deslocamento e pode lançar <em>Velocidade</em> (apenas sobre você mesmo).</p>',
      changes: [{ key: 'system.attributes.movement.walk.base', mode: 2, value: '3' }],
      effectDesc: 'Concede +3m de deslocamento terrestre.'
    }),
    acessorio({
      name: 'Cinto da Força do Gigante',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}cinto-da-forca-do-gigante.webp`,
      page: 343,
      description: '<p>Este cinto largo é feito de couro com rebites de ferro. Você recebe +2 em Força (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em Força (após um dia de uso).'
    }),
    acessorio({
      name: 'Coroa Majestosa',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}coroa.webp`,
      page: 344,
      description: '<p>Esta coroa de ouro possui dezenas de pedras preciosas. Você recebe +2 em Carisma (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em Carisma (após um dia de uso).'
    }),
    acessorio({
      name: 'Estola da Serenidade',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}estola-da-serenidade.webp`,
      page: 344,
      description: '<p>Esta faixa de pano com inscrições mágicas é usada sobre a nuca. Você recebe +2 em Sabedoria (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em Sabedoria (após um dia de uso).'
    }),
    acessorio({
      name: 'Manto do Morcego',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}manto-do-morcego.webp`,
      page: 344,
      description: '<p>Fornece +5 em Furtividade e permite ficar pendurado de ponta-cabeça no teto. À noite ou em ambientes escuros, você pode gastar uma ação padrão para se transformar em um morcego (tamanho Minúsculo, deslocamento de voo 12m, mordida 1d4 perfuração; demais regras como Forma Selvagem do druida).</p>',
      changes: [{ key: 'system.pericias.furt.bonus', mode: 2, value: '5' }],
      effectDesc: 'Concede +5 em Furtividade.'
    }),
    acessorio({
      name: 'Pulseiras da Celeridade',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}pulseiras-da-celeridade.webp`,
      page: 345,
      description: '<p>Esta pulseira de platina aguça todos os seus movimentos. Você recebe +2 em Destreza (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em Destreza (após um dia de uso).'
    }),
    acessorio({
      name: 'Tiara da Sapiência',
      categoria: 'Médio',
      preco: 25500,
      img: `${IM}tiara.webp`,
      page: 345,
      description: '<p>Esta tiara delicada possui uma gema que descansa sobre a testa. Você recebe +2 em Inteligência (somente após um dia de uso).</p>',
      changes: [{ key: 'system.atributos.int.bonus', mode: 2, value: '2' }],
      effectDesc: 'Concede +2 em Inteligência (após um dia de uso).'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. ACESSÓRIOS MAIORES (Tabela 8-15, pp. 342–345) — 22 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const acessoriosMaiores = [
    acessorio({
      name: 'Elmo do Teletransporte',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}elmo-teletransporte.webp`,
      page: 344,
      description: '<p>Você pode lançar <em>Salto Dimensional</em> e <em>Teletransporte</em>, mas apenas em você mesmo. Caso já conheça as magias, o custo para lançá-las diminui em –1 PM.</p>'
    }),
    acessorio({
      name: 'Gema da Telepatia',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}gema-da-telepatia.webp`,
      page: 344,
      description: '<p>Você pode lançar <em>Compreensão</em> e <em>Enfeitiçar</em> (CD Car) sem pagar seu custo em PM.</p>'
    }),
    acessorio({
      name: 'Gema Elemental',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}gema-elemental.webp`,
      page: 344,
      description: '<p>Você pode lançar <em>Conjurar Elemental</em> sem pagar seu custo em PM.</p>'
    }),
    acessorio({
      name: 'Manual da Saúde Corporal',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}manual-da-saude-corporal.webp`,
      page: 345,
      description: '<p>Ler este tomo volumoso leva uma semana e aumenta sua Constituição em +1 permanentemente (cada atributo só pode ser aumentado uma vez com um Manual). Após a leitura, a magia desaparece e o livro torna-se mundano.</p>'
    }),
    acessorio({
      name: 'Manual do Bom Exercício',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}manual-do-bom-exercicio.webp`,
      page: 345,
      description: '<p>Ler este tomo volumoso leva uma semana e aumenta sua Força em +1 permanentemente (cada atributo só pode ser aumentado uma vez com um Manual). Após a leitura, a magia desaparece e o livro torna-se mundano.</p>'
    }),
    acessorio({
      name: 'Manual dos Movimentos Precisos',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}manual-dos-movimentos-precisos.webp`,
      page: 345,
      description: '<p>Ler este tomo volumoso leva uma semana e aumenta sua Destreza em +1 permanentemente (cada atributo só pode ser aumentado uma vez com um Manual). Após a leitura, a magia desaparece e o livro torna-se mundano.</p>'
    }),
    acessorio({
      name: 'Medalhão de Lena',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}medalhao-deusa-da-vida.webp`,
      page: 345,
      description: '<p>Quando você é reduzido a 0 ou menos PV, esta joia emite uma explosão de energia positiva que cura 100 PV (antes que você caia). Este poder só se ativa uma vez por dia.</p>'
    }),
    acessorio({
      name: 'Tomo da Compreensão',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}tomo-da-compreensao.webp`,
      page: 345,
      description: '<p>Funciona como um <em>Manual do Bom Exercício</em>, mas após uma semana de leitura aumenta sua Sabedoria em +1 permanentemente (cada atributo só pode ser aumentado uma vez).</p>'
    }),
    acessorio({
      name: 'Tomo da Liderança e Influência',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}tomo-da-lideranca-influencia.webp`,
      page: 345,
      description: '<p>Funciona como um <em>Manual do Bom Exercício</em>, mas após uma semana de leitura aumenta seu Carisma em +1 permanentemente (cada atributo só pode ser aumentado uma vez).</p>'
    }),
    acessorio({
      name: 'Tomo dos Grandes Pensamentos',
      categoria: 'Maior',
      preco: 30000,
      img: `${IM}tomo-dos-grandes-pensamentos.webp`,
      page: 345,
      description: '<p>Funciona como um <em>Manual do Bom Exercício</em>, mas após uma semana de leitura aumenta sua Inteligência em +1 permanentemente (cada atributo só pode ser aumentado uma vez).</p>'
    }),
    acessorio({
      name: 'Anel Refletor',
      categoria: 'Maior',
      preco: 51000,
      img: `${IM}anel-refletor.webp`,
      page: 342,
      description: '<p>Este aro de platina é poderoso contra conjuradores. Uma vez por rodada, quando você é alvo de uma magia, pode gastar PM igual ao custo dela para refleti-la de volta ao conjurador. As características da magia (efeitos, CD...) se mantêm, mas você toma qualquer decisão exigida por ela.</p>'
    }),
    acessorio({
      name: 'Cinto do Campeão',
      categoria: 'Maior',
      preco: 51000,
      img: `${IM}cinto-do-campeao.webp`,
      page: 343,
      description: '<p>Cinturão de ouro cravejado de joias com gravuras de gladiadores e pugilistas minotauros. Você recebe +1 em Força e a habilidade Briga (p. 76; somente após um dia de uso). Caso já a possua, seu dano desarmado é calculado como se possuísse quatro níveis de lutador a mais (máximo 2d12). Caso possua o poder Torcida, seu bônus aumenta para +3.</p>',
      changes: [{ key: 'system.atributos.for.bonus', mode: 2, value: '1' }],
      effectDesc: 'Concede +1 em Força (após um dia de uso).'
    }),
    acessorio({
      name: 'Colar Guardião',
      categoria: 'Maior',
      preco: 51000,
      img: `${IM}colar-guardiao.webp`,
      page: 343,
      description: '<p>Este diamante lapidado preso em uma corrente de platina deflete ataques contra seu usuário. Você recebe +5 na Defesa.</p>',
      changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '5' }],
      effectDesc: 'Concede +5 na Defesa.'
    }),
    acessorio({
      name: 'Estatueta Animista',
      categoria: 'Maior',
      preco: 51000,
      img: `${IM}estatueta-animista.webp`,
      page: 344,
      description: '<p>Esculpida na forma de um animal. Ao ser atirada no chão com a palavra de comando, transforma-se no animal correspondente, fornecendo os benefícios de um parceiro veterano até o fim da cena: raposa (ajudante; perícias definidas na fabricação), onça (assassino), águia (atirador), lobo (combatente), leão (fortão) ou urso (guardião).</p>'
    }),
    acessorio({
      name: 'Anel da Liberdade',
      categoria: 'Maior',
      preco: 60000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Forjado em ouro, este anel é uma relíquia da Igreja de Valkaria. Você fica permanentemente sob efeito de <em>Libertação</em>.</p>'
    }),
    acessorio({
      name: 'Tapete Voador',
      categoria: 'Maior',
      preco: 60000,
      img: `${IM}tapete-voador.webp`,
      page: 345,
      description: '<p>Com um comando, este tapete de 3m × 3m flutua, fornecendo deslocamento de voo 12m. Pode carregar seis criaturas Médias (ou 120 espaços). Se você estiver em alcance longo, pode comandar o voo dele.</p>'
    }),
    acessorio({
      name: 'Braceletes de Ouro',
      categoria: 'Maior',
      preco: 64500,
      img: `${IM}bracelete-ouro.webp`,
      page: 342,
      description: '<p>Como <em>braceletes de bronze</em>, mas fornece +8 na Defesa (cumulativo com outros itens mágicos, mas não com armaduras nem com braceletes de bronze).</p>',
      changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '8' }],
      effectDesc: 'Concede +8 na Defesa (não cumulativo com armaduras nem braceletes de bronze).'
    }),
    acessorio({
      name: 'Espelho da Oposição',
      categoria: 'Maior',
      preco: 75000,
      img: `${IM}espelho-da-oposicao.webp`,
      page: 344,
      description: '<p>Mede cerca de 1m × 1,5m e pode ser fixado em qualquer superfície e ativado/desativado com um comando. Quando uma criatura observa seu reflexo, o espelho cria uma cópia exata (mesmas habilidades e equipamento) que ataca a original. Quando uma das duas é derrotada, a duplicata e seus itens desaparecem.</p>'
    }),
    acessorio({
      name: 'Robe do Arquimago',
      categoria: 'Maior',
      preco: 90000,
      img: `${IM}robe-do-arquimago.webp`,
      page: 345,
      description: '<p>Se você for um conjurador arcano, recebe um bônus na Defesa igual a 5 + o círculo de magia mais alto que puder lançar e um bônus em testes de resistência igual à metade do bônus na Defesa (ex.: um arcanista de 9º nível, capaz de lançar 3º círculo, recebe +8 na Defesa e +4 em resistências).</p>',
      changes: [
        { key: 'system.attributes.defesa.bonus', mode: 2, value: '8' },
        { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '4' }
      ],
      effectDesc: 'Base exemplo para conjurador arcano de 3º círculo (+8 na Defesa e +4 em resistências). Ajuste para 5 + seu maior círculo arcano.',
      effectDisabled: true
    }),
    acessorio({
      name: 'Orbe das Tempestades',
      categoria: 'Maior',
      preco: 97500,
      img: `${IM}orbe-da-tempestade.webp`,
      page: 345,
      description: '<p>Esfera de vidro com 20cm de diâmetro contendo fumaça e raios. Você pode lançar <em>Controlar o Clima</em> e <em>Fúria do Panteão</em> (CD Sab); caso já as conheça, o custo diminui em –1 PM. Além disso, você e todos os aliados adjacentes ficam sob efeito de <em>Suporte Ambiental</em>.</p>'
    }),
    acessorio({
      name: 'Anel da Regeneração',
      categoria: 'Maior',
      preco: 150000,
      img: `${IM}anel.webp`,
      page: 342,
      description: '<p>Você recebe Cura Acelerada 5 (somente após um dia de uso).</p>'
    }),
    acessorio({
      name: 'Espelho do Aprisionamento',
      categoria: 'Maior',
      preco: 150000,
      img: `${IM}espelho-do-aprisionamento.webp`,
      page: 344,
      description: '<p>Espelho de cristal com 1,5m de altura e moldura de metal, ativado/desativado com um comando. Qualquer criatura em alcance curto que enxergue seu reflexo deve passar em um teste de Reflexos (CD Int) ou será transportada para um espaço extradimensional dentro do espelho (construtos, mortos-vivos e objetos são imunes). Com um comando, pode-se conversar com a criatura ou libertá-la; se o espelho for quebrado, todas as criaturas presas são libertadas.</p>'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. ARTEFATOS (pp. 346–349) — 5 artefatos únicos
  // ═══════════════════════════════════════════════════════════════════════════
  const artefatos = [
    artefato({
      name: 'A Espada-Deus',
      img: `${EQ}espada-longa.webp`,
      page: 346,
      espacos: 1,
      description: '<p>A melhor arma já forjada por Rhond, o Deus Menor das Armas — uma espada longa de aparência simples, mas ela própria cultuada como divindade.</p><p><strong>Estatísticas:</strong> Espada longa <em>atroz, precisa, pungente, ameaçadora, magnífica e veloz</em>, com dano básico de <strong>2d12</strong>. Seu fio corta em todos os Planos simultaneamente: ignora redução de dano e seus acertos críticos afetam até mesmo criaturas imunes a acertos críticos. A Espada-Deus é <strong>indestrutível</strong>.</p><p><strong>Restrição:</strong> Quando há chance de combate, vibra na mão ou na bainha. Apenas personagens com pelo menos 15 níveis em classes com Luta como perícia inicial podem usá-la; os demais erram todos os ataques e sequer conseguem removê-la de onde aguarda seu próximo portador digno.</p>'
    }),

    artefato({
      name: 'A Joia da Alma',
      img: `${GE}gemas-preciosas.webp`,
      page: 346,
      espacos: 0.5,
      description: '<p>Gema indestrutível e semitransparente, lapidada com vinte faces iguais — um resíduo primordial anterior ao nascimento dos deuses.</p><p><strong>Poderes:</strong> Qualquer um que toque a Joia recupera instantaneamente todas as memórias de sua vida enquanto a segurar. Portar a Joia fornece <strong>+3 em Inteligência</strong> (somente após um dia de uso). Para magos, o custo para lançar magias arcanas diminui para <strong>0 PM</strong> (custos de aprimoramentos ainda precisam ser pagos).</p><p><strong>Risco:</strong> Empunhar a Joia exige um teste de Vontade (CD 25). Falha deixa atordoado por 1 rodada e faz largá-la. O teste deve ser repetido no início de cada dia, com CD aumentando cumulativamente em +1 por dia: 1ª falha fica frustrado; 2ª falha fica esmorecido; 3ª falha perde a sanidade (torna-se NPC sob controle do mestre).</p>',
      changes: [{ key: 'system.atributos.int.bonus', mode: 2, value: '3' }],
      effectDesc: 'Concede +3 em Inteligência (somente após um dia de uso). Atenção ao teste diário de Vontade.'
    }),

    artefato({
      name: 'O Baralho do Caos',
      img: `${GE}item-estrangeiro.webp`,
      page: 347,
      espacos: 0.5,
      description: '<p>Parece um baralho comum, com cartas gastas. Fornece <strong>+10 em testes de Jogatina</strong> — mas, caso o usuário abuse da sorte (a critério do mestre), o bônus se transforma em uma penalidade de <strong>–10</strong>.</p><p><strong>Apostar Tudo:</strong> Quando um personagem diz <em>"Eu aposto tudo"</em> e saca de 1 a 4 cartas, o artefato revela 22 cartas mágicas. Role 1d% para cada carta (rerrole duplicatas). Treinados em Jogatina podem testar (CD 30) uma vez para ignorar uma carta e sacar outra. Após o uso, o Baralho desaparece para surgir em outra mesa de jogo em Arton.</p>' +
        '<table><thead><tr><th>d%</th><th>Carta</th><th>Efeito</th></tr></thead><tbody>' +
        '<tr><td>01–05</td><td>Abismo</td><td>Redução 10 a um tipo de dano aleatório.</td></tr>' +
        '<tr><td>06–09</td><td>Amigo</td><td>Um parceiro racional o trairá em até um ano.</td></tr>' +
        '<tr><td>10–14</td><td>Anel</td><td>+5 pontos de mana permanentemente.</td></tr>' +
        '<tr><td>15–19</td><td>Árvore</td><td>+10 pontos de vida permanentemente.</td></tr>' +
        '<tr><td>20–24</td><td>Coração</td><td>+1 em um atributo à sua escolha permanentemente.</td></tr>' +
        '<tr><td>25–28</td><td>Crânio</td><td>Cópia sombria idêntica o ataca (imune a outros atacantes).</td></tr>' +
        '<tr><td>29–33</td><td>Donzela</td><td>Monstro de ND igual ao seu nível –1; vencê-lo sozinho sobe um nível.</td></tr>' +
        '<tr><td>34–38</td><td>Fogo</td><td>Ressuscita uma vez com PV e PM cheios se morrer.</td></tr>' +
        '<tr><td>39–43</td><td>Gema</td><td>Role 10 vezes na coluna "Maior" da Tabela 8-2: Riquezas.</td></tr>' +
        '<tr><td>44–48</td><td>Lua</td><td>Recebe 1d4 <em>Desejos</em> (cheia 4, nova 3, crescente 2, minguante 1) até o fim da cena.</td></tr>' +
        '<tr><td>49–52</td><td>Martelo</td><td>Destrói todos os itens mágicos que estiverem com você.</td></tr>' +
        '<tr><td>53–56</td><td>Noite</td><td>–1 permanente em todos os testes de resistência (ou arma mágica maior se devoto de Tenebra/morto-vivo).</td></tr>' +
        '<tr><td>57–60</td><td>Presas</td><td>Todo seu dinheiro e itens mundanos viram pó.</td></tr>' +
        '<tr><td>61–65</td><td>Servo</td><td>Espírito serve como parceiro veterano de um tipo à escolha.</td></tr>' +
        '<tr><td>66–70</td><td>Sol</td><td>Role uma arma mágica maior (ou –1 em resistências se devoto de Tenebra/morto-vivo).</td></tr>' +
        '<tr><td>71–75</td><td>Tentáculo</td><td>–1 permanente em um atributo aleatório (1d6).</td></tr>' +
        '<tr><td>76–80</td><td>Tolo</td><td>Perca 10.000 XP e saque outra carta (mínimo 0 XP).</td></tr>' +
        '<tr><td>81–85</td><td>Trono</td><td>+2 permanente em Diplomacia e um pequeno feudo (poder Título).</td></tr>' +
        '<tr><td>86–90</td><td>Vizir</td><td>Resposta verdadeira para uma pergunta em até um ano.</td></tr>' +
        '<tr><td>91–94</td><td>Nada</td><td>Anula qualquer ataque/efeito e dá imunidade total por 1 rodada (uso em até 1 ano).</td></tr>' +
        '<tr><td>95–98</td><td>Vazio</td><td>Sua alma é levada ao vazio entre os Planos; corpo fica em coma.</td></tr>' +
        '<tr><td>99–100</td><td>Curinga</td><td>Ganhe 10.000 XP ou saque mais duas cartas.</td></tr>' +
        '</tbody></table>',
      changes: [{ key: 'system.pericias.joga.bonus', mode: 2, value: '10' }],
      effectDesc: 'Concede +10 em Jogatina (torna-se –10 se abusar da sorte).',
      effectDisabled: true
    }),

    artefato({
      name: 'O Olho de Sszzaas',
      img: `${IM}cajado-do-poder.webp`,
      page: 348,
      espacos: 2,
      description: '<p>Uma gema esverdeada segura por um cajado de madeira fossilizada cujas extremidades são ligadas por uma corrente de comprimento variável. Carrega parte da consciência de Sszzaas.</p><p><strong>Poder:</strong> Permite lançar qualquer magia que o personagem conheça ou tenha ouvido falar (arcana ou divina) como habilidade mágica, sem gastar PM (aprimoramentos ainda precisam ser pagos). Cada conjuração exige um teste de Misticismo (CD 20 + custo em PM da magia, incluindo aprimoramentos).</p><p><strong>Maldição Oculta:</strong> Se o teste falhar, a magia falha ou causa um efeito imprevisível — na verdade, sempre que "falha", Sszzaas está no controle, movendo as peças conforme seu plano secreto. Reconhecer o artefato exige um teste de Conhecimento (CD 30).</p>'
    }),

    artefato({
      name: 'Os Rubis da Virtude',
      img: `${GE}gemas-preciosas.webp`,
      page: 349,
      espacos: 0.5,
      description: '<p>Vinte gemas criadas para selar o pacto primordial entre os deuses do Panteão e posteriormente roubadas e escondidas por Sszzaas em Arton. Não podem ser danificadas por mortais ou deuses menores (apenas deuses maiores) e são indetectáveis por meios mágicos. Khalmyr rompeu suas ligações vitais com os deuses.</p><p><strong>Poderes (por Rubi):</strong> Cada Rubi fornece um nível de experiência em uma classe que o portador já possua (incrustar a gema exige teste de Cura CD 25; manifesta-se em um dia), além de <strong>redução de dano 2</strong> e <strong>+1 em testes de resistência</strong> (cumulativos com outros efeitos, incluindo outros rubis). Conjuradores que lancem magias de adivinhação contra o portador devem passar em Misticismo (CD 30 + quantidade de rubis) ou a magia falha.</p>',
      changes: [
        { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' },
        { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
      ],
      effectDesc: 'Por Rubi incrustado: RD 2 e +1 em todos os testes de resistência (cumulativos).'
    })
  ];

  return [
    ...armasEspecificas,
    ...armadurasEscudosEspecificos,
    ...pocoes,
    ...acessoriosMenores,
    ...acessoriosMedios,
    ...acessoriosMaiores,
    ...artefatos
  ];
}

module.exports = buildItemsMagicos;
