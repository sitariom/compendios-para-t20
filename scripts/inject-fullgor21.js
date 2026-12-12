#!/usr/bin/env node
/**
 * Injeção Canônica Integral de Fúlgor dos Deuses — Edição 21: A Cripta de Keenn (RT20-021)
 *
 * Fonte: `catalogo/materiais/RT20-021/{extracao.json,digest.md}` (PDF RT20-21.pdf, 31 páginas).
 * Toda ficha, habilidade, tabela de perícia e resultado de tabela desta injeção é
 * transcrição verbatim do digest (que já foi conferido contra o PDF, com página).
 *
 * Packs (hierárquicos) em `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-21/`:
 *  - rt20-021-ameacas  (Actor)        7 documentos: 5 npc + 2 hazard
 *  - rt20-021-diarios  (JournalEntry) fld021DiarioCrip (7 páginas)
 *  - rt20-021-tabelas  (RollTable)    2 tabelas d6 (Encontros Aleatórios, Guerreiro Congelado)
 *  - rt20-021-macros   (Macro)        fld021MacroRunas (script v12–v14)
 *
 * Nenhum pack de itens/parceiros é criado: o digest (§4 e §9) registra que a edição
 * NÃO traz fichas de item (nenhum bloco de equipamento/artefato/consumível com
 * estatísticas) nem statblock de parceiro (Thalgrimm tem apenas texto descritivo).
 *
 * Observações de fidelidade registradas no digest e refletidas aqui:
 *  - As cinco fichas não trazem linha de PM (§9.1) → `pm = 0`.
 *  - Nenhuma ficha declara CD de magia (§9.3) → `attributes.cd = 0`, exceto o
 *    Protetor Fullgori, cuja única CD declarada é a da Aura Fullgori (Vontade CD 16).
 *  - Não há campo "role"/patamar nas fichas (§9.2) → `papel = 'padrao'` (padrão do sistema).
 *  - ND da Cicatriz de Keenn: o digest registra um único rótulo `ND 1/2` na p. 26
 *    (deslocado para o bloco do Guardião das Cinzas). O rótulo é tratado como
 *    etiqueta de ficha das duas entradas contíguas da p. 26 — nunca dentro do
 *    texto de habilidade —, conforme o ator canônico do mesmo material já registrado
 *    em `scripts/avrl-runner.js` (MONITORED_EQUIPAMENTOS, bloco "Fúlgor #25 e anteriores").
 *  - Linha de Equipamento: segue a normalização canônica já publicada em
 *    `scripts/avrl-runner.js` (MONITORED_EQUIPAMENTOS), que é o texto do PDF sem o
 *    aparte bibliográfico "(ou inscrita, se tiver o livro Deuses de Arton, p. 54)".
 *  - Resíduos literais do PDF preservados (`Aura Protetora … testes de resistência. e`).
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower,
  buildNpcActor,
  buildHazardActor,
  buildCanonicalBiography
} = require('./create-entry');

const ED021_PACKS_DIR = path.join(
  __dirname,
  '..',
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-21'
);

const TOKENS_DIR = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_ICONS = 'systems/tormenta20/icons/';

const FONTE = 'Fúlgor dos Deuses — Edição 21 (RT20-021)';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

async function openHierarchicalPack(packName) {
  const packDir = path.join(ED021_PACKS_DIR, packName);
  fs.mkdirSync(packDir, { recursive: true });
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS (rt20-021-ameacas)
// ============================================================================

/** Gorlogg do Rancor — Animal Grande, ND 1 (p. 25). */
function buildGorloggDoRancor() {
  const atributos = { for: 5, des: 2, con: 5, int: -4, sab: 1, car: -2 };
  const pericias = buildSkills(1, atributos, {
    inic: 4,
    perc: 3,
    fort: 5,
    refl: 2,
    vont: 0,
    atle: 7
  });
  const tracos = buildTracos({
    tamanho: 'gra',
    icCustom: 'imunidade a efeitos baseados em visão'
  });

  const items = [
    buildWeaponAttack({
      name: 'Mordida',
      img: SYSTEM_ICONS + 'itens/equipamentos/ataque-desarmado.webp',
      dano: '2d6+4',
      tipoDano: 'corte',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Mordida +8 (2d6+4, x3).</p>',
      flavorPhrase: 'Seus olhos não mais observam. Todos os outros sentidos estão afiados. Prontos para caçar através do ódio.',
      flavorAction:
        'Aqui, o próprio rancor de Keenn ao morrer tornou-os cegos, mas ainda capazes de perceber — e odiar — suas presas.'
    }),
    buildSpecialPower({
      name: 'Agarrar Aprimorado',
      img: SYSTEM_ICONS + 'poderes/ameacas/agarrar.webp',
      execucao: 'free',
      custo: 0,
      description: '<p>(Livre) Mordida (teste +12).</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Gorlogg do Rancor',
    citacao:
      'Seus olhos não mais observam. Todos os outros sentidos estão afiados. Prontos para caçar através do ódio.',
    observador:
      'Aqui, o próprio rancor de Keenn ao morrer tornou-os cegos, mas ainda capazes de perceber — e odiar — suas presas.',
    observadorAutor: 'Revista Tormenta 20 #21 (RT20-021), p. 9',
    descricao:
      'integra o encontro "Criaturas. Gorloggs do rancor x3 (p. 22)". Estes gorloggs usam uma versão diferente da ficha presente no livro básico Tormenta20. Um teste de Adestramento, Investigação ou Sobrevivência (CD 15) revela as diferenças (veja no fim da aventura).',
    fonte: FONTE + ', p. 25'
  });

  return buildNpcActor({
    id: 'fld021GorloggRan',
    name: 'Gorlogg do Rancor',
    img: SYSTEM_ICONS + 'itens/gerais/gorlogg.webp',
    nd: '1',
    // A ficha do PDF não declara CD alguma (§9.3): registrado como ausente.
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'ani',
    raca: 'Animal',
    tamanho: 'gra',
    deslocamento: '12m (8q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 16, max: 16 },
      pm: { value: 0, max: 0 },
      defesa: { value: 14, base: 12 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'imunidade a efeitos baseados em visão',
    pericias,
    items,
    ataquescac: 'Mordida +8 (2d6+4, x3)',
    tokenTexture: TOKENS_DIR + 'tres-goblins-em-um-gorlogg.png',
    biography
  });
}

/** Cicatriz de Keenn — Humanoide (humano) Médio (p. 26). */
function buildCicatrizDeKeenn() {
  const atributos = { for: 2, des: 1, con: 2, int: -1, sab: -2, car: -1 };
  const pericias = buildSkills(0.5, atributos, {
    inic: 3,
    perc: 0,
    fort: 6,
    refl: 3,
    vont: -1
  });
  const tracos = buildTracos({ tamanho: 'med' });

  const items = [
    buildWeaponAttack({
      name: 'Espada longa',
      img: SYSTEM_ICONS + 'itens/equipamentos/espada-longa.webp',
      dano: '1d8+3',
      tipoDano: 'corte',
      criticoMargem: 19,
      periciaAtaque: 'luta',
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Espada longa +7 (1d8+3, 19).</p>',
      flavorPhrase: 'O trono foi tomado. Mas a espada ainda está manchada com o sangue certo. E ainda corta.'
    }),
    buildWeaponAttack({
      name: 'Machado de batalha',
      img: SYSTEM_ICONS + 'itens/equipamentos/machado-de-batalha.webp',
      dano: '1d8+3',
      tipoDano: 'corte',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Machado de batalha +7 (1d8+3, x3).</p>',
      flavorPhrase: 'O trono foi tomado. Mas a espada ainda está manchada com o sangue certo. E ainda corta.'
    }),
    buildWeaponAttack({
      name: 'Azagaia',
      img: SYSTEM_ICONS + 'itens/equipamentos/azagaia.webp',
      dano: '1d6+3',
      tipoDano: 'perfuracao',
      alcance: 'short',
      periciaAtaque: 'luta',
      description: '<p><strong>À Distância:</strong> Azagaia +6 (1d6+3).</p>',
      flavorPhrase: 'O trono foi tomado. Mas a espada ainda está manchada com o sangue certo. E ainda corta.'
    }),
    buildSpecialPower({
      name: 'Escarificação Ritualística',
      img: SYSTEM_ICONS + 'poderes/ameacas/odio-puro.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando causa ou sofre dano, o cicatriz de Keenn recebe um bônus cumulativo de +2 em testes de ataque e rolagens de dano até o fim da cena. O bônus some se o cicatriz de Keenn passar 1 rodada sem causar ou sofrer dano.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Cicatriz de Keenn',
    citacao: 'O trono foi tomado. Mas a espada ainda está manchada com o sangue certo. E ainda corta.',
    observador: 'Os bárbaros não são mercenários, mas são ritualistas desesperados.',
    observadorAutor: 'Revista Tormenta 20 #21 (RT20-021), p. 11',
    descricao:
      'guarda a entrada da cripta: "Criatura. Cicatriz de Keenn (p. 23)." (p. 8) e "Criaturas. Cicatrizes de Keenn x2d6 (p. 23)." (p. 10). Um teste de Diplomacia ou Religião mencionando preceitos de Keenn (CD 15) faz todos os bárbaros hesitarem.',
    fonte: FONTE + ', p. 26'
  });

  const built = buildNpcActor({
    id: 'fld021CicatrizKe',
    name: 'Cicatriz de Keenn',
    img: SYSTEM_ICONS + 'ameacas/cultista-da-traicao.png',
    nd: '1/2',
    // Nenhuma CD declarada na ficha (§9.3).
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: '',
    tesouro: 'Metade.',
    equipamento: 'Azagaia x6, espada longa, machado de batalha.',
    atributos,
    attributes: {
      pv: { value: 8, max: 8 },
      pm: { value: 0, max: 0 },
      defesa: { value: 12, base: 11 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: '',
    pericias,
    items,
    ataquescac: 'Espada longa +7 (1d8+3, 19) e machado de batalha +7 (1d8+3, x3)',
    ataquesad: 'Azagaia +6 (1d6+3)',
    tokenTexture: TOKENS_DIR + 'capanga-de-deenar.png',
    biography
  });

  // A ficha não traz linha de sentidos; o builder usa "visão no escuro" como
  // default. Preservamos a ausência declarada no PDF.
  built.actorDoc.system.attributes.sentidos.custom = '';
  return built;
}

/** Guardião das Cinzas — Morto-vivo Médio, ND 1/2 (p. 26). */
function buildGuardiaoDasCinzas() {
  const atributos = { for: 4, des: 0, con: 2, int: 0, sab: -1, car: -2 };
  const pericias = buildSkills(0.5, atributos, {
    inic: 2,
    perc: 1,
    fort: 6,
    refl: -1,
    vont: 3
  });
  const tracos = buildTracos({
    tamanho: 'med',
    resistencias: { corte: 5, frio: 5, perfuracao: 5 }
  });

  const items = [
    buildSpecialPower({
      name: 'Arma da Ira',
      img: SYSTEM_ICONS + 'poderes/ameacas/ataque-perfuracao.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Cada guardião das cinzas possui uma das armas abaixo.</p>'
    }),
    buildWeaponAttack({
      name: 'Arma da Ira (Escudo pesado e maça)',
      img: SYSTEM_ICONS + 'itens/equipamentos/maca-de-guerra.webp',
      dano: '1d8+5',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      description:
        '<p><strong>Escudo pesado e maça</strong> (1d8+5 impacto). O guardião e seus aliados adjacentes recebem +2 na Defesa.</p>',
      flavorPhrase: 'O juramento foi feito. Até que nosso deus o desfaça. Ninguém mais.'
    }),
    buildWeaponAttack({
      name: 'Arma da Ira (Lança montada)',
      img: SYSTEM_ICONS + 'itens/equipamentos/lanca-montada.webp',
      dano: '1d8+6',
      tipoDano: 'perfuracao',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      description:
        '<p><strong>Lança montada</strong> (1d8+6 perfuração, x3). Quando acerta um ataque, o guardião faz uma manobra de combate como ação livre (teste +13).</p>',
      flavorPhrase: 'O juramento foi feito. Até que nosso deus o desfaça. Ninguém mais.'
    }),
    buildWeaponAttack({
      name: 'Arma da Ira (Machado de guerra)',
      img: SYSTEM_ICONS + 'itens/equipamentos/machado-de-guerra.webp',
      dano: '1d12+5',
      tipoDano: 'corte',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      description:
        '<p><strong>Machado de guerra</strong> (1d12+5 corte, x3). O guardião pode gastar uma ação de movimento para aumentar seu dano para 2d12+5 por 1 rodada.</p>',
      flavorPhrase: 'O juramento foi feito. Até que nosso deus o desfaça. Ninguém mais.'
    }),
    buildWeaponAttack({
      name: 'Arma da Ira (Montante)',
      img: SYSTEM_ICONS + 'itens/equipamentos/montante.webp',
      dano: '2d6+4',
      tipoDano: 'corte',
      criticoMargem: 19,
      periciaAtaque: 'luta',
      description:
        '<p><strong>Montante</strong> (2d6+4 corte, 19). Uma vez por rodada, quando faz um ataque corpo a corpo e reduz os PV do alvo para 0 ou menos, o guardião pode realizar um ataque adicional contra outra criatura em seu alcance.</p>',
      flavorPhrase: 'O juramento foi feito. Até que nosso deus o desfaça. Ninguém mais.'
    }),
    buildSpecialPower({
      name: 'Fúria Sagrada',
      img: SYSTEM_ICONS + 'poderes/ameacas/urro-selvagem.webp',
      execucao: 'reaction',
      custo: 0,
      duracao: 'scene',
      description:
        '<p>(Reação) Quando é reduzido a 10 PV ou menos, o guardião entra em um frenesi fanático. Até o fim da cena, ele passa a fazer um ataque adicional sempre que ataca com sua Arma da Ira e, em seu turno seguinte, ele faz um ataque adicional.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Guardião das Cinzas',
    citacao: 'O juramento foi feito. Até que nosso deus o desfaça. Ninguém mais.',
    observador:
      'Conhecimento ou Religião (CD 15) revela que os guardiões perderam a fé aos poucos, mas foram forçados a permanecer.',
    observadorAutor: 'Revista Tormenta 20 #21 (RT20-021), p. 12',
    descricao:
      'é o morto-vivo que monta guarda na Cripta de Keenn: "Criaturas. Guardiões das cinzas x4 (p. 23)." (p. 15). No encontro aleatório "Guerreiro Congelado" (p. 10) ele aparece como "Guardião das cinzas, com maça e escudo pesado, que se ergue e ataca."',
    fonte: FONTE + ', p. 26'
  });

  return buildNpcActor({
    id: 'fld021GuardiaoCi',
    name: 'Guardião das Cinzas',
    img: SYSTEM_ICONS + 'ameacas/esqueleto-de-elite.png',
    nd: '1/2',
    // Nenhuma CD declarada na ficha (§9.3).
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento:
      'Cota de malha reforçada e um entre: lança montada, machado de guerra, montante ou maça cruel e escudo pesado.',
    atributos,
    attributes: {
      pv: { value: 20, max: 20 },
      pm: { value: 0, max: 0 },
      defesa: { value: 15, base: 15 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de corte, frio e perfuração 5',
    pericias,
    items,
    ataquescac: 'Arma da Ira +6',
    tokenTexture: TOKENS_DIR + 'tropa-de-mortos.png',
    biography
  });
}

/** Protetor de Keenn — Espírito (celestial) Médio, ND 1 (p. 26). */
function buildProtetorDeKeenn() {
  const atributos = { for: 3, des: 1, con: 2, int: 1, sab: -1, car: 2 };
  const pericias = buildSkills(1, atributos, {
    inic: 3,
    perc: 1,
    fort: 11,
    refl: 0,
    vont: 5,
    guer: 3,
    intu: 1,
    reli: 3
  });
  const tracos = buildTracos({ tamanho: 'med', rdGeral: 5 });

  const items = [
    buildWeaponAttack({
      name: 'Lança',
      img: SYSTEM_ICONS + 'itens/equipamentos/lanca.webp',
      dano: '1d8+5',
      tipoDano: 'perfuracao',
      danoExtra: '1d6',
      tipoDanoExtra: 'luz',
      periciaAtaque: 'luta',
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Lança +9 (1d8+5 mais 1d6 luz).</p>',
      flavorPhrase: 'Você não deveria estar aqui. Mas eu também não. Vamos resolver isso com aço.'
    }),
    buildSpecialPower({
      name: 'Aura Protetora',
      img: SYSTEM_ICONS + 'poderes/ameacas/aura-aterradora.webp',
      execucao: 'move',
      custo: 0,
      alcance: 'medium',
      duracao: 'scene',
      // Resíduo literal do PDF preservado: "... testes de resistência. e"
      description:
        '<p>(Movimento) O protetor projeta uma aura de 9m de raio que dura até o fim da cena. Seus aliados dentro da aura recebem +2 na Defesa e em testes de resistência. e</p>'
    }),
    buildSpecialPower({
      name: 'Rasante',
      img: SYSTEM_ICONS + 'poderes/ameacas/investida.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando executa uma investida voando contra um inimigo no solo, o protetor causa +1d6 pontos de dano de luz com seu ataque.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Protetor de Keenn',
    citacao: 'Você não deveria estar aqui. Mas eu também não. Vamos resolver isso com aço.',
    observador: 'Sou a Lança Selada.',
    observadorAutor: 'Protetor de Keenn',
    observadorCargo: 'a Lança Selada (p. 17)',
    descricao:
      'é a criatura da cena "Protetor Quebrado" (p. 16): "Como os jogadores saberão mais tarde, a criatura é um celestial do tipo protetor — mas visivelmente deteriorado, enfraquecido. Ainda assim, um desafio difícil para heróis iniciantes." (p. 17)',
    fonte: FONTE + ', p. 26'
  });

  return buildNpcActor({
    id: 'fld021ProtetorKe',
    name: 'Protetor de Keenn',
    img: SYSTEM_ICONS + 'ameacas/aparicao.png',
    nd: '1',
    // Nenhuma CD declarada na ficha (§9.3).
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (celestial)',
    tamanho: 'med',
    deslocamento: '9m (6q), voo 18m (12q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Lança de mitral.',
    atributos,
    attributes: {
      pv: { value: 40, max: 40 },
      pm: { value: 0, max: 0 },
      defesa: { value: 17, base: 16 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de dano 5, resistência a magia +2',
    pericias,
    items,
    ataquescac: 'Lança +9 (1d8+5 mais 1d6 luz)',
    tokenTexture: TOKENS_DIR + 'guardiao-reinado.png',
    biography
  });
}

/** Protetor Fullgori — Espírito (fullgori) Médio, ND 2 (p. 27). */
function buildProtetorFullgori() {
  const atributos = { for: 5, des: 1, con: 2, int: 0, sab: -1, car: 2 };
  const pericias = buildSkills(2, atributos, {
    inic: 4,
    perc: 2,
    fort: 13,
    refl: 2,
    vont: 7
  });
  const tracos = buildTracos({
    tamanho: 'med',
    rdGeral: 10,
    icValue: ['cansaco', 'metabolismo', 'metamorfose', 'paralisia'],
    icCustom: 'imunidade a acertos críticos'
  });

  const items = [
    buildWeaponAttack({
      name: 'Braço-lança',
      img: SYSTEM_ICONS + 'itens/equipamentos/lanca.webp',
      dano: '1d10+5',
      tipoDano: 'perfuracao',
      danoExtra: '1d8',
      tipoDanoExtra: 'essencia',
      periciaAtaque: 'luta',
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Braço-lança +12 (1d10+5 perfuração mais 1d8 essência, alcance 3m).</p>',
      flavorPhrase: 'Não fui salvo. Fui esquecido. Por isso, renasço. Agora sou fé sem deus.'
    }),
    buildSpecialPower({
      name: 'Aura Fullgori',
      img: SYSTEM_ICONS + 'poderes/ameacas/imunidade-magia.webp',
      execucao: 'passive',
      custo: 0,
      alcance: 'medium',
      duracao: 'scene',
      cd: 16,
      resistencia: 'Vontade',
      description:
        '<p>O protetor fullgori emite uma aura de 9m de raio. Sempre que uma criatura tentar lançar uma magia divina ou usar um poder concedido com um custo em PM dentro dessa aura, deve fazer um teste de Vontade (CD 16). Se falhar, a magia ou poder não funciona, mas seus custos são pagos mesmo assim.</p>'
    }),
    buildSpecialPower({
      name: 'Rasante',
      img: SYSTEM_ICONS + 'poderes/ameacas/investida.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando executa uma investida voando contra um inimigo no solo, o protetor causa +1d8 pontos de dano de essência com seu ataque.</p>'
    }),
    buildSpecialPower({
      name: 'Teofagia',
      img: SYSTEM_ICONS + 'poderes/concedidos-guerra.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>'
    }),
    buildSpecialPower({
      name: 'Imunidades',
      img: SYSTEM_ICONS + 'poderes/ameacas/imunidade-aberrante.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Protetor Fullgori',
    citacao: 'Não fui salvo. Fui esquecido. Por isso, renasço. Agora sou fé sem deus.',
    observador: 'Concentra ataques em alvos com símbolos sagrados visíveis, não importando o deus.',
    observadorAutor: 'Revista Tormenta 20 #21 (RT20-021), p. 22',
    descricao:
      'é o protetor deturpado depois do perigo complexo "Renascer Dourado" (ND 9, p. 20) e do combate da cena "Quando Ele Queima" (p. 21): "Criatura. Protetor fullgori (p. 27)." Sua forma depende das falhas do perigo complexo (0–1, 2–3 ou 4 falhas, p. 21–22).',
    fonte: FONTE + ', p. 27'
  });

  return buildNpcActor({
    id: 'fld021ProtetorFu',
    name: 'Protetor Fullgori',
    img: SYSTEM_ICONS + 'ameacas/capitao-baluarte.png',
    nd: '2',
    // Única CD declarada na ficha: Aura Fullgori, teste de Vontade CD 16 (p. 27).
    cd: 16,
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (fullgori)',
    tamanho: 'med',
    deslocamento: '9m (6q), voo 18m (12q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum.',
    equipamento: 'Braço-lança',
    atributos,
    attributes: {
      pv: { value: 80, max: 80 },
      pm: { value: 0, max: 0 },
      defesa: { value: 20, base: 19 },
      cd: 16
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de dano 10, resistência a magia +5',
    pericias,
    items,
    ataquescac: 'Braço-lança +12 (1d10+5 perfuração mais 1d8 essência, alcance 3m)',
    tokenTexture: TOKENS_DIR + 'cassiella-fullgori.png',
    biography
  });
}

/** Perigos complexos da edição (p. 16 e p. 20). */
const HAZARDS = [
  {
    id: 'fld021RunasProte',
    name: 'Runas Protetoras (Perigo Complexo ND 1)',
    nd: '1',
    img: SYSTEM_ICONS + 'magias/runa-de-protecao.webp',
    token: TOKENS_DIR + 'gargula-infernal.png',
    goal: 'Abrir a tranca mágica.',
    effects:
      '<p>Os personagens devem acumular quatro sucessos (um para cada runa) antes de quatro falhas em qualquer das ações a seguir. Cada falha tem um efeito (veja adiante). Um personagem vestindo ou empunhando um símbolo sagrado de Keenn recebe +2 em seus testes.</p>' +
      '<p><strong>Efeitos de Falhas</strong> Cada falha acumulada provoca uma reação das runas, com consequências crescentes:</p><ul>' +
      '<li><strong>Primeira falha.</strong> Uma onda de calor percorre a câmara, todos sentem as runas os “observando”.</li>' +
      '<li><strong>Segunda falha.</strong> As runas “percebem” estar sendo violadas por intrusos. A CD dos testes seguintes aumenta em +5.</li>' +
      '<li><strong>Terceira falha.</strong> O personagem que falhou tem uma visão rápida de si mesmo ajoelhado diante de algo perigoso, mas não pode vê-lo porque seus olhos foram arrancados. Fica esmorecido até o fim da cena.</li>' +
      '<li><strong>Quarta falha.</strong> As proteções das runas são ativadas. Todos no aposento sofrem 2d6 pontos de dano de trevas (Reflexos CD 14 reduz à metade). O teste estendido deve ser reiniciado.</li>' +
      '</ul><p><strong>Efeitos de Sucessos</strong> A cada sucesso, o mestre pode narrar pequenos efeitos que indicam avanço:</p><ul>' +
      '<li><strong>Primeiro sucesso.</strong> Uma runa pulsa com mais força.</li>' +
      '<li><strong>Segundo sucesso.</strong> A porta emite um som grave, como uma respiração.</li>' +
      '<li><strong>Terceiro sucesso.</strong> Um fragmento de pedra se solta. Os personagens sentem que algo no outro lado está ciente da tentativa. E espera.</li>' +
      '<li><strong>Quarto sucesso.</strong> A luz da sala muda de tom — de dourado doentio para âmbar contido.</li>' +
      '</ul>',
    actions: `
        <li><strong>Enganação CD 20:</strong> Tentar enganar a tranca com palavras falsas de fé ou dogma distorcido.</li>
        <li><strong>Intuição CD 15:</strong> Sentir a ordem correta de ativação, baseado nas emoções provocadas pelo lugar.</li>
        <li><strong>Misticismo CD 15:</strong> Diagnosticar a sobreposição mágica divina entre a fé antiga e a influência estrangeira.</li>
        <li><strong>Ofício (artesão) CD 20:</strong> Reparar ou redesenhar as runas corroídas.</li>
        <li><strong>Percepção CD 20:</strong> Notar padrões sutis na pulsação das luzes que indicam hesitação ou rejeição.</li>
        <li><strong>Religião CD 15:</strong> Interpretar os votos sagrados nas runas, tentando ativá-las com preces.</li>
        <li><strong>Vontade CD 20:</strong> Resistir ao impulso de desistir, mantendo a concentração durante as tentativas.</li>
    `
  },
  {
    id: 'fld021RenascerDo',
    name: 'Renascer Dourado (Perigo Complexo ND 9)',
    nd: '9',
    img: SYSTEM_ICONS + 'magias/intervencao-divina.webp',
    token: TOKENS_DIR + 'jardineiro-dourado.png',
    goal: 'Perturbar o surgimento do protetor fullgori.',
    effects:
      '<p>Os personagens devem acumular quatro sucessos antes de quatro falhas em qualquer das ações a seguir. A cada sucesso, a luz oscila, hesita, sofre. A cada falha, ele cresce, grita, reclama espaço. Quanto mais falhas tiverem, maiores serão as capacidades do protetor fullgori quando terminar seu nascimento (veja na Cena 2). Além disso, para cada falha, os personagens sofrem um efeito adicional descrito a seguir.</p>' +
      '<p><strong>Efeitos de Falhas</strong> Cada falha causa uma reação da criatura ainda em formação:</p><ul>' +
      '<li><strong>Primeira falha.</strong> O brasão de Keenn gravado no chão se quebra espontaneamente. Luz dourada vaza nas frestas, construindo o novo corpo.</li>' +
      '<li><strong>Segunda falha.</strong> A criatura pré-fullgori grita, um eco agonizante que rasga os tímpanos. Todos sofrem 1d4 pontos de dano psíquico.</li>' +
      '<li><strong>Terceira falha.</strong> Uma sombra escapa da luz. Um vulto fragmentado, que murmura: “Vocês... me mataram...” Cada personagem faz um teste de Vontade (CD 14) ou fica abalado por 1 rodada.</li>' +
      '<li><strong>Quarta falha.</strong> O renascimento se completa. Uma nova criatura surge, o protetor fullgori. O combate inicia na próxima cena.</li>' +
      '</ul><p><strong>Efeitos de Sucessos</strong> A cada sucesso, o mestre pode descrever efeitos sugerindo malformações na forma final fullgori.</p><ul>' +
      '<li><strong>Primeiro sucesso.</strong> A luz pulsa mais lentamente, como hesitação.</li>' +
      '<li><strong>Segundo sucesso.</strong> Partes da forma antiga persistem.</li>' +
      '<li><strong>Terceiro sucesso.</strong> A voz ecoa em palavras quebradas: ”Ke... Keenn... ”</li>' +
      '<li><strong>Quarto sucesso.</strong> Um símbolo de Arsenal surge brevemente — logo rejeitado.</li>' +
      '</ul>',
    actions: `
        <li><strong>Atuação ou Enganação CD 18:</strong> Imitar ritos da fé de Keenn para enganar a essência renascente.</li>
        <li><strong>Cura CD 15:</strong> Aplicar técnicas de alívio sobre o altar e o solo, não para curar o fullgori, mas para aliviar a dor da alma restante.</li>
        <li><strong>Diplomacia CD 18:</strong> Tentar tocar a consciência que ainda resta na essência do protetor.</li>
        <li><strong>Guerra CD 15:</strong> Usar lógica militar para emitir ordens, “reordenar” o celestial guerreiro pelo instinto de obediência.</li>
        <li><strong>Intuição CD 15:</strong> Sentir o que a criatura deseja. Reconhecer a emoção predominante.</li>
        <li><strong>Luta ou Pontaria CD 20:</strong> Simplesmente atingir e golpear a criatura ainda não formada, buscando deter a transformação.</li>
        <li><strong>Misticismo CD 15:</strong> Recalibrar o fluxo de energia do altar com gestos ou mantras arcanos, tentando dispersar a simetria maligna.</li>
        <li><strong>Ofício (escriba) CD 18:</strong> Reparar parte dos glifos de Keenn na pedra.</li>
        <li><strong>Religião CD 15:</strong> Recordar e repetir votos originais de Keenn, inscritos em brasões e glifos ao redor da sala.</li>
    `
  }
];

async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigos da Edição 21 em rt20-021-ameacas ---');
  const db = await openHierarchicalPack('rt20-021-ameacas');

  for (const build of [
    buildGorloggDoRancor,
    buildCicatrizDeKeenn,
    buildGuardiaoDasCinzas,
    buildProtetorDeKeenn,
    buildProtetorFullgori
  ]) {
    const { actorDoc, embeddedDocs } = build();
    actorDoc.folder = null;

    for await (const [oldKey] of db.iterator({
      gte: `!actors.items!${actorDoc._id}.`,
      lte: `!actors.items!${actorDoc._id}.\uffff`
    })) {
      await db.del(oldKey);
    }
    for await (const [oldEffKey] of db.iterator({
      gte: `!actors.items.effects!${actorDoc._id}.`,
      lte: `!actors.items.effects!${actorDoc._id}.\uffff`
    })) {
      await db.del(oldEffKey);
    }

    await db.put(`!actors!${actorDoc._id}`, actorDoc);
    for (const ed of embeddedDocs) {
      await db.put(ed.key, ed.doc);
    }
    console.log(
      `✓ Ator "${actorDoc.name} (ND ${actorDoc.system.attributes.nd})" salvo em rt20-021-ameacas com ${embeddedDocs.length} subdocumentos.`
    );
  }

  for (const hz of HAZARDS) {
    const built = buildHazardActor({
      name: hz.name,
      nd: hz.nd,
      img: hz.img,
      folder: null,
      goal: hz.goal,
      effects: hz.effects,
      actions: hz.actions
    });
    built.actorDoc._id = hz.id;
    built.actorDoc.img = hz.img;
    built.actorDoc.folder = null;
    built.actorDoc.prototypeToken.name = hz.name;
    built.actorDoc.prototypeToken.texture.src = hz.token;
    await db.put(`!actors!${hz.id}`, built.actorDoc);
    console.log(`✓ Perigo "${hz.name}" salvo em rt20-021-ameacas.`);
  }

  await db.close();
}

// ============================================================================
// 2. DIÁRIO (rt20-021-diarios) — 7 páginas
// ============================================================================

const JOURNAL_ID = 'fld021DiarioCrip';
const PACK_REF = 'Compendium.compendios-para-t20.rt20-021-';

const JOURNAL_PAGES = [
  {
    _id: 'p021PagRevista01',
    name: '1. A Revista — Edição, Créditos e Sumário',
    sort: 100000,
    content: `<h2>Fúlgor dos Deuses — Edição 21: A Cripta de Keenn</h2>
<p><strong>Série:</strong> Revista Tormenta 20 · <strong>Campanha:</strong> Fúlgor dos Deuses · <strong>Edição 21 | Novembro de 2025</strong></p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Edição 21 | Novembro de 2025<br />
Criação: Marcelo Cassaro.<br />
Desenvolvimento: Daniel Duran.<br />
Head Editorial: Tiago Orib.<br />
Revisão: Camila Villalba, José Cerqueira e Rafael Dei Svaldi.<br />
Direção de Arte e Projeto Gráfico:  Dan Ramos.<br />
Diagramação: Vic Terra e José Cerqueira.<br />
Arte:  Janio Garcia e Pietro Antognioni.<br />
Assistente de Produção: Laura Reginin.<br />
Cartografia: Filipe Borin e Gabriela “Louie” Oliveira.<br />
Editora-chefe: Karen Soarele.<br />
Diretor-geral: Guilherme Dei Svaldi.</blockquote>
<p><strong>A Cripta de Keenn é a primeira aventura de Fulgor dos Deuses, para quatro personagens de 1º nível.</strong> É uma campanha de vinte aventuras, feita para levar personagens do 1º ao 20º nível em uma guerra secreta entre o Deus da Guerra e um horror cósmico. Segue o modelo clássico: quatro partes, cada uma com três cenas — interação, desafio e combate.</p>
<h3>Sumário (p. 2)</h3>
<ul>
  <li><strong>introdução</strong> (p. 3) · <strong>A cripta de Keenn</strong> (p. 5)</li>
  <li><strong>Parte 1: Contrato de Aço</strong> (p. 7)</li>
  <li><strong>Parte 2: Cripta sem Deus</strong> (p. 12)</li>
  <li><strong>Parte 3: Cólera Celestial</strong> (p. 16)</li>
  <li><strong>Parte 4: Fulgor Dourado</strong> (p. 20)</li>
  <li><strong>NPCs &amp; Criaturas</strong> (p. 25) — Thalgrimm Sangue de Ferro, Gorloggs do Rancor, Cicatrizes de Keenn, Guardiões das Cinzas, Protetor de Keenn e Protetor Fullgori</li>
</ul>
<h3>As doze cenas (p. 2)</h3>
<ol>
  <li>Fé em Silêncio (Parte 1, p. 7)</li>
  <li>Aço e Cinzas (Parte 1, p. 8)</li>
  <li>Cicatrizes de Guerra (Parte 1, p. 10)</li>
  <li>Vozes Que Ninguém Ouve (Parte 2, p. 12)</li>
  <li>Símbolo que Sangra (Parte 2, p. 13)</li>
  <li>Guerra que Não Cessa (Parte 2, p. 14)</li>
  <li>Portas que Rejeitam (Parte 3, p. 16)</li>
  <li>Protetor Quebrado (Parte 3, p. 16)</li>
  <li>Martelo e Escolha (Parte 3, p. 17)</li>
  <li>Antes que Ele Respire (Parte 4, p. 20)</li>
  <li>Quando Ele Queima (Parte 4, p. 21)</li>
  <li>Quando o Martelo Fala (Parte 4, p. 22)</li>
</ol>
<h3>Dezoito caixas (p. 4–24)</h3>
<p>Não se Assuste (p. 4) · Testes Sociais (p. 4) · Equilíbrio (p. 6) · Envolvendo os Heróis (p. 6) · Gorendill (p. 8) · Encontros Aleatórios (p. 9) · Opções dos Heróis (p. 11) · Visão Induzida (p. 13) · Elementos de Cenário na Câmara das Cinzas (p. 14) · Ecos da Guerra (p. 15) · Ódio a Arsenal (p. 18) · Hesitação e Fraquezas (p. 18) · Frases em Combate (p. 18) · Elementos de Cenário na Câmara da Lança (p. 18) · Elementos de Cenário Modificados (p. 21) · Táticas de Combate do Protetor Fullgori (p. 22) · Frases em Combate do Protetor Fullgori (p. 22) · Marca de Arsenal (p. 24)</p>
<h3>Equilíbrio (p. 6)</h3>
<p>Para mesas de 3 ou 5 jogadores: ±2 em perícias e CDs, ±20% PV, ±1 ND, ±25% número de oponentes.</p>
<h3>Marcos e Níveis (p. 6, 24)</h3>
<p>A campanha não usa XP: sobe-se de nível ao concluir a aventura. <strong>Todos os personagens chegam ao 2º nível.</strong> A campanha continua em <em>Promessa de Cinzas</em> (p. 24).</p>
<p>Aventura desta edição: <strong>A Cripta de Keenn</strong> (p. 2, 5, 6).</p>`
  },
  {
    _id: 'p021PagIntrodu01',
    name: '2. Introdução — Fúlgor dos Deuses',
    sort: 200000,
    content: `<h2>Introdução — Fúlgor dos Deuses</h2>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“A verdadeira origem deste infame clérigo da guerra se perde no tempo. Diz a lenda que ele veio de um mundo arrasado por um terrível conflito global, onde Mestre Arsenal ergueu-se triunfante como o último sobrevivente.”<br /><span style="font-weight:bold;color:#800000">— Marcelo Cassaro (p. 3)</span></blockquote>
<p><strong>Divisa da edição (p. 4):</strong> <em>“Pois Arsenal sempre diz: NÃO HÁ LUGAR PARA FRACOS AO MEU LADO.”</em> · (p. 24) <em>“VOCÊS LUTARAM. LUTEM MAIS. SEJAM ÚTEIS.”</em></p>
<h3>Arsenal, o Deus da Guerra</h3>
<p>“Diante de um deus todo-poderoso que requisita seus serviços, é natural que os personagens pensem em fazer pedidos — até argumentando que precisam de mais poder para seguir com a missão. O Deus da Guerra pode ouvir suas súplicas, desde que realizadas com o máximo respeito e reverência. Lembre-se: Arsenal é uma divindade tirânica de pouquíssima paciência com aventureiros abusados.” (p. 23)</p>
<p>Na cena final, Arsenal se manifesta: “Da escuridão surge uma figura imponente. Um homem — mas além do humano. Couraça púrpura envernizada de sangue ancestral. Capa esverdeada que agita sem vento. Elmo fechado de aletas angulosas. Na mão direita, o Martelo dos Trovões. Na esquerda, a Holy Avenger, pulsando em silêncio ameaçador.” (p. 22)</p>
<h3>O Fullgor</h3>
<p>O horror cósmico que a campanha combate em segredo: em <em>A Cripta de Keenn</em> ele aparece pela primeira vez sobre a forma do <em>protetor fullgori</em>, depois de consumir o protetor celestial de Keenn (p. 20–22).</p>
<h3>Caixas de abertura</h3>
<p><strong>Não se Assuste</strong> (p. 4) e <strong>Testes Sociais</strong> (p. 4) preparam o grupo para o tom da edição; <strong>Equilíbrio</strong> (p. 6) e <strong>Envolvendo os Heróis</strong> (p. 6) ajustam a mesa e o gancho inicial.</p>
<h3>Ferramentas desta edição</h3>
<ul>
  <li>Encontros aleatórios e Guerreiro Congelado: @UUID[${PACK_REF}tabelas.RollTable.fld021TabEncont1]{Encontros Aleatórios (1d6, p. 9)} e @UUID[${PACK_REF}tabelas.RollTable.fld021TabCongel1]{Guerreiro Congelado (1d6, p. 10)}.</li>
  <li>Rastreador dos dois perigos complexos: @UUID[${PACK_REF}macros.Macro.fld021MacroRunas]{A Cripta de Keenn — Perigos &amp; Encontros (Edição 21)}.</li>
</ul>`
  },
  {
    _id: 'p021PagParte1Con',
    name: '3. Parte 1 — Contrato de Aço',
    sort: 300000,
    content: `<h2>Parte 1: Contrato de Aço (p. 7–11)</h2>
<h3>Cena 1 — Fé em Silêncio (p. 7)</h3>
<p>Thalgrimm Sangue de Ferro contrata o grupo: <em>“Arsenal não exige que você entenda. Exige que você continue em pé.”</em> (p. 25)</p>
<p>“Thalgrimm oferece 100 tibares adiantados e mais 100 ao término, além de provisões simples, uma tenda e mantas.” Usa “um medalhão de ferro sem símbolo — apenas um disco marcado por ranhuras e cicatrizes. Quem tentar identificá-lo (Religião CD 15) perceberá ser um medalhão de Arsenal, com o símbolo propositalmente apagado. Sinal de luto ou penitência.” Mostra também “um mapa cifrado: quem decifrar percebe que as trilhas têm nomes de batalhas antigas ligadas a Keenn — sinal da importância esquecida do local.”</p>
<p>Pistas sobre o contratante (p. 8):</p>
<ul>
  <li>Intuição (CD 15) para notar seu olhar calculado.</li>
  <li>Religião (CD 15) para identificar o medalhão apagado como de Arsenal.</li>
  <li>Guerra (CD 15) para decifrar que o mapa cita batalhas santas de Keenn.</li>
  <li>Conhecimento (CD 10) para recordar que Keenn foi o deus da guerra morto por Arsenal.</li>
</ul>
<h3>Cena 2 — Aço e Cinzas (p. 8–9)</h3>
<p>“A jornada até a cripta é resolvida como um teste estendido em grupo de Sobrevivência (CD 15, 3 sucessos; veja Tormenta20, p. 223). Este teste representa a navegação por terreno frio e hostil, assim como os perigos e descobertas ao longo do caminho. Cada tentativa, bem-sucedida ou não, resulta em um encontro aleatório (role 1d6 no quadro). Em caso de falha total, o teste estendido recomeça.”</p>
<p>Encontros: @UUID[${PACK_REF}tabelas.RollTable.fld021TabEncont1]{Encontros Aleatórios (1d6, p. 9)} · inimigos do caminho: @UUID[${PACK_REF}ameacas.Actor.fld021GorloggRan]{Gorlogg do Rancor (ND 1)} — “Criaturas. Gorloggs do rancor x3 (p. 22).”</p>
<ul>
  <li>Os bárbaros não se escondem antes de atacar (este encontro não exige teste de Percepção para evitar ser surpreendido).</li>
  <li>Um teste de Diplomacia ou Religião mencionando preceitos de Keenn (CD 15) faz todos os bárbaros hesitarem; no próximo turno deles, não podem fazer ações, apenas reações. Funciona apenas uma vez por cena.</li>
</ul>
<h3>Cena 3 — Cicatrizes de Guerra (p. 10–11)</h3>
<p>“Ao final do terceiro sucesso no teste estendido, esta cena termina.” O grupo encontra @UUID[${PACK_REF}ameacas.Actor.fld021CicatrizKe]{Cicatriz de Keenn}: “Criaturas. Cicatrizes de Keenn x2d6 (p. 23).”</p>
<p><strong>Opções dos Heróis (p. 11).</strong> Intimidação com autoridade divina:</p>
<ul>
  <li>Intimidar com armas (Intimidação CD 20).</li>
  <li>Exibir um símbolo sagrado de Keenn (Religião CD 10).</li>
  <li>Bradar dogmas da guerra (Guerra CD 15).</li>
  <li>Citar passagens de escrituras antigas (Conhecimento ou Religião CD 15).</li>
</ul>
<p>Executar mais de uma ação concede +2 na ação principal. No suborno ou oferenda — “Honraram a guerra. Por hoje… que passem.” — os heróis podem ofertar uma arma superior, um item sagrado (mesmo que de outro deus) ou uma oferenda em sangue (cada personagem perde 1d4 PV); o teste é de Diplomacia, Enganação ou Religião (CD 15). Na provocação ritual — “A guerra é sagrada. Não precisamos todos morrer. Escolham o mais forte. Eu luto por meu grupo. O sangue decidirá.” — o teste é de Diplomacia, Enganação, Intimidação ou Religião (CD 15), com +2 cumulativo ao jogar fora o próprio símbolo sagrado, traçar uma cicatriz em si mesmo (1 ponto de dano) ou entoar gritos de guerra de Keenn (Religião CD 15; após observar o grupo, Atuação ou Enganação CD 15). O duelo ocorre contra o líder bárbaro (2x mais PV que um Cicatriz de Keenn normal) e vence quem reduzir primeiro os PV do oponente à metade.</p>
<p><strong>Emboscada com vantagem (p. 11).</strong> Pilar desmoronado para esconder-se (Furtividade CD 15) · Gelo traiçoeiro como obstáculo (Guerra CD 10) · Chamas e/ou fumaça como distração (Sobrevivência CD 15) · Imitação de animais, monstros ou inimigos (Enganação CD 15). Qualquer plano bem executado concede uma rodada de surpresa, +5 na Iniciativa e primeiro ataque de cada personagem.</p>
<p><strong>Caixa Gorendill (p. 8).</strong> O povoado de onde parte a jornada.</p>
<h3>Guerreiro Congelado (p. 10)</h3>
<p>“Mestre, role 1d6:” @UUID[${PACK_REF}tabelas.RollTable.fld021TabCongel1]{Guerreiro Congelado (1d6, p. 10)} — guardião das cinzas: @UUID[${PACK_REF}ameacas.Actor.fld021GuardiaoCi]{Guardião das Cinzas (ND 1/2)}.</p>`
  },
  {
    _id: 'p021PagParte2Cri',
    name: '4. Parte 2 — Cripta sem Deus',
    sort: 400000,
    content: `<h2>Parte 2: Cripta sem Deus (p. 12–15)</h2>
<h3>Cena 1 — Vozes Que Ninguém Ouve (p. 12)</h3>
<ul>
  <li>Cada personagem faz um teste de Vontade (CD 14). Em caso de falha, sofre alucinações rápidas e intensas: enxerga a si mesmo vestindo armadura keennista, marchando por campos vazios, lutando contra inimigos sem rosto. Sofre 1d4 pontos de dano psíquico e fica atordoado na primeira rodada do próximo combate.</li>
  <li>Percepção ou Religião (CD 15) permite identificar o murmúrio como uma repetição deformada de orações a Keenn, distorcidas como ecos presos na pedra.</li>
  <li>Conhecimento ou Religião (CD 15) revela que os guardiões perderam a fé aos poucos, mas foram forçados a permanecer. Alguns passaram a venerar Arsenal em segredo; outros, em raiva ou desespero, mutilaram os símbolos sagrados.</li>
  <li>Conhecimento ou Religião (CD 20) indica que um deles acreditava ainda ouvir a voz de Keenn após sua morte e escreveu revelações profanas, em contradição aos dogmas. É possível que tenha sido o autor do diário citado adiante.</li>
</ul>
<p><strong>Analisar o Diário Escondido.</strong> “Um dos pilares foi escavado, ocultando um diário de couro (Investigação CD 15). Muitas páginas estão manchadas de sangue, mas algumas ainda podem ser lidas.” O autor é Frade Ermun, último “Guardião de Espadas”. Um teste de Intuição ou Religião (CD 15) permite interpretar os sentimentos do autor — primeiras páginas: orgulho, fé fervorosa, convicção na eternidade da guerra sob Keenn; entradas intermediárias: silêncio divino, orações sem resposta, ordens incoerentes; entradas finais: dúvida, escuta de novos “ecos”, diálogo com vozes desconhecidas, temor de Arsenal. Última frase: “Se Keenn caiu, o que fazemos com nossas espadas?”</p>
<h3>Cena 2 — Símbolo que Sangra (p. 13–14)</h3>
<p>“O símbolo dilacerado emite luz e calor, mas não é mágico — pelo menos, não segundo as escolas conhecidas.”</p>
<ul>
  <li>Misticismo ou Religião (CD 15) revela que a energia ali não pertence a Keenn, nem a Arsenal, nem a qualquer divindade do Panteão, embora ainda seja de origem divina.</li>
  <li>Misticismo ou Religião (CD 20) faz o personagem sentir o que parece ser energia divina crua e indomada, sem nome, dogma ou culto. Apenas poder.</li>
</ul>
<p>Personagens devotos que se aproximam do símbolo (incluindo golens, osteons e outros imunes a efeitos de metabolismo) para examiná-lo sentem leve náusea, vertigem ou inquietação, como as próprias preces embaralhadas no peito. Falhar em um teste de Vontade (CD 10) deixa o personagem enjoado até ele deixar o aposento (mesmo que seja imune a esta condição).</p>
<p><strong>Tocar o Símbolo.</strong> Ao tocar a pedra rasgada, um teste de Vontade (CD 14); em caso de falha, o personagem recebe visões intensas: uma batalha entre exércitos feitos de sombra, e as armas, de luz dourada; um trono vazio cercado de ossos; uma silhueta gigantesca sem rosto, com dedos ensanguentados, riscando e reescrevendo símbolos de todos os deuses; som de tambores, batendo no ritmo do coração do personagem. Após a visão, o personagem fica atordoado por 1 rodada, mas recebe +1 em testes de Intuição e Religião até o fim da Parte 2.</p>
<p><strong>Reagir à Presença.</strong> Intuição ou Percepção (CD 13) diz ao personagem que a presença pulsando na marca mutilada reage às emoções dos personagens, observando, sentindo... ou lembrando.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Caixa Visão Induzida (p. 13): “O jogador faz um teste de Vontade (CD 18). Em caso de falha, fica esmorecido pelo restante de sua permanência na masmorra. O jogador pode repetir o teste a cada troca de cena, até recobrar-se.”</blockquote>
<h3>Cena 3 — Guerra que Não Cessa (p. 14–15)</h3>
<p>“Criaturas. Guardiões das cinzas x4 (p. 23).” — @UUID[${PACK_REF}ameacas.Actor.fld021GuardiaoCi]{Guardião das Cinzas (ND 1/2)}.</p>
<p><strong>Elementos de Cenário na Câmara das Cinzas (p. 14).</strong></p>
<ul>
  <li>Pilares rachados. Com um teste de Força (CD 15) ou um ataque contra Defesa 15 (causando pelo menos 10 pontos de dano), um pilar pode ser derrubado sobre um inimigo, causando 2d6 pontos de dano de impacto e prendendo-o (imóvel e caído) até o fim de próximo turno dele.</li>
  <li>Brasões e bandeiras. Se um personagem usar uma ação para arrancar ou erguer um dos vários símbolos de Keenn nas paredes (ou se tiver um consigo), pode tentar um teste de Intimidação ou Religião (CD 14) para fazer um dos guardiões hesitar (não age no turno seguinte).</li>
  <li>Cinzas no chão. Quando agitadas (por ataque de área, vento mágico...), as cinzas no aposento criam uma nuvem poeirenta que oferece camuflagem leve por 1 turno ao personagem que executou a ação.</li>
</ul>
<p><strong>Ecos da Guerra (p. 15).</strong> Nos escombros: “uma pedra solta revela uma pequena urna ritual quebrada, com cinzas antigas. Em meio às cinzas, um medalhão com o símbolo sagrado de Keenn. No verso há uma inscrição: ‘O fim é o último grito. Mas a guerra não escuta.’”</p>`
  },
  {
    _id: 'p021PagParte3Col',
    name: '5. Parte 3 — Cólera Celestial',
    sort: 500000,
    content: `<h2>Parte 3: Cólera Celestial (p. 16–19)</h2>
<h3>Cena 1 — Portas que Rejeitam (p. 16)</h3>
<p>@UUID[${PACK_REF}ameacas.Actor.fld021RunasProte]{Runas Protetoras (Perigo Complexo ND 1)}: “A porta para a câmara principal está selada com quatro runas mágicas. Os personagens devem vencê-las para prosseguir.” Objetivo: abrir a tranca mágica. Quatro sucessos antes de quatro falhas; cada falha acumula um efeito — a CD dos testes seguintes aumenta em +5 a partir da segunda; a quarta falha causa 2d6 pontos de dano de trevas em todos no aposento (Reflexos CD 14 reduz à metade) e reinicia o teste estendido. Quem veste ou empunha um símbolo sagrado de Keenn recebe +2 nos testes.</p>
<h3>Cena 2 — Protetor Quebrado (p. 16–17)</h3>
<p>@UUID[${PACK_REF}ameacas.Actor.fld021ProtetorKe]{Protetor de Keenn (ND 1)} — “Sou a Lança Selada.” “Como os jogadores saberão mais tarde, a criatura é um celestial do tipo protetor — mas visivelmente deteriorado, enfraquecido. Ainda assim, um desafio difícil para heróis iniciantes.”</p>
<p><strong>Hesitação e Fraquezas (p. 18).</strong></p>
<ul>
  <li><strong>Evocar o nome de Keenn com reverência:</strong> Religião ou Diplomacia (CD 18) faz o protetor hesitar, de olhos arregalados, perdendo sua ação no próximo turno.</li>
  <li><strong>Gritar o nome de um companheiro caído:</strong> Atuação ou Intimidação (CD 18); ao bradar o nome de um aliado caído em combate anterior, esse sacrifício ou mártir abala o protetor. Ele sofre –5 em seu próximo teste de ataque.</li>
  <li><strong>Mentir sobre Keenn:</strong> Enganação (CD 18). Inventar que são enviados de Keenn ou seus oficiais na hierarquia celestial, ou mesmo afirmar que ele ainda vive, causa paralisia emocional. No início do próximo turno do celestial, ele ativa sua aura protetora, afetando os personagens no alcance como aliados.</li>
  <li><strong>Ajoelhar-se e baixar a arma:</strong> não exige teste. Este gesto, se realizado por um personagem com o símbolo de Keenn, leva a um conflito interno — pois devotos verdadeiros não se rendem assim. O protetor perde sua ação de movimento no próximo turno.</li>
</ul>
<p><strong>Ódio a Arsenal (p. 18).</strong></p>
<ul>
  <li>Devotos de Arsenal sofrem +1d6 de dano de luz ao serem atingidos por ela.</li>
  <li>Devotos de Arsenal em alcance curto do protetor não podem lançar ou receber habilidades mágicas de cura. Este efeito tem origem nas antigas obrigações e restrições de Keenn, que proíbem curas mágicas.</li>
  <li>Caso um devoto de Arsenal seja o primeiro a atacar, o protetor entra em fúria: causa dano dobrado no próximo ataque.</li>
</ul>
<p><strong>Elementos de Cenário na Câmara da Lança (p. 18).</strong></p>
<ul>
  <li>T umbas. Danificar ou destruir uma tumba (Força CD 15 ou um ataque contra Defesa 10, causando pelo menos 10 pontos de dano) enfurece o protetor, direcionando seu próximo ataque contra o personagem.</li>
  <li>Coluna rachada. Com um teste de Força CD 15 ou um ataque contra Defesa 15 (causando pelo menos 20 pontos de dano), uma coluna pode ser derrubada sobre um alvo, causando 2d6 de dano de impacto e prendendo-o (imóvel e caído) até o fim do seu próximo turno.</li>
  <li>Glifos sagrados. Personagens podem ligeiramente adulterar glifos no chão (Religião ou Ofício, CD 15), desativando a redução de dano do protetor por 1 rodada.</li>
  <li>Figuras santas. Danificar visivelmente as gravuras no teto abobadado, ou bloquear sua visão de alguma forma, perturba a convicção do protetor. Seus dados de dano diminuem em um passo até o fim do próximo turno do protetor.</li>
  <li>Lança perdida. Desarmar o protetor, quebrando ou tomando sua lança, o faz perder 1d6 PV por rodada — a ausência da arma é algo ofensivo para Keenn.</li>
  <li>Marca residual. Personagens que interagiram com a marca na Cena 2: Símbolo que Sangra (p. 13) recebem +2 em todos os testes neste trecho.</li>
</ul>
<h3>Cena 3 — Martelo e Escolha (p. 17–19)</h3>
<p>Thalgrimm volta a falar com o grupo — e <strong>Frases em Combate</strong> (p. 18) dá o tom das falas do celestial. A Parte 3 fecha com a escolha dos heróis diante do que resta do deus morto.</p>`
  },
  {
    _id: 'p021PagParte4Ful',
    name: '6. Parte 4 — Fulgor Dourado',
    sort: 600000,
    content: `<h2>Parte 4: Fulgor Dourado (p. 20–24)</h2>
<h3>Cena 1 — Antes que Ele Respire (p. 20)</h3>
<p>@UUID[${PACK_REF}ameacas.Actor.fld021RenascerDo]{Renascer Dourado (Perigo Complexo ND 9)}: “O protetor deturpado está renascendo em uma forma mais poderosa, agora completamente transformado em fullgori. Os personagens não têm poder ou recursos para impedir esse fenômeno. Mas eles podem interferir, evitar que a metamorfose seja perfeita, reduzindo o poder do inimigo para quando chegar o inevitável momento de lutar.” Quatro sucessos antes de quatro falhas; a segunda falha causa 1d4 pontos de dano psíquico em todos; a terceira exige Vontade (CD 14) ou deixa abalado por 1 rodada; a quarta completa o renascimento.</p>
<h3>Cena 2 — Quando Ele Queima (p. 21–22)</h3>
<p>“Criatura. Protetor fullgori (p. 27).” — @UUID[${PACK_REF}ameacas.Actor.fld021ProtetorFu]{Protetor Fullgori (ND 2)}.</p>
<p><strong>Ajustes de ficha por desempenho no perigo complexo (p. 21–22).</strong></p>
<ul>
  <li><strong>Forma Contida (0–1 falhas).</strong> Comportamento hesitante, oscilante entre fé e ódio. Habilidades reduzidas: Iniciativa –5, Defesa –5, RD –5, cada dado de dano diminui em um passo, –20 PV. Chance de redenção: gastar uma ação padrão para um teste de Religião ou Diplomacia (CD 18) deixa o protetor atordoado por 1 rodada (uma vez por cena).</li>
  <li><strong>Forma Parcial (2–3 falhas).</strong> Comportamento agressivo, mas fragmentado. Quatro ajustes entre os listados se tiveram 2 falhas no perigo complexo, e três ajustes se tiveram 3 falhas: Iniciativa –5, Defesa –5, RD –5, cada dano de dano diminui em um passo, –20 PV. Nenhuma chance de redenção, mas pode ser confundido por fé fingida: Enganação (CD 20) deixa o protetor confuso por 1 rodada (uma vez por cena).</li>
  <li><strong>Forma Plena (4 falhas).</strong> Comportamento totalmente tomado pelo Fullgor; habilidades completas conforme a ficha Protetor Fullgori, em NPCs e Criaturas. Diálogos desconexos: orações de Keenn, dogmas de Arsenal e uivos indiscerníveis.</li>
</ul>
<p><strong>Táticas de Combate do Protetor Fullgori (p. 22).</strong> Concentra ataques em alvos com símbolos sagrados visíveis, não importando o deus; mantém-se pairando 3m acima do chão (evitando assim ser flanqueado, e apenas um personagem com alcance corpo a corpo padrão pode atacá-lo por vez), usando seu braço-lança para manter alguma distância de seus alvos; repete regularmente frases em combate. <strong>Frases em Combate do Protetor Fullgori</strong> (p. 22) traz as falas.</p>
<p><strong>Elementos de Cenário Modificados (p. 21).</strong> T umbas não afetam mais o protetor, seus deveres sagrados foram deturpados; coluna rachada causa 2d6 de dano de impacto, mas não o prende; glifos adulterados (Religião ou Ofício, CD 20) desativam a RD por 1 rodada; figuras santas não têm efeito; brasões e bandeiras exigem Intimidação ou Religião (CD 20); a nova arma é parte do corpo e não pode ser quebrada ou desarmada, mas a lança antiga, usada contra ele próprio, causa +1d6 pontos de dano e ignora a RD do protetor fullgori. Ajuda tática de Thalgrimm, uma única vez: “Atrás do brilho, é tudo vazio. Acerte o que não brilha!” — o próximo personagem a realizar um ataque recebe +5 em seu teste.</p>
<h3>Cena 3 — Quando o Martelo Fala (p. 22–24)</h3>
<p>Arsenal se manifesta (p. 22–23) e ouve os pedidos do grupo: cada personagem pode fazer um único pedido, breve e direto, alinhado à filosofia de Arsenal (guerra, vitória, conquista, sobrevivência, força, domínio ou vingança), com testes de Diplomacia, Intimidação ou Religião (CD 20); pedidos ultrajantes ou covardes sofrem redutor de –5. Os pedidos e seus efeitos de sucesso/falha estão listados na p. 23–24 — de “Força para batalhas futuras” a “Ser escolhido Campeão de Arsenal” (Diplomacia ou Iniciativa, CD 20).</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Caixa Marca de Arsenal (p. 24): “VOCÊ É FERRO QUE NÃO ENVERGA. VOCÊ É LÂMINA QUE NÃO CEIFA EM VÃO. VOCÊ SERÁ MINHA ARMA.” A Marca é um símbolo queimado na pele, visível apenas em batalha: +2 em testes de ataque no primeiro turno de qualquer combate, +2 em testes sociais com devotos ou simpatizantes de Arsenal, e punição severa se trair ou renegar Arsenal.</blockquote>
<p><strong>Recompensas.</strong> “Após se desintegrar, o protetor fullgori deixa uma estilha de cristal dourado, com veios de luz que pulsam suaves. A natureza e utilidade desse material será revelada em aventuras futuras.” (p. 22) “Todos os personagens chegam ao 2º nível.” (p. 24) A campanha continua em <em>Promessa de Cinzas</em> (p. 24).</p>
<p>Ferramenta de mesa: @UUID[${PACK_REF}macros.Macro.fld021MacroRunas]{A Cripta de Keenn — Perigos &amp; Encontros (Edição 21)}.</p>`
  },
  {
    _id: 'p021PagCriatura1',
    name: '7. NPCs & Criaturas + Apêndices',
    sort: 700000,
    content: `<h2>NPCs &amp; Criaturas (p. 25–27)</h2>
<h3>@UUID[${PACK_REF}ameacas.Actor.fld021GorloggRan]{Gorlogg do Rancor} — Animal Grande, ND 1 (p. 25)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +3, percepção às cegas • <strong>Deslocamento</strong> 12m (8q).</li>
  <li><strong>Defesa</strong> 14, Fort +5, Ref +2, Von +0, imunidade a efeitos baseados em visão; <strong>PV</strong> 16.</li>
  <li><strong>Corpo a Corpo</strong> Mordida +8 (2d6+4, x3).</li>
  <li><strong>Habilidades:</strong> Agarrar Aprimorado (livre) Mordida (teste +12).</li>
  <li><strong>For</strong> 5, <strong>Des</strong> 2, <strong>Con</strong> 5, <strong>Int</strong> –4, <strong>Sab</strong> 1, <strong>Car</strong> –2 • <strong>Perícias</strong> Atletismo +7.</li>
  <li><strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>@UUID[${PACK_REF}ameacas.Actor.fld021CicatrizKe]{Cicatriz de Keenn} — Humanoide (humano) Médio, ND 1/2 (p. 26)</h3>
<ul>
  <li><strong>Iniciativa</strong> +3, <strong>Percepção</strong> +0 • <strong>Deslocamento</strong> 9m (6q).</li>
  <li><strong>Defesa</strong> 12, Fort +6, Ref +3, Von -1; <strong>PV</strong> 8.</li>
  <li><strong>Corpo a Corpo</strong> Espada longa +7 (1d8+3, 19) e machado de batalha +7 (1d8+3, x3) • <strong>À Distância</strong> Azagaia +6 (1d6+3).</li>
  <li><strong>Escarificação Ritualística</strong> Quando causa ou sofre dano, o cicatriz de Keenn recebe um bônus cumulativo de +2 em testes de ataque e rolagens de dano até o fim da cena. O bônus some se o cicatriz de Keenn passar 1 rodada sem causar ou sofrer dano.</li>
  <li><strong>For</strong> 2, <strong>Des</strong> 1, <strong>Con</strong> 2, <strong>Int</strong> -1, <strong>Sab</strong> -2, <strong>Car</strong> -1 • <strong>Equipamento</strong> Azagaia x6, espada longa, machado de batalha • <strong>Tesouro</strong> Metade.</li>
  <li>O rótulo de ND desta entrada é a etiqueta da ficha (p. 26, ND 1/2), registrada no ator e nunca dentro do texto da habilidade.</li>
</ul>
<h3>@UUID[${PACK_REF}ameacas.Actor.fld021GuardiaoCi]{Guardião das Cinzas} — Morto-vivo Médio, ND 1/2 (p. 26)</h3>
<ul>
  <li><strong>Iniciativa</strong> +2, <strong>Percepção</strong> +1, visão no escuro • <strong>Deslocamento</strong> 6m (4q).</li>
  <li><strong>Defesa</strong> 15, Fort +6, Ref -1, Von +3, redução de corte, frio e perfuração 5; <strong>PV</strong> 20.</li>
  <li><strong>Corpo a Corpo</strong> Arma da Ira +6 — cada guardião das cinzas possui uma das armas abaixo: Escudo pesado e maça (1d8+5 impacto), Lança montada (1d8+6 perfuração, x3), Machado de guerra (1d12+5 corte, x3) ou Montante (2d6+4 corte, 19).</li>
  <li><strong>Fúria Sagrada (Reação)</strong> Quando é reduzido a 10 PV ou menos, o guardião entra em um frenesi fanático. Até o fim da cena, ele passa a fazer um ataque adicional sempre que ataca com sua Arma da Ira e, em seu turno seguinte, ele faz um ataque adicional.</li>
  <li><strong>For</strong> 4, <strong>Des</strong> 0, <strong>Con</strong> 2, <strong>Sab</strong> -1, <strong>Car</strong> -2, <strong>Int</strong> – • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>@UUID[${PACK_REF}ameacas.Actor.fld021ProtetorKe]{Protetor de Keenn} — Espírito (celestial) Médio, ND 1 (p. 26)</h3>
<ul>
  <li><strong>Iniciativa</strong> +3, <strong>Percepção</strong> +1, visão no escuro • <strong>Deslocamento</strong> 9m (6q), voo 18m (12q).</li>
  <li><strong>Defesa</strong> 17, Fort +11, Ref +0, Von +5, redução de dano 5, resistência a magia +2; <strong>PV</strong> 40.</li>
  <li><strong>Corpo a Corpo</strong> Lança +9 (1d8+5 mais 1d6 luz).</li>
  <li><strong>Aura Protetora (Movimento)</strong> O protetor projeta uma aura de 9m de raio que dura até o fim da cena. Seus aliados dentro da aura recebem +2 na Defesa e em testes de resistência. <strong>Rasante</strong> Quando executa uma investida voando contra um inimigo no solo, o protetor causa +1d6 pontos de dano de luz com seu ataque.</li>
  <li><strong>For</strong> 3, <strong>Des</strong> 1, <strong>Con</strong> 2, <strong>Int</strong> 1, <strong>Sab</strong> -1, <strong>Car</strong> 2 • <strong>Perícias</strong> Guerra +3, Intuição +1, Religião +3 • <strong>Equipamento</strong> Lança de mitral • <strong>Tesouro</strong> Padrão.</li>
</ul>
<h3>@UUID[${PACK_REF}ameacas.Actor.fld021ProtetorFu]{Protetor Fullgori} — Espírito (fullgori) Médio, ND 2 (p. 27)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +2, percepção às cegas • <strong>Deslocamento</strong> 9m (6q), voo 18m (12q).</li>
  <li><strong>Defesa</strong> 20, Fort +13, Ref +2, Von +7, redução de dano 10, resistência a magia +5; <strong>PV</strong> 80.</li>
  <li><strong>Corpo a Corpo</strong> Braço-lança +12 (1d10+5 perfuração mais 1d8 essência, alcance 3m).</li>
  <li><strong>Aura Fullgori</strong> O protetor fullgori emite uma aura de 9m de raio. Sempre que uma criatura tentar lançar uma magia divina ou usar um poder concedido com um custo em PM dentro dessa aura, deve fazer um teste de Vontade (CD 16). Se falhar, a magia ou poder não funciona, mas seus custos são pagos mesmo assim.</li>
  <li><strong>Rasante</strong> Quando executa uma investida voando contra um inimigo no solo, o protetor causa +1d8 pontos de dano de essência com seu ataque.</li>
  <li><strong>For</strong> 5, <strong>Des</strong> 1, <strong>Con</strong> 2, <strong>Int</strong> 0, <strong>Sab</strong> -1, <strong>Car</strong> 2 • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>Habilidades Fullgori (p. 27)</h3>
<p>Todos os fullgori partilham as seguintes habilidades.</p>
<ul>
  <li><strong>Teofagia.</strong> Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</li>
  <li><strong>Imunidades.</strong> Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</li>
</ul>
<h3>Apêndices</h3>
<p><strong>Thalgrimm Sangue de Ferro</strong> (p. 25) abre a seção NPCs &amp; Criaturas com texto descritivo e <em>sem statblock</em>: “Poucos sabem sua origem ou por que ainda vive. Mas todos sentem sua presença — pesada como martelo, firme como veredito.” Como parceiro, não auxilia os heróis — “cumprindo ordens de avaliar sem interferir” — e só rompe essa regra na Cena 2: Quando Ela Queima, aceitando penitência depois.</p>
<p><strong>Citados sem ficha nesta edição:</strong> Frade Ermun (p. 12), Ralven (p. 9), Khorvag (p. 8), Gorendill (p. 8), Arsenal como avatar narrativo (p. 22–23) e Keenn (citado, sem ficha nem poderes concedidos).</p>
<p><strong>Créditos de conselheiros e apoiadores:</strong> p. 28–31 (sem regras).</p>`
  }
];

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 21 em rt20-021-diarios ---');
  const db = await openHierarchicalPack('rt20-021-diarios');

  const journalDoc = {
    _id: JOURNAL_ID,
    name: 'Fúlgor dos Deuses — Edição 21: A Cripta de Keenn',
    folder: null,
    sort: 500000,
    ownership: { default: -1 },
    pages: JOURNAL_PAGES.map(p => p._id),
    flags: {},
    _stats: statsHeader
  };

  const pages = JOURNAL_PAGES.map(p => ({
    _id: p._id,
    name: p.name,
    type: 'text',
    sort: p.sort,
    ownership: { default: -1 },
    text: { format: 1, content: p.content },
    title: { show: true, level: 1 },
    image: {},
    video: { controls: true, volume: 0.5 },
    src: null,
    system: {},
    flags: {},
    _dbKey: `!journal.pages!${JOURNAL_ID}.${p._id}`,
    _stats: statsHeader
  }));

  for await (const [oldPageKey] of db.iterator({
    gte: `!journal.pages!${JOURNAL_ID}.`,
    lte: `!journal.pages!${JOURNAL_ID}.\uffff`
  })) {
    await db.del(oldPageKey);
  }

  await db.put(`!journal!${JOURNAL_ID}`, journalDoc);
  for (const p of pages) {
    await db.put(`!journal.pages!${JOURNAL_ID}.${p._id}`, p);
  }
  console.log(`✓ Diário "${journalDoc.name}" salvo com ${pages.length} páginas.`);
  await db.close();
}

// ============================================================================
// 3. TABELAS DE ROLAGEM (rt20-021-tabelas) — as duas tabelas d6 do PDF
// ============================================================================

const TABLE_ENCONTROS_ID = 'fld021TabEncont1';
const TABLE_CONGELADO_ID = 'fld021TabCongel1';

const ENCONTROS_RESULTS = [
  { id: 'res021Encont0001', name: 'Bárbaro Solitário', range: [1, 1] },
  { id: 'res021Encont0002', name: 'Cicatrizes de Keenn', range: [2, 2] },
  { id: 'res021Encont0003', name: 'Mercador Hynne', range: [3, 3] },
  { id: 'res021Encont0004', name: 'Gorloggs Malditos', range: [4, 4] },
  { id: 'res021Encont0005', name: 'Guerreiro Congelado', range: [5, 5] },
  { id: 'res021Encont0006', name: 'Ruína da Guerra', range: [6, 6] }
];

const CONGELADO_RESULTS = [
  {
    id: 'res021Congel0001',
    name: 'Cadáver comum',
    range: [1, 4],
    text: 'Cadáver comum, devoto de Keenn em sua última súplica.'
  },
  {
    id: 'res021Congel0002',
    name: 'Guardião das cinzas',
    range: [5, 5],
    text: 'Guardião das cinzas, com maça e escudo pesado, que se ergue e ataca.'
  },
  {
    id: 'res021Congel0003',
    name: 'Soterrado vagante',
    range: [6, 6],
    text:
      'Soterrado vagante (Ameaças de Arton, p. 353; se não tiver este acessório, 5 e 6 resultam em um guardião das cinzas).'
  }
];

async function injectTables() {
  console.log('\n--- Injetando Tabelas de Rolagem da Edição 21 em rt20-021-tabelas ---');
  const db = await openHierarchicalPack('rt20-021-tabelas');

  for (const tableId of [TABLE_ENCONTROS_ID, TABLE_CONGELADO_ID]) {
    for await (const [oldResKey] of db.iterator({
      gte: `!tables.results!${tableId}.`,
      lte: `!tables.results!${tableId}.\uffff`
    })) {
      await db.del(oldResKey);
    }
  }

  const encontrosDoc = {
    _id: TABLE_ENCONTROS_ID,
    name: 'Encontros Aleatórios — A Cripta de Keenn (Edição 21)',
    folder: null,
    sort: 500000,
    formula: '1d6',
    img: SYSTEM_ICONS + 'itens/gerais/gorlogg.webp',
    description:
      '<p>Cada tentativa no teste estendido de Sobrevivência (CD 15, 3 sucessos) da Cena 2 da Parte 1 — “Aço e Cinzas” — resulta em um encontro aleatório: “role 1d6 no quadro” (p. 8). Resultados verbatim da tabela da p. 9.</p>',
    results: ENCONTROS_RESULTS.map(r => r.id),
    replacement: true,
    displayRoll: true,
    flags: {},
    _stats: statsHeader
  };

  await db.put(`!tables!${TABLE_ENCONTROS_ID}`, encontrosDoc);
  for (const r of ENCONTROS_RESULTS) {
    await db.put(`!tables.results!${TABLE_ENCONTROS_ID}.${r.id}`, {
      _id: r.id,
      _dbKey: `!tables.results!${TABLE_ENCONTROS_ID}.${r.id}`,
      type: 'text',
      name: r.name,
      img: 'icons/svg/d20-black.svg',
      description: `<p>${r.name}</p>`,
      text: r.name,
      weight: 1,
      range: r.range,
      drawn: false,
      flags: {},
      _stats: statsHeader
    });
  }
  console.log(`✓ Tabela "${encontrosDoc.name}" salva com ${ENCONTROS_RESULTS.length} resultados.`);

  const congeladoDoc = {
    _id: TABLE_CONGELADO_ID,
    name: 'Guerreiro Congelado (Edição 21)',
    folder: null,
    sort: 600000,
    formula: '1d6',
    img: SYSTEM_ICONS + 'ameacas/esqueleto-de-elite.png',
    description: '<p>Enunciado verbatim do PDF (p. 10): “Mestre, role 1d6:”.</p>',
    results: CONGELADO_RESULTS.map(r => r.id),
    replacement: true,
    displayRoll: true,
    flags: {},
    _stats: statsHeader
  };

  await db.put(`!tables!${TABLE_CONGELADO_ID}`, congeladoDoc);
  for (const r of CONGELADO_RESULTS) {
    await db.put(`!tables.results!${TABLE_CONGELADO_ID}.${r.id}`, {
      _id: r.id,
      _dbKey: `!tables.results!${TABLE_CONGELADO_ID}.${r.id}`,
      type: 'text',
      name: r.name,
      img: 'icons/svg/d20-black.svg',
      description: `<p>${r.text}</p>`,
      text: r.text,
      weight: 1,
      range: r.range,
      drawn: false,
      flags: {},
      _stats: statsHeader
    });
  }
  console.log(`✓ Tabela "${congeladoDoc.name}" salva com ${CONGELADO_RESULTS.length} resultados.`);
  await db.close();
}

// ============================================================================
// 4. MACROS (rt20-021-macros)
// ============================================================================

const MACRO_ID = 'fld021MacroRunas';

const macroScript = `/**
 * A Cripta de Keenn — RT20-021 (Fúlgor dos Deuses, Edição 21)
 * Rastreador dos dois perigos complexos da edição: "Runas Protetoras" (ND 1, p. 16)
 * e "Renascer Dourado" (ND 9, p. 20). Controla os contadores 4 sucessos x 4 falhas,
 * a escada da CD das runas (+5 após a 2ª falha, reinício após a 4ª), os ajustes de
 * ficha do Protetor Fullgori por número de falhas (p. 21-22) e rola 1d6 nos
 * Encontros Aleatórios (p. 9). Compatível com Foundry VTT v12, v13 e v14.
 */
const FLAG_KEY = "fullgor21Cripta";
const PERIGOS = {
  runas: { nome: "Runas Protetoras", suc: 4, fal: 4, nd: "1" },
  renascer: { nome: "Renascer Dourado", suc: 4, fal: 4, nd: "9" }
};
const FALHAS = {
  runas: [
    "1ª falha: uma onda de calor percorre a câmara, todos sentem as runas os “observando”.",
    "2ª falha: as runas “percebem” estar sendo violadas por intrusos. A CD dos testes seguintes aumenta em +5.",
    "3ª falha: o personagem que falhou tem uma visão rápida de si mesmo ajoelhado diante de algo perigoso, mas não pode vê-lo porque seus olhos foram arrancados. Fica esmorecido até o fim da cena.",
    "4ª falha: as proteções das runas são ativadas. Todos no aposento sofrem 2d6 pontos de dano de trevas (Reflexos CD 14 reduz à metade). O teste estendido deve ser reiniciado."
  ],
  renascer: [
    "1ª falha: o brasão de Keenn gravado no chão se quebra espontaneamente. Luz dourada vaza nas frestas, construindo o novo corpo.",
    "2ª falha: a criatura pré-fullgori grita, um eco agonizante que rasga os tímpanos. Todos sofrem 1d4 pontos de dano psíquico.",
    "3ª falha: uma sombra escapa da luz. Um vulto fragmentado, que murmura: “Vocês... me mataram...” Cada personagem faz um teste de Vontade (CD 14) ou fica abalado por 1 rodada.",
    "4ª falha: o renascimento se completa. Uma nova criatura surge, o protetor fullgori. O combate inicia na próxima cena."
  ]
};
const SUCESSOS = {
  runas: [
    "1º sucesso: uma runa pulsa com mais força.",
    "2º sucesso: a porta emite um som grave, como uma respiração.",
    "3º sucesso: um fragmento de pedra se solta. Os personagens sentem que algo no outro lado está ciente da tentativa. E espera.",
    "4º sucesso: a luz da sala muda de tom — de dourado doentio para âmbar contido."
  ],
  renascer: [
    "1º sucesso: a luz pulsa mais lentamente, como hesitação.",
    "2º sucesso: partes da forma antiga persistem.",
    "3º sucesso: a voz ecoa em palavras quebradas: ”Ke... Keenn... ”",
    "4º sucesso: um símbolo de Arsenal surge brevemente — logo rejeitado."
  ]
};
const FORMAS = {
  0: "Forma Contida (0–1 falhas): comportamento hesitante, oscilante entre fé e ódio. Iniciativa –5, Defesa –5, RD –5, cada dado de dano diminui em um passo, –20 PV. Redenção: ação padrão + Religião ou Diplomacia (CD 18) deixa o protetor atordoado por 1 rodada (uma vez por cena).",
  2: "Forma Parcial (2 falhas): comportamento agressivo, mas fragmentado. Quatro ajustes entre Iniciativa –5, Defesa –5, RD –5, cada dano de dano diminui em um passo, –20 PV. Sem redenção; Enganação (CD 20) deixa o protetor confuso por 1 rodada (uma vez por cena).",
  3: "Forma Parcial (3 falhas): comportamento agressivo, mas fragmentado. Três ajustes entre Iniciativa –5, Defesa –5, RD –5, cada dano de dano diminui em um passo, –20 PV. Sem redenção; Enganação (CD 20) deixa o protetor confuso por 1 rodada (uma vez por cena).",
  4: "Forma Plena (4 falhas): comportamento totalmente tomado pelo Fullgor; habilidades completas conforme a ficha Protetor Fullgori, em NPCs e Criaturas. Diálogos desconexos: orações de Keenn, dogmas de Arsenal e uivos indiscerníveis."
};
const ENCONTROS = [
  { r: 1, nome: "Bárbaro Solitário" },
  { r: 2, nome: "Cicatrizes de Keenn" },
  { r: 3, nome: "Mercador Hynne" },
  { r: 4, nome: "Gorloggs Malditos" },
  { r: 5, nome: "Guerreiro Congelado" },
  { r: 6, nome: "Ruína da Guerra" }
];

function estadoAtual() {
  const bruto = game.user.getFlag("world", FLAG_KEY) || {};
  const perigo = PERIGOS[bruto.perigo] ? bruto.perigo : "runas";
  return { perigo: perigo, suc: Number(bruto.suc || 0), fal: Number(bruto.fal || 0) };
}

function marcadores(atual, max) {
  let saida = "";
  for (let i = 0; i < max; i++) {
    saida += i < atual ? "[x] " : "[ ] ";
  }
  return saida;
}

function resumoTexto(p) {
  const cfg = PERIGOS[p.perigo];
  return "<strong>" + cfg.nome + " (ND " + cfg.nd + ")</strong> — Sucessos: " + p.suc + "/" + cfg.suc + " " +
    marcadores(p.suc, cfg.suc) + "· Falhas: " + p.fal + "/" + cfg.fal + " " + marcadores(p.fal, cfg.fal);
}

function cdAtual(p) {
  if (p.perigo !== "runas") return "";
  return p.fal >= 2 ? "CD dos testes seguintes: +5 sobre a CD base da tabela de perícias." : "CD dos testes: valor base da tabela de perícias.";
}

function formaTexto(falhas) {
  if (falhas <= 1) return FORMAS[0];
  if (falhas === 2) return FORMAS[2];
  if (falhas === 3) return FORMAS[3];
  return FORMAS[4];
}

function opcoesHtml(p) {
  let html = "";
  for (const chave of Object.keys(PERIGOS)) {
    const cfg = PERIGOS[chave];
    html += "<option value='" + chave + "'" + (chave === p.perigo ? " selected" : "") + ">" +
      cfg.nome + " (ND " + cfg.nd + " — " + cfg.suc + " x " + cfg.fal + ")</option>";
  }
  return html;
}

function conteudoDialogo(p) {
  return "<form>" +
    "<p>" + resumoTexto(p) + "</p>" +
    "<p><label>Perigo: <select name='fullgor21Perigo'>" + opcoesHtml(p) + "</select></label></p>" +
    "<p><small>Runas Protetoras: +2 nos testes para quem veste ou empunha um símbolo sagrado de Keenn. " +
    "Renascer Dourado: cada falha aumenta as capacidades do protetor fullgori na cena seguinte.</small></p>" +
    (p.perigo === "renascer" ? "<p><small>" + formaTexto(p.fal) + "</small></p>" : "") +
    "<p><small>" + cdAtual(p) + "</small></p>" +
    "</form>";
}

async function publicar(texto) {
  await ChatMessage.create({
    content: "<div style='border:2px solid #800000;padding:8px;border-radius:6px;'>" + texto + "</div>"
  });
}

function lerPerigo(form, atual) {
  const raiz = form && form.querySelector ? form : (form && form[0] ? form[0] : null);
  if (!raiz || !raiz.querySelector) return atual;
  const campo = raiz.querySelector("[name='fullgor21Perigo']");
  return campo && PERIGOS[campo.value] ? campo.value : atual;
}

async function acao(tipo, form) {
  const p = estadoAtual();
  const escolhido = lerPerigo(form, p.perigo);
  if (escolhido !== p.perigo) {
    p.perigo = escolhido;
    p.suc = 0;
    p.fal = 0;
    await publicar("<p>Perigo alterado para <strong>" + PERIGOS[escolhido].nome + "</strong> — contadores zerados.</p>");
  }
  const cfg = PERIGOS[p.perigo];

  if (tipo === "zero") {
    await game.user.setFlag("world", FLAG_KEY, { perigo: p.perigo, suc: 0, fal: 0 });
    await publicar("<p><strong>" + cfg.nome + "</strong>: contadores de sucesso e falha zerados.</p>");
    return;
  }

  if (tipo === "encontro") {
    const rolagem = await new Roll("1d6").evaluate();
    const encontro = ENCONTROS.filter(function (e) { return e.r === rolagem.total; })[0] || ENCONTROS[0];
    if (rolagem.toMessage) {
      await rolagem.toMessage({ flavor: "Encontros Aleatórios — A Cripta de Keenn" });
    }
    await publicar("<p><strong>Encontro " + encontro.r + " — " + encontro.nome + "</strong></p>" +
      "<p>Cada tentativa no teste estendido de Sobrevivência (CD 15, 3 sucessos) resulta em um encontro aleatório (p. 8).</p>");
    return;
  }

  if (tipo === "fal") {
    p.fal = p.fal + 1;
    let texto = "<p>" + resumoTexto(p) + "</p>";
    const indice = Math.min(p.fal, cfg.fal) - 1;
    texto += "<p><strong>Falha " + p.fal + ":</strong> " + FALHAS[p.perigo][indice] + "</p>";
    if (p.perigo === "runas" && p.fal === 2) {
      texto += "<p style='color:#b71c1c'><strong>A CD dos testes seguintes aumenta em +5.</strong></p>";
    }
    if (p.perigo === "renascer") {
      texto += "<p><em>" + formaTexto(p.fal) + "</em></p>";
    }
    if (p.fal >= cfg.fal) {
      if (p.perigo === "runas") {
        p.suc = 0;
        p.fal = 0;
        texto += "<p style='color:#b71c1c'><strong>Quarta falha:</strong> 2d6 pontos de dano de trevas em todos no aposento (Reflexos CD 14 reduz à metade). O teste estendido é reiniciado.</p>";
      } else {
        texto += "<p style='color:#b71c1c'><strong>Renascimento completo:</strong> o protetor fullgori surge — o combate inicia na próxima cena.</p>";
      }
    }
    await game.user.setFlag("world", FLAG_KEY, p);
    await publicar(texto);
    return;
  }

  p.suc = Math.min(cfg.suc, p.suc + 1);
  await game.user.setFlag("world", FLAG_KEY, p);
  let texto = "<p>" + resumoTexto(p) + "</p>";
  texto += "<p><em>" + SUCESSOS[p.perigo][p.suc - 1] + "</em></p>";
  if (p.suc >= cfg.suc) {
    texto += "<p style='color:#1b5e20'><strong>Perigo superado!</strong></p>";
  }
  await publicar(texto);
}

const dialogoHtml = conteudoDialogo(estadoAtual());

if (foundry && foundry.applications && foundry.applications.api && foundry.applications.api.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "A Cripta de Keenn — Perigos & Encontros (Edição 21)" },
    content: dialogoHtml,
    buttons: [
      {
        action: "suc",
        icon: "fas fa-plus",
        label: "+ Sucesso",
        default: true,
        callback: function (event, button) {
          return acao("suc", button ? button.form : null);
        }
      },
      {
        action: "fal",
        icon: "fas fa-minus",
        label: "+ Falha",
        callback: function (event, button) {
          return acao("fal", button ? button.form : null);
        }
      },
      {
        action: "encontro",
        icon: "fas fa-dice-d6",
        label: "Encontro (1d6)",
        callback: function (event, button) {
          return acao("encontro", button ? button.form : null);
        }
      },
      {
        action: "zero",
        icon: "fas fa-rotate-left",
        label: "Zerar",
        callback: function (event, button) {
          return acao("zero", button ? button.form : null);
        }
      }
    ]
  });
} else {
  new Dialog({
    title: "A Cripta de Keenn — Perigos & Encontros (Edição 21)",
    content: dialogoHtml,
    buttons: {
      suc: { icon: "<i class='fas fa-plus'></i>", label: "+ Sucesso", callback: function (html) { return acao("suc", html); } },
      fal: { icon: "<i class='fas fa-minus'></i>", label: "+ Falha", callback: function (html) { return acao("fal", html); } },
      encontro: { icon: "<i class='fas fa-dice-d6'></i>", label: "Encontro (1d6)", callback: function (html) { return acao("encontro", html); } },
      zero: { icon: "<i class='fas fa-rotate-left'></i>", label: "Zerar", callback: function (html) { return acao("zero", html); } }
    },
    default: "suc"
  }).render(true);
}
`;

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 21 em rt20-021-macros ---');
  const db = await openHierarchicalPack('rt20-021-macros');

  const macroDoc = {
    _id: MACRO_ID,
    name: 'A Cripta de Keenn — Perigos & Encontros (Edição 21)',
    type: 'script',
    folder: null,
    sort: 500000,
    img: SYSTEM_ICONS + 'magias/runa-de-protecao.webp',
    scope: 'global',
    command: macroScript,
    author: 'kL8nfmJOQTqjeU2x',
    ownership: { default: 2 },
    flags: {},
    _stats: statsHeader
  };

  await db.put(`!macros!${MACRO_ID}`, macroDoc);
  console.log(`✓ Macro "${macroDoc.name}" salva.`);
  await db.close();
}

async function runAll() {
  console.log('================================================================================');
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DE FÚLGOR DOS DEUSES — EDIÇÃO 21 (A CRIPTA DE KEENN)');
  console.log('================================================================================');

  await injectThreats();
  await injectJournals();
  await injectTables();
  await injectMacros();

  console.log('================================================================================');
  console.log('🎉 INJEÇÃO DA EDIÇÃO 21 CONCLUÍDA COM SUCESSO NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('================================================================================\n');
}

if (require.main === module) {
  runAll().catch(err => {
    console.error('❌ Falha na injeção da Edição 21:', err);
    process.exit(1);
  });
}

module.exports = { runAll, injectThreats, injectJournals, injectTables, injectMacros };
