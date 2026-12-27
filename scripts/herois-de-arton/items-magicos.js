#!/usr/bin/env node
/**
 * Itens Mágicos, Regras de Itens Inteligentes/Amaldiçoados & Artefatos — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA), Capítulo 3 (PDF pp. 258–279; livro pp. 256–277).
 *
 * Categorias exportadas:
 *   - Armas Específicas (Tabela 3-9, livro p. 257 / PDF p. 259) — 17 itens
 *   - Armaduras & Escudos Específicos (Tabela 3-10, livro p. 259 / PDF p. 261) — 10 itens (5 armaduras + 5 escudos)
 *   - Esotéricos Específicos (Tabela 3-11, livro p. 262 / PDF p. 264) — 4 itens
 *   - Acessórios Específicos (Tabela 3-12, livro p. 265 / PDF p. 267) — 64 itens
 *   - Itens Inteligentes (livro pp. 269–270 / PDF pp. 271–272) — 4 referências (regras + Tabelas 3-13, 3-14, 3-15)
 *   - Itens Amaldiçoados (livro pp. 271–273 / PDF pp. 273–275) — 32 maldições (15 armas + 17 proteções/acessórios)
 *   - Artefatos (livro pp. 274–277 / PDF pp. 276–279) — 8 artefatos únicos
 *
 * Convenções v3.2.1:
 *   - page = pdfPage - 2 (página do livro)
 *   - ActiveEffects usam apenas chaves oficiais do tormenta20 1.5.015 (Gate D9)
 *   - chatFlavor: '' em todos os itens
 *   - Ícones verificados via safeIcon() em helpers.js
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
const MG = 'systems/tormenta20/icons/magias/';
const PE = 'systems/tormenta20/icons/poderes/classes/especialistas/';
const SVG = 'systems/tormenta20/icons/svg/';

function fmtPreco(preco) {
  return Number(preco || 0).toLocaleString('pt-BR');
}

function passiveEffect(name, img, description, changes, { disabled = false } = {}) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled,
    description,
    origin: name,
    changes: changes.map((c) => ({
      key: c.key,
      mode: c.mode ?? 2,
      value: String(c.value)
    }))
  });
}

function magicWeapon(opts, {
  categoria = 'Média',
  atkBonus = 0,
  dmgBonus = 0,
  extraDice = null,
  attackSkill = null,
  tags = ['Item Mágico'],
  folderPath = ['Itens Mágicos', 'Armas Específicas'],
  effects = []
} = {}) {
  const header = opts.preco
    ? `<p><strong>Categoria:</strong> Arma Específica (${categoria}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(opts.preco)}</p>`
    : `<p><strong>Categoria:</strong> Artefato (Único)</p>`;
  const entry = makeWeaponEntry({
    ...opts,
    description: `${header}${opts.description}`,
    effects: [...(opts.effects || []), ...effects]
  });
  const rolls = entry.item.system.rolls || [];
  const atk = rolls.find((r) => r.type === 'ataque');
  const dmg = rolls.find((r) => r.type === 'dano');
  if (atk) {
    if (attackSkill) atk.parts[1] = [attackSkill, '', ''];
    if (atkBonus) atk.parts[2] = [String(atkBonus), '', ''];
  }
  if (dmg) {
    if (dmgBonus) dmg.parts.push([String(dmgBonus), '', '']);
    if (extraDice) dmg.parts.push([extraDice.formula, extraDice.tipo, '']);
  }
  entry.item.system.tags = tags;
  entry.item.system.chatFlavor = '';
  entry.folderPath = folderPath;
  return entry;
}

function magicArmor(opts, {
  categoria = 'Média',
  maxAtr = null,
  tags = ['Item Mágico'],
  folderPath = ['Itens Mágicos', 'Armaduras & Escudos'],
  extraEffects = []
} = {}) {
  const kindLabel = opts.isShield ? 'Escudo Específico' : 'Armadura Específica';
  const header = opts.preco
    ? `<p><strong>Categoria:</strong> ${kindLabel} (${categoria}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(opts.preco)}</p>`
    : `<p><strong>Categoria:</strong> Artefato (Único)</p>`;
  const entry = makeArmorEntry({
    ...opts,
    description: `${header}${opts.description}`,
    extraEffects: [...(opts.extraEffects || []), ...extraEffects]
  });
  if (maxAtr !== null && entry.item.system?.armadura) {
    entry.item.system.armadura.maxAtr = maxAtr;
  }
  entry.item.system.tags = tags;
  entry.item.system.chatFlavor = '';
  entry.folderPath = folderPath;
  return entry;
}

function esotericoEspecifico({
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
  const fullDesc = `<p><strong>Categoria:</strong> Esotérico Específico (${categoria}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(preco)} &nbsp;|&nbsp; <strong>Espaços:</strong> ${espacos}</p>${description}`;
  const effects = changes.length
    ? [passiveEffect(name, img, effectDesc || description.replace(/<[^>]+>/g, ''), changes, { disabled: effectDisabled })]
    : [];
  return makeGearEntry({
    name,
    type: 'equipamento',
    tipo: 'esoterico',
    preco,
    espacos,
    img,
    description: fullDesc,
    page,
    tags: ['Item Mágico', 'Esotérico'],
    effects,
    folderPath: ['Itens Mágicos', 'Esotéricos']
  });
}

function acessorioEspecifico({
  name,
  categoria,
  preco,
  espacos = 1,
  type = 'equipamento',
  tipo = 'vestuario',
  img,
  page,
  description,
  changes = [],
  effectDesc = '',
  effectDisabled = false,
  tags = ['Item Mágico', 'Acessório']
}) {
  const fullDesc = `<p><strong>Categoria:</strong> Acessório Específico (${categoria}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(preco)} &nbsp;|&nbsp; <strong>Espaços:</strong> ${espacos}</p>${description}`;
  const effects = changes.length
    ? [passiveEffect(name, img, effectDesc || description.replace(/<[^>]+>/g, ''), changes, { disabled: effectDisabled })]
    : [];
  return makeGearEntry({
    name,
    type,
    tipo,
    preco,
    espacos,
    img,
    description: fullDesc,
    page,
    tags,
    effects,
    folderPath: ['Itens Mágicos', 'Acessórios']
  });
}

function inteligenteRef({ name, img, page, description }) {
  return makeGearEntry({
    name,
    type: 'tesouro',
    tipo: 'geral',
    preco: 0,
    espacos: 0,
    img,
    description: `<p><strong>Categoria:</strong> Referência — Itens Mágicos Inteligentes</p>${description}`,
    page,
    tags: ['Item Mágico', 'Item Inteligente'],
    folderPath: ['Itens Mágicos', 'Inteligentes']
  });
}

function maldicaoEntry({
  name,
  scope,
  img,
  page,
  description,
  changes = [],
  effectDesc = '',
  effectDisabled = false
}) {
  const effects = changes.length
    ? [passiveEffect(name, img, effectDesc || description.replace(/<[^>]+>/g, ''), changes, { disabled: effectDisabled })]
    : [];
  return makeGearEntry({
    name,
    type: 'tesouro',
    tipo: 'geral',
    preco: 0,
    espacos: 0,
    img,
    description: `<p><strong>Categoria:</strong> Maldição (${scope})</p>${description}`,
    page,
    tags: ['Item Mágico', 'Item Amaldiçoado', scope],
    effects,
    folderPath: ['Itens Mágicos', 'Amaldiçoados']
  });
}

function buildItemsMagicos() {
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. ARMAS ESPECÍFICAS (Tabela 3-9, livro p. 257 / PDF p. 259) — 17 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const armasEspecificas = [
    magicWeapon({
      name: 'Adaga da Bruma',
      empunhadura: 'uma',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 27000,
      espacos: 1,
      img: `${EQ}adaga.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Adaga formidável.</p><p>Esta lâmina fina, que parece estar sempre envolta em névoa suave, é uma adaga formidável. Se acertar um ataque com esta arma, você pode gastar 2 PM para se tornar invisível por 1 rodada.</p>'
    }, { categoria: 'Média', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Arco das Sombras',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'simples',
      preco: 27000,
      espacos: 2,
      img: `${EQ}arco-curto.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Arco curto sombrio.</p><p>Feito de madeira negra e fosca, que dizem provir do Reino de Tenebra, este arco curto sombrio parece absorver a luz ao redor. Quando ataca com esta arma, você pode gastar 2 PM. Se fizer isso e acertar o ataque, o alvo fica cego por 1 rodada (Fort CD Des evita).</p><p><strong>Encanto Sombria:</strong> Você recebe +2 em Furtividade enquanto empunha esta arma e pode lançar <em>Escuridão</em> (ou reduz seu custo em –1 PM).</p>',
      effects: [passiveEffect(
        'Arco das Sombras (Sombrio)',
        `${EQ}arco-curto.webp`,
        'Encanto Sombria: +2 em Furtividade enquanto empunha esta arma.',
        [{ key: 'system.pericias.furt.outros', value: '2' }]
      )]
    }, { categoria: 'Média', attackSkill: 'pont' }),

    magicWeapon({
      name: 'Arco do Crepúsculo',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'marcial',
      preco: 22500,
      espacos: 2,
      img: `${EQ}arco-longo.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Arco longo formidável.</p><p>Um arco longo formidável que muda de cor conforme o sol se põe. Quando ataca com esta arma, você pode gastar 1 PM. Se fizer isso e acertar o ataque, o alvo fica ofuscado por 1d4 rodadas.</p>'
    }, { categoria: 'Média', atkBonus: 2, dmgBonus: 2, attackSkill: 'pont' }),

    magicWeapon({
      name: 'Azagaia Fantasma',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'arremesso',
      proficiencia: 'simples',
      preco: 30000,
      espacos: 1,
      img: `${EQ}azagaia.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Azagaia caçadora.</p><p>Esta azagaia caçadora é feita de um material transparente como cristal. Quando a arremessa, você pode gastar 1 PM para que ela ignore a RD do alvo. Ela volta para você no fim do turno.</p>'
    }, { categoria: 'Maior', attackSkill: 'pont' }),

    magicWeapon({
      name: 'Besta Estelar',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'simples',
      preco: 30000,
      espacos: 1,
      img: `${IM}besta-explosiva.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Besta leve cravejada de gemas formidável.</p><p>Incrustada com gemas que brilham como estrelas, esta é uma besta leve cravejada de gemas formidável. Você pode gastar 3 PM para disparar um projétil mágico que não causa dano, mas emite luzes coloridas, deixando inimigos em um raio de 9m do ponto de impacto fascinados por 1d4 rodadas (Von CD Des evita).</p><p><strong>Melhoria Cravejada de Gemas:</strong> +2 em Enganação.</p>',
      effects: [passiveEffect(
        'Besta Estelar (Cravejada de Gemas)',
        `${IM}besta-explosiva.webp`,
        '+2 em Enganação (melhoria cravejada de gemas).',
        [{ key: 'system.pericias.enga.outros', value: '2' }]
      )]
    }, { categoria: 'Maior', atkBonus: 2, dmgBonus: 2, attackSkill: 'pont' }),

    magicWeapon({
      name: 'Clava de Lava',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 45000,
      espacos: 1,
      img: `${EQ}clava.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Clava maciça flamejante formidável.</p><p>Esta clava de madeira escura apresenta fendas que emitem calor e luz alaranjada. É uma clava maciça flamejante formidável; quando acerta um ataque com ela, você pode gastar 1 PM para aumentar o dano de fogo para +3d6.</p>'
    }, {
      categoria: 'Maior',
      atkBonus: 2,
      dmgBonus: 2,
      extraDice: { formula: '1d6', tipo: 'fogo' },
      effects: [
        passiveEffect(
          'Clava de Lava (+2d6 fogo extra — total +3d6, 1 PM)',
          `${EQ}clava.webp`,
          'Ative ao gastar 1 PM ao acertar um ataque (soma +2d6 ao +1d6 base de flamejante, totalizando +3d6 de fogo).',
          [{ key: 'system.modificadores.dano.cac', value: '2d6' }],
          { disabled: true }
        )
      ]
    }),

    magicWeapon({
      name: 'Espada da Tempestade',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 45000,
      espacos: 1,
      img: `${IM}espada-baronial.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Espada longa precisa formidável trovejante.</p><p>Esta espada longa precisa formidável trovejante possui uma lâmina azulada, gravada com runas que brilham raivosas durante tempestades. Quando faz um acerto crítico, você pode gastar 2 PM para estender o efeito de atordoamento do encanto trovejante a todas as criaturas a sua escolha em alcance curto.</p>'
    }, { categoria: 'Maior', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Espada do Guardião',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 54000,
      espacos: 1,
      img: `${EQ}espada-longa.webp`,
      page: 257,
      description: '<p><strong>Base:</strong> Espada longa defensora formidável.</p><p>Uma espada longa defensora formidável com um cabo robusto e inscrições rúnicas protetoras. Uma vez por rodada, você pode gastar 3 PM para criar uma barreira que fornece RD 10 a você e todos os aliados em um raio de 6m por 1 rodada.</p>',
      effects: [
        passiveEffect(
          'Espada do Guardião (Defensora)',
          `${EQ}espada-longa.webp`,
          'Encanto Defensora: +2 na Defesa.',
          [{ key: 'system.attributes.defesa.outros', value: '2' }]
        ),
        passiveEffect(
          'Espada do Guardião (Barreira: RD 10 — 3 PM, 1 rodada)',
          `${EQ}espada-longa.webp`,
          'Gaste 3 PM para fornecer RD 10 a você e aliados em raio de 6m por 1 rodada.',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '10' }],
          { disabled: true }
        )
      ]
    }, { categoria: 'Maior', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Espada Solar',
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
      page: 257,
      description: '<p><strong>Base:</strong> Espada bastarda magnífica.</p><p>Esta espada bastarda magnífica emite uma luz dourada que aquece o entorno. Você pode gastar 3 PM para fazer a espada emitir um clarão que cega todos os inimigos em alcance curto por 1 rodada (Ref CD For ou Des evita).</p>'
    }, { categoria: 'Maior', atkBonus: 4, dmgBonus: 4 }),

    magicWeapon({
      name: 'Florete do Vendaval',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 17,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 27000,
      espacos: 0.5,
      img: `${IM}florete-fugaz.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Florete leve formidável de mitral.</p><p>Um florete leve formidável de mitral, ornamentado com penas e linhas suaves. Você pode gastar 3 PM para ganhar deslocamento de voo 12m por 2 rodadas. Durante esse tempo, você recebe +5 na Defesa contra ataques à distância.</p>',
      effects: [
        passiveEffect(
          'Florete do Vendaval (Voo 12m — 3 PM, 2 rodadas)',
          `${IM}florete-fugaz.webp`,
          'Gaste 3 PM para ganhar deslocamento de voo 12m por 2 rodadas.',
          [{ key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }],
          { disabled: true }
        ),
        passiveEffect(
          'Florete do Vendaval (+5 Defesa vs. ataques à distância em voo)',
          `${IM}florete-fugaz.webp`,
          'Durante o voo, recebe +5 na Defesa contra ataques à distância.',
          [{ key: 'system.attributes.defesa.outros', value: '5' }],
          { disabled: true }
        )
      ]
    }, { categoria: 'Média', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Lança da Fênix',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 100000,
      espacos: 1,
      img: `${IM}lanca-animalesca.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Lança flamejante magnífica.</p><p>Esta lança flamejante magnífica tem a ponta forjada no formato de uma chama. Sempre que reduz um inimigo a 0 PV, você recupera 10 PV. Além disso, uma vez por cena, caso você seja reduzido a 0 PV, pode gastar 5 PM para renascer como uma fênix. Se fizer isso, você é reerguido com metade de seus PV totais e gera uma explosão que causa 10d6 pontos de dano de fogo em todas as demais criaturas em um raio de 9m.</p>'
    }, { categoria: 'Maior', atkBonus: 4, dmgBonus: 4, extraDice: { formula: '1d6', tipo: 'fogo' } }),

    magicWeapon({
      name: 'Machado da Natureza',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 22500,
      espacos: 1,
      img: `${IM}machado-silvestre.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Machado de batalha preciso formidável.</p><p>Este machado de batalha preciso formidável tem aparência rústica, coberto por musgos e vinhas. Sempre que você faz um acerto crítico com ele, recupera 1d12+1 PV.</p>'
    }, { categoria: 'Média', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Machado do Abismo',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 36000,
      espacos: 1,
      img: `${EQ}machado-de-batalha.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Machado de batalha macabro formidável.</p><p>Este machado de lâmina dupla é feito de metal negro e emite um leve brilho púrpura. É um machado de batalha macabro formidável. Você pode gastar uma ação de movimento e 3 PM para invocar uma onda de energia abissal. Quando faz isso, criaturas a sua escolha em um raio de 9m sofrem 4d8 pontos de dano de essência e ficam abaladas por 1 rodada (Vontade CD For ou Des reduz o dano à metade e evita a condição).</p><p><strong>Melhoria Macabro:</strong> +2 em Intimidação, –2 em Diplomacia.</p>',
      effects: [passiveEffect(
        'Machado do Abismo (Macabro)',
        `${EQ}machado-de-batalha.webp`,
        '+2 em Intimidação e –2 em Diplomacia (melhoria macabro).',
        [
          { key: 'system.pericias.inti.outros', value: '2' },
          { key: 'system.pericias.dipl.outros', value: '-2' }
        ]
      )]
    }, { categoria: 'Maior', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Machado do Vulcão',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 4,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 54000,
      espacos: 2,
      img: `${EQ}machado-de-guerra.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Machado de guerra maciço flamejante formidável.</p><p>Este machado de guerra maciço flamejante formidável tem textura vítrea, com magma rodopiando em seu interior. Você pode gastar uma ação de movimento e 3 PM para causar uma detonação vulcânica em um quadrado de 3m em alcance médio. Criaturas nessa área sofrem 3d10 pontos de dano de fogo e ficam em chamas (Ref CD For ou Des reduz à metade e evita a condição).</p>'
    }, { categoria: 'Maior', atkBonus: 2, dmgBonus: 2, extraDice: { formula: '1d6', tipo: 'fogo' } }),

    magicWeapon({
      name: 'Martelo da Terra',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 33000,
      espacos: 1,
      img: `${IM}martelo-de-doherimm.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Martelo de guerra cravejado de gemas formidável de adamante.</p><p>Este martelo de guerra cravejado de gemas formidável de adamante é adornado com cristais brilhantes e gravuras de montanhas. Você pode gastar uma ação de movimento e 3 PM para invocar uma rachadura no solo, que percorre uma linha de 18m. Criaturas nessa área são tragadas pela rachadura de 1,5m de profundidade (Ref CD For ou Des evita). Uma criatura tragada fica caída e vulnerável até sair da rachadura, o que requer uma ação completa.</p><p><strong>Melhoria Cravejado de Gemas:</strong> +2 em Enganação. <strong>Adamante:</strong> Dano aumentado em um passo (1d10).</p>',
      effects: [passiveEffect(
        'Martelo da Terra (Cravejado de Gemas)',
        `${IM}martelo-de-doherimm.webp`,
        '+2 em Enganação (melhoria cravejado de gemas).',
        [{ key: 'system.pericias.enga.outros', value: '2' }]
      )]
    }, { categoria: 'Maior', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Martelo do Titã',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 22500,
      espacos: 1,
      img: `${EQ}martelo-de-guerra.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Martelo de guerra formidável.</p><p>Este martelo de guerra formidável, feito de rochas negras e pesadas, tem aparência robusta. Sempre que você faz um acerto crítico com ele, pode gastar 2 PM para empurrar o alvo 6m para trás.</p>'
    }, { categoria: 'Média', atkBonus: 2, dmgBonus: 2 }),

    magicWeapon({
      name: 'Punhal das Profundezas',
      empunhadura: 'uma',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 36000,
      espacos: 1,
      img: `${IM}punhal-traicoeiro.webp`,
      page: 258,
      description: '<p><strong>Base:</strong> Adaga formidável.</p><p>Uma adaga formidável curva feita de um material escuro e úmido, com cheiro de sal. Quando ataca com este punhal, você pode gastar 1 PM para causar +3d6 pontos de dano de ácido.</p>'
    }, {
      categoria: 'Maior',
      atkBonus: 2,
      dmgBonus: 2,
      effects: [
        passiveEffect(
          'Punhal das Profundezas (+3d6 ácido, 1 PM)',
          `${IM}punhal-traicoeiro.webp`,
          'Ative ao gastar 1 PM ao atacar com este punhal (+3d6 pontos de dano de ácido).',
          [{ key: 'system.modificadores.dano.geral', value: '3d6' }],
          { disabled: true }
        )
      ]
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. ARMADURAS & ESCUDOS ESPECÍFICOS (Tabela 3-10, livro p. 259 / PDF p. 261) — 10 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const armadurasEscudosEspecificos = [
    magicArmor({
      name: 'Armadura das Sombras Profundas',
      isShield: false,
      tipo: 'pesada',
      defesa: 8,
      penalidade: 0,
      espacos: 5,
      preco: 40500,
      img: `${IM}cota-elfica.webp`,
      page: 259,
      description: '<p><strong>Base:</strong> Cota de malha sob medida defensora sombria (+6 Def, –2 PDA; sob medida –2 PDA; defensora +2 Def).</p><p>Esta cota de malha sob medida defensora sombria negra e translúcida parece feita de pura escuridão. Você recebe redução de luz 10 e pode lançar <em>Invisibilidade</em>. Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.</p><p><strong>Encanto Sombrio:</strong> +5 em Furtividade e ignora penalidade de armadura nessa perícia.</p>'
    }, {
      categoria: 'Maior',
      extraEffects: [passiveEffect(
        'Armadura das Sombras Profundas (Sombria)',
        `${IM}cota-elfica.webp`,
        '+5 em Furtividade e redução de luz 10.',
        [
          { key: 'system.pericias.furt.outros', value: '5' },
          { key: 'system.tracos.resistencias.luz.bonus', value: '10' }
        ]
      )]
    }),

    magicArmor({
      name: 'Armadura do Dragão Ancião',
      isShield: false,
      tipo: 'pesada',
      defesa: 14,
      penalidade: -5,
      espacos: 5,
      preco: 100000,
      img: `${IM}loriga-do-centuriao.webp`,
      page: 259,
      description: '<p><strong>Base:</strong> Armadura completa guardiã invulnerável (+10 Def, –5 PDA; guardiã +4 Def; invulnerável RD 5).</p><p>Esta armadura completa guardiã invulnerável feita de escamas douradas iridescentes é incrivelmente resistente. Você recebe redução de eletricidade, fogo e frio 10. Além disso, enquanto estiver com menos da metade dos seus pontos de vida, você pode emitir um rugido dracônico idêntico ao efeito de um item assustador (<em>Tormenta20</em>, p. 338).</p>'
    }, {
      categoria: 'Maior',
      extraEffects: [passiveEffect(
        'Armadura do Dragão Ancião (Resistências)',
        `${IM}loriga-do-centuriao.webp`,
        'RD 5 (invulnerável) e redução de eletricidade, fogo e frio 10.',
        [
          { key: 'system.tracos.resistencias.dano.bonus', value: '5' },
          { key: 'system.tracos.resistencias.eletricidade.bonus', value: '10' },
          { key: 'system.tracos.resistencias.fogo.bonus', value: '10' },
          { key: 'system.tracos.resistencias.frio.bonus', value: '10' }
        ]
      )]
    }),

    magicArmor({
      name: 'Armadura do Inverno Perene',
      isShield: false,
      tipo: 'pesada',
      defesa: 7,
      penalidade: -4,
      espacos: 5,
      preco: 40500,
      img: `${EQ}couraca.webp`,
      page: 259,
      description: '<p><strong>Base:</strong> Couraça defensora gélida (+5 Def, –4 PDA; defensora +2 Def; gélida redução de frio 10).</p><p>Esta couraça defensora gélida de gelo eterno é coberta por névoa gelada. Quando você usa a habilidade ativada do encanto gélido, recebe 20 PV (em vez de 10). Além disso, pode lançar <em>Área Escorregadia</em> (CD Sab) como uma ação de movimento — o efeito assume a forma de uma fina camada de gelo escorregadio. Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.</p>'
    }, {
      categoria: 'Maior',
      extraEffects: [passiveEffect(
        'Armadura do Inverno Perene (Gélida)',
        `${EQ}couraca.webp`,
        'Redução de frio 10.',
        [{ key: 'system.tracos.resistencias.frio.bonus', value: '10' }]
      )]
    }),

    magicArmor({
      name: 'Cota da Serpente Marinha',
      isShield: false,
      tipo: 'pesada',
      defesa: 10,
      penalidade: -1,
      espacos: 5,
      preco: 27000,
      img: `${EQ}cota-malha.webp`,
      page: 259,
      description: '<p><strong>Base:</strong> Cota de malha ajustada guardiã (+6 Def, –2 PDA; ajustada –1 PDA; guardiã +4 Def).</p><p>Esta cota de malha ajustada guardiã azul-esverdeada é feita com escamas de monstros marinhos. Você recebe deslocamento de natação 12m e pode lançar <em>Sopro das Uivantes</em> (CD Sab). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.</p>'
    }, {
      categoria: 'Média',
      extraEffects: [passiveEffect(
        'Cota da Serpente Marinha (Natação)',
        `${EQ}cota-malha.webp`,
        'Deslocamento de natação 12m.',
        [{ key: 'system.attributes.movement.swim.base', mode: 5, value: '12' }]
      )]
    }),

    magicArmor({
      name: 'Couraça do Guardião Celeste',
      isShield: false,
      tipo: 'pesada',
      defesa: 7,
      penalidade: -4,
      espacos: 5,
      preco: 54000,
      img: `${IM}armadura-da-luz.webp`,
      page: 259,
      description: '<p><strong>Base:</strong> Couraça banhada a ouro defensora protetora (+5 Def, –4 PDA; defensora +2 Def; protetora +2 em resistências).</p><p>Esta couraça banhada a ouro defensora protetora é adornada com asas douradas no peitoral e nas ombreiras. Você recebe +1 em Carisma (somente após um dia de uso) e seus efeitos de cura de luz curam +1 PV por dado de cura.</p>'
    }, {
      categoria: 'Maior',
      extraEffects: [passiveEffect(
        'Couraça do Guardião Celeste (Protetora & Carisma)',
        `${IM}armadura-da-luz.webp`,
        '+1 em Carisma (após um dia de uso) e +2 em testes de resistência (encanto protetora).',
        [
          { key: 'system.atributos.car.bonus', value: '1' },
          { key: 'system.pericias.fort.outros', value: '2' },
          { key: 'system.pericias.refl.outros', value: '2' },
          { key: 'system.pericias.vont.outros', value: '2' }
        ]
      )]
    }),

    magicArmor({
      name: 'Escudo da Luz Estelar',
      isShield: true,
      tipo: 'escudo',
      defesa: 3,
      penalidade: -1,
      espacos: 1,
      preco: 27000,
      img: `${IM}escudo-do-deus-sol.webp`,
      page: 260,
      description: '<p><strong>Base:</strong> Escudo leve defensor (+1 Def, –1 PDA; defensor +2 Def).</p><p>Este escudo leve defensor parece feito de cristal e brilha com a luz das estrelas. Você recebe +5 em Percepção. Além disso, pode lançar <em>Luz</em> e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um arcanista de seu nível (CD Int). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.</p>'
    }, {
      categoria: 'Média',
      extraEffects: [passiveEffect(
        'Escudo da Luz Estelar (Percepção)',
        `${IM}escudo-do-deus-sol.webp`,
        '+5 em Percepção.',
        [{ key: 'system.pericias.perc.outros', value: '5' }]
      )]
    }),

    magicArmor({
      name: 'Escudo da Ira Vulcânica',
      isShield: true,
      tipo: 'escudo',
      defesa: 6,
      penalidade: -2,
      espacos: 2,
      preco: 54000,
      img: `${IM}escudo-espinhoso.webp`,
      page: 260,
      description: '<p><strong>Base:</strong> Escudo pesado guardião (+2 Def, –2 PDA; guardião +4 Def).</p><p>Feito de rocha vulcânica e gravado com runas de magma, este escudo pesado guardião fornece redução de fogo 10 e permite que você lance <em>Explosão de Chamas</em> como uma ação de movimento (Ref CD Car; se já puder lançar essa magia, sua área é dobrada).</p>'
    }, {
      categoria: 'Maior',
      extraEffects: [passiveEffect(
        'Escudo da Ira Vulcânica (Fogo)',
        `${IM}escudo-espinhoso.webp`,
        'Redução de fogo 10.',
        [{ key: 'system.tracos.resistencias.fogo.bonus', value: '10' }]
      )]
    }),

    magicArmor({
      name: 'Escudo da Natureza Viva',
      isShield: true,
      tipo: 'escudo',
      defesa: 3,
      penalidade: -1,
      espacos: 1,
      preco: 27000,
      img: `${EQ}escudo-leve.webp`,
      page: 260,
      description: '<p><strong>Base:</strong> Escudo leve defensor de madeira Tollon (+1 Def, –1 PDA; defensor +2 Def).</p><p>Este escudo leve defensor de madeira Tollon é feito de madeira viva e constantemente floresce com plantas. Você recebe +2 em Fortitude e pode lançar <em>Curar Ferimentos</em> (CD Sab). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.</p>'
    }, {
      categoria: 'Média',
      extraEffects: [passiveEffect(
        'Escudo da Natureza Viva (Fortitude)',
        `${EQ}escudo-leve.webp`,
        '+2 em Fortitude.',
        [{ key: 'system.pericias.fort.outros', value: '2' }]
      )]
    }),

    magicArmor({
      name: 'Escudo do Grifo',
      isShield: true,
      tipo: 'escudo',
      defesa: 4,
      penalidade: -2,
      espacos: 2,
      preco: 27000,
      img: `${IM}escudo-do-leao.webp`,
      page: 260,
      description: '<p><strong>Base:</strong> Escudo pesado defensor (+2 Def, –2 PDA; defensor +2 Def).</p><p>Este escudo pesado defensor é forjado no formato de uma asa gigante. Você recebe redução de dano 10 contra ataques à distância e pode lançar <em>Sopro das Uivantes</em> (CD Sab). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.</p>'
    }, {
      categoria: 'Média',
      extraEffects: [passiveEffect(
        'Escudo do Grifo (RD 10 vs. ataques à distância)',
        `${IM}escudo-do-leao.webp`,
        'Redução de dano 10 contra ataques à distância (ative contra ataques à distância).',
        [{ key: 'system.tracos.resistencias.dano.bonus', value: '10' }],
        { disabled: true }
      )]
    }),

    magicArmor({
      name: 'Escudo do Trovão',
      isShield: true,
      tipo: 'escudo',
      defesa: 6,
      penalidade: 0,
      espacos: 1,
      preco: 54000,
      img: `${IM}escudo-do-eclipse.webp`,
      page: 260,
      description: '<p><strong>Base:</strong> Escudo pesado guardião de mitral (+2 Def, –2 PDA; guardião +4 Def; mitral –2 PDA e –1 espaço).</p><p>Este escudo pesado guardião de mitral é decorado com raios em alto-relevo. Sempre que você sofre dano de um ataque corpo a corpo, pode gastar 2 PM para liberar um estrondo sônico que empurra inimigos adjacentes 3m para trás (Fort CD Car evita).</p>'
    }, { categoria: 'Maior' })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. ESOTÉRICOS ESPECÍFICOS (Tabela 3-11, livro p. 262 / PDF p. 264) — 4 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const esotericosEspecificos = [
    esotericoEspecifico({
      name: 'Cajado das Marés',
      categoria: 'Média',
      preco: 27000,
      espacos: 2,
      img: `${IM}cajado-do-poder.webp`,
      page: 262,
      description: '<p><strong>Base:</strong> Cajado arcano glacial.</p><p>Este cajado arcano glacial é feito de coral azul e conchas. Você recebe deslocamento de natação 9m (se já possui deslocamento de natação, ele aumenta em +3m). Além disso, você pode gastar uma ação de movimento e 2 PM para conjurar um redemoinho que empurra todos os inimigos adjacentes 4,5m para longe de você (Ref CD Int evita).</p>',
      changes: [{ key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }],
      effectDesc: 'Deslocamento de natação 9m (ou +3m se já possuir).'
    }),

    esotericoEspecifico({
      name: 'Cálice Sagrado',
      categoria: 'Maior',
      preco: 150000,
      espacos: 1,
      img: `${IM}simbolo-abencoado.webp`,
      page: 262,
      description: '<p>Este cálice pode ser luxuoso ou humilde — de ouro e adornado com gemas, ou de barro e feitio rústico —, conforme a divindade à qual foi consagrado. O custo de suas magias divinas diminui em –2 PM e todos os efeitos variáveis delas aumentam em +1 por dado.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-2' }],
      effectDesc: '–2 PM no custo de magias divinas (ative ao lançar magias divinas).',
      effectDisabled: true
    }),

    esotericoEspecifico({
      name: 'Relógio do Arcanista',
      categoria: 'Maior',
      preco: 60000,
      espacos: 1,
      img: `${MG}controlar-tempo.webp`,
      page: 262,
      description: '<p>Este relógio de bolso com corpo de prata possui símbolos arcanos no lugar de números em seu mostrador, e permite manipular o tempo necessário para lançar magias arcanas. Quando lança uma magia arcana com execução de movimento, padrão ou completa, você pode gastar +4 PM para lançá-la como uma ação livre. Se você possuir o poder Magia Acelerada, em vez disso o custo para usá-lo diminui em –2 PM.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-2' }],
      effectDesc: 'Se possuir Magia Acelerada, reduz seu custo em –2 PM.',
      effectDisabled: true
    }),

    esotericoEspecifico({
      name: 'Varinha Milenar',
      categoria: 'Maior',
      preco: 200000,
      espacos: 1,
      img: `${GE}varinha-arcana.webp`,
      page: 262,
      description: '<p><strong>Base:</strong> Varinha arcana.</p><p>Um esotérico ancestral, que já foi usado por diversos arquimagos ao longo da história artoniana… e absorveu um pouco do poder de cada um deles. A varinha milenar conta como uma varinha arcana, mas aumenta a CD para resistir a suas magias arcanas em +4 e aumenta todos os dados de dano de suas magias arcanas em um passo. É um item poderoso, mas exigente: se um inimigo passar em um teste de resistência contra uma magia sua, você perde 1 PV por PM gasto na magia.</p>',
      changes: [{ key: 'system.attributes.cd', value: '4' }],
      effectDesc: '+4 na CD de magias arcanas (ative ao lançar magias arcanas).',
      effectDisabled: true
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. ACESSÓRIOS ESPECÍFICOS (Tabela 3-12, livro p. 265 / PDF p. 267) — 64 itens
  // ═══════════════════════════════════════════════════════════════════════════
  const acessoriosEspecificos = [
    acessorioEspecifico({
      name: 'Algibeira Mordedora',
      categoria: 'Menor',
      preco: 1000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}alforge.webp`,
      page: 263,
      description: '<p>Possivelmente concebida por algum arcanista cansado de ser furtado por punguistas, esta bolsa transforma sua abertura em uma bocarra de dentes atrozes, travando mandíbulas poderosas na mão do infeliz que tenta acessar seu conteúdo sem permissão. Quando uma criatura faz um teste de Ladinagem para punga contra você, sofre 6d6 pontos de dano de corte e fica agarrada pela algibeira. Para se soltar, a criatura precisa gastar uma ação padrão e passar em um teste de Acrobacia (CD do item) — você pode liberar a criatura proferindo uma palavra de comando (uma ação livre).</p>'
    }),

    acessorioEspecifico({
      name: 'Algibeira Provedora',
      categoria: 'Menor',
      preco: 6000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}mochila-carga.webp`,
      page: 263,
      description: '<p>Esta bolsa de couro parece normal à primeira vista, mas tem uma conexão planar com o Reino de Nimb. Você pode gastar uma ação completa para enfiar sua mão na algibeira e procurar por um item mundano não superior que ocupe até 1 espaço. Role 1d20. Se rolar 6 ou mais, você encontra o item. Ele dura até se afastar a mais de 9m de você ou até você procurar outro item. Se rolar 5 ou menos, você sai de mãos vazias e a algibeira perde seus poderes por 1 dia. Se rolar 1 natural, a algibeira cria dentes, lhe dá uma mordida (causando 4d6 pontos de dano de corte) e desaparece em uma nuvem de purpurina!</p>'
    }),

    acessorioEspecifico({
      name: 'Ampulheta da Harmonia Temporal',
      categoria: 'Média',
      preco: 10500,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}seixo-de-ambar.webp`,
      page: 263,
      description: '<p>Uma ampulheta dourada com areia prateada que parece flutuar em ciclos irregulares. Quando invertida, permite que você manipule levemente o fluxo do tempo ao redor, desacelerando ou acelerando pequenos eventos. Uma vez por dia, você pode realizar uma tarefa que normalmente consome de 1 minuto a 1 hora como uma ação completa.</p>'
    }),

    acessorioEspecifico({
      name: 'Amuleto da Visão Etérea',
      categoria: 'Menor',
      preco: 3000,
      espacos: 1,
      img: `${IM}amuleto.webp`,
      page: 263,
      description: '<p>Este amuleto de cristal translúcido é preso a uma corrente de prata e brilha quando exposto à luz. Você recebe resistência a ilusões +5 e pode lançar <em>Visão Mística</em>. Caso já conheça essa magia, pode lançá-la como uma ação livre.</p>',
      changes: [{ key: 'system.modificadores.pericias.resistencia', value: '5' }],
      effectDesc: 'Resistência a ilusões +5 (ative contra efeitos de ilusão).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Amuleto do Amparo',
      categoria: 'Média',
      preco: 10500,
      espacos: 1,
      img: `${IM}medalhao-deusa-da-vida.webp`,
      page: 263,
      description: '<p>Este medalhão forjado em prata traz a figura de uma mão aberta. Quando você faz um teste para ajudar, o bônus que fornece aumenta em +2.</p>',
      changes: [{ key: 'system.modificadores.pericias.geral', value: '2' }],
      effectDesc: 'Ative ao fazer um teste para ajudar (+2 no bônus fornecido).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Anel da Beleza Ilusória',
      categoria: 'Média',
      preco: 21000,
      espacos: 0.5,
      img: `${IM}anel.webp`,
      page: 263,
      description: '<p>Este anel de ouro contém uma gema que reflete a luz de maneira incomum. Enquanto estiver vestindo este anel, você aparenta ser mais belo — não apenas conforme os padrões estéticos de seu povo ou raça, mas também de acordo com as preferências de cada observador. Você recebe +5 em testes de perícias baseadas em Carisma, exceto Intimidação, e pode lançar <em>Enfeitiçar</em>. Se já puder lançar essa magia, seu custo diminui em –1 PM.</p>',
      changes: [
        { key: 'system.pericias.ades.outros', value: '5' },
        { key: 'system.pericias.atua.outros', value: '5' },
        { key: 'system.pericias.dipl.outros', value: '5' },
        { key: 'system.pericias.enga.outros', value: '5' },
        { key: 'system.pericias.joga.outros', value: '5' },
        { key: 'system.pericias.nobr.outros', value: '5' }
      ],
      effectDesc: '+5 em perícias baseadas em Carisma, exceto Intimidação.'
    }),

    acessorioEspecifico({
      name: 'Anel da Chama Dançante',
      categoria: 'Maior',
      preco: 30000,
      espacos: 0.5,
      img: `${IM}anel-refletor.webp`,
      page: 263,
      description: '<p>Um anel de ouro com uma pequena chama mágica viva que nunca se apaga. A chama mágica — na verdade um pequeno elemental — atua como um parceiro vigilante veterano e permite que você lance <em>Controlar Fogo</em> (se já puder lançar essa magia, seu custo diminui em –1 PM).</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: 'Ative ao lançar Controlar Fogo (se já puder lançá-la: –1 PM). Também atua como parceiro vigilante veterano.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Anel da Proteção Mental',
      categoria: 'Menor',
      preco: 9000,
      espacos: 0.5,
      img: `${IM}anel-invisilidade.webp`,
      page: 263,
      description: '<p>Este anel de platina contém uma pequena pedra lunar que brilha suavemente. Você recebe resistência a efeitos mentais +5.</p>',
      changes: [{ key: 'system.modificadores.pericias.resistencia', value: '5' }],
      effectDesc: 'Resistência a efeitos mentais +5 (ative contra efeitos mentais).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Anel do Pacto Oneroso',
      categoria: 'Média',
      preco: 15000,
      espacos: 0.5,
      img: `${GE}anel-sinete.webp`,
      page: 263,
      description: '<p>Este anel de platina contém inscrições sobre um acordo com uma entidade poderosa — talvez um espírito ancestral, um Dragão-Real ou mesmo um deus do Panteão. O anel permite lançar uma magia divina de até 4º círculo a sua escolha, sem custo em PM. Contudo, para cada utilização, você deve realizar uma penitência ou busca determinada pelo mestre. Você não pode lançar uma nova magia até que a penitência pela magia anterior tenha sido cumprida.</p>'
    }),

    acessorioEspecifico({
      name: 'Bastão da Grande Harmonia',
      categoria: 'Média',
      preco: 25500,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}cajado-da-vida.webp`,
      page: 263,
      description: '<p>Este bastão de madeira de carvalho é gravado com símbolos antigos e irregulares que irradiam uma energia suave. Você pode gastar uma ação padrão e 3 PM para gerar um pulso de energia tranquilizante em um raio de 9m. Outras criaturas nessa área devem fazer um teste de Vontade (CD Sab); aquelas que falharem largam quaisquer armas que estejam empunhando e ficam pasmas por 1 rodada (apenas uma vez por cena). Além disso, você pode lançar <em>Guardião Divino</em>. Se já puder lançar essa magia, seu custo diminui em –1 PM.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: 'Ative ao lançar Guardião Divino (se já puder lançá-la: –1 PM).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Bastão do Sonhador',
      categoria: 'Média',
      preco: 21000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}cajado-da-destruicao.webp`,
      page: 263,
      description: '<p>Este bastão longo e esquelético possui uma gema cintilante na ponta e permite que você entre nos sonhos de uma pessoa adormecida. Em termos de jogo, você pode lançar <em>Sonho</em>. Se já puder lançar essa magia, uma vez por mês pode entregar um item para a pessoa ou roubar um item de posse dela. No primeiro caso, quando a pessoa acordar, estará com o item na vida real. No segundo, você precisa fazer um teste de Vontade oposto contra a pessoa. Se você vencer, quando sair do sonho estará com o item dela.</p>'
    }),

    acessorioEspecifico({
      name: 'Berço das Fadas',
      categoria: 'Menor',
      preco: 9000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}saco-de-dormir.webp`,
      page: 263,
      description: '<p>Este saco de dormir mágico é feito de tecido macio e aveludado, em um tom de azul profundo que lembra o céu noturno. Mesmo ao relento e sem um acampamento, oferece condição de descanso confortável. Além disso, enquanto está no saco de dormir, você é considerado sob efeito da magia <em>Suporte Ambiental</em>.</p>'
    }),

    acessorioEspecifico({
      name: 'Botas do Andarilho das Sombras',
      categoria: 'Média',
      preco: 15000,
      espacos: 1,
      img: `${IM}botas-velozes.webp`,
      page: 263,
      description: '<p>Estas botas de couro escuro são incrivelmente silenciosas, permitindo ao usuário se mover sem emitir sons. Você recebe +5 em testes de Furtividade realizados em ambientes urbanos ou escuros. Além disso, uma vez por dia, você pode lançar <em>Salto Dimensional</em> — mas apenas se existir no destino uma sombra de tamanho suficiente para sua passagem.</p>',
      changes: [{ key: 'system.pericias.furt.outros', value: '5' }],
      effectDesc: '+5 em Furtividade em ambientes urbanos ou escuros (ative conforme o ambiente).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Braçadeiras da Força do Colosso',
      categoria: 'Maior',
      preco: 120000,
      espacos: 1,
      img: `${IM}manoplas-da-forca-do-ogro.webp`,
      page: 264,
      description: '<p>Estas braçadeiras de ferro negro são incrivelmente pesadas, mas fornecem um aumento massivo na força física do portador. Você recebe +4 em Força (somente após um dia de uso). Além disso, uma vez por cena, pode gastar 5 PM para aumentar esse bônus para +8 por 1 rodada.</p>',
      changes: [{ key: 'system.atributos.for.bonus', value: '4' }],
      effectDesc: '+4 em Força (somente após um dia de uso). Ative 5 PM manualmente (+4 Força extra por 1 rodada).'
    }),

    acessorioEspecifico({
      name: 'Bracelete do Coração Vivaz',
      categoria: 'Média',
      preco: 27000,
      espacos: 1,
      img: `${IM}bracelete-ouro.webp`,
      page: 264,
      description: '<p>Este bracelete de ouro adornado com um coração fornece +10 PV (somente após um dia de uso). Além disso, quando você é reduzido a 0 PV ou menos, pode gastar 2 PM para curar 2d8+2 PV por luz.</p>',
      changes: [{ key: 'system.attributes.pv.bonus.total', value: '10' }],
      effectDesc: '+10 PV (somente após um dia de uso).'
    }),

    acessorioEspecifico({
      name: 'Braceletes da Amizade Intensa',
      categoria: 'Maior',
      preco: 36000,
      espacos: 1,
      img: `${IM}bracelete-bronze.webp`,
      page: 264,
      description: '<p>Estes dois braceletes de prata são gravados com símbolos antigos de união e lealdade. Quando colocados (cada um numa pessoa diferente), estabelecem uma ligação poderosa entre seus usuários. Em alcance médio, ambos podem se comunicar por telepatia — podendo ver, ouvir e sentir tudo que o outro vê, ouve e sente. Também podem sempre sentir em que direção e distância o outro está. Por fim, quando um usuário recebe cura mágica ou outro efeito mágico benéfico, o outro também é afetado se estiver em alcance curto. O preço do item é pelo par!</p>'
    }),

    acessorioEspecifico({
      name: 'Caixa dos Ecos Perdidos',
      categoria: 'Média',
      preco: 10500,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}item-estrangeiro.webp`,
      page: 264,
      description: '<p>Esta caixa de madeira pequena e simples não aparenta nada especial, sem adereços ou ornamentos. No entanto, quando é aberta, liberta ecos do passado: seus muitos compartimentos contêm partes de memórias antigas, diálogos e fatos históricos. Você pode gastar 3 PM para receber um bônus de +10 em um teste de perícia baseada em Inteligência que, a critério do mestre, se relacione a um evento passado.</p>',
      changes: [{ key: 'system.pericias.conh.outros', value: '10' }],
      effectDesc: '3 PM: +10 em teste de perícia de Inteligência (ex.: Conhecimento) ligado a evento passado.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Cálice das Marés',
      categoria: 'Média',
      preco: 15000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}caneca.webp`,
      page: 264,
      description: '<p>Este cálice de prata oferece ao portador o poder de comandar as águas. Você pode lançar <em>Controlar Água</em> (se já puder lançar essa magia, seu custo diminui em –1 PM).</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: 'Ative ao lançar Controlar Água (se já puder lançá-la: –1 PM).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Capa Nebulosa',
      categoria: 'Média',
      preco: 16500,
      espacos: 1,
      img: `${IM}manto-da-noite.webp`,
      page: 264,
      description: '<p>Feita com finos fios de névoa mágica, esta capa permite ao usuário desaparecer em nevoeiros ou escuridão, como se fizesse parte da névoa ou das trevas. Sempre que você estiver sob camuflagem leve por escuridão ou neblina, essa camuflagem se torna total.</p>'
    }),

    acessorioEspecifico({
      name: 'Chapéu dos Truques Infinitos',
      categoria: 'Menor',
      preco: 9000,
      espacos: 1,
      img: `${IM}chapeu-do-disfarse.webp`,
      page: 264,
      description: '<p>Esta cartola ornamentada com estrelas e luas permite conjurar uma variedade de efeitos mágicos menores. Você pode lançar livremente qualquer versão truque de qualquer magia de 1º círculo que ofereça esse aprimoramento, mesmo que não a conheça.</p>'
    }),

    acessorioEspecifico({
      name: 'Chapéu Pensador',
      categoria: 'Maior',
      preco: 30000,
      espacos: 1,
      img: `${GE}chapeu-arcano.webp`,
      page: 264,
      description: '<p>Este estranhíssimo “chapéu” na verdade tem o formato triangular de um telhado, com uma chaminé no topo, onde está alojado um ninho de pássaros ruidosos — que dizem ser raros animais planares sagrados de Tanna-Toh. Você recebe a habilidade Engenhosidade (<em>Tormenta20</em>, p. 68); caso já possua essa habilidade, o bônus fornecido por ela aumenta em +2.</p>',
      changes: [{ key: 'system.modificadores.pericias.geral', value: '2' }],
      effectDesc: 'Ative ao usar Engenhosidade se já possuir a habilidade (+2 adicional no bônus).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Chave dos Planos',
      categoria: 'Maior',
      preco: 60000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}joia-familia.webp`,
      page: 264,
      description: '<p>Esta pequena chave de metal parece comum à primeira vista, mas é capaz de abrir portas para lugares distantes. Inserida na fechadura de uma porta comum, permite que você lance <em>Teletransporte</em> ou <em>Viagem Planar</em>, sem necessidade de componente material, desde que também exista uma porta de qualquer tipo no local de chegada.</p>'
    }),

    acessorioEspecifico({
      name: 'Cinto da Desmaterialização',
      categoria: 'Maior',
      preco: 60000,
      espacos: 1,
      img: `${IM}cinto-da-forca-do-gigante.webp`,
      page: 264,
      description: '<p>Este cinto feito de couro e metal possui um fecho especial que permite ao usuário desmaterializar seu corpo por um curto período. Você pode lançar <em>Forma Etérea</em>, mas apenas em você mesmo.</p>'
    }),

    acessorioEspecifico({
      name: 'Cinto da Flecha Veloz',
      categoria: 'Maior',
      preco: 30000,
      espacos: 1,
      img: `${IM}bracadeiras-do-arqueiro.webp`,
      page: 264,
      description: '<p>Este cinto de couro ajustável permite ao usuário acelerar seus movimentos com arcos e bestas. Você recebe a habilidade Ataque Extra (<em>Tormenta20</em>, p. 66), mas só pode usá-la com armas de disparo. Se já a possui, em vez disso o custo para usá-la com armas de disparo diminui em –1 PM.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: 'Se já possuir Ataque Extra, reduz o custo em –1 PM com armas de disparo.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Cinto da Leveza Graciosa',
      categoria: 'Menor',
      preco: 9000,
      espacos: 1,
      img: `${IM}pulseiras-da-celeridade.webp`,
      page: 264,
      description: '<p>Este cinto mágico reduz o peso do usuário, tornando-o mais ágil e permitindo saltos mais altos e movimentos mais suaves. Você recebe +5 em Acrobacia e está sempre sob o efeito básico de <em>Queda Suave</em>.</p>',
      changes: [{ key: 'system.pericias.acro.outros', value: '5' }],
      effectDesc: '+5 em Acrobacia e efeito básico de Queda Suave.'
    }),

    acessorioEspecifico({
      name: 'Cinto dos Caminhos Cruzados',
      categoria: 'Média',
      preco: 15000,
      espacos: 1,
      img: `${IM}cinto-do-campeao.webp`,
      page: 264,
      description: '<p>Este cinto de couro possui fivelas de metal intrincadas que brilham com energia mágica. Uma vez por cena, você pode gastar uma ação de movimento e 3 PM para trocar de lugar com um aliado em alcance curto — vocês dois se teletransportam para onde o outro está.</p>'
    }),

    acessorioEspecifico({
      name: 'Cinturão do Trobo',
      categoria: 'Menor',
      preco: 3000,
      espacos: 1,
      img: `${IM}cinto-da-forca-do-gigante.webp`,
      page: 264,
      description: '<p>Este cinto de couro resistente aumenta a força do usuário para erguer peso. Você recebe +5 em testes de Atletismo para erguer peso e sua capacidade de carga aumenta em 5 espaços.</p>',
      changes: [
        { key: 'system.attributes.carga.bonus', value: '5' },
        { key: 'system.pericias.atle.outros', value: '5' }
      ],
      effectDesc: '+5 espaços de capacidade de carga e +5 em Atletismo (para erguer peso).'
    }),

    acessorioEspecifico({
      name: 'Colar da Fúria Monstruosa',
      categoria: 'Média',
      preco: 21000,
      espacos: 1,
      img: `${GE}ossos-de-monstro.webp`,
      page: 264,
      description: '<p>Este colar rústico, feito com ossos e presas de monstros variados, invoca a fúria primeva de Megalokk. Você adquire a habilidade Fúria do bárbaro; caso já possua essa habilidade, seus bônus em testes de ataque e rolagens de dano aumentam em +1.</p>',
      changes: [
        { key: 'system.modificadores.ataque.geral', value: '1' },
        { key: 'system.modificadores.dano.geral', value: '1' }
      ],
      effectDesc: 'Se já possuir Fúria, +1 em testes de ataque e rolagens de dano durante a Fúria.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Colar da Perseverança',
      categoria: 'Média',
      preco: 10500,
      espacos: 1,
      img: `${IM}colar-guardiao.webp`,
      page: 264,
      description: '<p>Este colar de âmbar proporciona ao usuário um aumento considerável em sua determinação. Você recebe +5 em Vontade e +2 em todos os testes estendidos.</p>',
      changes: [{ key: 'system.pericias.vont.outros', value: '5' }],
      effectDesc: '+5 em Vontade e +2 em testes estendidos.'
    }),

    acessorioEspecifico({
      name: 'Colar do Tirano',
      categoria: 'Média',
      preco: 10500,
      espacos: 1,
      img: `${IM}torque-do-vigor.webp`,
      page: 266,
      description: '<p>Este item cruel é fabricado por abissais e usado por escravagistas. Cada colar tem conexão planar com uma ou mais coleiras (tipicamente 1d8) destinadas a prisioneiros escravizados. Uma vez por rodada, o usuário do colar do tirano pode causar 2d8+2 pontos de dano de eletricidade a um escravo encoleirado. Tentativas mundanas de remover a coleira causam o mesmo dano — apenas efeitos como <em>Dissipar Magia</em> permitem destrancá-las. Além disso, qualquer dano ou efeito nocivo causado ao usuário do colar também afeta todos os escravos encoleirados.</p>'
    }),

    acessorioEspecifico({
      name: 'Colar das Bolas de Fogo',
      categoria: 'Média',
      preco: 12000,
      espacos: 1,
      img: `${MG}bola-de-fogo.webp`,
      page: 266,
      description: '<p>Este colar de ouro possui cinco pequenos rubis incrustados (ou 1d4+1 rubis, se for encontrado num tesouro). Você recebe redução de fogo 10 e pode lançar <em>Bola de Fogo</em> (CD Int ou Car; se já puder lançar essa magia, você recebe 2 PM para gastar em aprimoramentos dela). Quando lança <em>Bola de Fogo</em>, você pode gastar uma ação de movimento para arrancar e quebrar um dos rubis. Se fizer isso, aumenta a CD para resistir à magia em +2 e todos os dados de dano dela em um passo (ambos os efeitos são cumulativos com bônus de outros itens). Se quebrar todos os rubis, o colar perde seus poderes.</p>',
      changes: [{ key: 'system.tracos.resistencias.fogo.bonus', value: '10' }],
      effectDesc: 'Redução de fogo 10.'
    }),

    acessorioEspecifico({
      name: 'Coração do Inverno',
      categoria: 'Maior',
      preco: 45000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}gelo-eterno.webp`,
      page: 266,
      description: '<p>Este cristal azul claro é muito frio ao toque, parecendo emitir uma aura gélida. Se estiver empunhando o cristal, você pode lançar <em>Raio Polar</em> (CD Int ou Car; se já puder lançar essa magia, seus dados de dano aumentam em um passo). Deixado em um aposento fechado e pequeno (equivalente a no máximo uma área de 9m de raio), faz com que seu interior se torne muito frio (abaixo de –10ºC).</p>'
    }),

    acessorioEspecifico({
      name: 'Corda da Resignação',
      categoria: 'Menor',
      preco: 7500,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}corda-da-escalada.webp`,
      page: 266,
      description: '<p>Esta corda feita de fibras mágicas possui um feitiço de aprisionamento. Quando é usada para amarrar alguém, a CD do teste de Acrobacia para escapar aumenta em +20. Além disso, uma vítima amarrada tem sua força de vontade drenada, e fica alquebrada e esmorecida.</p>',
      changes: [{ key: 'system.attributes.cd', value: '20' }],
      effectDesc: 'Ative ao calcular a CD de Acrobacia para escapar da corda (+20 CD; vítima fica alquebrada e esmorecida).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Coroa da Floresta Sussurrante',
      categoria: 'Média',
      preco: 21000,
      espacos: 1,
      img: `${IM}tiara.webp`,
      page: 266,
      description: '<p>Esta tiara feita de galhos e folhas sempre verdes tem pequenas flores que se abrem ao toque. Ao vesti-la, você é considerado sob efeito da magia <em>Voz Divina</em> e pode lançar <em>Acalmar Animal</em> e <em>Controlar Plantas</em> (CD Sab; se já puder lançar uma dessas magias, pode lançá-la como uma ação de movimento).</p>'
    }),

    (() => {
      const e = acessorioEspecifico({
        name: 'Coroa da Majestade Distorcida',
        categoria: 'Média',
        preco: 25500,
        espacos: 1,
        img: `${IM}coroa.webp`,
        page: 266,
        description: '<p>Esta coroa de prata escura é adornada com pedras de obsidiana. Usada por alguns monarcas, permite exercer uma aura de autoridade inquestionável. Você recebe +1 de Carisma (somente após um dia de uso) e pode lançar <em>Comando</em> (CD Car) como uma ação de movimento e com um bônus de +2 na CD. Contudo, aqueles que passam em seu teste de resistência uma única vez não podem mais ser afetados — talvez explicando algumas prisões ou banimentos sem motivo aparente…</p>',
        changes: [{ key: 'system.atributos.car.bonus', value: '1' }],
        effectDesc: '+1 em Carisma (somente após um dia de uso).'
      });
      e.effects.push(passiveEffect(
        'Coroa da Majestade Distorcida (+2 CD em Comando)',
        `${IM}coroa.webp`,
        'Bônus de +2 na CD ao lançar Comando através da coroa.',
        [{ key: 'system.attributes.cd', value: '2' }],
        { disabled: true }
      ));
      return e;
    })(),

    acessorioEspecifico({
      name: 'Cristal da Voz Silenciosa',
      categoria: 'Menor',
      preco: 9000,
      espacos: 0.5,
      img: `${IM}gema-da-telepatia.webp`,
      page: 266,
      description: '<p>Usado como pingente junto à garganta, este cristal permite ao usuário falar com uma voz mágica, audível apenas para as pessoas que ele selecionar, em alcance curto. Além de muito útil para comunicações secretas, o cristal também permite lançar magias sem necessidade de falar.</p>'
    }),

    acessorioEspecifico({
      name: 'Cristal do Tempo Célere',
      categoria: 'Menor',
      preco: 9000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}gema-da-luminosidade.webp`,
      page: 266,
      description: '<p>Este cristal azulado contém em seu interior uma pequena porção de gás mágico que afeta a passagem do tempo. Quando o cristal é quebrado, pode acelerar o tempo dentro de um aposento. Em termos de jogo, gastar o cristal permite um intervalo entre aventuras no tempo de 1 dia.</p>'
    }),

    acessorioEspecifico({
      name: 'Elixir da Eternidade',
      categoria: 'Menor',
      preco: 3000,
      espacos: 0.5,
      type: 'consumivel',
      tipo: 'pocao',
      img: `${IM}pocao.webp`,
      page: 266,
      description: '<p>Este elixir dourado, guardado em uma ampola de vidro de alta qualidade, é capaz de preservar a vitalidade de uma criatura viva por um longo período. Quando ingerido, evita que o usuário envelheça. Até o fim da aventura, você recebe resistência a trevas +5, torna-se imune a efeitos mágicos de envelhecimento e, se estiver usando a regra opcional de idades variadas (p. 288), ignora todas as suas complicações de idade.</p>',
      changes: [{ key: 'system.tracos.resistencias.trevas.bonus', value: '5' }],
      effectDesc: 'Resistência a trevas +5 e imunidade a envelhecimento mágico até o fim da aventura.',
      effectDisabled: true,
      tags: ['Item Mágico', 'Acessório', 'Consumível']
    }),

    acessorioEspecifico({
      name: 'Elixir da Mente Dividida',
      categoria: 'Menor',
      preco: 1500,
      espacos: 0.5,
      type: 'consumivel',
      tipo: 'pocao',
      img: `${IM}pocao-oleo.webp`,
      page: 266,
      description: '<p>Este elixir de cor verde esmeralda permite ao usuário dividir sua consciência em duas partes. Quando ingerido, permite executar uma ação de movimento e uma ação padrão adicionais por rodada (esse efeito não se acumula com outros efeitos que concedem ações adicionais) até o fim da cena. Contudo, enquanto sua mente está dividida, você perde a capacidade de se focar plenamente em qualquer tarefa: sofre uma penalidade de –5 em testes de perícia (exceto testes feitos como reação) e é considerado em condição ruim para lançar magias (<em>Tormenta20</em>, p. 170). Além disso, quando o efeito acaba, você fica fatigado por 1 dia.</p>',
      changes: [{ key: 'system.modificadores.pericias.geral', value: '-5' }],
      effectDesc: '–5 em testes de perícia (exceto reações) enquanto a mente está dividida.',
      effectDisabled: true,
      tags: ['Item Mágico', 'Acessório', 'Consumível']
    }),

    acessorioEspecifico({
      name: 'Espelho da Verdade',
      categoria: 'Média',
      preco: 21000,
      espacos: 2,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}espelho-da-oposicao.webp`,
      page: 266,
      description: '<p>Este grande espelho é emoldurado em ferro e adornado com figuras de celestiais combatendo abissais. A imagem de qualquer criatura ou objeto refletida no espelho revela sua forma verdadeira, como a magia <em>Visão da Verdade</em> — sendo assim um item muitas vezes encontrado em locais de alta segurança. O espelho também pode ser utilizado por um conjurador como a superfície reflexiva para lançar <em>Vidência</em>, aumentando a CD dessa magia em +5 e estendendo seu efeito de <em>Visão da Verdade</em> ao alvo observado.</p>',
      changes: [{ key: 'system.attributes.cd', value: '5' }],
      effectDesc: '+5 na CD de Vidência lançada através do espelho.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Espelho do Outro Lado',
      categoria: 'Média',
      preco: 18000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}espelho-do-aprisonamento.webp`,
      page: 267,
      description: '<p>Este pequeno espelho de bronze polido reflete não apenas a imagem física, mas a alma do indivíduo que o encara. Uma vez por aventura, você pode encarar o espelho para conversar por alguns minutos com sua contraparte espiritual. Role 1d10–3. Se rolar positivo, recebe esse número em d6 de auxílio — até o fim da aventura, quando faz um teste de perícia, pode gastar até 2d6 e adicionar o resultado como bônus no teste (cumulativo com bônus de outros itens). Se rolar negativo, o mestre recebe esse número em d6 e pode impor o resultado como penalidade em testes de perícia até o fim da aventura.</p>'
    }),

    acessorioEspecifico({
      name: 'Frigideira do Chef Anão',
      categoria: 'Média',
      preco: 24000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}panela.webp`,
      page: 267,
      description: '<p>Esta enorme frigideira de adamante, gravada com runas dos anões, é amplamente utilizada pelos maiores chefs de Doherimm. É um instrumento de Ofício (cozinheiro) que fornece +5 nessa perícia. Também pode ser usada como uma maça maciça formidável de adamante ou, em situações de emergência, como um escudo pesado defensor de adamante que, por não ter suportes próprios, exige as duas mãos.</p>',
      changes: [{ key: 'system.pericias.ofic.bonus', value: '5' }],
      effectDesc: 'Ative para aplicar +5 em Ofício (cozinheiro) — desative se não estiver usando Ofício (cozinheiro).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Gaiola dos Arcanos',
      categoria: 'Menor',
      preco: 6000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}lanterna-da-revelacao.webp`,
      page: 267,
      description: '<p>Este item é uma gaiola de prata pequena e robusta, com um pequeno cristal pulsante em seu interior. Quando uma criatura usa uma habilidade mágica em um raio de 9m da gaiola, o cristal suga 1 PM por círculo da magia lançada, ou 2 PM no caso de outras habilidades mágicas, dessa criatura. Os efeitos de várias gaiolas no mesmo aposento são cumulativos.</p>'
    }),

    acessorioEspecifico({
      name: 'Gema da Profanação',
      categoria: 'Maior',
      preco: 30000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}gema-elemental.webp`,
      page: 267,
      description: '<p>Esta gema preciosa foi abençoada por uma ou mais divindades malignas do Panteão, tipicamente Aharadak, Arsenal, Kallyadranoch e outras que canalizam energia negativa. O custo de suas habilidades mágicas que causam dano de trevas diminui em –2 PM.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-2' }],
      effectDesc: '–2 PM em habilidades mágicas que causam dano de trevas.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Gema da Purificação',
      categoria: 'Média',
      preco: 18000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}gema-da-luminosidade.webp`,
      page: 267,
      description: '<p>Esta gema preciosa foi abençoada por Lena, Marah, Thyatis ou outra divindade piedosa. Você pode lançar a magia <em>Purificação</em>. Caso seja devoto de uma divindade que canaliza energia positiva e/ou já conheça essa magia, seu custo diminui em –1 PM (essas reduções são cumulativas entre si).</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: '–1 PM em Purificação (devoto de energia positiva e/ou já conhece a magia).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Gema da Santificação',
      categoria: 'Média',
      preco: 24000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}gema-da-telepatia.webp`,
      page: 267,
      description: '<p>Esta gema preciosa foi abençoada por uma ou mais divindades benignas do Panteão, tipicamente Azgher, Khalmyr, Lena e outras que canalizam energia positiva. Toda a área em alcance curto da gema é considerada sob efeito da magia <em>Consagrar</em>. Se for devoto de uma dessas divindades, você pode também pagar PM para ativar seus aprimoramentos por uma cena.</p>'
    }),

    acessorioEspecifico({
      name: 'Instrumentos da Celeridade',
      categoria: 'Média',
      preco: 22500,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}instrumentos-de-oficio.webp`,
      page: 267,
      description: '<p>Existe uma versão destas ferramentas mágicas para cada perícia de Ofício. Conta como instrumentos do Ofício em questão aprimorado e permite fabricar um item adicional da mesma categoria e que tenha o mesmo tempo de fabricação ao mesmo tempo. Você precisa pagar o custo e fazer o teste de cada item.</p>'
    }),

    acessorioEspecifico({
      name: 'Lâmpada da Ilusão Impecável',
      categoria: 'Menor',
      preco: 6000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}lanterna-da-revelacao.webp`,
      page: 267,
      description: '<p>Esta lâmpada de cristal contém uma chama dourada que nunca apaga. Quando sua cobertura é removida, ela projeta ilusões perfeitamente detalhadas de qualquer coisa que o usuário deseje — você pode lançar a magia <em>Criar Ilusão</em>, mas apenas para efeitos visuais (CD Int; se já puder lançar essa magia, recebe 2 PM para gastar em aprimoramentos dela). Contudo, a perfeição absoluta das imagens aumenta a CD para resistir à magia em +5.</p>',
      changes: [{ key: 'system.attributes.cd', value: '5' }],
      effectDesc: '+5 na CD de Criar Ilusão (efeitos visuais).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Máscara da Raposa',
      categoria: 'Média',
      preco: 18000,
      espacos: 1,
      img: `${IM}manto-do-fascinio.webp`,
      page: 267,
      description: '<p>Esta máscara de marfim ornada com linhas em vermelho vivo é muitas vezes vista em representações recentes de Hyninn. Usando-a, você parece estar em vários lugares, e em nenhum. Você pode lançar <em>Imagem Espelhada</em> (se já puder lançar essa magia, pode lançá-la como uma ação de movimento e seu custo diminui em –1 PM).</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: 'Ative ao lançar Imagem Espelhada (se já puder lançá-la: ação de movimento e –1 PM).',
      effectDisabled: true
    }),

    (() => {
      const e = acessorioEspecifico({
        name: 'Máscara do Predador',
        categoria: 'Média',
        preco: 22500,
        espacos: 1,
        img: `${PE}marca-presa.webp`,
        page: 267,
        description: '<p>Esta máscara metálica rústica amplifica os sentidos do caçador, facilitando o rastreio de sua presa. Você recebe +5 em testes de Investigação para procurar e em testes de Sobrevivência para rastrear. Você também recebe a habilidade Marca da Presa do caçador. Se já a possui, o custo para usá-la diminui em –1 PM (essa redução não conta para suas habilidades baseadas no total de PM gastos em Marca da Presa).</p>',
        changes: [
          { key: 'system.pericias.inve.outros', value: '5' },
          { key: 'system.pericias.sobr.outros', value: '5' }
        ],
        effectDesc: '+5 em Investigação (procurar) e Sobrevivência (rastrear) — ative conforme a situação.',
        effectDisabled: true
      });
      e.effects.push(passiveEffect(
        'Máscara do Predador (–1 PM em Marca da Presa)',
        `${PE}marca-presa.webp`,
        'Se já possuir Marca da Presa, reduz seu custo em –1 PM.',
        [{ key: 'system.modificadores.custoPM', value: '-1' }],
        { disabled: true }
      ));
      return e;
    })(),

    acessorioEspecifico({
      name: 'Monóculo da Franqueza',
      categoria: 'Menor',
      preco: 4500,
      espacos: 0.5,
      img: `${GE}luneta.webp`,
      page: 267,
      description: '<p>Esta lente emoldurada em prata revela intenções e pensamentos ocultos. Observando alguém em alcance curto através do monóculo, o usuário recebe uma leitura superficial de sua mente, discernindo mentiras ou intenções escusas. Você recebe +10 em testes de Intuição para perceber mentiras.</p>',
      changes: [{ key: 'system.pericias.intu.outros', value: '10' }],
      effectDesc: '+10 em Intuição para perceber mentiras (ative ao usar o monóculo).',
      effectDisabled: true
    }),

    (() => {
      const e = acessorioEspecifico({
        name: 'Ocarina da Melodia Distante',
        categoria: 'Menor',
        preco: 9000,
        espacos: 1,
        type: 'tesouro',
        tipo: 'geral',
        img: `${IM}flauta-fantasma.webp`,
        page: 267,
        description: '<p>Este instrumento musical feito de porcelana fornece +2 em Atuação. Contudo, seu verdadeiro potencial só é revelado quando é tocado por um bardo — o bônus em Atuação aumenta para +5 e o alcance de suas Músicas de bardo aumenta em um passo (de curto para médio e de médio para longo).</p>',
        changes: [{ key: 'system.pericias.atua.outros', value: '2' }],
        effectDesc: '+2 em Atuação.'
      });
      e.effects.push(passiveEffect(
        'Ocarina da Melodia Distante (Bardo: +3 Atuação extra, total +5)',
        `${IM}flauta-fantasma.webp`,
        'Se for bardo, o bônus total em Atuação aumenta para +5 (+3 adicional).',
        [{ key: 'system.pericias.atua.outros', value: '3' }],
        { disabled: true }
      ));
      return e;
    })(),

    acessorioEspecifico({
      name: 'Óculos da Revelação',
      categoria: 'Média',
      preco: 10500,
      espacos: 0.5,
      img: `${IM}elmo-teletransporte.webp`,
      page: 267,
      description: '<p>Quando invoca o poder destas lentes, você pode lançar a magia <em>Lendas e Histórias</em>.</p>'
    }),

    acessorioEspecifico({
      name: 'Olhos do Corvo',
      categoria: 'Menor',
      preco: 9000,
      espacos: 0.5,
      img: `${GE}bandana.webp`,
      page: 267,
      description: '<p>Esta tira de tecido deve ser amarrada sobre os olhos como uma venda, cobrindo-os com desenhos que imitam olhos de ave. Enquanto usa o item, você fica cego em ambientes iluminados, mas em ambientes escuros (escuridão leve ou total, mundana ou mágica) enxerga normalmente e fica imune às condições cego e ofuscado.</p>'
    }),

    acessorioEspecifico({
      name: 'Papiro das Estrelas',
      categoria: 'Menor',
      preco: 1500,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${MG}mapear.webp`,
      page: 268,
      description: '<p>Um pergaminho preto que parece conter constelações em sua superfície. Desenrolado, projeta um mapa celeste mágico que revela localizações ocultas, caminhos seguros ou perigos iminentes. Fornece +5 em testes de Sobrevivência para orientar-se e rastrear, e em testes de Percepção para evitar ser surpreendido por inimigos nos ermos.</p>',
      changes: [
        { key: 'system.pericias.sobr.outros', value: '5' },
        { key: 'system.pericias.perc.outros', value: '5' }
      ],
      effectDesc: '+5 em Sobrevivência (orientar-se/rastrear) e Percepção nos ermos (ative quando aplicável).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Pedra da Passagem',
      categoria: 'Média',
      preco: 15000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}gemas-preciosas.webp`,
      page: 268,
      description: '<p>Uma pequena pedra dourada que emite uma leve pulsação de luz. Você pode gastar uma ação padrão e 3 PM para segurá-la contra uma superfície sólida e produzir uma abertura de tamanho Médio. Afeta apenas superfícies não mágicas com RD 8 ou menos. Não abre buracos em seres vivos. Não abre buracos em golens ou osteon. Não abre buracos em armadilhas ou evita perigos complexos, mesmo que você ache as palavras “porta” ou “parede” em algum lugar da descrição. Não abre buracos em nada exceto portas e paredes. Francamente…!</p>'
    }),

    acessorioEspecifico({
      name: 'Pena da Criação',
      categoria: 'Menor',
      preco: 6000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}organizador-de-pergaminhos.webp`,
      page: 268,
      description: '<p>Esta pena, que brilha em tom roxo escuro, pertencia a um malafex — tipo de corvo mágico sagrado de Nimb. Conta como instrumentos de Ofício (escriba) aprimorado. Uma vez por cena, você pode gastar uma ação completa para desenhar um monstro em um pergaminho ou outra superfície que aceite tinta. Faça um teste de Ofício (escriba) com CD 10. Se passar, você lança o efeito básico de <em>Conjurar Monstro</em> sem gastar PM. Para cada 5 pontos pelos quais o resultado do teste exceder a CD, você recebe +1 PM para gastar em aprimoramentos. Você pode usar esse efeito mesmo sem ser treinado no Ofício apropriado (mas talvez o monstro invocado seja um pouco… esquisito).</p>',
      changes: [{ key: 'system.modificadores.pericias.geral', value: '2' }],
      effectDesc: 'Instrumento de Ofício (escriba) aprimorado: ative apenas em testes de Ofício (escriba) (+2).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Pergaminho da Verdade Cósmica',
      categoria: 'Menor',
      preco: 9000,
      espacos: 0.5,
      type: 'consumivel',
      tipo: 'pergaminho',
      img: `${IM}tomo-da-compreensao.webp`,
      page: 268,
      description: '<p>Este perigoso pergaminho contém uma revelação divina tão poderosa e terrível que pode destruir a mente do leitor (avisos a esse respeito estão gravados no estojo externo). Abrir e olhar o pergaminho exige fazer um teste de Vontade (CD 40). Nenhum tipo de habilidade ou efeito que conceda sucessos automáticos ou permita escolher 10 funciona para esse teste. Em caso de falha, sua mente se despedaça — você sofre o efeito debilidade de <em>Rogar Maldição</em>, em sua versão permanente. Contudo, em caso de sucesso, você pode imediatamente lançar <em>Intervenção Divina</em>, para qualquer divindade que deseje, sem precisar gastar ou sacrificar PM, independente do efeito que peça. Uma vez utilizado, o pergaminho se desfaz em cinzas; o mesmo acontece com a verdade revelada, sendo impossível uma mente mortal contê-la.</p>',
      tags: ['Item Mágico', 'Acessório', 'Consumível']
    }),

    acessorioEspecifico({
      name: 'Pérola da Nulificação Mágica',
      categoria: 'Menor',
      preco: 3000,
      espacos: 0.5,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}orbe-cristalina.webp`,
      page: 268,
      description: '<p>Quando é ativada (uma ação de movimento), esta pequena pérola multicolorida produz o efeito básico da magia <em>Campo Antimagia</em> ao redor de seu portador, com duração de cena (em vez de sustentada). Contudo, o item tem apenas uma utilização; quando o efeito termina, a pérola adquire tom acinzentado, perdendo seu poder.</p>'
    }),

    acessorioEspecifico({
      name: 'Pingente da Dor Partilhada',
      categoria: 'Média',
      preco: 15000,
      espacos: 0.5,
      img: `${IM}pingente.webp`,
      page: 268,
      description: '<p>Esta joia delicada, feita de prata escurecida, é ornamentada com um pequeno rubi em formato de lágrima, pulsando suavemente no ritmo do coração de seu portador. Quando um aliado em alcance curto se fere, você pode gastar 2 PM. Se fizer isso, o aliado não sofre o dano, mas você perde PV em quantidade igual ao dano que ele teria sofrido (após quaisquer efeitos que reduzam dano que seu aliado possua ou use, como RD ou Durão).</p>'
    }),

    acessorioEspecifico({
      name: 'Saco dos Ventos Silenciosos',
      categoria: 'Menor',
      preco: 3000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${GE}bolsa-de-po.webp`,
      page: 268,
      description: '<p>Este saco de algodão cru parece conter uma brisa constante. Quando aberto, libera um vento silencioso que pode ser usado para purificar ambientes, suavizar quedas ou aliviar calor extremo. Você pode lançar <em>Criar Elementos</em> (apenas ar), <em>Queda Suave</em> e <em>Suporte Ambiental</em> (apenas contra calor). Se já puder lançar qualquer dessas magias, seu custo diminui em –1 PM.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '-1' }],
      effectDesc: 'Ative ao lançar Criar Elementos (ar), Queda Suave ou Suporte Ambiental (calor) se já puder lançá-las (–1 PM).',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Sandálias de Valkaria',
      categoria: 'Média',
      preco: 12000,
      espacos: 1,
      img: `${IM}botas-aladas.webp`,
      page: 268,
      description: '<p>Estas sandálias leves permitem andar sobre qualquer superfície, incluindo água e neve. Você ignora terrenos difíceis, pode caminhar sobre líquidos (como o aprimoramento da magia <em>Libertação</em>) e recebe +5 em testes de Acrobacia para atravessar terreno escorregadio e em testes de Atletismo para escalar.</p>',
      changes: [
        { key: 'system.pericias.acro.outros', value: '5' },
        { key: 'system.pericias.atle.outros', value: '5' }
      ],
      effectDesc: '+5 em Acrobacia (terreno escorregadio) e Atletismo (escalar) — ative quando aplicável.',
      effectDisabled: true
    }),

    acessorioEspecifico({
      name: 'Tomo da Técnica Definitiva',
      categoria: 'Maior',
      preco: 30000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}tomo-da-compreensao.webp`,
      page: 268,
      description: '<p>Destinado a guerreiros que desenvolveram seu próprio Golpe Pessoal, este manual permite aprimorar ainda mais sua técnica. Estudar o tomo exige uma ação entre aventuras. Uma vez que você tenha feito isso, seu Golpe Pessoal recebe novos efeitos num total de até 2 PM, que não contam no limite para construí-lo e que não aumentam seu custo em PM. Quando sobe de nível e reconstrói seu golpe, você pode alterá-los. Se você possuir mais de um Golpe Pessoal, esse efeito se aplica apenas a um deles.</p>'
    }),

    acessorioEspecifico({
      name: 'Tomo dos Companheiros',
      categoria: 'Maior',
      preco: 45000,
      espacos: 1,
      type: 'tesouro',
      tipo: 'geral',
      img: `${IM}tomo-dos-grandes-pensamentos.webp`,
      page: 268,
      description: '<p>Diz-se que este livro volumoso veio da própria Biblioteca de Tanna-Toh, em seu reino divino. De tão poderosas suas histórias, os personagens às vezes escapam para a vida real. Você pode gastar uma ação completa e 3 PM para ler um trecho do livro e convocar um parceiro veterano de um tipo a sua escolha, que surge em um espaço desocupado adjacente. O parceiro dura até o fim do dia ou até você conjurar outro parceiro com o tomo.</p>'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. ITENS INTELIGENTES (livro pp. 269–270 / PDF pp. 271–272) — 4 referências
  //    (Itens inteligentes nomeados aparecem em Artefatos: Lorde Enxame e Slash Calliber)
  // ═══════════════════════════════════════════════════════════════════════════
  const itensInteligentes = [
    inteligenteRef({
      name: 'Item Mágico Inteligente (Regras Gerais)',
      img: `${IM}bola-de-cristal.webp`,
      page: 269,
      description: '<p>Objetos sencientes são raríssimos (menos de 1% dos itens mágicos) e devem ser tratados como NPCs. Tornar-se inteligente não altera a categoria de poder do item (menor, médio, maior ou artefato).</p><ul><li><strong>Nível:</strong> menor 9º; médio 13º; maior 17º; artefato 20º.</li><li><strong>Atributos:</strong> apenas mentais (For, Des e Con nulas). Role 3d6 para Int, Sab e Car (Tabela 1-1) e aplique os modificadores da Tabela 3-13.</li><li><strong>Pontos de Mana:</strong> nível + atributos mentais. O usuário pode gastá-los à razão de 2 PM do item por 1 PM. Inerte por 8h/dia recupera 1 PM/nível.</li><li><strong>Ego:</strong> soma dos atributos + modificadores da Tabela 3-15. Contrariar o item exige Vontade (CD = ego); falha impede a ação por 1 dia; falha por 10+ faz o item controlar o usuário por 1 dia.</li></ul>'
    }),

    inteligenteRef({
      name: 'Capacidades de Itens Inteligentes (Tabela 3-13)',
      img: `${IM}gema-da-telepatia.webp`,
      page: 270,
      description: '<table><thead><tr><th>d%</th><th>Atributos</th><th>Sentidos</th><th>Comunicação</th><th>Poderes Secundários</th></tr></thead><tbody>'
        + '<tr><td>01–25</td><td>Int –1, Sab +0, Car –2</td><td>Visão e audição normais</td><td>Empatia</td><td>Um menor</td></tr>'
        + '<tr><td>26–50</td><td>Int +0, Sab +1, Car –1</td><td>Visão e audição normais</td><td>Empatia</td><td>Dois menores</td></tr>'
        + '<tr><td>51–75</td><td>Int +1, Sab +2, Car +0</td><td>Visão no escuro</td><td>Fala</td><td>Dois menores e um maior</td></tr>'
        + '<tr><td>76–90</td><td>Int +2, Sab +3, Car +1</td><td>Percepção às cegas (curto)</td><td>Fala</td><td>Três menores e um maior</td></tr>'
        + '<tr><td>91–100</td><td>Int +3, Sab +4, Car +2</td><td>Percepção às cegas (médio)</td><td>Telepatia</td><td>Três menores e dois maiores</td></tr>'
        + '</tbody></table>'
    }),

    inteligenteRef({
      name: 'Poderes de Itens Inteligentes (Tabela 3-14)',
      img: `${IM}tomo-da-lideranca-influencia.webp`,
      page: 270,
      description: '<table><thead><tr><th>d%</th><th>Poder Menor</th><th>d%</th><th>Poder Maior</th></tr></thead><tbody>'
        + '<tr><td>01–10</td><td>Adaga Mental</td><td>01–08</td><td>Augúrio</td></tr>'
        + '<tr><td>11–15</td><td>Bênção (apenas no usuário)</td><td>09–14</td><td>Campo de Força</td></tr>'
        + '<tr><td>16–19</td><td>Compreensão</td><td>15–20</td><td>Círculo da Justiça</td></tr>'
        + '<tr><td>20–22</td><td>Controlar Plantas</td><td>21–26</td><td>Condição</td></tr>'
        + '<tr><td>23–26</td><td>Criar Ilusão</td><td>27–31</td><td>Controlar Fogo</td></tr>'
        + '<tr><td>27–31</td><td>Disfarce Ilusório</td><td>32–40</td><td>Curar Ferimentos</td></tr>'
        + '<tr><td>32–33</td><td>Escuridão</td><td>41–45</td><td>Desespero Esmagador</td></tr>'
        + '<tr><td>34–36</td><td>Hipnotismo</td><td>46–50</td><td>Globo da Verdade de Gwen</td></tr>'
        + '<tr><td>37–40</td><td>Visão Mística</td><td>51–55</td><td>Ligação Telepática</td></tr>'
        + '<tr><td>41–45</td><td>Vitalidade Fantasma</td><td>56–60</td><td>Localização</td></tr>'
        + '<tr><td>46–55</td><td>Treinado em Conhecimento e Religião</td><td>61–65</td><td>Purificação</td></tr>'
        + '<tr><td>56–65</td><td>Treinado em Diplomacia e Nobreza</td><td>66–75</td><td>Raio Solar</td></tr>'
        + '<tr><td>66–75</td><td>Treinado em Enganação e Jogatina</td><td>76–80</td><td>Soco de Arsenal</td></tr>'
        + '<tr><td>76–80</td><td>Treinado em Intimidação e Sobrevivência</td><td>81–85</td><td>Sopro das Uivantes</td></tr>'
        + '<tr><td>81–90</td><td>Treinado em Intuição e Percepção</td><td>86–90</td><td>Velocidade</td></tr>'
        + '<tr><td>91–100</td><td>Treinado em Misticismo</td><td>91–100</td><td>+1 em um atributo aleatório do usuário</td></tr>'
        + '</tbody></table><p>Resultados duplicados são ignorados e rolados novamente.</p>'
    }),

    inteligenteRef({
      name: 'Ego de Itens Inteligentes (Tabela 3-15)',
      img: `${IM}coroa.webp`,
      page: 270,
      description: '<table><thead><tr><th>Característica do Item</th><th>Pontos de Ego</th></tr></thead><tbody>'
        + '<tr><td>Item menor</td><td>5</td></tr>'
        + '<tr><td>Item médio</td><td>10</td></tr>'
        + '<tr><td>Item maior</td><td>15</td></tr>'
        + '<tr><td>Artefato</td><td>20</td></tr>'
        + '<tr><td>Cada ponto de atributo</td><td>+1</td></tr>'
        + '<tr><td>Cada poder menor</td><td>+1</td></tr>'
        + '<tr><td>Cada poder maior</td><td>+2</td></tr>'
        + '<tr><td>Comunicação por fala</td><td>+1</td></tr>'
        + '<tr><td>Comunicação por telepatia</td><td>+2</td></tr>'
        + '</tbody></table>'
    })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. ITENS AMALDIÇOADOS (livro pp. 271–273 / PDF pp. 273–275) — 32 maldições
  //    (15 maldições de armas + 17 maldições de armaduras, escudos e acessórios)
  // ═══════════════════════════════════════════════════════════════════════════
  const maldicoesArmas = [
    maldicaoEntry({ name: 'Maldição de Arma: Acalentadora', scope: 'Arma', img: `${EQ}maca.webp`, page: 271, description: '<p>A arma tem a estranha tendência de socorrer os aflitos… mas apenas os aflitos errados. Sempre que você acerta um ataque em um inimigo que esteja sofrendo uma condição negativa, você remove essa condição.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Avarenta', scope: 'Arma', img: `${EQ}espada-curta.webp`, page: 271, description: '<p>Reduza todo dano causado pela arma para o múltiplo de 10 mais próximo (ex.: 15 vira 10; 29 vira 20).</p>' }),
    maldicaoEntry({
      name: 'Maldição de Arma: Bailarina',
      scope: 'Arma',
      img: `${EQ}florete.webp`,
      page: 271,
      description: '<p>Sempre que quiser se mover em combate, precisa passar em um teste de Atuação (CD 10 + seu nível) ou não consegue se mover. Além disso, seu deslocamento é diminuído à metade.</p>',
      changes: [{ key: 'system.attributes.movement.walk.base', mode: 1, value: '0.5' }],
      effectDesc: 'Maldição Bailarina: deslocamento reduzido à metade.'
    }),
    maldicaoEntry({ name: 'Maldição de Arma: Carente', scope: 'Arma', img: `${EQ}adaga.webp`, page: 271, description: '<p>Se <em>Purificação</em> (+3 PM) for lançada sobre você e você soltar o item, ele reaparece em sua mão 1d4 rodadas depois! <em>Lendas e Histórias</em> revela como livrar-se dele em definitivo.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Frustrante', scope: 'Arma', img: `${EQ}clava.webp`, page: 271, description: '<p>Quando você erra um ataque com a arma, fica frustrado; se já estiver frustrado, fica esmorecido. Só é anulado com acerto crítico (um por condição), mas volta ao errar novamente.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Hesitante', scope: 'Arma', img: `${EQ}cimitarra.webp`, page: 271, description: '<p>Sempre que fizer um acerto crítico, deve rolar novamente o ataque para confirmá-lo; se errar, vira acerto normal.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Indecisa', scope: 'Arma', img: `${EQ}mangual.webp`, page: 271, description: '<p>Se houver mais de um inimigo em combate, você deve sempre decidir aleatoriamente qual deles atacar em sua rodada, mesmo que precise gastar toda a rodada se deslocando.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Isenta', scope: 'Arma', img: `${EQ}chicote.webp`, page: 271, description: '<p>Sempre que você causa uma condição negativa a um inimigo, sofre essa mesma condição.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Mendicante', scope: 'Arma', img: `${EQ}foice.webp`, page: 271, description: '<p>Você precisa gastar 1 tibar sempre que fizer um ataque comum com ela, ou 1 TO por ataque se quiser usar qualquer habilidade com a arma.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Preguiçosa', scope: 'Arma', img: `${EQ}tacape.webp`, page: 272, description: '<p>Você só pode atacar com a arma em rodadas alternadas e não pode fazer nenhum outro tipo de ataque nas rodadas em que não está atacando com ela.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Pró-Criatura', scope: 'Arma', img: `${EQ}lanca.webp`, page: 272, description: '<p>Sempre que causa dano a um inimigo de um determinado tipo de criatura, a arma em vez disso cura a mesma quantidade de PV.</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Pueril/Idosa', scope: 'Arma', img: `${EQ}bordao.webp`, page: 272, description: '<p>A cada combate, a arma faz você rejuvenescer ou envelhecer um ano (definido aleatoriamente ao encontrar a arma; veja <em>Tormenta20</em>, p. 108 ou p. 288).</p>' }),
    maldicaoEntry({
      name: 'Maldição de Arma: Temerária',
      scope: 'Arma',
      img: `${EQ}machado-de-guerra.webp`,
      page: 272,
      description: '<p>Esta arma balança em suas mãos, deixando sua guarda aberta no pior momento possível. Você sofre –2 na Defesa.</p>',
      changes: [{ key: 'system.attributes.defesa.outros', value: '-2' }],
      effectDesc: 'Maldição Temerária: –2 na Defesa.'
    }),
    maldicaoEntry({ name: 'Maldição de Arma: Trágica', scope: 'Arma', img: `${EQ}montante.webp`, page: 272, description: '<p>Se o grupo usa a regra de Falhas Críticas (p. 300), role duas vezes e o mestre escolhe o pior resultado. Caso contrário, você é obrigado a usá-la (uma rolagem por falha crítica).</p>' }),
    maldicaoEntry({ name: 'Maldição de Arma: Vaidosa', scope: 'Arma', img: `${EQ}espada-longa.webp`, page: 272, description: '<p>Você precisa gastar 1 hora no início de cada dia bajulando-a e polindo sua lâmina. Caso contrário, não pode atacar com a arma nem de qualquer outra forma (inclui armas naturais e ataques desarmados).</p>' })
  ];

  const maldicoesProtecoes = [
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Amargo', scope: 'Armadura/Escudo/Acessório', img: `${IM}pocao-granada.webp`, page: 272, description: '<p>Você precisa passar em Vontade (CD 20) para usar qualquer item ingerido e, diariamente, para se alimentar o suficiente (falha impõe fome e sede).</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Antipático', scope: 'Armadura/Escudo/Acessório', img: `${IM}coroa.webp`, page: 272, description: '<p>Todos os NPCs que você encontra pela primeira vez têm atitude uma categoria pior com relação a você.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Carente', scope: 'Armadura/Escudo/Acessório', img: `${IM}anel.webp`, page: 272, description: '<p>Como a maldição de arma Carente: mesmo após <em>Purificação</em> (+3 PM), o item retorna em 1d4 rodadas.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Cético', scope: 'Armadura/Escudo/Acessório', img: `${IM}chapeu-do-disfarse.webp`, page: 272, description: '<p>Sempre que lançar uma magia, deve passar em Misticismo (arcana) ou Religião (divina) contra a CD da magia; se falhar, a magia falha e os PM são gastos mesmo assim.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Conspurcador', scope: 'Armadura/Escudo/Acessório', img: `${IM}simbolo-abencoado.webp`, page: 272, description: '<p>Qualquer item consumível imbuído de magia divina (como água benta ou poção divina) que você toque perde suas propriedades permanentemente.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Desastrado', scope: 'Armadura/Escudo/Acessório', img: `${IM}botas-velozes.webp`, page: 272, description: '<p>Em combate, sempre que se mover deve passar em Acrobacia (CD 10 + seu nível) ou fica caído.</p>' }),
    maldicaoEntry({
      name: 'Maldição de Proteção/Acessório: Desengonçado',
      scope: 'Armadura/Escudo/Acessório',
      img: `${EQ}armadura-completa.webp`,
      page: 272,
      description: '<p>O item é muito mais pesado e desajeitado do que deveria: ocupa +2 espaços que o normal.</p>',
      changes: [{ key: 'system.attributes.carga.bonus', value: '-2' }],
      effectDesc: 'Maldição Desengonçado: –2 de capacidade de carga (item ocupa +2 espaços).'
    }),
    maldicaoEntry({
      name: 'Maldição de Proteção/Acessório: Desleixado',
      scope: 'Armadura/Escudo/Acessório',
      img: `${GE}andrajos-de-aldeao.webp`,
      page: 272,
      description: '<p>Você sempre parece sujo e descabelado, sofrendo –5 em todas as perícias baseadas em Carisma. Sua entrada pode ser barrada em ambientes refinados.</p>',
      changes: [
        { key: 'system.pericias.ades.outros', value: '-5' },
        { key: 'system.pericias.atua.outros', value: '-5' },
        { key: 'system.pericias.dipl.outros', value: '-5' },
        { key: 'system.pericias.enga.outros', value: '-5' },
        { key: 'system.pericias.inti.outros', value: '-5' },
        { key: 'system.pericias.joga.outros', value: '-5' },
        { key: 'system.pericias.nobr.outros', value: '-5' }
      ],
      effectDesc: 'Maldição Desleixado: –5 em todas as perícias baseadas em Carisma.'
    }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Do Contra', scope: 'Armadura/Escudo/Acessório', img: `${EQ}escudo-pesado.webp`, page: 272, description: '<p>Quando um aliado lança uma magia em você, é obrigado a fazer um teste de Vontade (CD da magia) sem poder falhar voluntariamente; se passar, evita os efeitos.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Esfomeado', scope: 'Armadura/Escudo/Acessório', img: `${IM}cinto-do-campeao.webp`, page: 272, description: '<p>Você precisa consumir o dobro de comida por dia e duas unidades de qualquer item ingerido (gastando as ações) para que ele tenha efeito.</p>' }),
    maldicaoEntry({
      name: 'Maldição de Proteção/Acessório: Exaustivo',
      scope: 'Armadura/Escudo/Acessório',
      img: `${EQ}loriga-segmentada.webp`,
      page: 273,
      description: '<p>O custo em pontos de mana de suas habilidades aumenta em +1 PM.</p>',
      changes: [{ key: 'system.modificadores.custoPM', value: '1' }],
      effectDesc: 'Maldição Exaustivo: +1 PM no custo de suas habilidades.'
    }),
    maldicaoEntry({
      name: 'Maldição de Proteção/Acessório: Fotofóbico',
      scope: 'Armadura/Escudo/Acessório',
      img: `${IM}elmo-teletransporte.webp`,
      page: 273,
      description: '<p>Sempre que está em ambiente com iluminação normal, você fica ofuscado e não recebe nenhum bônus para enxergar no escuro.</p>',
      changes: [
        { key: 'system.modificadores.ataque.geral', value: '-2' },
        { key: 'system.pericias.perc.outros', value: '-2' }
      ],
      effectDesc: 'Maldição Fotofóbico (ofuscado em luz normal): –2 em ataque e Percepção.',
      effectDisabled: true
    }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Ignorante', scope: 'Armadura/Escudo/Acessório', img: `${IM}tiara.webp`, page: 273, description: '<p>Sempre que for fazer qualquer teste (inclui ataques e resistências), deve primeiro passar em Inteligência (CD 10 + seu nível) ou sofre falha automática.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Maroto', scope: 'Armadura/Escudo/Acessório', img: `${IM}luvas-da-delicadeza.webp`, page: 273, description: '<p>Sempre que for sacar um item, decida aleatoriamente qual item carregado foi sacado (exceto itens vestidos).</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Modesto', scope: 'Armadura/Escudo/Acessório', img: `${IM}manto-elfico.webp`, page: 273, description: '<p>Sempre que fizer um teste da perícia na qual tem o maior modificador (exceto Luta e Pontaria), role dois dados e fique com o pior resultado.</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Perdulário', scope: 'Armadura/Escudo/Acessório', img: `${IM}amuleto.webp`, page: 273, description: '<p>Você perde 10% de todo dinheiro carregado a cada semana (ou um item aleatório caso não carregue dinheiro).</p>' }),
    maldicaoEntry({ name: 'Maldição de Proteção/Acessório: Surrupiado', scope: 'Armadura/Escudo/Acessório', img: `${IM}manto-da-resistencia.webp`, page: 273, description: '<p>O item assume a aparência de algo que pertence a alguém importante no local. Esconder o item exige um teste de Ladinagem para ocultar por cena.</p>' })
  ];

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. ARTEFATOS (livro pp. 274–277 / PDF pp. 276–279) — 8 artefatos únicos
  // ═══════════════════════════════════════════════════════════════════════════
  const artefatos = [
    magicArmor({
      name: 'A Armadura de Crânio Negro',
      isShield: false,
      tipo: 'leve',
      defesa: 14,
      penalidade: 0,
      espacos: 5,
      preco: 0,
      img: `${IM}carapaca-demoniaca.webp`,
      page: 274,
      description: '<p><strong>Base:</strong> Armadura completa fortificada guardiã macabra (conta como armadura leve com PDA 0; +10 Def + guardiã +4 Def).</p><p>Este artefato pertencia ao primeiro algoz da Tormenta, Crânio Negro. Suas placas deslizam sozinhas para proteger e facilitar acrobacias: conta como uma armadura leve com penalidade de armadura 0. <strong>Efeito Colateral:</strong> no início de cada combate, faça um teste de Vontade (CD 25) ou fica atordoado por 1 rodada.</p><p><strong>Melhoria Macabra:</strong> +2 em Intimidação e –2 em Diplomacia. <strong>Fortificada:</strong> 50% de chance de ignorar críticos e ataques furtivos.</p>'
    }, {
      tags: ['Artefato', 'Item Mágico'],
      folderPath: ['Artefatos'],
      extraEffects: [passiveEffect(
        'A Armadura de Crânio Negro (Macabra)',
        `${IM}carapaca-demoniaca.webp`,
        '+2 em Intimidação e –2 em Diplomacia (melhoria macabra).',
        [
          { key: 'system.pericias.inti.outros', value: '2' },
          { key: 'system.pericias.dipl.outros', value: '-2' }
        ]
      )]
    }),

    magicArmor({
      name: 'O Escudo Impérvio',
      isShield: true,
      tipo: 'escudo',
      defesa: 8,
      penalidade: -2,
      espacos: 2,
      preco: 0,
      img: `${IM}baluarte-anao.webp`,
      page: 274,
      description: '<p><strong>Base:</strong> Escudo pesado (liga impossível de adamante e mitral).</p><p>Um dos primeiros artefatos conquistados por Mestre Arsenal, adornado com uma carranca monstruosa. O Escudo Impérvio é um escudo pesado que fornece <strong>+8 na Defesa</strong>, <strong>+5 em testes de resistência</strong> e <strong>redução de dano 30</strong>.</p>'
    }, {
      tags: ['Artefato', 'Item Mágico'],
      folderPath: ['Artefatos'],
      extraEffects: [passiveEffect(
        'O Escudo Impérvio (Resistências & RD 30)',
        `${IM}baluarte-anao.webp`,
        '+5 em testes de resistência e redução de dano 30.',
        [
          { key: 'system.pericias.fort.outros', value: '5' },
          { key: 'system.pericias.refl.outros', value: '5' },
          { key: 'system.pericias.vont.outros', value: '5' },
          { key: 'system.tracos.resistencias.dano.bonus', value: '30' }
        ]
      )]
    }),

    magicWeapon({
      name: 'O Kailash',
      empunhadura: 'uma',
      dano: '1d4',
      tipoDano: 'impacto',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'arremesso',
      proficiencia: 'exotica',
      preco: 0,
      espacos: 1,
      img: `${EQ}mangual.webp`,
      page: 275,
      description: '<p><strong>Base:</strong> Boleadeira precisa de arremesso dilacerante flamejante magnífica.</p><p>A icônica arma hynne de Leon e Sandro Galtran. Possui as seguintes habilidades:</p><ul><li><strong>Captura:</strong> +5 em testes de manobra para agarrar à distância; contra criaturas Pequenas ou menores, pode agarrar alvos adjacentes com um único teste.</li><li><strong>Arrastar:</strong> ação de movimento para fazer novo teste de agarrar e arrastar criaturas agarradas até 9m em qualquer direção.</li><li><strong>Nova Arma:</strong> sob comando, transforma-se em maça-estrela anticriatura (mortos-vivos), picareta anticriatura (gigantes) ou lança anticriatura (dragões), mantendo todos os demais encantos e poderes.</li></ul>',
      effects: [passiveEffect(
        'O Kailash (Captura: +5 agarrar à distância)',
        `${EQ}mangual.webp`,
        '+5 em testes de manobra para agarrar à distância (ative ao agarrar).',
        [{ key: 'system.pericias.pont.outros', value: '5' }],
        { disabled: true }
      )]
    }, {
      atkBonus: 4,
      dmgBonus: 4,
      extraDice: { formula: '1d6', tipo: 'fogo' },
      attackSkill: 'pont',
      tags: ['Artefato', 'Item Mágico'],
      folderPath: ['Artefatos']
    }),

    magicWeapon({
      name: 'Lorde Enxame',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: `${IM}espada-sortuda.webp`,
      page: 275,
      description: '<p><strong>Base:</strong> Espada longa certeira cruel anticriatura (humanoides) magnífica venenosa.</p><p>Artefato senciente maligno cujo corpo falso era feito de milhares de insetos. Seu usuário pode lançar a magia <em>Legião</em> (CD Car), apenas em criaturas de natureza insetoide (inclui alguns kaiju).</p><p><strong>Arma Inteligente:</strong> Artefato (nível 20); Ego 39, Int 5, Sab 2, Car 4 e 31 PM; Perícias Conhecimento +21, Enganação +20, Percepção +18; Magias <em>Compreensão</em>, <em>Enxame de Pestes</em>, <em>Visão Mística</em> (CD 25, atributo-chave Inteligência). Capaz de falar e possui percepção às cegas (médio).</p>'
    }, {
      atkBonus: 5,
      dmgBonus: 5,
      tags: ['Artefato', 'Item Mágico', 'Item Inteligente'],
      folderPath: ['Artefatos'],
      effects: [
        passiveEffect(
          'Lorde Enxame — Anticriatura (Humanoides, +2d8)',
          `${IM}espada-sortuda.webp`,
          'Ative ao atacar humanoides (encanto anticriatura; +2d8 de dano extra e 1×/rodada pode gastar 2 PM para atacar novamente ou usar efeito venenoso).',
          [{ key: 'system.modificadores.dano.cac', value: '2d8' }],
          { disabled: true }
        )
      ]
    }),

    makeGearEntry({
      name: 'O Monóculo da Verdade',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 0,
      espacos: 0.5,
      img: `${GE}luneta.webp`,
      page: 276,
      tags: ['Artefato', 'Item Mágico'],
      folderPath: ['Artefatos'],
      description: '<p><strong>Categoria:</strong> Artefato (Único)</p><p>Forjado em Ahlen para Orestes Rigaud, o Longevo, e mais tarde vendido a Mestre Arsenal. O usuário recebe <strong>+10 PM</strong> (apenas após um dia de uso) e <strong>+10 em Iniciativa, Intuição e Percepção</strong>. Além disso, pode lançar <em>Orientação</em> e <em>Visão da Verdade</em> usando aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível.</p>',
      effects: [passiveEffect(
        'O Monóculo da Verdade',
        `${GE}luneta.webp`,
        '+10 PM (após um dia de uso) e +10 em Iniciativa, Intuição e Percepção.',
        [
          { key: 'system.attributes.pm.bonus.total', value: '10' },
          { key: 'system.pericias.inic.outros', value: '10' },
          { key: 'system.pericias.intu.outros', value: '10' },
          { key: 'system.pericias.perc.outros', value: '10' }
        ]
      )]
    }),

    magicWeapon({
      name: 'Slash Calliber',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: `${IM}vingadora-sagrada.webp`,
      page: 276,
      description: '<p><strong>Base:</strong> Espada longa certeira cruel elétrica formidável.</p><p>Conhecida como “a Iniciadora de Guerras”, Slash Calliber é uma espada sarcástica e inconveniente. Você pode lançar <em>Relâmpago</em> (ou reduz seu custo em –1 PM).</p><p><strong>Arma Inteligente:</strong> Artefato (nível 20); Ego 31, Int 1, Sab –1, Car 5 e 25 PM; Perícias Enganação +21, Intimidação +21, Intuição +18, Percepção +18; Magias <em>Compreensão</em>, <em>Relâmpago</em> (CD 25, atributo-chave Carisma). Capaz de falar (mais do que devia) e possui visão no escuro.</p>',
      effects: [passiveEffect(
        'Slash Calliber (–1 PM em Relâmpago)',
        `${IM}vingadora-sagrada.webp`,
        'Se já puder lançar Relâmpago, reduz seu custo em –1 PM.',
        [{ key: 'system.modificadores.custoPM', value: '-1' }],
        { disabled: true }
      )]
    }, {
      atkBonus: 3,
      dmgBonus: 3,
      extraDice: { formula: '1d6', tipo: 'eletricidade' },
      tags: ['Artefato', 'Item Mágico', 'Item Inteligente'],
      folderPath: ['Artefatos']
    }),

    magicWeapon({
      name: 'A Vingança de Khinlanas',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 2,
      img: `${IM}arco-do-juramento.webp`,
      page: 277,
      description: '<p><strong>Base:</strong> Arco longo atroz preciso pungente magnífico (+6 em ataque e dano).</p><p>O arco sagrado do último rei élfico de Lenórienn, ofertado pela própria Glórienn. Se você for elfo e/ou devoto de Glórienn, recebe um bônus adicional cumulativo de +1 em testes de ataque e rolagens de dano (+2 se for ambos). Além disso, você soma seu Carisma ao dano.</p>',
      effects: [
        passiveEffect(
          'A Vingança de Khinlanas (Elfo OU Devoto de Glórienn: +1)',
          `${IM}arco-do-juramento.webp`,
          'Se for elfo OU devoto de Glórienn, recebe +1 adicional em ataque e dano.',
          [
            { key: 'system.modificadores.ataque.geral', value: '1' },
            { key: 'system.modificadores.dano.geral', value: '1' }
          ],
          { disabled: true }
        ),
        passiveEffect(
          'A Vingança de Khinlanas (Elfo E Devoto de Glórienn: +2)',
          `${IM}arco-do-juramento.webp`,
          'Se for elfo E devoto de Glórienn, recebe +2 adicional em ataque e dano.',
          [
            { key: 'system.modificadores.ataque.geral', value: '2' },
            { key: 'system.modificadores.dano.geral', value: '2' }
          ],
          { disabled: true }
        )
      ]
    }, {
      atkBonus: 6,
      dmgBonus: 6,
      attackSkill: 'pont',
      tags: ['Artefato', 'Item Mágico'],
      folderPath: ['Artefatos']
    }),

    magicWeapon({
      name: 'Wakizashi da Morte',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: `${EQ}espada-curta.webp`,
      page: 277,
      description: '<p><strong>Base:</strong> Espada curta formidável.</p><p>A espada sagrada de execução do Império de Jade (脇座死, “morte ao lado”). Qualquer criatura inteligente (Int –3 ou maior) que veja seu reflexo na lâmina enxerga o momento da própria morte e recebe +2 na Defesa e em testes de resistência. Quando o evento profetizado se aproxima, porém, ela sofre –10 na Defesa e em testes de resistência, e qualquer ataque que a acerte é um crítico automático. Quando a morte prevista não envolve combate, os efeitos mudam (ex.: +5 em Fortitude contra doenças, mas falha automaticamente ao contatar a peste profetizada). Caso a causa seja completamente eliminada, o futuro pode mudar.</p>',
      effects: [
        passiveEffect(
          'Wakizashi da Morte (Profecia: +2 Def e Resistências)',
          `${EQ}espada-curta.webp`,
          'Após ver seu reflexo na lâmina, recebe +2 na Defesa e em testes de resistência.',
          [
            { key: 'system.attributes.defesa.outros', value: '2' },
            { key: 'system.pericias.fort.outros', value: '2' },
            { key: 'system.pericias.refl.outros', value: '2' },
            { key: 'system.pericias.vont.outros', value: '2' }
          ],
          { disabled: true }
        ),
        passiveEffect(
          'Wakizashi da Morte (Evento Profetizado: –10 Def e Resistências)',
          `${EQ}espada-curta.webp`,
          'Quando o evento profetizado se aproxima: –10 na Defesa e em testes de resistência.',
          [
            { key: 'system.attributes.defesa.outros', value: '-10' },
            { key: 'system.pericias.fort.outros', value: '-10' },
            { key: 'system.pericias.refl.outros', value: '-10' },
            { key: 'system.pericias.vont.outros', value: '-10' }
          ],
          { disabled: true }
        )
      ]
    }, {
      atkBonus: 2,
      dmgBonus: 2,
      tags: ['Artefato', 'Item Mágico'],
      folderPath: ['Artefatos']
    })
  ];

  return [
    ...armasEspecificas,
    ...armadurasEscudosEspecificos,
    ...esotericosEspecificos,
    ...acessoriosEspecificos,
    ...itensInteligentes,
    ...maldicoesArmas,
    ...maldicoesProtecoes,
    ...artefatos
  ];
}

module.exports = buildItemsMagicos;
