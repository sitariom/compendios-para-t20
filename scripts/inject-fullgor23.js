#!/usr/bin/env node
/**
 * Injeção Canônica Integral de Fúlgor dos Deuses — Edição 23: Glória à Humanidade (RT20-023)
 *
 * Fonte única da verdade: `catalogo/materiais/RT20-023/digest.md` (conferido linha por linha
 * contra o `extracao.json` do PDF de 35 páginas, com página de origem em cada citação).
 *
 * Packs (hierárquicos) em `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-23/`:
 *  - rt20-023-ameacas  (Actor)        8 documentos: 6 npc + 2 hazard
 *  - rt20-023-diarios  (JournalEntry) fld023DiarioGlo (7 páginas)
 *  - rt20-023-tabelas  (RollTable)    2 tabelas 1d6 (Jornada Suspeita p. 6; Caça aos Puristas p. 22)
 *  - rt20-023-macros   (Macro)        fld023MacroGlor (script v12–v14, DialogV2 + fallback Dialog)
 *
 * NÃO há pack de itens/poderes nesta edição: o digest §4 declara explicitamente que o PDF
 * **não traz nenhuma ficha de item, poder concedido, distinção ou parceiro** (a Gema da
 * Purificação aparece só em texto corrido, sem preço, categoria ou espaço).
 *
 * Decisões de fidelidade registradas no código (todas rastreáveis ao digest):
 *  - ND: somente três rótulos são inequívocos (Cultista 1/2, Carvarel Enfraquecido 1,
 *    Acólito 1). Os demais são etiquetas gráficas flutuantes do layout: o `ND 2` da p. 28
 *    é atribuído ao Carvarel fullgori (única ficha da página com PV/Defesa compatíveis);
 *    o `ND 1` intercalado dentro de "Sinos Infinitos" (p. 31) é tratado como etiqueta do
 *    Ídolo Fullgori e **removido** do texto da habilidade. O Espião Purista não tem rótulo
 *    algum na p. 30 → `nd` vazio, registrado como ausente (nunca estimado).
 *  - CD (`system.attributes.cd`): sempre a CD declarada na ficha, nunca calculada.
 *    Espião 16 (única CD impressa: "Fort CD 16 evita" do Veneno), Ídolo 18 ("Ref CD 18" /
 *    "Fort CD 18"), Acólito 16 ("CD 16, limite de PM 3"). Carvarel x2 e Cultista não
 *    declaram CD → 0.
 *  - PM: só o Acólito traz "Pontos de Mana 18" (p. 30); as outras cinco fichas não têm
 *    linha de PM → 0, registrado como ausente.
 *
 * Observação de IDs: `_id` com exatamente 16 caracteres alfanuméricos (`scripts/audit.js`):
 * prefixo `fld023` (6 caracteres) + 10 caracteres.
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildNpcActor,
  buildHazardActor,
  buildCanonicalBiography
} = require('./create-entry');

const ED23_PACKS_DIR = path.join(
  __dirname,
  '..',
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-23'
);

const TOKENS_DIR = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_ICONS = 'systems/tormenta20/icons/';

// Ícones usados (todos listados em `scripts/valid-system-icons.json`).
const ICON = {
  carvarel: SYSTEM_ICONS + 'ameacas/guerreiro-de-chifres.png',
  cultista: SYSTEM_ICONS + 'ameacas/cultista-da-traicao.png',
  espiao: SYSTEM_ICONS + 'ameacas/bandido.png',
  acolito: SYSTEM_ICONS + 'ameacas/capelao-de-guerra.png',
  idolo: SYSTEM_ICONS + 'ameacas/colosso-supremo.png',
  ritual: SYSTEM_ICONS + 'ameacas/sacerdote-da-tormenta.png',
  gema: SYSTEM_ICONS + 'itens/itens-magicos/gema-elemental.webp',
  machado: SYSTEM_ICONS + 'itens/equipamentos/machado-de-guerra.webp',
  martelo: SYSTEM_ICONS + 'itens/equipamentos/martelo-de-guerra.webp',
  adaga: SYSTEM_ICONS + 'itens/equipamentos/adaga.webp',
  chifres: SYSTEM_ICONS + 'poderes/ameacas/chifres.webp',
  pancada: SYSTEM_ICONS + 'poderes/ameacas/pancada.webp',
  marrada: SYSTEM_ICONS + 'poderes/ameacas/marrada.webp',
  investida: SYSTEM_ICONS + 'poderes/ameacas/investida.webp',
  ataqueTrevas: SYSTEM_ICONS + 'poderes/ameacas/ataque-trevas.webp',
  sacrificarServo: SYSTEM_ICONS + 'poderes/ameacas/sacrificar-servo.webp',
  imunidadeMagia: SYSTEM_ICONS + 'poderes/ameacas/imunidade-magia.webp',
  odioPuro: SYSTEM_ICONS + 'poderes/ameacas/odio-puro.webp',
  ataqueFurtivo: SYSTEM_ICONS + 'poderes/ameacas/ataque-furtivo.webp',
  visaoAmpla: SYSTEM_ICONS + 'poderes/ameacas/visao-ampla.webp',
  veneno: SYSTEM_ICONS + 'poderes/ameacas/veneno.webp',
  percepcaoTemporal: SYSTEM_ICONS + 'poderes/ameacas/percepcao-temporal.webp',
  varrer: SYSTEM_ICONS + 'poderes/ameacas/varrer.webp',
  agarrar: SYSTEM_ICONS + 'poderes/ameacas/agarrar.webp',
  urroSelvagem: SYSTEM_ICONS + 'poderes/ameacas/urro-selvagem.webp',
  armaEspiritual: SYSTEM_ICONS + 'magias/arma-espiritual.webp',
  armaMagica: SYSTEM_ICONS + 'magias/arma-magica.webp',
  bencao: SYSTEM_ICONS + 'magias/bencao.webp',
  curarFerimentos: SYSTEM_ICONS + 'magias/curar-ferimentos.webp',
  tabelaJornada: SYSTEM_ICONS + 'magias/caminhos-da-natureza.webp',
  tabelaCaca: SYSTEM_ICONS + 'poderes/classes/especialistas/caminho-explorador.webp',
  macro: SYSTEM_ICONS + 'magias/oracao.webp'
};

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

async function openHierarchicalPack(packName) {
  const packDir = path.join(ED23_PACKS_DIR, packName);
  fs.mkdirSync(packDir, { recursive: true });
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS (rt20-023-ameacas)
// ============================================================================

/** Carvarel Enfraquecido — p. 28 (ND 1, rótulo inequívoco). */
function buildCarvarelEnfraquecido() {
  const atributos = { for: 4, des: 2, con: 3, int: -3, sab: 0, car: -2 };
  const pericias = buildSkills(1, atributos, {
    inic: 4,
    perc: 2,
    fort: 9,
    refl: 7,
    vont: 5,
    atle: 6,
    inti: 2
  });
  // "imunidade a ácido e venenos, redução de dano 5, redução de fogo e frio 10" (p. 28)
  const tracos = buildTracos({
    tamanho: 'med',
    rdGeral: 5,
    imunidadesDano: ['acido'],
    resistencias: { fogo: 10, frio: 10 },
    ic: ['veneno']
  });

  const items = [
    buildWeaponAttack({
      name: 'Machado de guerra cruel',
      img: ICON.machado,
      dano: '1d12+5',
      tipoDano: 'corte',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Machado de guerra +9 (1d12+5, x3).</p>',
      flavorPhrase: 'Para vocês, impuros, ele é punição divina. Para nós, os escolhidos, ele é sinal dos deuses!',
      flavorAction: 'O machado desce com a missão de destruir tudo em sua frente'
    }),
    buildWeaponAttack({
      name: 'Chifres',
      img: ICON.chifres,
      dano: '2d6+5',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> chifres +9 (2d6+5 impacto).</p>',
      flavorPhrase: 'Uma cabeça de bode encimando o corpo humanoide, coberto de pelos.',
      flavorAction: 'Os chifres encontram o alvo'
    }),
    buildSpecialPower({
      name: 'Marrada',
      img: ICON.marrada,
      execucao: 'full',
      custo: 0,
      description:
        '<p>(Completa) O carvarel faz uma investida e ataca com seu machado de guerra e seus chifres. Os dois ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo alvo.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Carvarel Enfraquecido',
    citacao:
      'Para vocês, impuros, ele é punição divina. Para nós, os escolhidos, ele é sinal dos deuses!',
    citacaoAutor: 'Revista Tormenta 20 #23, p. 28',
    observador:
      'Violentos e brutais, os abissais também conhecidos como "guerreiros de chifres" são soldados da matança. Não pensam demais, não se preparam, vão para o combate armados de seus imensos machados com a missão de destruir tudo em sua frente. Sua aparência é terrível, uma cabeça de bode encimando o corpo humanoide, coberto de pelos.',
    observadorAutor: 'Revista Tormenta 20 #23, p. 28',
    descricao:
      'é um espírito (abissal) Médio que integra os <em>Guardiões Abissais</em> da Cena 3 da Parte 1: o encontro canônico é <em>Carvarel enfraquecido x2</em> (p. 8) e a ficha volta como encontro aleatório "6. Guardião Carvarel" na Caça aos Puristas (p. 22). Destruídos, os demônios deixam seus machados de guerra cruéis e tesouro padrão (p. 9).',
    fonte: 'Fúlgor dos Deuses — Edição 23 (RT20-023), p. 28'
  });

  return buildNpcActor({
    id: 'fld023CarvEnfraq',
    name: 'Carvarel Enfraquecido',
    img: ICON.carvarel,
    nd: '1',
    cd: 0, // a ficha (p. 28) não declara nenhuma CD
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (abissal)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'faro, visão no escuro',
    tesouro: 'Padrão.',
    equipamento: 'Machado de guerra cruel',
    atributos,
    attributes: {
      pv: { value: 30, max: 30 },
      pm: { value: 0, max: 0 }, // "Pontos de Mana — ausente no PDF extraído" (p. 28)
      defesa: { value: 16, base: 14 }, // 16 - Des 2 = 14
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'imunidade a ácido e venenos, redução de dano 5, redução de fogo e frio 10',
    pericias,
    items,
    ataquescac: 'Machado de guerra +9 (1d12+5, x3) ou chifres +9 (2d6+5 impacto)',
    tokenTexture: TOKENS_DIR + 'troggore.png',
    biography
  });
}

/** Carvarel fullgori — p. 28 (rótulo flutuante `ND 2`, única ficha compatível da página). */
function buildCarvarelFullgori() {
  const atributos = { for: 5, des: 3, con: 4, int: -3, sab: 0, car: -1 };
  const pericias = buildSkills(2, atributos, {
    inic: 6,
    perc: 3,
    fort: 10,
    refl: 8,
    vont: 2,
    atle: 8,
    inti: 5
  });
  // "imunidade a ácido e venenos, redução de dano 10, resistência a magia divina +2" (p. 28)
  // + caixa "Habilidades Fullgori" (p. 31): imunes a acertos críticos, cansaço, metabolismo,
  // metamorfose e paralisia.
  const tracos = buildTracos({
    tamanho: 'med',
    rdGeral: 10,
    imunidadesDano: ['acido'],
    ic: ['veneno', 'critico', 'cansaco', 'metabolismo', 'metamorfose', 'paralisia']
  });

  const items = [
    buildWeaponAttack({
      name: 'Machado de guerra cruel',
      img: ICON.machado,
      dano: '1d12+5',
      tipoDano: 'corte',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Machado de guerra +13 (1d12+5, x3) e chifres +13 (2d6+5 impacto).</p>',
      flavorPhrase: 'São os cães de guarda ideais para os fanáticos puristas.',
      flavorAction: 'O machado ornado de luz doentia desce sobre o alvo'
    }),
    buildWeaponAttack({
      name: 'Chifres',
      img: ICON.chifres,
      dano: '2d6+5',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      ataques: 1,
      description: '<p><strong>Ataque Corpo a Corpo:</strong> chifres +13 (2d6+5 impacto).</p>',
      flavorPhrase: 'O pouco de racionalidade que havia nesses guerreiros demoníacos não está mais lá.',
      flavorAction: 'Os chifres corrompidos atingem o alvo'
    }),
    buildSpecialPower({
      name: 'Decepador Divino',
      img: ICON.ataqueTrevas,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>O machado de guerra do carvarel fullgori causa +1d6 de dano de essência contra devotos e suraggel.</p>'
    }),
    buildSpecialPower({
      name: 'Marrada Fullgori',
      img: ICON.investida,
      execucao: 'full',
      custo: 0,
      description:
        '<p>(Completo) O carvarel percorre até o dobro do seu deslocamento em linha reta, golpeando todas as criaturas em seu caminho. Ele faz um teste de ataque com o machado de guerra e chifres e compara com a Defesa de cada criatura adjacente aos espaços por onde passou.</p>'
    }),
    buildSpecialPower({
      name: 'Teofagia',
      img: ICON.sacrificarServo,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>'
    }),
    buildSpecialPower({
      name: 'Imunidades Fullgori',
      img: ICON.imunidadeMagia,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Carvarel fullgori',
    citacao:
      'Apesar de sua origem infernal, os demônios são seres divinos, criados pelo lado cruel e sombrio da influência dos deuses.',
    citacaoAutor: 'Revista Tormenta 20 #23, p. 28',
    observador:
      'O pouco de racionalidade que havia nesses guerreiros demoníacos não está mais lá. São os cães de guarda ideais para os fanáticos puristas.',
    observadorAutor: 'Revista Tormenta 20 #23, p. 28',
    descricao:
      'é o carvarel tocado "pela luz doente fullgori" (p. 28) — espírito (abissal) Médio que partilha as habilidades fullgori da caixa da p. 31 (Teofagia e Imunidades). Aparece em <em>Carvarel fullgori x2</em> na Cena 1 da Parte 4: Portas Profanadas (p. 23). "Os carvarel fullgori não falam, apenas rosnam" (p. 24).',
    fonte: 'Fúlgor dos Deuses — Edição 23 (RT20-023), p. 28'
  });

  return buildNpcActor({
    id: 'fld023CarvFullgo',
    name: 'Carvarel fullgori',
    img: ICON.carvarel, // mesma arte-base do abissal "guerreiro de chifres" (p. 28)
    nd: '2', // etiqueta gráfica flutuante da p. 28 (ver nota de cabeçalho)
    cd: 0, // a ficha não declara CD
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (abissal)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'faro, visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: 'Machado de guerra cruel',
    atributos,
    attributes: {
      pv: { value: 65, max: 65 },
      pm: { value: 0, max: 0 },
      defesa: { value: 18, base: 15 }, // 18 - Des 3 = 15
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto:
      'imunidade a ácido e venenos, redução de dano 10, resistência a magia divina +2',
    pericias,
    items,
    ataquescac: 'Machado de guerra +13 (1d12+5, x3) e chifres +13 (2d6+5 impacto)',
    tokenTexture: TOKENS_DIR + 'guardiao-lamento-abissal.png',
    biography
  });
}

/** Cultista da Pureza Divina — p. 29 (ND 1/2). */
function buildCultistaPurista() {
  const atributos = { for: 2, des: 0, con: 1, int: -1, sab: 0, car: -1 };
  const pericias = buildSkills(1, atributos, {
    inic: 4,
    perc: 2,
    fort: 3,
    refl: 0,
    vont: 5
    // "Perícias — ausente no PDF extraído" (p. 29)
  });
  const tracos = buildTracos({ tamanho: 'med' });

  const items = [
    buildWeaponAttack({
      name: 'Martelo de guerra',
      img: ICON.martelo,
      dano: '1d8+3',
      tipoDano: 'impacto',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Martelo de guerra +7 (1d8+3, x3).</p>',
      flavorPhrase: 'Arsenal e Valkaria não sussurram sua revelação. Eles bradam, em batalha, pelo fim desses povos imundos.',
      flavorAction: 'O martelo consagrado desce sobre o infiel'
    }),
    buildSpecialPower({
      name: 'Ódio Puro',
      img: ICON.odioPuro,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Como um purista, o cultista recebe +5 em testes de Vontade quando está seguindo ordens de um superior (qualquer purista com ND maior) e +2 em rolagens de dano contra humanoides não humanos.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Cultista da Pureza Divina',
    citacao:
      'Arsenal e Valkaria não sussurram sua revelação. Eles bradam, em batalha, pelo fim desses povos imundos.',
    citacaoAutor: 'Revista Tormenta 20 #23, p. 29',
    observador:
      'Os mais fracos, apenas cultistas devotados, são pouco mais que soldados da causa, iludidos pela fantasia de um dever maior que si mesmos.',
    observadorAutor: 'Revista Tormenta 20 #23, p. 29',
    descricao:
      'é o soldado raso do Templo da Pureza Divina, em Izmorra: "Na doutrina anterior à ascensão purista, não humanos já eram tidos como seres inferiores. Tudo aquilo que era diferente, ou desviasse de seu normal, era caçado e destruído" (p. 29). O encontro canônico é <em>Cultista da Pureza Divina x6</em> (p. 12), e a célula purista original é descrita como "4d6+10 cultistas" (p. 25).',
    fonte: 'Fúlgor dos Deuses — Edição 23 (RT20-023), p. 29'
  });

  return buildNpcActor({
    id: 'fld023CultPurist',
    name: 'Cultista da Pureza Divina',
    img: ICON.cultista,
    nd: '1/2',
    cd: 0, // a ficha não declara CD
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão normal',
    tesouro: 'Padrão.',
    equipamento: 'Brunea, martelo de guerra.',
    atributos,
    attributes: {
      pv: { value: 6, max: 6 },
      pm: { value: 0, max: 0 },
      defesa: { value: 15, base: 15 }, // 15 - Des 0 = 15
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'Nenhuma',
    pericias,
    items,
    ataquescac: 'Martelo de guerra +7 (1d8+3, x3)',
    tokenTexture: TOKENS_DIR + 'capanga-de-deenar.png',
    biography
  });
}

/** Espião Purista — p. 30 (sem rótulo de ND na página; ND registrado como ausente). */
function buildEspiaoPurista() {
  const atributos = { for: 1, des: 3, con: 2, int: 1, sab: 1, car: 2 };
  const pericias = buildSkills(1, atributos, {
    inic: 7,
    perc: 5,
    fort: 0,
    refl: 11,
    vont: 5,
    acro: 5,
    enga: 9,
    furt: 10,
    intu: 5,
    inve: 5,
    ladi: 7
  });
  const tracos = buildTracos({ tamanho: 'med', ic: ['evasao'] });

  const items = [
    buildWeaponAttack({
      name: 'Adaga',
      img: ICON.adaga,
      dano: '1d4+1',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Adaga +7 (1d4+1, 19, mais veneno).</p>',
      flavorPhrase: 'Purista disfarçado como morador de Izmorra, espionava os heróis durante o dia.',
      flavorAction: 'A adaga envenenada busca um personagem já envolvido em combate'
    }),
    buildSpecialPower({
      name: 'Ataque Furtivo',
      img: ICON.ataqueFurtivo,
      execucao: 'passive',
      custo: 0,
      description: '<p>Ataque Furtivo +2d6.</p>'
    }),
    buildSpecialPower({
      name: 'Ódio Puro',
      img: ICON.odioPuro,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Como um purista, o espião recebe +5 em testes de Vontade quando está seguindo as ordens de um superior (qualquer purista com ND maior) e +2 em rolagens de dano contra humanoides não humanos.</p>'
    }),
    buildSpecialPower({
      name: 'Um Na Multidão',
      img: ICON.visaoAmpla,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>O espião purista recebe +10 em testes de Enganação para manter seu disfarce e em testes de Vontade contra efeitos que possam revelar sua verdadeira identidade.</p>'
    }),
    buildSpecialPower({
      name: 'Veneno',
      img: ICON.veneno,
      execucao: 'passive',
      custo: 0,
      cd: 16,
      resistencia: 'Fortitude evita',
      description: '<p>Peçonha comum (perde 1d12 PV, Fort CD 16 evita).</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Espião Purista',
    citacao:
      'Purista disfarçado como morador de Izmorra, espionava os heróis durante o dia (pode até mesmo ter sido abordado durante as investigações).',
    citacaoAutor: 'Revista Tormenta 20 #23, p. 13',
    observador:
      'Percebê-lo em meio ao tumulto exige um teste de Intuição ou Percepção oposto à Enganação do espião (p. 30). Em caso de falha, o alvo fica desprevenido contra seu ataque furtivo.',
    observadorAutor: 'Revista Tormenta 20 #23, p. 13',
    descricao:
      'é o infiltrador purista de Izmorra: surge após 1d4 rodadas na emboscada da Cena 2 da Parte 2 (p. 13) e volta como encontro "4. Espião Purista" na Caça aos Puristas (p. 22). A ficha do PDF não traz linha de ND nem de PM — ambos registrados como ausentes, nunca estimados.',
    fonte: 'Fúlgor dos Deuses — Edição 23 (RT20-023), p. 30'
  });

  return buildNpcActor({
    id: 'fld023EspiPurist',
    name: 'Espião Purista',
    img: ICON.espiao,
    nd: '', // "ND — ausente no PDF extraído" (p. 30)
    cd: 16, // única CD impressa na ficha: "Peçonha comum (perde 1d12 PV, Fort CD 16 evita)" (p. 30)
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão normal',
    tesouro: 'Padrão.',
    equipamento:
      'Adaga, armadura de couro, dose de peçonha comum x6, estojo de disfarces aprimorado, gazua.',
    atributos,
    attributes: {
      pv: { value: 20, max: 20 },
      pm: { value: 0, max: 0 },
      defesa: { value: 14, base: 11 }, // 14 - Des 3 = 11
      cd: 16
    },
    resistencias: tracos,
    resistenciasTexto: 'evasão',
    pericias,
    items,
    ataquescac: 'Adaga +7 (1d4+1, 19, mais veneno)',
    tokenTexture: TOKENS_DIR + 'capanga-de-deenar.png',
    biography
  });
}

/** Acólito da Pureza Divina — p. 30 (ND 1, CD 16, PM 18). */
function buildAcolitoPurista() {
  const atributos = { for: 3, des: 0, con: 3, int: 0, sab: 3, car: -1 };
  const pericias = buildSkills(1, atributos, {
    inic: 4,
    perc: 7,
    fort: 7,
    refl: 1,
    vont: 13,
    mist: 3,
    reli: 6
  });
  const tracos = buildTracos({ tamanho: 'med', ic: ['medo'] });

  const items = [
    buildWeaponAttack({
      name: 'Martelo de guerra',
      img: ICON.martelo,
      dano: '1d8+5',
      tipoDano: 'impacto',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Martelo de guerra +10 (1d8+5, x3).</p>',
      flavorPhrase: 'A pureza nasce da dor. O sangue é o batismo da humanidade.',
      flavorAction: 'O martelo do acólito desce sobre o oponente mais forte'
    }),
    buildSpecialPower({
      name: 'Ódio Puro',
      img: ICON.odioPuro,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Como um purista, o acólito da Pureza Divina recebe +5 em testes de Vontade quando está seguindo as ordens de um superior (qualquer purista com ND maior) e +2 em rolagens de dano contra humanoides não humanos.</p>'
    }),
    buildSpellItem({
      name: 'Arma Espiritual',
      img: ICON.armaEspiritual,
      circulo: 1,
      tipo: 'div',
      escola: 'con',
      execucao: 'action',
      custoPM: 3,
      alcance: 'short',
      alvo: '1 criatura adjacente',
      duracao: 'sust',
      description:
        '<p>(Padrão, 3 PM, sustentada) Uma vez por rodada, como uma ação livre, o acólito causa 2d6 pontos de dano de impacto automaticamente a uma criatura adjacente. Se não fizer isso e sofrer um ataque corpo a corpo nesta rodada, ele pode usar uma reação para causar este dano ao atacante.</p>',
      source: 'Fúlgor dos Deuses — Edição 23'
    }),
    buildSpellItem({
      name: 'Arma Mágica',
      img: ICON.armaMagica,
      circulo: 1,
      tipo: 'uni',
      escola: 'tra',
      execucao: 'action',
      custoPM: 3,
      alcance: 'short',
      alvo: '1 arma adjacente',
      duracao: 'scene',
      description:
        '<p>(Padrão, 3 PM) Até o fim da cena, uma arma adjacente se torna mágica, fornecendo +2 nos testes de ataque e rolagens de dano.</p>',
      source: 'Fúlgor dos Deuses — Edição 23'
    }),
    buildSpellItem({
      name: 'Bênção',
      img: ICON.bencao,
      circulo: 1,
      tipo: 'div',
      escola: 'enc',
      execucao: 'action',
      custoPM: 3,
      alcance: 'short',
      alvo: 'aliados em alcance curto',
      duracao: 'scene',
      description:
        '<p>(Padrão, 3 PM) Aliados em alcance curto recebem +2 em testes de ataque e rolagens de dano até o fim da cena.</p>',
      source: 'Fúlgor dos Deuses — Edição 23'
    }),
    buildSpellItem({
      name: 'Curar Ferimentos',
      img: ICON.curarFerimentos,
      circulo: 1,
      tipo: 'div',
      escola: 'evo',
      execucao: 'action',
      custoPM: 3,
      alcance: 'touch',
      alvo: '1 criatura adjacente',
      duracao: 'inst',
      formulaCura: '4d8+4',
      description: '<p>(Padrão, 3 PM) Uma criatura adjacente cura 4d8+4 PV.</p>',
      source: 'Fúlgor dos Deuses — Edição 23'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Acólito da Pureza Divina',
    citacao:
      'Inicia o combate provendo suporte aos cultistas por meio de Bênção e Curar Ferimentos. Surgindo oportunidade, lança Arma Espiritual.',
    citacaoAutor: 'Revista Tormenta 20 #23, p. 13',
    observador:
      'Quando metade ou mais cultistas caem derrotados, lança Arma Mágica e entra em combate contra o oponente mais forte.',
    observadorAutor: 'Revista Tormenta 20 #23, p. 13',
    descricao:
      'é o clérigo de Arsenal de 3º nível que sustenta a célula purista em Izmorra: "Magias Como um clérigo de Arsenal de 3º nível (CD 16, limite de PM 3)" (p. 30). Além do tesouro padrão, "ele tem consigo três poções (role na Tabela 8-12: Poções, Tormenta20, p. 341) e quatro itens diversos restantes" (p. 24).',
    fonte: 'Fúlgor dos Deuses — Edição 23 (RT20-023), p. 30'
  });

  return buildNpcActor({
    id: 'fld023AcolPurist',
    name: 'Acólito da Pureza Divina',
    img: ICON.acolito,
    nd: '1',
    cd: 16, // "CD 16, limite de PM 3" (p. 30)
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão normal',
    tesouro: 'Padrão.',
    equipamento: 'Escudo leve, martelo de guerra, meia armadura, símbolo sagrado.',
    atributos,
    attributes: {
      pv: { value: 56, max: 56 },
      pm: { value: 18, max: 18 }, // "Pontos de Mana 18" (p. 30)
      defesa: { value: 17, base: 17 }, // 17 - Des 0 = 17
      cd: 16
    },
    resistencias: tracos,
    resistenciasTexto: 'imunidade a medo',
    pericias,
    items,
    ataquescac: 'Martelo de guerra +10 (1d8+5, x3)',
    tokenTexture: TOKENS_DIR + 'sacerdote-caido.png',
    biography
  });
}

/** Ídolo Fullgori — p. 31 (etiqueta `ND 1` intercalada no texto de "Sinos Infinitos"). */
function buildIdoloFullgori() {
  const atributos = { for: 6, des: 0, con: 6, int: -2, sab: 2, car: -5 };
  const pericias = buildSkills(1, atributos, {
    inic: 4,
    perc: 6,
    fort: 16,
    refl: 4,
    vont: 10
    // "Perícias — ausente no PDF extraído" (p. 31)
  });
  // "imunidade a efeitos de movimento e a medo, redução de dano 10, resistência a magia divina +5"
  // + caixa "Habilidades Fullgori" (p. 31).
  const tracos = buildTracos({
    tamanho: 'gra',
    rdGeral: 10,
    ic: ['medo', 'critico', 'cansaco', 'metabolismo', 'metamorfose', 'paralisia'],
    icCustom: 'Efeitos de movimento'
  });

  const items = [
    buildWeaponAttack({
      name: 'Pancada',
      img: ICON.pancada,
      dano: '1d10+5',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      ataques: 2,
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Pancada x2 +14 (1d10+5).</p>',
      flavorPhrase: 'Sou o punho da Pureza Divina. Sou a vontade da Supremacia.',
      flavorAction: 'O monolito andante esmaga o alvo'
    }),
    buildSpecialPower({
      name: 'Almejar o Fullgor',
      img: ICON.percepcaoTemporal,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando o ídolo fullgori faz um teste de perícia, um resultado de 19 ou mais no dado sempre é um sucesso, não importando o valor a ser alcançado.</p>'
    }),
    buildSpecialPower({
      name: 'Arsenal Fullgurante',
      img: ICON.varrer,
      execucao: 'full',
      custo: 0,
      alcance: 'short',
      alvo: 'todas as criaturas ao seu redor',
      description:
        '<p>(Completo) O ídolo manifesta armas douradas e golpeia todas as criaturas ao seu redor. Ele faz um único teste de ataque de pancada e compara com a Defesa de cada criatura em seu alcance. Se acertar, causa o dano do ataque +1d8 pontos de dano de essência. Recarga (movimento).</p>'
    }),
    buildSpecialPower({
      name: 'Grilhões Luminosos',
      img: ICON.agarrar,
      execucao: 'move',
      custo: 0,
      alcance: 'short',
      alvo: '1 criatura',
      cd: 18,
      resistencia: 'Reflexos evita',
      description:
        '<p>(Movimento) Correntes de luz doentia se enroscam em uma criatura em alcance curto, deixando-a agarrada (Ref CD 18 evita). Uma vítima agarrada pode tentar se livrar, gastando uma ação padrão para fazer um teste de Atletismo ou Vontade (CD 18). Uma criatura que comece seu turno agarrada por essa habilidade sofre 1d8+1 pontos de dano de essência. O ídolo pode manter até duas criaturas agarradas desta maneira.</p>'
    }),
    buildSpecialPower({
      name: 'Ódio Fullgori',
      img: ICON.odioPuro,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>O ídolo recebe +5 em testes de Vontade contra efeitos causados por não humanos e recebe +2 em rolagens de dano contra não humanos e devotos.</p>'
    }),
    buildSpecialPower({
      name: 'Sinos Infinitos',
      img: ICON.urroSelvagem,
      execucao: 'action',
      custo: 0,
      alcance: 'short',
      alvo: 'todas as criaturas em alcance curto',
      cd: 18,
      resistencia: 'Fortitude parcial',
      // O rótulo gráfico "ND 1" que o extrator insere no meio desta frase foi movido para a
      // linha de ND da ficha (ver digest 2.0 e 2.6). Nenhuma outra palavra foi alterada.
      description:
        '<p>(Padrão) O ídolo pisoteia o chão, emitindo um som retumbante. Todas as criaturas em alcance curto sofrem 4d8+4 pontos de dano de essência, ficam surdas por 1d4 rodadas e atordoadas por 1 rodada (Fort CD 18 reduz o dano à metade e evita as condições). Uma criatura só pode ser atordoada por esta habilidade uma vez por cena. Recarga (movimento).</p>'
    }),
    buildSpecialPower({
      name: 'Teofagia',
      img: ICON.sacrificarServo,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>'
    }),
    buildSpecialPower({
      name: 'Imunidades Fullgori',
      img: ICON.imunidadeMagia,
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Ídolo Fullgori',
    citacao: 'Arsenal sonha com conquista. Valkaria, com ambição. O Fullgor corrige ambos.',
    citacaoAutor: 'Revista Tormenta 20 #23, p. 30',
    observador: 'Ele executa. Ele julga. É a arma perfeita de uma fé imperfeita.',
    observadorAutor: 'Revista Tormenta 20 #23, p. 30',
    descricao:
      'é a abominação da Cena 3 da Parte 4: "Do altar partido, moldado em pedra viva e carne sacrificada, ergue-se a abominação" (p. 30). Espírito (fullgori) Grande, tem 150 PV e Defesa 22; o encontro canônico é <em>Ídolo Fullgori (p. 31)</em>. Cada sucesso no perigo complexo "Ritual Purista" anula uma habilidade da ficha, na ordem; "Destruído, o ídolo deixa 1d6+2 estilhas cristalinas" (p. 27).',
    fonte: 'Fúlgor dos Deuses — Edição 23 (RT20-023), p. 31'
  });

  return buildNpcActor({
    id: 'fld023IdoloFullg',
    name: 'Ídolo Fullgori',
    img: ICON.idolo,
    nd: '1', // etiqueta de layout da p. 31 (ver nota de cabeçalho); nenhum outro rótulo na página
    cd: 18, // "Ref CD 18 evita" (Grilhões Luminosos) e "Fort CD 18" (Sinos Infinitos), p. 31
    papel: 'solo',
    tipoMonstro: 'esp',
    raca: 'Espírito (fullgori)',
    tamanho: 'gra',
    deslocamento: '9m (6q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum.',
    equipamento: '', // "Equipamento — ausente no PDF extraído" (p. 31)
    atributos,
    attributes: {
      pv: { value: 150, max: 150 },
      pm: { value: 0, max: 0 },
      defesa: { value: 22, base: 22 }, // 22 - Des 0 = 22
      cd: 18
    },
    resistencias: tracos,
    resistenciasTexto:
      'imunidade a efeitos de movimento e a medo, redução de dano 10, resistência a magia divina +5',
    pericias,
    items,
    ataquescac: 'Pancada x2 +14 (1d10+5)',
    tokenTexture: TOKENS_DIR + 'defensor-rochoso-desperto.png',
    biography
  });
}

/** Perigos complexos / desafios com estado (p. 25 e p. 15–17). */
const HAZARDS = [
  {
    id: 'fld023RitualPuri',
    name: 'Ritual Purista (Perigo Complexo ND 4)',
    nd: '4',
    img: ICON.ritual,
    token: TOKENS_DIR + 'sacerdote-de-hyninn-deturpado.png',
    goal: 'Impedir ou interferir com o ritual purista.',
    effects:
      '<p>Os personagens devem acumular cinco sucessos antes de quatro falhas. A CD inicial dos testes é igual à quantidade total de puristas restantes (máximo CD 30). Cada sucesso reduz a CD do perigo (representando a derrota de alguns puristas) e anula uma habilidade do ídolo fullgori (veja a Cena 3). Cada falha resulta em ataques bem-sucedidos dos puristas (cada personagem sofre 2d6 pontos de dano de corte) ou mortes de prisioneiros (+1d6 cativos morrem, além dos que morreriam pela rodada). Cada jogador escolhe qual efeito prefere sofrer, representando sua disposição para proteger as vítimas com seu próprio sacrifício.</p>' +
      '<p><em>A câmara vibra com o choque de aço e feitiço, o fedor de sangue e energia divina corrompida. Cada instante é uma guerra — contra fanáticos enlouquecidos, contra uma religião que não existe, contra o tempo. No centro de tudo, o ídolo pulsa como um coração profano, alimentado por vidas inocentes. Apenas vocês se interpõem entre as vítimas e a ruína final.</em> (p. 25)</p>' +
      '<ul>' +
      '<li>Considere que a célula purista era originalmente formada por 4d6+10 cultistas, 1d6+2 acólitos, 1d4 espiões, e seu líder. Subtraia todos os puristas derrotados em combates anteriores: todos os puristas restantes no culto estarão reunidos aqui. (p. 25)</li>' +
      '<li>O líder conduzindo o ritual é Kalhast, um frade purista. Mantido vivo pelo próprio Fullgor, ele não pode ser morto durante o ritual. Caso o rito seja concluído, o frade cai morto, totalmente exaurido — um preço terrível cobrado pelo ritual acelerado. (p. 25)</li>' +
      '<li>Existem 2d6+20 prisioneiros entre anões, medusas e humanos. 1d6 já estão mortos quando os aventureiros chegam. Assim que a cena começa, outros 1d6 morrem por rodada. (p. 25)</li>' +
      '</ul>' +
      '<p><strong>Variante — o ritual como combate (p. 26):</strong> Se escolher esse caminho, antes da primeira rodada, peça um teste de Misticismo ou Religião (CD 15). O teste revela que o ritual será completado em 5 rodadas. A cada rodada, 2d6 cultistas da Pureza Divina, 1 acólito e 1 espião param de participar do ritual e atacam o grupo. A cada rodada, +1d6 cultistas se juntam ao combate. Se um acólito ou espião for eliminado, é substituído por outro.</p>' +
      '<p>Se eliminarem todos os membros restantes do culto até a rodada final, e ainda existirem prisioneiros vivos, o ídolo fullgori perde as quatro primeiras habilidades em sua ficha. Caso consigam vencer os puristas, mas todos os prisioneiros tiverem morrido, o ídolo perde suas primeiras duas habilidades. Finalmente, se na rodada final não tiverem vencido, todos os puristas e prisioneiros morrem, e o ídolo se ergue com sua ficha completa. (p. 26)</p>' +
      '<p><small>A tabela do PDF (p. 25) tem duas colunas — <strong>Perícia | Efeito</strong> — e <strong>não</strong> traz coluna de CD por perícia: a CD é a CD do perigo (número de puristas restantes, máximo CD 30).</small></p>',
    actions: `
        <li><strong>Atuação ou Enganação (CD do perigo):</strong> Abala as convicções dos puristas, convence alguns a hesitar ou fugir. Reduz a CD dos próximos testes em –2.</li>
        <li><strong>Cura ou Diplomacia (CD do perigo):</strong> Alivia o sofrimento dos prisioneiros, ajuda-os a resistir ao dreno de vida. Nenhum prisioneiro morre nesta rodada.</li>
        <li><strong>Guerra (CD do perigo):</strong> Posiciona o grupo na câmara de formas mais efetivas. Reduz a CD dos próximos testes em –2.</li>
        <li><strong>Intuição ou Investigação (CD do perigo):</strong> Identifica os elementos mais importantes no ritual (escrituras, entonações, posturas...) e aponta esses pontos fracos. Reduz a CD dos próximos testes em –2.</li>
        <li><strong>Ladinagem (CD do perigo):</strong> Liberta alguns prisioneiros de seus grilhões, remove-os do ponto onde suas vidas são drenadas. Nenhum prisioneiro morre nesta rodada.</li>
        <li><strong>Luta ou Pontaria (CD do perigo):</strong> Abate puristas ou abala a concentração do frade celebrante. Reduz a CD dos próximos testes em –2.</li>
        <li><strong>Misticismo (CD do perigo):</strong> Interfere com o fluxo de energia vital que há entre os prisioneiros e o ídolo. Nenhum prisioneiro morre nesta rodada.</li>
        <li><strong>Ofício (CD do perigo):</strong> Danifica o ídolo criticamente antes que este desperte.</li>
        <li><strong>Religião (CD do perigo):</strong> Roga a Arsenal e Valkaria que rejeitem esta loucura celebrada em seus nomes. Nenhum prisioneiro morre nesta rodada.</li>
    `
  },
  {
    id: 'fld023GemaPurifi',
    name: 'Gema da Purificação de Velmira (Desafio com Contagem Regressiva)',
    nd: '', // o PDF não traz selo de ND para este desafio (p. 15–17)
    img: ICON.gema,
    token: TOKENS_DIR + 'isco-do-fullgor.png',
    goal:
      'Desativar a Gema da Purificação cravada no peito de Velmira antes da detonação, salvando a medusa e todos os que estiverem por perto.',
    effects:
      '<p><strong>Reconhecimento (p. 15–16):</strong> Cada jogador pode fazer um único teste, e informações de uma mesma perícia são cumulativas (em um resultado 20 em Conhecimento, recebe a informação de CD 15 e 18).</p>' +
      '<ul>' +
      '<li>Percepção CD 15 — A gema pisca em ritmo cada vez mais acelerado, sugerindo que algo perigoso vai acontecer em instantes.</li>' +
      '<li>Intuição CD 15 — A medusa é corajosa, mas sua urgência e angústia sugerem que ela teme por sua vida, e também pelas vidas de outros.</li>' +
      '<li>Conhecimento, Guerra ou Misticismo CD 15 — Aquilo em seu peito é uma Gema da Purificação, engenho mágico explosivo utilizado pelos puristas para transformar prisioneiros em armadilhas vivas.</li>' +
      '<li>Conhecimento, Guerra ou Misticismo CD 18 — A detonação da gema pode ser adiada com o uso de magias ou perícias certas.</li>' +
      '<li>Conhecimento ou Ladinagem CD 22 — As melhores perícias para deter a detonação são: Cura, Ladinagem, Misticismo, Ofício (alquimista, armeiro ou engenhoqueiro).</li>' +
      '<li>Misticismo CD 22 — As seguintes magias arcanas podem ser úteis para deter a detonação: Alarme, Resistência a Energia, Toque Chocante, Tranca Arcana, Transmutar Objetos e Visão Mística. Cada uma equivale a um sucesso automático em um teste de perícia. No entanto, cada uma pode ser utilizada apenas uma vez.</li>' +
      '<li>Religião CD 22 — As seguintes magias divinas podem ser úteis para deter a detonação: Compreensão, Consagrar, Curar Ferimentos, Detectar Ameaças, Escudo da Fé, Orientação, Proteção Divina, Resistência a Energia, Santuário e Visão Mística. Cada uma equivale a um sucesso automático em um teste de perícia. No entanto, cada uma pode ser utilizada apenas uma vez.</li>' +
      '</ul>' +
      '<p><strong>Desarme (p. 16):</strong></p>' +
      '<ul>' +
      '<li>Cada personagem tem direito a um teste por rodada, com a perícia que escolher. Ou, em vez disso, pode lançar uma magia para sucesso automático.</li>' +
      '<li>A cada rodada, Velmira responde uma pergunta. Qualquer personagem pode fazer uma pergunta como uma ação livre.</li>' +
      '<li>A CD dos testes começa em 10. A cada rodada, ela aumenta +5.</li>' +
      '<li>Alguns dos testes adiam a detonação em 1 rodada, outros fornecem bônus para testes. Lançar uma das magias citadas anteriormente também adia a detonação em 1 rodada.</li>' +
      '<li>Se os personagens não conseguirem evitar a detonação, a Gema da Purificação detona no fim da rodada.</li>' +
      '<li>Em caso de detonação, todos os personagens em até 9m sofrem 6d6 pontos de dano de essência (Reflexos CD 20 reduz à metade). Velmira morre sem direito a testes.</li>' +
      '<li>Após 2 rodadas, cada nova rodada bem-sucedida reduz o dano da explosão em –1d6. Velmira ainda morre, por sofrer dano diretamente em seus órgãos vitais.</li>' +
      '<li>Chegando a um total de 8 rodadas bem-sucedidas, os personagens conseguem desativar a gema por completo e salvar Velmira.</li>' +
      '</ul>' +
      '<p><strong>Versão alternativa impressa na p. 17 (o digest registra a divergência sem corrigi-la):</strong> A rebeldia da medusa ativou sua Gema da Purificação. Ela começa a zunir e vai explodir no final da primeira rodada, matando a medusa e causando 6d6 pontos de dano de essência em todas as criaturas em alcance curto. Diferente de como aparece em Ameaças de Arton, desativar esta gema é um teste estendido de Ladinagem ou Misticismo (CD 28, três sucessos), bem mais difícil que o padrão. A cada sucesso, a explosão é adiada para o fim de uma rodada seguinte (primeiro sucesso, fim da segunda rodada; segundo sucesso, fim da terceira, etc). Em caso de falha total, ela detona imediatamente. Caso perguntem algo que não esteja na lista, ou algo sem relevância, um teste de Investigação (CD 15) evita que a pergunta seja desperdiçada.</p>' +
      '<p><small>Contexto: "Quando a vítima realiza alguma ação proibida (determinada no momento do implante), a gema se ativa, detonando em instantes" (p. 15). "Purificados são apresentados no acessório Ameaças de Arton, p. 279" (p. 15).</small></p>',
    actions: `
        <li><strong>Conhecimento:</strong> para recomendar o melhor procedimento. +2 em outro teste.</li>
        <li><strong>Cura:</strong> para realizar o procedimento cirúrgico com precisão, evitando nervos e runas ativadoras. Adia por 1 rodada.</li>
        <li><strong>Diplomacia:</strong> para confortar a medusa, ajudando a responder com clareza. +2 em outro teste.</li>
        <li><strong>Enganação:</strong> para iludir a gema com truques místicos ou distrair a vítima de sua dor. +2 em outro teste.</li>
        <li><strong>Guerra:</strong> para advertir sobre técnicas e procedimentos puristas. +2 em outro teste.</li>
        <li><strong>Iniciativa, Intuição:</strong> para perceber instantes críticos em que a gema pulsa ou reage. +2 em outro teste.</li>
        <li><strong>Investigação:</strong> para fazer as perguntas certas. Evita perguntar algo diferente da lista.</li>
        <li><strong>Ladinagem:</strong> para manipular os mecanismos delicados como faria com uma armadilha ou fechadura arcana. Adia por 1 rodada.</li>
        <li><strong>Misticismo:</strong> para detectar as camadas mágicas da gema, enfraquecer sua matriz arcana ou canalizar energia oposta para neutralizá-la. Adia por 1 rodada.</li>
        <li><strong>Ofício (alquimista):</strong> para preparar reagentes neutralizantes ou solventes arcanos capazes de inibir temporariamente a ativação mágica da gema. Adia por 1 rodada.</li>
        <li><strong>Ofício (armeiro ou engenhoqueiro):</strong> para tratar a gema como um mecanismo delicado, aplicando técnicas de desarme, isolamento ou manipulação precisa de circuitos místicos. Adia por 1 rodada.</li>
        <li><strong>Percepção:</strong> para apontar pontos importantes ou vulneráveis. +2 em outro teste.</li>
    `
  }
];

async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigos da Edição 23 em rt20-023-ameacas ---');
  const db = await openHierarchicalPack('rt20-023-ameacas');

  for (const build of [
    buildCarvarelEnfraquecido,
    buildCarvarelFullgori,
    buildCultistaPurista,
    buildEspiaoPurista,
    buildAcolitoPurista,
    buildIdoloFullgori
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
      `✓ Ator "${actorDoc.name} (ND ${actorDoc.system.attributes.nd || 'ausente'})" salvo em rt20-023-ameacas com ${embeddedDocs.length} subdocumentos.`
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
    console.log(`✓ Perigo "${hz.name}" salvo em rt20-023-ameacas.`);
  }

  await db.close();
}

// ============================================================================
// 2. DIÁRIO (rt20-023-diarios)
// ============================================================================

const JOURNAL_ID = 'fld023DiarioGlor';
const P = 'Compendium.compendios-para-t20.';

const JOURNAL_PAGES = [
  {
    _id: 'p023FichaEdicao1',
    name: '1. Ficha da Edição 23 · Glória à Humanidade',
    sort: 100000,
    content: `<h2>Revista Tormenta 20 #23 — Fúlgor dos Deuses: Glória à Humanidade</h2>
<p><strong>Edição 23 | Janeiro de 2026</strong> (p. 2) · terceiro capítulo da campanha Fulgor dos Deuses (p. 4) · aventura para quatro personagens de 3º nível (p. 4).</p>
<p><strong>Créditos (p. 2, verbatim):</strong> "Criação: Marcelo Cassaro. Desenvolvimento: Daniel Duran. Head Editorial: Tiago Orib. Revisão: Camila Villalba, José Cerqueira e Rafael Dei Svaldi. Direção de Arte e Projeto Gráfico: Dan Ramos. Diagramação: Vic Terra e José Cerqueira. Arte: Janio Garcia e Pietro Antognioni. Assistente de Produção: Laura Reginin. Cartografia: Diego Martinez, Gabriel "Gaparaujjo" Araujo e Samuel Walber. Editora-chefe: Karen Soarele. Diretor-geral: Guilherme Dei Svaldi."</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Glória à Humanidade é um título irônico: quando “humanidade” justifica ódio e guerra, não resta glória alguma.<br /><span style="font-weight:bold;color:#800000">— Marcelo Cassaro, quadro “Devoção Distorcida” (p. 3)</span></blockquote>
<p><strong>Epígrafe de abertura (p. 4):</strong> <em>“O Fullgor corrompe o divino. Mas o que acontece quando ele toca uma fé já corrompida?”</em></p>
<h3>Devoção Distorcida (p. 3)</h3>
<p>Marcelo Cassaro explica o título: “O título desta aventura — Glória à Humanidade — é referência direta a NieR: Automata”.</p>
<h3>Resumo da Aventura (p. 4)</h3>
<p>“Segue o formato padrão: quatro partes, ideais para sessões semanais, cada uma com três cenas — combate, desafio e interação. Algumas cenas podem ser omitidas, reduzindo o tempo de jogo.”</p>
<ul>
  <li><strong>Parte 1: O Silêncio de Izmorra</strong> (p. 5) — Símbolos Calados · Jornada Suspeita · Guardiões Abissais</li>
  <li><strong>Parte 2: Segredo Terrível</strong> (p. 10) — Indesejados · Emboscados · Purificada</li>
  <li><strong>Parte 3: Pureza Divina</strong> (p. 18) — Plano de Salvação · Interrogatório (opcional) · Caça aos Puristas (opcional)</li>
  <li><strong>Parte 4: Deturpação do Mal</strong> (p. 23) — Portas Profanadas · Rito Profano · Luta Decisiva</li>
</ul>
<p>Ao final, “Todos os personagens chegam ao 4º nível.” (p. 27) e “Fulgor dos Deuses continua na próxima aventura, O Jardim e o Tumor.” (p. 27)</p>
<p><strong>Fichas desta edição:</strong> @UUID[${P}rt20-023-ameacas.Actor.fld023CarvEnfraq]{Carvarel Enfraquecido (ND 1)}, @UUID[${P}rt20-023-ameacas.Actor.fld023CarvFullgo]{Carvarel fullgori (ND 2)}, @UUID[${P}rt20-023-ameacas.Actor.fld023CultPurist]{Cultista da Pureza Divina (ND 1/2)}, @UUID[${P}rt20-023-ameacas.Actor.fld023EspiPurist]{Espião Purista}, @UUID[${P}rt20-023-ameacas.Actor.fld023AcolPurist]{Acólito da Pureza Divina (ND 1)} e @UUID[${P}rt20-023-ameacas.Actor.fld023IdoloFullg]{Ídolo Fullgori}.</p>
<p><small>O Sumário (p. 2) imprime “Parte 4: deturpação do mal ... 19” e “NPCs &amp; Criaturas ... 24”; no corpo do PDF a Parte 4 abre na p. 23 e “NPCs e CRIATURAS” na p. 28. As referências deste diário seguem o PDF.</small></p>`
  },
  {
    _id: 'p023Parte1Silenc',
    name: '2. Parte 1 — O Silêncio de Izmorra',
    sort: 200000,
    content: `<h2>Parte 1: O Silêncio de Izmorra (p. 5–9)</h2>
<h3>Cena 1 — Símbolos Calados (p. 5–6)</h3>
<p>O anão Thalgrimm recebe os heróis e entrega o presente da campanha: “(Thalgrimm fornece seis frascos de essência de mana e três poções escolhidas pelo mestre, ou roladas na Tabela 8-13: Poções em Tormenta20).” (p. 6)</p>
<h3>Cena 2 — Jornada Suspeita (p. 6–8)</h3>
<p>“A jornada até Izmorra é resolvida como um teste estendido em grupo de Sobrevivência (CD 18, três sucessos).” (p. 6) “Com o terceiro sucesso no teste estendido, a cena termina.” (p. 8) “Em caso de falha total, os personagens tomam caminhos errados ou são detidos por obstáculos, e o teste estendido recomeça.” (p. 6)</p>
<p>“Cada teste, bem-sucedido ou não, resulta em um encontro aleatório (role 1d6 no quadro). Se rolar um mesmo encontro duas vezes seguidas, role de novo ou escolha outro.” (p. 6)</p>
<p>Tabela: @UUID[${P}rt20-023-tabelas.RollTable.fld023TabJornada]{Encontros Aleatórios (1d6) — Jornada Suspeita}.</p>
<ul>
  <li><strong>1. Vozes no Caminho (p. 6–7):</strong> “Todos os personagens fazem testes de Vontade (CD 18). Falhar resulta na perda de 1PM e em ficar abalado até o fim do teste estendido.”</li>
  <li><strong>2. Cruzamento Cego (p. 7):</strong> “Se os personagens falham em revelar a runa verdadeira, este encontro é considerado uma falha no teste estendido para chegar a Izmorra.”</li>
  <li><strong>5. Caminho Fechado (p. 7–8):</strong> “A barreira pode ser contornada, mas é um grande desvio. O próximo teste de Sobrevivência sofre uma penalidade de –5.”</li>
  <li><strong>6. Perigo: Medusa (p. 8):</strong> “Misticismo (CD 20) diz que, quando alguém é petrificado como estátua e esta é quebrada (como é o caso aqui), a vítima morre e a reversão se torna impossível.”</li>
</ul>
<p>Entre os achados da jornada: “um teste de Percepção (CD 25), ao examinar um espantalho bem de perto, mostra que sua arma está apenas suja — na verdade, é um item superior, um martelo de guerra maciço! Ele pode ser removido e levado sem problemas.” (p. 7)</p>
<h3>Cena 3 — Guardiões Abissais (p. 8–9)</h3>
<p>“Criatura. Carvarel enfraquecido x2 (p. 28)” — @UUID[${P}rt20-023-ameacas.Actor.fld023CarvEnfraq]{Carvarel Enfraquecido (ND 1)}. “Os demônios destruídos deixam seus machados de guerra cruéis e tesouro padrão.” (p. 9)</p>
<p>Quadro “Frases em combate” na p. 9 (falas de mesa dos abissais; o digesto não transcreve o conteúdo do quadro).</p>`
  },
  {
    _id: 'p023Parte2Segred',
    name: '3. Parte 2 — Segredo Terrível',
    sort: 300000,
    content: `<h2>Parte 2: Segredo Terrível (p. 10–17)</h2>
<h3>Cena 1 — Indesejados (p. 10–12)</h3>
<p>Quadro “Izmorra, Olhar de Pedra” (p. 10) e as tabelas de investigação por assunto. O quadro “Bônus e Penalidades” (p. 11) rege as investigações na cidade:</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">• +2 para cada anão ou medusa presente no grupo. • Atuação (CD 25) para Impressionar oferece +2 nos próximos testes de perícias baseadas em Carisma. • –5 se houver qualquer devoto óbvio de Arsenal ou Valkaria no grupo.</blockquote>
<h3>Cena 2 — Emboscados (p. 12–13)</h3>
<p>Encontro canônico: “Cultista da Pureza Divina x6 (p. 29), acólito da Pureza Divina (p. 30), espião purista (p. 30)” — @UUID[${P}rt20-023-ameacas.Actor.fld023CultPurist]{Cultista da Pureza Divina (ND 1/2)}, @UUID[${P}rt20-023-ameacas.Actor.fld023AcolPurist]{Acólito da Pureza Divina (ND 1)} e @UUID[${P}rt20-023-ameacas.Actor.fld023EspiPurist]{Espião Purista}.</p>
<ul>
  <li>“Espião Purista. Purista disfarçado como morador de Izmorra, espionava os heróis durante o dia (pode até mesmo ter sido abordado durante as investigações). Surge após 1d4 rodadas, visando um personagem já envolvido em combate para um ataque furtivo com adaga envenenada.” (p. 13)</li>
  <li>“Acólito da Pureza Divina. Inicia o combate provendo suporte aos cultistas por meio de Bênção e Curar Ferimentos. Surgindo oportunidade, lança Arma Espiritual. Quando metade ou mais cultistas caem derrotados, lança Arma Mágica e entra em combate contra o oponente mais forte.” (p. 13)</li>
</ul>
<p>Quadros “Elementos de Cenário” e “Frases em Combate” na p. 13.</p>
<h3>Cena 3 — Purificada (p. 15–17)</h3>
<p>Desafio central da parte: @UUID[${P}rt20-023-ameacas.Actor.fld023GemaPurifi]{Gema da Purificação de Velmira}.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Atenção, mestre! Esta cena é extremamente importante e perigosa, exigindo controle preciso da passagem de tempo e ações dos jogadores. (quadro “Contagem Regressiva”, p. 15)</blockquote>
<p>“um dos mais cruéis artefatos puristas em sua missão de levar extermínio aos não humanos. Quando a vítima realiza alguma ação proibida (determinada no momento do implante), a gema se ativa, detonando em instantes.” (p. 15) “Purificados são apresentados no acessório Ameaças de Arton, p. 279.” (p. 15)</p>
<p>Na voz do purista interrogado: “As Gemas da Purificação, artefatos maravilhosos! Têm sua própria inteligência. Despertam quando o purificado se volta contra seus mestres humanos. Quando os ataca. Quando os trai. Quando protege impuros. Remover? Por que fazê-lo, quando permitem a um impuro viver de forma digna, merecida? Não existe essa opção.” (p. 21)</p>`
  },
  {
    _id: 'p023Parte3Pureza',
    name: '4. Parte 3 — Pureza Divina',
    sort: 400000,
    content: `<h2>Parte 3: Pureza Divina (p. 18–22)</h2>
<h3>Cena 1 — Plano de Salvação (p. 18–19)</h3>
<p>“Todos os testes sugeridos a seguir são testes de perícia estendidos, exigindo três sucessos. Note que mais de um plano pode ser executado, com consequências boas ou ruins para os planos seguintes — por exemplo, planos que resultam em novos combates contra puristas podem prover um prisioneiro para interrogatório, revelando o esconderijo.” (p. 18)</p>
<table style="width:100%;border-collapse:collapse">
  <thead><tr><th>Plano</th><th>Teste (verbatim)</th><th>Sucesso total</th><th>Falha total</th></tr></thead>
  <tbody>
    <tr><td>Descansar (p. 18)</td><td>Furtividade, Ladinagem, Sobrevivência (CD 15).</td><td>“Os heróis encontram abrigo oculto e descansam oito horas sem serem perturbados.”</td><td>“Um novo grupo purista (1d6+2 cultistas) os localiza e ataca, o descanso fracassa.”</td></tr>
    <tr><td>Investigar os mortos (p. 18)</td><td>Investigação, Ladinagem, Percepção (CD 20).</td><td>“Descobrem, entre os pertences do acólito da Pureza Divina, uma anotação revelando o esconderijo.”</td><td>“Quando investigado, o corpo do acólito detona uma armadilha mágica — 2d6 pontos de dano de essência em todas as criaturas adjacentes (Ref CD 20 evita o dano). A anotação é destruída.”</td></tr>
    <tr><td>Vasculhar a cidade (p. 18)</td><td>Investigação, Ladinagem, Percepção (CD 22).</td><td>“Descobrem pistas sólidas — como trilhas, sinais, mapas ou suspeitos escondidos — que indicam movimentações puristas. Cada personagem recupera 5 PM.”</td><td>“São notados, atraindo um novo grupo purista (1d6+2 cultistas); ou acham registros apagados ou corrompidos de propósito (–2 em testes futuros para encontrar o esconderijo).”</td></tr>
    <tr><td>Procurar mais purificados (p. 18)</td><td>Cura, Intuição, Misticismo, Percepção (CD 18).</td><td>“Identificam um novo purificado e podem tentar desativar sua gema.”</td><td>“Tentam com alguém saudável ou provocam alarme — ou pior, detonam a gema.”</td></tr>
    <tr><td>Atrair os puristas para uma emboscada (p. 19)</td><td>Enganação, Furtividade, Guerra (CD 20).</td><td>“1d6+2 cultistas atacam no local e hora escolhidos, permitindo preparação dos personagens. Estes ganham 1 rodada de surpresa.”</td><td>“Os cultistas percebem o blefe e armam uma emboscada reversa, atacando quando não são esperados. Os cultistas ganham 1 rodada de surpresa.”</td></tr>
    <tr><td>Interrogar os moradores (p. 19)</td><td>Intimidação, Diplomacia, Enganação (CD 25).</td><td>“Um morador cede e entrega informações úteis para chegar ao esconderijo purista.”</td><td>“A tentativa causa alvoroço e mais medo entre os locais. Ninguém fala — e a tensão aumenta.”</td></tr>
    <tr><td>Interrogar um purista (p. 19)</td><td>Enganação, Intimidação, Intuição (CD 25).</td><td>“O purista revela a localização do esconderijo. Como sucessos adicionais, também responde as mesmas perguntas disponíveis para Velmira na cena anterior.”</td><td>“O purista finge revelar informações úteis, mas são apenas mentiras (–2 em testes futuros para encontrar o esconderijo).”</td></tr>
    <tr><td>Procurar o esconderijo purista (p. 19)</td><td>Investigação, Sobrevivência (CD 25).</td><td>“Os aventureiros descobrem a existência de um antigo templo anão ao norte, onde os puristas estabeleceram sua base.”</td><td>“Seguem um rastro falso e são atacados por 1d6+2 puristas (ou escolha um encontro aleatório). Devem recomeçar o teste estendido.”</td></tr>
  </tbody>
</table>
<h3>Cena 2 — Interrogatório (p. 19–21, cena opcional)</h3>
<p>“• Cada pergunta a seguir exige um teste de Intimidação (CD 25). Perícias diferentes testadas por outros jogadores podem ajudar, concedendo bônus nesse teste (veja a seguir). • Falhando no teste, o interrogado “se fecha” para essa pergunta específica. Mesmo que um novo teste seja bem-sucedido, ele só responde se sofrer dano.” (p. 20)</p>
<p>“• +2 para cada devoto óbvio de Arsenal ou Valkaria no grupo. • Diplomacia (CD 20) para mostrar empatia sincera. +2 no teste seguinte de Intimidação. • Enganação (CD 20) para convencer que reforços do Reinado estão a caminho, outros prisioneiros já confessaram, os moradores já contaram tudo, ou outra mentira. +2 no teste seguinte de Intimidação. • Religião (CD 20) para argumentar sobre as verdadeiras vontades dos deuses. +2 no teste seguinte de Intimidação. • –2 para cada não humano no grupo. • +2 se o interrogado sofre qualquer dano imediatamente antes da pergunta. • +5 se o interrogado recebe a magia Enfeitiçar, falhando no teste para resistir. • +5 se o interrogado testemunha outro cultista ser morto.” (p. 20)</p>
<h3>Cena 3 — Caça aos Puristas (p. 21–22, cena opcional)</h3>
<p>“A busca pelo Santuário da Pureza Divina requer um teste estendido de Sobrevivência (CD 20, três sucessos).” (p. 21) “Ao final do terceiro sucesso no teste estendido, a cena e a jornada terminam.” (p. 22) “Cada teste de Sobrevivência, bem-sucedido ou não, resulta em um encontro aleatório (role 1d6 no quadro acima).” (p. 22)</p>
<p>Tabela: @UUID[${P}rt20-023-tabelas.RollTable.fld023TabCacaPur]{Encontros Aleatórios (1d6) — Caça aos Puristas}.</p>`
  }
  ,
  {
    _id: 'p023Parte4Deturp',
    name: '5. Parte 4 — Deturpação do Mal',
    sort: 500000,
    content: `<h2>Parte 4: Deturpação do Mal (p. 23–27)</h2>
<h3>Cena 1 — Portas Profanadas (p. 23–24)</h3>
<p>Encontro: “Carvarel fullgori x2 (p. 28)” — @UUID[${P}rt20-023-ameacas.Actor.fld023CarvFullgo]{Carvarel fullgori (ND 2)} —, além do @UUID[${P}rt20-023-ameacas.Actor.fld023AcolPurist]{Acólito da Pureza Divina (ND 1)}.</p>
<ul>
  <li>“estes carvarel, diferentes dos anteriores, demonstram ser criaturas fullgori” e “Os carvarel fullgori não falam, apenas rosnam” (p. 23–24).</li>
  <li>“Além do tesouro padrão, ele tem consigo três poções (role na Tabela 8-12: Poções, Tormenta20, p. 341) e quatro itens diversos restantes (além de frascos vazios já consumidos).” (p. 24)</li>
  <li>“Os machados dos carvarel destruídos se transformam em estilhas cristalinas, como as outras deixadas pelos fullgori.” (p. 24)</li>
  <li>“Após a batalha, os devotos presentes (de qualquer deus) ficam fatigados.” (p. 24)</li>
</ul>
<h3>Cena 2 — Rito Profano (p. 24–26)</h3>
<p>Perigo complexo: @UUID[${P}rt20-023-ameacas.Actor.fld023RitualPuri]{Ritual Purista (Perigo Complexo ND 4)} — cinco sucessos antes de quatro falhas; cada sucesso reduz a CD do perigo (CD = puristas restantes, máximo 30) e anula uma habilidade do Ídolo Fullgori.</p>
<p>“Mais uma vez, a cena é o que parece. Um ritual está sendo conduzido para sugar a vida dos prisioneiros, usando-a para erguer algum tipo de construto mágico deturpado.” (p. 25)</p>
<p>Kalhast conduz o rito: “Se quiserem atacar Kalhast, ele está totalmente concentrado no ritual, não reagindo. Sua Defesa é 28, mas ele está desprevenido (o que reduz sua Defesa para 23). Um acerto, entretanto, não causa qualquer dano ao frade purista, porém aumenta o tempo até o fim do ritual em +1 rodada.” (p. 26)</p>
<p>“O acólito da Pureza Divina segue a mesma tática padrão. Inicia o combate provendo suporte aos demônios por meio de Bênção e Curar Ferimentos. Apenas quando ambos demônios caem, ele lança Arma Mágica e entra em combate. Luta até a morte.” (p. 24)</p>
<h3>Cena 3 — Luta Decisiva (p. 26–27)</h3>
<p>Criatura: @UUID[${P}rt20-023-ameacas.Actor.fld023IdoloFullg]{Ídolo Fullgori}. Se eliminarem todos os membros restantes do culto até a rodada final, o ídolo “perde as quatro primeiras habilidades em sua ficha”; se todos os prisioneiros morrerem, “o ídolo perde suas primeiras duas habilidades”; se o prazo estourar, “o ídolo se ergue com sua ficha completa” (p. 26).</p>
<ul>
  <li>“Destruído, o ídolo deixa 1d6+2 estilhas cristalinas.” (p. 27)</li>
  <li>Recompensas: “familiares agradecidos recompensam os personagens com tesouros variados — principalmente moedas e joias — no valor total equivalente a T$ 100 para cada sobrevivente resgatado.” (p. 27)</li>
  <li>“Após a batalha, os devotos presentes (de qualquer deus) ficam fatigados.” (p. 27)</li>
  <li>“Todos os personagens chegam ao 4º nível.” (p. 27)</li>
</ul>
<p>Ferramenta de mesa: @UUID[${P}rt20-023-macros.Macro.fld023MacroGlori]{Glória à Humanidade — Ritual, Gema e Ídolo (Edição 23)}.</p>`
  },
  {
    _id: 'p023NpcsCriatura',
    name: '6. NPCs e Criaturas',
    sort: 600000,
    content: `<h2>NPCs e Criaturas (p. 28–31)</h2>
<h3>@UUID[${P}rt20-023-ameacas.Actor.fld023CarvEnfraq]{Carvarel Enfraquecido} — Espírito (abissal) Médio, ND 1 (p. 28)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +2, faro, visão no escuro • <strong>Deslocamento</strong> 9m (6q).</li>
  <li><strong>Defesa</strong> 16, Fort +9, Ref +7, Von +5, imunidade a ácido e venenos, redução de dano 5, redução de fogo e frio 10 • <strong>PV</strong> 30.</li>
  <li><strong>Corpo a Corpo</strong> Machado de guerra +9 (1d12+5, x3) ou chifres +9 (2d6+5 impacto).</li>
  <li><strong>Habilidades:</strong> Marrada (Completa).</li>
  <li><strong>For</strong> 4, <strong>Des</strong> 2, <strong>Con</strong> 3, <strong>Int</strong> –3, <strong>Sab</strong> 0, <strong>Car</strong> –2 • <strong>Perícias</strong> Atletismo +6, Intimidação +2.</li>
  <li><strong>Equipamento</strong> Machado de guerra cruel • <strong>Tesouro</strong> Padrão.</li>
</ul>
<h3>@UUID[${P}rt20-023-ameacas.Actor.fld023CarvFullgo]{Carvarel fullgori} — Espírito (abissal) Médio, ND 2 (p. 28)</h3>
<ul>
  <li><strong>Iniciativa</strong> +6, <strong>Percepção</strong> +3, faro, visão no escuro • <strong>Deslocamento</strong> 12m (8q).</li>
  <li><strong>Defesa</strong> 18, Fort +10, Ref +8, Von +2, imunidade a ácido e venenos, redução de dano 10, resistência a magia divina +2 • <strong>PV</strong> 65.</li>
  <li><strong>Corpo a Corpo</strong> Machado de guerra +13 (1d12+5, x3) e chifres +13 (2d6+5 impacto).</li>
  <li><strong>Habilidades:</strong> Decepador Divino, Marrada Fullgori (Completo), Teofagia, Imunidades Fullgori.</li>
  <li><strong>For</strong> 5, <strong>Des</strong> 3, <strong>Con</strong> 4, <strong>Int</strong> –3, <strong>Sab</strong> 0, <strong>Car</strong> –1 • <strong>Perícias</strong> Atletismo +8, Intimidação +5.</li>
  <li><strong>Equipamento</strong> Machado de guerra cruel • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>@UUID[${P}rt20-023-ameacas.Actor.fld023CultPurist]{Cultista da Pureza Divina} — Humanoide (humano) Médio, ND 1/2 (p. 29)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +2 • <strong>Deslocamento</strong> 6m (4q).</li>
  <li><strong>Defesa</strong> 15, Fort +3, Ref +0, Von +5 • <strong>PV</strong> 6.</li>
  <li><strong>Corpo a Corpo</strong> Martelo de guerra +7 (1d8+3, x3).</li>
  <li><strong>Habilidades:</strong> Ódio Puro. <strong>Perícias</strong> ausente no PDF.</li>
  <li><strong>For</strong> 2, <strong>Des</strong> 0, <strong>Con</strong> 1, <strong>Int</strong> –1, <strong>Sab</strong> 0, <strong>Car</strong> –1.</li>
  <li><strong>Equipamento</strong> Brunea, martelo de guerra • <strong>Tesouro</strong> Padrão.</li>
</ul>
<h3>@UUID[${P}rt20-023-ameacas.Actor.fld023EspiPurist]{Espião Purista} — Humanoide (humano) Médio (p. 30)</h3>
<ul>
  <li><strong>ND:</strong> ausente no PDF extraído (nenhum rótulo colado a este bloco).</li>
  <li><strong>Iniciativa</strong> +7, <strong>Percepção</strong> +5 • <strong>Deslocamento</strong> 9m (6q).</li>
  <li><strong>Defesa</strong> 14, Fort +0, Ref +11, Von +5, evasão • <strong>PV</strong> 20.</li>
  <li><strong>Corpo a Corpo</strong> Adaga +7 (1d4+1, 19, mais veneno) • Ataque Furtivo +2d6.</li>
  <li><strong>Habilidades:</strong> Ódio Puro, Um Na Multidão, Veneno (Peçonha comum: perde 1d12 PV, Fort CD 16 evita).</li>
  <li><strong>For</strong> 1, <strong>Des</strong> 3, <strong>Con</strong> 2, <strong>Int</strong> 1, <strong>Sab</strong> 1, <strong>Car</strong> 2 • <strong>Perícias</strong> Acrobacia +5, Enganação +9, Furtividade +10, Intuição +5, Investigação +5, Ladinagem +7.</li>
  <li><strong>Equipamento</strong> Adaga, armadura de couro, dose de peçonha comum x6, estojo de disfarces aprimorado, gazua • <strong>Tesouro</strong> Padrão.</li>
</ul>
<h3>@UUID[${P}rt20-023-ameacas.Actor.fld023AcolPurist]{Acólito da Pureza Divina} — Humanoide (humano) Médio, ND 1 (p. 30)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +7 • <strong>Deslocamento</strong> 6m (4q).</li>
  <li><strong>Defesa</strong> 17, Fort +7, Ref +1, Von +13, imunidade a medo • <strong>PV</strong> 56, <strong>PM</strong> 18.</li>
  <li><strong>Corpo a Corpo</strong> Martelo de guerra +10 (1d8+5, x3).</li>
  <li><strong>Habilidades:</strong> Ódio Puro. <strong>Magias</strong> como um clérigo de Arsenal de 3º nível (CD 16, limite de PM 3): Arma Espiritual (Padrão, 3 PM, sustentada), Arma Mágica (Padrão, 3 PM), Bênção (Padrão, 3 PM), Curar Ferimentos (Padrão, 3 PM).</li>
  <li><strong>For</strong> 3, <strong>Des</strong> 0, <strong>Con</strong> 3, <strong>Int</strong> 0, <strong>Sab</strong> 3, <strong>Car</strong> –1 • <strong>Perícias</strong> Misticismo +3, Religião +6.</li>
  <li><strong>Equipamento</strong> Escudo leve, martelo de guerra, meia armadura, símbolo sagrado • <strong>Tesouro</strong> Padrão.</li>
</ul>
<h3>@UUID[${P}rt20-023-ameacas.Actor.fld023IdoloFullg]{Ídolo Fullgori} — Espírito (fullgori) Grande (p. 31)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +6, percepção às cegas • <strong>Deslocamento</strong> 9m (6q).</li>
  <li><strong>Defesa</strong> 22, Fort +16, Ref +4, Von +10, imunidade a efeitos de movimento e a medo, redução de dano 10, resistência a magia divina +5 • <strong>PV</strong> 150.</li>
  <li><strong>Corpo a Corpo</strong> Pancada x2 +14 (1d10+5).</li>
  <li><strong>Habilidades:</strong> Almejar o Fullgor, Arsenal Fullgurante (Completo), Grilhões Luminosos (Movimento), Ódio Fullgori, Sinos Infinitos (Padrão), Teofagia, Imunidades Fullgori.</li>
  <li><strong>For</strong> 6, <strong>Des</strong> 0, <strong>Con</strong> 6, <strong>Int</strong> –2, <strong>Sab</strong> 2, <strong>Car</strong> –5 • <strong>Perícias</strong> e <strong>Equipamento</strong> ausente no PDF • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>Caixa “Habilidades Fullgori” (p. 31, verbatim)</h3>
<p>Todos os fullgori partilham as seguintes habilidades.</p>
<p><strong>Teofagia.</strong> Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>
<p><strong>Imunidades.</strong> Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>
<h3>NPCs sem ficha nesta edição</h3>
<ul>
  <li><strong>Velmira, Caçadora da Última Luz</strong> (p. 28; ilustração de página inteira na p. 14): “A medusa Velmira era filha das trilhas — arqueira e guardiã dos ermos, acostumada a vigiar vales e monstros.” … “A primeira flecha disparada na escuridão não foi ataque — foi libertação. Velmira recusou o domínio. Recusou o silêncio. E Izmorra ergueu-se com ela.” — não há bloco de estatísticas.</li>
  <li><strong>Kalhast, Frade Purista</strong> (p. 30): “Em condições normais, seria um oponente muito acima das capacidades do grupo (equivalente a um bispo da guerra, Ameaças de Arton, p. 141).” (p. 25) — sem ficha; só Defesa 28 (23 desprevenido) na p. 26.</li>
</ul>
<p><small><strong>Nota sobre os rótulos de ND (artefato de extração):</strong> no texto extraído os selos de ND flutuam entre os blocos. São inequívocos apenas Cultista (1/2, p. 29), Carvarel Enfraquecido (1, p. 28) e Acólito (1, p. 30). O “ND 2” da p. 28 foi atribuído ao Carvarel fullgori; o “ND 1” intercalado no meio de “Sinos Infinitos” (p. 31) virou a etiqueta do Ídolo Fullgori e foi retirado do texto da habilidade. O Espião Purista não tem rótulo algum.</small></p>`
  },
  {
    _id: 'p023RolHerois001',
    name: '7. Rol de heróis e heroínas',
    sort: 700000,
    content: `<h2>Rol de heróis e heroínas (p. 32–35)</h2>
<p>As páginas 32–34 trazem o “Rol de heróis e heroínas” da edição — as listas nominais de <strong>conselheiros</strong> (p. 32–34) e de <strong>desbravadores</strong> (p. 34) que apoiaram a revista. São créditos de apoiadores, sem qualquer mecânica: o digesto registra a existência e a extensão das listas, mas não as transcreve nome por nome (ver §9 do digesto).</p>
<ul>
  <li><strong>p. 32–34:</strong> lista “conselheiros”.</li>
  <li><strong>p. 34:</strong> lista “desbravadores”.</li>
  <li><strong>p. 1 (capa)</strong> e <strong>p. 35 (contracapa):</strong> sem texto extraído no PDF.</li>
  <li><strong>p. 14:</strong> ilustração de página inteira com o título “Velmira, Caçadora da Última Luz” — sem texto de regra.</li>
</ul>
<h3>Como usar esta edição na campanha</h3>
<p>“Fulgor dos Deuses continua na próxima aventura, O Jardim e o Tumor.” (p. 27) Com o Ídolo Fullgori destruído e Izmorra libertada, os heróis chegam ao 4º nível e a campanha segue. As seis fichas desta edição estão em @UUID[${P}rt20-023-ameacas.Actor.fld023CarvEnfraq]{Carvarel Enfraquecido}, @UUID[${P}rt20-023-ameacas.Actor.fld023CarvFullgo]{Carvarel fullgori}, @UUID[${P}rt20-023-ameacas.Actor.fld023CultPurist]{Cultista da Pureza Divina}, @UUID[${P}rt20-023-ameacas.Actor.fld023EspiPurist]{Espião Purista}, @UUID[${P}rt20-023-ameacas.Actor.fld023AcolPurist]{Acólito da Pureza Divina} e @UUID[${P}rt20-023-ameacas.Actor.fld023IdoloFullg]{Ídolo Fullgori}; os dois perigos com estado estão em @UUID[${P}rt20-023-ameacas.Actor.fld023RitualPuri]{Ritual Purista (ND 4)} e @UUID[${P}rt20-023-ameacas.Actor.fld023GemaPurifi]{Gema da Purificação de Velmira}.</p>
<p>Equipamentos citados apenas como recompensa ou loot (sem ficha no PDF): “seis frascos de essência de mana e três poções” de Thalgrimm (p. 6); “um martelo de guerra maciço” superior (p. 7); “três poções” e “quatro itens diversos” do acólito (p. 24); machados de guerra cruéis dos carvarel (p. 9); “1d6+2 estilhas cristalinas” do ídolo (p. 27).</p>`
  }
];

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 23 em rt20-023-diarios ---');
  const db = await openHierarchicalPack('rt20-023-diarios');

  const journalDoc = {
    _id: JOURNAL_ID,
    name: 'Fúlgor dos Deuses — Edição 23: Glória à Humanidade',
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
// 3. TABELAS DE ROLAGEM (rt20-023-tabelas)
// ============================================================================

const TABLES = [
  {
    id: 'fld023TabJornada',
    name: 'Encontros Aleatórios (1d6) — Jornada Suspeita (Edição 23)',
    img: ICON.tabelaJornada,
    description:
      '<p>Quadro "Encontros Aleatórios (1d6)" da Cena 2 da Parte 1: Jornada Suspeita (p. 6). "Cada teste, bem-sucedido ou não, resulta em um encontro aleatório (role 1d6 no quadro). Se rolar um mesmo encontro duas vezes seguidas, role de novo ou escolha outro." (p. 6) Cada resultado traz as regras verbatim do encontro (p. 6–8).</p>',
    results: [
      {
        id: 'res023Jornada001',
        name: '1. Vozes no Caminho',
        range: [1, 1],
        text:
          'Todos os personagens fazem testes de Vontade (CD 18). Falhar resulta na perda de 1PM e em ficar abalado até o fim do teste estendido. Um teste de Investigação (CD 18) revela tubos metálicos enterrados perto do caminho. Uma vez encontrados, um teste de Atuação ou Ofício (artesão) com CD 20 diz que são parte de algum engenho complicado, como um instrumento musical, destinado a converter ventos naturais em sussurros sinistros. Um segundo teste, de Ofício (artesão) ou Conhecimento (CD 25), revela ser trabalho de anões. Sucesso nos três testes cancela a condição, mas não reverte a perda de PM.'
      },
      {
        id: 'res023CruzCego01',
        name: '2. Cruzamento Cego',
        range: [2, 2],
        text:
          'Conhecimento, Investigação ou Ofício (escriba) com CD 20 dizem que todas as runas parecem talhadas por anões, usando sua iconografia. Anões recebem +5 nesse teste. Investigação ou Ladinagem (CD 25) revela se uma runa é falsa ou verdadeira, cada uma exigindo seu próprio teste. Para definir aleatoriamente se a placa analisada é verdadeira, role 1d6 — com um resultado 5 ou 6, é a correta. Se os personagens falham em revelar a runa verdadeira, este encontro é considerado uma falha no teste estendido para chegar a Izmorra.'
      },
      {
        id: 'res023TotemSeco1',
        name: '3. Totens de Sangue Seco',
        range: [3, 3],
        text:
          'Investigação (CD 20) diz que as inscrições foram feitas com sangue. Cura ou Investigação (CD 25) revela ser sangue de animal. um teste de Percepção (CD 25), ao examinar um espantalho bem de perto, mostra que sua arma está apenas suja — na verdade, é um item superior, um martelo de guerra maciço! Com a revelação do martelo, um teste de Intuição (CD 20) sugere que os espantalhos claramente estão ali para desencorajar intrusos, mas a arma pode ser um convite ou pedido de socorro — sutil, escondido, mas também desesperado.'
      },
      {
        id: 'res023EcosLament',
        name: '4. Ecos Lamentosos',
        range: [4, 4],
        text:
          'Um teste de Religião (CD 20) revela que a estátua retrata Heredrimm, como o deus Khalmyr é conhecido entre os anões. Devotos deste deus dispensam o teste. Investigação (CD 18) revela frestas e passagens de ar na estátua. Ofício (artesão) com CD 20 diz que são próprias para produzir assovios intensos quando o vento sopra através. Ofício (artesão) ou Conhecimento (CD 25) revela ser trabalho de anões: estes recebem +5 nos testes. Enquanto os personagens estão aqui, existe uma chance (1 em 1d6) de que os assovios da estátua atraiam criaturas errantes. Use as Tabelas de Encontros Aleatórios para Colina ou Planície, vistas em Ameaças de Arton, p. 424 e 427.'
      },
      {
        id: 'res023CamFechado',
        name: '5. Caminho Fechado',
        range: [5, 5],
        text:
          'Percepção (CD 20) ou Ofício (qualquer relacionado a construções) com CD 15 diz que a construção é realmente recente, com poucos meses. Ofício (escriba) com CD 18 ou Conhecimento (CD 20) diz que a palavra entalhada foi grafada por anões: estes recebem +5 no teste. Três testes de Força (CD 20) ou Atletismo (CD 25) permitem demolir a barreira por completo, mas existe risco. Falhar no teste provoca um desabamento. O personagem que executa o teste, e quaisquer outros adjacentes, sofrem 3d6 pontos de dano de impacto. Um teste de Atletismo (CD 15) realizado por cada personagem permite pular a barreira. Uma queda causa 1d6 pontos de dano de impacto. A barreira pode ser contornada, mas é um grande desvio. O próximo teste de Sobrevivência sofre uma penalidade de –5.'
      },
      {
        id: 'res023PerigoMedu',
        name: '6. Perigo: Medusa',
        range: [6, 6],
        text:
          'Misticismo (CD 20) diz que, quando alguém é petrificado como estátua e esta é quebrada (como é o caso aqui), a vítima morre e a reversão se torna impossível. Um teste de Conhecimento, Investigação ou Ofício (CD 25) diz que o objeto é realmente uma estátua, mas esculpida de forma a imitar um humano vitimado por petrificação. Com a revelação da farsa, Intuição (CD 20) sugere que a estátua foi feita intencionalmente assim para assustar viajantes.'
      }
    ]
  },
  {
    id: 'fld023TabCacaPur',
    name: 'Encontros Aleatórios (1d6) — Caça aos Puristas (Edição 23)',
    img: ICON.tabelaCaca,
    description:
      '<p>Quadro "Encontros Aleatórios (1d6)" da Cena 3 da Parte 3: Caça aos Puristas (p. 22). "Cada teste de Sobrevivência, bem-sucedido ou não, resulta em um encontro aleatório (role 1d6 no quadro acima)." (p. 22) Cinco entradas: a primeira abrange dois resultados (1-2).</p>',
    results: [
      {
        id: 'res023RastrosRec',
        name: '1-2. Rastros Recentes',
        range: [1, 2],
        text:
          'Se chegaram a este encontro como resultado de um teste bem-sucedido, recebem +2 nos próximos testes de Sobrevivência. Se chegaram após uma falha, não conseguem discernir os rastros, nem recebem qualquer bônus.'
      },
      {
        id: 'res023AvisoMacab',
        name: '3. Aviso Macabro',
        range: [3, 3],
        text:
          'Um teste de Cura para necrópsia ou Investigação (CD 20) revela que estão mortos há semanas. Um teste de Intuição (CD 15) diz que foram deixados com a intenção de espantar nativos de Izmorra e outros intrusos. Existe chance (1-2 em 1d6) de que cada corpo contenha uma armadilha mágica; se examinado por meio de toque, uma runa explosiva causa 2d6 pontos de dano de essência aos alvos adjacentes. Reflexos CD 20 evita o dano.'
      },
      {
        id: 'res023EspiaoPuri',
        name: '4. Espião Purista',
        range: [4, 4],
        text:
          'O espião tem a mesma ficha do espião purista visto na Parte 2, Cena 2: Emboscados. Notar o espião na mesma distância exige de cada personagem um teste de Percepção (CD 20). O espião tenta escapar na rodada seguinte, sumindo atrás das pedras. Se conseguir, o próximo teste de Sobrevivência dos personagens resulta automaticamente no encontro Patrulha Purista. Se tiverem meios de atingir o espião desta distância (causando pelo menos 10 pontos de dano, ou qualquer condição), por estar em posição precária, ele escorrega e cai para a morte. Recuperar o corpo e seus pertences (tesouro padrão) é possível, mas exige desviar do caminho e conta como uma falha no teste estendido.'
      },
      {
        id: 'res023PatrulhaPu',
        name: '5. Patrulha Purista',
        range: [5, 5],
        text:
          'São 1d4+1 cultistas da Pureza Divina. Com um resultado 1 em 1d6, haverá também um acólito da Pureza Divina.'
      },
      {
        id: 'res023GuardiaoCa',
        name: '6. Guardião Carvarel',
        range: [6, 6],
        text:
          'Um demônio carvarel enfraquecido (p. 28) como aqueles enfrentados na Parte 1, Cena 3: Guardiões Abissais, surge e ataca os personagens. O demônio segue a mesma estratégia, iniciando com Marrada, priorizando devotos divinos e lutando até a morte.'
      }
    ]
  }
];

async function injectTables() {
  console.log('\n--- Injetando Tabelas de Rolagem da Edição 23 em rt20-023-tabelas ---');
  const db = await openHierarchicalPack('rt20-023-tabelas');

  for (const table of TABLES) {
    for await (const [oldResKey] of db.iterator({
      gte: `!tables.results!${table.id}.`,
      lte: `!tables.results!${table.id}.\uffff`
    })) {
      await db.del(oldResKey);
    }

    const tableDoc = {
      _id: table.id,
      name: table.name,
      folder: null,
      sort: 500000,
      formula: '1d6',
      img: table.img,
      description: table.description,
      results: table.results.map(r => r.id),
      replacement: true,
      displayRoll: true,
      flags: {},
      _stats: statsHeader
    };

    await db.put(`!tables!${table.id}`, tableDoc);
    for (const r of table.results) {
      await db.put(`!tables.results!${table.id}.${r.id}`, {
        _id: r.id,
        _dbKey: `!tables.results!${table.id}.${r.id}`,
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
    console.log(`✓ Tabela "${tableDoc.name}" salva com ${table.results.length} resultados.`);
  }

  await db.close();
}

// ============================================================================
// 4. MACROS (rt20-023-macros)
// ============================================================================

const MACRO_ID = 'fld023MacroGlori';

const macroScript = `/**
 * Glória à Humanidade — RT20-023 (Fúlgor dos Deuses, Edição 23)
 * Rastreador das mecânicas com estado da edição:
 *  - Ritual Purista (p. 25): 5 sucessos x 4 falhas; a CD do perigo é o número de
 *    puristas restantes (máximo 30); cada sucesso anula uma habilidade do Ídolo
 *    Fullgori, na ordem da ficha (p. 31).
 *  - Gema da Purificação (p. 16): CD 10 e +5 por rodada; 8 rodadas bem-sucedidas
 *    desativam a gema; após 2 rodadas cada rodada reduz o dano em -1d6;
 *    detonação = 6d6 de essência em até 9m (Ref CD 20 reduz à metade).
 *  - Ritual como combate (p. 26): 5 rodadas até o rito completar.
 * Compatível com Foundry VTT v12, v13 e v14 (DialogV2 com fallback Dialog).
 */
const FLAG_KEY = "fullgor23Gloria";
const MODOS = {
  ritual: { nome: "Ritual Purista (5 x 4)" },
  gema: { nome: "Gema da Purificação (8 rodadas)" }
};
const HABILIDADES_IDOLO = [
  "Almejar o Fullgor",
  "Arsenal Fullgurante",
  "Grilhões Luminosos",
  "Ódio Fullgori",
  "Sinos Infinitos"
];
const FALHAS_RITUAL = [
  "1ª falha: ataques bem-sucedidos dos puristas (cada personagem sofre 2d6 de corte) ou +1d6 cativos morrem.",
  "2ª falha: idem — o jogador escolhe entre 2d6 de corte em cada personagem ou +1d6 cativos mortos.",
  "3ª falha: idem — a CD do perigo não cai e o ídolo mantém suas habilidades.",
  "4ª falha: falha total do ritual; o ídolo se ergue com a ficha completa."
];
const SUCESSOS_RITUAL = [
  "1º sucesso: uma habilidade do ídolo é anulada e a CD do perigo cai.",
  "2º sucesso: duas habilidades do ídolo anuladas.",
  "3º sucesso: três habilidades do ídolo anuladas.",
  "4º sucesso: quatro habilidades do ídolo anuladas.",
  "5º sucesso: cinco habilidades do ídolo anuladas — ritual impedido."
];

function estadoAtual() {
  const bruto = game.user.getFlag("world", FLAG_KEY) || {};
  const modo = MODOS[bruto.modo] ? bruto.modo : "ritual";
  return {
    modo: modo,
    suc: Number(bruto.suc || 0),
    fal: Number(bruto.fal || 0),
    puristas: Number(bruto.puristas === undefined ? 12 : bruto.puristas),
    rodadas: Number(bruto.rodadas || 0)
  };
}

function marcadores(atual, max) {
  let saida = "";
  for (let i = 0; i < max; i++) {
    saida += i < atual ? "[x] " : "[ ] ";
  }
  return saida;
}

function cdDoPerigo(p) {
  return Math.min(30, Math.max(0, p.puristas));
}

function cdDaGema(p) {
  return 10 + 5 * p.rodadas;
}

function resumoTexto(p) {
  if (p.modo === "gema") {
    return "<strong>Gema da Purificação</strong> — Rodadas bem-sucedidas: " + p.rodadas + "/8 " +
      marcadores(p.rodadas, 8) + "· CD do próximo teste: " + cdDaGema(p) +
      " · Dano se detonar: " + Math.max(1, 6 - Math.max(0, p.rodadas - 2)) + "d6";
  }
  return "<strong>Ritual Purista</strong> — Sucessos: " + p.suc + "/5 " + marcadores(p.suc, 5) +
    "· Falhas: " + p.fal + "/4 " + marcadores(p.fal, 4) +
    " · CD do perigo: " + cdDoPerigo(p) + " (puristas restantes)";
}

function opcoesHtml(p) {
  let html = "";
  for (const chave of Object.keys(MODOS)) {
    html += "<option value='" + chave + "'" + (chave === p.modo ? " selected" : "") + ">" +
      MODOS[chave].nome + "</option>";
  }
  return html;
}

function conteudoDialogo(p) {
  return "<form>" +
    "<p>" + resumoTexto(p) + "</p>" +
    "<p><label>Modo: <select name='fullgor23Modo'>" + opcoesHtml(p) + "</select></label></p>" +
    "<p><label>Puristas restantes (CD do ritual): <input type='number' name='fullgor23Puristas' value='" +
    p.puristas + "' min='0' max='30' style='width:4em'/></label></p>" +
    "<p><small>Ritual Purista (p. 25): 5 sucessos antes de 4 falhas; a CD inicial é o total de puristas restantes (máximo CD 30). " +
    "Gema da Purificação (p. 16): CD 10 e +5 por rodada; 8 rodadas salvam Velmira. " +
    "Ídolo Fullgori (p. 31): cada sucesso anula uma habilidade, na ordem da ficha.</small></p>" +
    "</form>";
}

async function publicar(texto) {
  await ChatMessage.create({
    content: "<div style='border:2px solid #8d6e63;padding:8px;border-radius:6px;'>" + texto + "</div>"
  });
}

function lerFormulario(form, atual) {
  const raiz = form && form.querySelector ? form : (form && form[0] ? form[0] : null);
  if (!raiz || !raiz.querySelector) return atual;
  const modo = raiz.querySelector("[name='fullgor23Modo']");
  const puristas = raiz.querySelector("[name='fullgor23Puristas']");
  if (modo && MODOS[modo.value] && modo.value !== atual.modo) {
    atual.modo = modo.value;
    atual.suc = 0;
    atual.fal = 0;
    atual.rodadas = 0;
  }
  if (puristas && puristas.value !== "") {
    atual.puristas = Math.max(0, Math.min(30, Number(puristas.value)));
  }
  return atual;
}

async function rolarPrisioneiros() {
  const rolagem = await new Roll("1d6").evaluate();
  if (rolagem.toMessage) {
    await rolagem.toMessage({ flavor: "Prisioneiros que morrem nesta rodada (p. 25)" });
  }
  await publicar("<p><strong>" + rolagem.total + " prisioneiro(s)</strong> morrem nesta rodada " +
    "(de 2d6+20 prisioneiros; 1d6 já estão mortos quando os aventureiros chegam).</p>");
}

async function combateRodada() {
  const rolagem = await new Roll("2d6").evaluate();
  if (rolagem.toMessage) {
    await rolagem.toMessage({ flavor: "Cultistas que entram no combate nesta rodada (p. 26)" });
  }
  await publicar("<p><strong>Ritual como combate (p. 26):</strong> o ritual será completado em 5 rodadas. " +
    "Nesta rodada, " + rolagem.total + " cultistas da Pureza Divina, 1 acólito e 1 espião param de participar do ritual e atacam o grupo; " +
    "role +1d6 cultistas que se juntam ao combate. Um acerto em Kalhast (Defesa 28; 23 desprevenido) não causa dano, mas adia o rito em +1 rodada.</p>");
}

async function acao(tipo, form) {
  let p = estadoAtual();
  p = lerFormulario(form, p);

  if (tipo === "zero") {
    await game.user.setFlag("world", FLAG_KEY, { modo: p.modo, suc: 0, fal: 0, puristas: 12, rodadas: 0 });
    await publicar("<p>Contadores zerados (modo <strong>" + MODOS[p.modo].nome + "</strong>).</p>");
    return;
  }

  if (tipo === "prisioneiros") {
    await rolarPrisioneiros();
    return;
  }

  if (tipo === "combate") {
    await combateRodada();
    return;
  }

  if (p.modo === "gema") {
    if (tipo === "fal") {
      const dano = Math.max(1, 6 - Math.max(0, p.rodadas - 2));
      await publicar("<p><strong>A gema detona!</strong> Todos os personagens em até 9m sofrem " +
        dano + "d6 pontos de dano de essência (Reflexos CD 20 reduz à metade). " +
        "Velmira morre sem direito a testes.</p>");
      await game.user.setFlag("world", FLAG_KEY, { modo: p.modo, suc: 0, fal: 0, puristas: p.puristas, rodadas: 0 });
      return;
    }
    p.rodadas = Math.min(8, p.rodadas + 1);
    await game.user.setFlag("world", FLAG_KEY, p);
    let texto = "<p>" + resumoTexto(p) + "</p>";
    texto += "<p>Rodada bem-sucedida: a detonação é adiada em 1 rodada.</p>";
    if (p.rodadas >= 8) {
      texto += "<p style='color:#1b5e20'><strong>Gema desativada por completo — Velmira está salva!</strong></p>";
    } else if (p.rodadas > 2) {
      texto += "<p>Dano da explosão reduzido para " + (6 - (p.rodadas - 2)) + "d6 (Velmira ainda morre se detonar).</p>";
    }
    await publicar(texto);
    return;
  }

  if (tipo === "fal") {
    p.fal = Math.min(4, p.fal + 1);
    await game.user.setFlag("world", FLAG_KEY, p);
    let texto = "<p>" + resumoTexto(p) + "</p>";
    texto += "<p><strong>Falha " + p.fal + ":</strong> " + FALHAS_RITUAL[p.fal - 1] + "</p>";
    if (p.fal >= 4) {
      texto += "<p style='color:#b71c1c'><strong>Falha total do ritual:</strong> o ídolo se ergue com a ficha completa.</p>";
    }
    await publicar(texto);
    return;
  }

  p.suc = Math.min(5, p.suc + 1);
  p.puristas = Math.max(0, p.puristas - 1);
  await game.user.setFlag("world", FLAG_KEY, p);
  const anulada = HABILIDADES_IDOLO.slice(0, p.suc).join(", ");
  let texto = "<p>" + resumoTexto(p) + "</p>";
  texto += "<p>" + SUCESSOS_RITUAL[p.suc - 1] + "</p>";
  texto += "<p><strong>Habilidades já anuladas no Ídolo Fullgori:</strong> " + anulada + ".</p>";
  if (p.suc >= 5) {
    texto += "<p style='color:#1b5e20'><strong>Ritual impedido!</strong> Todos os prisioneiros vivos podem ser resgatados.</p>";
  }
  await publicar(texto);
}

const dialogoHtml = conteudoDialogo(estadoAtual());

if (foundry && foundry.applications && foundry.applications.api && foundry.applications.api.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "Glória à Humanidade — Ritual, Gema e Ídolo (Edição 23)" },
    content: dialogoHtml,
    buttons: [
      {
        action: "suc",
        icon: "fas fa-plus",
        label: "+ Sucesso / Rodada",
        default: true,
        callback: function (event, button) {
          return acao("suc", button ? button.form : null);
        }
      },
      {
        action: "fal",
        icon: "fas fa-minus",
        label: "+ Falha / Detonar",
        callback: function (event, button) {
          return acao("fal", button ? button.form : null);
        }
      },
      {
        action: "prisioneiros",
        icon: "fas fa-dice-d6",
        label: "Prisioneiros (1d6)",
        callback: function () {
          return rolarPrisioneiros();
        }
      },
      {
        action: "combate",
        icon: "fas fa-swords",
        label: "Rodada de combate (2d6)",
        callback: function () {
          return combateRodada();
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
    title: "Glória à Humanidade — Ritual, Gema e Ídolo (Edição 23)",
    content: dialogoHtml,
    buttons: {
      suc: { icon: "<i class='fas fa-plus'></i>", label: "+ Sucesso / Rodada", callback: function (html) { return acao("suc", html); } },
      fal: { icon: "<i class='fas fa-minus'></i>", label: "+ Falha / Detonar", callback: function (html) { return acao("fal", html); } },
      prisioneiros: { icon: "<i class='fas fa-dice-d6'></i>", label: "Prisioneiros (1d6)", callback: function () { return rolarPrisioneiros(); } },
      combate: { icon: "<i class='fas fa-swords'></i>", label: "Rodada de combate (2d6)", callback: function () { return combateRodada(); } },
      zero: { icon: "<i class='fas fa-rotate-left'></i>", label: "Zerar", callback: function (html) { return acao("zero", html); } }
    },
    default: "suc"
  }).render(true);
}
`;

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 23 em rt20-023-macros ---');
  const db = await openHierarchicalPack('rt20-023-macros');

  const macroDoc = {
    _id: MACRO_ID,
    name: 'Glória à Humanidade — Ritual, Gema e Ídolo (Edição 23)',
    type: 'script',
    folder: null,
    sort: 500000,
    img: ICON.macro,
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
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DE FÚLGOR DOS DEUSES — EDIÇÃO 23 (GLÓRIA À HUMANIDADE)');
  console.log('================================================================================');

  await injectThreats();
  await injectJournals();
  await injectTables();
  await injectMacros();

  console.log('================================================================================');
  console.log('🎉 INJEÇÃO DA EDIÇÃO 23 CONCLUÍDA COM SUCESSO NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('================================================================================\n');
}

if (require.main === module) {
  runAll().catch(err => {
    console.error('❌ Falha na injeção da Edição 23:', err);
    process.exit(1);
  });
}

module.exports = { runAll, injectThreats, injectJournals, injectTables, injectMacros };
